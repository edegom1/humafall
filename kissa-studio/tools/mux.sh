#!/bin/bash
# kullanım: tools/mux.sh <id> [w] [h]  — kareler + altyazı (ASS yakma) + ses karışımı -> MP4
set -e; ID=$1; W=${2:-1080}; H=${3:-1920}; cd "$(dirname "$0")/.."
O=output/$ID; FR=$O/frames_${W}x${H}; OUT=${4:-$O/${ID}_final.mp4}
ffmpeg -y -v error -framerate 24 -i $FR/%05d.jpg -i $O/audio/mix.wav \
  -vf "ass=$O/altyazi.ass:fontsdir=engine/fonts,format=yuv420p" \
  -c:v libx264 -preset medium -crf 22 -maxrate 9M -bufsize 18M -r 24 -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$OUT"
echo "yazıldı: $OUT"; ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact "$OUT"
