/* pwa-pro.js — Captivo Pro installable comme une appli
   Accueil : bouton doré « Installer l'appli » au centre de la barre du haut (sous la barre sur téléphone).
   Mon espace : petit bouton dans la barre du haut. */
(function () {
  'use strict';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;

  var css = document.createElement('style');
  css.textContent =
    'nav .w{position:relative}' +
    '.cp-inst{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:inline-flex;align-items:center;gap:10px;' +
      'padding:9px 18px 9px 10px;border-radius:999px;border:1px solid rgba(214,182,120,.65);background:linear-gradient(135deg,rgba(214,182,120,.18),rgba(214,182,120,.04));' +
      'color:#f3eee6;font:600 .9rem Manrope,system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 6px 24px rgba(0,0,0,.35),inset 0 0 0 1px rgba(255,255,255,.03);' +
      'animation:cpInstIn .5s ease both;transition:background .2s,transform .2s}' +
    '.cp-inst:hover{background:linear-gradient(135deg,rgba(214,182,120,.3),rgba(214,182,120,.08))}' +
    '.cp-inst:focus-visible{outline:2px solid #d6b678;outline-offset:3px}' +
    '.cp-inst .ic{width:28px;height:28px;border-radius:50%;background:#d6b678;color:#080807;display:flex;align-items:center;justify-content:center;flex:none}' +
    '.cp-inst small{display:block;font-weight:500;font-size:.72rem;color:#a29b8b;line-height:1.1}' +
    '.cp-inst b{display:block;font-weight:700;line-height:1.15}' +
    '@keyframes cpInstIn{from{opacity:0;transform:translate(-50%,-40%)}to{opacity:1;transform:translate(-50%,-50%)}}' +
    '@media (max-width:900px){.cp-inst{position:static;transform:none;display:flex;margin:6px auto 0;animation:none}' +
      '.cp-inst-wrap{display:flex;justify-content:center;padding:0 16px 10px}}' +
    '@media (prefers-reduced-motion:reduce){.cp-inst{animation:none}}';
  document.head.appendChild(css);

  var ICON = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M5 21h14"/></svg>';
  var dp = null, btn = null, wrap = null;

  function place() {
    if (btn) return btn;
    var navw = document.querySelector('nav .w');
    if (navw) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'cp-inst';
      btn.innerHTML = '<span class="ic">' + ICON + '</span><span><b>Installer l\'appli</b><small>Captivo Pro sur votre écran d\'accueil</small></span>';
      if (window.innerWidth <= 900) {
        wrap = document.createElement('div'); wrap.className = 'cp-inst-wrap'; wrap.appendChild(btn);
        navw.parentNode.parentNode.insertBefore(wrap, navw.parentNode.nextSibling);
      } else navw.appendChild(btn);
    } else {
      var host = document.querySelector('.top .who'); if (!host) return null;
      btn = document.createElement('button'); btn.type = 'button'; btn.textContent = 'Installer l\'appli'; btn.style.marginRight = '8px';
      host.insertBefore(btn, host.firstChild);
    }
    btn.hidden = true;
    btn.addEventListener('click', function () { if (!dp) return; dp.prompt(); dp.userChoice.then(function () { dp = null; hide(); }); });
    return btn;
  }
  function hide() { if (btn) btn.hidden = true; if (wrap) wrap.hidden = true; }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; var b = place(); if (b) { b.hidden = false; if (wrap) wrap.hidden = false; } });
  addEventListener('appinstalled', hide);
})();
