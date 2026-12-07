#!/usr/bin/env python3
"""Generate the book's logo and cover art from tools/art.json (same API as gen-plates.py).
Writes tools/.plate-masters/<name>.png.  Usage: python3 tools/gen-art.py [logo] [cover]"""
import base64, json, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
MASTERS = ROOT / 'tools/.plate-masters'
API = os.environ['SOLO_ENGINEER_API_URL'].rstrip('/') + '/images/generations'
KEY = os.environ['SOLO_ENGINEER_API_KEY']
MODEL = os.environ.get('PLATE_MODEL', 'codex/gpt-image-2')

def gen(name, spec):
    body = json.dumps({'model': MODEL, 'prompt': spec['prompt'], 'size': spec['size'], 'n': 1}).encode()
    req = urllib.request.Request(API, body, {'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'User-Agent': 'nothing-plates/1.0'})
    with urllib.request.urlopen(req, timeout=300) as r:
        png = base64.b64decode(json.load(r)['data'][0]['b64_json'])
    MASTERS.mkdir(parents=True, exist_ok=True)
    (MASTERS / f'{name}.png').write_bytes(png)
    print('ok', name, flush=True)

art = json.loads((ROOT / 'tools/art.json').read_text())
names = sys.argv[1:] or list(art)
with ThreadPoolExecutor(4) as ex:
    list(ex.map(lambda n: gen(n, art[n]), names))
