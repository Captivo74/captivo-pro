/* push-pro.js — Notifications sur le téléphone pour les abonnés Captivo Pro
   Carte « Restez informé » en haut de « Mon espace ». Le panel admin envoie les messages (fonction send-push). */
(function () {
  'use strict';
  if (window.__cpPush) return; window.__cpPush = true;

  var FN = 'https://gpkbgvwnunzkrpbjpdzu.supabase.co/functions/v1/send-push';
  var GOLD = '#d6b678';
  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua);
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var supported = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, String(v)); } catch (e) { return null; } }
  function sb() { return window.sb || null; }
  function reg() { return navigator.serviceWorker.register('/sw.js').then(function () { return navigator.serviceWorker.ready; }); }
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  var keyP = null;
  function key() { return keyP || (keyP = fetch(FN).then(function (r) { return r.json(); }).then(function (j) { if (!j.publicKey) throw new Error('clé'); return j.publicKey; })); }

  function save(sub) {
    var c = sb(); if (!c) return Promise.reject(new Error('session'));
    return c.auth.getUser().then(function (u) {
      if (!u.data || !u.data.user) throw new Error('Connectez-vous d\'abord.');
      var j = sub.toJSON();
      return c.from('push_subscriptions').upsert({ user_id: u.data.user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, user_agent: ua.slice(0, 200), gone_at: null, last_error: null }, { onConflict: 'endpoint' })
        .then(function (r) { if (r.error) throw r.error; });
    });
  }
  function subscribe(silent) {
    return (silent ? Promise.resolve(Notification.permission) : Notification.requestPermission()).then(function (perm) {
      if (perm !== 'granted') throw new Error(perm === 'denied' ? 'denied' : 'dismissed');
      return Promise.all([reg(), key()]);
    }).then(function (a) {
      return a[0].pushManager.getSubscription().then(function (old) { return old || a[0].pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(a[1]) }); });
    }).then(function (sub) { return save(sub).then(function () { ls('cpp_push_want', '1'); }); });
  }
  function unsubscribe() {
    ls('cpp_push_want', null);
    return reg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return; var ep = s.endpoint;
      return s.unsubscribe().then(function () { var c = sb(); if (c) return c.from('push_subscriptions').delete().eq('endpoint', ep); });
    });
  }
  function state() {
    if (!supported) return Promise.resolve(ios && !standalone ? 'ios' : 'unsupported');
    if (Notification.permission === 'denied') return Promise.resolve('denied');
    return reg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (s) { save(s).catch(function () {}); return 'on'; }
      if (ls('cpp_push_want') === '1' && Notification.permission === 'granted') return subscribe(true).then(function () { return 'on'; }, function () { return 'off'; });
      return 'off';
    }).catch(function () { return 'off'; });
  }

  var css = document.createElement('style');
  css.textContent =
    '.cpp-push{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border:1px solid rgba(214,182,120,.45);border-radius:14px;padding:14px 16px;margin:0 0 16px;background:linear-gradient(120deg,#17140f,#0e0d0b)}' +
    '.cpp-push .ic{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(214,182,120,.14);color:' + GOLD + '}' +
    '.cpp-push .tx{flex:1 1 220px;min-width:0}.cpp-push b{display:block;font:400 1.05rem Georgia,serif;color:#f3eee6}.cpp-push span{display:block;font-size:.88rem;color:#a29b8b;margin-top:2px}' +
    '.cpp-push button{flex:none}.cpp-push .x{all:unset;cursor:pointer;color:#8f8674;font-size:20px;line-height:1;padding:4px 6px;border-radius:6px}.cpp-push .x:hover{color:' + GOLD + '}';
  document.head.appendChild(css);
  var BELL = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';

  function draw(box, st, err) {
    var t, d, btn = '';
    if (st === 'on') { t = 'Notifications activées ✓'; d = 'Vous recevrez sur cet appareil les nouveautés et annonces de Captivo Pro.'; btn = '<button type="button" class="btn ghost" data-a="off">Désactiver</button>'; }
    else if (st === 'ios') { t = 'Restez informé'; d = 'Sur iPhone : touchez Partager puis « Sur l\'écran d\'accueil », ouvrez Captivo Pro depuis l\'icône et activez les notifications ici.'; }
    else if (st === 'denied') { t = 'Notifications bloquées'; d = 'Autorisez-les dans les réglages de votre navigateur (et de l\'appli Captivo Pro si elle est installée), puis revenez ici.'; }
    else if (st === 'unsupported') { box.remove(); return; }
    else { t = 'Restez informé'; d = 'Recevez sur ce téléphone les nouveautés, mises à jour et annonces importantes de Captivo Pro. Pas de pub.'; btn = '<button type="button" class="btn" data-a="on">Activer</button>'; }
    if (err) d += '<br><span style="color:#ff8a80">' + err + '</span>';
    box.innerHTML = '<div class="ic">' + BELL + '</div><div class="tx"><b>' + t + '</b><span>' + d + '</span></div>' + btn +
      (st !== 'on' ? '<button type="button" class="x" data-a="hide" aria-label="Masquer">×</button>' : '');
  }
  function refresh(box, err) { state().then(function (s) { draw(box, s, err); }); }

  function mount() {
    if (ls('cpp_push_hide') === '1' && Notification && Notification.permission !== 'granted') return;
    var bn = document.getElementById('bn'); if (!bn || document.getElementById('cpp-push')) return;
    var box = document.createElement('div'); box.className = 'cpp-push'; box.id = 'cpp-push'; box.setAttribute('role', 'region'); box.setAttribute('aria-label', 'Notifications');
    bn.parentNode.insertBefore(box, bn.nextSibling);
    box.addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return; a = a.getAttribute('data-a');
      if (a === 'hide') { ls('cpp_push_hide', '1'); box.remove(); return; }
      var b = e.target; b.disabled = true;
      (a === 'on' ? subscribe(false) : unsubscribe()).then(function () { refresh(box); }, function (er) {
        var m = String(er && er.message || er);
        refresh(box, m === 'denied' ? '' : m === 'dismissed' ? 'Autorisation non donnée.' : 'Activation impossible pour le moment, réessayez.');
      });
    });
    refresh(box);
  }
  var tries = 0;
  (function wait() { var m = document.getElementById('main'); if (m && !m.hidden && sb()) mount(); else if (tries++ < 60) setTimeout(wait, 500); })();
})();
