#!/usr/bin/env python3
"""sesler.json'daki profillerden referans ses (klonlanacak çocuk tınısı) üretir."""
import json, os, subprocess
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); K = D + "/kutuphane/referans/"
S = json.load(open(D + "/sesler.json", encoding="utf-8"))["karakterler"]
for k, v in S.items():
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", K + "taban_ham.wav", "-af",
        f"rubberband=pitch={v['pitch']}:formant={'shifted' if v['formant']>=1 else 'preserved'}:pitchq=quality,highpass=f=90,loudnorm=I=-20",
        "-ar", "24000", "-ac", "1", K + k + ".wav"], check=True); print(k, "ok")
