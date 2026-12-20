'use strict';
// 자동 생성 파일: build-pwa.py가 만듭니다. 직접 고치지 마세요.
const VERSION = '96f694ef262b';
const CACHE = 'oven-spoon-' + VERSION;
const PRECACHE = [
"./",
"Pretendard-OFL.txt",
"PretendardVariable.woff2",
"app.js",
"assets/recipe-photos/bagel.webp",
"assets/recipe-photos/banana-muffin.webp",
"assets/recipe-photos/bar.webp",
"assets/recipe-photos/berry-muffin.webp",
"assets/recipe-photos/berry-scone.webp",
"assets/recipe-photos/bread.webp",
"assets/recipe-photos/brownie.webp",
"assets/recipe-photos/bundt.webp",
"assets/recipe-photos/carrot-muffin.webp",
"assets/recipe-photos/cheese-grilled.webp",
"assets/recipe-photos/cheese-scone.webp",
"assets/recipe-photos/cheesecake.webp",
"assets/recipe-photos/chip-cookie.webp",
"assets/recipe-photos/choc-cookie.webp",
"assets/recipe-photos/choc-layer.webp",
"assets/recipe-photos/choc-muffin.webp",
"assets/recipe-photos/choc-scone.webp",
"assets/recipe-photos/churro.webp",
"assets/recipe-photos/cornbread.webp",
"assets/recipe-photos/egg-bread.webp",
"assets/recipe-photos/financier.webp",
"assets/recipe-photos/focaccia.webp",
"assets/recipe-photos/garlic.webp",
"assets/recipe-photos/ginger-cookie.webp",
"assets/recipe-photos/hero.webp",
"assets/recipe-photos/jam-cookie.webp",
"assets/recipe-photos/matcha-cookie.webp",
"assets/recipe-photos/monkey.webp",
"assets/recipe-photos/muffin.webp",
"assets/recipe-photos/pecan.webp",
"assets/recipe-photos/pie.webp",
"assets/recipe-photos/pizza-toast.webp",
"assets/recipe-photos/plain-banana-bread.webp",
"assets/recipe-photos/plain-cookie.webp",
"assets/recipe-photos/plain-scone.webp",
"assets/recipe-photos/pound.webp",
"assets/recipe-photos/ring-cookie.webp",
"assets/recipe-photos/roll.webp",
"assets/recipe-photos/rusk.webp",
"assets/recipe-photos/shell.webp",
"assets/recipe-photos/shortbread.webp",
"assets/recipe-photos/tart.webp",
"assets/recipe-photos/toast.webp",
"assets/recipe-photos/vanilla-cupcake.webp",
"catalog.js",
"icons/apple-touch-icon.png",
"icons/icon-192.png",
"icons/icon-512.png",
"icons/maskable-192.png",
"icons/maskable-512.png",
"index.html",
"loaf.svg",
"manifest.webmanifest",
"members.js",
"photos.js",
"pwa.js",
"recipes.js",
"reviews-config.js",
"reviews.js",
"style.css",
"vendor/supabase-LICENSE.txt",
"vendor/supabase.js"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(url => new Request(url, {cache: 'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('oven-spoon-') && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
});

// 같은 사이트 파일은 저장본 우선(버전이 섞이지 않도록), 없으면 네트워크.
// 페이지 이동은 저장된 index.html로 응답해 오프라인에서도 열립니다.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (request.mode === 'navigate') {
      const page = await cache.match('index.html') || await cache.match('./');
      if (page) return page;
    }
    const hit = await cache.match(request, {ignoreSearch: true});
    if (hit) return hit;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') cache.put(request, response.clone());
      return response;
    } catch (error) {
      if (request.mode === 'navigate') return Response.error();
      throw error;
    }
  })());
});
