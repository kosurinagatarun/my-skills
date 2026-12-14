# tr.py <media> [out.words.json]: words via faster-whisper, audio decoded by ffmpeg (no PyAV)
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
raw = subprocess.run(['/root/.cache/askvi-video-tools/bin/ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32)
m = WhisperModel('small', device='cpu', compute_type='int8')
s, _ = m.transcribe(a, language='en', word_timestamps=True)
W = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for x in s for w in x.words]
print(' '.join(w[2] for w in W)); print('last word ends', W[-1][1] if W else None)
if len(sys.argv) > 2: json.dump(W, open(sys.argv[2], 'w'))
