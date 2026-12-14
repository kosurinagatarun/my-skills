#!/usr/bin/env python3
"""A free demo voice, made on this server: Kokoro (open source, Apache 2.0) speaks the script,
faster-whisper times every word. No Higgsfield, no credits.

  /root/.cache/askvi-video-tools/voice-venv/bin/python voice.py <reel_dir> [--voice am_michael] [--speed 1.0]
"""
import argparse, json, os, re, subprocess, sys
from pathlib import Path

TOOLS = Path("/root/.cache/askvi-video-tools")
MODELS = TOOLS / "voice-models"
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "engine"))
import numpy as np
import soundfile as sf
import reel
from kokoro_onnx import Kokoro
from faster_whisper import WhisperModel

ap = argparse.ArgumentParser()
ap.add_argument("reel_dir")
ap.add_argument("--voice")
ap.add_argument("--speed", type=float, default=1.0)
a = ap.parse_args()
d = Path(a.reel_dir).resolve()
spec, caps = reel.load_spec(d)
voice = a.voice or ("af_heart" if spec.get("presenter") == "woman" else "am_michael")
text = reel.spoken_text(caps)

tts = Kokoro(str(MODELS / "kokoro-v1.0.onnx"), str(MODELS / "voices-v1.0.bin"))
parts, rate = [], 24000
for sentence in re.split(r"(?<=[.?!])\s+", text.replace("...", ".")):
    samples, rate = tts.create(sentence, voice=voice, speed=a.speed, lang="en-us")
    parts += [samples, np.zeros(int(rate * 0.22), samples.dtype)]
media = d / "media"
media.mkdir(exist_ok=True)
sf.write(media / "demo-voice.wav", np.concatenate(parts), rate)
subprocess.run([str(TOOLS / "bin/ffmpeg"), "-v", "error", "-y", "-i", str(media / "demo-voice.wav"),
                "-b:a", "192k", str(media / "demo-voice.mp3")], check=True)

whisper = WhisperModel("base.en", device="cpu", compute_type="int8", cpu_threads=3, download_root=str(MODELS))
audio = np.concatenate(parts).astype(np.float32)  # given as samples: the library's own file reader is out of date
audio = np.interp(np.arange(0, len(audio), rate / 16000), np.arange(len(audio)), audio).astype(np.float32)
segments, _ = whisper.transcribe(audio, language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False, vad_filter=True)
words = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for s in segments for w in s.words]
(media / "demo-voice.words.json").write_text(json.dumps(words))
(media / "demo-voice.wav").unlink()
share = reel.align([w for c in caps for w in c["words"]], words)[1]
print(f"voice {voice}: {words[-1][1]:.1f}s, {share:.0%} of the script heard back")
print(" ".join(w[2] for w in words))
