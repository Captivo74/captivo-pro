/* sw.js — Captivo Pro : appli installable + notifications sur le téléphone */
const CACHE = 'cpro-v1';
const PUSH_FN = 'https://gpkbgvwnunzkrpbjpdzu.supabase.co/functions/v1/send-push';
const OFFLINE = ['/app/', '/assets/app.css', '/assets/logo.svg', '/assets/icon-192.png'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(OFFLINE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Réseau d'abord (toujours la dernière version), copie de secours si hors ligne
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then((c) => c.put(r, cp)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(r).then((m) => m || (r.mode === 'navigate' ? caches.match(u.pathname.startsWith('/admin') ? '/admin/' : '/app/') : undefined))));
});

// Notification reçue
self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { title: 'Captivo Pro', body: event.data ? event.data.text() : '' }; }
  event.waitUntil(self.registration.showNotification(d.title || 'Captivo Pro', {
    body: d.body || '', icon: '/assets/icon-192.png', badge: '/assets/badge-96.png',
    data: { url: d.url || '/app/' }, tag: 'cpro-' + Date.now()
  }));
});

// Clic sur la notification : ouvre (ou réutilise) l'onglet Captivo Pro
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.url) || '/app/', self.location.origin).href;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url.startsWith(self.location.origin) && 'focus' in c) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});

// Abonnement renouvelé par le navigateur : on prévient le serveur
self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil((async () => {
    const old = event.oldSubscription;
    let sub = event.newSubscription;
    if (!sub) {
      let key = old && old.options && old.options.applicationServerKey;
      if (!key) { try { key = (await (await fetch(PUSH_FN)).json()).publicKey; } catch (e) {} }
      if (!key) return;
      try { sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); } catch (e) { return; }
    }
    if (!old || !old.endpoint) return;
    try { await fetch(PUSH_FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'resub', old: old.endpoint, sub: sub.toJSON() }) }); } catch (e) {}
  })());
});
