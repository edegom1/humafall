#!/usr/bin/env python3
"""Bölüm görüntü verisi (genel; kullanım: bolum_veri.py <no>): bolumN/ses/sahneNN.json (ses kurgusu) + replikler + ağız şekilleri (görem) → studio/ses/bolum1/veri.json.
Görüntü, sesteki olaylardan (replik başlangıçları, efekt ve yaratık sesleri) senkronlanır; ayrı elle zamanlama yok."""
import json, os, glob, sys, numpy as np, soundfile as sf
N = sys.argv[1] if len(sys.argv) > 1 else "1"
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # turkemon/
B = R + f"/bolum{N}"; KK = R + "/ses_sistemi/kutuphane/"
L = {l["id"]: l for l in json.load(open(B + "/replikler.json", encoding="utf-8"))["lines"]}
for _f in glob.glob(R + "/bolum*/replikler.json"):  # anı sahneleri önceki bölümlerin kayıtlarını aynen kullanabilir (ör. b3s03_deha1)
    for _l in json.load(open(_f, encoding="utf-8"))["lines"]: L.setdefault(_l["id"], _l)
V = {'a': 'A', 'â': 'A', 'e': 'E', 'ı': 'U', 'i': 'I', 'o': 'O', 'ö': 'O', 'u': 'U', 'ü': 'U'}
def visemes(wav, text):
    y, sr = sf.read(wav); y = y if y.ndim == 1 else y.mean(1); hop = int(sr * 0.01); n = len(y) // hop
    rms = np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop] ** 2)) for i in range(n)]); thr = max(rms.max() * 0.08, 1e-4); voiced = rms > thr
    seq = []
    for ch in text.lower():
        if ch in V: seq.append(V[ch])
        elif ch in 'mbp': seq.append('closed')
    comp = [seq[0]] if seq else ['A']
    for s in seq[1:]:
        if s != comp[-1]: comp.append(s)
    vt = np.where(voiced)[0] * 0.01; res = []
    # sessiz aralıklarda ağız kapanır
    for k, s in enumerate(comp):
        pos = vt[min(len(vt) - 1, int(k / max(1, len(comp)) * len(vt)))] if len(vt) else 0
        res.append([round(float(pos), 3), s])
    gaps = []; c = 0
    for i, v in enumerate(voiced):
        if not v: c += 1
        else:
            if c >= 12: gaps.append([round((i - c) * 0.01, 2), round(i * 0.01, 2)])
            c = 0
    return dict(dur=round(len(y) / sr, 3), v=res, gaps=gaps, env=[round(float(x), 3) for x in (rms / (rms.max() + 1e-9))[::4]])
def taslak_vis(d, text):  # ses dosyası henüz yokken (yalnız görüntü denemesi) metinden eşit aralıklı ağız şekilleri
    seq = [V[c] if c in V else 'closed' for c in text.lower() if c in V or c in 'mbp']; seq = seq or ['A']
    return dict(dur=d, v=[[round(i / len(seq) * d * 0.95, 3), s] for i, s in enumerate(seq)], gaps=[], env=[0.6] * max(1, int(d * 25)))
scenes = []; t0 = 0.0
for f in sorted(glob.glob(B + "/ses/sahne*.json")):
    no = int(os.path.basename(f)[5:7]); j = json.load(open(f, encoding="utf-8")); lines = []; ev = []
    for e in j["olaylar"]:
        if e["k"] == "B":
            lid = e["id"][3:]; l = L[lid]; wf = f"{KK}{e.get('dir', 'bolum1_duzenli')}/{l['who']}/v2_{lid}.wav"
            vs = visemes(wf, l["text"]) if os.path.exists(wf) or "d" not in e else taslak_vis(e["d"], l["text"])  # taslak: ses yokken tahmini ağız
            lines.append(dict(id=lid, who=l["who"], emo=l["emo"], t=e["t"], **vs))
        elif e["k"] in ("s", "y"): ev.append(dict(k=e["k"], id=e["id"], who=e.get("who"), t=e["t"]))
    scenes.append(dict(no=no, start=round(t0, 3), dur=j["sure"], lines=lines, ev=ev)); t0 += j["sure"]
os.makedirs(R + f"/studio/ses/bolum{N}", exist_ok=True)
json.dump(dict(total=round(t0, 3), scenes=scenes), open(R + f"/studio/ses/bolum{N}/veri.json", "w"), ensure_ascii=False)
print("sahne", len(scenes), "toplam", round(t0, 1), "sn")
