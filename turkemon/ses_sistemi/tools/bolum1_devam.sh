#!/bin/bash
# Kaldığı yerden devam: hazır olmayan repliklerin ilk N'ini üretir. Kullanım: bolum1_devam.sh <N>
cd "$(dirname "$0")/.."; N=${1:-4}
IDS=$(python3 - "$N" <<'PY'
import json,os,sys
done={f[3:-4] for r,_,fs in os.walk("kutuphane/bolum1_ham") for f in fs}
l=[x['id'] for x in json.load(open('../bolum1/replikler.json'))['lines'] if x['id'] not in done][:int(sys.argv[1])]
print(','.join(l))
PY
)
[ -z "$IDS" ] && { echo BITTI; exit 0; }
DUBLAJ_CIKTI=bolum1_ham DUBLAJ_RAPOR=bolum1 /home/user/humafall/kissa-studio/.venv/bin/python tools/dublaj3.py ../bolum1/replikler.json $IDS --n 4 2>&1 | grep -a "seçildi"
