const cacheName = '9910-iphone-4319969f31a6';
const home = new URL('./', self.registration.scope).href;
const assets = ["./", "./app.js", "./browse.css", "./browse.js", "./icon.png", "./index.html", "./manifest.webmanifest", "./media/0592203eb06a09f6.webp", "./media/180e311c4313c7b3.webp", "./media/1a1ff52d498ccdf3.webp", "./media/2786f60efb623bd3.webp", "./media/39249541b451cf0b.webp", "./media/3f00fa4fcbdc1b57.jpg", "./media/43ded4872e9a333a.webp", "./media/4ad19dc7ff8f09a7.webp", "./media/6a442d605f1489ec.webp", "./media/8da82b87b071ab5a.webp", "./media/98aa7a156a7977a8.webp", "./media/a2861684934f3e9d.webp", "./media/bc4b051be236ddfc.webp", "./media/c88466d626181b4c.webp", "./media/d870abdeaf89a349.webp", "./media/e2bc9737f9e211c0.webp", "./media/efa56abdf8a19074.webp", "./museum-collections-archive.html", "./museum-collections-museum.html", "./museum-collections.html", "./museum-record-adm-2026-00010.html", "./museum-record-adm-2026-00012.html", "./museum-record-adm-2026-00013.html", "./museum-record-adm-2026-00014.html", "./museum-record-adm-2026-00015.html", "./museum-record-adm-2026-00016.html", "./museum-record-adm-2026-00020.html", "./museum-record-adm-2026-00021.html", "./museum-record-adm-2026-00022.html", "./museum-record-adm-2026-00023.html", "./museum-record-adm-2026-00025.html", "./museum-record-adm-2026-00028.html", "./museum-record-adm-2026-00029.html", "./museum-record-adm-2026-00030.html", "./museum-record-adm-2026-00031.html", "./museum-record-adm-2026-00032.html", "./museum-record-adm-2026-00035.html", "./museum-record-adm-2026-00036.html", "./museum-record-adm-2026-00037.html", "./museum-record-adm-2026-00038.html", "./museum.html", "./preview.css", "./records.html", "./shelf.html", "./style.css"];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(assets.map(path => new Request(new URL(path, home), {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith('9910-iphone-') && key !== cacheName) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(home)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(event.request, {ignoreSearch:true}) || fetch(event.request);
  })());
});
