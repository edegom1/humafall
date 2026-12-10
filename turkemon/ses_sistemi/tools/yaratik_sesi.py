#!/usr/bin/env python3
"""TÜRKEMON yaratık ses sentezleyicisi (numpy/scipy; dış örnek yok). Her yaratığın ses kimliği (profil) + durumlar (isim, çağrı, heyecan, korku, yorgun,
saldırı öncesi, güç, mutlu) kodla tanımlıdır -> sonraki bölümlerde aynı yaratık aynı sesi çıkarır (deterministik tohum).
Kaynak-süzgeç modeli: perde eğrisi f0(t) -> zengin harmonik kaynak -> formant süzgeçleri -> nefes gürültüsü -> zarf."""
import numpy as np, json, os, sys
from scipy import signal
SR = 24000; D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOW = {"i": (320, 2700, 3400), "e": (480, 2300, 3200), "a": (800, 1300, 2900), "o": (500, 900, 2800), "u": (340, 800, 2600), "ö": (420, 1500, 2700), "ı": (380, 1500, 2600), "ü": (320, 1700, 2500)}
def curve(pts, n):
    """pts: [(t0..1, değer)...] -> n örnek, yumuşak."""
    t = np.array([p[0] for p in pts]); v = np.array([p[1] for p in pts], float)
    return np.interp(np.linspace(0, 1, n), t, v)
def formant(x, f, bw=None, g=1.0):
    y = np.zeros_like(x)
    for fc, q in zip(f, (6, 9, 12)):
        fc = min(fc, SR / 2 - 500); b, a = signal.iirpeak(fc / (SR / 2), q); y += g * signal.lfilter(b, a, x)
    return y
def syl(dur, f0, vow="i", vib=(0, 0), trill=(0, 0), breath=0.05, grit=0.0, amp=1.0, att=0.01, rel=0.03, vow2=None, harm=14, rng=None):
    """Tek ünlü/hece. f0: [(t,Hz)...]; vib=(Hz,derinlik oktav); trill=(Hz,derinlik) hızlı perde titreşimi; grit=çatlak/AM."""
    rng = rng or np.random.default_rng(0); n = int(dur * SR); t = np.arange(n) / SR
    fz = curve(f0, n)
    if vib[0]: fz = fz * 2 ** (vib[1] * np.sin(2 * np.pi * vib[0] * t))
    if trill[0]: fz = fz * 2 ** (trill[1] * np.sign(np.sin(2 * np.pi * trill[0] * t)) * 0.5 + 0)
    ph = 2 * np.pi * np.cumsum(fz) / SR
    src = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, harm) if k * fz.max() < SR / 2 - 1000)
    if grit: src = src * (1 - grit * (0.5 + 0.5 * np.sin(2 * np.pi * (30 + 40 * rng.random()) * t))) + grit * 0.6 * rng.standard_normal(n) * 0.2
    s = formant(src, VOW[vow])
    if vow2:  # ünlü geçişi (ö->i gibi)
        s2 = formant(src, VOW[vow2]); w = curve([(0, 0), (0.45, 0), (0.75, 1), (1, 1)], n); s = s * (1 - w) + s2 * w
    nz = formant(rng.standard_normal(n), (VOW[vow][1], 5200, 6800), g=0.4) * breath
    y = s / (np.max(np.abs(s)) + 1e-9) + nz * 0.5
    env = np.minimum(1, np.minimum(t / max(att, 1e-3), (dur - t) / max(rel, 1e-3))) ; env = np.clip(env, 0, 1)
    return y * env * amp
def click(ms=12, f=2800, amp=0.6, rng=None):
    rng = rng or np.random.default_rng(1); n = int(ms / 1000 * SR); x = rng.standard_normal(n) * np.exp(-np.arange(n) / (n / 4))
    b, a = signal.butter(2, [f / 2 / (SR / 2), min(0.95, f * 1.6 / (SR / 2))], "band"); return signal.lfilter(b, a, x) * amp
def gap(ms): return np.zeros(int(ms / 1000 * SR))
def noise_burst(dur, lo, hi, amp=0.5, shape="swell", rng=None):
    rng = rng or np.random.default_rng(2); n = int(dur * SR); x = rng.standard_normal(n); b, a = signal.butter(3, [lo / (SR / 2), min(0.95, hi / (SR / 2))], "band"); x = signal.lfilter(b, a, x)
    t = np.linspace(0, 1, n); e = {"swell": np.sin(np.pi * t) ** 1.5, "decay": np.exp(-4 * t), "rise": t ** 2, "flat": np.ones(n)}[shape]; return x / (np.max(np.abs(x)) + 1e-9) * e * amp
def sweep_noise(dur, f0, f1, amp=0.5, q=3.0, rng=None):
    """Zamanla yükselen bant gürültüsü (alev/rüzgâr): sabit bantların gain eğrileriyle çapraz geçişi (blok izi yok)."""
    rng = rng or np.random.default_rng(3); n = int(dur * SR); x = rng.standard_normal(n); K = 9; cs = np.geomspace(f0, f1, K); out = np.zeros(n); pos = np.linspace(0, K - 1, n)
    for k, fc in enumerate(cs):
        b, a = signal.iirpeak(min(fc, SR / 2 - 800) / (SR / 2), q); out += signal.lfilter(b, a, x) * np.clip(1 - np.abs(pos - k), 0, 1)
    t = np.linspace(0, 1, n); return out / (np.max(np.abs(out)) + 1e-9) * np.sin(np.pi * t) ** 0.8 * amp
def crackle(dur, rate=60, amp=0.5, rng=None):
    rng = rng or np.random.default_rng(4); n = int(dur * SR); y = np.zeros(n)
    for _ in range(int(dur * rate)):
        i = rng.integers(0, max(1, n - 400)); L = rng.integers(40, 300); y[i:i + L] += rng.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * rng.uniform(0.2, 1)
    b, a = signal.butter(2, 1500 / (SR / 2), "high"); return signal.lfilter(b, a, y) * amp
def cat(*parts): return np.concatenate([p for p in parts if len(p)])
def mix(*parts, pad=0.0):
    L = max(len(p) for p in parts) + int(pad * SR); y = np.zeros(L)
    for p in parts: y[:len(p)] += p
    return y
def at(y, x, ms): 
    i = int(ms / 1000 * SR); z = np.zeros(max(len(y), i + len(x))); z[:len(y)] += y; z[i:i + len(x)] += x; return z

# ======================= KÖZİ (kızıl çöl tilkisi, ateş) =======================
def kozi(durum, seed=7):
    r = np.random.default_rng(seed)
    if durum == "isim":   # "Kö-zi!" — adıyla bütünleşen imza sesi: yüksek, parlak, ikinci hece yukarı sıçrar
        a = syl(0.17, [(0, 760), (0.5, 900), (1, 820)], "ö", vow2="i", breath=0.04, amp=0.9, rng=r); b = syl(0.30, [(0, 1050), (0.35, 1500), (1, 1180)], "i", vib=(7, 0.02), breath=0.05, rel=0.08, rng=r)
        return cat(click(10, 2500, 0.5, r), a, gap(15), b)
    if durum == "cagri":  # kısa "kı-yip!"
        return cat(click(8, 3000, 0.45, r), syl(0.09, [(0, 900), (1, 1100)], "ı", rng=r), syl(0.14, [(0, 1250), (0.4, 1650), (1, 1300)], "i", breath=0.05, rel=0.05, rng=r))
    if durum == "heyecan":  # hızlı yükselen "yip-yip-yip-yiiip!"
        ps = [(0.10, 1100, 1450), (0.10, 1250, 1650), (0.11, 1400, 1850), (0.30, 1600, 2300)]; out = []
        for d, a0, a1 in ps: out += [syl(d, [(0, a0), (0.5, (a0 + a1) / 2 * 1.05), (1, a1)], "i", breath=0.04, rel=0.03, rng=r), gap(40)]
        out[-2] = syl(0.34, [(0, 1600), (0.6, 2300), (1, 2100)], "i", trill=(34, 0.06), vib=(8, 0.03), rel=0.1, rng=r); return cat(*out)
    if durum == "korku":  # titrek, aşağı süzülen inilti "iiiu-ıııuu"
        a = syl(0.45, [(0, 1500), (0.3, 1750), (1, 1000)], "i", vow2="u", vib=(9, 0.07), breath=0.22, att=0.05, rel=0.12, amp=0.75, rng=r)
        b = syl(0.55, [(0, 1150), (0.4, 1300), (1, 700)], "u", vib=(10, 0.08), breath=0.3, att=0.04, rel=0.2, amp=0.65, rng=r); return cat(a, gap(80), b)
    if durum == "yorgun":  # nefes nefese soluk + alçak iç çekiş
        pf = lambda: noise_burst(0.28, 600, 3500, 0.5, "swell", r)
        s = cat(pf(), gap(120), noise_burst(0.34, 600, 3200, 0.55, "swell", r), gap(150), syl(0.7, [(0, 520), (0.3, 480), (1, 300)], "a", vow2="u", breath=0.45, att=0.12, rel=0.3, amp=0.55, vib=(5, 0.02), rng=r))
        return s
    if durum == "saldiri_oncesi":  # alçak hırıltı yükselir, keskin "kyaa!"
        gr = syl(0.75, [(0, 130), (0.7, 175), (1, 220)], "a", grit=0.55, breath=0.2, att=0.2, rel=0.05, harm=22, amp=0.8, rng=r)
        gr = gr * curve([(0, 0.35), (1, 1)], len(gr)); k = syl(0.34, [(0, 1100), (0.3, 1900), (1, 1500)], "a", vow2="i", breath=0.1, att=0.01, rel=0.09, vib=(10, 0.025), amp=1.0, rng=r)
        return cat(gr, click(10, 3000, 0.6, r), k)
    if durum == "guc":  # Kıvılcım Dansı: nota + alev kükremesi + çıtırtı
        L = 1.4; fl = sweep_noise(L, 700, 4200, 0.55, 2.2, r); cr = crackle(L, 90, 0.55, r)
        n = int(L * SR); t = np.arange(n) / SR; ton = (np.sin(2 * np.pi * np.cumsum(curve([(0, 520), (0.5, 780), (1, 1040)], n)) / SR) + 0.5 * np.sin(2 * np.pi * np.cumsum(curve([(0, 784), (0.5, 1170), (1, 1560)], n)) / SR)) * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.3 * 0.5
        cry = syl(0.42, [(0, 1250), (0.3, 1900), (1, 1500)], "a", vow2="i", vib=(8, 0.03), breath=0.1, amp=0.9, rng=r)
        return at(mix(fl, cr, ton), cry, 520)
    if durum == "mutlu":  # tatlı tril + mırıltı
        a = syl(0.16, [(0, 1100), (1, 1500)], "i", breath=0.04, rng=r); b = syl(0.16, [(0, 1300), (1, 1750)], "i", breath=0.04, rng=r)
        c = syl(0.5, [(0, 1500), (0.5, 1850), (1, 1600)], "i", trill=(26, 0.07), vib=(6, 0.02), breath=0.05, rel=0.15, rng=r)
        pr = syl(0.55, [(0, 140), (1, 120)], "u", grit=0.35, breath=0.25, att=0.15, rel=0.2, amp=0.35, harm=18, rng=r)
        return at(cat(a, gap(30), b, gap(40), c), pr, 460)
    raise KeyError(durum)

# ======================= BACALI (peri bacası taş cücesi, toprak) =======================
def bacali(durum, seed=11):
    r = np.random.default_rng(seed)
    if durum == "isim":   # "Ba-ca-lı!" alçak, çakıllı, üç vuruş
        return cat(*[syl(d, [(0, f), (1, f * 0.93)], v, grit=0.5, breath=0.18, harm=26, att=0.02, rel=0.06, amp=0.9, rng=r) for d, f, v in ((0.16, 150, "a"), (0.14, 135, "a"), (0.28, 165, "ı"))])
    if durum == "korku":
        return cat(syl(0.5, [(0, 260), (0.5, 300), (1, 190)], "u", vib=(9, 0.06), grit=0.3, breath=0.3, att=0.05, rel=0.2, amp=0.7, rng=r))
    if durum == "saldiri_oncesi":
        return cat(syl(0.9, [(0, 70), (1, 95)], "o", grit=0.7, breath=0.3, att=0.3, rel=0.06, harm=30, amp=0.9, rng=r), noise_burst(0.2, 100, 900, 0.7, "decay", r))
    raise KeyError(durum)

# ======================= DAMLU (su kedisi, su) — Bölüm 2 =======================
def damla(f=900, L=0.06, amp=0.7):  # "pıt": hızla yükselen kısa sinüs (su damlası)
    n = int(L * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * (t / L) ** 1.5)) / SR) * np.exp(-t * 55) * amp
def damlu(durum, seed=13):
    r = np.random.default_rng(seed)
    if durum == "isim":   # "mıv-pıt!" yumuşak miyav + su damlası
        m = syl(0.32, [(0, 620), (0.4, 880), (1, 700)], "ı", vow2="i", vib=(6, 0.02), breath=0.08, att=0.03, rel=0.08, amp=0.85, rng=r)
        return cat(m, gap(40), damla(1100, 0.07, 0.8), gap(20), damla(1500, 0.05, 0.5))
    if durum == "cagri":  # kısa "mrrıv?" soru tonu
        return cat(syl(0.12, [(0, 300), (1, 340)], "u", grit=0.3, breath=0.15, amp=0.5, rng=r), syl(0.22, [(0, 650), (0.7, 1000), (1, 1080)], "ı", vow2="i", breath=0.06, rel=0.06, rng=r))
    if durum == "mutlu":  # mırlama + iki damla + tatlı miyav
        pr = syl(0.8, [(0, 120), (1, 110)], "u", grit=0.4, breath=0.25, att=0.1, rel=0.2, amp=0.4, harm=18, rng=r)
        mv = syl(0.3, [(0, 800), (0.5, 1050), (1, 900)], "i", vib=(7, 0.02), breath=0.05, rel=0.1, rng=r)
        return at(at(pr, mv, 350), cat(damla(1200), gap(60), damla(1600, 0.05, 0.5)), 720)
    if durum == "korku":  # titrek inen miyav
        return syl(0.6, [(0, 1000), (0.3, 1150), (1, 600)], "i", vow2="u", vib=(9, 0.06), breath=0.25, att=0.04, rel=0.2, amp=0.7, rng=r)
    if durum == "guc":    # Damla Şakır: kararlı "mıyaa!" + köpüren su hücumu
        L = 1.3; fl = sweep_noise(L, 300, 2500, 0.5, 1.6, r); bub = sum(at(np.zeros(int(L * SR)), damla(r.uniform(500, 1600), 0.05, r.uniform(0.2, 0.5)), r.uniform(0, L * 1000 - 80)) for _ in range(26))
        cry = syl(0.4, [(0, 700), (0.3, 1200), (1, 950)], "a", vow2="i", vib=(8, 0.03), breath=0.1, amp=0.9, rng=r)
        return at(mix(fl, bub * 0.8), cry, 300)
    raise KeyError(durum)
# ======================= BÖLÜM 3 YARATIKLARI (her biri ayrı ses ailesi) =======================
def zil(f, L=0.5, amp=0.5, dec=6.0):  # cam/kristal çınlaması (inharmonik kısmi tonlar)
    n = int(L * SR); t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * dec * k ** 0.5) / k for k in (1, 2.76, 5.4)) * amp
def bozkul(durum, seed=17):  # buz kurdu: uluma ailesi (orta-alçak, uzun, buz çınlamalı)
    r = np.random.default_rng(seed)
    if durum == "isim":  # "Boz-kuuuul" kısa havlama + yükselen uluma
        a = syl(0.16, [(0, 260), (1, 230)], "o", grit=0.35, breath=0.15, harm=20, amp=0.8, rng=r)
        b = syl(0.9, [(0, 330), (0.35, 520), (0.8, 500), (1, 380)], "u", vib=(5, 0.025), breath=0.12, att=0.08, rel=0.3, rng=r)
        ice = sum(at(np.zeros(int(1.2 * SR)), zil(r.uniform(2400, 4200), 0.4, 0.12), 300 + 90 * k) for k in range(6))
        return at(cat(a, gap(60), b), ice, 250)
    if durum == "saldiri_oncesi":  # alçak hırıltı
        g = syl(0.8, [(0, 95), (0.6, 120), (1, 140)], "o", grit=0.65, breath=0.3, att=0.15, rel=0.08, harm=28, amp=0.9, rng=r)
        return cat(g, syl(0.22, [(0, 420), (0.4, 600), (1, 450)], "a", grit=0.3, breath=0.1, rel=0.06, rng=r))
    if durum == "guc":  # Buz Nefesi: uluma + soğuk rüzgâr + çatırtı
        L = 1.5; w = sweep_noise(L, 1800, 6000, 0.5, 1.4, r); cr = crackle(L, 50, 0.45, r)
        h = syl(0.8, [(0, 400), (0.4, 560), (1, 430)], "u", vib=(6, 0.03), breath=0.1, att=0.05, rel=0.2, rng=r)
        return at(mix(w, cr), h, 0)
    if durum == "korku":  # kayıp düşerken kısa "kayk!" inlemesi
        return cat(syl(0.12, [(0, 700), (1, 900)], "a", vow2="i", breath=0.1, rng=r), gap(20), syl(0.4, [(0, 800), (1, 420)], "i", vow2="u", vib=(9, 0.05), breath=0.25, rel=0.15, amp=0.7, rng=r))
    raise KeyError(durum)
def nazarcik(durum, seed=19):  # uçan nazar boncuğu: cam zil + minik "nız" cıvıltısı
    r = np.random.default_rng(seed)
    if durum == "isim":  # "Na-zar-cık" üç cam vuruşu (yükselen), sonunda cıvıltı
        y = np.zeros(int(1.0 * SR))
        for i, f in enumerate((1320, 1660, 1980)): y = at(y, zil(f, 0.45, 0.45), i * 140)
        return at(y, syl(0.16, [(0, 1700), (1, 2300)], "i", breath=0.04, amp=0.5, rng=r), 440)
    if durum == "cagri":
        return cat(zil(1760, 0.3, 0.4), syl(0.12, [(0, 1900), (1, 2500)], "i", breath=0.03, amp=0.4, rng=r))
    if durum == "guc":  # Nazar Kalkanı: ışıltılı akor + uğultu
        L = 1.4; n = int(L * SR); t = np.arange(n) / SR; env = np.sin(np.pi * np.linspace(0, 1, n)) ** 0.7
        pad = sum(np.sin(2 * np.pi * f * t + 3 * np.sin(2 * np.pi * 5 * t) * 0.02) for f in (523, 659, 784, 1046)) * env * 0.2
        sp = sum(at(np.zeros(n), zil(r.uniform(1800, 3600), 0.3, 0.15), r.uniform(0, 1050))[:n] for _ in range(14))
        return mix(pad, sp[:n])
    raise KeyError(durum)
def kangalas(durum, seed=23):  # iri çoban köpeği: derin, kalın havlama ailesi
    r = np.random.default_rng(seed)
    hav = lambda f=150, d=0.2, a=1.0: cat(noise_burst(0.03, 200, 1800, 0.5, "decay", r), syl(d, [(0, f), (0.3, f * 1.35), (1, f * 0.85)], "a", grit=0.45, breath=0.2, harm=26, att=0.005, rel=0.06, amp=a, rng=r))
    if durum == "isim":  # "HAV! HAV!" + "Kan-gal" iki heceli homurtu
        return cat(hav(150, 0.2), gap(120), hav(165, 0.22), gap(180), syl(0.18, [(0, 120), (1, 110)], "a", grit=0.5, breath=0.2, harm=26, rng=r), syl(0.3, [(0, 135), (1, 105)], "a", grit=0.5, breath=0.2, harm=26, rel=0.1, rng=r))
    if durum == "saldiri_oncesi":  # uzun, yere yakın hırlama
        return syl(1.0, [(0, 75), (0.5, 90), (1, 100)], "o", grit=0.75, breath=0.3, att=0.25, rel=0.08, harm=32, amp=0.95, rng=r)
    if durum == "guc":  # Kükreyen Havlama: dev havlama + yer sarsıntısı
        b = hav(135, 0.45, 1.0); L = 1.3; n = int(L * SR); t = np.arange(n) / SR
        rum = signal.lfilter(*signal.butter(2, 140 / (SR / 2)), r.standard_normal(n)) * np.exp(-t * 2.2) * 3
        return at(rum, b, 0)
    if durum == "mutlu":  # neşeli kısa havlamalar + kuyruk sallama soluğu
        return cat(hav(190, 0.12, 0.7), gap(70), hav(210, 0.12, 0.7), gap(140), noise_burst(0.25, 500, 3000, 0.35, "swell", r), noise_burst(0.25, 500, 3000, 0.35, "swell", r))
    raise KeyError(durum)
def cakir(durum, seed=29):  # şimşek atmacası: tiz, çatlak çığlık ailesi
    r = np.random.default_rng(seed)
    if durum == "isim":  # "Kyaaar-kik!"
        a = syl(0.55, [(0, 2100), (0.2, 2700), (1, 1800)], "a", vow2="i", grit=0.35, breath=0.15, harm=8, att=0.01, rel=0.15, rng=r)
        return cat(a, gap(50), syl(0.08, [(0, 2400), (1, 2600)], "i", breath=0.05, harm=8, rng=r))
    if durum == "saldiri_oncesi":  # kanat çırpışı + kısa çığlıklar
        fl = cat(*[cat(noise_burst(0.07, 150, 1500, 0.8, "decay", r), gap(60)) for _ in range(4)])
        return cat(fl, syl(0.3, [(0, 2300), (0.3, 2900), (1, 2200)], "a", vow2="i", grit=0.4, breath=0.1, harm=8, rng=r))
    if durum == "guc":  # Şimşek Dalışı: dalış ıslığı + elektrik çatırtısı + çığlık
        L = 1.3; n = int(L * SR); dive = sweep_noise(L, 5000, 900, 0.6, 3.0, r)
        zap = crackle(L, 160, 0.7, r) * curve([(0, 0), (0.55, 0), (0.6, 1), (1, 0.3)], n)
        return at(mix(dive, zap), syl(0.4, [(0, 2600), (1, 2000)], "a", grit=0.4, harm=8, rng=r), 650)
    raise KeyError(durum)
def leyla(durum, seed=31):  # leylek: gaga takırtısı (tak-tak-tak) + yumuşak kanat sesi
    r = np.random.default_rng(seed)
    tak = lambda n=8, hz=13: cat(*[cat(click(9, 1800 + 300 * (k % 2), 0.9, r), gap(int(1000 / hz) - 9)) for k in range(n)])
    if durum == "isim":
        return cat(tak(10, 14), gap(80), syl(0.3, [(0, 520), (1, 440)], "o", breath=0.35, rel=0.1, amp=0.4, rng=r))
    if durum == "guc":  # Kanat Fırtınası: güçlü kanat çırpışları + rüzgâr
        L = 1.4; w = sweep_noise(L, 300, 2000, 0.55, 1.2, r)
        fl = cat(*[cat(noise_burst(0.12, 120, 1200, 0.9, "decay", r), gap(110)) for _ in range(6)])
        return mix(w, fl, tak(6, 16) * 0.5)
    if durum == "korku":
        return tak(16, 22) * 0.8
    raise KeyError(durum)
def kivrim(durum, seed=37):  # lav semenderi: tıslama + koyu fokurdama ailesi
    r = np.random.default_rng(seed)
    def fokur(L=0.8, k=10):
        n = int(L * SR); y = np.zeros(n)
        for _ in range(k):
            i = int(r.uniform(0, n - 0.12 * SR)); m = int(0.1 * SR); tt = np.arange(m) / SR
            y[i:i + m] += np.sin(2 * np.pi * np.cumsum(r.uniform(90, 170) * (1 + 1.5 * tt / 0.1)) / SR) * np.exp(-tt * 30) * 0.6
        return y
    if durum == "isim":  # "Kıvr-r-rım": tıslama + dil şaklaması + fokurtu
        hs = noise_burst(0.45, 3000, 8000, 0.6, "swell", r)
        rr = syl(0.35, [(0, 200), (1, 170)], "ı", trill=(28, 0.1), grit=0.4, breath=0.2, harm=20, amp=0.7, rng=r)
        return at(cat(hs, gap(30), rr), fokur(0.7, 6), 500)
    if durum == "saldiri_oncesi":
        return mix(noise_burst(0.9, 2500, 8000, 0.7, "rise", r), fokur(0.9, 12))
    if durum == "guc":  # Lav Akıntısı: derin gürleme + fokurtu + çıtırtı
        L = 1.6; n = int(L * SR); t = np.arange(n) / SR
        rum = signal.lfilter(*signal.butter(2, 220 / (SR / 2)), r.standard_normal(n)) * np.sin(np.pi * np.linspace(0, 1, n)) * 2.5
        return mix(rum, fokur(L, 20), crackle(L, 70, 0.4, r))
    raise KeyError(durum)
def lalen(durum, seed=41):  # lale perisi: tiz, ışıltılı kıkırdama ailesi
    r = np.random.default_rng(seed)
    if durum == "isim":  # "La-leen!" iki tatlı hece + parıltı
        a = syl(0.14, [(0, 1500), (1, 1650)], "a", breath=0.05, amp=0.7, rng=r); b = syl(0.32, [(0, 1750), (0.5, 2100), (1, 1950)], "e", vib=(7, 0.02), breath=0.05, rel=0.1, rng=r)
        sp = sum(at(np.zeros(int(0.9 * SR)), zil(r.uniform(3000, 5000), 0.25, 0.1), 250 + 70 * k) for k in range(6))
        return at(cat(a, gap(20), b), sp, 100)
    if durum == "mutlu":  # kıkırdama "hi-hi-hi"
        return cat(*[cat(syl(0.07, [(0, f), (1, f * 1.08)], "i", breath=0.15, amp=0.6, rng=r), gap(55)) for f in (1900, 2050, 2200, 2050)])
    if durum == "guc":  # Yaprak Fırtınası: hışırtı + ışıltı
        L = 1.3; w = sweep_noise(L, 1500, 6000, 0.45, 1.5, r)
        sp = sum(at(np.zeros(int(L * SR)), zil(r.uniform(2500, 5000), 0.3, 0.12), r.uniform(0, 950))[:int(L * SR)] for _ in range(12))
        return mix(w, sp[:int(L * SR)])
    raise KeyError(durum)
YARATIKLAR = {"damlu": (damlu, ["isim", "cagri", "mutlu", "korku", "guc"]), "kozi": (kozi, ["isim", "cagri", "heyecan", "korku", "yorgun", "saldiri_oncesi", "guc", "mutlu"]), "bacali": (bacali, ["isim", "korku", "saldiri_oncesi"]),
 "bozkul": (bozkul, ["isim", "saldiri_oncesi", "guc", "korku"]), "nazarcik": (nazarcik, ["isim", "cagri", "guc"]), "kangalas": (kangalas, ["isim", "saldiri_oncesi", "guc", "mutlu"]),
 "cakir": (cakir, ["isim", "saldiri_oncesi", "guc"]), "leyla": (leyla, ["isim", "guc", "korku"]), "kivrim": (kivrim, ["isim", "saldiri_oncesi", "guc"]), "lalen": (lalen, ["isim", "mutlu", "guc"])}
def kaydet(y, yol, g=0.9):
    import soundfile as sf; y = y / (np.max(np.abs(y)) + 1e-9) * g; sf.write(yol, y.astype(np.float32), SR)
if __name__ == "__main__":
    sec = sys.argv[1:]  # yalnızca adı verilen yaratıklar (mevcut dosyaların üzerine yazmamak için)
    mf = f"{D}/kutuphane/yaratiklar/manifest.json"; man = json.load(open(mf)) if os.path.exists(mf) else {}
    for ad, (fn, durumlar) in YARATIKLAR.items():
        if sec and ad not in sec: continue
        os.makedirs(f"{D}/kutuphane/yaratiklar/{ad}", exist_ok=True); man[ad] = {}
        for d in durumlar:
            y = fn(d); kaydet(y, f"{D}/kutuphane/yaratiklar/{ad}/{d}.wav"); man[ad][d] = {"sure": round(len(y) / SR, 2)}
            print(ad, d, f"{len(y)/SR:.2f}s")
    json.dump(man, open(f"{D}/kutuphane/yaratiklar/manifest.json", "w"), ensure_ascii=False, indent=1)
