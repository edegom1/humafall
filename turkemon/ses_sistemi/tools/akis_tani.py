#!/usr/bin/env python3
"""Akış tanısı: sessizlik kaynağı (üretim / birleştirme / son işlem) ve hece kopukluğu göstergeleri.
- boşluk türü: 'kelime içi' (boşluk bir Whisper kelime aralığının içinde kalıyor => hece kopukluğu adayı) veya 'kelime arası'
- dijital sıfır oranı (yapay 'ölü' sessizlik), artikülasyon hızı (ünlü/sn, yalnızca konuşulan kareler)."""
import sys, os, json, glob, re, numpy as np, soundfile as sf
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, D + "/../../kissa-studio/tools"); os.environ.setdefault("HF_HOME", D + "/../../kissa-studio/.cache/hf")
from faster_whisper import WhisperModel
from tts_refine import load16
V = set("aeıioöuüâî")
def frames(y, hop=240):
    return np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)])
def tani(f, asr, metin=None):
    y, sr = sf.read(f); y = y if y.ndim == 1 else y.mean(1); rms = frames(y, int(sr * 0.01)); thr = max(np.percentile(rms, 95) * 0.03, 1e-4); v = rms > thr; idx = np.where(v)[0]
    a, b = idx[0], idx[-1]; runs = []; c = 0; s0 = 0
    for i in range(a, b + 1):
        if not v[i]:
            if c == 0: s0 = i
            c += 1
        elif c: runs.append((s0 * 0.01, c * 0.01)); c = 0
    segs, _ = asr.transcribe(load16(f), language="tr", beam_size=5, word_timestamps=True, condition_on_previous_text=False); W = [(w.start, w.end, w.word.strip()) for s in segs for w in s.words]
    ic, ar = 0, 0
    for (t0, L) in runs:
        if L < 0.045: continue
        mid = t0 + L / 2
        if any(ws + 0.04 < mid < we - 0.04 for ws, we, _ in W): ic += 1
        else: ar += 1
    vsec = v[a:b + 1].sum() * 0.01; txt = " ".join(w for *_, w in W); vow = sum(ch in V for ch in txt.lower())
    return dict(sure=round(len(y) / sr, 2), kelime_ici=ic, kelime_arasi=ar, dijital0=round(float(np.mean(np.abs(y) < 1e-5)), 2), artikulasyon=round(vow / max(vsec, 0.1), 1), konusma_orani=round(float(v[a:b + 1].mean()), 2), metin=txt)
if __name__ == "__main__":
    dirp = sys.argv[1]; asr = WhisperModel("small", device="cpu", compute_type="int8"); out = {}
    for f in sorted(glob.glob(dirp + "/*/v2_*.wav")):
        k = os.path.basename(f)[3:-4]; out[k] = tani(f, asr); r = out[k]; print(f"{k:20s} {r['sure']:4.1f}s kelime-içi={r['kelime_ici']} kelime-arası={r['kelime_arasi']} dijit0={r['dijital0']} artikülasyon={r['artikulasyon']} ünlü/sn konuşma%={r['konusma_orani']}")
    json.dump(out, open(sys.argv[2], "w"), ensure_ascii=False, indent=1)
