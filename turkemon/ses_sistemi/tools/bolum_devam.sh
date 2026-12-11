#!/bin/bash
# Kaldığı yerden devam (genel): bolumN/replikler.json içindeki hazır olmayan repliklerin ilk M'ini üretir.
# Kullanım: bolum_devam.sh <bolum_no> <M> [aday_sayisi]   Çıktı: kutuphane/bolum<no>_ham
cd "$(dirname "$0")/.."; B=$1; N=${2:-4}; C=${3:-3}
IDS=$(python3 - "$B" "$N" <<'PY'
import json,os,sys
b,n=sys.argv[1],int(sys.argv[2]); d=f"kutuphane/bolum{b}_ham"
done={f[3:-4] for r,_,fs in os.walk(d) for f in fs}
print(','.join([x['id'] for x in json.load(open(f'../bolum{b}/replikler.json'))['lines'] if x['id'] not in done][:n]))
PY
)
[ -z "$IDS" ] && { echo BITTI; exit 0; }
DUBLAJ_CIKTI=bolum${B}_ham DUBLAJ_RAPOR=bolum$B /home/user/humafall/kissa-studio/.venv/bin/python tools/dublaj3.py ../bolum$B/replikler.json $IDS --n $C 2>&1 | grep -a "seçildi"
