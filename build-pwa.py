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
precache = ['./'] + files
sw = f"""'use strict';
// 자동 생성 파일: build-pwa.py가 만듭니다. 직접 고치지 마세요.
const VERSION = '{version}';
const CACHE = 'oven-spoon-' + VERSION;
const PRECACHE = {json.dumps(precache, ensure_ascii=False, indent=0)};

self.addEventListener('install', event => {{
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(url => new Request(url, {{cache: 'reload'}})))));
}});

self.addEventListener('activate', event => {{
  event.waitUntil((async () => {{
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('oven-spoon-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  }})());
}});

self.addEventListener('message', event => {{
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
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
    const hit = await cache.match(request, {{ignoreSearch: true}});
    if (hit) return hit;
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
size = sum((dist / n).stat().st_size for n in files)
print(f'PASS: sw.js version {version}, {len(precache)} entries, {size/1048576:.1f} MB cached.')
