#!/bin/bash
# kullanım: stills.sh <çıktı_dizini> t1 t2 ... → her zaman için 960x540 önizleme PNG (canvas)
out=$1; shift; mkdir -p $out; cd "$(dirname "$0")/.."
for t in "$@"; do node scripts/serve_shot.mjs "sahneler/pilot.html?t=$t" $out/raw_$t.png 1920 1080; python3 -c "from PIL import Image; Image.open('$out/raw_$t.png').crop((0,0,960,540)).save('$out/t$t.png')"; rm $out/raw_$t.png; done
