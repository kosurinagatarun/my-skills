#!/usr/bin/env python3
"""Turn timing.json into the sound mix and the caption timings.

Usage: python build.py <project_dir>
Writes assets/audio/mix.wav (voice + ducked music + effects) and assets/captions.js.

timing.json is the only place times live:
  duration   film length, seconds
  voice      [{file, at, chunks: [[id, "spoken words"], ...]}]
  music      {file, plan: [[from, to, gain], ...], duck}   segments are joined in order
  sfx_dir    folder with tap.mp3 and whoosh.mp3
  cues       [[name, time, gain_or_length]]  tap, whoosh, tick, pop, chime, boom, typing
"""
import json, subprocess, sys, wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np

SR = 48000
project = Path(sys.argv[1])
cfg = json.loads((project / "timing.json").read_text())
FF = imageio_ffmpeg.get_ffmpeg_exe()
N = int(cfg["duration"] * SR)


def load(path):
    raw = subprocess.run([FF, "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def add(track, sound, at, gain=1.0):
    i = int(at * SR)
    if i < len(track):
        part = sound[: len(track) - i]
        track[i:i + len(part)] += part * gain


# ---------- where the voice actually speaks ----------
def segments(x, min_gap=0.2):
    """Voiced stretches (start, end) in seconds. Pauses shorter than min_gap are ignored."""
    mono, hop = x.mean(axis=1), SR // 100
    rms = np.array([np.sqrt(np.mean(mono[k:k + hop] ** 2)) for k in range(0, len(mono) - hop, hop)])
    on = rms > max(rms.max() * 0.04, 0.004)
    segs = []
    for k in np.flatnonzero(on):
        t = k / 100
        if segs and t - segs[-1][1] < min_gap:
            segs[-1][1] = t + 0.01
        else:
            segs.append([t, t + 0.01])
    return [s for s in segs if s[1] - s[0] > 0.12] or [[0, len(x) / SR]]


def align(segs, chunks):
    """One voiced stretch per chunk when the counts match, else share the voiced time by length."""
    if len(segs) == len(chunks):
        return [(a, b) for a, b in segs]
    weights = [len(text) + 2 for _, text in chunks]
    total = sum(b - a for a, b in segs)

    def clock(v):  # voiced seconds -> real seconds
        for a, b in segs:
            if v <= b - a + 1e-6:
                return a + v
            v -= b - a
        return segs[-1][1]

    out, done = [], 0
    for w in weights:
        v0, v1 = total * done / sum(weights), total * (done + w) / sum(weights)
        out.append([clock(v0 + 0.001), clock(v1)])
        done += w
    # a real pause is a better boundary than the estimate: pull the nearest chunk start onto it
    for (_, pause_from), (pause_to, _) in zip(segs, segs[1:]):
        if len(out) < 2:
            break
        i = min(range(1, len(out)), key=lambda k: abs(out[k][0] - pause_to))
        if abs(out[i][0] - pause_to) < 0.6:
            out[i][0], out[i - 1][1] = pause_to, pause_from
    return out


voice = np.zeros((N, 2), np.float32)
captions, spoken = {}, []
for line in cfg["voice"]:
    x = load(project / line["file"])
    add(voice, x, line["at"])
    segs = segments(x)
    spoken += [(line["at"] + a, line["at"] + b) for a, b in segs]
    for (cid, _), (a, b) in zip(line["chunks"], align(segs, line["chunks"])):
        captions[cid] = {"s": round(line["at"] + a, 3), "d": round(b - a, 3)}
    end = line["at"] + segs[-1][1]
    print(f'{line["file"]}: speaks {line["at"] + segs[0][0]:.2f}-{end:.2f}')
    if end > cfg["duration"]:
        sys.exit(f'{line["file"]} ends after the film does')
for a, b in zip(cfg["voice"], cfg["voice"][1:]):
    if a["at"] + segments(load(project / a["file"]))[-1][1] > b["at"] + 0.05:
        sys.exit(f'{a["file"]} runs into {b["file"]}: move the second line later')
(project / "assets/captions.js").write_text("window.CAP = " + json.dumps(captions) + ";\n")

# ---------- music, ducked under the voice ----------
music = load(project / cfg["music"]["file"])
X = int(0.03 * SR)
ramp = np.linspace(0, 1, X, dtype=np.float32)[:, None]
bed = np.zeros((0, 2), np.float32)
for a, b, gain in cfg["music"]["plan"]:
    part = music[int(a * SR):int(b * SR)] * gain
    part[:X] *= ramp
    part[-X:] *= ramp[::-1]
    bed = np.concatenate([bed, part])
if len(bed) < N:
    sys.exit(f"music plan covers {len(bed) / SR:.1f}s, the film is {N / SR:.1f}s")
bed = bed[:N]
duck = np.ones(N, np.float32)
for a, b in spoken:
    duck[max(0, int((a - 0.08) * SR)):int((b + 0.12) * SR)] = cfg["music"]["duck"]
kernel = int(0.12 * SR)
smooth = np.convolve(np.pad(duck, kernel, mode="edge"), np.ones(kernel) / kernel, mode="same")[kernel:-kernel]
bed *= smooth[:, None].astype(np.float32)
F = int(1.0 * SR)
bed[-F:] *= np.linspace(1, 0, F, dtype=np.float32)[:, None]

# ---------- effects ----------
rng = np.random.default_rng(7)  # fixed seed: same input, same audio


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(t / attack, 1) * np.exp(-t / decay)


def tone(freq, length, attack=0.003, decay=0.05):
    n = int(length * SR)
    return np.sin(2 * np.pi * freq * np.arange(n) / SR) * env(n, attack, decay)


def stereo(x):
    return np.repeat(x[:, None], 2, axis=1).astype(np.float32)


def key():
    n = int(0.03 * SR)
    return stereo(rng.standard_normal(n) * env(n, 0.001, 0.005) * 0.12)


chime = np.zeros(int(0.9 * SR))
for i, f in enumerate((880, 1318.5)):
    part = tone(f, 0.75, 0.004, 0.2) * 0.2
    chime[int(i * 0.09 * SR):int(i * 0.09 * SR) + len(part)] += part
sounds = {
    "tick": stereo(tone(2100, 0.05, 0.001, 0.008) * 0.25),
    "pop": stereo(tone(520, 0.16, 0.002, 0.035) * 0.35 + tone(1040, 0.16, 0.002, 0.02) * 0.12),
    "chime": stereo(chime),
    "boom": stereo(tone(55, 0.9, 0.004, 0.22) * 0.7 + tone(110, 0.9, 0.004, 0.1) * 0.25),
}
for name in ("tap", "whoosh"):
    sounds[name] = load(project / cfg["sfx_dir"] / f"{name}.mp3")
fx = np.zeros((N, 2), np.float32)
for name, at, value in cfg["cues"]:
    if name == "typing":
        t = at
        while t < at + value:
            add(fx, key(), t)
            t += 0.045 + rng.random() * 0.03
    else:
        add(fx, sounds[name], at, value)

mix = voice + bed + fx * 0.7
mix /= max(1.0, float(np.abs(mix).max()) / 0.97)
with wave.open(str(project / "assets/audio/mix.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype("<i2").tobytes())
print("wrote mix.wav and captions.js")
