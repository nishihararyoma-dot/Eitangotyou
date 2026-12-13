const CACHE = 'vocab-v9';
const ASSETS = [
  './', './index.html', './style.css',
  './core.js', './tts.js', './progress.js', './modes_extra.js', './levels.js',
  './games.js', './exam.js', './shop.js', './pets.js', './pets.png', './weapons.png', './app.js',
  './data.js', './data2.js', './manifest.json', './icon.png'
];

// 1つでも見つからないファイルがあっても、残りは保存する
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 常に最新を取りに行く。オフラインのときだけ保存済みを使う
self.addEventListener('fetch', e => {
  e.respondWith(
    fetch(e.request, { cache: 'no-store' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request))
  );
});
