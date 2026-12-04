#!/usr/bin/env python3
"""Dino dizisi: çocuk tınılı referans sesler. Varsayılan Chatterbox sesinden perde+formant kaydırmayla 3 referans üretir;
asıl repliklerde bu referanslar klonlanır (Chatterbox kendi doğal tonlamasıyla çocuk tınısında okur)."""
import soundfile as sf, numpy as np, subprocess, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H = f'{ROOT}/output/dino-ep1/audio/ham/'; R = f'{ROOT}/output/dino-kids/refs/'
os.makedirs(R, exist_ok=True)
SPECS = {'minis': (1.70, 'shifted', ['l01', 'ca', 'l12']), 'dubis': (1.42, 'shifted', ['l02', 'l05', 'l11']), 'gugis': (1.85, 'shifted', ['l03', 'cb', 'l10'])}
for k, (p, f, src) in SPECS.items():
    ys = []
    for s in src:
        y, sr = sf.read(H + s + '.wav'); ys += [y, np.zeros(int(0.2 * sr))]
    y = np.concatenate(ys)[:int(sr * 9)]; sf.write(R + k + '_base.wav', y, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', R + k + '_base.wav', '-af', f'rubberband=pitch={p}:formant={f}:pitchq=quality,highpass=f=90,loudnorm=I=-20', '-ar', '24000', '-ac', '1', R + k + '.wav'], check=True)
print('refs ok')
