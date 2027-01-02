"""Offline integrity checks for the exported website; Python 3 standard library only."""
import json
import re
from pathlib import Path
site_root = Path(__file__).resolve().parent
root = site_root / 'dist'
def data(name):
    return json.loads((root/name).read_text(encoding='utf-8').split('=', 1)[1].strip().removesuffix(';'))
catalog = data('catalog.js')
photo = data('photos.js')
legacy_ids = {'choc-chip','blueberry-muffin','egg-bread','brownie','banana-bread','shortbread','garlic-toast','cinnamon-rusk'}
assert len(catalog) == 725
ids = {r['id'] for r in catalog}
assert len(ids) == len(catalog)
assert len(ids | legacy_ids) == 733
assert all(r['url'].startswith('https://') and len(r['methodGuide']) >= 5 for r in catalog)
assert ids | legacy_ids == set(photo['recipes'])
# 제목 중복: 기존 662개에 이미 있는 '고구마 케이크' 두 항목은 바꾸지 않고 그대로 두며,
# 새로 더한 63개와 기본 8개 사이에는 같은 제목이 없어야 해요.
titles = [r['title'] for r in catalog]
duplicate_titles = {t for t in set(titles) if titles.count(t) > 1}
assert duplicate_titles <= {'고구마 케이크'}, duplicate_titles
new_batch = [r for r in catalog if r.get('verifiedOn') == '2027-01-02']
assert len(new_batch) == 63
new_titles = [r['title'] for r in new_batch]
assert len(new_titles) == len(set(new_titles))
old_titles = {r['title'] for r in catalog if r.get('verifiedOn') != '2027-01-02'}
legacy_titles = set(re.findall(r"title:\s*'([^']+)'", (root/'recipes.js').read_text(encoding='utf-8')))
assert not (set(new_titles) & (old_titles | legacy_titles))
# 직접 만든 배합 28개의 재료·분량·온도·시간과 재료 합계를 기대값 파일과 맞춰요.
expected = json.loads((site_root/'own-expected.json').read_text(encoding='utf-8'))
own_recipes = {r['id']: r for r in catalog if r.get('own')}
assert len(own_recipes) == 28 and set(own_recipes) == set(expected['recipes'])
grand_total = 0
for rid, exp in expected['recipes'].items():
    r = own_recipes[rid]
    got_ingredients = [[i['name'], i['amount'], i['unit']] for i in r['ingredients']]
    assert got_ingredients == exp['ingredients'], rid
    assert r['yield'] == exp['yield'], rid
    assert r['temp'] == exp['temp'], rid
    assert r['bake'] == exp['bake'], rid
    assert r['minutes'] == exp['minutes'], rid
    assert r['firstCheck'] == exp['firstCheck'], rid
    assert r['sourceCheck']['status'] == 'own' and r.get('tested') in ('yes', 'part', 'no'), rid
    subtotal = round(sum(i['amount'] for i in r['ingredients'] if isinstance(i['amount'], (int, float))), 2)
    assert subtotal == exp['total'], (rid, subtotal, exp['total'])
    grand_total += subtotal
assert round(grand_total, 2) == expected['sum']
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
