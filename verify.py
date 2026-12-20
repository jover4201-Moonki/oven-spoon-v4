"""Offline integrity checks for the exported website; Python 3 standard library only."""
import json
import re
from pathlib import Path
root = Path(__file__).resolve().parent / 'dist'
def data(name):
    return json.loads((root/name).read_text(encoding='utf-8').split('=', 1)[1].strip().removesuffix(';'))
catalog = data('catalog.js')
photo = data('photos.js')
legacy_ids = {'choc-chip','blueberry-muffin','egg-bread','brownie','banana-bread','shortbread','garlic-toast','cinnamon-rusk'}
assert len(catalog) >= 492
ids = {r['id'] for r in catalog}
assert len(ids) == len(catalog)
assert len(ids | legacy_ids) >= 500
assert all(r['url'].startswith('https://') and len(r['methodGuide']) >= 5 for r in catalog)
assert ids | legacy_ids == set(photo['recipes'])
credits = photo['assets']
assert len(credits) >= 44 and photo['hero'] in credits
assert set(photo['recipes'].values()) | {photo['hero']} == set(credits)
for item in credits.values():
    assert item['credit'] and item['license']
    assert item.get('ai') or item['page'].startswith('https://commons.wikimedia.org/wiki/File:')
    raw = (root/item['src']).read_bytes()
    assert raw.startswith(b'RIFF') and raw[8:12] == b'WEBP'
index = (root/'index.html').read_text(encoding='utf-8')
for path in re.findall(r'(?:src|href)="([^"]+)"', index):
    if path.startswith(('#','http','./')): continue
    assert (root/path.split('?')[0]).is_file(), path
for name in ('app.js','style.css','recipes.js','catalog.js','photos.js','Pretendard-OFL.txt'): assert (root/name).stat().st_size > 0
print(f'PASS: {len(ids | legacy_ids)} recipes, {len(credits)} photos including cover, guides and local assets.')
