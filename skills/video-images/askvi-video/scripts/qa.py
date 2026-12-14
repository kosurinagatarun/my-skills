#!/usr/bin/env python3
"""Quality gate for a rendered AskVi video.

Usage: python qa.py <video.mp4> [--sheet out.jpg] [--end-card 2.6]

Fails (exit 1) when the picture sits still, the first frame is blank, the size or frame rate
is wrong, or the loudness is off. Writes a contact sheet: LOOK AT IT. The numbers catch dead
video; only your eyes catch clipped text, overlaps and wrong content.
"""
import argparse, io, re, subprocess, sys

import imageio_ffmpeg
import numpy as np
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("video")
ap.add_argument("--sheet", default=None)
ap.add_argument("--end-card", type=float, default=2.6, help="seconds at the end allowed to hold")
ap.add_argument("--max-still", type=float, default=0.8, help="longest allowed frozen stretch")
a = ap.parse_args()
FF = imageio_ffmpeg.get_ffmpeg_exe()

info = subprocess.run([FF, "-i", a.video], capture_output=True, text=True).stderr
h, m, s = re.search(r"Duration: (\d+):(\d+):([\d.]+)", info).groups()
dur = int(h) * 3600 + int(m) * 60 + float(s)
w, ht = map(int, re.search(r"Video:.*?, (\d{3,5})x(\d{3,5})", info).groups())
fps = float(re.search(r"([\d.]+) fps", info).group(1))

SW, SH = (108, 192) if ht > w else (192, 108)
raw = subprocess.run([FF, "-v", "error", "-i", a.video, "-vf", f"scale={SW}:{SH},format=gray", "-f", "rawvideo", "-"],
                     capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, SH, SW).astype(np.int16)
# share of pixels that visibly change from one frame to the next
changed = (np.abs(np.diff(frames, axis=0)) > 6).mean(axis=(1, 2))
still = changed < 0.004

stretches, start = [], None
for i, q in enumerate(list(still) + [False]):
    if q and start is None:
        start = i
    if not q and start is not None:
        t0, t1 = start / fps, (i + 1) / fps
        if t1 - t0 > a.max_still and t0 < dur - a.end_card:
            stretches.append((round(t0, 2), round(t1, 2)))
        start = None

body = still[: int((dur - a.end_card) * fps)]
still_share = float(body.mean()) if len(body) else 0.0
first_blank = float(frames[0].std()) < 8

loud = subprocess.run([FF, "-i", a.video, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", loud)
lufs = float(lufs[-1]) if lufs else None

problems = []
if (w, ht) not in ((1080, 1920), (1920, 1080), (1080, 1080), (1080, 1350)):
    problems.append(f"size {w}x{ht}")
if fps < 29.9:
    problems.append(f"frame rate {fps}")
if stretches:
    problems.append(f"frozen picture at {stretches}")
if still_share > 0.25:
    problems.append(f"{still_share:.0%} of the film before the end card is frozen (limit 25%)")
if first_blank:
    problems.append("first frame is blank: it is the thumbnail and the hook")
if lufs is None or not -16 <= lufs <= -12:
    problems.append(f"loudness {lufs} LUFS (want about -14)")

print(f"{w}x{ht} {fps:g}fps {dur:.2f}s  loudness {lufs} LUFS  still before end card {still_share:.0%}")

if a.sheet:
    step = max(dur / 40, 0.25)
    tw = 216 if ht > w else 384
    images = []
    t = 0.0
    while t < dur - 0.03:
        png = subprocess.run([FF, "-v", "error", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1", "-vf",
                              f"scale={tw}:-1", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True).stdout
        if png:
            im = Image.open(io.BytesIO(png)).convert("RGB")
            d = ImageDraw.Draw(im)
            d.rectangle([0, 0, 38, 13], fill="black")
            d.text((3, 1), f"{t:.1f}", fill=(0, 255, 0))
            images.append(im)
        t += step
    cols = 8 if ht > w else 5
    cw, ch = images[0].size
    sheet = Image.new("RGB", (cols * (cw + 4), -(-len(images) // cols) * (ch + 4)), (255, 0, 255))
    for i, im in enumerate(images):
        sheet.paste(im, ((i % cols) * (cw + 4), (i // cols) * (ch + 4)))
    sheet.save(a.sheet, quality=88)
    print("sheet", a.sheet)

if problems:
    print("FAIL:\n  - " + "\n  - ".join(problems))
    sys.exit(1)
print("PASS (now look at the sheet)")
