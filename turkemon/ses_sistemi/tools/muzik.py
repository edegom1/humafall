#!/usr/bin/env python3
"""TÜRKEMON özgün müzik: numpy ile sentezlenen 7 temalı 'cue' (macera, gizem, komik, duygusal, mücadele, zafer, tehlike).
Ortak 'Türkemon motifi' (do-mi-sol-la-sol) her temada o temanın moduna/hızına uyarlanarak geri döner -> dizi kimliği.
Hepsi özgün bestedir; hiçbir mevcut anime müziğinden alıntı yoktur."""
import numpy as np, os, sys, json
from scipy import signal
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yaratik_sesi import SR, D, kaydet
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def ks(f, dur, damp=0.996, r=None):  # Karplus-Strong tel (saz/gitar benzeri)
    r = r or np.random.default_rng(int(f)); n = int(dur * SR); L = max(2, int(SR / f)); buf = r.uniform(-1, 1, L); out = np.zeros(n)
    for i in range(n): out[i] = buf[i % L]; buf[i % L] = damp * 0.5 * (buf[i % L] + buf[(i + 1) % L])
    return out
def pluck(m, dur=0.6, g=0.5): y = ks(mtof(m), dur, 0.994); y = y / (np.max(np.abs(y)) + 1e-9); return y * np.exp(-3 * np.linspace(0, 1, len(y))) * g
def pad(m, dur, g=0.25, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; y = sum(np.sin(2 * np.pi * mtof(m) * (1 + d) * t + p) for d, p in ((0, 0), (0.004, 1.3), (-0.004, 2.1))) + 0.4 * sum(np.sin(2 * np.pi * 2 * mtof(m) * (1 + d) * t) for d in (0.003, -0.003))
    e = np.minimum(1, np.minimum(t / 0.4, (dur - t) / 0.6)); e = np.clip(e, 0, 1); return y * e * g / 3
def bell(m, dur=1.2, g=0.35):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m); y = np.sin(2 * np.pi * f * t + 2.2 * np.sin(2 * np.pi * f * 3.5 * t) * np.exp(-t * 6)) * np.exp(-t * 3.2); return y * g
def bass(m, dur=0.4, g=0.5):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m); y = np.sin(2 * np.pi * f * t) + 0.4 * np.sin(4 * np.pi * f * t); b, a = signal.butter(2, 700 / (SR / 2)); return signal.lfilter(b, a, y) * np.exp(-2.2 * t / dur) * np.minimum(1, t / 0.01) * g
def brass(m, dur=0.5, g=0.3):
    n = int(dur * SR); t = np.arange(n) / SR; f = mtof(m); y = sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9)) * (1 + 0.01 * np.sin(2 * np.pi * 5.5 * t)); b, a = signal.butter(2, (1200 + 2500 * np.minimum(t / 0.12, 1).mean()) / (SR / 2)); y = signal.lfilter(b, a, y)
    return y * np.minimum(1, np.minimum(t / 0.04, (dur - t) / 0.08)).clip(0, 1) * g
def kick(g=0.9): n = int(0.28 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(55 + 110 * np.exp(-t * 30)) / SR) * np.exp(-t * 11) * g
def davul(g=0.9): n = int(0.4 * SR); t = np.arange(n) / SR; r = np.random.default_rng(3); return (np.sin(2 * np.pi * np.cumsum(80 + 140 * np.exp(-t * 22)) / SR) * np.exp(-t * 8) + 0.25 * np.convolve(r.standard_normal(n), np.ones(6) / 6, "same") * np.exp(-t * 40)) * g
def snare(g=0.5): n = int(0.2 * SR); t = np.arange(n) / SR; r = np.random.default_rng(4); b, a = signal.butter(2, 1500 / (SR / 2), "high"); return (signal.lfilter(b, a, r.standard_normal(n)) * np.exp(-t * 22) * 0.8 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 28) * 0.4) * g
def hat(g=0.25): n = int(0.05 * SR); t = np.arange(n) / SR; r = np.random.default_rng(5); b, a = signal.butter(2, 7000 / (SR / 2), "high"); return signal.lfilter(b, a, r.standard_normal(n)) * np.exp(-t * 90) * g
def put(y, x, t): i = int(t * SR); y[i:i + len(x)] += x[:max(0, len(y) - i)]
MOD = {"major": [0, 2, 4, 5, 7, 9, 11], "pent": [0, 2, 4, 7, 9], "minor": [0, 2, 3, 5, 7, 8, 10], "hicaz": [0, 1, 4, 5, 7, 8, 10], "nihavend": [0, 2, 3, 5, 7, 8, 11]}
def deg(root, mode, d): s = MOD[mode]; return root + s[d % len(s)] + 12 * (d // len(s))
def bar(bpm): return 4 * 60 / bpm
def cue(ad, bars=8):
    r = np.random.default_rng(sum(map(ord, ad))); 
    P = {"macera": ("major", 60, 128), "gizem": ("hicaz", 50, 62), "komik": ("pent", 62, 150), "duygusal": ("nihavend", 57, 66), "mucadele": ("minor", 50, 168), "zafer": ("major", 60, 116), "tehlike": ("hicaz", 43, 96)}[ad]
    mode, root, bpm = P; B = bar(bpm); beat = B / 4; L = int((bars * B + 3) * SR); y = np.zeros(L); motif = [0, 2, 4, 5, 4]  # Türkemon motifi (derece)
    for b in range(bars):
        t0 = b * B; ch = [0, 5, 3, 4][b % 4] if ad in ("macera", "zafer", "komik") else [0, 0, 3, 4][b % 4] if ad == "mucadele" else [0, 3, 5, 4][b % 4]
        if ad == "macera":
            for i in range(8): put(y, pluck(deg(root + 12, mode, ch + [0, 2, 4, 2, 0, 2, 4, 7][i]), 0.45, 0.35), t0 + i * beat / 2)
            put(y, bass(deg(root - 12, mode, ch), B * 0.9, 0.5), t0); put(y, bass(deg(root - 12, mode, ch + 4), beat * 2, 0.35), t0 + 2 * beat)
            for i in range(4): put(y, kick(0.55) if i % 2 == 0 else snare(0.35), t0 + i * beat); [put(y, hat(0.18), t0 + (i + 0.5) * beat) for i in range(4)]
            if b % 4 >= 2: [put(y, bell(deg(root + 24, mode, ch + m), 0.9, 0.18), t0 + i * beat) for i, m in enumerate(motif[:4])]
        elif ad == "gizem":
            put(y, pad(deg(root, mode, ch), B * 1.2, 0.22), t0); put(y, pad(deg(root + 7, mode, ch), B * 1.2, 0.12), t0)
            if b % 2 == 0: [put(y, bell(deg(root + 24, mode, ch + m), 1.6, 0.14), t0 + (0.5 + i * 1.1) * beat * 1.5) for i, m in enumerate(r.choice(7, 3, replace=False))]
            put(y, bass(deg(root - 12, mode, ch), B, 0.3), t0)
        elif ad == "komik":
            for i, m in enumerate([0, 4, 2, 4, 0, 4, 7, 4]): put(y, pluck(deg(root + 12, mode, ch + m), 0.18, 0.4), t0 + i * beat / 2)
            put(y, bass(deg(root - 12, mode, ch), beat * 0.5, 0.45), t0); put(y, bass(deg(root - 12, mode, ch + 4), beat * 0.5, 0.4), t0 + 2 * beat)
            [put(y, hat(0.22), t0 + (i + 0.5) * beat) for i in range(4)]; put(y, snare(0.3), t0 + beat); put(y, snare(0.3), t0 + 3 * beat)
        elif ad == "duygusal":
            put(y, pad(deg(root, mode, ch), B * 1.15, 0.2), t0); put(y, pad(deg(root + 12, mode, ch + 2), B * 1.15, 0.1), t0)
            mel = [4, 3, 2, 3, 4, 5, 4, 2][:4] if b % 2 == 0 else [2, 3, 4, 2][:4]
            for i, m in enumerate(mel): put(y, bell(deg(root + 12, mode, ch + m), 1.6, 0.26), t0 + i * beat * 1.0)
            for i in range(4): put(y, pluck(deg(root, mode, ch + [0, 2, 4, 2][i]), 0.8, 0.2), t0 + i * beat)
        elif ad == "mucadele":
            for i in range(8): put(y, bass(deg(root - 12, mode, ch + (0 if i % 4 else 1)), beat / 2, 0.55), t0 + i * beat / 2)
            for i in (0, 2): put(y, davul(0.9), t0 + i * beat); put(y, davul(0.6), t0 + (i + 0.75) * beat)
            put(y, snare(0.45), t0 + beat); put(y, snare(0.45), t0 + 3 * beat); [put(y, hat(0.2), t0 + i * beat / 2) for i in range(8)]
            for i, m in enumerate([0, 0, 2, 0, 4, 2, 0, 0]): put(y, brass(deg(root + 12, mode, ch + m), beat / 2 * 0.9, 0.2), t0 + i * beat / 2) if b % 2 else None
            if b % 2 == 0: [put(y, pluck(deg(root + 12, mode, ch + [0, 2, 4, 6, 4, 2, 0, 2][i]), 0.2, 0.32), t0 + i * beat / 2) for i in range(8)]
        elif ad == "zafer":
            for i, m in enumerate(motif + [7]): put(y, brass(deg(root + 12, mode, ch + m), beat * (0.9 if i < 5 else 1.8), 0.28), t0 + i * beat * 0.8)
            put(y, pad(deg(root, mode, ch), B * 1.1, 0.25), t0); put(y, bass(deg(root - 12, mode, ch), B * 0.9, 0.5), t0); [put(y, kick(0.5), t0 + i * beat) for i in (0, 2)]; [put(y, snare(0.3), t0 + i * beat) for i in (1, 3)]
            [put(y, bell(deg(root + 24, mode, ch + m), 1.0, 0.16), t0 + i * beat / 2) for i, m in enumerate([0, 2, 4, 7])] if b % 2 else None
        elif ad == "tehlike":
            put(y, pad(root, B * 1.1, 0.25), t0); put(y, pad(root + 1, B * 1.1, 0.14), t0)  # yarım ton gerilimi
            for i in range(4): put(y, bass(root - 12 + (i % 2), beat * 0.6, 0.5), t0 + i * beat)
            if b % 2: [put(y, davul(0.5 + 0.06 * i), t0 + i * beat / 2) for i in range(8)]
    n = int(len(y)); y = y / (np.max(np.abs(y)) + 1e-9) * 0.9; e = np.ones(n); f = int(0.05 * SR); e[:f] = np.linspace(0, 1, f); e[-int(0.5 * SR):] = np.linspace(1, 0, int(0.5 * SR)); return y * e
CUES = ["macera", "gizem", "komik", "duygusal", "mucadele", "zafer", "tehlike"]
if __name__ == "__main__":
    man = {}
    for c in CUES: y = cue(c, 8); kaydet(y, f"{D}/kutuphane/muzik/{c}.wav", 0.85); man[c] = round(len(y) / SR, 1); print(c, man[c], "s")
    json.dump(man, open(f"{D}/kutuphane/muzik/manifest.json", "w"), indent=1)
