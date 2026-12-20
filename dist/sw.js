'use strict';
// 자동 생성 파일: build-pwa.py가 만듭니다. 직접 고치지 마세요.
const VERSION = '4dae99fcd0bf';
const CACHE = 'oven-spoon-' + VERSION;
const PRECACHE = [
"./",
"Pretendard-OFL.txt",
"PretendardVariable.woff2",
"app.js",
"assets/recipe-photos/hero.webp",
"catalog.js",
"favicon.ico",
"icons/apple-touch-icon.png",
"icons/favicon-16x16.png",
"icons/favicon-32x32.png",
"icons/favicon-48x48.png",
"icons/icon-192.png",
"icons/icon-512.png",
"icons/maskable-192.png",
"icons/maskable-512.png",
"index.html",
"lessons.js",
"levels.js",
"loaf.svg",
"manifest.webmanifest",
"members.js",
"photos.js",
"pwa.js",
"recipes.js",
"reviews-config.js",
"reviews.js",
"school.js",
"style.css",
"vendor/supabase-LICENSE.txt",
"vendor/supabase.js"
];
const PHOTO_CACHE = 'oven-spoon-photos';
const PHOTOS = [
"assets/recipe-photos/ai-choc-banana-muffin.webp",
"assets/recipe-photos/ai-chunk-choc-muffin.webp",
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
"assets/recipe-photos/wm-apple-muffin.webp",
"assets/recipe-photos/wm-apple-tart.webp",
"assets/recipe-photos/wm-bagel-mini.webp",
"assets/recipe-photos/wm-baguette.webp",
"assets/recipe-photos/wm-banana-bread2.webp",
"assets/recipe-photos/wm-banana-pecan-muffin.webp",
"assets/recipe-photos/wm-basque.webp",
"assets/recipe-photos/wm-biscotti-choc.webp",
"assets/recipe-photos/wm-biscotti-fruit.webp",
"assets/recipe-photos/wm-biscotti-green.webp",
"assets/recipe-photos/wm-biscotti.webp",
"assets/recipe-photos/wm-biscuit.webp",
"assets/recipe-photos/wm-blondie.webp",
"assets/recipe-photos/wm-blueberry-chiffon.webp",
"assets/recipe-photos/wm-bread-applepie.webp",
"assets/recipe-photos/wm-bread-pizza.webp",
"assets/recipe-photos/wm-brioche.webp",
"assets/recipe-photos/wm-brownie-oreo.webp",
"assets/recipe-photos/wm-button-cookie.webp",
"assets/recipe-photos/wm-campagne.webp",
"assets/recipe-photos/wm-carrot-cake.webp",
"assets/recipe-photos/wm-carrot-cupcake.webp",
"assets/recipe-photos/wm-castella.webp",
"assets/recipe-photos/wm-checker.webp",
"assets/recipe-photos/wm-cheese-egg-bread.webp",
"assets/recipe-photos/wm-chestnut-bread.webp",
"assets/recipe-photos/wm-chiffon.webp",
"assets/recipe-photos/wm-chip-cookie-big.webp",
"assets/recipe-photos/wm-choc-banana-bread.webp",
"assets/recipe-photos/wm-choc-cheesecake.webp",
"assets/recipe-photos/wm-choc-chiffon.webp",
"assets/recipe-photos/wm-choc-chip-muffin.webp",
"assets/recipe-photos/wm-choc-cream-bread.webp",
"assets/recipe-photos/wm-chocochip-cupcake.webp",
"assets/recipe-photos/wm-choux.webp",
"assets/recipe-photos/wm-ciabatta.webp",
"assets/recipe-photos/wm-cloud-bread.webp",
"assets/recipe-photos/wm-coconut-cookie.webp",
"assets/recipe-photos/wm-coffee-bread.webp",
"assets/recipe-photos/wm-cookie-almond.webp",
"assets/recipe-photos/wm-cookie-redvelvet.webp",
"assets/recipe-photos/wm-corn-muffin.webp",
"assets/recipe-photos/wm-crack-cookie.webp",
"assets/recipe-photos/wm-cranberry-muffin.webp",
"assets/recipe-photos/wm-cream-cheese-muffin.webp",
"assets/recipe-photos/wm-cream-cheese-walnut.webp",
"assets/recipe-photos/wm-cream-pound.webp",
"assets/recipe-photos/wm-croffle.webp",
"assets/recipe-photos/wm-croissant-choc.webp",
"assets/recipe-photos/wm-croissant.webp",
"assets/recipe-photos/wm-cupcake-cc.webp",
"assets/recipe-photos/wm-cutter-cookie.webp",
"assets/recipe-photos/wm-dacquoise.webp",
"assets/recipe-photos/wm-danpat.webp",
"assets/recipe-photos/wm-donut.webp",
"assets/recipe-photos/wm-eclair.webp",
"assets/recipe-photos/wm-egg-bacon-roll.webp",
"assets/recipe-photos/wm-egg-bread-savory.webp",
"assets/recipe-photos/wm-egg-tart.webp",
"assets/recipe-photos/wm-energy-bar.webp",
"assets/recipe-photos/wm-financier-choc.webp",
"assets/recipe-photos/wm-financier-fruit.webp",
"assets/recipe-photos/wm-french-toast.webp",
"assets/recipe-photos/wm-fruit-pound.webp",
"assets/recipe-photos/wm-garlic-baguette.webp",
"assets/recipe-photos/wm-garlic-toast.webp",
"assets/recipe-photos/wm-ginger-cake.webp",
"assets/recipe-photos/wm-granola-bar.webp",
"assets/recipe-photos/wm-granola-choco.webp",
"assets/recipe-photos/wm-granola-loose.webp",
"assets/recipe-photos/wm-greentea-cookie.webp",
"assets/recipe-photos/wm-greentea-cupcake.webp",
"assets/recipe-photos/wm-ham-bread.webp",
"assets/recipe-photos/wm-honey-bread.webp",
"assets/recipe-photos/wm-hummingbird.webp",
"assets/recipe-photos/wm-keto-muffin.webp",
"assets/recipe-photos/wm-lemon-cake.webp",
"assets/recipe-photos/wm-lemon-cheesecake.webp",
"assets/recipe-photos/wm-lemon-tart.webp",
"assets/recipe-photos/wm-levain-color.webp",
"assets/recipe-photos/wm-levain-cookie.webp",
"assets/recipe-photos/wm-macaron-mugwort.webp",
"assets/recipe-photos/wm-macaron.webp",
"assets/recipe-photos/wm-madeleine-honey.webp",
"assets/recipe-photos/wm-meringue.webp",
"assets/recipe-photos/wm-milk-bread-egg.webp",
"assets/recipe-photos/wm-milk-bread-mini.webp",
"assets/recipe-photos/wm-mocha-muffin.webp",
"assets/recipe-photos/wm-morning-roll-milk.webp",
"assets/recipe-photos/wm-oatmeal-cookie.webp",
"assets/recipe-photos/wm-olive-focaccia.webp",
"assets/recipe-photos/wm-pb-cookie.webp",
"assets/recipe-photos/wm-pecan-wholewheat.webp",
"assets/recipe-photos/wm-pie.webp",
"assets/recipe-photos/wm-piped-cookie.webp",
"assets/recipe-photos/wm-pound-mocha.webp",
"assets/recipe-photos/wm-pound-nut.webp",
"assets/recipe-photos/wm-pumpkin-cheesecake.webp",
"assets/recipe-photos/wm-pumpkin-dump.webp",
"assets/recipe-photos/wm-pumpkin-muffin.webp",
"assets/recipe-photos/wm-red-velvet-cupcake.webp",
"assets/recipe-photos/wm-roll-cake-orange.webp",
"assets/recipe-photos/wm-roll-cake-straw.webp",
"assets/recipe-photos/wm-roll-cake.webp",
"assets/recipe-photos/wm-rusk-bite.webp",
"assets/recipe-photos/wm-rusk-cinnamon.webp",
"assets/recipe-photos/wm-rusk-honey.webp",
"assets/recipe-photos/wm-sable-choc.webp",
"assets/recipe-photos/wm-sable-earl.webp",
"assets/recipe-photos/wm-sable.webp",
"assets/recipe-photos/wm-salt-bread-cheese.webp",
"assets/recipe-photos/wm-sausage-bread.webp",
"assets/recipe-photos/wm-savory-tart.webp",
"assets/recipe-photos/wm-scone-almond.webp",
"assets/recipe-photos/wm-scone-cream.webp",
"assets/recipe-photos/wm-scone-olive.webp",
"assets/recipe-photos/wm-scone-raisin.webp",
"assets/recipe-photos/wm-scone-yellow.webp",
"assets/recipe-photos/wm-snowball-color.webp",
"assets/recipe-photos/wm-snowball.webp",
"assets/recipe-photos/wm-soboro.webp",
"assets/recipe-photos/wm-sponge.webp",
"assets/recipe-photos/wm-strawberry-cake.webp",
"assets/recipe-photos/wm-strawberry-cookie.webp",
"assets/recipe-photos/wm-strawberry-tart.webp",
"assets/recipe-photos/wm-sugar-cookie.webp",
"assets/recipe-photos/wm-sweetpotato-cake.webp",
"assets/recipe-photos/wm-sweetpotato-cookie.webp",
"assets/recipe-photos/wm-tiramisu.webp",
"assets/recipe-photos/wm-wheat-muffin.webp",
"assets/recipe-photos/wm-wholewheat.webp"
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(PRECACHE.map(url => new Request(url, {cache: 'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('oven-spoon-') && key !== CACHE && key !== PHOTO_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function warmPhotos() {
  const cache = await caches.open(PHOTO_CACHE);
  const wanted = new Set(PHOTOS.map(name => new URL(name, self.location).href));
  for (const request of await cache.keys()) if (!wanted.has(request.url)) await cache.delete(request);
  const missing = [];
  for (const url of wanted) if (!(await cache.match(url))) missing.push(url);
  for (let i = 0; i < missing.length; i += 6) {
    await Promise.all(missing.slice(i, i + 6).map(async url => {
      try { const response = await fetch(url); if (response.ok) await cache.put(url, response); } catch (error) {}
    }));
  }
}

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting();
  if (event.data === 'WARM_PHOTOS') event.waitUntil(warmPhotos());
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
    const isPhoto = url.pathname.includes('/assets/recipe-photos/');
    const photoCache = isPhoto ? await caches.open(PHOTO_CACHE) : null;
    const hit = await cache.match(request, {ignoreSearch: true}) || (photoCache && await photoCache.match(request, {ignoreSearch: true}));
    if (hit) return hit;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic') (photoCache || cache).put(request, response.clone());
      return response;
    } catch (error) {
      if (request.mode === 'navigate') return Response.error();
      throw error;
    }
  })());
});
