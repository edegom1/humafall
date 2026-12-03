#!/usr/bin/env python3
"""Web oynatıcı için replik seslerini dışa aktarır: <hedef>/<replik_id>.mp3 + manifest.json (süre, ağız zarfı, metin).
Kullanım: python tools/export_web_audio.py dino-ep1 ../dino-dizisi/audio/ep1"""
import json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sid, dest = sys.argv[1], os.path.abspath(sys.argv[2]); out = os.path.join(ROOT, "output", sid); os.makedirs(dest, exist_ok=True)
timing = json.load(open(os.path.join(out, "timing.json"), encoding="utf-8")); lip = json.load(open(os.path.join(out, "lipsync.json")))
man = {}
for lid, l in timing["lines"].items():
    src = os.path.join(out, "audio", "satirlar", lid + ".wav"); mp3 = os.path.join(dest, lid + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-codec:a", "libmp3lame", "-q:a", "3", "-ar", "44100", "-ac", "1", mp3], check=True)
    man[lid] = {"file": lid + ".mp3", "who": l["who"], "text": l["text"], "dur": round(l["dur"], 3), "env": {"fps": lip[lid]["fps"], "env": lip[lid]["env"]}}
json.dump(man, open(os.path.join(dest, "manifest.json"), "w"), ensure_ascii=False)
print(f"{len(man)} replik dışa aktarıldı -> {dest}")
