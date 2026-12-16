/* pwa-pro.js — Captivo Pro installable comme une appli (bouton « Installer l'appli ») */
(function () {
  'use strict';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(function () {});
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var dp = null, btn = null;
  function place() {
    if (btn) return btn;
    var host = document.querySelector('nav .navb') || document.querySelector('.top .who');
    if (!host) return null;
    btn = document.createElement(host.classList.contains('navb') ? 'a' : 'button');
    btn.href = '#'; btn.type = 'button'; btn.textContent = 'Installer l\'appli'; btn.hidden = true;
    btn.className = host.classList.contains('navb') ? 'lnk' : '';
    btn.style.marginRight = host.classList.contains('navb') ? '0' : '8px';
    host.insertBefore(btn, host.firstChild);
    btn.addEventListener('click', function (e) { e.preventDefault(); if (!dp) return; dp.prompt(); dp.userChoice.then(function () { dp = null; btn.hidden = true; }); });
    return btn;
  }
  addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); dp = e; var b = place(); if (b) b.hidden = false; });
  addEventListener('appinstalled', function () { if (btn) btn.hidden = true; });
})();
