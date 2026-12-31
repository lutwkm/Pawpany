// Pawpany 波伴你 © 2026 Lu Studio — keeps the game on the phone so that it opens at once, and lets a word from the pet reach the phone
const BOX = 'pawpany-game', KEY = './__game', HTML = 'text/html; charset=utf-8', tagOf = r => r.headers.get('etag') || r.headers.get('last-modified') || '', bare = s => (s || '').replace(/^W\//, '');
const keep = async r => { const t = tagOf(r), b = await r.blob(); if (b.size > 1e6) await (await caches.open(BOX)).put(KEY, new Response(b, { headers: { 'Content-Type': HTML, 'X-Tag': t } })); };
const kept = async () => { try { return await (await caches.open(BOX)).match(KEY); } catch (e) { return null; } };
// what comes from the net goes straight on to the screen, piece by piece, and a copy is put by at the same time
const fresh = async e => { const r = await fetch(e.request); if (r.ok) e.waitUntil(keep(r.clone()).catch(() => {})); return r; };
// the game always opens at once out of the phone's own copy; whether there is a newer one is asked when it is long open, and that one is there the next time
const wait = t => new Promise(q => setTimeout(q, t)), look = async c => { await wait(7000); const h = await fetch('./', { method: 'HEAD', cache: 'no-store' }), n = h.ok ? tagOf(h) : ''; if (!n || bare(n) === bare(c)) return; const r = await fetch('./', { cache: 'no-cache' }); if (r.ok) await keep(r); };
const open1 = async e => { const c = await kept(); if (!c) return fresh(e); e.waitUntil(look(c.headers.get('X-Tag')).catch(() => {})); return c; };
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url), s = new URL(self.registration.scope); if (e.request.mode !== 'navigate' || u.origin !== s.origin || u.pathname !== s.pathname && u.pathname !== s.pathname + 'index.html') return; e.respondWith(open1(e).catch(() => fetch(e.request))); });
self.addEventListener('push', e => { let m = {}; try { m = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(m.t || 'Pawpany', { body: m.b || '……', icon: 'icon.png', tag: m.k || 'pet', renotify: true })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(q => 'focus' in q); return c ? c.focus() : self.clients.openWindow('./'); })); });
