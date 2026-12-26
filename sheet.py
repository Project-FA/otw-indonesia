#!/usr/bin/env python3
"""Contact sheet of stills with auto-balanced grid & frame labels.
Usage: python3 sheet.py <stills_dir> <out.jpg> [cols]
"""
import glob
import math
import os
import sys
from PIL import Image, ImageDraw

if len(sys.argv) < 3:
    raise SystemExit("Usage: python3 sheet.py <stills_dir> <out.jpg> [cols]")

d, out = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(os.path.join(d, "f*.jpg")))
if not fs:
    raise SystemExit(f"No f*.jpg frames found in {d}")

n = len(fs)
if len(sys.argv) > 3:
    cols = max(1, int(sys.argv[3]))
elif n <= 6:
    cols = n
elif n <= 12:
    cols = math.ceil(n / 2)
else:
    cols = min(7, math.ceil(math.sqrt(n * 1.4)))
rows = math.ceil(n / cols)

tw, th = 270, 480
sh = Image.new("RGB", (tw * cols, th * rows), (18, 18, 22))
draw = ImageDraw.Draw(sh)

for i, fp in enumerate(fs):
    im = Image.open(fp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    x = (i % cols) * tw
    y = (i // cols) * th
    sh.paste(im, (x, y))
    label = os.path.splitext(os.path.basename(fp))[0]
    draw.rectangle([x + 6, y + 6, x + 76, y + 26], fill=(0, 0, 0))
    draw.text((x + 12, y + 10), label, fill=(255, 255, 255))

os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
sh.save(out, quality=90)
print(f"{out} {n} ({cols}x{rows})")
