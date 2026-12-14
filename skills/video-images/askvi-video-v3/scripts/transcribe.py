"""Word timestamps for a presenter clip. Runs in the Higgsfield sandbox, which has faster-whisper.

Usage: python3 transcribe.py <clip.mp4>   prints [[start, end, "word"], ...]
"""
import json, sys
from faster_whisper import WhisperModel

model = WhisperModel("small", device="cpu", compute_type="int8")
segments, _ = model.transcribe(sys.argv[1], word_timestamps=True, language="en")
print(json.dumps([[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segments for w in s.words]))
