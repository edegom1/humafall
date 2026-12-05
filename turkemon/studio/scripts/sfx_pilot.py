#!/usr/bin/env python3
"""Pilot için ses efekti + müzik zemini (numpy ile sentez; harici örnek/lisanslı ses YOK). Çıktı: ses/pilot/fx.wav (44.1 kHz mono, 40 sn)"""
import numpy as np, soundfile as sf, sys
SR = 44100; T = 40; N = SR * T; rng = np.random.default_rng(3); out = np.zeros(N)
def add(t, y, g=1.0):
    i = int(t * SR); y = y[:max(0, N - i)]; out[i:i + len(y)] += y * g
def env(n, a=0.01, r=0.2):
    e = np.ones(n); na, nr = int(a * SR), int(r * SR); e[:na] = np.linspace(0, 1, na); e[-nr:] = np.linspace(1, 0, nr) if nr < n else e[-nr:]; return e
def lp(x, fc):  # tek kutuplu alçak geçiren
    a = np.exp(-2 * np.pi * fc / SR); y = np.zeros_like(x); s = 0
    for i, v in enumerate(x): s = (1 - a) * v + a * s; y[i] = s
    return y
def noise(d): return rng.standard_normal(int(d * SR))
def whoosh(d, f0=400, f1=3000):
    n = noise(d); y = lp(n, f0) - lp(n, f0 * 0.4); y = np.convolve(n, np.ones(8) / 8, 'same') * 0 + y
    sw = np.linspace(f0, f1, len(n)); ph = np.cumsum(sw) / SR * 2 * np.pi; bp = np.sin(ph) * 0.0
    e = np.sin(np.linspace(0, np.pi, len(n))) ** 1.5; return lp(n, f1 * 0.5) * e
def boom(d=0.9, f=70):
    t = np.arange(int(d * SR)) / SR; y = np.sin(2 * np.pi * (f + 120 * np.exp(-t * 14)) * t) * np.exp(-t * 4.5); n = lp(noise(d), 900) * np.exp(-t * 7); return (y * 1.2 + n * 0.9)
def tone(f, d, shape='sine', g=0.3, vib=0):
    t = np.arange(int(d * SR)) / SR; ph = 2 * np.pi * f * t + vib * np.sin(2 * np.pi * 5 * t)
    y = np.sin(ph) if shape == 'sine' else (2 * ((f * t) % 1) - 1) * 0.6 + np.sin(ph) * 0.4
    return y * env(len(t), 0.02, min(0.3, d * 0.5)) * g
def chirp(d, f0, f1):
    t = np.arange(int(d * SR)) / SR; f = f0 + (f1 - f0) * (t / d) ** 0.7; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.7 * env(len(t), 0.005, 0.05)
# --- rüzgâr/ortam
w = lp(noise(T), 500) * 0.12 * (0.7 + 0.3 * np.sin(np.linspace(0, 12, N))); out += w
# --- adımlar (0–3.4 sn)
for k in range(10):
    t = 0.2 + k * 0.33; add(t, lp(noise(0.07), 1800) * np.exp(-np.arange(int(0.07 * SR)) / SR * 55) * 0.5)
    add(t + 0.04, lp(noise(0.05), 2500) * np.exp(-np.arange(int(0.05 * SR)) / SR * 70) * 0.18)  # Közi pati
# --- Közi sesleri (kü-küü, kısa tiz)
for t in (6.6, 7.2, 12.3, 12.55): add(t, chirp(0.18, 1500, 2300), 0.6)
add(16.2, chirp(0.4, 600, 380), 0.5); add(17.6, chirp(0.5, 650, 420), 0.55); add(20.2, chirp(0.8, 500, 900), 0.7)
# --- Bacalı çıkışı: gümbürtü + kaya
r = lp(noise(1.4), 120) * 1.8 * np.sin(np.linspace(0, np.pi, int(1.4 * SR))) ** 0.7; add(13.4, r, 1.0); add(13.5, boom(0.8, 55), 0.9)
for k in range(9): add(13.7 + k * 0.1, lp(noise(0.06), 2500) * np.exp(-np.arange(int(0.06 * SR)) / SR * 60) * 0.5)
# --- gerilim droneu (15.4–19.4)
for f in (55, 82.4): add(15.4, tone(f, 4.0, 'saw', 0.18))
# --- Kıvılcım Dansı: topla (20.0–21.2), fırlat (21.2), çarpma (23.0)
add(20.0, lp(noise(1.2), 2500) * np.linspace(0, 1, int(1.2 * SR)) ** 2 * 0.5, 1)
for k in range(14): add(20.1 + k * 0.08, chirp(0.1, 2200 + k * 100, 3800), 0.18)
add(21.2, whoosh(1.6, 500, 4000), 0.9); add(21.3, lp(noise(1.5), 6000) * np.exp(-np.arange(int(1.5 * SR)) / SR * 2) * 0.4)
add(22.95, boom(1.2, 62), 1.0); add(22.97, lp(noise(0.8), 4500) * np.exp(-np.arange(int(0.8 * SR)) / SR * 5) * 0.8)
for k in range(12): add(23.1 + k * 0.05, chirp(0.08, 3000, 5000), 0.15)
# --- sıçrama/kaçınma (23.2–24.3), taş atışı (24.9)
add(23.2, whoosh(0.7, 300, 2200), 0.6); add(24.9, whoosh(0.9, 300, 1800), 0.8); add(25.9, boom(0.5, 90), 0.5)
# --- Alev Kuyruk: tutuşma (27.0–27.7), atılış (27.7–28.9), patlama (28.86)
add(27.0, lp(noise(0.9), 3000) * np.linspace(0, 1, int(0.9 * SR)) ** 1.5 * 0.7, 1)
for k in range(30): add(27.0 + k * 0.03, lp(noise(0.03), 5000) * 0.4)
add(27.7, whoosh(1.2, 400, 5000), 1.0); add(28.86, boom(1.6, 48), 1.2); add(28.88, lp(noise(1.2), 5000) * np.exp(-np.arange(int(1.2 * SR)) / SR * 3) * 1.0)
for k in range(10): add(29.0 + k * 0.1, chirp(0.15, 2500, 5200), 0.15)
add(29.6, whoosh(1.2, 400, 1500), 0.5)  # Bacalı fırlayıp uzaklaşır
# --- müzik zemini: Am–F–C–G pad (yavaş) + savaşta ritim
chords = [(220, 261.6, 329.6), (174.6, 220, 261.6), (261.6, 329.6, 392), (196, 246.9, 293.7)]
for bar in range(20):
    t = bar * 2.0; ch = chords[bar % 4]; g = 0.05 if t < 15 else 0.07
    for f in ch: add(t, tone(f, 2.1, 'saw', g * 0.5, 0.3))
if True:
    bpm = 132; beat = 60 / bpm
    for k in range(int((31 - 19.4) / beat)):
        t = 19.4 + k * beat; add(t, boom(0.25, 60), 0.5 if k % 2 == 0 else 0.0)
        if k % 2 == 1: add(t, lp(noise(0.12), 6000) * np.exp(-np.arange(int(0.12 * SR)) / SR * 30) * 0.5)
        add(t + beat / 2, lp(noise(0.05), 8000) * np.exp(-np.arange(int(0.05 * SR)) / SR * 80) * 0.2)
# --- zafer fanfarı (31–35) ve başlık vuruşu (36.2)
for k, f in enumerate((392, 494, 587, 784)): add(31.0 + k * 0.18, tone(f, 0.5, 'saw', 0.12))
for f in (392, 494, 587): add(32.0, tone(f, 2.5, 'saw', 0.1))
add(36.2, boom(1.4, 55), 0.9); add(36.25, whoosh(0.9, 300, 3000), 0.6)
out *= 0.8 / max(0.01, np.abs(out).max()); out[:int(0.2 * SR)] *= np.linspace(0, 1, int(0.2 * SR)); out[-int(0.8 * SR):] *= np.linspace(1, 0, int(0.8 * SR))
sf.write(sys.argv[1], out, SR); print('fx yazıldı', len(out) / SR, 's')
