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

# ---- Bölüm 2 (Pınarova) ----
def dalga(sure=8.0, r=RNG(31)):  # kıyıya vuran dalgalar (döngü)
    n = int((sure + 0.5) * SR); t = np.arange(n) / SR; x = r.standard_normal(n); sw = (0.5 + 0.5 * np.sin(2 * np.pi * t / 4.25 - 1.5)) ** 2.2
    out = lp(x, 900, 2) * (0.25 + 0.75 * sw) + bp(x, 2500, 9000, 2) * sw ** 2 * 0.35; return seamless(out, 0.5)[:int(sure * SR)] / (np.max(np.abs(out)) + 1e-9) * 0.6
def cekirge(sure=6.0, r=RNG(32)):  # gece cırcır böcekleri (döngü)
    n = int((sure + 0.5) * SR); y = np.zeros(n); t0 = 0.0
    while t0 < sure:
        f = r.choice([4300, 4700, 5100]); L = int(0.018 * SR); tt = np.arange(L) / SR; c = np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / tt[-1])
        for k in range(3): i = int((t0 + k * 0.03) * SR); y[i:i + L] += c * r.uniform(0.2, 0.5) if i + L < n else 0
        t0 += r.uniform(0.25, 0.6)
    y += lp(r.standard_normal(n), 300, 2) * 0.05; return seamless(y, 0.5)[:int(sure * SR)] / (np.max(np.abs(y)) + 1e-9) * 0.5
def su_sicrama(r=RNG(33)):  # suya düşme
    n = int(1.4 * SR); t = np.arange(n) / SR; body = bp(r.standard_normal(n), 300, 6000) * np.exp(-t * 5) ; thump = lp(r.standard_normal(n), 200, 3) * np.exp(-t * 12) * 1.5
    dr = np.zeros(n)
    for _ in range(30):
        i = r.integers(int(0.1 * SR), n - 2000); f = r.uniform(700, 2200); L = int(0.04 * SR); tt = np.arange(L) / SR; dr[i:i + L] += np.sin(2 * np.pi * np.cumsum(f * (1 + 2 * tt / 0.04)) / SR) * np.exp(-tt * 70) * r.uniform(0.1, 0.4)
    return body + thump + dr
def kabarcik(sure=2.5, r=RNG(34)):  # su altı: boğuk uğultu + kabarcıklar
    n = int(sure * SR); y = lp(r.standard_normal(n), 250, 2) * 0.6
    for _ in range(int(sure * 14)):
        i = r.integers(0, n - 2000); f = r.uniform(300, 900); L = int(0.05 * SR); tt = np.arange(L) / SR; y[i:i + L] += np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * tt / 0.05)) / SR) * np.exp(-tt * 50) * r.uniform(0.2, 0.6)
    return y * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.4
def ag_firlatma(r=RNG(35)):  # ağ fırlatma: aşağı süzülen vınlama + ip hışırtısı
    return sweep_noise(0.8, 3000, 500, 0.8, 1.5, r) + bp(r.standard_normal(int(0.8 * SR)), 4000, 9000) * np.sin(np.pi * np.linspace(0, 1, int(0.8 * SR))) * 0.2
def pompa(sure=4.0, r=RNG(36)):  # mekanik pompa (döngü): pat-pat + gıcırtı
    n = int((sure + 0.5) * SR); y = np.zeros(n); k = 0
    for i in range(0, n - 4000, int(SR / 2.6)):
        L = 3000; tt = np.arange(L) / SR; y[i:i + L] += lp(r.standard_normal(L), 160, 3) * np.exp(-tt * 30) * 1.4
        if k % 2: L2 = 2400; t2 = np.arange(L2) / SR; y[i + 1500:i + 1500 + L2] += np.sin(2 * np.pi * (900 + 300 * np.sin(2 * np.pi * 6 * t2)) * t2) * np.exp(-t2 * 20) * 0.12
        k += 1
    return seamless(y, 0.3)[:int(sure * SR)] / (np.max(np.abs(y)) + 1e-9) * 0.7
def buz_donma(r=RNG(37)):  # donma: kristal çınlamalar + çatırtı
    n = int(1.6 * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(14):
        i = int(k * 0.07 * SR); f = r.uniform(2500, 6000); L = int(0.5 * SR); tt = np.arange(L) / SR
        if i + L < n: y[i:i + L] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) * 0.25
    y += crackle(1.6, 70, 0.6, r) * np.exp(-t * 1.5); return y
def donusum(sure=3.2, r=RNG(41)):  # güç uyanışı: yükselen ışıltılı uğultu + alev girdabı + son patlama
    n = int(sure * SR); t = np.arange(n) / SR; u = np.linspace(0, 1, n)
    f = np.geomspace(90, 900, n); ph = 2 * np.pi * np.cumsum(f) / SR; ton = (np.sin(ph) + 0.6 * np.sin(1.5 * ph) + 0.3 * np.sin(2.02 * ph)) * u ** 1.4 * 0.32
    sw = sweep_noise(sure, 300, 4200, 0.6, 1.6, r) * 0.7; cr = crackle(sure, 120, 0.35, r) * u
    ch = np.zeros(n)
    for k in range(14): i = int((0.15 + 0.8 * k / 14) * n); L = int(0.25 * SR); tt = np.arange(min(L, n - i)) / SR; ch[i:i + len(tt)] += np.sin(2 * np.pi * (900 + k * 120) * tt) * np.exp(-tt * 9) * 0.18
    y = ton + sw * u + cr + ch; b = patlama(r)[:int(1.2 * SR)]; out = np.zeros(n + len(b) - int(0.2 * SR)); out[:n] += y; out[n - int(0.2 * SR):] += b * 1.1; return out
def alev_kasirgasi(sure=2.4, r=RNG(42)):  # dönen alev sütunu: kükreme + girdap (genlik modülasyonu)
    n = int(sure * SR); t = np.arange(n) / SR; env = np.sin(np.pi * np.linspace(0, 1, n)) ** 0.6
    roar = lp(r.standard_normal(n), 1400, 2) * (0.7 + 0.3 * np.sin(2 * np.pi * np.geomspace(3, 9, n) * t)); hiss = sweep_noise(sure, 1200, 3000, 0.5, 1.0, r) * 0.4
    return (roar * 0.9 + hiss + crackle(sure, 140, 0.4, r)) * env
EFEKTLER = {"donusum": donusum, "alev_kasirgasi": alev_kasirgasi, "dalga": dalga, "cekirge": cekirge, "su_sicrama": su_sicrama, "kabarcik": kabarcik, "ag_firlatma": ag_firlatma, "pompa": pompa, "buz_donma": buz_donma, "ayak_toprak": ayak_toprak, "ayak_cim": ayak_cim, "kosu": kosu, "hisirdama": hisirdama, "yaprak_hisirti": yaprak_hisirti, "ruzgar": ruzgar, "su_akinti": su_akinti, "magara_ortam": magara,
 "kanat_cirpma": kanat, "nefes": nefes, "homurtu": homurtu, "ates_citirti": ates_citirti, "elektrik": elektrik, "guc_biriktirme": guc_biriktirme, "saldiri_firlatma": saldiri_firlatma,
 "darbe": darbe, "carpisma_tas": carpisma_tas, "patlama": patlama, "ates_puskurme": ates_puskurme, "zafer_zili": zafer_zili, "sasirma_cin": sasirma_cin, "komik_boink": komik_boink, "gizem_yankisi": gizem_yankisi}
# ======================= BÖLÜM 3: arena / turnuva efektleri =======================
def _dongu(y, xf=0.5):  # uçları çapraz geçişle dikişsiz döngü
    k = int(xf * SR); w = np.linspace(0, 1, k); z = y[k:].copy(); z[-k:] = z[-k:] * (1 - w) + y[:k] * w; return z
def kalabalik(sure=10.0, r=RNG(61)):  # arena uğultusu: çok sayıda uzak 'ses' (biçimlendirilmiş gürültü) + ara ara alkış
    n = int((sure + 0.5) * SR); t = np.arange(n) / SR; x = r.standard_normal(n)
    babble = sum(signal.lfilter(*signal.iirpeak(f / (SR / 2), 4), x * (0.6 + 0.4 * np.sin(2 * np.pi * r.uniform(0.2, 0.7) * t + r.uniform(0, 6)))) for f in (420, 650, 900, 1250, 1900))
    clap = np.zeros(n)
    for _ in range(int(sure * 9)):
        i = r.integers(0, n - 300); L = r.integers(80, 220); clap[i:i + L] += r.standard_normal(L) * np.exp(-np.arange(L) / (L / 5)) * r.uniform(0.1, 0.5)
    clap = signal.lfilter(*signal.butter(2, [900 / (SR / 2), 6000 / (SR / 2)], "band"), clap)
    y = lp(babble, 2600) / 6 + clap * 0.7; return _dongu(y)
def tezahurat(r=RNG(62)):  # gol/zafer coşkusu: yükselip sönen kalabalık + yoğun alkış
    L = 3.2; n = int(L * SR); e = curve_env(n, [(0, 0), (0.12, 1), (0.5, 0.85), (1, 0)])
    k = kalabalik(L + 0.6, r)[:n]; hoo = sweep_noise(L, 500, 1400, 0.4, 2.0, r)
    return (k * 1.6 + hoo) * e
def curve_env(n, pts): return np.interp(np.linspace(0, 1, n), [p[0] for p in pts], [p[1] for p in pts])
def lav(r=RNG(63)):  # lav akıntısı: koyu gürleme + fokurtu + çıtırtı
    L = 2.2; n = int(L * SR); rum = lp(r.standard_normal(n), 200, 2) * 3
    bub = np.zeros(n)
    for _ in range(26):
        i = int(r.uniform(0, n - 0.15 * SR)); m = int(0.12 * SR); tt = np.arange(m) / SR
        bub[i:i + m] += np.sin(2 * np.pi * np.cumsum(r.uniform(80, 200) * (1 + 1.8 * tt / 0.12)) / SR) * np.exp(-tt * 28)
    return (rum + bub * 0.5 + crackle(L, 60, 0.35, r)) * curve_env(n, [(0, 0), (0.1, 1), (0.8, 0.9), (1, 0)])
def toprak_siper(r=RNG(64)):  # topraktan duvar yükselir: gürleme + taş tıkırtısı + son darbe
    L = 1.5; n = int(L * SR); rum = lp(r.standard_normal(n), 160, 2) * 3 * curve_env(n, [(0, 0), (0.7, 1), (0.8, 0.4), (1, 0)])
    peb = np.zeros(n)
    for _ in range(40):
        i = int(r.uniform(0, n * 0.85)); m = r.integers(60, 400); peb[i:i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (m / 6)) * r.uniform(0.1, 0.6)
    peb = signal.lfilter(*signal.butter(2, [600 / (SR / 2), 5000 / (SR / 2)], "band"), peb)
    y = rum + peb; return at(y, patlama(r)[:int(0.7 * SR)] * 0.6, 1050)
def buhar(r=RNG(65)):  # su lav üstüne: kuvvetli tıslama + hafif köpürme
    L = 2.0; n = int(L * SR); h = signal.lfilter(*signal.butter(2, 2500 / (SR / 2), "high"), r.standard_normal(n))
    return h / np.max(np.abs(h)) * curve_env(n, [(0, 0), (0.05, 1), (0.4, 0.7), (1, 0)]) + crackle(L, 40, 0.25, r)
def buz_catlama(r=RNG(66)):  # buz zemin çatlar: keskin 'krak' + uzayan çatırtılar
    L = 1.2; n = int(L * SR); t = np.arange(n) / SR; y = np.zeros(n); y[:600] += r.standard_normal(600) * np.exp(-np.arange(600) / 120)
    for k in range(9):
        i = int((0.05 + k * 0.09) * SR); m = int(0.06 * SR); y[i:i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (m / 5)) * (0.8 - k * 0.07)
    y = signal.lfilter(*signal.butter(2, 1200 / (SR / 2), "high"), y)
    return y + np.sin(2 * np.pi * 3100 * t) * np.exp(-t * 7) * 0.15
def kayma(r=RNG(67)):  # buzda kayma + 'puf' yere düşüş
    L = 0.9; n = int(L * SR); s = sweep_noise(L, 2500, 900, 0.5, 2.5, r)
    return at(s, lp(r.standard_normal(int(0.3 * SR)), 300) * np.exp(-np.arange(int(0.3 * SR)) / (0.06 * SR)) * 1.5, 780)
def duduk(r=RNG(68)):  # hakem düdüğü: iki kısa + bir uzun (titreşimli)
    def b(d):
        n = int(d * SR); t = np.arange(n) / SR; f = 2900 * (1 + 0.03 * np.sign(np.sin(2 * np.pi * 38 * t)))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, np.minimum(t / 0.01, (d - t) / 0.02)) * 0.6 + r.standard_normal(n) * 0.03
    return cat(b(0.12), gap(70), b(0.12), gap(90), b(0.55))
def gong(r=RNG(69)):  # turnuva açılış gongu
    L = 3.0; n = int(L * SR); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * t * (1 + 0.004 * np.exp(-t * 2))) * np.exp(-t * d) * a for f, d, a in ((98, 0.9, 1), (147, 1.2, 0.6), (231, 1.6, 0.45), (318, 2.0, 0.3), (447, 2.6, 0.2)))
    return y + r.standard_normal(n) * np.exp(-t * 30) * 0.3
def kagit(r=RNG(70)):  # kâğıt hışırtısı (mor not / kayıt formu)
    L = 0.5; n = int(L * SR); x = signal.lfilter(*signal.butter(2, [1500 / (SR / 2), 7000 / (SR / 2)], "band"), r.standard_normal(n))
    return x * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 9 * np.arange(n) / SR))) * curve_env(n, [(0, 0), (0.1, 1), (0.8, 0.6), (1, 0)])
EFEKTLER.update({"kalabalik": kalabalik, "tezahurat": tezahurat, "lav": lav, "toprak_siper": toprak_siper, "buhar": buhar, "buz_catlama": buz_catlama, "kayma": kayma, "duduk": duduk, "gong": gong, "kagit": kagit})
# ======================= BÖLÜM 3 uzun sürüm: topaç / kristal / kazma =======================
def topac(r=RNG(71)):  # dönen topaç: vınlama (titreşimli uğultu) + zemin sürtünmesi; döngüye uygun
    L = 4.0; n = int(L * SR); t = np.arange(n) / SR; f = 210 + 6 * np.sin(2 * np.pi * 0.7 * t)
    hum = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.55 + 0.45 * np.sin(2 * np.pi * 23 * t) ** 2) + 0.35 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)
    scr = signal.lfilter(*signal.butter(2, [1800 / (SR / 2), 5200 / (SR / 2)], "band"), r.standard_normal(n)) * 0.18
    return _dongu(hum * 0.5 + scr, 0.4)
def donme(r=RNG(72)):  # Topaç Kaçışı: hızlı dönme 'vuuş-vuuş' (iki tur) + toz
    L = 0.9; n = int(L * SR); t = np.arange(n) / SR; w = sweep_noise(L, 700, 2400, 0.6, 2.0, r) * (0.45 + 0.55 * np.abs(np.sin(2 * np.pi * 3.2 * t)))
    return w * curve_env(n, [(0, 0), (0.1, 1), (0.7, 0.8), (1, 0)])
def kristal(r=RNG(73)):  # Yıldız Tuzu parıltısı: yüksek çan tınıları (arpej) + ışıltı
    L = 2.2; n = int(L * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for k, f in enumerate((1568, 1976, 2349, 2637, 3136, 2349)):
        i = int(k * 0.16 * SR); m = n - i; tt = np.arange(m) / SR; y[i:] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 3.2) * 0.22
    sh = signal.lfilter(*signal.butter(2, 6000 / (SR / 2), "high"), r.standard_normal(n)) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t)) * 0.05
    return reverb(y + sh, 1.4, 0.35)
def kazma(r=RNG(74)):  # pati ile toprak kazma: kısa kum/toprak sürtmeleri + düşen topak
    L = 1.6; n = int(L * SR); y = np.zeros(n)
    for k in range(7):
        i = int((0.05 + k * 0.2 + r.uniform(-0.03, 0.03)) * SR); m = int(0.12 * SR)
        y[i:i + m] += signal.lfilter(*signal.butter(2, [500 / (SR / 2), 3500 / (SR / 2)], "band"), r.standard_normal(m)) * np.sin(np.pi * np.linspace(0, 1, m)) * r.uniform(0.5, 1.0)
    return y + lp(r.standard_normal(n), 250) * curve_env(n, [(0, 0), (0.5, 0.3), (1, 0)]) * 0.6
def bas_donmesi(r=RNG(75)):  # komik baş dönmesi: dönen kuş cıvıltısı (vibratolu ıslık) + 'boing'
    L = 1.5; n = int(L * SR); t = np.arange(n) / SR; f = 2200 + 500 * np.sin(2 * np.pi * 6 * t) + 300 * np.sin(2 * np.pi * 1.3 * t)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t) ** 2) * curve_env(n, [(0, 0), (0.1, 0.5), (0.8, 0.4), (1, 0)]) * 0.5
    return at(y, komik_boink(r) * 0.8, 0)
EFEKTLER.update({"topac": topac, "donme": donme, "kristal": kristal, "kazma": kazma, "bas_donmesi": bas_donmesi})
if __name__ == "__main__":
    sec = sys.argv[1:]  # yalnızca adı verilen efektler (mevcut dosyaların üzerine yazmamak için)
    mf = f"{D}/kutuphane/sfx/manifest.json"; man = json.load(open(mf)) if os.path.exists(mf) else {}
    for ad, fn in EFEKTLER.items():
        if sec and ad not in sec: continue
        y = np.asarray(fn(), float); kaydet(y, f"{D}/kutuphane/sfx/{ad}.wav", 0.85); man[ad] = round(len(y) / SR, 2); print(ad, man[ad])
    json.dump(man, open(f"{D}/kutuphane/sfx/manifest.json", "w"), indent=1)
