#!/usr/bin/env python3
"""TÜRKEMON ses mikseri: zaman çizelgesi (JSON) -> stereo miks. Katmanlar: diyalog, yaratık, sfx, ortam, müzik.
Diyalog varken müzik/ortam/sfx otomatik kısılır (ducking). Mağara sahnelerine yankı eklenebilir. Çıktı: wav (-16 LUFS civarı)."""
import json, os, sys, numpy as np, soundfile as sf, subprocess
from scipy import signal
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 24000; K = D + "/kutuphane/"
def yukle(yol, loop_to=None):
    y, sr = sf.read(yol); y = y if y.ndim == 1 else y.mean(1)
    if sr != SR: y = signal.resample_poly(y, SR, sr)
    if loop_to and len(y) < loop_to: y = np.tile(y, int(np.ceil(loop_to / len(y))))[:loop_to]
    return y
def dosya(ev):
    k = ev["k"]; 
    return {"d": lambda: f"{K}diyalog/{ev['who']}/{ev['id']}.wav", "D": lambda: f"{K}diyalog_duzenli/{ev['who']}/{ev['id']}.wav", "V": lambda: f"{K}diyalog_v3_duzenli/{ev['who']}/{ev['id']}.wav", "B": lambda: f"{K}{ev.get('dir', 'bolum1_duzenli')}/{ev['who']}/{ev['id']}.wav", "y": lambda: f"{K}yaratiklar/{ev['who']}/{ev['id']}.wav", "s": lambda: f"{K}sfx/{ev['id']}.wav", "m": lambda: f"{K}muzik/{ev['id']}.wav", "o": lambda: f"{K}sfx/{ev['id']}.wav"}[k]()
def yankı(y, rt=1.6, wet=0.4):
    r = np.random.default_rng(5); n = int(rt * SR); ir = r.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); b, a = signal.butter(2, 3000 / (SR / 2)); ir = signal.lfilter(b, a, ir); ir[0] = 0; w = signal.fftconvolve(y, ir)[:len(y) + n] * 0.05
    z = np.zeros(len(w)); z[:len(y)] = y; return z * (1 - wet * 0.4) + w * wet * 3
def miks(tl, sure, cikis):
    N = int(sure * SR); katman = {k: np.zeros((N, 2)) for k in "dysmo"}
    for ev in tl:
        ev = dict(ev); ek = ev["k"]; ev["k"] = ek
        y = yukle(dosya(ev), int(ev["sure"] * SR) if ev.get("dongu") else None)
        if ev.get("sure") and ev["k"] in ("m", "o"): y = y[:int(ev["sure"] * SR)]
        if ev.get("yanki"): y = yankı(y, *ev["yanki"])
        for fa, fb, ga, gb in ((ev.get("fi", 0), 0, 0, 1),):
            pass
        g = 10 ** (ev.get("db", 0) / 20); y = y * g; n = len(y)
        fi = int(ev.get("fi", 0.0) * SR); fo = int(ev.get("fo", 0.0) * SR)
        if fi: y[:fi] *= np.linspace(0, 1, fi)
        if fo and fo < n: y[-fo:] *= np.linspace(1, 0, fo)
        pan = ev.get("pan", 0.0); gl, gr = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2); i = int(ev["t"] * SR); a, b = max(i, 0), min(i + n, N)
        if a < b: kk = "d" if ev["k"] in ("D","V","B") else ev["k"]; katman[kk][a:b, 0] += y[a - i:b - i] * gl; katman[kk][a:b, 1] += y[a - i:b - i] * gr
    dl = np.abs(katman["d"]).max(1); env = signal.lfilter([1 - 0.9993], [1, -0.9993], dl); env = np.maximum(env, signal.lfilter([1 - 0.995], [1, -0.995], dl)); a = np.clip(env / 0.03, 0, 1)
    duck = 1 - 0.62 * a; duck = signal.lfilter([0.002], [1, -0.998], duck)  # yumuşak geçiş
    duck = np.minimum(duck, 1.0)
    m = katman["d"] * 1.0 + katman["y"] * 0.9 * (1 - 0.35 * a[:, None]) + katman["s"] * (1 - 0.45 * a[:, None]) + katman["o"] * duck[:, None] * 0.8 + katman["m"] * duck[:, None] * 0.75
    m = m / (np.max(np.abs(m)) + 1e-9) * 0.9; sf.write(cikis + ".tmp.wav", m, SR)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", cikis + ".tmp.wav", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,alimiter=limit=0.95", "-ar", "48000", cikis], check=True); os.remove(cikis + ".tmp.wav")
if __name__ == "__main__":
    j = json.load(open(sys.argv[1], encoding="utf-8")); miks(j["olaylar"], j["sure"], sys.argv[2])
