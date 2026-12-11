#!/bin/bash
# kullanım: b_stills.sh <bolum_no> <çıktı.png> t1 t2 ... → bölümden'den kareler, 3 sütunlu montaj (her kare 640x360)
BN=$1; out=$2; shift 2; cd "$(dirname "$0")/.."; d=$(mktemp -d); i=0
for t in "$@"; do node scripts/serve_shot.mjs "sahneler/bolum${BN}.html?t=$t" $d/$(printf %03d $i).png 1920 1080 >/dev/null 2>&1 & i=$((i+1)); if (( i % 2 == 0 )); then wait; fi; done; wait
python3 - "$d" "$out" <<'PY'
import sys,glob; from PIL import Image, ImageDraw
fs=sorted(glob.glob(sys.argv[1]+'/*.png')); n=len(fs); r=(n+2)//3; M=Image.new('RGB',(1920,360*r))
for i,f in enumerate(fs): M.paste(Image.open(f).convert('RGB').crop((0,0,960,540)).resize((640,360)),((i%3)*640,(i//3)*360))
M.save(sys.argv[2])
PY
rm -rf $d
