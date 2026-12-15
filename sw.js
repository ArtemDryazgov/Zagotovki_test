'use strict';
// Версия кэша. Должна совпадать с версией в version.js: браузер замечает
// обновление service worker только по изменению этого файла.
const VERSION = '7.1.0';
const prefix = 'zagotovki:' + self.registration.scope + ':';
const current = prefix + VERSION;
const files = [
  './',
  './index.html',
  './version.js',
  './base.css',
  './style.css',
  './studio.js',
  './polish.js',
  './app.js',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png'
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
