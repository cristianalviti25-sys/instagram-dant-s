#!/usr/bin/env bash
# Unisce video e audio del reel e fa un foglio di controllo. Uso (da cartone/): tools/finisci.sh <reel> <nome-file>
set -euo pipefail
r=$1 name=$2
ffmpeg -v error -y -i out/$r-video.mp4 -i work/$r/audio.m4a -map 0:v -map 1:a -c copy -shortest -movflags +faststart "out/$name"
ffprobe -v error -show_entries format=duration:stream=codec_name,width,height -of compact "out/$name"
ffmpeg -nostats -i "out/$name" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+I:|^\s+Peak:" | tr -s ' '
ffmpeg -v error -i "out/$name" -vf "freezedetect=n=0.001:d=0.6,blackdetect=d=0.2" -f null - 2>&1 | grep -E "freeze|black" | head -5 || true
