#!/usr/bin/env bash
# Build the sound and caption timings, then render locally (free).
# Usage: render.sh <project_dir> <out.mp4>
set -euo pipefail
SKILL=$(cd "$(dirname "$0")/.." && pwd)
V1=$SKILL/../askvi-video          # shared tool setup and quality check live in the v1 skill
TOOLS=${ASKVI_VIDEO_TOOLS:-/root/.cache/askvi-video-tools}
PROJECT=$(cd "$1" && pwd)
OUT=$(realpath -m "$2")
export PATH="$TOOLS/bin:$PATH" DO_NOT_TRACK=1 HYPERFRAMES_TELEMETRY_DISABLED=1
[ -x "$TOOLS/bin/ffprobe" ] || bash "$V1/scripts/setup.sh"
"$TOOLS/venv/bin/python" "$SKILL/scripts/build.py" "$PROJECT"
RAW="${OUT%.mp4}.raw.mp4"
# This server also runs the live product: low priority and two workers only.
( cd "$PROJECT" && nice -n 10 npx -y hyperframes@0.10.30 render --quality high --fps 30 --workers 2 -o "$RAW" )
ffmpeg -v error -y -i "$RAW" -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:v copy -c:a aac -b:a 192k -movflags +faststart "$OUT"
rm -f "$RAW"
echo "rendered $OUT"
