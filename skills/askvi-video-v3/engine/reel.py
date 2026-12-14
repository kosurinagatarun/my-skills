#!/usr/bin/env python3
"""reel.json -> a finished HyperFrames project in <reel_dir>/build, sound included.

  reel.py <reel_dir> --plan     numbers for the approval message: times, takes, credits
  reel.py <reel_dir> --script   the words for the Higgsfield prompt
  reel.py <reel_dir> --demo     build with the free cartoon presenter
  reel.py <reel_dir>            build with the real clips in media/

media/ holds: demo-voice.mp3 + demo-voice.words.json (demo), take1.mp4 + take1.words.json,
take2... (final). Word files come from scripts/transcribe.py: [[start, end, "word"], ...].
The format of reel.json is in references/reel-spec.md.
"""
import argparse, difflib, html, json, math, re, shutil, subprocess, sys, wave
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cartoon
import phone

SR = 48000
LAYOUTS = ("full", "close", "behind", "panel", "stage", "phone", "show")
# some effects were drawn for dark backgrounds; the stage is light
LIGHT = {"strike": {"color": "#0F172A"}, "confetti": {"color": "#2563EB"}}  # not used on the dark "dubai" set
CREDITS = {"take": 105, "upscale": 6, "still": 1.5}


def die(msg):
    sys.exit("reel.py: " + msg)


def esc(t):
    return html.escape(str(t), quote=True)


def norm(word):
    w = re.sub(r"[^a-z0-9']", "", word.lower()).replace("license", "licence")
    return {"vee": "vi", "askv": "askvi", "askvee": "askvi"}.get(w, w)


# ---------------------------------------------------------------- the spec
def load_spec(d):
    spec = json.loads((d / "reel.json").read_text())
    caps, n = [], 0
    for bi, beat in enumerate(spec["beats"]):
        beat.setdefault("layout", "full")
        if beat["layout"] not in LAYOUTS:
            die(f'beat {bi + 1}: layout must be one of {LAYOUTS}')
        if not beat.get("captions"):
            die(f"beat {bi + 1} has no captions: every beat is something said")
        if beat.get("screen") and beat["screen"] not in spec.get("screens", {}):
            die(f'beat {bi + 1}: no screen called {beat["screen"]}')
        if beat.get("screen") and beat["layout"] not in ("panel", "stage", "behind", "phone", "show"):
            die(f"beat {bi + 1}: a screen needs layout panel, stage or behind")
        for g in beat.get("gfx", []):
            if g["type"] == "fx" and beat["layout"] != "stage":
                die(f"beat {bi + 1}: effects need layout stage, they would cover the face")
        beat["ids"] = []
        for text in beat["captions"]:
            parts = [(p.strip(), i % 2 == 1) for i, p in enumerate(text.split("*")) if p.strip()]
            if beat["layout"] in ("panel", "stage", "show") and len(parts) > 1 and (len(parts) > 2 or parts[0][1]):
                die(f'beat {bi + 1}: on a panel or stage a caption is "plain words *big words*" (two lines), not "{text}"')
            n += 1
            cap = {"id": f"k{n}", "beat": bi, "parts": parts, "words": [w for p, _ in parts for w in p.split()]}
            caps.append(cap)
            beat["ids"].append(cap["id"])
    return spec, caps


def spoken_text(caps):
    return re.sub(r"\bVi\b", "Vee", " ".join(w for c in caps for w in c["words"]).replace("AskVi", "Ask Vi"))


# ---------------------------------------------------------------- times
def estimate(words):
    t, out = 0.1, []
    for w in words:
        dur = 0.13 + 0.042 * len(re.sub(r"\W", "", w))
        out.append([round(t, 2), round(t + dur, 2), w])
        t += dur + (0.45 if w[-1] in ".?!" else 0.18 if w[-1] == "," else 0.02)
    return out


def paced(words):
    """estimate() stretched to the presenter's real speaking pace (0.39 s a word)."""
    out = estimate(words)
    k = len(words) * 0.39 / out[-1][1]
    return [[round(s * k, 2), round(e * k, 2), w] for s, e, w in out]


def align(expected, heard):
    """A time for every caption word. Words the transcriber merged or misheard are placed
    between their matched neighbours, so no manual editing of word files is needed."""
    a, b = [norm(w) for w in expected], [norm(w[2]) for w in heard]
    times = [None] * len(a)
    for i, j, size in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for k in range(size):
            times[i + k] = (heard[j + k][0], heard[j + k][1])
    share = sum(t is not None for t in times) / max(1, len(a))
    if share < 0.75:
        die(f"only {share:.0%} of the script was heard. Heard: " + " ".join(w[2] for w in heard))
    i = 0
    while i < len(times):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(times) and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i else 0.0
        hi = times[j][0] if j < len(times) else max(lo + 0.3 * (j - i), heard[-1][1])
        # a merged word covers the gap before it, so borrow from the neighbours when the gap is empty
        if hi - lo < 0.16 * (j - i) and i:
            lo = (times[i - 1][0] + times[i - 1][1]) / 2
            times[i - 1] = (times[i - 1][0], lo)
        weights = [len(a[k]) + 2 for k in range(i, j)]
        done = 0
        for k, w in zip(range(i, j), weights):
            s = lo + (hi - lo) * done / sum(weights)
            done += w
            times[k] = (s, lo + (hi - lo) * done / sum(weights))
        i = j
    return times, share


# ---------------------------------------------------------------- media
def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def load_audio(path):
    import numpy as np
    raw = subprocess.run([ffmpeg(), "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def media_length(path):
    info = subprocess.run([ffmpeg(), "-i", str(path)], capture_output=True, text=True).stderr
    h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info).groups()
    return int(h) * 3600 + int(m) * 60 + float(s)


def corner_colour(path):
    raw = subprocess.run([ffmpeg(), "-v", "error", "-ss", "0.5", "-i", str(path), "-frames:v", "1",
                          "-vf", "crop=40:40:20:200,scale=1:1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                         capture_output=True, check=True).stdout
    return "#%02x%02x%02x" % tuple(raw[:3])


def gather(d, demo, words):
    """Returns (takes, heard words on the film's clock, voice files with their start)."""
    media = d / "media"
    if demo:
        voice, wf = media / "demo-voice.mp3", media / "demo-voice.words.json"
        if voice.exists() and wf.exists():
            return [], json.loads(wf.read_text()), [(voice, 0.0, None)]
        print("demo without a voice: captions follow a normal speaking pace")
        return [], paced(words), []
    clips = sorted([*media.glob("take*.mp4"), *media.glob("take*.webm")], key=lambda p: int(re.sub(r"\D", "", p.stem)))
    if not clips:
        die("no media/take1.mp4: use --demo until the real clip exists")
    takes, heard, voices, at = [], [], [], 0.0
    for clip in clips:
        wf = clip.with_suffix(".words.json")
        if not wf.exists():
            die(f"{wf.name} is missing: run scripts/transcribe.py on {clip.name}")
        w = json.loads(wf.read_text())
        length = min(media_length(clip), w[-1][1] + (0.35 if clip != clips[-1] else 0.55))
        takes.append({"file": clip, "at": round(at, 3), "len": round(length, 3)})
        heard += [[at + s, at + e, t] for s, e, t in w]
        voices.append((clip, at, length))
        at += length
    return takes, heard, voices


# ---------------------------------------------------------------- sound
def mix(out_path, voices, spoken, cues, dur, sfx_dir=None, room=None, music_level=None, music_file=None):
    import numpy as np
    n = int(dur * SR)

    def add(track, sound, at, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i < 0:
            sound, i = sound[-i:], 0
        if i < len(track):
            part = sound[: len(track) - i]
            if pan:  # equal-power pan, -1 left .. 1 right
                a = (pan + 1) * np.pi / 4
                part = part * np.array([np.cos(a), np.sin(a)], np.float32) * np.sqrt(2)
            track[i:i + len(part)] += part * gain

    voice = np.zeros((n, 2), np.float32)
    for path, at, length in voices:
        x = load_audio(path)
        add(voice, x[: int(length * SR)] if length else x, at)

    music = load_audio(HERE / "assets/audio/music.mp3")
    if music_file:  # a licensed track for this video, from a chosen point, faded out at the end
        path, start = music_file
        music = load_audio(path)[int(start * SR):]
    ramp = np.linspace(0, 1, int(0.03 * SR), dtype=np.float32)[:, None]

    def piece(a, b, gain):
        p = music[int(a * SR):int(b * SR)] * gain
        p[:len(ramp)] *= ramp
        p[-len(ramp):] *= ramp[::-1]
        return p

    if music_level:  # the whole track, looped with a soft crossfade, at a clear but supporting level
        x = music / (np.abs(music).max() + 1e-9)
        cf = int(1.5 * SR)
        x = x if len(x) > cf * 2 else np.tile(x, (4, 1))
        bed = x.copy()
        while len(bed) < n:
            r_ = np.linspace(0, 1, cf, dtype=np.float32)[:, None]
            bed = np.concatenate([bed[:-cf], bed[-cf:] * (1 - r_) + x[:cf] * r_, x[cf:]])
        bed = bed[:n] * music_level
        bed[: int(0.6 * SR)] *= np.linspace(0, 1, int(0.6 * SR), dtype=np.float32)[:, None]
    else:
        bed = piece(9.25, 16.0, 0.9)
        while len(bed) < n:
            bed = np.concatenate([bed, piece(16.0, 24.192, 0.2)])
        bed = bed[:n]
    duck = np.ones(n, np.float32)
    for a, b in spoken:
        duck[max(0, int((a - 0.08) * SR)):int((b + 0.12) * SR)] = 0.5 if music_level else 0.35
    k = int(0.12 * SR)
    duck = np.convolve(np.pad(duck, k, mode="edge"), np.ones(k) / k, mode="same")[k:-k]
    bed = bed * duck[:, None].astype(np.float32)
    f = int(1.0 * SR)
    bed[-f:] *= np.linspace(1, 0, f, dtype=np.float32)[:, None]

    rng = np.random.default_rng(7)

    def env(m, attack, decay):
        t = np.arange(m) / SR
        return np.minimum(t / attack, 1) * np.exp(-t / decay)

    def tone(freq, length, attack=0.003, decay=0.05):
        m = int(length * SR)
        return np.sin(2 * np.pi * freq * np.arange(m) / SR) * env(m, attack, decay)

    def stereo(x):
        return np.repeat(x[:, None], 2, axis=1).astype(np.float32)

    chime = np.zeros(int(0.9 * SR))
    for i, hz in enumerate((880, 1318.5)):
        p = tone(hz, 0.75, 0.004, 0.2) * 0.2
        chime[int(i * 0.09 * SR):int(i * 0.09 * SR) + len(p)] += p
    def band_noise(length, path, width, shape):
        """Noise through a band whose centre follows path(x) Hz, x 0..1: the body of every whoosh."""
        m, hop, win = int(length * SR), 512, 2048
        noise = rng.standard_normal(m + win)
        out, w = np.zeros(m + win), np.hanning(win)
        freqs = np.fft.rfftfreq(win, 1 / SR) + 1
        for i in range(0, m, hop):
            f = path(i / m)
            band = np.exp(-0.5 * (np.log2(freqs / f) / width) ** 2)
            out[i:i + win] += np.fft.irfft(np.fft.rfft(noise[i:i + win] * w) * band) * w
        out = out[:m] * shape(np.arange(m) / m)
        return out / (np.abs(out).max() + 1e-9)

    def bell(peak, rise=2.0, fall=5.0):
        return lambda x: np.where(x < peak, (x / peak) ** rise, np.exp(-fall * (x - peak) / (1 - peak)))

    # a big airy swoosh for the ribbons, a quicker swish for every turn of a phone
    swoosh = band_noise(1.0, lambda x: 260 * 11 ** np.sin(np.pi * min(x / 0.55, 1) / 2) * (1 - 0.45 * max(0, x - 0.55)), 0.9, bell(0.55, 2.2, 4.5))
    swoosh += band_noise(1.0, lambda x: 140, 1.2, bell(0.55, 3.0, 6.0)) * 0.45
    swish = band_noise(0.5, lambda x: 700 * 6 ** np.sin(np.pi * x), 0.55, bell(0.45, 1.6, 5.0))
    riser = band_noise(1.5, lambda x: 380 * 16 ** x, 0.7, lambda x: (x ** 2.6) * np.minimum(1, (1 - x) * 60))
    t_r = np.arange(int(1.5 * SR)) / SR
    riser = riser + np.sin(2 * np.pi * np.cumsum(180 + 520 * (t_r / 1.5) ** 2) / SR) * (t_r / 1.5) ** 3 * 0.25
    t_i = np.arange(int(1.1 * SR)) / SR
    impact = (np.sin(2 * np.pi * np.cumsum(46 + 50 * np.exp(-t_i / 0.06)) / SR) * np.exp(-t_i / 0.32)
              + band_noise(1.1, lambda x: 900, 1.5, lambda x: np.exp(-x * 1.1 / 0.05)) * 0.5)
    shimmer = np.zeros(int(1.4 * SR))
    for k, hz in enumerate((1760, 2217.5, 2637, 3520)):
        p = tone(hz, 1.2, 0.004, 0.42) * (0.22 - k * 0.035)
        shimmer[int(k * 0.035 * SR):int(k * 0.035 * SR) + len(p)] += p
    pluck = tone(988, 0.12, 0.001, 0.028) * 0.5 + tone(1976, 0.12, 0.001, 0.012) * 0.2
    pluck[:96] += rng.standard_normal(96) * np.linspace(0.3, 0, 96)
    lead = {"swoosh": 0.55, "swish": 0.225, "riser": 1.5}  # these play so their peak lands on the cue time
    sounds = {
        "swoosh": stereo(swoosh * 0.55),
        "swish": stereo(swish * 0.42),
        "riser": stereo(riser / np.abs(riser).max() * 0.42),
        "impact": stereo(impact / np.abs(impact).max() * 0.8),
        "shimmer": stereo(shimmer),
        "pluck": stereo(pluck),
        "tick": stereo(tone(2100, 0.05, 0.001, 0.008) * 0.25),
        "pop": stereo(tone(520, 0.16, 0.002, 0.035) * 0.35 + tone(1040, 0.16, 0.002, 0.02) * 0.12),
        "chime": stereo(chime),
        "boom": stereo(tone(55, 0.9, 0.004, 0.22) * 0.7 + tone(110, 0.9, 0.004, 0.1) * 0.25),
        "tap": load_audio(HERE / "assets/audio/tap.mp3"),
        "whoosh": load_audio(HERE / "assets/audio/whoosh.mp3"),
    }
    # licensed sound effects for this one video (media/sfx/sfx.json) replace the ones made here
    picked = json.loads((sfx_dir / "sfx.json").read_text()) if sfx_dir and (sfx_dir / "sfx.json").exists() else {}
    off = set(picked.pop("off", []))  # sounds the owner turned off for this video
    for name, c in picked.items():
        x = load_audio(sfx_dir / c["file"])[int(c["from"] * SR):int(c["to"] * SR)].copy()
        f = min(len(x) // 4, int(0.08 * SR))
        x[-f:] *= np.linspace(1, 0, f, dtype=np.float32)[:, None]
        sounds[name] = x / (np.abs(x).max() + 1e-9) * c["level"]
        lead[name] = c["peak"] - c["from"] if name != "typing" else 0
    fx = np.zeros((n, 2), np.float32)
    for cue in cues:
        name, at, value = cue[:3]
        pan = cue[3] if len(cue) > 3 else 0.0
        if name in off:
            continue
        if name == "riser" and "impact" in picked:
            continue  # the licensed hit has its own build-up
        if name == "typing" and "typing" in picked:
            m = int(value * SR)
            part = sounds["typing"][:m].copy()
            part[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR), dtype=np.float32)[:, None]
            add(fx, part, at, 1.0, pan)
        elif name == "typing":
            t = at
            while t < at + value:
                m = int(0.03 * SR)
                add(fx, stereo(rng.standard_normal(m) * env(m, 0.001, 0.005) * 0.12), t)
                t += 0.045 + rng.random() * 0.03
        else:
            add(fx, sounds[name], at - lead.get(name, 0), value, pan)

    if room:  # soft room tone under a real take, so the voice does not sound studio-dry
        a_, b_ = int(room[0] * SR), int(room[1] * SR)
        m_ = b_ - a_
        noise = np.cumsum(rng.standard_normal((m_, 2)), axis=0)
        noise -= np.convolve(noise[:, 0], np.ones(2400) / 2400, mode="same")[:, None]  # brown noise, rumble removed
        noise = noise / (np.abs(noise).max() + 1e-9) * 10 ** (-46 / 20)
        ramp_ = np.minimum(1, np.minimum(np.arange(m_), m_ - np.arange(m_)) / (0.3 * SR))[:, None]
        voice[a_:b_] += (noise * ramp_).astype(np.float32)
    total = voice + bed + fx * (0.55 + 0.25 * duck[:, None])  # effects step back a little while he speaks
    total /= max(1.0, float(np.abs(total).max()) / 0.97)
    with wave.open(str(out_path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(total, -1, 1) * 32767).astype("<i2").tobytes())


def mouth_levels(voices, heard, end, rate=14):
    """How open the cartoon's mouth is, 0-3, for every 1/14 s."""
    import numpy as np
    n = int(end * rate)
    if voices:
        x = load_audio(voices[0][0]).mean(axis=1)
        hop = SR // rate
        rms = np.array([np.sqrt(np.mean(x[i * hop:(i + 1) * hop] ** 2)) if (i + 1) * hop <= len(x) else 0 for i in range(n)])
        top = np.percentile(rms[rms > 0.005], 92) if (rms > 0.005).any() else 1
        return [int(min(3, round(3 * v / top))) if v > 0.008 else 0 for v in rms]
    out = [0] * n
    for s, e, _ in heard:
        for i in range(int(s * rate), min(n, int(e * rate))):
            out[i] = (2, 3, 1)[i % 3]
    return out


# ---------------------------------------------------------------- picture
def fit(text, biggest, width=940, per=0.74):
    return int(min(biggest, width / (max(1, len(text)) * per)))


def behind_html(cap):
    """A large caption in the space above the presenter's head. Nothing covers any of it."""
    lines = []
    for text, hero in cap["parts"]:
        words = text.split()
        if hero and len(text) > 11 and len(words) > 1:
            k = min(range(1, len(words)), key=lambda i: max(len(" ".join(words[:i])), len(" ".join(words[i:]))))
            lines += [(" ".join(words[:k]), True), (" ".join(words[k:]), True)]
        else:
            lines.append((text, hero))
    big = [t for t, hero in lines if hero]
    plain = (len(lines) - len(big)) * 82
    size = min(fit(max(big, key=len), 230, width=1020), int((320 - plain) / (len(big) * 1.08))) if big else 0
    total = plain + len(big) * size * 1.08
    top = int(max(190, 505 - total)) if big else 420  # the head starts at about 550
    inner = "".join(f'<span class="hero" style="font-size:{size}px">{esc(t)}</span>' if hero else f'<span class="sm">{esc(t)}</span>'
                    for t, hero in lines)
    return f'<div class="cap behind-cap" data-cap="{cap["id"]}" style="top:{top}px">{inner}</div>'


def caption_html(cap, layout):
    if layout == "phone":  # words along the top; the presenter and the iPhone share the frame below
        inner = "".join(f'<span class="hero" style="font-size:{fit(t, 108, width=860)}px{";text-transform:none" if "Vi" in t else ""}">{esc(t)}</span>' if hero
                        else f'<span class="sm" style="font-size:56px">{esc(t)}</span>' for t, hero in cap["parts"])
        return f'<div class="cap over" data-cap="{cap["id"]}" style="top:230px">{inner}</div>'
    if layout == "show":  # words above a product shot
        inner = "".join(f'<span class="hero" style="font-size:{fit(t, 104)}px{";text-transform:none" if "Vi" in t else ""}">{esc(t)}</span>' if hero
                        else f'<span class="sm" style="font-size:54px">{esc(t)}</span>' for t, hero in cap["parts"])
        return f'<div class="cap on-light" data-cap="{cap["id"]}" style="top:230px">{inner}</div>'
    if layout == "behind-screen":  # the screen is behind, so the words stay in front
        layout = "full"
    one_hero = len(cap["parts"]) == 1 and cap["parts"][0][1]
    light = layout in ("panel", "stage")
    cls = "on-light" if light else "over"
    top = {"panel": 712, "stage": 700}.get(layout, 1070 if one_hero else 1090)
    inner, parts = "", []
    for text, hero in cap["parts"]:
        words = text.split()
        if hero and not light and len(text) > 12 and len(words) > 1:  # two big lines beat one small one
            k = min(range(1, len(words)), key=lambda i: max(len(" ".join(words[:i])), len(" ".join(words[i:]))))
            lines = [" ".join(words[:k]), " ".join(words[k:])]
            size = fit(max(lines, key=len), 150)
            parts += [(line, True, size) for line in lines]
            top = 1000 if len(cap["parts"]) > 1 else 1060
        else:
            parts.append((text, hero, None))
    for text, hero, size in parts:
        if hero:
            biggest = 104 if layout == "panel" else 130 if layout == "stage" else (290 if one_hero else 170)
            case = ";text-transform:none" if "Vi" in text else ""
            inner += f'<span class="hero" style="font-size:{size or fit(text, biggest)}px{case}">{esc(text)}</span>'
        else:
            size = {"panel": "font-size:56px", "stage": "font-size:56px"}.get(layout, "")
            inner += f'<span class="sm" style="{size}">{esc(text)}</span>'
    return f'<div class="cap {cls}" data-cap="{cap["id"]}" style="top:{top}px">{inner}</div>'


STAR = ('<svg class="spark" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px;color:{c}" viewBox="0 0 100 100" fill="currentColor">'
        '<path d="M50 0C55 33 67 45 100 50C67 55 55 67 50 100C45 67 33 55 0 50C33 45 45 33 50 0Z"/></svg>')
DECOR = ('<div class="ring" style="left:-330px;top:760px;width:900px;height:900px"></div>'
         '<div class="ring" style="left:620px;top:-210px;width:760px;height:760px"></div>'
         + "".join(STAR.format(x=x, y=y, s=s, c=c) for x, y, s, c in
                   [(70, 1130, 56, "#F59E0B"), (940, 1080, 76, "#60A5FA"), (120, 1420, 40, "#60A5FA"),
                    (920, 1400, 52, "#F59E0B"), (60, 1640, 30, "#93C5FD"), (900, 1650, 70, "#F59E0B")]))


def screen_html(sid, s, top):
    star = '<svg viewBox="0 0 100 100" width="{0}" height="{0}" fill="{1}"><use href="#i-star"/></svg>'
    if s["type"] == "chat":
        body = (f'<div class="card light-card chat grow"><div class="head">{star.format(50, "#F59E0B")}<b>{esc(s.get("title", "Ask Vi"))}</b>'
                f'<span>{esc(s.get("company", ""))}</span></div><div class="q"></div><div class="ans"><div class="orb">{star.format(30, "#1E293B")}</div>'
                f'<div class="txt"><p>{esc(s["answer"])}</p><div class="date"><i></i>{esc(s["big"])}</div></div>'
                f'<div class="src">{esc(s.get("note", ""))}</div></div></div>')
    elif s["type"] == "switch":
        body = (f'<div class="card light-card box grow"><div class="top"><h4>{esc(s["title"])}</h4><div class="badge"><span class="off">Off</span>'
                f'<span class="on">On</span></div></div><p>{esc(s["text"])}</p><div class="acts"><div class="btn primary go">{esc(s["button"])}</div>'
                f'<div class="btn stop">{esc(s["after"])}</div></div></div>'
                '<svg class="cursor" viewBox="0 0 24 24" style="left:0;top:0"><use href="#i-cursor"/></svg>')
    elif s["type"] == "list":
        tick = '<span class="tick"><svg width="36" height="36" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/></svg></span>'
        rows = "".join(f'<div class="li row{i}">{tick}{esc(r)}</div>' for i, r in enumerate(s["rows"]))
        body = f'<div class="card light-card box grow"><div class="top"><h4>{esc(s["title"])}</h4></div>{rows}</div>'
    elif s["type"] == "app":
        sub_line = f'<div class="company">{esc(s["company"])}</div>' if s.get("company") else ""
        text = f'<p>{esc(s["text"])}</p>' if s.get("text") else ""
        rows = "".join(f'<div class="ar row{i}"><b>{esc(r[0])}</b><span>{esc(r[1])}</span></div>' for i, r in enumerate(s.get("rows", [])))
        button = (f'<div class="btn primary go">{esc(s["button"])}</div>'
                  '<svg class="cursor" viewBox="0 0 24 24" style="left:0;top:0"><use href="#i-cursor"/></svg>') if s.get("button") else ""
        body = f'<div class="card light-card box app grow"><div class="top"><h4>{esc(s["title"])}</h4>{sub_line}</div>{text}{rows}{button}</div>'
    else:
        die(f'screen type {s["type"]}: use chat, switch, list or app')
    return f'<div class="screen" id="{sid}" style="top:{top}px">{body}</div>'


def build(d, demo, client=False):
    spec, caps = load_spec(d)
    words = [w for c in caps for w in c["words"]]
    takes, heard, voices = gather(d, demo, words)
    times, share = align(words, heard)
    i = 0
    cap_times = {}
    for c in caps:
        part = times[i:i + len(c["words"])]
        i += len(c["words"])
        cap_times[c["id"]] = {"s": round(part[0][0], 3), "d": round(max(0.2, part[-1][1] - part[0][0]), 3),
                              "w": [round(p[0], 3) for p in part]}
        c["t"] = part
    speech_end = times[-1][1]
    end = speech_end + 0.55
    if takes:
        end = min(end, takes[-1]["at"] + takes[-1]["len"])
    end = round(max(end, speech_end + 0.1), 2)
    dur = round(end + 3.0, 2)

    beats = spec["beats"]
    by_id = {c["id"]: c for c in caps}
    for bi, beat in enumerate(beats):
        if bi == 0:
            beat["t"] = 0.0
            continue
        lead = 0.22
        prev = beats[bi - 1]
        if beat["layout"] != prev["layout"] and ({"stage", "phone", "show"} & {beat["layout"], prev["layout"]}):
            lead = 0.45  # the shrink or grow finishes before the words land
        said = cap_times[prev["ids"][-1]]
        beat["t"] = max(0.0, cap_times[beat["ids"][0]]["s"] - lead, min(said["s"] + said["d"], cap_times[beat["ids"][0]]["s"] - 0.22))
    for bi, beat in enumerate(beats):
        beat["until"] = beats[bi + 1]["t"] if bi + 1 < len(beats) else end

    def when(beat, word, default):
        """Time of a spoken word inside a beat."""
        if word is None:
            return default
        for cid in beat["ids"]:
            for w, t in zip(by_id[cid]["words"], by_id[cid]["t"]):
                if norm(w) == norm(word):
                    return t[0]
        die(f'"{word}" is not said in the beat "{" ".join(beat["captions"])}"')

    cues = [["tick", 0.1, 0.5]]
    R = {"end": end, "dur": dur, "studio": spec.get("look") in ("studio", "askvi"), "glow": spec.get("look") == "askvi", "dark": spec.get("look") == "dubai", "decor": spec.get("look", "").startswith("dubai") or spec.get("look") == "askvi", "framing": spec.get("framing"), "shots": [], "captions": [], "chips": [],
         "panels": [], "screens": [], "pops": [], "fx": [], "vfx": [], "title": None, "cartoon": None}

    for bi, beat in enumerate(beats):
        lay = beat["layout"]
        if spec.get("screens", {}).get(beat.get("screen"), {}).get("type") == "fan":
            lay = "trio"  # the presenter's card sits lower, clear of the three phones
        if not R["shots"] or R["shots"][-1]["layout"] != lay or lay in ("full", "close"):
            R["shots"].append({"t": beat["t"], "layout": lay, "until": beat["until"]})
            prev = beats[bi - 1]["layout"] if bi else None
            if prev and lay != prev and ({"panel", "stage", "phone", "show", "trio"} & {lay, prev}):
                cues.append(["whoosh", max(0, beat["t"] - 0.05), 0.5])
        else:
            R["shots"][-1]["until"] = beat["until"]

    # a ribbon sweeps across at the big changes (into or out of a product shot), never two close together
    R["sweeps"], big = [], {"stage", "show", "trio", "phone"}
    for prev, shot in zip(R["shots"], R["shots"][1:]):
        a, b = prev["layout"], shot["layout"]
        if (a in big) != (b in big) or "show" in (b,):
            if not R["sweeps"] or shot["t"] - R["sweeps"][-1] > 4.5:
                R["sweeps"].append(round(shot["t"], 3))
                cues.append(["swoosh", shot["t"], 0.9, 0.6 if len(R["sweeps"]) % 2 else -0.6])

    # captions leave when the next one arrives, or when the layout changes under them
    for n, c in enumerate(caps):
        beat = beats[c["beat"]]
        nxt = caps[n + 1] if n + 1 < len(caps) else None
        leave = None
        if nxt:
            if nxt["beat"] == c["beat"]:
                leave = cap_times[nxt["id"]]["s"] - 0.08
            else:  # leave a little earlier when a panel or stage is about to move in underneath
                leave = beats[nxt["beat"]]["t"] - (0.22 if beats[nxt["beat"]]["layout"] != beat["layout"] else 0)
        R["captions"].append({"id": c["id"], "out": None if leave is None else round(leave, 3)})
        if len(c["parts"]) == 1 and c["parts"][0][1] and beat["layout"] in ("full", "close"):
            cues.append(["boom", cap_times[c["id"]]["s"], 0.5])

    # the title is on screen from frame 0
    first_product = next((b["t"] for b in beats if b["layout"] in ("panel", "stage", "behind", "phone", "show") or b.get("gfx")), end)
    if spec.get("title"):
        stays = spec.get("title_stays")
        R["title"] = {"until": round(end if stays else max(1.2, first_product), 3)}

    html_gfx, html_panel, html_stage, html_behind = [], [], [], []
    count = 0
    for bi, beat in enumerate(beats):
        for g in beat.get("gfx", []):
            count += 1
            gid = f"g{count}"
            t = when(beat, g.get("on"), beat["t"] + 0.12)
            until = beat["until"]
            kind = g["type"]
            stage = beat["layout"] == "stage"
            if kind == "chips":
                items = g["items"][:3]
                spots = [(44, 735), (540, 840), (90, 945)] if not stage else [(60, 300), (520, 430), (110, 560)]
                if beat["layout"] == "behind":
                    spots = [(30, 300), (640, 360), (40, 480)]
                step = max(0.25, min(0.6, (until - t - 0.5) / max(1, len(items))))
                ids, ats = [], []
                for k, item in enumerate(items):
                    icon, text = item[0], item[1]
                    cid = f"{gid}-{k}"
                    (html_behind if beat["layout"] == "behind" else html_gfx).append(f'<div class="card chip" id="{cid}" style="left:{spots[k][0]}px;top:{spots[k][1]}px">'
                                    f'<div class="ico"><svg><use href="#i-{esc(icon)}"/></svg></div>{esc(text)}</div>')
                    ids.append("#" + cid)
                    ats.append(round(when(beat, item[2], None) if len(item) > 2 else t + k * step, 3))
                    cues.append(["pop", ats[-1], 0.6])
                R["chips"].append({"ids": ids, "ats": ats, "out": round(until - 0.05, 3)})
            elif kind in ("big", "step", "badge"):
                if kind == "big":
                    top = g.get("top", 320 if stage else 800)
                    html_gfx.append(f'<div class="big{"" if stage else " over"}" id="{gid}" style="top:{top}px;font-size:{fit(g["text"], 330 if stage else 260)}px{";text-transform:none" if "Vi" in g["text"] else ""}">{esc(g["text"])}</div>')
                    cues.append(["boom", t, 0.5])
                elif kind == "step":
                    html_gfx.append(f'<div class="step" id="{gid}" style="top:{g.get("top", 240)}px"><b>{esc(g["n"])}</b><span>{esc(g.get("text", ""))}</span></div>')
                    cues.append(["pop", t, 0.8])
                else:
                    key = f'<em>{esc(g["word"])}</em>' if g.get("word") else ""
                    top = g.get("top", 520 if stage else 880)
                    html_gfx.append(f'<div class="pill" id="{gid}" style="top:{top}px"><div>{esc(g["text"])}{key}</div></div>')
                    cues.append(["chime", t, 0.5])
                R["pops"].append({"id": gid, "t": round(t, 3), "out": round(until - 0.05, 3)})
            elif kind == "fx":
                scale = g.get("scale", 0.52)
                html_stage.append(f'<div class="fxlayer" id="{gid}"><div class="fxscale" style="transform:scale({scale})"><div class="fxin"></div></div></div>')
                R["fx"].append({"id": gid, "name": g["name"], "t": round(t, 3), "out": round(until, 3), "opts": {**({} if R["dark"] else LIGHT.get(g["name"], {})), **g.get("opts", {})}})
                cues.append(["pop", t, 0.6])
            else:
                die(f"gfx type {kind}: use chips, big, step, badge or fx")
        for v in beat.get("vfx", []):
            kind, _, word = v.partition("@")
            if kind not in ("shake", "flash"):
                die(f"vfx {kind}: use shake or flash")
            t = when(beat, word or None, beat["t"] + 0.05)
            R["vfx"].append({"kind": kind, "t": round(t, 3)})
            cues.append(["boom" if kind == "shake" else "whoosh", t, 0.55])

    # panels: one per unbroken run of panel beats
    for bi, beat in enumerate(beats):
        if beat["layout"] == "panel":
            if R["panels"] and bi and beats[bi - 1]["layout"] == "panel":
                R["panels"][-1]["out"] = round(beat["until"] - 0.12, 3)
            else:
                R["panels"].append({"t": round(max(0, beat["t"] - 0.1), 3), "out": round(beat["until"] - 0.12, 3)})

    # screens: one element per unbroken run of the same screen in the same layout
    runs, html_phone, R["phones"] = [], [], []
    company = spec.get("company", "Nova Labs FZ-LLC")

    def said_at(group, word, default):
        for b in group:
            if word and norm(word) in [norm(w) for cid in b["ids"] for w in by_id[cid]["words"]]:
                return when(b, word, default)
        return default

    # one iPhone per unbroken run of "phone" beats; its screens change inside it
    groups = []
    for bi, beat in enumerate(beats):
        if beat["layout"] != "phone":
            continue
        if not beat.get("screen"):
            die(f"beat {bi + 1}: a phone beat needs a screen of type phone")
        if groups and groups[-1][-1][0] == bi - 1:
            groups[-1].append((bi, beat))
        else:
            groups.append([(bi, beat)])
    for gi, group in enumerate(groups):
        pid, views, evs = f"p{gi + 1}", [], []
        for _, beat in group:
            s = spec["screens"][beat["screen"]]
            if evs and evs[-1]["screen"] == beat["screen"]:
                evs[-1]["beats"].append(beat)
                continue
            vid = f"{pid}v{len(evs) + 1}"
            views.append((vid, s["view"]))
            evs.append({"id": vid, "view": s.get("like", s["view"]), "screen": beat["screen"], "beats": [beat]})
        for k, ev in enumerate(evs):
            s, bs = spec["screens"][ev.pop("screen")], ev.pop("beats")
            a, b = bs[0]["t"], bs[-1]["until"]
            ev.update(t=round(a, 3), out=round(b, 3))
            if s["view"].startswith("rec:"):  # a recording of the real app plays for the whole view; a finger dot on each real tap
                ev.update(shot=True, tap=None, swaps=[])
                ev["zoom"] = [[round(a + z[0], 3)] + list(z[1:]) for z in s.get("zoom", []) if a + z[0] < b - 0.6]
                tj = d / "media/app-recs" / (s["view"][4:] + ".taps.json")
                if tj.exists():
                    ev["taps"] = [[round(a + t, 3), x, y] for t, x, y in json.load(open(tj)) if a + t < b - 0.2]
                    cues.extend([["tap", t, 0.7] for t, _, _ in ev["taps"]])
                continue
            if s["view"].startswith("shot:"):  # a real screen: a tap where the user would tap, and later screens at the marks
                ev.update(shot=True, tap=s.get("tap"), swaps=s["view"][5:].split("|")[1:])
                if ev["view"] == "books":
                    marks = [said_at(bs, w, a + (b - a) * (n + 1) / 4) for n, w in enumerate(s.get("on", []))]
                    ev["marks"] = [round(m, 3) for m in marks]
                elif s.get("tap"):
                    tap = max(a + 0.6, min(said_at(bs, s.get("tap_on"), a + (b - a) * 0.35), b - 0.8))
                    ev["tapAt"] = round(tap, 3)
                    cues.append(["tap", tap, 0.8])
                    if ev["view"] in ("docs", "remind"):
                        cues.append(["chime", tap + 0.6, 0.4])
                continue
            if ev["view"] == "add":
                tap = a + min(0.6, (b - a) * 0.3)
                name = s.get("name", company)
                ev.update(tapAt=round(tap, 3), name=name, typeFor=round(max(0.55, min(1.2, b - tap - 0.85)), 3), num=s.get("number", "NL-48213"))
                cues.extend([["tap", tap, 0.8], ["typing", tap + 0.45, ev["typeFor"]]])
            elif ev["view"] == "docs":
                ev["tapAt"] = round(a + 0.55, 3)
                cues.extend([["tap", a + 0.55, 0.8], ["chime", a + 1.25, 0.35]])
            elif ev["view"] == "remind":
                tap = max(a + 0.6, min(said_at(bs, s.get("tap_on"), a + (b - a) * 0.3), b - 1.4))
                ev.update(tapAt=round(tap, 3), noteAt=round(min(b - 0.9, tap + 0.9), 3))
                cues.extend([["tap", tap, 0.8], ["chime", ev["noteAt"], 0.6]])
            elif ev["view"] == "books":
                marks = [said_at(bs, w, a + (b - a) * (n + 1) / 4) for n, w in enumerate(s.get("on", ["accounting,", "bookkeeping", "payroll,"]))]
                ev["marks"] = [round(m, 3) for m in marks]
                cues.extend([["tick", m, 0.9] for m in marks])
        ph_html = phone.phone(pid, views, company)
        for ev in evs:  # recordings start with their view and run until it leaves
            ph_html = ph_html.replace(f"@S_{ev['id']}@", str(ev["t"])).replace(f"@D_{ev['id']}@", str(round(ev["out"] - ev["t"] + 0.4, 3)))
        html_phone.append(ph_html)
        R["phones"].append({"id": pid, "t": round(group[0][1]["t"], 3), "out": round(group[-1][1]["until"] - 0.1, 3), "views": evs})
        ph = R["phones"][-1]
        cues.append(["swish", ph["t"] + 0.3, 0.85, 0.5])
        for i, ev in enumerate(evs):
            if i:
                full = i % 2 == 1
                cues.append(["swish", ev["t"] if full else ev["t"] + 0.17, 0.85 if full else 0.55, 0.4 if i % 2 else -0.4])
            for m in ev.get("marks", []):
                cues.append(["swish", m - 0.03, 0.45, 0.3])
        cues.append(["swish", ph["out"] - 0.05, 0.6, 0.6])

    for bi, beat in enumerate(beats):
        sid = beat.get("screen")
        if not sid or beat["layout"] == "phone":
            continue
        if runs and runs[-1]["key"] == (sid, beat["layout"]) and runs[-1]["last"] == bi - 1:
            runs[-1]["beats"].append(beat)
            runs[-1]["last"] = bi
        else:
            runs.append({"key": (sid, beat["layout"]), "beats": [beat], "last": bi})
    for n, run in enumerate(runs):
        sid, lay = run["key"]
        s = spec["screens"][sid]
        el = f"s{n + 1}"
        t0, t1 = run["beats"][0]["t"], run["beats"][-1]["until"] - 0.12
        top = {"panel": 915, "behind": 276}.get(lay, 240)
        target = {"panel": html_panel, "behind": html_behind}.get(lay, html_stage)
        if s["type"] == "duo":
            html_behind.append(phone.duo(el, company))
            R["screens"].append({"id": el, "type": "duo", "t": round(t0, 3), "out": round(t1, 3)})
            cues.append(["pop", t0 + 0.2, 0.7])
            continue
        if s["type"] in ("hero", "fan"):  # solid iPhones that turn; they sit under the words, never over them
            html_stage.append(phone.hero(el, s.get("view", "home"), company) if s["type"] == "hero"
                              else phone.fan(el, s.get("views", ["docs", "home", "dates"]), company))
            start = t0 + 0.2 if s["type"] == "hero" else t0  # the last shot's cards have gone before the big phone appears
            R["screens"].append({"id": el, "type": s["type"], "t": round(start, 3), "out": round(t1, 3)})
            if s["type"] == "hero":
                cues.extend([["riser", start, 0.75], ["impact", start, 0.7], ["swish", start + 0.75, 0.8, 0.3], ["shimmer", start + 1.3, 0.35]])
            else:
                cues.extend([["swish", t0 + w + 0.4, 0.7, pan] for w, pan in ((0.0, 0.0), (0.18, -0.6), (0.36, 0.6))])
            continue
        markup = screen_html(el, s, top - 690 if lay == "panel" else top)
        target.append(markup.replace('class="screen"', 'class="screen wide"') if lay == "behind" else markup)

        def on(word, default):
            for b in run["beats"]:
                said = [norm(w) for cid in b["ids"] for w in by_id[cid]["words"]]
                if word and norm(word) in said:
                    return when(b, word, default)
            return default

        ev = {"id": el, "type": s["type"], "t": round(t0, 3), "out": round(t1, 3)}
        if s["type"] == "chat":
            answer = min(on(s.get("answer_on"), t0 + (t1 - t0) * 0.55), t1 - 1.2)
            start = t0 + 0.5
            ev.update(question=s["question"], typeAt=round(start, 3), typeFor=round(max(0.5, min(1.9, answer - start - 0.15)), 3),
                      answerAt=round(max(answer, start + 0.65), 3))
            cues += [["typing", ev["typeAt"], ev["typeFor"]], ["chime", ev["answerAt"] + 0.4, 0.45]]
        elif s["type"] == "switch":
            tap = max(t0 + 0.7, min(on(s.get("tap_on"), t0 + (t1 - t0) * 0.4), t1 - 0.6))
            ev.update(tapAt=round(tap, 3), cursorAt=[332, 290])
            cues += [["tap", tap, 0.8], ["chime", tap + 0.13, 0.35]]
        elif s["type"] == "app":
            rows = s.get("rows", [])
            gap = max(0.12, min(0.35, (t1 - t0 - 0.7) / max(1, len(rows))))
            ev["rowAts"] = [round(t0 + 0.2 + k * gap, 3) for k in range(len(rows))]
            cues += [["tick", a + 0.1, 0.8] for a in ev["rowAts"]]
            if s.get("button"):
                ev["tapAt"] = round(max(t0 + 0.55, min(on(s.get("tap_on"), t0 + (t1 - t0) * 0.55), t1 - 0.4)), 3)
                cues.append(["tap", ev["tapAt"], 0.8])
        else:
            gap = max(0.3, (t1 - t0 - 0.6) / max(1, len(s["rows"])))
            ev["rowAts"] = [round(t0 + 0.35 + k * gap, 3) for k in range(len(s["rows"]))]
            cues += [["tick", a + 0.2, 0.9] for a in ev["rowAts"]]
        R["screens"].append(ev)

    cues += [["swoosh", end, 1.0, 0.6] if R.get("glow") else ["whoosh", end - 0.25, 0.8], ["shimmer", end + 0.4, 0.5], ["chime", end + 0.45, 0.35], ["tap", end + 1.9, 0.9], ["chime", end + 2.0, 0.6]]

    if demo:
        R["cartoon"] = {
            "rate": 14, "mouth": mouth_levels(voices, heard, end),
            "nods": [round(b["t"] + 0.1, 3) for b in beats],
            "gestures": [[round(cap_times[b["ids"][0]]["s"], 3), round(min(b["until"], cap_times[b["ids"][0]]["s"] + 1.1) - 0.15, 3)]
                         for n, b in enumerate(beats) if n % 2 == 1 and b["until"] - b["t"] > 0.7],
            "brows": [round(cap_times[c["id"]]["s"], 3) for c in caps if c["words"][-1].endswith("?")],
        }

    # ---------- write the project ----------
    out = d / "build"
    shutil.rmtree(out, ignore_errors=True)
    (out / "assets/audio").mkdir(parents=True)
    for name in ("brand", "fonts"):
        shutil.copytree(HERE / "assets" / name, out / "assets" / name)
    for name in ("motion.js", "fx.js"):
        shutil.copy(HERE / "assets" / name, out / "assets" / name)
    if (d / "media/app-shots").exists():  # real app screens for the iPhone
        (out / "assets/app").mkdir()
        for f in (d / "media/app-shots").glob("v-*.png"):
            shutil.copy(f, out / "assets/app" / f.name)
    if (d / "media/app-recs").exists():  # screen recordings of the real app (rec:name views)
        (out / "assets/app").mkdir(exist_ok=True)
        for f in (d / "media/app-recs").glob("*.mp4"):
            shutil.copy(f, out / "assets/app" / f.name)
    shutil.copy(HERE / "engine.js", out / "assets/engine.js")
    (out / "assets/captions.js").write_text("window.CAP = " + json.dumps(cap_times) + ";\n")

    page_css = ""
    use_behind = any(b["layout"] == "behind" for b in beats)
    person = ""
    if demo:
        cam, person = cartoon.svg(spec.get("presenter", "woman"), spec.get("look", "room"))
        if R["studio"] and not R["glow"]:
            page_css = "#page { background: #F4F4F6; } #page .grid, #page .glow { display: none; }"
    else:
        if use_behind and any(b.get("screen") for b in beats if b["layout"] == "behind"):
            die("a behind beat with a screen needs the real person cut out first, and that step is not set up yet")
        # behind beats without a screen are fine: their words sit above the head, so they simply go in front
        (out / "assets/video").mkdir()
        cam = ""
        R["cuts"] = [round(tk["at"], 3) for tk in takes[1:]]  # where one real take hands over to the next
        R["natural"] = bool(spec.get("natural"))
        R["handheld"] = bool(spec.get("handheld"))  # owner 2026-12-10: no shaking on the presenter
        R["whole"] = bool((spec.get("framing") or {}).get("whole"))  # never crop the person or the chair
        for k, tk in enumerate(takes):
            shutil.copy(tk["file"], out / "assets/video" / tk["file"].name)
            cam += (f'<video class="clip" id="take{k + 1}" src="assets/video/{tk["file"].name}" muted playsinline data-start="{tk["at"]}" '
                    f'data-duration="{round(min(tk["len"], end - tk["at"]), 3)}" data-track-index="0"></video>')
        if R["glow"] and takes[0]["file"].suffix != ".webm":  # without a cut-out, blend the white wall away (tints dark clothes)
            page_css = "#shake { mix-blend-mode: multiply; }"
        elif R["studio"]:  # the page takes the clip's own backdrop colour, so the person looks cut out
            page_css = f"#page {{ background: {corner_colour(takes[0]['file'])}; }} #page .grid, #page .glow {{ display: none; }}"

    # a light pluck as the big words of each caption land; one sound per moment, the stronger one wins
    for c in caps:
        before = 0
        for text, hero in c["parts"]:
            if hero:
                at = c["t"][before][0] if c.get("t") and before < len(c["t"]) else cap_times[c["id"]]["s"]
                cues.append(["pluck", at, 0.28])
                break
            before += len(text.split())
    rank = {"swoosh": 5, "impact": 5, "riser": 5, "boom": 4, "whoosh": 3, "swish": 2, "chime": 2, "shimmer": 2, "pop": 1, "pluck": 0, "tap": 3}
    kept = []
    for cue in sorted(cues, key=lambda q: -rank.get(q[0], 1)):
        near = [k for k in kept if abs(k[1] - cue[1]) < 0.3 and k[0] in rank and cue[0] in rank]
        if cue[0] in ("swish", "whoosh", "pop", "pluck") and near:
            continue
        kept.append(cue)
    cues = sorted(kept, key=lambda q: q[1])
    mix(out / "assets/audio/mix.wav", voices, [(t[0], t[1]) for t in times] if voices else [], cues, dur, d / "media/sfx",
        (0.0, end) if (takes and spec.get("natural")) else None, spec.get("music_level"),
        (d / "media/sfx" / spec["music"]["file"], spec["music"].get("start", 0)) if spec.get("music") else None)

    layout_of = {c["id"]: beats[c["beat"]]["layout"] for c in caps}
    for c in caps:
        if layout_of[c["id"]] == "behind" and beats[c["beat"]].get("screen"):
            layout_of[c["id"]] = "behind-screen"
        if spec.get("screens", {}).get(beats[c["beat"]].get("screen"), {}).get("type") == "fan":
            layout_of[c["id"]] = "show"
    html_behind += [behind_html(c) for c in caps if layout_of[c["id"]] == "behind"]
    behind_front = ""
    if use_behind and demo:
        cam = f'{cam}<div id="behind">{"".join(html_behind)}</div>{person}'
    else:
        cam += person
        if use_behind:  # a real take: the words go in front, fixed to the frame, so camera moves never push them onto the head
            behind_front = f'<div id="behind">{"".join(html_behind)}</div>'

    sweeps, end_back = "", ""
    if R["glow"]:
        page_css += (" #page, .day #page { background: #FFFFFF; } #page .grid, #page .glow, #page .ring, #end-grid, #gl1, #gl2 { display: none; }")
        sweeps = ('<div class="sweep" data-layout-ignore><img id="sweep-a" src="assets/brand/ribbon-sweep.png" alt=""></div>'
                  '<div class="sweep flip" data-layout-ignore><img id="sweep-b" src="assets/brand/ribbon-sweep.png" alt=""></div>')
        end_back = '<img class="backdrop" src="assets/brand/backdrop.png" alt="">'
    e = spec.get("end", {})
    title = f'<div id="title"><span>{esc(spec["title"])}</span></div>' if spec.get("title") else ""
    badge = ('<div id="demo">DEMO · cartoon stand-in</div>' if demo else '<div id="ai">AI presenter</div>')
    note = "Demo with a cartoon stand-in. Not for posting." if demo else "The presenter in this video is AI-generated."
    if client:  # owner's call (2026-12-10): no labels on client previews and on ads that show the owner himself
        badge, note = "", ""
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1080, height=1920" />
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="assets/captions.js"></script>
<script src="assets/motion.js"></script>
<script src="assets/fx.js"></script>
<script src="assets/engine.js"></script>
<style>
{(HERE / "style.css").read_text()}
{page_css}
</style>
</head>
<body>
<div id="root" class="{"dark" if R["dark"] else "day" if R["decor"] else ""}" data-composition-id="main" data-start="0" data-duration="{dur}" data-width="1080" data-height="1920">
{(HERE / "symbols.html").read_text()}
  <div id="page" data-layout-ignore>{'<img class="backdrop" src="assets/brand/backdrop.png" alt=""><img id="rib-low" src="assets/brand/ribbon-left.png" alt="">' if R["glow"] else ""}{DECOR if R["decor"] and not R["glow"] else ""}<div class="grid"></div><div class="glow" style="width:1000px;height:1000px;left:-480px;top:-320px;background:#CFE0FF"></div></div>
  <div id="shake"><div id="cam"><div id="cam-clip">{cam}</div></div></div>

  <div class="clip scene" id="s-talk" data-start="0" data-duration="{end}" data-track-index="1">
    <div id="scrim" data-layout-ignore></div>
    {badge}
    {title}
    {behind_front}
    {"".join(html_phone)}
    {"".join(html_stage)}
    {"".join(html_gfx)}
    <div id="panel"><img id="panel-ribbon" src="assets/brand/ribbon.png" alt="" data-layout-ignore>{"".join(html_panel)}</div>
    {"".join(caption_html(c, layout_of[c["id"]]) for c in caps if layout_of[c["id"]] != "behind")}
  </div>

  <div class="clip scene" id="s-end" data-start="{end}" data-duration="{round(dur - end, 3)}" data-track-index="2">
    <div class="fill" style="background:{"#FFFFFF" if R["glow"] else "#F7F9FF"}" data-layout-ignore>
      {end_back}<div class="grid" id="end-grid"></div><div class="glow" id="gl1" style="width:1000px;height:1000px;left:-480px;top:-320px;background:#CFE0FF"></div>
      <div class="glow" id="gl2" style="width:900px;height:900px;right:-480px;top:1150px;background:#D9E7FF"></div>
      <img id="end-ribbon" src="assets/brand/{"ribbon-left.png" if R["glow"] else "ribbon.png"}" alt="" style="position:absolute;left:0;bottom:0;width:1320px">
    </div>
    <div class="fill" id="end-cam">
{(HERE / "logo.html").read_text()}
      <div class="cap on-light" id="free"><span class="sm" style="font-size:94px">{esc(e.get("line", "Ask Vi."))}</span><span class="hero" style="font-size:{fit(e.get("hero", "It's free."), 170, per=0.64)}px">{esc(e.get("hero", "It's free."))}</span></div>
      <div class="btn amber" id="cta">{esc(e.get("button", "Ask Vi now"))}</div>
      <div id="url">{esc(e.get("url", "askvi.ae"))}</div>
      <div id="note">{note}</div>
    </div>
    <svg class="cursor" id="cur-end" viewBox="0 0 24 24"><use href="#i-cursor"/></svg>
  </div>

  <div id="flash" data-layout-ignore></div>
  <div id="wipe" data-layout-ignore></div>{sweeps}
  <audio id="mix" src="assets/audio/mix.wav" data-start="0" data-duration="{dur}" data-volume="1"></audio>
</div>
<script>ENGINE({json.dumps(R)});</script>
</body>
</html>
'''
    (out / "index.html").write_text(page)
    kind = "cartoon demo" if demo else f"{len(takes)} real take(s)"
    print(f"built {out}: {kind}, {dur}s, {share:.0%} of words matched")


def plan(d):
    spec, caps = load_spec(d)
    times = paced([w for c in caps for w in c["words"]])
    i = 0
    for bi, beat in enumerate(spec["beats"]):
        n = sum(len(c["words"]) for c in caps if c["beat"] == bi)
        extra = [g["type"] + (":" + g["name"] if g["type"] == "fx" else "") for g in beat.get("gfx", [])] + beat.get("vfx", [])
        if beat.get("screen"):
            extra.insert(0, "screen:" + beat["screen"])
        print(f'{bi + 1:>2}  {times[i][0]:5.1f}-{times[i + n - 1][1]:5.1f}s  {beat["layout"]:<6} {" ".join(beat["captions"])}  [{", ".join(extra)}]')
        i += n
    talk = len(times) * 0.39 + 0.3
    takes = max(1, math.ceil(len(times) / 38))
    total = takes * (CREDITS["take"] + CREDITS["upscale"])
    print(f"\n{len(times)} words, about {talk:.0f}s talking + 3s end card = {talk + 3:.0f}s")
    print(f"{takes} take(s) of up to 15s (about 37 words fill one). Demo: free, made here, no Higgsfield. Final video on Higgsfield: about {total} credits "
          f"({CREDITS['take']} per take + {CREDITS['upscale']} upscale), only after the demo is approved.")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("reel_dir")
    ap.add_argument("--demo", action="store_true")
    ap.add_argument("--client", action="store_true", help="with --demo: no demo labels")
    ap.add_argument("--ads", action="store_true", help="real takes, no labels: only when the presenter is the owner himself and he asked")
    ap.add_argument("--plan", action="store_true")
    ap.add_argument("--script", action="store_true")
    a = ap.parse_args()
    d = Path(a.reel_dir).resolve()
    if a.plan:
        plan(d)
    elif a.script:
        print(spoken_text(load_spec(d)[1]))
    else:
        build(d, (a.demo or a.client) and not a.ads, a.client or a.ads)
