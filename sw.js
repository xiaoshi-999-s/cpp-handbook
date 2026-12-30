// C++ 学习笔记 PWA 离线缓存服务（网络优先 + 离线无缝兜底，支持手机/平板断网完整复习）
const CACHE_NAME = 'cpp-notebook-pwa-v3';
const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/curriculum-registry.js',
  './js/data/ch01-03.js',
  './js/data/ch04-05.js',
  './js/data/ch06-07.js',
  './js/data/ch08-10.js',
  './js/data/ch11-13.js',
  './js/data/ch14-16.js',
  './js/highlighter.js',
  './js/app.js',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Network-First：联网时总是优先获取最新版并静默刷新缓存；断网时直接从离线缓存秒开！
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return resp;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('./index.html')))
  );
});
