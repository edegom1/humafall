#!/usr/bin/env python3
"""Mevcut v2 replik wav'larını YENİDEN ÜRETMEDEN düzenler (orijinallere dokunmaz; ayrı klasöre yazar).
Adımlar: (1) sessizlikleri Whisper kelime sınırlarıyla sınıflandır: kelime İÇİ boşluk: <=0.10 sn dokunulmaz (ünsüz kapanması), daha uzun kopmalar <=0.12 sn; kelime ARASI -> doğal aralığa sıkıştır (<=0.10 sn dokunulmaz, uzunlar <=0.26)
(2) kesim noktalarında 12 ms eş güç çapraz geçiş (tıklama yok) (3) dijital sıfır 'ölü' sessizlik yerine çok düşük oda tınısı (-62 dBFS pembe gürültü)
(4) araya eklenmiş nefes sesleri -5 dB (5) baş 25 ms / son 80 ms + kısa fade (6) yalnızca yavaş okunan satırlara en çok x1.06 hafif tempo (pitch korunur, atempo); fısıltı satırları hariç.
Kullanım: akis_duzelt.py <girdi_diyalog_dizini> <çıktı_diyalog_dizini> <v2_replikler.json>"""
import sys, os, json, glob, re, subprocess, numpy as np, soundfile as sf
from scipy import signal
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, D + "/../../kissa-studio/tools"); os.environ.setdefault("HF_HOME", D + "/../../kissa-studio/.cache/hf")
from faster_whisper import WhisperModel
from tts_refine import load16
V = set("aeıioöuüâ")
def hedef(L, kelime_ici):
    if kelime_ici:   # ünsüz kapanmaları (k t p ç ~50-90 ms) KORUNUR; yalnızca gerçek kopmalar kısalır
        return L if L <= 0.10 else min(0.12, 0.07 + 0.15 * (L - 0.10))
    if L <= 0.10: return L
    if L <= 0.30: return 0.10 + 0.4 * (L - 0.10)
    return min(0.26, 0.18 + 0.15 * (L - 0.30))
def xfade(a, b, n):
    n = min(n, len(a), len(b)); 
    if n <= 0: return np.concatenate([a, b])
    t = np.linspace(0, np.pi / 2, n); return np.concatenate([a[:-n], a[-n:] * np.cos(t) + b[:n] * np.sin(t), b[n:]])
def pembe(n, r):
    x = r.standard_normal(n); b, a = signal.butter(1, 0.1); return signal.lfilter(b, a, x)
def isle(y, sr, W, whisper, vowels, emo):
    hop = int(sr * 0.01); rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2)) for i in range(0, len(y) - hop, hop)]); thr = max(np.percentile(rms, 95) * 0.03, 1e-4); v = rms > thr; idx = np.where(v)[0]; a, b = idx[0], idx[-1]
    runs = []; c = 0; s0 = 0
    for i in range(a, b + 1):
        if not v[i]:
            if c == 0: s0 = i
            c += 1
        elif c: runs.append((s0, c)); c = 0
    segs = []; pos = a * hop; log = dict(kelime_ici=0, kelime_arasi=0, kisalan=0.0)
    for (s, c) in runs:
        L = c * 0.01
        if L < 0.045: continue
        mid = (s + c / 2) * 0.01; ic = any(ws + 0.04 < mid < we - 0.04 for ws, we in W); newL = hedef(L, ic)
        if newL >= L - 0.005: continue
        keep = int(newL * sr / 2); st, en = s * hop, (s + c) * hop
        segs.append((pos, st + keep, en - keep)); log["kelime_ici" if ic else "kelime_arasi"] += 1; log["kisalan"] += L - newL; pos = en - keep
    parts = []; last = None
    cuts = segs + [(None, b * hop + hop, None)]
    cur = max(0, a * hop - int(0.025 * sr))
    out = None
    pts = [(st + 0, en) for (_, st, en) in segs]   # (silence kept-left end, kept-right start)
    out = y[cur:pts[0][0]] if pts else y[cur:b * hop + int(0.08 * sr)]
    for k, (l_end, r_start) in enumerate(pts):
        nxt = pts[k + 1][0] if k + 1 < len(pts) else min(len(y), b * hop + hop + int(0.08 * sr))
        out = xfade(out, y[r_start:nxt], int(0.012 * sr))
    return out, log
def breath_down(y, sr, db=-5):
    """Gürültü benzeri (düz spektrum), kısa (0.15-0.45 sn), düşük seviyeli bölgeleri bul ve kıs."""
    n = int(0.02 * sr); fl = []; 
    for i in range(0, len(y) - n, n):
        s = np.abs(np.fft.rfft(y[i:i + n] * np.hanning(n))) + 1e-9; fl.append(np.exp(np.mean(np.log(s))) / np.mean(s))
    fl = np.array(fl); rms = np.array([np.sqrt(np.mean(y[i:i + n] ** 2)) for i in range(0, len(y) - n, n)]); pk = np.percentile(rms, 95)
    m = (fl > 0.30) & (rms > pk * 0.03) & (rms < pk * 0.45); g = np.ones(len(y)); i = 0; cnt = 0
    while i < len(m):
        if m[i]:
            j = i
            while j < len(m) and m[j]: j += 1
            if 0.14 <= (j - i) * 0.02 <= 0.5: g[i * n:j * n] = 10 ** (db / 20); cnt += 1
            i = j
        else: i += 1
    g = np.convolve(g, np.ones(int(0.02 * sr)) / int(0.02 * sr), "same"); return y * g, cnt
def main():
    gi, go, js = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding="utf-8"))["lines"]; emo = {l["id"]: l for l in js}
    asr = WhisperModel("small", device="cpu", compute_type="int8"); rep = {}
    ONLY = set(os.environ.get('ONLY', '').split(',')) - {''}; OFF = set(os.environ.get('OFF', '').split(',')); 
    for f in sorted(glob.glob(gi + "/*/v2_*.wav")):
        if ONLY and os.path.basename(f)[3:-4] not in ONLY: continue
        who = f.split("/")[-2]; lid = os.path.basename(f)[3:-4]; ln = emo[lid]; whisper = ln["emo"] == "fisilti"
        y, sr = sf.read(f); y = (y if y.ndim == 1 else y.mean(1)).astype(np.float64)
        segs, _ = asr.transcribe(load16(f), language="tr", beam_size=5, word_timestamps=True, condition_on_previous_text=False); W = [(w.start, w.end) for s in segs for w in s.words]
        z, log = isle(y, sr, W, whisper, None, ln["emo"]); z, nb = breath_down(z, sr) if not whisper and 'breath' not in OFF else (z, 0)
        r = np.random.default_rng(sum(map(ord, lid))); z = z + (0 if 'noise' in OFF else pembe(len(z), r) * 10 ** (-62 / 20) * 0.5)
        fi = int(0.01 * sr); z[:fi] *= np.linspace(0, 1, fi); fo = int(0.06 * sr); z[-fo:] *= np.linspace(1, 0, fo)
        txt = re.sub(r"\{[^}]*\}|[|—]", " ", ln["text"]); vow = sum(ch in V for ch in txt.lower()); rate = vow / (len(z) / sr)
        hedef_hiz = 4.2 if ln["emo"] in ("ciddi", "sakin", "endise", "utanc", "iddiali") else 4.8
        tmp = f"{D}/rapor/_t/ad.wav"; sf.write(tmp, z, sr); tempo = 1.0
        if not whisper and 'tempo' not in OFF and rate < hedef_hiz: tempo = float(np.clip(hedef_hiz / rate, 1.0, 1.03 if who == 'ege' else 1.06))   # Ege zaten x1.14 üretildi
        os.makedirs(f"{go}/{who}", exist_ok=True); dst = f"{go}/{who}/v2_{lid}.wav"
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", tmp, "-af", f"atempo={tempo:.3f}" if tempo > 1.001 else "anull", "-ar", "24000", "-ac", "1", dst], check=True)
        yy, s2 = sf.read(dst); rep[lid] = dict(once=round(len(y) / sr, 2), sonra=round(len(yy) / s2, 2), kelime_ici_birlesti=log["kelime_ici"], aralik_sikistirilan=log["kelime_arasi"], kisalan_sn=round(log["kisalan"], 2), nefes_kisildi=nb, tempo=round(tempo, 3), unlu_sn=round(rate, 1))
        print(f"{lid:20s} {rep[lid]['once']:4.1f}s -> {rep[lid]['sonra']:4.1f}s  hece-birleşen={log['kelime_ici']} aralık={log['kelime_arasi']} nefes↓={nb} tempo x{tempo:.3f}", flush=True)
    json.dump(rep, open(D + "/rapor/akis_duzelt" + ("_" + os.environ["TAG"] if os.environ.get("TAG") else "") + ".json", "w"), ensure_ascii=False, indent=1)
if __name__ == "__main__": main()
