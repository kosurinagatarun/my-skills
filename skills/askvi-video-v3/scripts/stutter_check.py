# verbatim-ish transcript of short windows, to catch stutters and repeats whisper normally hides
import sys, wave, numpy as np
from faster_whisper import WhisperModel
w = wave.open(sys.argv[1]); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel('small', device='cpu', compute_type='int8')
P = "Umm, let me think like, hmm... Okay, here's what I'm, like, thinking. I- I mean, the the, uh, A, E, D."
for spec in sys.argv[2:]:
    s, e = map(float, spec.split('-'))
    seg, _ = m.transcribe(a[int(s * 16000):int(e * 16000)], language='en', initial_prompt=P, condition_on_previous_text=False, word_timestamps=True, temperature=0)
    print(f'{s}-{e}:', ' | '.join(f'{x.start + s:.2f} {x.word.strip()}' for g in seg for x in g.words))
