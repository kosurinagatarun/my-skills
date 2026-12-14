"""Prepare a real take for the glow look: 1080x1920, light sharpen, the light-grey studio wall pushed to
pure white (only near-white, colourless pixels move), soft white feather at the side edges.
With an out name ending .webm the wall becomes transparent instead (VP9 with alpha): a true cut-out of the
person, so the backdrop and ribbons sit behind them untouched. Use .webm for the glow look.
Usage: clean_take.py <in.mp4> <out.mp4|out.webm>   (run with the tools venv python)"""
import subprocess, sys
import numpy as np

FF = "/root/.cache/askvi-video-tools/bin/ffmpeg"
src, dst = sys.argv[1], sys.argv[2]
W, H = 1080, 1920
fps = subprocess.run([FF.replace("ffmpeg", "ffprobe"), "-v", "error", "-select_streams", "v:0", "-show_entries",
                      "stream=r_frame_rate", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip()
dec = subprocess.Popen([FF, "-v", "error", "-i", src, "-vf", f"scale={W}:{H}:flags=lanczos,unsharp=5:5:0.6",
                        "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
alpha = dst.endswith(".webm")
codec = (["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "18", "-b:v", "0", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4",
          "-auto-alt-ref", "0", "-c:a", "libopus", "-b:a", "160k"] if alpha else
         ["-c:v", "libx264", "-crf", "16", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "copy"])
enc = subprocess.Popen([FF, "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba" if alpha else "rgb24", "-s", f"{W}x{H}", "-r", fps,
                        "-i", "-", "-i", src, "-map", "0:v", "-map", "1:a?", *codec, dst], stdin=subprocess.PIPE)
edge = np.ones(W, np.float32)
f = 20  # a hairline soft edge only: a wide fade made the chair melt away at the sides
edge[:f] = np.linspace(0, 1, f) ** 1.5
edge[-f:] = edge[:f][::-1]
if alpha:  # owner: never a fade or soft edge on his sides in a cut-out
    edge[:] = 1
edge = edge[None, :, None]
import os
wall_lo = float(os.environ.get("WALL_LO", "165"))  # lower (e.g. 120) when the wall has soft shadows that must go too
natural = os.environ.get("NATURAL") == "1"  # a phone-camera look: slightly warm grade and fine grain on the person only
rng = np.random.default_rng(11)
frame = 0
while True:
    buf = dec.stdout.read(W * H * 3)
    if len(buf) < W * H * 3:
        break
    x = np.frombuffer(buf, np.uint8).reshape(H, W, 3).astype(np.float32)
    frame += 1
    lum = x.mean(axis=2, keepdims=True)
    sat = (x.max(axis=2, keepdims=True) - x.min(axis=2, keepdims=True)) / 255
    k = np.clip((lum - wall_lo) / 35, 0, 1) * np.clip((0.10 - sat) / 0.05, 0, 1)  # wall only
    if natural:
        x = x * np.array([1.035, 1.0, 0.955], np.float32)          # a touch warmer
        x = (x - 128) * 1.04 + 128                                 # a touch more contrast
        x = x + rng.normal(0, float(os.environ.get("GRAIN", "3.2")), (H // 2, W // 2, 1)).repeat(2, 0).repeat(2, 1)  # fine luminance grain
    if alpha:
        a = (1 - k) * edge
        out = np.concatenate([x, a * 255], axis=2)
    else:
        out = 255 - (255 - (x + (255 - x) * k)) * edge
    enc.stdin.write(np.clip(out, 0, 255).astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait(); dec.wait()
print("cleaned", dst)
