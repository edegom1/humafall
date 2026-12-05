#!/usr/bin/env python3
"""output/dino-kids/lines/*.wav -> web oynatıcı için mp3 + manifest.json (süre + ağız zarfı). Kullanım: python tools/kids_export.py <hedef_dizin>"""
import json, os, sys, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import soundfile as sf
from tts import envelope
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); KO = os.environ.get("KIDS_OUT", "dino-kids"); L = f"{ROOT}/output/{KO}/lines/"; dst = os.path.abspath(sys.argv[1]); os.makedirs(dst, exist_ok=True)
lines = {l["id"]: l for l in json.load(open(f"{ROOT}/output/{KO}/lines.json", encoding="utf-8"))["lines"]}; man = {}
for id_, l in lines.items():
    src = L + id_ + ".wav"
    if not os.path.exists(src): print("YOK", id_); continue
    tmp = f"{ROOT}/output/{KO}/_n.wav"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", "highpass=f=90,loudnorm=I=-17:TP=-2:LRA=7", "-ar", "44100", "-ac", "1", tmp], check=True)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "128k", f"{dst}/{id_}.mp3"], check=True)
    info = sf.info(tmp); man[id_] = {"file": id_ + ".mp3", "who": l["who"], "text": l["text"], "dur": round(info.frames / info.samplerate, 3), "env": envelope(tmp)}
json.dump(man, open(f"{dst}/manifest.json", "w", encoding="utf-8"), ensure_ascii=False)
print(len(man), "replik dışa aktarıldı ->", dst, "toplam", round(sum(m["dur"] for m in man.values()), 1), "sn")
