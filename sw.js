'use strict';
// Версия кэша. Должна совпадать с версией в version.js: браузер замечает
// обновление service worker только по изменению этого файла.
const VERSION = '7.4.2';
const prefix = 'zagotovki:' + self.registration.scope + ':';
const current = prefix + VERSION;
const files = [
  "./",
  "./index.html",
  "./version.js",
  "./base.css",
  "./style.css",
  "./recipes-ui.css",
  "./cooking.css",
  "./home-ui.css",
  "./tutorial.css",
  "./winter.css",
  "./studio.js",
  "./polish.js",
  "./redesign.js",
  "./art-index.js",
  "./inventory-74.js",
  "./inventory-74.css",
  "./app.js",
  "./manifest.webmanifest",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./assets/fonts/Manrope_400Regular.ttf",
  "./assets/fonts/Manrope_700Bold.ttf",
  "./assets/art/award.webp",
  "./assets/art/cover-0.webp",
  "./assets/art/cover-1.webp",
  "./assets/art/cover-2.webp",
  "./assets/art/cover-3.webp",
  "./assets/art/cover-4.webp",
  "./assets/art/cover-5.webp",
  "./assets/art/cover-6.webp",
  "./assets/art/cover-7.webp",
  "./assets/art/cover-8.webp",
  "./assets/art/cover-9.webp",
  "./assets/art/cover-extra-0.webp",
  "./assets/art/cover-extra-1.webp",
  "./assets/art/cover-extra-10.webp",
  "./assets/art/cover-extra-11.webp",
  "./assets/art/cover-extra-2.webp",
  "./assets/art/cover-extra-3.webp",
  "./assets/art/cover-extra-4.webp",
  "./assets/art/cover-extra-5.webp",
  "./assets/art/cover-extra-6.webp",
  "./assets/art/cover-extra-7.webp",
  "./assets/art/cover-extra-8.webp",
  "./assets/art/cover-extra-9.webp",
  "./assets/art/cover-extra-drink.webp",
  "./assets/art/cover-neutral.webp",
  "./assets/art/dish-beanwrap.webp",
  "./assets/art/dish-chunky.webp",
  "./assets/art/dish-eggwrap.webp",
  "./assets/art/dish-lasagna.webp",
  "./assets/art/dish-muffins.webp",
  "./assets/art/dish-oats.webp",
  "./assets/art/dish-pancakes.webp",
  "./assets/art/dish-quesadilla.webp",
  "./assets/art/dish-sauce.webp",
  "./assets/art/dish-soup.webp",
  "./assets/art/dish-syr.webp",
  "./assets/art/dish-turkey.webp",
  "./assets/art/freezer.webp",
  "./assets/art/pet-cap-talk-chef.webp",
  "./assets/art/pet-cap-talk-scarf.webp",
  "./assets/art/pet-cap-talk-winter.webp",
  "./assets/art/pet-cap-talk-baker.webp",
  "./assets/art/pet-peng-talk-chef.webp",
  "./assets/art/pet-peng-talk-scarf.webp",
  "./assets/art/pet-peng-talk-winter.webp",
  "./assets/art/pet-peng-talk-baker.webp",
  "./assets/art/pet-panda-talk-chef.webp",
  "./assets/art/pet-panda-talk-scarf.webp",
  "./assets/art/pet-panda-talk-winter.webp",
  "./assets/art/pet-panda-talk-baker.webp",
  "./assets/art/guide-freezer.webp",
  "./assets/art/notebook.webp",
  "./assets/art/pet-cap-base.webp",
  "./assets/art/pet-cap-talk.webp",
  "./assets/art/pet-cap-chef.webp",
  "./assets/art/pet-cap-scarf.webp",
  "./assets/art/pet-cap-winter.webp",
  "./assets/art/pet-panda-base.webp",
  "./assets/art/pet-panda-talk.webp",
  "./assets/art/pet-panda-chef.webp",
  "./assets/art/pet-panda-scarf.webp",
  "./assets/art/pet-panda-winter.webp",
  "./assets/art/pet-peng-base.webp",
  "./assets/art/pet-peng-talk.webp",
  "./assets/art/pet-peng-chef.webp",
  "./assets/art/pet-peng-scarf.webp",
  "./assets/art/pet-peng-winter.webp",
  "./assets/art/plan-evening.webp",
  "./assets/art/plan-morning.webp",
  "./assets/art/season.webp",
  "./assets/art/event-bg.webp",
  "./assets/art/event-drink-apple.webp",
  "./assets/art/event-drink-chai.webp",
  "./assets/art/event-drink-chocolate.webp",
  "./assets/art/event-drink-ginger.webp",
  "./assets/art/event-drink-sea.webp",
  "./assets/art/event-outfit-cap.webp",
  "./assets/art/event-outfit-peng.webp",
  "./assets/art/event-outfit-panda.webp",
  "./assets/art/event-pet-cap.webp",
  "./assets/art/event-pet-panda.webp",
  "./assets/art/event-pet-peng.webp",
  "./assets/art/event-title.webp"
];
const urls = new Set(files.map((name) => new URL(name, self.registration.scope).href));

self.addEventListener('install', (event) =>
  event.waitUntil(
    caches
      .open(current)
      .then((cache) => cache.addAll(files.map((name) => new Request(name, { cache: 'reload' }))))
  )
);

self.addEventListener('activate', (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== current) await caches.delete(key);
      }
      await self.clients.claim();
    })()
  )
);

// Новая версия не подменяет открытое приложение сама: страница показывает
// баннер и присылает это сообщение только после согласия пользователя.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  const url = new URL(request.url);
  url.search = '';
  if (request.method !== 'GET' || !urls.has(url.href)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(current);
      return (await cache.match(url.href)) || fetch(request);
    })()
  );
});
