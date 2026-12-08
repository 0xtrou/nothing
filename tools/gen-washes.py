#!/usr/bin/env python3
"""Generate the per-chapter watermark washes: the chapter's scene (prompt from tools/plates.json),
painted as a faint monochrome ink-wash study that sits behind the text like the grain of rice paper.

Calls $SOLO_ENGINEER_API_URL/images/generations (model codex/gpt-image-2) with $SOLO_ENGINEER_API_KEY,
keeps the master in tools/.plate-masters/wash-<id>.png, and writes
deploy/public/book/barefoot/washes/<id>-{900,1600}.webp (landscape) and <id>-p-{720,1080}.webp (portrait, from wash-<id>-p.png): greyscale, paper levelled to pure white,
edges feathered to white, so the reader can blend it with multiply (light) or invert + screen (dark).

  python3 tools/gen-washes.py                 # only missing washes
  python3 tools/gen-washes.py ch-3 ch-7       # these, regenerate
  python3 tools/gen-washes.py ch-3 --portrait  # only the portrait wash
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

STYLE = ("Paint it as a clearly visible watermark for the page of a book: a Vietnamese ink-wash (thuy mac, sumi-e) painting in black "
         "and grey ink only, no colour at all, on plain white rice paper. Confident, readable brushwork: mid-grey washes with some "
         "darker accents (a few deep ink strokes on the main forms, dark pines, rocks, rooflines, figures), so the scene is "
         "immediately recognisable. Still lots of soft mist and untouched paper around the forms, and the ink fades into mist "
         "toward the edges. No hard outlines, no solid black fills, no frame. Calm, vast, atmospheric, like an old scroll seen "
         "through morning mist. No text, no letters, no calligraphy, no signature, no red seal, no border."
         " Cultural accuracy: this is Vietnam. Any architecture is northern Vietnamese (low halls of brick and dark wood, heavy tiled roofs with gently upturned corners); never Chinese hexagonal pavilions, tall multi-tiered pagoda towers or Japanese torii gates. Any Buddhist monk is Vietnamese: shaven head, no beard, plain brown robe; never a Taoist sage or Chinese immortal.")
LAND = " Wide landscape format. Compose the forms across the lower two thirds and the sides, with a calmer, mistier middle."
PORT = (" Tall portrait format (2:3), for a phone screen. Compose it vertically: the main forms and ink accents sit at the bottom "
        "of the sheet and at the very top (peaks, branches, sky features), with a calm, open, misty band of paper in the middle "
        "where text will be laid over it. That middle band is pale: white paper and the lightest silver mist, never a dark or black wash.")

def ids():
    return [k for k in json.loads((ROOT / 'tools/plates.json').read_text())['plates'] if k.startswith('ch-')]

def generate(pid, prompt, size):
    api = os.environ['SOLO_ENGINEER_API_URL'].rstrip('/') + '/images/generations'
    body = json.dumps({'model': MODEL, 'prompt': prompt, 'size': size, 'n': 1}).encode()
    for attempt in range(3):
        try:
            req = urllib.request.Request(api, body, {'Authorization': 'Bearer ' + os.environ['SOLO_ENGINEER_API_KEY'],
                                                     'Content-Type': 'application/json', 'User-Agent': 'nothing-washes/1.0'})
            with urllib.request.urlopen(req, timeout=300) as r:
                return base64.b64decode(json.load(r)['data'][0]['b64_json'])
        except Exception as e:
            print(f'{pid}: attempt {attempt + 1} failed: {e}', flush=True)
    raise RuntimeError(pid + ': generation failed')

def process(pid, portrait=False):
    suffix = '-p' if portrait else ''
    g = ImageOps.grayscale(Image.open(MASTERS / f'wash-{pid}{suffix}.png'))
    # Level: the paper (bright percentile) becomes pure white, the darkest ink stays as painted.
    hist = g.histogram(); total = sum(hist); acc = 0; paper = 255
    for v in range(255, -1, -1):
        acc += hist[v]
        if acc >= total * 0.22: paper = v; break
    lo = min(v for v in range(256) if hist[v])
    g = g.point(lambda v: 255 if v >= paper else round(lo + (v - lo) * (255 - lo) / max(1, paper - lo)))
    # Feather the edges to white so the wash never shows a rectangle (lightly: the forms live near the edges).
    w, h = g.size
    mx, my = (w // 16, h // 24) if portrait else (w // 14, h // 12)
    m = Image.new('L', (w, h), 0)
    m.paste(Image.new('L', (w - 2 * mx, h - 2 * my), 255), (mx, my))
    m = m.filter(ImageFilter.GaussianBlur(min(w, h) // 14))
    g = ImageChops.composite(g, Image.new('L', (w, h), 255), m)
    OUT.mkdir(parents=True, exist_ok=True)
    for width in ((720, 1080) if portrait else (900, 1600)):
        g.resize((width, round(width * h / w)), Image.LANCZOS).save(OUT / f'{pid}{suffix}-{width}.webp', 'WEBP', quality=74, method=6)

def main():
    plates = json.loads((ROOT / 'tools/plates.json').read_text())['plates']
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if '--reprocess' in sys.argv:
        for pid in args or ids(): process(pid); process(pid, True); print('processed', pid)
        return
    # (id, portrait) pairs still to do; naming ids regenerates both orientations.
    todo = [(pid, p) for pid in (args or ids()) for p in ((True,) if '--portrait' in sys.argv else (False, True))
            if args or not (OUT / (f'{pid}-p-1080.webp' if p else f'{pid}-1600.webp')).exists()]
    def job(t):
        pid, portrait = t
        tag = 'portrait' if portrait else 'landscape'
        try:
            MASTERS.mkdir(parents=True, exist_ok=True)
            prompt = 'Scene: ' + plates[pid]['prompt'] + '\n\n' + STYLE + (PORT if portrait else LAND)
            (MASTERS / f'wash-{pid}{"-p" if portrait else ""}.png').write_bytes(generate(pid, prompt, '1024x1536' if portrait else '1536x1024'))
            process(pid, portrait); print('ok', pid, tag, flush=True)
        except Exception as e:
            print('FAILED', pid, tag, e, flush=True)
    with ThreadPoolExecutor(int(os.environ.get('PLATE_JOBS', '4'))) as ex:
        list(ex.map(job, todo))

if __name__ == '__main__':
    main()
