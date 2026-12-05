#!/usr/bin/env python3
"""Replik wav + metin → ağız şekli zaman çizelgesi (Türkçe yazım fonetiktir: harf→görem). Ses zarfından konuşma/duraklama aralıkları çıkarılır, görem dizisi seslendirilen aralıklara orantılı yayılır.
Kullanım: python visemes.py <lines.json> <wav_dizini> <çıktı.json>"""
import json, sys, numpy as np, soundfile as sf
lines = json.load(open(sys.argv[1], encoding='utf-8'))['lines']; wd = sys.argv[2]; out = {}
V = {'a': 'A', 'â': 'A', 'e': 'E', 'ı': 'U', 'i': 'I', 'o': 'O', 'ö': 'O', 'u': 'U', 'ü': 'U'}
CL = set('mbp')
for l in lines:
    y, sr = sf.read(f"{wd}/{l['id']}.wav"); y = y if y.ndim == 1 else y.mean(1); hop = int(sr * 0.01); n = len(y) // hop
    rms = np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop] ** 2)) for i in range(n)]); thr = max(rms.max() * 0.08, 1e-4); voiced = rms > thr
    idx = np.where(voiced)[0]; t0, t1 = (idx[0] * 0.01, idx[-1] * 0.01 + 0.01) if len(idx) else (0, n * 0.01)
    seq = []
    for ch in l['text'].lower():
        if ch in V: seq.append(V[ch])
        elif ch in CL: seq.append('closed')
        elif ch in ' ,.!?': seq.append('closed' if ch != ' ' else None)
    seq = [s for s in seq if s]
    # ardışık aynıları birleştir
    comp = [seq[0]]
    for s in seq[1:]:
        if s != comp[-1]: comp.append(s)
    # ses zarfı yükseldikçe (hece tepeleri) ağız açılsın: voiced aralıkları süreyle eşle
    vt = np.where(voiced)[0] * 0.01; res = []
    for k, s in enumerate(comp):
        pos = vt[min(len(vt) - 1, int(k / max(1, len(comp)) * len(vt)))] if len(vt) else t0
        res.append([round(float(pos), 3), s])
    res.append([round(float(t1), 3), 'closed']); out[l['id']] = {'dur': round(len(y) / sr, 3), 'v': res}
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False); print('ok', len(out))
