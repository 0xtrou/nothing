#!/usr/bin/env python3
"""Generate the book's chapter plates with an OpenAI-compatible image API.

Reads tools/plates.json (shared style + one prompt per plate), calls
$SOLO_ENGINEER_API_URL/images/generations with $SOLO_ENGINEER_API_KEY,
and writes deploy/public/book/nothingness/plates/<id>-{800,1400}.webp,
cropped to 16:9. Existing plates are kept unless --force or named ids.

  python3 tools/gen-plates.py                 # only missing plates
  python3 tools/gen-plates.py ch-3 ch-7       # these, regenerate
  python3 tools/gen-plates.py --force         # all
"""
import base64, io, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'deploy/public/book/nothingness/plates'
MASTERS = Path(os.environ.get('PLATE_MASTERS', ROOT / 'tools/.plate-masters'))
MODEL = os.environ.get('PLATE_MODEL', 'codex/gpt-image-2')
API = os.environ['SOLO_ENGINEER_API_URL'].rstrip('/') + '/images/generations'
KEY = os.environ['SOLO_ENGINEER_API_KEY']

def generate(pid, prompt):
    body = json.dumps({'model': MODEL, 'prompt': prompt, 'size': '1536x1024', 'n': 1}).encode()
    for attempt in range(3):
        try:
            req = urllib.request.Request(API, body, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'User-Agent': 'nothing-plates/1.0'})
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.load(r)['data'][0]
            return base64.b64decode(data['b64_json'])
        except Exception as e:
            print(f'{pid}: attempt {attempt + 1} failed: {e}', flush=True)
    raise RuntimeError(pid + ': generation failed')

def save(pid, png):
    MASTERS.mkdir(parents=True, exist_ok=True)
    (MASTERS / f'{pid}.png').write_bytes(png)
    im = Image.open(io.BytesIO(png)).convert('RGB')
    w, h = im.size
    th = round(w * 9 / 16)
    if th <= h:
        top = (h - th) // 2; im = im.crop((0, top, w, top + th))
    else:
        tw = round(h * 16 / 9); left = (w - tw) // 2; im = im.crop((left, 0, left + tw, h))
    OUT.mkdir(parents=True, exist_ok=True)
    for width in (800, 1400):
        im.resize((width, round(width * 9 / 16)), Image.LANCZOS).save(OUT / f'{pid}-{width}.webp', 'WEBP', quality=82, method=6)

def main():
    cfg = json.loads((ROOT / 'tools/plates.json').read_text())
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    force = '--force' in sys.argv
    todo = []
    for pid, p in cfg['plates'].items():
        if args and pid not in args: continue
        if not args and not force and (OUT / f'{pid}-1400.webp').exists() and (MASTERS / f'{pid}.png').exists(): continue
        todo.append((pid, p['prompt'] + '\n\nStyle: ' + cfg['_style']))
    def job(t):
        pid, prompt = t
        try:
            save(pid, generate(pid, prompt)); print('ok', pid, flush=True)
        except Exception as e:
            print('FAILED', pid, e, flush=True)
    with ThreadPoolExecutor(int(os.environ.get('PLATE_JOBS', '4'))) as ex:
        list(ex.map(job, todo))

if __name__ == '__main__':
    main()
