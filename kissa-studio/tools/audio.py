#!/usr/bin/env python3
"""Ses tasarımı: özgün (prosedürel) müzik, ambiyans ve efektler + diyalog yerleşimi + ducking + ses seviyesi.
Telif sorunu yoktur: tüm sesler bu betikte numpy ile sentezlenir.
Kullanım: python tools/audio.py stories/<id>   (önce tts.py ve node tools/dump_story.mjs <id> çalışmış olmalı)"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy import signal
SR = 48000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(2024)

# ------------------------------------------------------------------ yardımcılar
def tt(d): return np.arange(int(d * SR)) / SR
def sos_f(x, kind, fc, order=2):
    fc = np.atleast_1d(fc).astype(float); fc = np.clip(fc, 20, SR / 2 - 200)
    return signal.sosfilt(signal.butter(order, fc if kind in ("bandpass", "bandstop") else fc[0], btype=kind, fs=SR, output="sos"), x)
def lp(x, fc, o=2): return sos_f(x, "lowpass", fc, o)
def hp(x, fc, o=2): return sos_f(x, "highpass", fc, o)
def bp(x, lo, hi, o=2): return sos_f(x, "bandpass", [lo, hi], o)
def noise(d): return rng.standard_normal(int(d * SR))
def pink(d):
    n = noise(d); X = np.fft.rfft(n); f = np.arange(len(X)); f[0] = 1; X /= np.sqrt(f); y = np.fft.irfft(X, len(n)); return y / (np.std(y) + 1e-9)
def env_ad(n, a, d, p=2.0):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / max(d, 1e-4)); return e
def fade(x, fi=0.0, fo=0.0):
    x = x.copy(); n = len(x)
    if fi > 0: k = min(n, int(fi * SR)); x[:k] *= np.linspace(0, 1, k) ** 1.5
    if fo > 0: k = min(n, int(fo * SR)); x[-k:] *= np.linspace(1, 0, k) ** 1.5
    return x
def db(x): return 10 ** (x / 20)
def reverb_ir(rt=2.2, pre=0.02, damp=5200):
    n = int(rt * 1.6 * SR); t = np.arange(n) / SR; ir = [np.random.default_rng(s).standard_normal(n) * np.exp(-t * 6.9 / rt) for s in (1, 2)]
    ir = [lp(i, damp, 1) for i in ir]; k = int(pre * SR); ir = [np.concatenate([np.zeros(k), i]) for i in ir]; return np.stack(ir, 1) * 0.05
def conv(x, ir, wet=0.3):  # mono|stereo -> stereo, kuru + ıslak
    xs = x if x.ndim == 2 else np.stack([x, x], 1); out = np.zeros((len(xs) + len(ir), 2))
    for c in range(2): r = signal.fftconvolve(xs[:, c], ir[:, c])[: len(out)]; out[: len(r), c] = r * wet
    out[: len(xs)] += xs * (1 - wet * 0.4); return out
class Bus:
    def __init__(self, dur): self.n = int(dur * SR); self.b = np.zeros((self.n, 2))
    def add(self, x, t, gain=1.0, pan=0.0):
        x = x if x.ndim == 2 else np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * 1.414
        i = int(t * SR); a = max(0, -i); b = min(len(x), self.n - i)
        if b > a: self.b[i + a:i + b] += x[a:b] * gain

# ------------------------------------------------------------------ efektler
def sfx_pour(d):
    n = int(d * SR); t = np.arange(n) / SR; fc = 900 + 1500 * (t / d)
    base = np.zeros(n)
    for lo, hi, g in [(900, 2200, 1.0), (1800, 3800, 0.7), (3500, 6500, 0.35)]: base += g * bp(noise(d), lo, hi)
    mod = 0.65 + 0.35 * lp(noise(d), 18, 1); mod = mod / np.max(np.abs(mod)); base *= np.clip(mod, 0.3, 1.2)
    for _ in range(int(d * 14)):  # kabarcık 'glug'
        s = int(rng.uniform(0, n - 3000)); f = rng.uniform(380, 900) * (0.7 + 0.8 * s / n); k = np.arange(2400) / SR; base[s:s + 2400] += 0.5 * np.sin(2 * np.pi * f * k * (1 + 3 * k)) * np.exp(-k * 55)
    return fade(base / np.max(np.abs(base)) * 0.5, 0.05, 0.12)
def sfx_clink(f0=2650):
    t = tt(0.7); y = sum(a * np.sin(2 * np.pi * f * t + p) * np.exp(-t * dcy) for f, a, dcy, p in [(f0, 1, 22, 0), (f0 * 1.58, 0.7, 30, 1), (f0 * 2.4, 0.5, 45, 2), (f0 * 3.7, 0.25, 70, 0.5)]); y += 0.3 * hp(noise(0.7), 5000) * np.exp(-t * 180); return y / np.max(np.abs(y)) * 0.55
def sfx_step():
    t = tt(0.22); th = np.sin(2 * np.pi * (95 - 220 * t) * t) * np.exp(-t * 38); sc = bp(noise(0.22), 500, 3200) * np.exp(-t * 55) * 0.5 + hp(noise(0.22), 3500) * np.exp(-t * 120) * 0.15
    return (th * 0.9 + sc) * 0.9
def sfx_steps(t0, t1, rate, bus, gain, hard=1.0, pan=0.0):
    t = t0; ph = 0
    while t < t1:
        s = sfx_step() * (0.75 + 0.3 * rng.random()) * hard; s = lp(s, 2500 + 800 * rng.random(), 1); bus.add(s, t, gain, pan + (0.06 if ph % 2 else -0.06)); t += (1.0 / rate) * (1 + 0.04 * (rng.random() - 0.5)); ph += 1
def sfx_bell(vol=1.0):
    out = np.zeros(int(3.4 * SR)); strikes = [(0.0, 784), (0.42, 659), (0.84, 784), (1.26, 659), (1.68, 784)]
    for st, f in strikes:
        t = tt(1.6); y = sum(a * np.sin(2 * np.pi * f * m * t) * np.exp(-t * d) for m, a, d in [(1, 1, 2.6), (2.01, 0.5, 3.8), (2.76, 0.35, 5.5), (4.1, 0.2, 8)]); y += 0.4 * np.sin(2 * np.pi * f * 0.5 * t) * np.exp(-t * 3.2)
        i = int(st * SR); out[i:i + len(y)] += y * 0.35
    return out * vol
def sfx_tick(t0, t1, bus, gain):
    k = 0; t = t0
    while t < t1:
        tk = tt(0.06); f = 2100 if k % 2 == 0 else 1650; y = np.sin(2 * np.pi * f * tk) * np.exp(-tk * 110) + 0.6 * bp(noise(0.06), 1500, 6000) * np.exp(-tk * 160); bus.add(y * 0.8, t, gain, -0.05 if k % 2 else 0.05); t += 1.0; k += 1
def sfx_door(vol=1.0):
    d = 1.7; n = int(d * SR); t = np.arange(n) / SR
    whirr = bp(pink(d), 200, 900) * (np.minimum(1, t / 0.15)) * np.exp(-np.maximum(0, t - 1.1) * 6); motor = np.sin(2 * np.pi * (140 + 60 * np.sin(np.pi * t / d)) * t) * 0.08
    start = hp(noise(d), 2500) * np.exp(-t * 7) * 0.25; end = np.zeros(n); k = int(1.15 * SR); tk = np.arange(int(0.25 * SR)) / SR; end[k:k + len(tk)] += np.sin(2 * np.pi * 70 * tk) * np.exp(-tk * 22) * 0.6 + lp(noise(0.25), 800) * np.exp(-tk * 30) * 0.2
    return (whirr * 0.5 + motor + start + end) * vol
def sfx_chair(vol=1.0):
    d = 0.7; t = tt(d); f = 190 + 70 * np.sin(2 * np.pi * 9 * t) + 40 * t; y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * 0.12 + bp(noise(d), 300, 2200) * np.exp(-t * 6) * 0.1; return y * vol
def sfx_bench(vol=1.0):
    d = 0.9; t = tt(d); cloth = lp(noise(d), 900) * np.exp(-((t - 0.25) ** 2) / 0.04) * 0.5; creak = np.sin(2 * np.pi * np.cumsum(240 + 50 * np.sin(2 * np.pi * 6 * t)) / SR) * np.exp(-t * 4) * 0.05; return (cloth + creak) * vol
def sfx_sip(vol=1.0): d = 0.5; t = tt(d); return bp(noise(d), 700, 2600) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2 * 0.25 * vol
def sfx_swell(d=1.4, vol=1.0):
    t = tt(d); r = hp(noise(d), 800) * (t / d) ** 3; low = np.sin(2 * np.pi * (60 + 90 * (t / d) ** 2) * t) * (t / d) ** 2 * 0.5
    boom_t = tt(2.0); boom = np.sin(2 * np.pi * 46 * boom_t) * np.exp(-boom_t * 2.4) * 0.9 + lp(noise(2.0), 220) * np.exp(-boom_t * 3) * 0.5
    out = np.concatenate([r * 0.35 + low, np.zeros(0)]); out = np.concatenate([out, boom]); return out * vol

# ------------------------------------------------------------------ müzik
def midi(n): return 440.0 * 2 ** ((n - 69) / 12)
def piano(f, d, vel=0.7):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for h in range(1, 11):
        fh = f * h * (1 + 0.00035 * h * h);
        if fh > 9000: break
        y += (1.0 / h ** 1.08) * np.sin(2 * np.pi * fh * t + rng.uniform(0, 6.28)) * np.exp(-t * (1.1 + 0.5 * h) / (1 + f / 700))
    y *= np.minimum(1, t / 0.004); hammer = lp(noise(0.03), 1800) * np.exp(-np.arange(int(0.03 * SR)) / SR * 140); y[: len(hammer)] += hammer * 0.25 * (f / 200) ** -0.3
    return y / np.max(np.abs(y)) * vel * 0.5
def pad(freqs, d, vol=0.3, bright=900, att=1.6, rel=2.2):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for f in freqs:
        for det in (-7, -2, 3, 8):
            ff = f * 2 ** (det / 1200); y += signal.sawtooth(2 * np.pi * ff * t + rng.uniform(0, 6)) * 0.25
    y = lp(y, bright, 2) * vol * np.minimum(1, t / att) * np.minimum(1, (d - t) / rel) * (1 + 0.1 * np.sin(2 * np.pi * 0.23 * t)); return y
def drone(d, root=38.9, vol=0.5):
    n = int(d * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for m, a in [(1, 1), (1.5, 0.45), (2, 0.4), (3, 0.15)]:
        for det in (-5, 4): y += a * signal.sawtooth(2 * np.pi * root * m * 2 ** (det / 1200) * t) * 0.3
    cut = 160 + 120 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t)); out = np.zeros(n); blk = 2048
    for i in range(0, n, blk): c = float(cut[min(i, n - 1)]); out[i:i + blk] = signal.sosfilt(signal.butter(2, c, "lowpass", fs=SR, output="sos"), y[i:i + blk])  # (blok sınırları: hafif çatırtı olmaması için ayrıca yumuşatılır)
    out = lp(out, 240, 1); out += 0.35 * np.sin(2 * np.pi * root * t) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * t)); return out * vol
def heart(t0, t1, bus, gain, bpm=70, g_end=1.0):
    t = t0; k = 0; per = 60.0 / bpm
    while t < t1:
        u = (t - t0) / max(1e-6, (t1 - t0)); tk = tt(0.35); y = np.sin(2 * np.pi * (52 - 20 * tk) * tk) * np.exp(-tk * 16); y2 = np.sin(2 * np.pi * (46 - 14 * tk) * tk) * np.exp(-tk * 18)
        bus.add(y * (0.5 + 0.5 * u) * g_end, t, gain); bus.add(y2 * 0.6 * (0.5 + 0.5 * u) * g_end, t + 0.22, gain); t += per * (1 - 0.12 * u)
def high_ping(f, bus, t, gain):
    tk = tt(2.6); y = np.sin(2 * np.pi * f * tk) * np.exp(-tk * 2.2) + 0.4 * np.sin(2 * np.pi * f * 2.0 * tk) * np.exp(-tk * 3.5); bus.add(y * 0.3, t, gain, rng.uniform(-0.5, 0.5))


# ------------------------------------------------------------------ komik profil efektleri
def sfx_stamp():
    t = tt(0.5); thunk = np.sin(2 * np.pi * (120 - 160 * t) * t) * np.exp(-t * 22) * 0.9 + lp(noise(0.5), 500) * np.exp(-t * 45) * 0.7
    slap = bp(noise(0.5), 700, 2600) * np.exp(-t * 90) * 0.6; squeak = np.sin(2 * np.pi * (1500 + 700 * t) * t) * np.exp(-t * 60) * 0.12; tick = hp(noise(0.5), 4500) * np.exp(-t * 220) * 0.25
    y = thunk + slap + squeak + tick; return y / np.max(np.abs(y)) * 0.85
def sfx_key(): t = tt(0.07); return (hp(noise(0.07), 2500) * np.exp(-t * 110) * 0.5 + np.sin(2 * np.pi * 170 * t) * np.exp(-t * 80) * 0.35) * 0.7
def sfx_click(): t = tt(0.3); y = np.zeros(len(t)); k = tt(0.012); c = hp(noise(0.012), 2000) * np.exp(-k * 400); y[:len(c)] += c; y[int(0.07 * SR):int(0.07 * SR) + len(c)] += c * 0.8; return y * 0.9
def sfx_whoosh(d=0.5, vol=1.0):
    t = tt(d); fc = 350 + 4200 * (t / d) ** 2; n = noise(d); y = np.zeros(len(t)); blk = 512
    for i in range(0, len(n), blk): c = float(np.clip(fc[min(i, len(fc) - 1)], 200, 9000)); y[i:i + blk] = signal.sosfilt(signal.butter(2, [c * 0.6, c * 1.4], 'bandpass', fs=SR, output='sos'), n[i:i + blk])
    return y * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5 * 0.7 * vol
def sfx_screenon(): t = tt(0.8); f = 180 + 720 * (t / 0.8) ** 2; return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) * 0.25 + hp(noise(0.8), 3000) * np.exp(-t * 14) * 0.12) * np.minimum(1, t / 0.02)
def sfx_thud(f0=110, d=0.35, vol=1.0): t = tt(d); return (np.sin(2 * np.pi * (f0 - 50 * t) * t) * np.exp(-t * 18) + lp(noise(d), 600) * np.exp(-t * 30) * 0.6) * 0.8 * vol
def sfx_swish(): t = tt(0.35); return bp(noise(0.35), 1500, 5000) * np.sin(np.pi * np.clip(t / 0.35, 0, 1)) ** 2 * 0.3
def sfx_yawn(): d = 1.9; t = tt(d); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.4; f = 330 - 60 * (t / d); y = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12 + np.sin(2 * np.pi * np.cumsum(f * 2.0) / SR) * 0.05) * env + bp(noise(d), 500, 1800) * env * 0.12; return y
def sfx_sparkle(d=1.3):
    out = np.zeros(int(d * SR)); r = np.random.default_rng(5)
    for i in range(26):
        s0 = r.uniform(0, d * 0.7); f = r.uniform(2200, 7500); k = tt(0.35); y = np.sin(2 * np.pi * f * k) * np.exp(-k * 14) * 0.14; j = int(s0 * SR); out[j:j + len(y)] += y[:len(out) - j]
    return out
def sfx_ding(): t = tt(1.6); return (np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 3.2) + 0.5 * np.sin(2 * np.pi * 1975 * t) * np.exp(-t * 4.5) + 0.2 * np.sin(2 * np.pi * 3950 * t) * np.exp(-t * 8)) * 0.3
def sfx_applause(d=3.8):
    n = int(d * SR); out = np.zeros(n); r = np.random.default_rng(11); t = np.arange(n) / SR; env = np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 1.0)
    for _ in range(int(d * 110)):
        s0 = int(r.uniform(0, n - 2000)); k = np.arange(1800) / SR; c = bp(noise(0.04), r.uniform(900, 2500), r.uniform(3500, 6500)) if False else hp(noise(0.04), r.uniform(900, 2500)); c = c[:1800] * np.exp(-k[:len(c)] * 120); out[s0:s0 + len(c)] += c * r.uniform(0.2, 1.0)
    return out * env * 0.18 + lp(noise(d), 4500) * env * 0.05
def sfx_meow():
    d = 0.95; n = int(d * SR); t = np.arange(n) / SR; u = t / d
    f0 = np.where(u < 0.3, 480 + 520 * (u / 0.3) ** 0.8, 1000 - 560 * ((u - 0.3) / 0.7) ** 1.1) * (1 + 0.015 * np.sin(2 * np.pi * 6 * t))
    ph = 2 * np.pi * np.cumsum(f0) / SR; src = signal.sawtooth(ph) * 0.6 + np.sin(ph) * 0.4
    env = np.minimum(1, t / 0.04) * np.where(u < 0.3, 0.7 + 0.3 * u / 0.3, 1 - 0.9 * ((u - 0.3) / 0.7) ** 1.6)
    y = sos_f(src, 'bandpass', [700, 1100], 1) * 1.0 + sos_f(src, 'bandpass', [1700, 2600], 1) * 0.7 + sos_f(src, 'bandpass', [3000, 4200], 1) * 0.25
    y += bp(noise(d), 2500, 6000) * 0.05 * env; return y / np.max(np.abs(y)) * env * 0.7
def sfx_fan(d):
    t = tt(d); return (lp(pink(d), 500, 2) * 0.10 + np.sin(2 * np.pi * 118 * t) * 0.006 + hp(noise(d), 3500) * 0.004)

# ------------------------------------------------------------------ komik müzik
def pluck(f, d=0.5, vol=0.5, bright=1.0):
    t = tt(d); y = (np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 10) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 18)) * np.exp(-t * (6 + f / 250)) * np.minimum(1, t / 0.003); return y * vol
def marimba(f, d=0.6, vol=0.5): t = tt(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.4 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 30)) * np.minimum(1, t / 0.002) * vol
def bass(f, d=0.45, vol=0.6): t = tt(d); return (signal.sawtooth(2 * np.pi * f * t, 0.5) * 0.7 + np.sin(2 * np.pi * f * t) * 0.5) * np.exp(-t * 6) * np.minimum(1, t / 0.004) * vol
def hat(vol=0.3): t = tt(0.06); return hp(noise(0.06), 6000) * np.exp(-t * 70) * vol
def woodblock(vol=0.4): t = tt(0.12); return (np.sin(2 * np.pi * 900 * t) + 0.5 * np.sin(2 * np.pi * 1450 * t)) * np.exp(-t * 55) * vol
CH = {'C': ([48, 55, 60], [60, 64, 67, 72]), 'Am': ([45, 52, 57], [57, 60, 64, 69]), 'F': ([41, 48, 53], [53, 57, 60, 65]), 'G': ([43, 50, 55], [55, 59, 62, 67])}
def groove(mv, t0, t1, bpm, prog, vol=1.0, hats=True, wood=False, arp_dense=False):
    beat = 60.0 / bpm; bar = 4 * beat; t = t0; i = 0
    while t < t1 - 0.01:
        name = prog[i % len(prog)]; bs, ar = CH[name]
        for b in range(4):
            tb = t + b * beat
            if tb >= t1: break
            if b in (0, 2): mv.add(bass(midi(bs[0]), 0.4, 0.55 * vol), tb, 0.9, -0.1)
            if b == 3: mv.add(bass(midi(bs[1]), 0.3, 0.4 * vol), tb + beat * 0.5, 0.9, -0.1)
            for k in range(2):  # sekizlik marimba arpejleri
                idx = (b * 2 + k + (1 if arp_dense else 0)) % len(ar); nn = ar[idx] + (12 if (b + k) % 4 == 3 else 0)
                mv.add(marimba(midi(nn), 0.5, 0.33 * vol), tb + k * beat / 2, 0.8, 0.25 * (1 if (b + k) % 2 else -1))
            if hats: mv.add(hat(0.28 * vol), tb + beat * 0.5, 0.8, 0.3)
            if wood and b in (1, 3): mv.add(woodblock(0.35 * vol), tb, 0.8, -0.3)
        t += bar; i += 1
def music_komik(mv, ev, B, dur):
    # 1) açılış: loş sihirli pad + ara sıra çınlama
    mv.add(fade(pad([midi(60), midi(64), midi(67), midi(71)], 12.0, 0.26, 900, 2.5, 2.0), 0, 0), 1.6, 0.9)
    for tp, f in [(4.0, 1318.5), (6.2, 1568.0), (8.4, 1174.7), (10.2, 1760.0)]: high_ping(f, mv, tp, 0.2)
    t = tt(0.9); mv.add(np.sin(2 * np.pi * (200 + 800 * (t / 0.9) ** 2) * t) * (t / 0.9) * 0.18, 10.7, 0.8)   # başlığa yükselme
    # 2) montaj: eğlenceli grup (taslak 1-2)
    mv.add(pluck(midi(84), 1.0, 0.5), 11.6, 0.8); mv.add(pluck(midi(72), 1.2, 0.5), 11.6, 0.8)
    groove(mv, 12.0, 38.0, 118, ['C', 'Am', 'F', 'G'], 1.0, True, True)
    # 3) taslak 3: esneme — seyrek ve tembel
    groove(mv, 38.0, 46.8, 92, ['Am', 'F'], 0.6, False, False)
    t = tt(1.3); mv.add(np.sin(2 * np.pi * np.cumsum(520 - 260 * (t / 1.3)) / SR) * np.exp(-t * 1.5) * 0.25, 41.3, 0.8)   # 'wah' kayan nota
    groove(mv, 46.8, 51.0, 118, ['F', 'G'], 0.9, True, False)
    # 4) taslak 4: kovalamaca — hızlı
    groove(mv, 51.0, 65.0, 142, ['Am', 'G', 'F', 'G'], 1.1, True, True, True)
    # 5) doruk: sakin, sıcak, yavaş
    mv.add(fade(pad([midi(48), midi(55), midi(64), midi(67), midi(71)], 14.0, 0.34, 1100, 1.5, 2.0), 0, 0), 65.0, 0.9)
    groove(mv, 65.2, 73.0, 76, ['C', 'Am', 'F', 'G'], 0.45, False, False)
    # 73-74.4 sessiz asılı an, sonra son hamle
    # 6) doruk anı: 79.4'te büyük akor + yıldız yağmuru
    for nn, dd in [(48, 4.5), (60, 4.0), (64, 4.0), (67, 4.0), (71, 3.6), (76, 3.0)]: mv.add(piano(midi(nn), dd, 0.7), 79.4, 0.9)
    mv.add(fade(pad([midi(48), midi(55), midi(60), midi(64), midi(67), midi(74)], 6.0, 0.5, 1800, 0.3, 2.0), 0, 0), 79.4, 0.9)
    groove(mv, 82.0, 88.4, 118, ['C', 'F', 'G', 'C'], 1.0, True, True)
    # final akoru ve sönüş
    for nn, dd in [(48, 3.0), (60, 3.0), (64, 2.8), (67, 2.8), (72, 2.4)]: mv.add(pluck(midi(nn), dd, 0.6, 1.2), 88.5, 0.9)

# ------------------------------------------------------------------ ana akış
def ambience(dur, ev):
    n = int(dur * SR); t = np.arange(n) / SR
    room = lp(pink(dur), 320, 2) * 0.10 + hp(lp(noise(dur), 5200), 1800) * 0.012 + np.sin(2 * np.pi * 100 * t) * 0.006 + np.sin(2 * np.pi * 50 * t) * 0.006
    for _ in range(int(dur / 5)):  # uzaktan insan sesleri (formant gürültüsü)
        s = int(rng.uniform(0, n - 3 * SR)); d = rng.uniform(0.6, 1.6); k = int(d * SR); m = bp(noise(d), 250, 900) + 0.6 * bp(noise(d), 1200, 2400); m *= np.sin(np.pi * np.arange(k) / k) ** 2 * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(2.5, 4.5) * np.arange(k) / SR)); room[s:s + k] += m * 0.0045
    out = np.zeros(n); wind = lp(pink(dur), 700, 2) * (0.6 + 0.4 * lp(noise(dur), 0.4, 1) / 3) * 0.17 + hp(lp(noise(dur), 3500), 1200) * 0.012 * (0.5 + 0.5 * lp(noise(dur), 0.6, 1))
    ow = np.zeros(n)
    for e in ev:
        if e["name"] == "outside":
            a = int(max(0, e["t"] - 0.4) * SR); b = int(min(dur, e.get("t1", e["t"] + 5) + 0.4) * SR); w = np.zeros(n); w[a:b] = 1.0; w = lp(w, 3, 1); ow = np.maximum(ow, w)
    ow = np.clip(ow, 0, 1); return np.stack([room * (1 - 0.7 * ow) + wind * ow, room * (1 - 0.7 * ow) + np.roll(wind, 4800) * ow], 1)

def build(sdir):
    script = json.load(open(os.path.join(sdir, "script.json"), encoding="utf-8")); sid = script["id"]
    out = os.path.join(ROOT, "output", sid); timing = json.load(open(os.path.join(out, "timing.json"), encoding="utf-8")); ev = json.load(open(os.path.join(out, "events.json"), encoding="utf-8"))
    dur = ev["duration"] + 0.5; B = timing["beats"]; Ln = timing["lines"]
    voices, sfx, music = Bus(dur), Bus(dur), Bus(dur)
    # --- diyalog / anlatıcı
    ir_room = reverb_ir(0.9, 0.012, 4200)
    for lid, l in Ln.items():
        y, sr = sf.read(os.path.join(out, "audio", "satirlar", lid + ".wav")); y = y if y.ndim == 1 else y.mean(1)
        assert sr == SR, sr; wet = 0.10 if l["who"] != "anlatici" else 0.05; vv = conv(y, ir_room, wet); voices.add(vv, l["start"], 1.0)
    # --- efektler
    for e in ev["sfx"]:
        n = e["name"]; t = e["t"]; v = e.get("vol", 1.0)
        if n == "pour": sfx.add(sfx_pour(e["t1"] - t), t, 0.9 * v)
        elif n == "clink": sfx.add(sfx_clink(2400 + 500 * rng.random()), t, 0.8 * v)
        elif n == "glass": sfx.add(sfx_clink(2100), t, 0.5 * v)
        elif n == "steps": sfx_steps(t, e["t1"], e["rate"], sfx, 0.75 * v, 1.0)
        elif n == "tick": sfx_tick(t, e["t1"], sfx, 0.9 * v)
        elif n == "bell": sfx.add(conv(sfx_bell(1.0), reverb_ir(1.8, 0.02, 4800), 0.35), t, 0.7 * v)
        elif n == "door": sfx.add(sfx_door(1.0), t, 0.6 * v)
        elif n == "chair": sfx.add(sfx_chair(), t, 0.9 * v)
        elif n == "bench": sfx.add(sfx_bench(), t, 0.9 * v)
        elif n == "sip": sfx.add(sfx_sip(), t, 0.9 * v)
        elif n == "swell": sfx.add(sfx_swell(1.4, 1.0), t, 0.9 * v)
        elif n == "stamp": sfx.add(sfx_stamp(), t, 0.95 * v)
        elif n == "key": sfx.add(sfx_key() * (0.7 + 0.5 * rng.random()), t, 0.5 * v, rng.uniform(-0.3, 0.3))
        elif n == "click": sfx.add(sfx_click(), t, 0.8 * v)
        elif n == "whoosh": sfx.add(sfx_whoosh(0.5, 1.0), t - 0.2, 0.6 * v)
        elif n == "screenon": sfx.add(sfx_screenon(), t, 0.7 * v)
        elif n == "jump": sfx.add(sfx_whoosh(0.3, 0.6), t, 0.4 * v)
        elif n == "land": sfx.add(sfx_thud(110, 0.35), t, 0.7 * v)
        elif n == "swish": sfx.add(sfx_swish(), t, 0.8 * v)
        elif n == "yawn": sfx.add(sfx_yawn(), t - 0.3, 0.9 * v)
        elif n == "pawtap": sfx.add(sfx_thud(180, 0.15), t, 0.5 * v)
        elif n == "catstep": sfx.add(sfx_thud(220, 0.1), t, 0.4 * v)
        elif n == "sparkle": sfx.add(sfx_sparkle(1.5), t, 0.8 * v)
        elif n == "ding": sfx.add(sfx_ding(), t, 0.6 * v)
        elif n == "applause": sfx.add(sfx_applause(e["t1"] - t + 0.4), t, 0.9)
        elif n == "meow": sfx.add(conv(sfx_meow(), reverb_ir(0.8, 0.01, 6000), 0.18), t, 1.0 * v)
        elif n == "fan": sfx.add(fade(sfx_fan(e["t1"] - t), 0.5, 1.0), t, 0.9)
        elif n == "cctv":
            d = e["t1"] - t; tn = tt(d); hum = (np.sin(2 * np.pi * 50 * tn) * 0.5 + np.sin(2 * np.pi * 150 * tn) * 0.2 + hp(noise(d), 4000) * 0.05); sfx.add(fade(hum, 0.1, 0.2), t, 0.12)
            bt = tt(0.12); sfx.add(np.sin(2 * np.pi * 1180 * bt) * np.minimum(1, bt / 0.004) * np.exp(-bt * 6) * 0.5, t, 0.5); sfx.add(hp(noise(0.2), 1500) * np.exp(-tt(0.2) * 20) * 0.3, t, 0.4)
    # --- açılış hook vuruşu + CTA 'pop'
    if script.get("intro_hook"):
        h0 = script["intro_hook"].get("t0", 0.1); bt = tt(1.4); sfx.add(np.sin(2 * np.pi * (48 + 40 * np.exp(-bt * 9)) * bt) * np.exp(-bt * 3.2) * 0.9 + hp(noise(1.4), 1500) * np.exp(-bt * 14) * 0.25, h0, 1.0)
        pt = tt(0.25); c0 = script.get("intro_cta", {}).get("t0", 3.0); sfx.add(np.sin(2 * np.pi * (700 + 900 * pt) * pt) * np.exp(-pt * 18) * 0.5, c0, 0.8)
    # --- müzik (özgün)
    b = lambda k: B[k]
    verb = reverb_ir(3.2, 0.03, 4500); mv = Bus(dur)
    if script.get('music_profile') == 'komik':
        music_komik(mv, ev, B, dur)
    else:
        # 1) gizemli düşük atmosfer: 0 -> b05
        d1 = b("b05")["start"] + 1.0; mv.add(fade(drone(d1, 36.7, 0.9), 1.2, 2.0), 0.0, 0.55)
        # merak: seyrek yüksek çınlamalar
        for tp, f in [(b("b02")["start"] + 1.8, 1174.7), (b("b02")["start"] + 4.4, 1396.9), (b("b03")["start"] + 2.0, 1046.5), (b("b03")["start"] + 7.9, 1568.0), (b("b04")["start"] + 6.0, 1174.7)]: high_ping(f, mv, tp, 0.18)
        heart(b("b03")["start"] + 1.0, b("b04")["start"] + 9.5, mv, 0.55, 66, 0.9)
        # 2) hüzünlü piyano: b05 -> b06 başı (Am - F - C - G, çok seyrek)
        t0 = b("b05")["start"] - 0.2; prog = [(57, [57, 64, 69, 72]), (53, [53, 60, 65, 69]), (48, [48, 55, 64, 67]), (55, [55, 62, 67, 71])]; t = t0
        for i, (bass, ch) in enumerate(prog):
            mv.add(piano(midi(bass - 12), 4.0, 0.62), t, 0.9, -0.2)
            for j, nn in enumerate(ch): mv.add(piano(midi(nn), 3.0, 0.45 + 0.1 * (j == 3)), t + 0.55 + j * 0.7, 0.8, 0.1 * (j - 1.5))
            mv.add(fade(pad([midi(n_) for n_ in ch[:3]], 4.2, 0.28, 850, 1.4, 1.8), 0, 0), t, 0.45); t += 3.4
            if t > b("b06")["start"] - 0.2: break
        # 3) gerilim: b06 -> sessizlik (b06 sonunda keskin kesilir)
        tb = b("b06")["start"]; te = b("b06")["end"] + 0.1; mv.add(fade(drone(te - tb + 0.5, 36.7, 0.9), 0.5, 0.0), tb - 0.3, 0.6)
        n_ = int((te - tb) * SR); tn = np.arange(n_) / SR; ris = hp(noise(te - tb), 1500) * (tn / (te - tb)) ** 2.2 * 0.3 + 0.0
        sc = np.zeros(n_)
        for f in (880.0, 932.3, 1318.5): sc += signal.sawtooth(2 * np.pi * f * (1 + 0.004 * np.sin(2 * np.pi * 5.5 * tn)) * tn) * 0.07
        sc = lp(sc, 2600, 2) * (tn / (te - tb)) ** 1.6; mv.add(ris + sc, tb, 0.55); heart(tb, te, mv, 0.5, 78, 1.0)
        # --- SESSİZLİK: b06 sonu .. b07a başlangıcı + 3 sn (yalnızca CCTV uğultusu)
        # 4) twist sonrası: düşük nabız + yükselme (Selim koşarken)
        t_hit = b("b07")["start"] + 3.1; mv.add(fade(drone(b("b08")["start"] - t_hit + 1.0, 41.2, 0.8), 1.2, 1.0), t_hit, 0.45)
        # 5) duygusal tema: musicStart -> son
        ms = [e for e in ev["sfx"] if e["name"] == "musicStart"][0]["t"]; tend = dur - 0.2
        prog2 = [(45, [57, 60, 64, 69]), (41, [53, 57, 60, 65]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]; t = ms - 0.1; k = 0
        while t < b("b10")["start"] - 0.1:
            bass, ch = prog2[k % 4]; v_ = 0.55 + 0.04 * min(8, k)
            mv.add(piano(midi(bass), 4.4, v_), t, 0.95, -0.15)
            for j, nn in enumerate(ch + [ch[2] + 12, ch[1] + 12]): mv.add(piano(midi(nn), 2.6, 0.38 + 0.05 * (j % 2)), t + 0.4 + j * 0.42, 0.8, 0.12 * (j % 3 - 1))
            mv.add(pad([midi(n_ - 12) for n_ in ch[:3]] + [midi(ch[0] + 12)], 4.4, 0.34, 1100, 1.2, 1.5), t, 0.5 + 0.03 * min(8, k)); t += 3.45; k += 1
        # final akoru: Am(add9) -> C: kıssa cümlesine denk gelir
        t = b("b10")["start"] - 0.1
        for nn, dd in [(45, 6.0), (57, 5.5), (64, 5.0), (69, 5.0), (72, 4.6)]: mv.add(piano(midi(nn), dd, 0.62), t + (0.0 if nn < 60 else 0.12 * (nn - 56) / 6), 0.9)
        mv.add(pad([midi(57), midi(60), midi(64), midi(67)], dur - t, 0.4, 1400, 1.0, 3.0), t, 0.6)
        mv.add(piano(midi(76), 4.0, 0.45), t + 2.1, 0.7, 0.2); mv.add(piano(midi(79), 4.5, 0.4), t + 3.0, 0.7, -0.2)

    musicb = conv(mv.b, verb, 0.30)[: mv.n]; music.b += musicb
    # --- ambiyans
    amb = ambience(dur, ev["sfx"]); ambb = Bus(dur); ambb.b += amb[: ambb.n]
    # --- ducking: diyalog zarfına göre müziği ve efektleri kıs
    vm = np.abs(voices.b).mean(1); w = int(0.05 * SR); env = np.sqrt(np.convolve(vm ** 2, np.ones(w) / w, mode="same")); gate = (env > 0.004).astype(float)
    a_, r_ = int(0.10 * SR), int(0.60 * SR); sm = np.zeros_like(gate); cur = 0.0
    # tek geçişli yumuşatma (saldırı/bırakma)
    ka, kr = 1 - np.exp(-1 / a_), 1 - np.exp(-1 / r_)
    for i in range(len(gate)): cur += (gate[i] - cur) * (ka if gate[i] > cur else kr); sm[i] = cur
    duck = 1 - 0.58 * sm; music.b *= duck[:, None]; sfx.b *= (1 - 0.22 * sm)[:, None]; ambb.b *= (1 - 0.25 * sm)[:, None]
    # sessizlik penceresi: müziği sert kes
    if "b06" in B and script.get('music_profile') != 'komik':
      cut0 = b("b06")["end"] + 0.2; cut1 = b("b07")["start"] + 3.0; c0, c1 = int(cut0 * SR), int(cut1 * SR); gain = np.ones(len(music.b)); gain[c0:c1] = 0.0; fade_n = int(0.12 * SR); gain[c0 - fade_n:c0] = np.linspace(1, 0, fade_n); music.b *= gain[:, None]
    # --- seviyeler
    tracks = {"diyalog": voices.b * db(-1.0), "muzik": music.b * db(-9.0), "efekt": sfx.b * db(-3.0), "ambiyans": ambb.b * db(-3.0)}
    mix = sum(tracks.values())
    soft = lambda x: np.where(np.abs(x) < 0.35, x, np.sign(x) * (0.35 + 0.65 * np.tanh((np.abs(x) - 0.35) / 0.65)))   # yumuşak sınırlayıcı
    mix = soft(mix); tracks = {k: soft(v) for k, v in tracks.items()}
    # loudness (-16 LUFS) + yumuşak sınırlayıcı
    import pyloudnorm as pyln
    meter = pyln.Meter(SR); l0 = meter.integrated_loudness(mix); g = db(-16.0 - l0); mix = mix * g
    for k in tracks: tracks[k] = tracks[k] * g
    pk = np.max(np.abs(mix)); 
    if pk > 0.89: sc_ = 0.89 / pk; mix *= sc_; [tracks.__setitem__(k, v * sc_) for k, v in tracks.items()]
    os.makedirs(os.path.join(out, "audio", "stems"), exist_ok=True)
    for k, v in tracks.items(): sf.write(os.path.join(out, "audio", "stems", k + ".wav"), v.astype(np.float32), SR, subtype="PCM_16")
    sf.write(os.path.join(out, "audio", "mix.wav"), mix.astype(np.float32), SR, subtype="PCM_16")
    l1 = meter.integrated_loudness(mix); print(f"karışım: {len(mix)/SR:.2f} sn, entegre ses seviyesi {l1:.1f} LUFS, tepe {np.max(np.abs(mix)):.2f}")
if __name__ == "__main__": build(os.path.join(ROOT, sys.argv[1]) if not os.path.isabs(sys.argv[1]) else sys.argv[1])
