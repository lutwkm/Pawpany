// Pawpany 波伴你 © 2026 Lu Studio — keeps the game on the phone so that it opens at once, always in its newest version, and lets a word from the pet reach the phone
const BOX = 'pawpany-game', KEY = './__game', HTML = 'text/html; charset=utf-8', tagOf = r => r.headers.get('etag') || r.headers.get('last-modified') || '', bare = s => (s || '').replace(/^W\//, '');
const modOf = r => r.headers.get('last-modified') || '';
const keep = async r => { const t = tagOf(r), m = modOf(r), b = await r.blob(); if (b.size > 1e6) await (await caches.open(BOX)).put(KEY, new Response(b, { headers: { 'Content-Type': HTML, 'X-Tag': t, 'X-Mod': m } })); };
const kept = async () => { try { return await (await caches.open(BOX)).match(KEY); } catch (e) { return null; } };
// what comes from the net goes straight on to the screen, piece by piece, and a copy is put by at the same time
const fresh = async (e, q) => { const r = await (q ? fetch('./', { cache: 'no-cache' }) : fetch(e.request)); if (!r.ok) throw 0; e.waitUntil(keep(r.clone()).catch(() => {})); return r; };
// is there a newer one? a short question before the game opens. No answer in time, or no net: the phone's own copy
const newer = async c => { const h = await Promise.race([fetch('./', { method: 'HEAD', cache: 'no-store' }), new Promise((_, n) => setTimeout(n, 3000))]); if (!h || !h.ok) return false; const t = bare(tagOf(h)), m = modOf(h); return !!t && t !== bare(c.headers.get('X-Tag')) && !(m && m === c.headers.get('X-Mod')); };
const open1 = async e => { const c = await kept(); if (!c) return fresh(e); try { if (await newer(c)) return await fresh(e, 1); } catch (x) {} return c; };
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => { const u = new URL(e.request.url), s = new URL(self.registration.scope); if (e.request.mode !== 'navigate' || u.origin !== s.origin || u.pathname !== s.pathname && u.pathname !== s.pathname + 'index.html') return; e.respondWith(open1(e).catch(() => fetch(e.request))); });
self.addEventListener('push', e => { let m = {}; try { m = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(m.t || 'Pawpany', { body: m.b || '……', icon: 'icon.png', tag: m.k || 'pet', renotify: true })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(q => 'focus' in q); return c ? c.focus() : self.clients.openWindow('./'); })); });
