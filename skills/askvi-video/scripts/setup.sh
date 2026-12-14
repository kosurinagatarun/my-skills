#!/usr/bin/env bash
# One-time tools for AskVi videos, kept in /root/.cache (outside the project and its backups). No system packages are changed.
set -euo pipefail
TOOLS=${ASKVI_VIDEO_TOOLS:-/root/.cache/askvi-video-tools}
mkdir -p "$TOOLS/bin"
[ -x "$TOOLS/venv/bin/python" ] || python3 -m venv "$TOOLS/venv"
"$TOOLS/venv/bin/pip" -q install imageio-ffmpeg numpy pillow
( cd "$TOOLS" && [ -f package.json ] || echo '{"private":true}' > package.json )
( cd "$TOOLS" && npm install --silent --no-audit --no-fund @ffprobe-installer/ffprobe )
ln -sf "$("$TOOLS/venv/bin/python" -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')" "$TOOLS/bin/ffmpeg"
ln -sf "$(cd "$TOOLS" && node -e 'console.log(require("@ffprobe-installer/ffprobe").path)')" "$TOOLS/bin/ffprobe"
"$TOOLS/bin/ffmpeg" -version | head -1
"$TOOLS/bin/ffprobe" -version | head -1
