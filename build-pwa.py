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
photo_hashes = {n: hashlib.sha256((dist / n).read_bytes()).hexdigest()[:12] for n in photos}
precache = ['./'] + [n for n in files if n not in photos]
sw = f"""'use strict';
// 자동 생성 파일: build-pwa.py가 만듭니다. 직접 고치지 마세요.
const VERSION = '{version}';
const CACHE = 'oven-spoon-' + VERSION;
const PRECACHE = {json.dumps(precache, ensure_ascii=False, indent=0)};
const PHOTO_CACHE = 'oven-spoon-photos';
const PHOTOS = {json.dumps(photo_hashes, ensure_ascii=False, indent=0)};
const photoMap = new Map(Object.entries(PHOTOS).map(([name, hash]) => [new URL(name, self.location).href, hash]));
const baseUrl = url => url.split('?')[0];

self.addEventListener('install', event => {{
  // 주소 뒤에 버전을 붙여 받아요. 막 공개했을 때 중간 서버에 남은 옛 파일이 새 버전에 섞이지 않게 해요.
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(PRECACHE.map(async url => {{
    const response = await fetch(new Request(url + '?sw=' + VERSION, {{cache: 'reload'}}));
    if (!response.ok) throw new Error(url + ' ' + response.status);
    await cache.put(url, response);
  }}))));
}});

self.addEventListener('activate', event => {{
  event.waitUntil((async () => {{
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('oven-spoon-') && key !== CACHE && key !== PHOTO_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  }})());
}});

// 사진을 새 열쇠로 저장한 뒤에만 같은 경로의 옛 항목을 지워요
async function savePhoto(cache, response, base, key) {{
  await cache.put(key, response.clone());
  for (const request of await cache.keys()) if (request.url !== key && baseUrl(request.url) === base) await cache.delete(request);
}}

async function warmPhotos() {{
  const cache = await caches.open(PHOTO_CACHE);
  for (const request of await cache.keys()) if (!photoMap.has(baseUrl(request.url))) await cache.delete(request);
  const missing = [];
  for (const [url, hash] of photoMap) {{
    const key = `${{url}}?h=${{hash}}`;
    if (!(await cache.match(key))) missing.push([url, key]);
  }}
  for (let i = 0; i < missing.length; i += 6) {{
    await Promise.all(missing.slice(i, i + 6).map(async ([url, key]) => {{
      try {{
        const response = await fetch(url, {{cache: 'no-cache'}});
        if (response.ok) await savePhoto(cache, response, url, key);
      }} catch (error) {{}}
    }}));
  }}
}}

async function handlePhoto(request, url) {{
  const cache = await caches.open(PHOTO_CACHE);
  const base = url.origin + url.pathname;
  const hash = photoMap.get(base);
  const key = hash ? `${{base}}?h=${{hash}}` : '';
  if (key) {{
    const hit = await cache.match(key);
    if (hit) return hit;
  }}
  try {{
    const response = await fetch(request, {{cache: 'no-cache'}});
    if (response.ok) {{
      if (key) await savePhoto(cache, response, base, key).catch(() => {{}});
      return response;
    }}
    const old = await cache.match(base, {{ignoreSearch: true}});
    if (old) return old;
    return response;
  }} catch (error) {{
    const old = await cache.match(base, {{ignoreSearch: true}});
    if (old) return old;
    if (request.mode === 'navigate') return Response.error();
    // 첫 방문 때 브라우저가 따로 저장해 둔 사진이라도 보여 줘요
    return fetch(request, {{cache: 'force-cache'}});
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
      const privacy = url.pathname.endsWith('/privacy.html') && await cache.match('privacy.html');
      if (privacy) return privacy;
      const page = await cache.match('index.html') || await cache.match('./');
      if (page) return page;
    }}
    const hit = await cache.match(request, {{ignoreSearch: true}});
    if (hit) return hit;
    if (url.pathname.includes('/assets/recipe-photos/')) return handlePhoto(request, url);
    try {{
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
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
