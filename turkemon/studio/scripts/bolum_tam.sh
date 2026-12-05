#!/bin/bash
# Bölüm tam render (genel): N paralel parça → birleştir → ses ile mux. Kullanım: bolum_tam.sh <bolum_no> <çıktı_adı.mp4> [paralel=2]
set -e; cd "$(dirname "$0")/.."; B=$1; NAME=$2; P=${3:-2}; OUT=../bolum$B/video; mkdir -p $OUT/parca; TMP=$(mktemp -d)
TOT=$(python3 -c "import json;print(json.load(open('ses/bolum$B/veri.json'))['total'])")
python3 - "$TOT" "$P" > $TMP/parcalar.txt <<'PY'
import sys; T=float(sys.argv[1]); P=int(sys.argv[2]); n=P*2; step=T/n
for i in range(n): print(f"{i*step:.4f} {min(T,(i+1)*step):.4f} {i:02d}")
PY
cat $TMP/parcalar.txt | xargs -P $P -L 1 bash -c 'node scripts/bolum_render.mjs '$B' $0 $1 '$OUT'/parca/p$2.mp4'
ls $OUT/parca/p*.mp4 | sort | sed "s|^|file '$(pwd)/|;s|$|'|" > $TMP/concat.txt
ffmpeg -y -v error -f concat -safe 0 -i $TMP/concat.txt -c copy $OUT/_goruntu.mp4
ffmpeg -y -v error -i $OUT/_goruntu.mp4 -i ../bolum$B/ses/bolum${B}_tam.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest $OUT/$NAME
ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/$NAME
