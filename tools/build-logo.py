#!/usr/bin/env python3
"""Builds the reader's icons from the generated ink-wash logo (tools/.plate-masters/logo.png,
made by tools/gen-art.py): PNG app icons on rice-paper, SVG icons that embed them, and
mark.svg / splash.svg that use the ink as a mask over currentColor so they follow the theme."""
import base64, io, os
from pathlib import Path
from PIL import Image, ImageOps, ImageChops, ImageFilter
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools/.plate-masters/logo.png'
OUT = ROOT / 'deploy/public/book/barefoot/icons'
PAPER = (242, 235, 221)

im = Image.open(SRC).convert('RGB')
gray = ImageOps.grayscale(im)
# Ink = darker than the paper. Paper luminance from the corners.
w, h = gray.size
paper = sorted(gray.getpixel(p) for p in [(8, 8), (w-9, 8), (8, h-9), (w-9, h-9)])[1]
ink = gray.point(lambda v: max(0, min(255, int((paper - 38 - v) * 2.2))))
bbox = ink.point(lambda v: 255 if v > 120 else 0).getbbox()
cx, cy = (bbox[0]+bbox[2])/2, (bbox[1]+bbox[3])/2
side = max(bbox[2]-bbox[0], bbox[3]-bbox[1]) * 1.12
box = tuple(int(round(v)) for v in (cx-side/2, cy-side/2, cx+side/2, cy+side/2))
ink_sq = ink.crop(box)

def on_paper(size, scale=1.0):
    bg = Image.new('RGB', (size, size), PAPER)
    s = int(size * scale)
    a = ink_sq.resize((s, s), Image.LANCZOS)
    layer = Image.new('RGB', (s, s), (28, 26, 24))
    bg.paste(layer, ((size-s)//2, (size-s)//2), a)
    return bg

def b64png(img):
    buf = io.BytesIO(); img.save(buf, 'PNG', optimize=True); return base64.b64encode(buf.getvalue()).decode()

OUT.mkdir(parents=True, exist_ok=True)
on_paper(512, .92).save(OUT/'icon-512.png'); on_paper(192, .92).save(OUT/'icon-192.png')
on_paper(512, .70).save(OUT/'icon-maskable-512.png'); on_paper(192, .70).save(OUT/'icon-maskable-192.png')
on_paper(180, .78).save(OUT/'apple-touch-icon.png'); on_paper(32, 1.0).save(OUT/'favicon-32.png')

def img_svg(img, n):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n} {n}">'
            f'<image href="data:image/png;base64,{b64png(img)}" width="{n}" height="{n}"/></svg>\n')
(OUT/'icon.svg').write_text(img_svg(on_paper(256, .92), 256))
(OUT/'icon-maskable.svg').write_text(img_svg(on_paper(256, .70), 256))
(OUT/'favicon.svg').write_text(img_svg(on_paper(64, 1.0), 64))

# Ink as a luminance mask (white = ink) over currentColor.
m = ink_sq.resize((320, 320), Image.LANCZOS).point(lambda v: v // 16 * 17)
mask_png = b64png(m)
def mask_svg(cls='', mid='ink'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320"{cls}>'
            f'<defs><mask id="{mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="320">'
            f'<image href="data:image/png;base64,{mask_png}" width="320" height="320"/></mask></defs>'
            f'<rect width="320" height="320" fill="currentColor" mask="url(#{mid})"/></svg>\n')
(OUT/'mark.svg').write_text(mask_svg())
(OUT/'splash.svg').write_text(mask_svg(' class="s-logo"', 'ink-splash'))
print('icons written', box)
