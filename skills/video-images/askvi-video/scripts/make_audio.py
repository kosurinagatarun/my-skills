#!/usr/bin/env python3
"""Build the music bed and the effects track for a video project.

Usage: python make_audio.py <project_dir>
Reads <project_dir>/cues.json, writes assets/audio/bed.wav and assets/audio/fx.wav.

cues.json: {"duration": s, "music": path, "music_trim": [start, end], "sfx_dir": path,
            "cues": [[name, time_s, gain_or_length], ...]}
`tap` and `whoosh` come from sfx_dir. `tick`, `pop`, `chime` and `typing` are synthesised.
For `typing` the third value is how long the typing lasts, in seconds.
"""
import json, subprocess, sys, wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np

SR = 48000
project = Path(sys.argv[1])
cfg = json.loads((project / "cues.json").read_text())
FF = imageio_ffmpeg.get_ffmpeg_exe()
N = int(cfg["duration"] * SR)


def load(path):
    raw = subprocess.run([FF, "-v", "error", "-i", str(path), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()


def save(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(data, -1, 1) * 32767).astype("<i2").tobytes())


def env(n, attack, decay):
    t = np.arange(n) / SR
    return np.minimum(t / attack, 1) * np.exp(-t / decay)


def tone(freq, length, attack=0.003, decay=0.05):
    n = int(length * SR)
    return np.sin(2 * np.pi * freq * np.arange(n) / SR) * env(n, attack, decay)


def stereo(x):
    return np.repeat(x[:, None], 2, axis=1).astype(np.float32)


rng = np.random.default_rng(7)  # fixed seed: same input, same audio


def key():
    n = int(0.03 * SR)
    return rng.standard_normal(n) * env(n, 0.001, 0.005) * 0.12


tick = stereo(tone(2100, 0.05, 0.001, 0.008) * 0.25)
pop = stereo(tone(520, 0.16, 0.002, 0.035) * 0.35 + tone(1040, 0.16, 0.002, 0.02) * 0.12)
chime_n = int(0.9 * SR)
chime = np.zeros(chime_n)
for i, f in enumerate((880, 1318.5)):
    part = tone(f, 0.75, 0.004, 0.2) * 0.2
    start = int(i * 0.09 * SR)
    chime[start:start + len(part)] += part
chime = stereo(chime)
files = {name: load(project / cfg["sfx_dir"] / f"{name}.mp3") for name in ("tap", "whoosh")}

fx = np.zeros((N, 2), np.float32)


def place(sound, at, gain=1.0):
    i = int(at * SR)
    if i >= N:
        return
    part = sound[: N - i]
    fx[i:i + len(part)] += part * gain


for name, at, value in cfg["cues"]:
    if name == "typing":
        t = at
        while t < at + value:
            place(stereo(key()), t)
            t += 0.045 + rng.random() * 0.03
    else:
        place({"tick": tick, "pop": pop, "chime": chime}.get(name, files.get(name)), at, value)
save(project / "assets/audio/fx.wav", fx)

# music bed: trim the silence, loop with a crossfade until it covers the film, fade the end
music = load(project / cfg["music"])
a, b = (int(x * SR) for x in cfg["music_trim"])
loop = music[a:b]
X = int(1.5 * SR)
bed = loop.copy()
while len(bed) < N:
    ramp = np.linspace(0, 1, X)[:, None].astype(np.float32)
    bed[-X:] = bed[-X:] * (1 - ramp) + loop[:X] * ramp
    bed = np.concatenate([bed, loop[X:]])
bed = bed[:N]
F = int(1.2 * SR)
bed[-F:] *= np.linspace(1, 0, F)[:, None]
save(project / "assets/audio/bed.wav", bed)
print("wrote bed.wav and fx.wav")
