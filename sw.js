'use strict';
// 인터넷이 되면 늘 새 파일을 받고, 안 되면 받아 둔 파일로 켠다
const BOX = 'naru-6', FILES = ['./', 'index.html', 'css/style.css', 'font/Galmuri14.woff2', 'manifest.webmanifest', 'icons/icon-192.png', ...['config', 'data', 'data2', 'data3', 'data4', 'data5', 'art', 'art2', 'art3', 'art4', 'art5', 'world', 'game', 'extra', 'auto', 'regions', 'fest', 'gfx', 'render', 'audio', 'life', 'ui', 'shop', 'ui2', 'net', 'ui3', 'ui4', 'title', 'main', 'fog', 'coop', 'ui5', 'app'].map(n => `js/${n}.js`)];
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(BOX).then(c => c.addAll(FILES))); });
addEventListener('activate', e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith('naru-') && k !== BOX).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(BOX).then(b => b.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))); });
