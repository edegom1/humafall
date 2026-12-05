#!/usr/bin/env python3
"""kareler + fx.wav + replik mp3'leri → MP4. Kullanım: mux_pilot.py <kare_dizini> <ses_dizini> <hedef.mp4> [fps]"""
import json, subprocess, sys, os
fr, ad, dst = sys.argv[1:4]; fps = sys.argv[4] if len(sys.argv) > 4 else '24'
LINES = {'p01': 3.5, 'p02': 8.2, 'p03': 15.4, 'p04': 19.5, 'p05': 26.0, 'p06': 31.0}
cmd = ['ffmpeg', '-y', '-v', 'error', '-framerate', fps, '-i', f'{fr}/%05d.jpg', '-i', f'{ad}/fx.wav']
for k in LINES: cmd += ['-i', f'{ad}/{k}.mp3']
f = ['[1:a]volume=0.55[fx]']; lab = ['[fx]']
for i, (k, t) in enumerate(LINES.items()): ms = int(t * 1000); f.append(f'[{i+2}:a]aresample=44100,adelay={ms}|{ms},volume=1.5[v{i}]'); lab.append(f'[v{i}]')
f.append(''.join(lab) + f'amix=inputs={len(lab)}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5[a]')
cmd += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', '-shortest', dst]
subprocess.run(cmd, check=True); print('ok', dst, os.path.getsize(dst) // 1024, 'KB')
