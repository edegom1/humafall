#!/usr/bin/env python3
"""Klasördeki PNG'leri tek bir kontak şeridine dizer.  python tools/sheet.py <dir> <out.png> [cols] [thumb_w]"""
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; tw = int(sys.argv[4]) if len(sys.argv) > 4 else 270
fs = sorted(glob.glob(os.path.join(d, "f_*.png"))); ims = [Image.open(f) for f in fs]
th = int(tw * ims[0].height / ims[0].width); rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "black")
for i, (f, im) in enumerate(zip(fs, ims)):
    t = im.resize((tw, th)); dr = ImageDraw.Draw(t); dr.rectangle([0, 0, 70, 18], fill=(0, 0, 0)); dr.text((4, 3), os.path.basename(f)[2:-4], fill=(255, 255, 0))
    sheet.paste(t, ((i % cols) * tw, (i // cols) * th))
sheet.save(out); print(out, sheet.size)
