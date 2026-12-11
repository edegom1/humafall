#!/bin/bash
# Bölüm 1 tam render: N paralel parça → birleştir → ses ile mux. Kullanım: bolum1_tam.sh [paralel=2]
set -e; cd "$(dirname "$0")/.."; P=${1:-2}; OUT=../bolum1/video; mkdir -p $OUT/parca
TOT=$(python3 -c "import json;print(json.load(open('ses/bolum1/veri.json'))['total'])")
python3 - "$TOT" "$P" > /tmp/b1_parcalar.txt <<'PY'
import sys; T=float(sys.argv[1]); P=int(sys.argv[2]); n=P*2; step=T/n
for i in range(n): print(f"{i*step:.4f} {min(T,(i+1)*step):.4f} {i:02d}")
PY
cat /tmp/b1_parcalar.txt | xargs -P $P -L 1 bash -c 'node scripts/bolum1_render.mjs $0 $1 '$OUT'/parca/p$2.mp4'
ls $OUT/parca/p*.mp4 | sort | sed "s/^/file '/;s/$/'/" | sed "s|file '|file '$(pwd)/|" > /tmp/b1_concat.txt
ffmpeg -y -v error -f concat -safe 0 -i /tmp/b1_concat.txt -c copy $OUT/_goruntu.mp4
ffmpeg -y -v error -i $OUT/_goruntu.mp4 -i ../bolum1/ses/bolum1_tam.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest $OUT/TURKEMON_Bolum1_Ilk_Turkemonum.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/TURKEMON_Bolum1_Ilk_Turkemonum.mp4
