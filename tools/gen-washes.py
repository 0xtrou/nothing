#!/usr/bin/env python3
"""Generate the per-chapter watermark washes: the chapter's scene (prompt from tools/plates.json),
painted as a faint monochrome ink-wash study that sits behind the text like the grain of rice paper.

Calls $SOLO_ENGINEER_API_URL/images/generations (model codex/gpt-image-2) with $SOLO_ENGINEER_API_KEY,
keeps the master in tools/.plate-masters/wash-<id>.png, and writes
deploy/public/book/barefoot/washes/<id>-{900,1600}.webp: greyscale, paper levelled to pure white,
edges feathered to white, so the reader can blend it with multiply (light) or invert + screen (dark).

  python3 tools/gen-washes.py                 # only missing washes
  python3 tools/gen-washes.py ch-3 ch-7       # these, regenerate
  python3 tools/gen-washes.py --reprocess     # rebuild the webp files from the masters, no API calls
"""
import base64, io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageChops, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'deploy/public/book/barefoot/washes'
MASTERS = Path(os.environ.get('PLATE_MASTERS', ROOT / 'tools/.plate-masters'))
MODEL = os.environ.get('PLATE_MODEL', 'codex/gpt-image-2')

STYLE = ("Paint it as a quiet watermark for the page of a book: a Vietnamese ink-wash (thuy mac, sumi-e) study in black and "
         "grey ink only, no colour at all, on plain white rice paper. Very few, light, watery brushstrokes; most of the sheet is "
         "untouched blank paper and soft mist. Keep the middle of the sheet pale and open, place the forms toward the lower part "
         "and the sides, and let every edge dissolve into white paper. Low contrast, no large solid black areas, no hard outlines. "
         "Calm, vast, airy, like a faded scroll seen through mist. Wide landscape format. No text, no letters, no calligraphy, "
         "no signature, no red seal, no border, no frame.")

def ids():
    return [k for k in json.loads((ROOT / 'tools/plates.json').read_text())['plates'] if k.startswith('ch-')]

def generate(pid, prompt):
    api = os.environ['SOLO_ENGINEER_API_URL'].rstrip('/') + '/images/generations'
    body = json.dumps({'model': MODEL, 'prompt': prompt, 'size': '1536x1024', 'n': 1}).encode()
    for attempt in range(3):
        try:
            req = urllib.request.Request(api, body, {'Authorization': 'Bearer ' + os.environ['SOLO_ENGINEER_API_KEY'],
                                                     'Content-Type': 'application/json', 'User-Agent': 'nothing-washes/1.0'})
            with urllib.request.urlopen(req, timeout=300) as r:
                return base64.b64decode(json.load(r)['data'][0]['b64_json'])
        except Exception as e:
            print(f'{pid}: attempt {attempt + 1} failed: {e}', flush=True)
    raise RuntimeError(pid + ': generation failed')

def process(pid):
    g = ImageOps.grayscale(Image.open(MASTERS / f'wash-{pid}.png'))
    # Level: the paper (bright percentile) becomes pure white, the darkest ink stays as painted.
    hist = g.histogram(); total = sum(hist); acc = 0; paper = 255
    for v in range(255, -1, -1):
        acc += hist[v]
        if acc >= total * 0.35: paper = v; break
    lo = min(v for v in range(256) if hist[v])
    g = g.point(lambda v: 255 if v >= paper else round(lo + (v - lo) * (255 - lo) / max(1, paper - lo)))
    # Feather the edges to white so the wash never shows a rectangle.
    w, h = g.size
    m = Image.new('L', (w, h), 0)
    inner = Image.new('L', (w - 2 * (w // 9), h - 2 * (h // 7)), 255)
    m.paste(inner, (w // 9, h // 7))
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) // 8))
    g = ImageChops.composite(g, Image.new('L', (w, h), 255), m)
    OUT.mkdir(parents=True, exist_ok=True)
    for width in (900, 1600):
        g.resize((width, round(width * h / w)), Image.LANCZOS).save(OUT / f'{pid}-{width}.webp', 'WEBP', quality=72, method=6)

def main():
    plates = json.loads((ROOT / 'tools/plates.json').read_text())['plates']
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--reprocess' in sys.argv:
        for pid in args or ids(): process(pid); print('processed', pid)
        return
    todo = [pid for pid in (args or ids()) if args or not (OUT / f'{pid}-1600.webp').exists()]
    def job(pid):
        try:
            MASTERS.mkdir(parents=True, exist_ok=True)
            (MASTERS / f'wash-{pid}.png').write_bytes(generate(pid, 'Scene: ' + plates[pid]['prompt'] + '\n\n' + STYLE))
            process(pid); print('ok', pid, flush=True)
        except Exception as e:
            print('FAILED', pid, e, flush=True)
    with ThreadPoolExecutor(int(os.environ.get('PLATE_JOBS', '4'))) as ex:
        list(ex.map(job, todo))

if __name__ == '__main__':
    main()
