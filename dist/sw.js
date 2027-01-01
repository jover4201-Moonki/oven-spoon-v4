'use strict';
// 자동 생성 파일: build-pwa.py가 만듭니다. 직접 고치지 마세요.
const VERSION = '4ef90c41beca';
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
"privacy.html",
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
const PHOTOS = {
"assets/recipe-photos/ai-choc-banana-muffin.webp": "e5adb7074338",
"assets/recipe-photos/ai-chunk-choc-muffin.webp": "feefa0f2bce0",
"assets/recipe-photos/bagel.webp": "f1727e20804e",
"assets/recipe-photos/banana-muffin.webp": "420c6e0f6c8f",
"assets/recipe-photos/bar.webp": "41b50af16cc0",
"assets/recipe-photos/berry-muffin.webp": "5167a29e839f",
"assets/recipe-photos/berry-scone.webp": "89a036a27a1a",
"assets/recipe-photos/bread.webp": "ab31cae1a698",
"assets/recipe-photos/brownie.webp": "04601c5c6774",
"assets/recipe-photos/bundt.webp": "41de9d548c74",
"assets/recipe-photos/carrot-muffin.webp": "ff40b20ffb31",
"assets/recipe-photos/cheese-grilled.webp": "a9fa7b4d6273",
"assets/recipe-photos/cheese-scone.webp": "e2a6643655ba",
"assets/recipe-photos/cheesecake.webp": "7cb03167d6f2",
"assets/recipe-photos/chip-cookie.webp": "8975ef365d87",
"assets/recipe-photos/choc-cookie.webp": "dd8836f77b0a",
"assets/recipe-photos/choc-layer.webp": "168589a847dc",
"assets/recipe-photos/choc-muffin.webp": "f0ff62827c92",
"assets/recipe-photos/choc-scone.webp": "8093765574fb",
"assets/recipe-photos/churro.webp": "dca0ce4e6cf4",
"assets/recipe-photos/cornbread.webp": "ea002f5dcdf6",
"assets/recipe-photos/egg-bread.webp": "8b8708a78955",
"assets/recipe-photos/financier.webp": "ac6585e4fc2c",
"assets/recipe-photos/focaccia.webp": "35fac6e3a10a",
"assets/recipe-photos/garlic.webp": "e9126231932b",
"assets/recipe-photos/ginger-cookie.webp": "68f7bd92d496",
"assets/recipe-photos/jam-cookie.webp": "1ecdb74c65c2",
"assets/recipe-photos/matcha-cookie.webp": "3f68254e22b2",
"assets/recipe-photos/monkey.webp": "0d994cbb60ba",
"assets/recipe-photos/muffin.webp": "a941a71e6baf",
"assets/recipe-photos/pecan.webp": "15d92247497b",
"assets/recipe-photos/pie.webp": "07a97c59fdf4",
"assets/recipe-photos/pizza-toast.webp": "8d4abbca66ee",
"assets/recipe-photos/plain-banana-bread.webp": "5e956cfa59c4",
"assets/recipe-photos/plain-cookie.webp": "d8237eaf906a",
"assets/recipe-photos/plain-scone.webp": "3a997a399365",
"assets/recipe-photos/pound.webp": "fa634acd170f",
"assets/recipe-photos/ring-cookie.webp": "757e1a1d5e2d",
"assets/recipe-photos/roll.webp": "0bf6d12c171c",
"assets/recipe-photos/rusk.webp": "78e16a6f5ddd",
"assets/recipe-photos/shell.webp": "3abe79e21a5f",
"assets/recipe-photos/shortbread.webp": "f3a64ffbbad7",
"assets/recipe-photos/tart.webp": "11938ce8ea31",
"assets/recipe-photos/toast.webp": "9d2c0392e6ef",
"assets/recipe-photos/vanilla-cupcake.webp": "2a49330940a8",
"assets/recipe-photos/wm-apple-muffin.webp": "1f92b193efd1",
"assets/recipe-photos/wm-apple-tart.webp": "5bc28d151e5a",
"assets/recipe-photos/wm-bagel-mini.webp": "1066cea9d158",
"assets/recipe-photos/wm-baguette.webp": "f8cf0045d67e",
"assets/recipe-photos/wm-banana-bread2.webp": "afc4c7bd44f4",
"assets/recipe-photos/wm-banana-pecan-muffin.webp": "552e43212dfb",
"assets/recipe-photos/wm-basque.webp": "a904cb732d8f",
"assets/recipe-photos/wm-biscotti-choc.webp": "bbff161a0e0c",
"assets/recipe-photos/wm-biscotti-fruit.webp": "0b307f713a4e",
"assets/recipe-photos/wm-biscotti-green.webp": "ea37ca3b572a",
"assets/recipe-photos/wm-biscotti.webp": "03471b8fd49d",
"assets/recipe-photos/wm-biscuit.webp": "5ee237f824af",
"assets/recipe-photos/wm-blondie.webp": "f03cef7a3dda",
"assets/recipe-photos/wm-blueberry-chiffon.webp": "dab7a5578f7e",
"assets/recipe-photos/wm-bread-applepie.webp": "ad921f3d2c2f",
"assets/recipe-photos/wm-bread-pizza.webp": "3af4b2cc2072",
"assets/recipe-photos/wm-brioche.webp": "ba5cc2f6cbce",
"assets/recipe-photos/wm-brownie-oreo.webp": "60b23d3c21e8",
"assets/recipe-photos/wm-button-cookie.webp": "7c347331fda5",
"assets/recipe-photos/wm-campagne.webp": "af9336596beb",
"assets/recipe-photos/wm-carrot-cake.webp": "f1a7bcbc033d",
"assets/recipe-photos/wm-carrot-cupcake.webp": "feb3150799e0",
"assets/recipe-photos/wm-castella.webp": "2568a7e073f3",
"assets/recipe-photos/wm-checker.webp": "f6d31aeb3ba7",
"assets/recipe-photos/wm-cheese-egg-bread.webp": "e037406b447e",
"assets/recipe-photos/wm-chestnut-bread.webp": "249dd2553182",
"assets/recipe-photos/wm-chiffon.webp": "296e29f90b64",
"assets/recipe-photos/wm-chip-cookie-big.webp": "367911e8dabb",
"assets/recipe-photos/wm-choc-banana-bread.webp": "75c5f6d3f4ca",
"assets/recipe-photos/wm-choc-cheesecake.webp": "67b73747f91c",
"assets/recipe-photos/wm-choc-chiffon.webp": "f46153d3680c",
"assets/recipe-photos/wm-choc-chip-muffin.webp": "32581373d06a",
"assets/recipe-photos/wm-choc-cream-bread.webp": "f587db89d14e",
"assets/recipe-photos/wm-chocochip-cupcake.webp": "44db4a6412da",
"assets/recipe-photos/wm-choux.webp": "5116a7d1bb87",
"assets/recipe-photos/wm-ciabatta.webp": "0d8659b0e09c",
"assets/recipe-photos/wm-cloud-bread.webp": "a16546e08f10",
"assets/recipe-photos/wm-coconut-cookie.webp": "5a2a7eb6a8f2",
"assets/recipe-photos/wm-coffee-bread.webp": "e14521dc926e",
"assets/recipe-photos/wm-cookie-almond.webp": "4ed950cb60fb",
"assets/recipe-photos/wm-cookie-redvelvet.webp": "b5cc2528131b",
"assets/recipe-photos/wm-corn-muffin.webp": "8b2ca5c14e73",
"assets/recipe-photos/wm-crack-cookie.webp": "7f25c79ca19b",
"assets/recipe-photos/wm-cranberry-muffin.webp": "617d9b8318da",
"assets/recipe-photos/wm-cream-cheese-muffin.webp": "ccec033f251f",
"assets/recipe-photos/wm-cream-cheese-walnut.webp": "50a938f706a1",
"assets/recipe-photos/wm-cream-pound.webp": "6b30cdbe1556",
"assets/recipe-photos/wm-croffle.webp": "e223856c70f2",
"assets/recipe-photos/wm-croissant-choc.webp": "0516c41c7a25",
"assets/recipe-photos/wm-croissant.webp": "7a6f177c86b9",
"assets/recipe-photos/wm-cupcake-cc.webp": "b231dcb7c913",
"assets/recipe-photos/wm-cutter-cookie.webp": "bef8c858802c",
"assets/recipe-photos/wm-dacquoise.webp": "682fb4524f30",
"assets/recipe-photos/wm-danpat.webp": "ffb4d0d14f26",
"assets/recipe-photos/wm-donut.webp": "c2854e4b9aad",
"assets/recipe-photos/wm-eclair.webp": "fc40dc592534",
"assets/recipe-photos/wm-egg-bacon-roll.webp": "f977759ee6f5",
"assets/recipe-photos/wm-egg-bread-savory.webp": "56169ae106bd",
"assets/recipe-photos/wm-egg-tart.webp": "a75a16dd2b32",
"assets/recipe-photos/wm-energy-bar.webp": "0444c7640187",
"assets/recipe-photos/wm-financier-choc.webp": "c6f3812ddd86",
"assets/recipe-photos/wm-financier-fruit.webp": "1c695727606a",
"assets/recipe-photos/wm-french-toast.webp": "eb3fad96144b",
"assets/recipe-photos/wm-fruit-pound.webp": "05314a49e985",
"assets/recipe-photos/wm-garlic-baguette.webp": "1b09308211d6",
"assets/recipe-photos/wm-garlic-toast.webp": "6907f58c2a72",
"assets/recipe-photos/wm-ginger-cake.webp": "cc674c7e9138",
"assets/recipe-photos/wm-granola-bar.webp": "4d10b8a328e7",
"assets/recipe-photos/wm-granola-choco.webp": "08a9b3d667e7",
"assets/recipe-photos/wm-granola-loose.webp": "5c54372aa7a0",
"assets/recipe-photos/wm-greentea-cookie.webp": "2f8b9f536ece",
"assets/recipe-photos/wm-greentea-cupcake.webp": "2ea7a273a076",
"assets/recipe-photos/wm-ham-bread.webp": "d21b61dc0cba",
"assets/recipe-photos/wm-honey-bread.webp": "18da36624469",
"assets/recipe-photos/wm-hummingbird.webp": "dc97eb087132",
"assets/recipe-photos/wm-keto-muffin.webp": "5e2e9aa7657f",
"assets/recipe-photos/wm-lemon-cake.webp": "1d54a74fdc55",
"assets/recipe-photos/wm-lemon-cheesecake.webp": "6566d2abe780",
"assets/recipe-photos/wm-lemon-tart.webp": "f015a85e28b3",
"assets/recipe-photos/wm-levain-color.webp": "4e21ea9287c2",
"assets/recipe-photos/wm-levain-cookie.webp": "c5383969e296",
"assets/recipe-photos/wm-macaron-mugwort.webp": "3fed470a7773",
"assets/recipe-photos/wm-macaron.webp": "fd137551c3f7",
"assets/recipe-photos/wm-madeleine-honey.webp": "ee4cfd39970e",
"assets/recipe-photos/wm-meringue.webp": "460cfff818cd",
"assets/recipe-photos/wm-milk-bread-egg.webp": "d6a21cb20977",
"assets/recipe-photos/wm-milk-bread-mini.webp": "861ce3f31eaf",
"assets/recipe-photos/wm-mocha-muffin.webp": "8a2fe453e3ca",
"assets/recipe-photos/wm-morning-roll-milk.webp": "99399c6f0028",
"assets/recipe-photos/wm-oatmeal-cookie.webp": "f7038baf6339",
"assets/recipe-photos/wm-olive-focaccia.webp": "12fea680c0d7",
"assets/recipe-photos/wm-pb-cookie.webp": "b2fee7579c58",
"assets/recipe-photos/wm-pecan-wholewheat.webp": "006692d3a425",
"assets/recipe-photos/wm-pie.webp": "b967a4fa4e54",
"assets/recipe-photos/wm-piped-cookie.webp": "4d290f16c931",
"assets/recipe-photos/wm-pound-mocha.webp": "88f00fea11ac",
"assets/recipe-photos/wm-pound-nut.webp": "2ed728f9ec39",
"assets/recipe-photos/wm-pumpkin-cheesecake.webp": "d8fb74b5354c",
"assets/recipe-photos/wm-pumpkin-dump.webp": "33d02ed78d29",
"assets/recipe-photos/wm-pumpkin-muffin.webp": "d08aa3962be2",
"assets/recipe-photos/wm-red-velvet-cupcake.webp": "cafe00119ebb",
"assets/recipe-photos/wm-roll-cake-orange.webp": "4bd5d877face",
"assets/recipe-photos/wm-roll-cake-straw.webp": "92a9dfb7dc72",
"assets/recipe-photos/wm-roll-cake.webp": "d60cb3d5ff11",
"assets/recipe-photos/wm-rusk-bite.webp": "7be9a114c91c",
"assets/recipe-photos/wm-rusk-cinnamon.webp": "be50c0342d1e",
"assets/recipe-photos/wm-rusk-honey.webp": "67562a9ec98c",
"assets/recipe-photos/wm-sable-choc.webp": "b64f879f8470",
"assets/recipe-photos/wm-sable-earl.webp": "fcfc7799923a",
"assets/recipe-photos/wm-sable.webp": "86085a8af354",
"assets/recipe-photos/wm-salt-bread-cheese.webp": "6d103002f655",
"assets/recipe-photos/wm-sausage-bread.webp": "a59a2a88648e",
"assets/recipe-photos/wm-savory-tart.webp": "9c3c2bc63334",
"assets/recipe-photos/wm-scone-almond.webp": "f38c4c217136",
"assets/recipe-photos/wm-scone-cream.webp": "5d9ec9b95fbd",
"assets/recipe-photos/wm-scone-olive.webp": "020a96244daf",
"assets/recipe-photos/wm-scone-raisin.webp": "b36d22a4e70a",
"assets/recipe-photos/wm-scone-yellow.webp": "2e41142e5ef0",
"assets/recipe-photos/wm-snowball-color.webp": "8163197fdb6b",
"assets/recipe-photos/wm-snowball.webp": "7fc2a0017936",
"assets/recipe-photos/wm-soboro.webp": "ae882a4aaddf",
"assets/recipe-photos/wm-sponge.webp": "78345d9469f2",
"assets/recipe-photos/wm-strawberry-cake.webp": "3a387bf7ac29",
"assets/recipe-photos/wm-strawberry-cookie.webp": "f8238bdc6747",
"assets/recipe-photos/wm-strawberry-tart.webp": "613dd026f409",
"assets/recipe-photos/wm-sugar-cookie.webp": "5152d0108fd5",
"assets/recipe-photos/wm-sweetpotato-cake.webp": "81368d6c3662",
"assets/recipe-photos/wm-sweetpotato-cookie.webp": "dcd9e1231dc7",
"assets/recipe-photos/wm-tiramisu.webp": "35366ed880fe",
"assets/recipe-photos/wm-wheat-muffin.webp": "71ba7d2c7220",
"assets/recipe-photos/wm-wholewheat.webp": "7a1f4d08543b"
};
const photoMap = new Map(Object.entries(PHOTOS).map(([name, hash]) => [new URL(name, self.location).href, hash]));
const baseUrl = url => url.split('?')[0];

self.addEventListener('install', event => {
  // 주소 뒤에 버전을 붙여 받아요. 막 공개했을 때 중간 서버에 남은 옛 파일이 새 버전에 섞이지 않게 해요.
  event.waitUntil(caches.open(CACHE).then(cache => Promise.all(PRECACHE.map(async url => {
    const response = await fetch(new Request(url + '?sw=' + VERSION, {cache: 'reload'}));
    if (!response.ok) throw new Error(url + ' ' + response.status);
    await cache.put(url, response);
  }))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('oven-spoon-') && key !== CACHE && key !== PHOTO_CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// 사진을 새 열쇠로 저장한 뒤에만 같은 경로의 옛 항목을 지워요
async function savePhoto(cache, response, base, key) {
  await cache.put(key, response.clone());
  for (const request of await cache.keys()) if (request.url !== key && baseUrl(request.url) === base) await cache.delete(request);
}

async function warmPhotos() {
  const cache = await caches.open(PHOTO_CACHE);
  for (const request of await cache.keys()) if (!photoMap.has(baseUrl(request.url))) await cache.delete(request);
  const missing = [];
  for (const [url, hash] of photoMap) {
    const key = `${url}?h=${hash}`;
    if (!(await cache.match(key))) missing.push([url, key]);
  }
  for (let i = 0; i < missing.length; i += 6) {
    await Promise.all(missing.slice(i, i + 6).map(async ([url, key]) => {
      try {
        const response = await fetch(url, {cache: 'no-cache'});
        if (response.ok) await savePhoto(cache, response, url, key);
      } catch (error) {}
    }));
  }
}

async function handlePhoto(request, url) {
  const cache = await caches.open(PHOTO_CACHE);
  const base = url.origin + url.pathname;
  const hash = photoMap.get(base);
  const key = hash ? `${base}?h=${hash}` : '';
  if (key) {
    const hit = await cache.match(key);
    if (hit) return hit;
  }
  try {
    const response = await fetch(request, {cache: 'no-cache'});
    if (response.ok) {
      if (key) await savePhoto(cache, response, base, key).catch(() => {});
      return response;
    }
    const old = await cache.match(base, {ignoreSearch: true});
    if (old) return old;
    return response;
  } catch (error) {
    const old = await cache.match(base, {ignoreSearch: true});
    if (old) return old;
    if (request.mode === 'navigate') return Response.error();
    // 첫 방문 때 브라우저가 따로 저장해 둔 사진이라도 보여 줘요
    return fetch(request, {cache: 'force-cache'});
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
      const privacy = url.pathname.endsWith('/privacy.html') && await cache.match('privacy.html');
      if (privacy) return privacy;
      const page = await cache.match('index.html') || await cache.match('./');
      if (page) return page;
    }
    const hit = await cache.match(request, {ignoreSearch: true});
    if (hit) return hit;
    if (url.pathname.includes('/assets/recipe-photos/')) return handlePhoto(request, url);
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
