#!/bin/bash
# v4 dublaj (ayrı taban sesler): bolumN/replikler.json içinde henüz üretilmemiş replikleri parça parça üretir; kaldığı yerden devam eder.
# Kullanım: bolum_v4.sh <bolum_no> [parca=8] [aday=2]   Çıktı: kutuphane/bolum<no>_v4_ham (eski dosyalara dokunmaz)
cd "$(dirname "$0")/.."; B=$1; N=${2:-8}; C=${3:-2}
while true; do
IDS=$(python3 - "$B" "$N" <<'PY'
import json,os,sys
b,n=sys.argv[1],int(sys.argv[2]); d=f"kutuphane/bolum{b}_v4_ham"
done={f[3:-4] for r,_,fs in os.walk(d) for f in fs}
print(','.join([x['id'] for x in json.load(open(f'../bolum{b}/replikler.json'))['lines'] if x['id'] not in done][:n]))
PY
)
[ -z "$IDS" ] && { echo BITTI; exit 0; }
HF_HUB_OFFLINE=1 DUBLAJ_REF=referans_v4 DUBLAJ_PROFIL=karakterler_v4 DUBLAJ_TEMPO=tempo_v4 DUBLAJ_CIKTI=bolum${B}_v4_ham DUBLAJ_RAPOR=bolum${B}_v4 \
  nice /home/user/humafall/kissa-studio/.venv/bin/python tools/dublaj3.py ../bolum$B/replikler.json $IDS --n $C 2>&1 | grep -a --line-buffered "seçildi\|Error\|Traceback" || { echo HATA; exit 1; }
done
