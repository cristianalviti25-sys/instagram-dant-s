#!/usr/bin/env bash
# Mix the sound, add it to the rendered video and write the final MP4.
# Usage (from reel/): tools/finish_reel.sh <reel-dir> <video.mp4> <out.mp4>
set -euo pipefail
proj=$1 video=$2 out=$3
tmp=$(mktemp -d)
PYTHONDONTWRITEBYTECODE=1 python3 tools/mix_audio.py "$proj" "$tmp/audio.wav" -1.6
ffmpeg -y -v error -i "$tmp/audio.wav" -af alimiter=limit=0.84:attack=5:release=60:level=false:latency=true -ar 48000 -c:a aac -b:a 192k "$tmp/audio.m4a"
ffmpeg -y -v error -i "$video" -i "$tmp/audio.m4a" -map 0:v -map 1:a -c copy -shortest -movflags +faststart "$out"
rm -rf "$tmp"
ffmpeg -nostats -i "$out" -af ebur128=peak=true -f null - 2>&1 | grep -A12 Summary | grep -E " I:|Peak:" | tr -s ' '
ls -la "$out"
