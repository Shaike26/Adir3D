#!/usr/bin/env bash
# Puts the two recordings into the desktop window and the phone on bg.png -> one 1920x1080 MP4.
# Usage: ./compose.sh DESKTOP_FRAMES_DIR MOBILE_FRAMES_DIR "Adir Assayag - desktop and mobile.mp4"
set -euo pipefail
D=$1; M=$2; OUT=$3; HERE=$(cd "$(dirname "$0")" && pwd)
N=$(ls "$D"/f*.jpg | wc -l); T=$(python3 -c "print($N/24)")
ffmpeg -v error -y -loop 1 -i "$HERE/bg.png" \
  -framerate 24 -i "$D/f%04d.jpg" -framerate 24 -i "$M/f%04d.jpg" \
  -i "$HERE/dmask.png" -i "$HERE/pmask.png" -i "$HERE/notch.png" \
  -filter_complex "\
[1:v]scale=1280:800:flags=lanczos,format=rgba[d0];[3:v]format=gray,loop=-1:1,setpts=N/24/TB[dm];[d0][dm]alphamerge[d];\
[2:v]scale=400:865:flags=lanczos,format=rgba[m0];[4:v]format=gray,loop=-1:1,setpts=N/24/TB[pm];[m0][pm]alphamerge[m];\
[0:v]fps=24,format=rgba[bg];[bg][d]overlay=96:194[a];[a][m]overlay=1424:135[b];\
[b][5:v]overlay=1574:141,format=yuv420p[out]" \
  -map "[out]" -t "$T" -c:v libx264 -preset veryfast -crf 20 -movflags +faststart "$OUT"
