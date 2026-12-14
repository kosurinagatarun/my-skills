# fixtakes.py: put correctly said phrases over the wrong ones, cut the stutters out of picture and sound,
# then clean the voice (noise, room echo tails) with one chain for all 8 clips.
import subprocess, numpy as np, wave, shutil
FF = '/root/.cache/askvi-video-tools/bin/ffmpeg'; SR = 48000
def load(p, a=None, b=None, tempo=1.0):
    cmd = [FF, '-v', 'error'] + (['-ss', str(a), '-to', str(b)] if a is not None else []) + ['-i', p, '-ac', '1', '-ar', str(SR)]
    if tempo != 1.0: cmd += ['-af', f'atempo={tempo:.4f}']
    return np.frombuffer(subprocess.run(cmd + ['-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).copy()
def save(p, x):
    with wave.open(p, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
def put(x, ts, te, f, fs, fe, fit=True):
    """replace x[ts:te] by phrase f[fs:fe]; fit=True time-fits it, else natural speed then silence"""
    tempo = (fe - fs) / (te - ts) if fit else 1.0
    tempo = min(max(tempo, 0.8), 1.35)
    y = load(f, fs - 0.03, fe + 0.03, tempo)
    a = int((ts - 0.03) * SR); L = min(len(y), int((te - ts + 0.06) * SR))
    y = y[:L]; seg = x[a:a + L]
    y *= np.sqrt((seg ** 2).mean() / max((y ** 2).mean(), 1e-9))
    c = int(0.03 * SR); r = np.linspace(0, 1, c, dtype=np.float32)
    y[:c] = seg[:c] * (1 - r) + y[:c] * r; y[-c:] = y[-c:] * (1 - r) + seg[-c:] * r
    gap = int((te - ts + 0.06) * SR) - L
    x[a:a + L] = y
    if gap > 0: x[a + L:a + L + gap] *= 0.0
    print(f'  {f} -> {ts}-{te}s tempo {tempo:.2f}')
def cut_video(n, keep):  # keep = [(start, end), ...] of the clip, in seconds
    parts = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v{i}];' for i, (a, b) in enumerate(keep))
    cat = ''.join(f'[v{i}]' for i in range(len(keep))) + f'concat=n={len(keep)}:v=1:a=0[v]'
    subprocess.run([FF, '-v', 'error', '-y', '-i', f'up{n}.mp4', '-filter_complex', parts + cat, '-map', '[v]', '-c:v', 'libx264', '-crf', '14', '-preset', 'medium', '-pix_fmt', 'yuv420p', f'upcut{n}.mp4'], check=True)
def cut_audio(x, keep):
    return np.concatenate([x[int(a * SR):int(b * SR)] for a, b in keep])
CHAIN = ('highpass=f=85,afftdn=nr=10:nf=-42,equalizer=f=250:t=q:w=1.0:g=-2.5,equalizer=f=3500:t=q:w=1.2:g=-1,'
         'agate=threshold=0.02:ratio=2.5:attack=5:release=180:range=0.25,'
         'acompressor=threshold=-22dB:ratio=2.5:attack=8:release=120:makeup=2,loudnorm=I=-18:TP=-2:LRA=7')
edits = {1: [(1.00, 2.94, 'fixA.mp3', 1.08, 3.62, True), (8.24, 10.32, 'fixB.mp3', 1.66, 3.68, True)],
         3: [(6.30, 8.58, 'fixC.mp3', 2.20, 4.28, False)],
         4: [(5.64, 8.94, 'fix4.mp3', 0.0, 2.94, False)],
         8: [(10.74, 12.22, 'fixE.mp3', 1.42, 2.76, True)]}
cuts = {3: [(0, 8.58), (11.40, 99)], 4: [(0, 8.94), (10.80, 99)]}
for n in range(1, 9):
    x = load(f'a{n}-raw.wav')
    for ts, te, f, fs, fe, fit in edits.get(n, []):
        put(x, ts, te, f, fs, fe, fit)
    if n in cuts:
        end = len(x) / SR; keep = [(a, min(b, end)) for a, b in cuts[n]]
        x = cut_audio(x, keep); cut_video(n, keep); print(f'  clip {n}: cut', keep)
    else:
        shutil.copy(f'up{n}.mp4', f'upcut{n}.mp4')
    save(f'b{n}-raw.wav', x)
    subprocess.run([FF, '-v', 'error', '-y', '-i', f'b{n}-raw.wav', '-af', CHAIN, '-ar', str(SR), f'b{n}.wav'], check=True)
    subprocess.run([FF, '-v', 'error', '-y', '-i', f'upcut{n}.mp4', '-i', f'b{n}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', f'kk{n}.mp4'], check=True)
    print('clip', n, 'ready')
