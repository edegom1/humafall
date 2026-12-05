#!/usr/bin/env python3
"""TÜRKEMON ses efekti kütüphanesi (numpy/scipy sentez; telifsiz, dış örnek yok). kutuphane/sfx/<ad>.wav üretir.
Katmanlı tasarım: her efekt (gövde + doku + kuyruk) birkaç katmandan oluşur. Ortam sesleri döngüye uygun (dikişsiz) üretilir."""
import numpy as np, os, json, sys
from scipy import signal
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yaratik_sesi import SR, D, noise_burst, sweep_noise, crackle, cat, mix, at, kaydet, gap
RNG = lambda s: np.random.default_rng(s)
def bp(x, lo, hi, o=3): b, a = signal.butter(o, [lo / (SR / 2), min(0.97, hi / (SR / 2))], "band"); return signal.lfilter(b, a, x)
def lp(x, f, o=3): b, a = signal.butter(o, f / (SR / 2), "low"); return signal.lfilter(b, a, x)
def hp(x, f, o=3): b, a = signal.butter(o, f / (SR / 2), "high"); return signal.lfilter(b, a, x)
def env_exp(n, k=5): return np.exp(-k * np.linspace(0, 1, n))
def reverb(x, rt=1.2, wet=0.35, seed=5):
    """Mağara/oda yankısı: üstel sönümlü gürültü darbe yanıtı."""
    r = RNG(seed); n = int(rt * SR); ir = r.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n); ir = lp(ir, 3500, 2); ir[0] = 0
    w = signal.fftconvolve(x, ir) * 0.06; y = np.zeros(len(w)); y[:len(x)] += x * (1 - wet * 0.5); y += w * wet * 4; return y
def seamless(x, xf=0.5):
    n = int(xf * SR); h = x[:-n].copy(); fade = np.linspace(0, 1, n); h[:n] = h[:n] * fade + x[-n:] * (1 - fade); return h

def ayak_toprak(r=RNG(1)):
    n = int(0.16 * SR); th = lp(r.standard_normal(n), 380, 3) * env_exp(n, 22) * 1.0; gr = bp(r.standard_normal(n), 1200, 5000) * env_exp(n, 40) * 0.25; return th + gr
def ayak_cim(r=RNG(2)):
    n = int(0.2 * SR); th = lp(r.standard_normal(n), 300, 2) * env_exp(n, 26) * 0.7; ru = bp(r.standard_normal(n), 2500, 8500) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.2 * 0.5; return th + ru
def kosu(sure=2.0, hiz=3.4, r=RNG(3)):
    y = np.zeros(int(sure * SR)); t = 0.0; k = 0
    while t < sure - 0.2: y = at(y, (ayak_cim(RNG(10 + k % 4)) if k % 3 else ayak_toprak(RNG(20 + k % 3))) * (1.0 if k % 2 else 0.85), t * 1000); t += 1 / hiz * (0.96 + 0.08 * r.random()); k += 1
    return y
def hisirdama(sure=0.9, r=RNG(4)): return sweep_noise(sure, 3500, 6500, 0.5, 1.2, r) + bp(r.standard_normal(int(sure * SR)), 6000, 10000) * 0.15 * np.sin(np.pi * np.linspace(0, 1, int(sure * SR)))
def yaprak_hisirti(sure=3.0, r=RNG(5)):
    n = int(sure * SR); x = bp(r.standard_normal(n), 2800, 9000); lfo = 0.55 + 0.45 * np.sin(2 * np.pi * 0.6 * np.arange(n) / SR + 1.0) * np.sin(2 * np.pi * 1.7 * np.arange(n) / SR); return seamless(np.concatenate([x * lfo, x[:SR // 2]]), 0.5)[:n - SR // 2] * 0.5
def ruzgar(sure=6.0, r=RNG(6)):
    n = int((sure + 0.5) * SR); x = r.standard_normal(n); t = np.arange(n) / SR; fz = 500 + 250 * np.sin(2 * np.pi * 0.17 * t) + 150 * np.sin(2 * np.pi * 0.43 * t); out = np.zeros(n)
    for k, fc in enumerate(np.geomspace(250, 1100, 8)): b, a = signal.iirpeak(fc / (SR / 2), 1.6); w = np.clip(1 - np.abs(np.interp(fz, [250, 1100], [0, 7]) - k), 0, 1); out += signal.lfilter(b, a, x) * w
    out *= 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t + 2); return seamless(out, 0.5)[:int(sure * SR)] / (np.max(np.abs(out)) + 1e-9) * 0.6
def su_akinti(sure=6.0, r=RNG(7)):
    n = int((sure + 0.5) * SR); x = r.standard_normal(n); y = bp(x, 400, 4500, 2) * 0.5; bub = np.zeros(n)
    for _ in range(int(sure * 22)):
        i = r.integers(0, n - 3000); f = r.uniform(500, 1700); L = int(r.uniform(0.02, 0.06) * SR); tt = np.arange(L) / SR; bub[i:i + L] += np.sin(2 * np.pi * (f + 3200 * tt) * tt) * np.exp(-tt * 90) * r.uniform(0.2, 0.7)
    out = y + bub * 0.5; return seamless(out, 0.5)[:int(sure * SR)] / (np.max(np.abs(out)) + 1e-9) * 0.6
def magara(sure=8.0, r=RNG(8)):
    n = int((sure + 1) * SR); base = lp(r.standard_normal(n), 240, 2) * 0.55; drip = np.zeros(n)
    for _ in range(int(sure / 2.2)):
        i = r.integers(SR // 2, n - SR); f = r.uniform(900, 1500); L = int(0.09 * SR); tt = np.arange(L) / SR; drip[i:i + L] += np.sin(2 * np.pi * f * tt * (1 + 0.5 * np.exp(-tt * 60))) * np.exp(-tt * 38) * 0.5
    drip = reverb(drip, 2.2, 0.8)[:n]; out = base + drip; return seamless(out, 0.6)[:int(sure * SR)] / (np.max(np.abs(out)) + 1e-9) * 0.55
def kanat(sure=0.6, r=RNG(9)):
    y = np.zeros(int(sure * SR)); t = 0.0
    while t < sure - 0.12: n = int(0.11 * SR); w = bp(r.standard_normal(n), 700, 3800) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5; y = at(y, w * 0.8, t * 1000); t += 0.075 + 0.01 * r.random()
    return y
def nefes(sure=0.9, r=RNG(10)):
    n = int(sure * SR); x = bp(r.standard_normal(n), 500, 3200, 2); e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.8; return x * e * 0.6
def homurtu(sure=0.7, r=RNG(11)):
    n = int(sure * SR); t = np.arange(n) / SR; f = 90 + 25 * np.sin(2 * np.pi * 6 * t); ph = 2 * np.pi * np.cumsum(f) / SR; s = sum(np.sin(k * ph) / k for k in range(1, 12)) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)); s = lp(s, 900, 2) + bp(r.standard_normal(n), 200, 900) * 0.3; return s * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7 * 0.6
def ates_citirti(sure=4.0, r=RNG(12)):
    n = int((sure + 0.5) * SR); c = crackle(sure + 0.5, 55, 0.7, r); bed = bp(r.standard_normal(n), 300, 2200, 2) * 0.2 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.8 * np.arange(n) / SR)); out = c + bed; return seamless(out, 0.5)[:int(sure * SR)] / (np.max(np.abs(out)) + 1e-9) * 0.6
def elektrik(sure=0.9, r=RNG(13)):
    n = int(sure * SR); t = np.arange(n) / SR; hum = np.sin(2 * np.pi * 100 * t) * 0.3 + np.sin(2 * np.pi * 300 * t) * 0.15; zap = np.zeros(n)
    for _ in range(int(sure * 38)):
        i = r.integers(0, n - 2000); L = r.integers(120, 1400); tt = np.arange(L) / SR; zap[i:i + L] += hp(r.standard_normal(L), 2500, 2) * np.exp(-tt * r.uniform(300, 1400)) * r.uniform(0.3, 1)
    return (hum * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5 + zap) * 0.7
def guc_biriktirme(sure=1.8, r=RNG(14)):
    n = int(sure * SR); t = np.arange(n) / SR; f = np.geomspace(180, 1500, n); ph = 2 * np.pi * np.cumsum(f) / SR; ton = (np.sin(ph) + 0.5 * np.sin(2.01 * ph) + 0.25 * np.sin(3.02 * ph)) * (np.linspace(0, 1, n) ** 1.6); sw = sweep_noise(sure, 600, 5500, 0.5, 2.0, r) * np.linspace(0.2, 1, n) ** 1.3
    tr = np.sin(2 * np.pi * 12 * t * np.linspace(0.5, 3, n)); return (ton * 0.35 * (0.8 + 0.2 * tr) + sw) * 0.8
def saldiri_firlatma(sure=0.7, r=RNG(15)):  # "vuuuş" + patlama başlangıcı
    n = int(sure * SR); w = sweep_noise(sure, 5000, 900, 0.9, 1.4, r) * 1.0; t = np.arange(n) / SR; th = np.sin(2 * np.pi * np.cumsum(np.geomspace(260, 60, n)) / SR) * np.exp(-t * 6) * 0.6; return w + th
def darbe(r=RNG(16)):  # güçlü vuruş
    n = int(0.6 * SR); t = np.arange(n) / SR; th = np.sin(2 * np.pi * np.cumsum(np.geomspace(150, 38, n)) / SR) * np.exp(-t * 9); no = lp(r.standard_normal(n), 3500, 2) * np.exp(-t * 20); return th * 1.2 + no * 0.9
def carpisma_tas(r=RNG(17)):
    y = darbe(r)[:int(0.6 * SR)]; 
    for _ in range(6): i = r.integers(int(0.08 * SR), int(0.5 * SR)); L = int(0.05 * SR); tt = np.arange(L) / SR; y[i:i + L] += np.sin(2 * np.pi * r.uniform(600, 1600) * tt) * np.exp(-tt * 70) * 0.25 + bp(r.standard_normal(L), 1500, 6000) * np.exp(-tt * 80) * 0.3
    return y
def patlama(r=RNG(18)):
    n = int(1.6 * SR); t = np.arange(n) / SR; boom = np.sin(2 * np.pi * np.cumsum(np.geomspace(110, 28, n)) / SR) * np.exp(-t * 3.2); no = lp(r.standard_normal(n), 2800, 2) * np.exp(-t * 4.5); cr = crackle(1.6, 40, 0.3, r) * np.exp(-t * 1.6); return boom * 1.2 + no * 0.9 + cr
def ates_puskurme(sure=1.6, r=RNG(19)): return sweep_noise(sure, 400, 2600, 0.9, 1.3, r) + crackle(sure, 80, 0.4, r) * np.sin(np.pi * np.linspace(0, 1, int(sure * SR)))
def zafer_zili(r=RNG(20)):
    out = np.zeros(int(1.6 * SR))
    for k, f in enumerate((1568, 2093, 2637)): t = np.arange(int(1.3 * SR)) / SR; out = at(out, (np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.3 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * 0.35, k * 120)
    return out
def sasirma_cin(r=RNG(21)): t = np.arange(int(0.5 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(np.geomspace(600, 1900, len(t))) / SR) * np.exp(-t * 6) * 0.6
def komik_boink(r=RNG(22)): t = np.arange(int(0.4 * SR)) / SR; return np.sin(2 * np.pi * np.cumsum(300 + 500 * np.exp(-t * 14) * np.sin(2 * np.pi * 9 * t)) / SR) * np.exp(-t * 8) * 0.7
def gizem_yankisi(r=RNG(23)):
    t = np.arange(int(3.5 * SR)) / SR; y = sum(np.sin(2 * np.pi * f * t + i) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.2 + 0.07 * i) * t)) for i, f in enumerate((196, 293.7, 311.1))) * np.sin(np.pi * t / t[-1]) ** 1.5 * 0.25; return reverb(y, 2.5, 0.7)
EFEKTLER = {"ayak_toprak": ayak_toprak, "ayak_cim": ayak_cim, "kosu": kosu, "hisirdama": hisirdama, "yaprak_hisirti": yaprak_hisirti, "ruzgar": ruzgar, "su_akinti": su_akinti, "magara_ortam": magara,
 "kanat_cirpma": kanat, "nefes": nefes, "homurtu": homurtu, "ates_citirti": ates_citirti, "elektrik": elektrik, "guc_biriktirme": guc_biriktirme, "saldiri_firlatma": saldiri_firlatma,
 "darbe": darbe, "carpisma_tas": carpisma_tas, "patlama": patlama, "ates_puskurme": ates_puskurme, "zafer_zili": zafer_zili, "sasirma_cin": sasirma_cin, "komik_boink": komik_boink, "gizem_yankisi": gizem_yankisi}
if __name__ == "__main__":
    man = {}
    for ad, fn in EFEKTLER.items():
        y = np.asarray(fn(), float); kaydet(y, f"{D}/kutuphane/sfx/{ad}.wav", 0.85); man[ad] = round(len(y) / SR, 2); print(ad, man[ad])
    json.dump(man, open(f"{D}/kutuphane/sfx/manifest.json", "w"), indent=1)
