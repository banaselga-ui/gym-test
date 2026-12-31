// Passwortseite. Prüft das Passwort und gibt den Schlüssel an den Service Worker, der die App auspackt.
const LOCK = {"salt":"DSwTW2mJroFFlFpnpB9skA==","iv":"Hm3hYKeEeDp9LhKG","rounds":600000,"key":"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"}, $ = (i) => document.getElementById(i), raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const say = (t) => { $('msg').textContent = t; };
async function open(password) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password.trim().normalize('NFC')), 'PBKDF2', false, ['deriveKey']), kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: raw(LOCK.salt), iterations: LOCK.rounds }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: raw(LOCK.iv) }, kek, raw(LOCK.key)); // wirft bei falschem Passwort
}
const ask = (sw, msg) => new Promise((ok) => { const c = new MessageChannel(); c.port1.onmessage = (e) => ok(e.data); sw.postMessage(msg, [c.port2]); });
async function worker() {
  const reg = await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }); if (reg.waiting) reg.waiting.postMessage('update');
  await navigator.serviceWorker.ready; if (navigator.serviceWorker.controller) return navigator.serviceWorker.controller;
  return new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', () => ok(navigator.serviceWorker.controller), { once: true }));
}
(async () => {
  if (!('serviceWorker' in navigator) || !crypto.subtle || typeof DecompressionStream === 'undefined') { $('b').textContent = 'Öffnen'; return say('Dieser Browser ist zu alt oder im privaten Modus. Öffne die Seite in Safari.'); }
  let sw; try { sw = await worker(); } catch { $('b').textContent = 'Öffnen'; return say('Keine Verbindung. Prüf dein Internet und lade die Seite neu.'); }
  if (await ask(sw, 'offen?') === 'ja') return location.reload();
  if (/iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches) $('tip').hidden = false;
  // Der Knopf bleibt gesperrt, bis alles bereit ist: Ein zu früher Tipp ginge sonst verloren
  $('f').addEventListener('submit', async (e) => {
    e.preventDefault(); if ($('b').disabled) return; $('b').disabled = true; say(''); $('b').textContent = 'Wird geöffnet …';
    let key = null; try { key = await open($('p').value); } catch { /* falsches Passwort */ }
    const r = key ? await ask(sw, { key }) : 'falsch';
    if (r === 'ja') return location.reload();
    say(r === 'falsch' ? 'Das Passwort stimmt nicht. Achte auf Groß- und Kleinschreibung.' : r === 'netz' ? 'Keine Verbindung. Prüf dein Internet und versuch es nochmal.' : 'Das hat nicht geklappt. Lade die Seite neu und versuch es nochmal.'); $('b').disabled = false; $('b').textContent = 'Öffnen'; $('p').select();
  });
  $('b').disabled = false; $('b').textContent = 'Öffnen';
})();
