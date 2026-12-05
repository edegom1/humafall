#!/usr/bin/env python3
"""Doğallık ölçümü (YARDIMCI sinyal; insan kulağının yerini tutmaz).
Ölçütler (pyin f0, yarım ton, medyan süzgeçli): perde SD, perde aralığı (5-95), perde hareket hızı (st/sn), enerji dinamiği (dB SD), duraklama sayısı/sn ve ortalama süresi,
hece-hızı değişkenliği (onset aralığı CV). İki çapa: robotik (espeak-ng) ve insan (profesyonel seslendirme demosu). Skor: ölçütlerin robot->insan çizgisindeki konumu (0=robot, 1=insan, >1 abartı).
Çapalar yalnızca ölçüt kalibrasyonu içindir, klonlama için KULLANILMAZ."""
import numpy as np, soundfile as sf, librosa, json, sys, os, glob
from scipy.signal import medfilt
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def olc(path):
    y, sr = sf.read(path); y = y if y.ndim == 1 else y.mean(1); y = librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=16000); sr = 16000
    f0, vf, _ = librosa.pyin(y, fmin=90, fmax=600, sr=sr, frame_length=1024, hop_length=256, fill_na=np.nan); hop = 256 / sr
    st = 12 * np.log2(f0 / np.nanmedian(f0)); v = ~np.isnan(st); s = st[v]
    if len(s) < 10: return None
    s = medfilt(s, 5); d = np.abs(np.diff(s)) / hop; d = d[d < 200]
    rms = librosa.feature.rms(y=y, frame_length=1024, hop_length=256)[0]; act = rms > 0.1 * np.max(rms); db = 20 * np.log10(rms[act] + 1e-6)
    sil = ~(rms > 0.06 * np.max(rms)); runs = []; c = 0
    for x in sil:
        if x: c += 1
        elif c: runs.append(c * hop); c = 0
    paus = [r for r in runs if 0.12 < r < 2.0]; dur = len(y) / sr
    on = librosa.onset.onset_detect(y=y, sr=sr, hop_length=256, units="time"); iv = np.diff(on); cv = float(np.std(iv) / np.mean(iv)) if len(iv) > 3 else 0
    return dict(f0sd=float(np.std(s)), f0rng=float(np.percentile(s, 95) - np.percentile(s, 5)), f0hiz=float(np.mean(d)), dyn=float(np.std(db)), paus_sn=len(paus) / dur, paus_ort=float(np.mean(paus)) if paus else 0.0, ritim_cv=cv)
KEYS = ["f0sd", "f0hiz", "dyn", "ritim_cv"]
def skor(o, r, h):
    z = [np.clip((o[k] - r[k]) / (h[k] - r[k] + 1e-9), -0.5, 1.6) for k in KEYS]; return float(np.mean(z)), dict(zip(KEYS, [round(float(x), 2) for x in z]))
if __name__ == "__main__":
    A = D + "/kutuphane/olcut_ankraj/"; r = olc(A + "robot_ankraj_espeak.wav"); h = olc(A + "insan_ankraj_ates_demo.wav"); print("ROBOT", {k: round(v, 2) for k, v in r.items()}); print("INSAN", {k: round(v, 2) for k, v in h.items()})
    out = {}
    for p in sys.argv[1:]:
        for f in sorted(glob.glob(p)):
            o = olc(f)
            if o: s, det = skor(o, r, h); out[f] = dict(skor=round(s, 2), **{k: round(v, 2) for k, v in o.items()}); print(f"{os.path.basename(f):28s} doğallık={s:.2f} {det}  pause/sn={o['paus_sn']:.2f}")
    json.dump(dict(robot=r, insan=h, sonuc=out), open(D + "/rapor/dogallik_olcum.json", "w"), indent=1, ensure_ascii=False)
