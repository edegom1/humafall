#!/usr/bin/env python3
"""render_video.mjs çıktısını (frames/, fx.s16, log.json) sesle birleştirip MP4 üretir.
Kullanım: python3 tools/mux_video.py <render_dizini> <audio_dizini(mp3'ler)> <hedef.mp4>"""
import json, subprocess, sys, os
out, adir, dst = sys.argv[1:4]
d = json.load(open(f'{out}/log.json')); voices = [e for e in d['log'] if e['k'] == 'voice']
cmd = ['ffmpeg', '-y', '-v', 'error', '-framerate', str(d['fps']), '-i', f'{out}/frames/%05d.jpg', '-f', 's16le', '-ar', '44100', '-ac', '1', '-i', f'{out}/fx.s16']
for e in voices: cmd += ['-i', f"{adir}/{e['id']}.mp3"]
f = ['[1:a]volume=1.6[fx]']; labels = ['[fx]']
for i, e in enumerate(voices):
    ms = int(e['t'] * 1000); f.append(f'[{i+2}:a]aresample=44100,adelay={ms}|{ms},volume=1.4[v{i}]'); labels.append(f'[v{i}]')
f.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5[a]')
cmd += ['-filter_complex', ';'.join(f), '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '30', '-maxrate', '1300k', '-bufsize', '2600k', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-movflags', '+faststart', '-shortest', dst]
subprocess.run(cmd, check=True); print('ok', dst, os.path.getsize(dst) // 1024, 'KB')
