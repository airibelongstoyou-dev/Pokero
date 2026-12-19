const CACHE_NAME = 'pokerogue-mini-v11';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './game.js',
  './manifest.json',
  './assets/background/title.png',
  './assets/background/starter.png',
  './assets/background/battle.png',
  './assets/background/battle_volcano.png',
  './assets/background/battle_space.png',
  './assets/pikachu/00.png',
  './assets/charmander/00.png',
  './assets/squirtle/00.png',
  './assets/bulbasaur/00.png',
  './assets/enemy/00.png',
  './assets/skills/thunder/00.png',
  './assets/skills/fire/00.png',
  './assets/skills/water/00.png',
  './assets/skills/leaf/00.png',
  './assets/skills/slash/00.png',
  './assets/skills/debuff/00.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((res) => res || fetch(e.request))
  );
});
