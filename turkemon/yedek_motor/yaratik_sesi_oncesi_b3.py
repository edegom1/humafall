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
YARATIKLAR = {"damlu": (damlu, ["isim", "cagri", "mutlu", "korku", "guc"]), "kozi": (kozi, ["isim", "cagri", "heyecan", "korku", "yorgun", "saldiri_oncesi", "guc", "mutlu"]), "bacali": (bacali, ["isim", "korku", "saldiri_oncesi"])}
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
