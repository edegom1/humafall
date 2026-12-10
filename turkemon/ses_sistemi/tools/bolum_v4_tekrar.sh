#!/bin/bash
# v4 yeniden üretim: verilen replikleri (virgüllü liste dosyası) daha çok adayla ayrı klasöre üretir; kaldığı yerden devam eder. Eski dosyalara dokunmaz.
# Kullanım: bolum_v4_tekrar.sh <bolum_no> <id_listesi_dosyası> <cikti_klasoru> [parca=6] [aday=4]
cd "$(dirname "$0")/.."; B=$1; F=$2; O=$3; N=${4:-6}; C=${5:-4}
while true; do
IDS=$(python3 - "$F" "$O" "$N" <<'PY'
import os,sys
f,o,n=sys.argv[1],sys.argv[2],int(sys.argv[3]); d=f"kutuphane/{o}"
done={x[3:-4] for r,_,fs in os.walk(d) for x in fs}
print(','.join([i for i in open(f).read().strip().split(',') if i and i not in done][:n]))
PY
)
[ -z "$IDS" ] && { echo BITTI; exit 0; }
HF_HUB_OFFLINE=1 DUBLAJ_REF=referans_v4 DUBLAJ_PROFIL=karakterler_v4 DUBLAJ_TEMPO=tempo_v4 DUBLAJ_CIKTI=$O DUBLAJ_RAPOR=${O} \
  nice /home/user/humafall/kissa-studio/.venv/bin/python tools/dublaj3.py ../bolum$B/replikler.json $IDS --n $C 2>&1 | grep -a --line-buffered "seçildi\|Error\|Traceback" || { echo HATA; exit 1; }
done
