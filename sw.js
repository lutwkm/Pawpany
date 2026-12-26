// Pawpany 波伴你 © 2026 Lu Studio — only here so that a word from the pet can reach the phone; it keeps no copy of the game
self.addEventListener('install', () => self.skipWaiting()); self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => { let m = {}; try { m = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(m.t || 'Pawpany', { body: m.b || '……', icon: 'icon.png', tag: m.k || 'pet', renotify: true })); });
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const c = L.find(q => 'focus' in q); return c ? c.focus() : self.clients.openWindow('./'); })); });
