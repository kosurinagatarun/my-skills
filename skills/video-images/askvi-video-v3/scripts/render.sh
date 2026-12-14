#!/usr/bin/env bash
# Build a reel and render it on this server (free). Writes demo.mp4 or final.mp4 beside reel.json.
# Usage: render.sh <reel_dir> [--demo | --client]   (--client: the cartoon version with no "demo" wording, to send out)
set -euo pipefail
SKILL=$(cd "$(dirname "$0")/.." && pwd)
V1=$SKILL/../askvi-video          # shared tool setup and quality check live in the v1 skill
TOOLS=${ASKVI_VIDEO_TOOLS:-/root/.cache/askvi-video-tools}
REEL=$(cd "$1" && pwd)
MODE=${2:-}
OUT=$REEL/final.mp4; [ "$MODE" = "--demo" ] && OUT=$REEL/demo.mp4; [ "$MODE" = "--client" ] && OUT=$REEL/client.mp4; [ "$MODE" = "--ads" ] && OUT=$REEL/ad.mp4
export PATH="$TOOLS/bin:$PATH" DO_NOT_TRACK=1 HYPERFRAMES_TELEMETRY_DISABLED=1
[ -x "$TOOLS/bin/ffprobe" ] || bash "$V1/scripts/setup.sh"
"$TOOLS/venv/bin/python" "$SKILL/engine/reel.py" "$REEL" $MODE
# This server also runs the live product: low priority and two workers only.
( cd "$REEL/build" && nice -n 10 npx -y hyperframes@0.10.30 render --quality high --fps ${FPS:-30} --workers 2 -o raw.mp4 )
ffmpeg -v error -y -i "$REEL/build/raw.mp4" -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -f "$REEL/build/raw.mp4"
"$TOOLS/venv/bin/python" "$V1/scripts/qa.py" "$OUT" --end-card 3 --sheet "${OUT%.mp4}-sheet.jpg" || true
echo "rendered $OUT"
