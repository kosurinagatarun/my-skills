# patch.py: put regenerated phrases (in his voice) over unclear spans, time-fitted, with short crossfades
import subprocess, numpy as np, wave
FF = '/root/.cache/askvi-video-tools/bin/ffmpeg'; SR = 48000
def load(p, a=None, b=None, tempo=1.0):
    cmd = [FF, '-v', 'error'] + (['-ss', str(a), '-to', str(b)] if a is not None else []) + ['-i', p, '-ac', '1', '-ar', str(SR)]
    if tempo != 1.0: cmd += ['-af', f'atempo={tempo:.4f}']
    return np.frombuffer(subprocess.run(cmd + ['-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def save(p, x):
    with wave.open(p, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
JOBS = {4: [(9.24, 10.34, 'fix4.mp3', 2.06, 2.94)], 6: [(11.16, 12.52, 'fix6.mp3', 1.72, 3.30)], 8: [(4.70, 5.26, 'fix8.mp3', 2.06, 2.74)]}
for n in range(1, 9):
    x = load(f'vc{n}.mp4')
    for ts, te, f, fs, fe in JOBS.get(n, []):
        tempo = (fe - fs) / (te - ts)
        y = load(f, fs - 0.03, fe + 0.03, tempo)
        a, L = int((ts - 0.03 / tempo) * SR), len(y)
        seg = x[a:a + L]
        y *= np.sqrt((seg ** 2).mean() / max((y ** 2).mean(), 1e-9))   # same loudness as the words around it
        c = int(0.025 * SR); r = np.linspace(0, 1, c, dtype=np.float32)
        y[:c] = seg[:c] * (1 - r) + y[:c] * r; y[-c:] = y[-c:] * (1 - r) + seg[-c:] * r
        x[a:a + L] = y
        print(f'clip {n}: {ts}-{te}s replaced from {f} (tempo {tempo:.2f})')
    save(f'a{n}.wav', x)
