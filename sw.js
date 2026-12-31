// Holt das verschlüsselte Paket, packt es mit dem Schlüssel dieses Geräts aus und liefert die App danach offline aus.
// Trainingsdaten liegen in IndexedDB „gym“ und werden hier nie angefasst.
const VERSION = '2.10.0', PAKET = 'paket-b6bafed9ee5e.bin', PREFIX = 'gym-app-', CACHE = PREFIX + VERSION + '-' + PAKET.slice(6, 18), BOX = 'gym-tor-' + PAKET, GATE = ['./', 'tor.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const TYPE = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8' };

const db = () => new Promise((ok, no) => { const r = indexedDB.open('gym-tor', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const kv = async (mode, f) => { const d = await db(); try { return await new Promise((ok, no) => { const t = d.transaction('k', mode), r = f(t.objectStore('k')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); }); } finally { d.close(); } };
const getKey = () => kv('readonly', (s) => s.get('key')), setKey = (k) => kv('readwrite', (s) => s.put(k, 'key'));
const unpacked = async () => (await caches.has(CACHE)) && !!(await (await caches.open(CACHE)).match('fertig'));

async function unpack(key) {
  if (await unpacked()) return;
  const res = await (await caches.open(BOX)).match(PAKET) || await fetch(PAKET, { cache: 'no-store' }); if (!res.ok) throw new TypeError('netz');
  const b = new Uint8Array(await res.arrayBuffer()), rsa = await crypto.subtle.importKey('pkcs8', key, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']), aes = await crypto.subtle.importKey('raw', await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, rsa, b.subarray(0, 384)), 'AES-GCM', false, ['decrypt']), zip = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(384, 396) }, aes, b.subarray(396));
  const all = new Uint8Array(await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(all.buffer).getUint32(0, true), index = JSON.parse(new TextDecoder().decode(all.subarray(4, 4 + n))), at = 4 + n;
  await caches.delete(CACHE); const c = await caches.open(CACHE);
  for (const [f, from, len] of index) await c.put(f, new Response(all.slice(at + from, at + from + len), { headers: { 'content-type': TYPE[f === './' ? 'html' : f.split('.').pop()] || 'application/octet-stream', 'content-length': String(len) } }));
  await c.put('fertig', new Response('1')); await caches.delete(BOX); // erst jetzt gilt sie als vollständig
}
self.addEventListener('install', (e) => e.waitUntil((async () => {
  // Alles oder nichts: Schlägt etwas fehl, bleibt die alte Version aktiv
  const box = await caches.open(BOX); await box.addAll([PAKET, ...GATE].map((f) => new Request(f, { cache: 'reload' })));
  const key = await getKey(); if (key) await unpack(key);
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const keep = [CACHE, BOX]; for (const k of await caches.keys()) if ((k.startsWith(PREFIX) || k.startsWith('gym-tor-')) && !keep.includes(k)) await caches.delete(k); await self.clients.claim();
})()));
self.addEventListener('message', (e) => {
  if (e.data === 'update') return self.skipWaiting(); const back = (x) => e.ports[0]?.postMessage(x);
  if (e.data === 'offen?') e.waitUntil(unpacked().then(async (x) => { if (x) return back('ja'); const k = await getKey(); if (!k) return back('nein'); await unpack(k); back('ja'); }).catch(() => back('nein')));
  else if (e.data?.key) e.waitUntil(unpack(e.data.key).then(() => setKey(e.data.key)).then(() => back('ja')).catch((x) => back(x instanceof TypeError ? 'netz' : 'fehler')));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith((async () => {
    const want = e.request.mode === 'navigate' ? './' : e.request, open = await unpacked(), hit = await (await caches.open(open ? CACHE : BOX)).match(want, { ignoreSearch: true });
    return hit || fetch(e.request);
  })());
});
