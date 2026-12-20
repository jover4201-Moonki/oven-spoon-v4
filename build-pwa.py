"""Generate dist/sw.js (offline app cache) for the PWA; Python 3.9+ standard library only.
Run after editing anything in dist/. The cache version is a hash of every cached file,
so installed apps receive the update and show the '새 버전' notice."""
import hashlib
import json
from pathlib import Path

dist = Path(__file__).resolve().parent / 'dist'
skip = {'sw.js'}
files = sorted(p.relative_to(dist).as_posix() for p in dist.rglob('*') if p.is_file() and p.name not in skip and not p.name.startswith('.'))
digest = hashlib.sha256()
for name in files:
    digest.update(name.encode()); digest.update((dist / name).read_bytes())
version = digest.hexdigest()[:12]
# 레시피 사진은 설치 때 한꺼번에 받지 않아요(용량이 커서). 본 사진은 바로 저장하고,
# 나머지는 페이지가 'WARM_PHOTOS'를 보내면 뒤에서 조금씩 받아 따로 저장해요(오프라인용).
photo_dir = 'assets/recipe-photos/'
photos = [n for n in files if n.startswith(photo_dir) and n != photo_dir + 'hero.webp']
precache = ['./'] + [n for n in files if n not in photos]
sw = f"""'use strict';
// 자동 생성 파일: build-pwa.py가 만듭니다. 직접 고치지 마세요.
const VERSION = '{version}';
const CACHE = 'oven-spoon-' + VERSION;
const PRECACHE = {json.dumps(precache, ensure_ascii=False, indent=0)};
const PHOTO_CACHE = 'oven-spoon-photos';
const PHOTOS = {json.dumps(photos, ensure_ascii=False, indent=0)};

self.addEventListener('install', event => {{
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(url => new Request(url, {{cache: 'reload'}})))));
}});

self.addEventListener('activate', event => {{
  event.waitUntil((async () => {{
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('oven-spoon-') && key !== CACHE && key !== PHOTO_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  }})());
}});

async function warmPhotos() {{
  const cache = await caches.open(PHOTO_CACHE);
  const wanted = new Set(PHOTOS.map(name => new URL(name, self.location).href));
  for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
  const missing = [];
  for (const url of wanted) if (!(await cache.match(url))) missing.push(url);
  for (let i = 0; i < missing.length; i += 6) {{
    await Promise.all(missing.slice(i, i + 6).map(async url => {{
      try {{ const response = await fetch(url); if (response.ok) await cache.put(url, response); }} catch (error) {{}}
    }}));
  }}
}}

self.addEventListener('message', event => {{
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  if (event.data === 'WARM_PHOTOS') event.waitUntil(warmPhotos());
}});

// 같은 사이트 파일은 저장본 우선(버전이 섞이지 않도록), 없으면 네트워크.
// 페이지 이동은 저장된 index.html로 응답해 오프라인에서도 열립니다.
self.addEventListener('fetch', event => {{
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {{
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {{
      const page = await cache.match('index.html') || await cache.match('./');
      if (page) return page;
    }}
    const isPhoto = url.pathname.includes('/assets/recipe-photos/');
    const photoCache = isPhoto ? await caches.open(PHOTO_CACHE) : null;
    const hit = await cache.match(request, {{ignoreSearch: true}}) || (photoCache && await photoCache.match(request, {{ignoreSearch: true}}));
    if (hit) return hit;
    try {{
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') (photoCache || cache).put(request, response.clone());
      return response;
    }} catch (error) {{
      if (request.mode === 'navigate') return Response.error();
      throw error;
    }}
  }})());
}});
"""
(dist / 'sw.js').write_text(sw, encoding='utf-8')
size = sum((dist / n).stat().st_size for n in precache[1:])
photo_size = sum((dist / n).stat().st_size for n in photos)
print(f'PASS: sw.js version {version}, {len(precache)} entries, {size/1048576:.1f} MB at install; '
      f'{len(photos)} recipe photos {photo_size/1048576:.1f} MB saved in the background.')
