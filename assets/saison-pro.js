/* Captivo Pro — habillage de saison (adapté de captivo.fr) (Noël puis Nouvel An).
   Ajout par-dessus le site : ne modifie aucun fichier ni aucune fonction existante.
   Calendrier automatique (heure de Paris) :
     - Noël      : du 1er au 26 décembre inclus
     - Nouvel An : du 27 décembre au 31 janvier inclus (compte à rebours jusqu'au 1er janvier, puis « Bonne année »)
     - le reste de l'année : rien ne s'affiche
   Aperçu forcé : ajouter ?theme=noel ou ?theme=nouvelan à l'adresse. */
(function () {
  'use strict';
  if (window.__captivoProSaison) return; window.__captivoProSaison = true;

  // ---------- Choix du thème ----------
  var forced = (location.search.match(/[?&]theme=(noel|nouvelan|aucun)/) || [])[1];
  function parisDate() {
    try {
      var p = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = parseInt(x.value, 10); }); return o;
    } catch (e) { var d = new Date(); return { year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() }; }
  }
  var d = parisDate(), theme = null;
  if (d.month === 12 && d.day <= 26) theme = 'noel';
  else if ((d.month === 12 && d.day >= 27) || d.month === 1) theme = 'nouvelan';
  if (forced) theme = forced === 'aucun' ? null : forced;
  if (!theme) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobile = window.innerWidth < 700;
  var GOLD = '#d6b678';
  var MAX = !/[?&]deco=sobre/.test(location.search);

  function css(t) { var s = document.createElement('style'); s.textContent = t; document.head.appendChild(s); }
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (html) e.innerHTML = html; return e; }
  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }

  css('.cs-layer{position:fixed;inset:0;pointer-events:none;z-index:9990}' +
      '.cs-canvas{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9991}' +
      '@media print{.cs-layer,.cs-canvas,.cs-deco{display:none!important}}');

  // ---------- Particules (neige ou confettis) ----------
  function particles(kind) {
    if (reduce) return;
    var c = el('canvas', { 'class': 'cs-canvas', 'aria-hidden': 'true' }); document.body.appendChild(c);
    var x = c.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), P = [];
    function size() { W = innerWidth; H = innerHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    size(); addEventListener('resize', size);
    var n = kind === 'snow' ? (mobile ? 55 : 120) * (MAX ? 2 : 1) : (mobile ? 40 : 90);
    var cols = kind === 'snow' ? ['255,255,255', '255,255,255', '239,233,223', '214,182,120'] : ['214,182,120', '240,217,166', '255,255,255', '185,150,90', '231,196,128'];
    function spawn(top) {
      return { x: Math.random() * W, y: top ? -10 - Math.random() * 40 : Math.random() * H, r: kind === 'snow' ? 1 + Math.random() * 2.6 : 2 + Math.random() * 3,
        vy: kind === 'snow' ? .35 + Math.random() * .9 : .7 + Math.random() * 1.2, vx: -.3 + Math.random() * .6, ph: Math.random() * 6.3,
        rot: Math.random() * 6.3, vr: -.08 + Math.random() * .16, c: cols[(Math.random() * cols.length) | 0], a: .45 + Math.random() * .5, cr: kind === 'snow' && Math.random() < .12 };
    }
    for (var i = 0; i < n; i++) P.push(spawn(false));
    var last = 0;
    function frame(t) {
      requestAnimationFrame(frame);
      if (document.hidden || t - last < 30) return; last = t;
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i]; p.ph += .02; p.y += p.vy; p.x += p.vx + Math.sin(p.ph) * (kind === 'snow' ? .4 : .6); p.rot += p.vr;
        if (p.y > H + 12) P[i] = spawn(true);
        x.globalAlpha = p.a; x.fillStyle = 'rgba(' + p.c + ',1)';
        if (kind === 'snow' && p.cr) {
          x.save(); x.translate(p.x, p.y); x.rotate(p.rot * .3); x.strokeStyle = 'rgba(' + p.c + ',1)'; x.lineWidth = 1; x.beginPath();
          for (var k = 0; k < 6; k++) { var a = k * 1.0472, R = p.r * 2.6; x.moveTo(0, 0); x.lineTo(Math.cos(a) * R, Math.sin(a) * R);
            x.moveTo(Math.cos(a) * R * .55, Math.sin(a) * R * .55); x.lineTo(Math.cos(a + .5) * R * .85, Math.sin(a + .5) * R * .85);
            x.moveTo(Math.cos(a) * R * .55, Math.sin(a) * R * .55); x.lineTo(Math.cos(a - .5) * R * .85, Math.sin(a - .5) * R * .85); }
          x.stroke(); x.restore();
        }
        else if (kind === 'snow') { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
        else { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.fillRect(-p.r, -p.r * .45, p.r * 2, p.r * .9 * Math.abs(Math.cos(p.ph * 2)) + .4); x.restore(); }
      }
      x.globalAlpha = 1;
    }
    requestAnimationFrame(frame);
  }

  // ---------- NOËL ----------
  function noel() {
    css(
      // guirlande
      '.cs-garland{position:absolute;left:0;right:0;bottom:-30px;height:34px;z-index:5;pointer-events:none}' +
      '.cs-garland svg{width:100%;height:34px;display:block}' +
      '.cs-bulb{animation:csTw 2.4s ease-in-out infinite}' +
      '@keyframes csTw{0%,100%{opacity:1}50%{opacity:.35}}' +
      // bonnet sur le logo
      'nav .cs-logo{position:relative;display:inline-block}' +
      '.cs-hat{position:absolute;left:-14px;top:-17px;width:34px;height:30px;transform:rotate(-18deg);pointer-events:none}' +
      // ruban « Joyeux Noël » dans le hero
      '.cs-ribbon{display:flex;width:fit-content;align-items:center;gap:12px;margin:0 auto 18px;padding:9px 20px;border:1px solid rgba(214,182,120,.45);' +
        'font:500 12px/1 Cinzel,serif;letter-spacing:.32em;text-transform:uppercase;color:' + GOLD + ';background:rgba(120,20,30,.18)}' +
      '.cs-ribbon i{font-style:normal;color:#b3242f}' +
      '.hero .prestige-emblem{position:relative}' +
      // neige posée
      '.cs-cap{position:relative}' +
      '.cs-cap::before{content:"";position:absolute;left:-2px;right:-2px;top:-7px;height:12px;pointer-events:none;z-index:2;' +
        'background:radial-gradient(ellipse 10px 7px at 8% 100%,#fff 60%,transparent 62%),radial-gradient(ellipse 16px 8px at 22% 100%,#fff 60%,transparent 62%),' +
        'radial-gradient(ellipse 12px 7px at 40% 100%,#fff 60%,transparent 62%),radial-gradient(ellipse 18px 9px at 60% 100%,#fff 60%,transparent 62%),' +
        'radial-gradient(ellipse 11px 7px at 78% 100%,#fff 60%,transparent 62%),radial-gradient(ellipse 15px 8px at 94% 100%,#fff 60%,transparent 62%);' +
        'filter:drop-shadow(0 1px 1px rgba(0,0,0,.25));opacity:.95}' +
      // traîneau
      '.cs-sleigh{position:fixed;top:84px;left:-330px;width:300px;height:85px;z-index:9993;pointer-events:none;opacity:0}' +
      '.cs-sleigh.go{animation:csFly 10s linear forwards}' +
      '.cs-sleigh svg{width:100%;height:100%;overflow:visible;animation:csBob 1.6s ease-in-out infinite;filter:drop-shadow(0 0 6px rgba(214,182,120,.35))}' +
      '@keyframes csBob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-5px) rotate(1deg)}}' +
      '.cs-trail{animation:csTw .9s ease-in-out infinite}.cs-nose{animation:csTw 1.2s ease-in-out infinite}' +
      '@media(max-width:700px){.cs-sleigh{width:210px;height:60px;left:-230px;top:96px}}' +
      '@keyframes csFly{0%{transform:translate(0,0);opacity:0}6%{opacity:1}50%{transform:translate(calc(50vw + 165px),-24px)}94%{opacity:1}100%{transform:translate(calc(100vw + 660px),8px);opacity:0}}' +
      // sol enneigé au-dessus du pied de page
      'footer{position:relative}' +
      '.cs-ground{position:absolute;left:0;right:0;top:-26px;height:28px;pointer-events:none}' +
      '.cs-ground svg{width:100%;height:28px;display:block}'
      +'.cs-countdown{display:block;margin:-6px auto 20px;text-align:center;font:italic 400 17px/1.2 "Playfair Display",serif;color:#efe9df}' +
      '.cs-countdown b{color:' + GOLD + ';font-weight:400}' +
      '.prestige-emblem .cs-wreath{position:absolute;left:50%;top:50%;width:168px!important;height:168px!important;border:0!important;background:none!important;transform:translate(-50%,-50%);pointer-events:none;z-index:-1}' +
      '.prestige-emblem .cs-wreath svg{width:100%;height:100%;overflow:visible}' +
      '.cs-berry{animation:csTw 3s ease-in-out infinite}' +
      '.cs-orn{position:absolute;top:0;width:34px;pointer-events:none;z-index:2;transform-origin:50% 0;animation:csSwing 4.5s ease-in-out infinite}' +
      '.cs-orn svg{display:block;width:34px;overflow:visible}' +
      '@keyframes csSwing{0%,100%{transform:rotate(4deg)}50%{transform:rotate(-4deg)}}' +
      '.cs-gift{position:absolute;top:-16px;right:18px;width:46px;height:34px;pointer-events:none;z-index:3}' +
      '.cs-gift svg{width:100%;height:100%;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}' +
      '.cs-glow{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(40% 50% at 0% 10%,rgba(179,36,47,.14),transparent 70%),radial-gradient(40% 50% at 100% 10%,rgba(47,107,69,.14),transparent 70%)}' +
      '.cs-trees{position:absolute;left:0;right:0;top:-62px;height:52px;pointer-events:none}' +
      '.cs-trees svg{width:100%;height:52px;display:block}' +
      '@media(max-width:700px){.cs-countdown{font-size:15px}.cs-gift{right:12px}.cs-trees{top:-58px;height:52px}}'
    );

    ready(function () {
      // guirlande dorée avec ampoules
      var g = el('div', { 'class': 'cs-garland cs-deco', 'aria-hidden': 'true' });
      var w = 1600, seg = 8, path = 'M0,6', bulbs = '';
      for (var i = 0; i < seg; i++) { var x0 = i * w / seg, x1 = (i + 1) * w / seg; path += ' Q' + (x0 + x1) / 2 + ',22 ' + x1 + ',6'; }
      var colors = [GOLD, '#b3242f', '#f3eee6', GOLD, '#2f6b45'];
      for (var j = 0; j < 40; j++) {
        var t = (j + .5) / 40, xx = t * w, k = (t * seg) % 1, yy = 6 + 16 * 4 * k * (1 - k) * .5 + 0;
        bulbs += '<g class="cs-bulb" style="animation-delay:' + ((j * .37) % 2.4).toFixed(2) + 's"><rect x="' + (xx - 1.6) + '" y="' + (yy - 1) + '" width="3.2" height="3" fill="#8f8674"/>' +
          '<ellipse cx="' + xx + '" cy="' + (yy + 6) + '" rx="3.6" ry="5" fill="' + colors[j % colors.length] + '"/></g>';
      }
      g.innerHTML = '<svg viewBox="0 0 1600 34" preserveAspectRatio="none"><path d="' + path + '" fill="none" stroke="' + GOLD + '" stroke-width="1.4" opacity=".8"/>' + bulbs + '</svg>';
      var hd = document.querySelector('nav'); if (hd) { if (getComputedStyle(hd).position === 'static') hd.style.position = 'relative'; hd.appendChild(g); } else document.body.appendChild(g);

      // bonnet de Noël sur le logo du haut
      var logo = document.querySelector('nav .cs-logo');
      if (logo) logo.appendChild(el('span', { 'class': 'cs-hat cs-deco', 'aria-hidden': 'true' },
        '<svg viewBox="0 0 34 30"><path d="M4 24 C8 10 18 3 28 6 C24 10 23 16 24 24 Z" fill="#b3242f"/><rect x="2" y="21" width="24" height="7" rx="3.5" fill="#f3eee6"/><circle cx="29" cy="6" r="4" fill="#f3eee6"/></svg>'));

      // ruban « Joyeux Noël » au-dessus du titre
      var eb = document.querySelector('.hero .eyebrow');
      if (eb) { var r = el('div', { 'class': 'cs-ribbon cs-deco' }, '<i>✦</i> Joyeux Noël <i>✦</i>'); eb.parentNode.insertBefore(r, eb); }

      // neige posée sur les cartes et boutons
      var caps = document.querySelectorAll('.price, .hrs');
      for (var c = 0; c < caps.length; c++) caps[c].classList.add('cs-cap');

      // sol enneigé au-dessus du pied de page
      var f = document.querySelector('footer');
      if (f) f.appendChild(el('div', { 'class': 'cs-ground cs-deco', 'aria-hidden': 'true' },
        '<svg viewBox="0 0 1600 28" preserveAspectRatio="none"><path d="M0,28 L0,14 C120,4 260,18 400,12 S660,4 800,13 S1060,18 1200,10 S1480,6 1600,14 L1600,28 Z" fill="#f3eee6"/></svg>'));

      // compte à rebours jusqu'à Noël sous le ruban
      var r0 = document.querySelector('.cs-ribbon');
      if (r0) {
        var cd = el('div', { 'class': 'cs-countdown cs-deco' }); r0.parentNode.insertBefore(cd, r0.nextSibling);
        var left = 25 - d.day;
        cd.innerHTML = d.month !== 12 || left < 0 ? 'Belles fêtes de fin d\'année' :
          left === 0 ? 'Joyeux Noël à <b>tous</b> ✦' : left === 1 ? 'C\'est le <b>réveillon</b> ce soir ✦' :
          'Plus que <b>' + left + ' jours</b> avant Noël';
      }

      // couronne de houx autour de l'emblème C
      var em = document.querySelector('.hero .prestige-emblem');
      if (em) {
        var lv = "", N = 26;
        for (var q = 0; q < N; q++) {
          var a = q / N * 360, col = q % 2 ? '#2f6b45' : '#23523a';
          lv += '<g transform="rotate(' + a + ' 100 100) translate(100 14)"><path d="M0 0 c6 2 7 8 4 12 c4 0 5 4 2 7 c-3 3 -6 1 -6 1 c0 0 -3 2 -6 -1 c-3 -3 -2 -7 2 -7 c-3 -4 -2 -10 4 -12 z" fill="' + col + '" transform="rotate(' + (q % 2 ? 35 : -35) + ')"/></g>';
        }
        var be = '';
        for (var q2 = 0; q2 < 9; q2++) { var a2 = (q2 / 9 * 6.283) + .3; be += '<circle class="cs-berry" style="animation-delay:' + (q2 * .33).toFixed(2) + 's" cx="' + (100 + Math.cos(a2) * 86).toFixed(1) + '" cy="' + (100 + Math.sin(a2) * 86).toFixed(1) + '" r="3.6" fill="#c42b36"/>'; }
        var bow = '<g transform="translate(100 176)"><path d="M0 0 C-14 -12 -26 -6 -22 4 C-18 12 -6 6 0 0 Z M0 0 C14 -12 26 -6 22 4 C18 12 6 6 0 0 Z" fill="#b3242f"/>' +
          '<path d="M-2 2 L-10 20 L-4 17 L0 22 Z M2 2 L10 20 L4 17 L0 22 Z" fill="#8e1b25"/><circle r="4" fill="' + GOLD + '"/></g>';
        em.appendChild(el('div', { 'class': 'cs-wreath cs-deco', 'aria-hidden': 'true' }, '<svg viewBox="0 0 200 200">' + lv + be + bow + '</svg>'));
      }

      // boules de Noël suspendues sur les côtés du haut de page
      var hero = document.querySelector('.hero');
      if (hero) {
        if (getComputedStyle(hero).position === 'static') hero.style.position = 'relative';
        hero.insertBefore(el('div', { 'class': 'cs-glow cs-deco', 'aria-hidden': 'true' }), hero.firstChild);
        var orns = mobile ? [[4, 60, '#b3242f'], [92, 46, GOLD]] :
          [[4, 120, '#b3242f'], [9, 70, GOLD], [14, 160, '#2f6b45'], [84, 150, GOLD], [89, 80, '#b3242f'], [94, 130, '#2f6b45']];
        orns.forEach(function (o, i) {
          var L = o[1], c0 = o[2];
          var b = el('div', { 'class': 'cs-orn cs-deco', 'aria-hidden': 'true', style: 'left:' + o[0] + '%;animation-delay:-' + (i * .8).toFixed(1) + 's' },
            '<svg viewBox="0 0 34 ' + (L + 40) + '" style="height:' + (L + 40) + 'px"><line x1="17" y1="0" x2="17" y2="' + L + '" stroke="' + GOLD + '" stroke-width="1" opacity=".7"/>' +
            '<rect x="12" y="' + L + '" width="10" height="6" rx="1" fill="' + GOLD + '"/>' +
            '<circle cx="17" cy="' + (L + 20) + '" r="14" fill="' + c0 + '"/>' +
            '<ellipse cx="12" cy="' + (L + 14) + '" rx="4" ry="6" fill="#fff" opacity=".28" transform="rotate(-30 12 ' + (L + 14) + ')"/>' +
            '<path d="M4 ' + (L + 20) + ' q13 6 26 0" stroke="' + (c0 === GOLD ? '#8e1b25' : GOLD) + '" stroke-width="1.4" fill="none" opacity=".8"/></svg>');
          hero.appendChild(b);
        });
      }

      // nœuds cadeau sur la carte de recherche et les cartes partenaires
      var gifts = document.querySelectorAll('.price');
      for (var gi = 0; gi < gifts.length; gi++) {
        if (getComputedStyle(gifts[gi]).position === 'static') gifts[gi].style.position = 'relative';
        gifts[gi].appendChild(el('span', { 'class': 'cs-gift cs-deco', 'aria-hidden': 'true' },
          '<svg viewBox="0 0 46 34"><path d="M23 18 C10 2 0 6 4 14 C7 20 17 20 23 18 Z M23 18 C36 2 46 6 42 14 C39 20 29 20 23 18 Z" fill="#b3242f"/>' +
          '<path d="M21 19 L13 33 L18 30 L21 34 Z M25 19 L33 33 L28 30 L25 34 Z" fill="#8e1b25"/><circle cx="23" cy="18" r="4.5" fill="' + GOLD + '"/></svg>'));
      }

      // sapins sur la neige au-dessus du pied de page
      var ft = document.querySelector('footer');
      if (ft) {
        var tr = '', xs = mobile ? [28, 62, 330, 372] : [80, 170, 420, 1180, 1400, 1510], VW = mobile ? 400 : 1600;
        xs.forEach(function (tx, i) {
          var h = 40 + (i % 3) * 6, w2 = h * .42;
          tr += '<g transform="translate(' + tx + ' ' + (52 - h) + ')"><path d="M0 0 L' + w2 * .6 + ' ' + h * .38 + ' L' + w2 * .3 + ' ' + h * .38 + ' L' + w2 + ' ' + h * .75 + ' L' + w2 * .25 + ' ' + h * .75 + ' L' + w2 * .25 + ' ' + h + ' L-' + w2 * .25 + ' ' + h + ' L-' + w2 * .25 + ' ' + h * .75 + ' L-' + w2 + ' ' + h * .75 + ' L-' + w2 * .3 + ' ' + h * .38 + ' L-' + w2 * .6 + ' ' + h * .38 + ' Z" fill="#1f4a33"/>' +
            '<path d="M0 -5 l1.6 3.4 3.6 .4 -2.7 2.4 .8 3.6 -3.3 -1.9 -3.3 1.9 .8 -3.6 -2.7 -2.4 3.6 -.4 z" fill="' + GOLD + '"/></g>';
        });
        ft.appendChild(el('div', { 'class': 'cs-trees cs-deco', 'aria-hidden': 'true' }, '<svg viewBox="0 0 ' + VW + ' 52" preserveAspectRatio="xMidYMax meet">' + tr + '</svg>'));
      }

      // traîneau du Père Noël
      if (!reduce) {
        var s = el('div', { 'class': 'cs-sleigh cs-deco', 'aria-hidden': 'true' },
          '<svg viewBox="0 0 320 90" class="cs-sl-svg"><defs><linearGradient id="csRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4313b"/><stop offset="1" stop-color="#7d1620"/></linearGradient><linearGradient id="csG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0d9a6"/><stop offset="1" stop-color="#b8955a"/></linearGradient></defs><g class="cs-trail" fill="#f0d9a6"><path d="M8 52 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" opacity=".5"/><path d="M26 44 l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2z" opacity=".75"/><circle cx="18" cy="60" r="1.2" opacity=".6"/><circle cx="36" cy="56" r="1.5" opacity=".8"/><circle cx="2" cy="46" r="1" opacity=".4"/><path d="M42 62 l1 2.5 2.5 1 -2.5 1 -1 2.5 -1 -2.5 -2.5 -1 2.5 -1z" opacity=".9"/></g><path d="M112 25 C140 34 170 34 196 30" stroke="' + GOLD + '" stroke-width=".9" fill="none" opacity=".8"/><path d="M214 30 C230 28 248 26 262 24" stroke="' + GOLD + '" stroke-width=".9" fill="none" opacity=".8"/><path d="M63 31 C58 18 69 9 74 17 C80 10 86 21 81 31 Z" fill="url(#csG)"/><path d="M60 22 l3 -6 3 5z M77 12 l4 -5 2 6z" fill="#2f6b45"/><path d="M78 37 C78 25 84 20 92 20 C100 20 104 26 104 37 Z" fill="#b3242f"/><rect x="79" y="30" width="25" height="3" fill="#1a1712"/><rect x="89" y="29.5" width="4" height="4" fill="none" stroke="' + GOLD + '" stroke-width="1"/><circle cx="92" cy="15" r="5" fill="#f1d3b3"/><circle cx="90" cy="13.6" r=".8" fill="#1a1712"/><circle cx="94.4" cy="13.6" r=".8" fill="#1a1712"/><circle cx="92.2" cy="15.8" r="1.2" fill="#e39a8c"/><path d="M86.5 15 C86.5 25 97.5 25 97.5 15 C95 17.5 89 17.5 86.5 15 Z" fill="#f6f2ea"/><path d="M86 12 C88 3 97 1 104 6 L98 12 Z" fill="#b3242f"/><rect x="85" y="10.5" width="14" height="3.2" rx="1.6" fill="#f6f2ea"/><circle cx="104.5" cy="6" r="2.3" fill="#f6f2ea"/><path d="M100 27 L111 25" stroke="#b3242f" stroke-width="3.2" stroke-linecap="round"/><circle cx="112" cy="25" r="1.8" fill="#1a1712"/><path d="M56 36 C54 26 57 19 66 19 L69 19 L71 36 L116 36 C125 36 129 32 133 25 L140 24 C139 40 131 50 116 50 L67 50 C60 50 57 45 56 36 Z" fill="url(#csRed)" stroke="' + GOLD + '" stroke-width="1.3"/><path d="M74 43 C90 46 104 46 120 42" stroke="' + GOLD + '" stroke-width=".8" fill="none" opacity=".8"/><path d="M70 50 L68 62 M114 50 L116 62" stroke="' + GOLD + '" stroke-width="1.8"/><path d="M48 55 C42 56 42 62 50 62 L128 62 C139 62 145 56 147 47" stroke="url(#csG)" stroke-width="2.6" fill="none" stroke-linecap="round"/><g transform="translate(160 22) scale(1)" fill="url(#csG)"><ellipse cx="30" cy="24" rx="15" ry="6.8" transform="rotate(-10 30 24)"/><path d="M39 19 C43 15 45 11 47 7 L53 8 C51 13 48 19 44 25 Z"/><ellipse cx="52" cy="8" rx="5.8" ry="3.6" transform="rotate(18 52 8)"/><path d="M56 8 L62 11 L60.5 13 L55 11 Z"/><path d="M16 21 L10 17 L14 23 Z"/><g stroke="url(#csG)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M41 27 L50 31 L57 28"/><path d="M38 28 L45 35 L52 35"/><path d="M21 27 L12 31 L4 29"/><path d="M24 28 L16 35 L9 36"/></g><g stroke="url(#csG)" stroke-width="1.4" stroke-linecap="round" fill="none"><path d="M49 4 C47 -1 44 -4 40 -5"/><path d="M46 0 L43 -3"/><path d="M44 -3 L44 -7"/><path d="M53 4 C54 -1 57 -4 61 -5"/><path d="M56 0 L59 -2"/></g><path d="M36 18 C38 22 40 25 43 26" stroke="#b3242f" stroke-width="2" fill="none"/></g><g transform="translate(232 16) scale(1)" fill="url(#csG)"><ellipse cx="30" cy="24" rx="15" ry="6.8" transform="rotate(-10 30 24)"/><path d="M39 19 C43 15 45 11 47 7 L53 8 C51 13 48 19 44 25 Z"/><ellipse cx="52" cy="8" rx="5.8" ry="3.6" transform="rotate(18 52 8)"/><path d="M56 8 L62 11 L60.5 13 L55 11 Z"/><path d="M16 21 L10 17 L14 23 Z"/><g stroke="url(#csG)" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M41 27 L50 31 L57 28"/><path d="M38 28 L45 35 L52 35"/><path d="M21 27 L12 31 L4 29"/><path d="M24 28 L16 35 L9 36"/></g><g stroke="url(#csG)" stroke-width="1.4" stroke-linecap="round" fill="none"><path d="M49 4 C47 -1 44 -4 40 -5"/><path d="M46 0 L43 -3"/><path d="M44 -3 L44 -7"/><path d="M53 4 C54 -1 57 -4 61 -5"/><path d="M56 0 L59 -2"/></g><path d="M36 18 C38 22 40 25 43 26" stroke="#b3242f" stroke-width="2" fill="none"/><circle class="cs-nose" cx="62" cy="11.5" r="2.2" fill="#e0303b"/></g></svg>');
        document.body.appendChild(s);
        function fly() { s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); }
        setTimeout(fly, 2500); setInterval(fly, 22000);
      }
      particles('snow');
    });
  }

  // ---------- NOËL « MAX » (aperçu : ?deco=max) ----------
  function noelMax() {
    var RED = '#b3242f', DRED = '#8e1b25', GRN = '#2f6b45', DGRN = '#1f4a33', ICE = 'rgba(220,235,245,.85)';
    var BUL = ['#e0303b', GOLD, '#3c9a5f', '#f6f2ea', '#e0303b', GOLD];
    css(
      '.cx-ice{position:absolute;left:0;right:0;bottom:-14px;height:16px;pointer-events:none;z-index:3}.cx-ice svg{width:100%;height:16px;display:block}' +
      '.cx-swag{position:absolute;left:0;right:0;top:0;height:70px;pointer-events:none;z-index:3}.cx-swag svg{width:100%;height:70px;display:block;overflow:visible}' +
      '.cx-tree{position:absolute;bottom:0;pointer-events:none;z-index:0}.cx-tree svg{display:block;overflow:visible}' +
      '.cx-light{animation:csTw 1.6s ease-in-out infinite}' +
      '.cx-stars{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}' +
      '.cx-star{position:absolute;color:' + GOLD + ';font-size:10px;animation:csTw 2.4s ease-in-out infinite}' +
      '.cx-holly{display:block;width:54px;height:26px;margin:0 auto 8px;pointer-events:none}' +
      '.cx-sprig{position:absolute;width:44px;height:30px;pointer-events:none;z-index:3}' +
      '.cx-cane{border:3px solid transparent!important;border-image:repeating-linear-gradient(45deg,#c42b36 0 10px,#f6f2ea 10px 20px) 3!important}' +
      '.cx-bells{position:absolute;top:-22px;left:50%;transform:translateX(-50%);width:70px;height:44px;pointer-events:none;z-index:3;transform-origin:50% 0;animation:csSwing 3s ease-in-out infinite}' +
      '.cx-lights{display:block;width:100%;max-width:520px;height:22px;margin:0 auto 14px;pointer-events:none}' +
      '.cx-village{position:absolute;left:0;right:0;top:-96px;height:80px;pointer-events:none}.cx-village svg{width:100%;height:80px;display:block}' +
      '.cx-snowman{position:absolute;top:-92px;width:58px;height:80px;pointer-events:none}' +
      '.cx-hang{position:absolute;top:0;pointer-events:none;z-index:2;transform-origin:50% 0;animation:csSwing 5s ease-in-out infinite}' +
      '@media(max-width:700px){.cx-swag,.cx-swag svg{height:46px}.cx-village{top:-80px;height:64px}.cx-village svg{height:64px}.cx-snowman{top:-74px;width:44px;height:62px}}'
    );
    function svg(vb, inner, st) { return '<svg viewBox="' + vb + '"' + (st ? ' style="' + st + '"' : '') + '>' + inner + '</svg>'; }
    function holly(x, y, sc) {
      sc = sc || 1;
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + sc + ')">' +
        '<path d="M0 0 C-6 -3 -10 -2 -14 -6 C-13 -2 -17 0 -20 0 C-17 1 -15 4 -16 8 C-12 5 -8 6 -4 4 Z" fill="' + GRN + '"/>' +
        '<path d="M0 0 C6 -3 10 -2 14 -6 C13 -2 17 0 20 0 C17 1 15 4 16 8 C12 5 8 6 4 4 Z" fill="' + DGRN + '"/>' +
        '<circle cx="-3" cy="-2" r="3" fill="#c42b36"/><circle cx="3" cy="-3" r="3" fill="#c42b36"/><circle cx="0" cy="2" r="3" fill="#d8323e"/></g>';
    }
    function bulbs(w, n, y0, sag, rr) {
      var o = '<path d="M0 ' + y0 + ' Q' + w / 2 + ' ' + (y0 + sag * 2) + ' ' + w + ' ' + y0 + '" stroke="#2a2620" stroke-width="1.2" fill="none"/>';
      for (var i = 1; i < n; i++) {
        var t = i / n, x = w * t, y = y0 + sag * 4 * t * (1 - t) * 1;
        o += '<rect x="' + (x - 1.5) + '" y="' + (y - 1) + '" width="3" height="3" fill="#2a2620"/><ellipse class="cx-light" style="animation-delay:' + ((i * .37) % 1.6).toFixed(2) + 's" cx="' + x + '" cy="' + (y + 6) + '" rx="' + rr + '" ry="' + (rr * 1.5) + '" fill="' + BUL[i % BUL.length] + '"/>';
      }
      return o;
    }
    function tree(h) {
      var w = h * .62, o = '<defs><linearGradient id="cxT" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2f6b45"/><stop offset="1" stop-color="#173826"/></linearGradient></defs>';
      o += '<rect x="' + (w / 2 - h * .05) + '" y="' + h * .86 + '" width="' + h * .1 + '" height="' + h * .1 + '" fill="#4a2f1c"/>';
      var tiers = [[.12, .42, .2], [.3, .62, .33], [.5, .86, .45]];
      tiers.forEach(function (t) { o += '<path d="M' + w / 2 + ' ' + h * t[0] + ' L' + (w / 2 + w * t[2]) + ' ' + h * t[1] + ' Q' + w / 2 + ' ' + (h * t[1] + h * .04) + ' ' + (w / 2 - w * t[2]) + ' ' + h * t[1] + ' Z" fill="url(#cxT)"/>'; });
      // guirlande dorée en spirale
      o += '<path d="M' + (w * .38) + ' ' + h * .32 + ' Q' + w / 2 + ' ' + h * .38 + ' ' + (w * .66) + ' ' + h * .34 + ' M' + (w * .25) + ' ' + h * .55 + ' Q' + w / 2 + ' ' + h * .62 + ' ' + (w * .78) + ' ' + h * .54 + ' M' + (w * .12) + ' ' + h * .78 + ' Q' + w / 2 + ' ' + h * .86 + ' ' + (w * .9) + ' ' + h * .76 + '" stroke="' + GOLD + '" stroke-width="' + h * .008 + '" fill="none" opacity=".85"/>';
      var pts = [[.5, .25], [.42, .4], [.6, .42], [.33, .5], [.68, .6], [.5, .55], [.25, .7], [.45, .72], [.75, .72], [.2, .82], [.6, .8], [.85, .83], [.38, .84]];
      pts.forEach(function (p, i) { o += '<circle class="cx-light" style="animation-delay:' + ((i * .41) % 1.6).toFixed(2) + 's" cx="' + w * p[0] + '" cy="' + h * p[1] + '" r="' + h * .022 + '" fill="' + BUL[i % BUL.length] + '"/>'; });
      o += '<path transform="translate(' + w / 2 + ' ' + h * .1 + ') scale(' + h / 110 + ')" d="M0 -9 l2.6 5.6 6 .7 -4.5 4 1.3 6 -5.4 -3.1 -5.4 3.1 1.3 -6 -4.5 -4 6 -.7 z" fill="' + GOLD + '" style="filter:drop-shadow(0 0 6px rgba(214,182,120,.8))"/>';
      return svg('0 0 ' + w + ' ' + h, o, 'width:' + w + 'px;height:' + h + 'px');
    }
    function gift(x, y, w, h, c, rib) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="2" fill="' + c + '"/><rect x="' + (x + w / 2 - w * .08) + '" y="' + y + '" width="' + w * .16 + '" height="' + h + '" fill="' + rib + '"/>' +
        '<rect x="' + x + '" y="' + (y + h * .32) + '" width="' + w + '" height="' + h * .14 + '" fill="' + rib + '"/>' +
        '<path d="M' + (x + w / 2) + ' ' + y + ' c-8 -10 -16 -4 -12 0 z M' + (x + w / 2) + ' ' + y + ' c8 -10 16 -4 12 0 z" fill="' + rib + '"/>';
    }
    ready(function () {
      // glaçons sous l'en-tête
      var hd = document.querySelector('nav');
      if (hd) {
        var ic = '', W = 1600, k = 0;
        for (var xx = 4; xx < W; xx += 14 + (k * 7) % 11) { var l = 5 + (k * 13) % 11; ic += '<path d="M' + xx + ' 0 L' + (xx + 3) + ' ' + l + ' L' + (xx + 6) + ' 0 Z" fill="' + ICE + '"/>'; k++; }
        hd.appendChild(el('div', { 'class': 'cx-ice cs-deco', 'aria-hidden': 'true' }, svg('0 0 ' + W + ' 16', '<rect width="1600" height="2" fill="' + ICE + '"/>' + ic, '') .replace('<svg ', '<svg preserveAspectRatio="none" ')));
      }
      var hero = document.querySelector('.hero');
      if (hero) {
        // ciel étoilé
        var st = el('div', { 'class': 'cx-stars cs-deco', 'aria-hidden': 'true' });
        for (var i = 0; i < (mobile ? 14 : 34); i++) st.appendChild(el('span', { 'class': 'cx-star', style: 'left:' + ((i * 37.3) % 100).toFixed(1) + '%;top:' + ((i * 23.7) % 70 + 4).toFixed(1) + '%;font-size:' + (6 + (i * 5) % 9) + 'px;animation-delay:' + ((i * .53) % 2.4).toFixed(2) + 's;opacity:.6' }, '✦'));
        hero.insertBefore(st, hero.firstChild);
        // guirlandes en festons avec nœuds
        var sw = '', N2 = mobile ? 3 : 5, SW = 1600 / N2;
        for (var j = 0; j < N2; j++) {
          var x0 = j * SW;
          sw += '<path d="M' + x0 + ' 6 Q' + (x0 + SW / 2) + ' 66 ' + (x0 + SW) + ' 6" stroke="' + DGRN + '" stroke-width="10" fill="none" stroke-linecap="round"/>' +
                '<path d="M' + x0 + ' 6 Q' + (x0 + SW / 2) + ' 66 ' + (x0 + SW) + ' 6" stroke="' + GRN + '" stroke-width="5" fill="none" stroke-dasharray="2 6"/>' +
                '<path d="M' + x0 + ' 4 Q' + (x0 + SW / 2) + ' 60 ' + (x0 + SW) + ' 4" stroke="' + GOLD + '" stroke-width="1.6" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>';
          for (var b = 1; b < 6; b++) { var tt = b / 6, bx = x0 + SW * tt, by = 6 + 60 * 2 * tt * (1 - tt); sw += '<circle class="cx-light" style="animation-delay:' + ((b * .3 + j * .2) % 1.6).toFixed(2) + 's" cx="' + bx + '" cy="' + (by + 3) + '" r="4" fill="' + BUL[(b + j) % BUL.length] + '"/>'; }
        }
        for (var j2 = 0; j2 <= N2; j2++) sw += '<g transform="translate(' + j2 * SW + ' 8)"><path d="M0 0 C-14 -12 -26 -6 -22 4 C-18 12 -6 6 0 0 Z M0 0 C14 -12 26 -6 22 4 C18 12 6 6 0 0 Z" fill="' + RED + '"/><path d="M-2 2 L-9 22 L-3 19 L0 24 Z M2 2 L9 22 L3 19 L0 24 Z" fill="' + DRED + '"/><circle r="4" fill="' + GOLD + '"/></g>';
        hero.appendChild(el('div', { 'class': 'cx-swag cs-deco', 'aria-hidden': 'true' }, svg('0 0 1600 70', sw).replace('<svg ', '<svg preserveAspectRatio="none" ')));
        // sucres d'orge, étoiles et cloches suspendus
        var hangs = mobile ? [[22, 70, 'cane'], [76, 90, 'star']] : [[20, 110, 'cane'], [26, 60, 'star'], [74, 70, 'bell'], [79, 120, 'cane'], [32, 150, 'star'], [68, 140, 'star']];
        hangs.forEach(function (o, i) {
          var L = o[1], g;
          if (o[2] === 'cane') g = '<path d="M17 ' + (L + 44) + ' L17 ' + (L + 12) + ' A8 8 0 0 1 33 ' + (L + 12) + '" stroke="#f6f2ea" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M17 ' + (L + 44) + ' L17 ' + (L + 12) + ' A8 8 0 0 1 33 ' + (L + 12) + '" stroke="#c42b36" stroke-width="6" fill="none" stroke-dasharray="4 5" stroke-linecap="butt"/>';
          else if (o[2] === 'star') g = '<path transform="translate(17 ' + (L + 16) + ') scale(1.6)" d="M0 -9 l2.6 5.6 6 .7 -4.5 4 1.3 6 -5.4 -3.1 -5.4 3.1 1.3 -6 -4.5 -4 6 -.7 z" fill="' + GOLD + '" style="filter:drop-shadow(0 0 5px rgba(214,182,120,.7))"/>';
          else g = '<path d="M5 ' + (L + 30) + ' C5 ' + (L + 10) + ' 10 ' + (L + 2) + ' 17 ' + (L + 2) + ' C24 ' + (L + 2) + ' 29 ' + (L + 10) + ' 29 ' + (L + 30) + ' Z" fill="' + GOLD + '"/><circle cx="17" cy="' + (L + 32) + '" r="3.5" fill="#b8955a"/>' + holly(17, L + 2, .6);
          hero.appendChild(el('div', { 'class': 'cx-hang cs-deco', 'aria-hidden': 'true', style: 'left:' + o[0] + '%;animation-delay:-' + (i * .9).toFixed(1) + 's' },
            svg('0 0 40 ' + (L + 50), '<line x1="17" y1="0" x2="17" y2="' + L + '" stroke="' + GOLD + '" stroke-width="1" opacity=".6"/>' + g, 'width:40px;height:' + (L + 50) + 'px;overflow:visible')));
        });
        // sapins décorés + cadeaux au pied
        var th = mobile ? 92 : 250, pos = mobile ? [['left', -22], ['right', -22]] : [['left', 30], ['right', 30]];
        pos.forEach(function (p2) {
          var t = el('div', { 'class': 'cx-tree cs-deco', 'aria-hidden': 'true', style: p2[0] + ':' + p2[1] + 'px' }, tree(th));
          hero.appendChild(t);
          var gw = th * .9, gs = th / 250;
          var gf = el('div', { 'class': 'cx-tree cs-deco', 'aria-hidden': 'true', style: p2[0] + ':' + (p2[1] + (p2[0] === 'left' ? th * .45 : th * .45)) + 'px' },
            svg('0 0 120 60', gift(4, 26, 40, 34, RED, GOLD) + gift(40, 14, 34, 46, '#1f4a33', '#c42b36') + gift(70, 32, 44, 28, GOLD, RED), 'width:' + (120 * gs * 1.1) + 'px;height:' + (60 * gs * 1.1) + 'px;overflow:visible'));
          hero.appendChild(gf);
        });
        if (getComputedStyle(hero).overflow !== 'visible') hero.style.overflow = 'hidden';
      }
      // houx + guirlande lumineuse au-dessus de chaque titre de section
      var heads = document.querySelectorAll('section h2');
      for (var h = 0; h < heads.length; h++) {
        heads[h].insertBefore(el('span', { 'class': 'cx-lights cs-deco', 'aria-hidden': 'true' }, svg('0 0 520 22', bulbs(520, 14, 2, 4, 3.2)).replace('<svg ', '<svg style="width:100%;height:22px;display:block" ')), heads[h].firstChild);
      }
      // brins de houx aux coins des cartes
      var cards = document.querySelectorAll('.price, .hrs');
      for (var c2 = 0; c2 < cards.length; c2++) {
        if (getComputedStyle(cards[c2]).position === 'static') cards[c2].style.position = 'relative';
        cards[c2].appendChild(el('span', { 'class': 'cx-sprig cs-deco', 'aria-hidden': 'true', style: 'left:-10px;bottom:-10px' }, svg('-22 -10 44 20', holly(0, 0, 1), 'width:44px;height:20px;overflow:visible')));

      }
      var nums = document.querySelectorAll('.how .card');
      for (var n3 = 0; n3 < nums.length; n3++) {
        if (getComputedStyle(nums[n3]).position === 'static') nums[n3].style.position = 'relative';
        nums[n3].appendChild(el('span', { 'class': 'cx-sprig cs-deco', 'aria-hidden': 'true', style: 'right:-22px;top:-8px' }, svg('-22 -10 44 20', holly(0, 0, 1), 'width:44px;height:20px;overflow:visible')));
      }
      // bandeau photographe : bordure sucre d'orge + cloches
      var cta = document.querySelector('#contact .hrs');
      if (cta) {
        cta.classList.add('cx-cane');
        cta.appendChild(el('span', { 'class': 'cx-bells cs-deco', 'aria-hidden': 'true' }, svg('0 0 70 44',
          '<path d="M14 14 C14 30 8 34 6 38 L34 38 C32 34 26 30 26 14 C26 8 14 8 14 14 Z" fill="' + GOLD + '" transform="rotate(-14 20 22)"/><path d="M44 14 C44 30 38 34 36 38 L64 38 C62 34 56 30 56 14 C56 8 44 8 44 14 Z" fill="' + GOLD + '" transform="rotate(14 50 22)"/>' + holly(35, 8, .9), 'width:70px;height:44px;overflow:visible')));
      }
      // village de Noël + bonhomme de neige au-dessus du pied de page
      var ft = document.querySelector('footer');
      if (ft) {
        var v = '', VW = mobile ? 400 : 1600, hs = mobile ? [[150, 1], [205, .8], [250, 1.1]] : [[560, 1], [640, .85], [720, 1.15], [820, .9], [900, 1.05], [990, .8]];
        hs.forEach(function (hh, i) {
          var x = hh[0], sc = hh[1], w = 52 * sc, ht = 40 * sc, y = 80 - ht;
          v += '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + ht + '" fill="#1c1814"/>' +
            '<path d="M' + (x - 4) + ' ' + y + ' L' + (x + w / 2) + ' ' + (y - 22 * sc) + ' L' + (x + w + 4) + ' ' + y + ' Z" fill="#2a241d"/>' +
            '<path d="M' + (x - 4) + ' ' + y + ' L' + (x + w / 2) + ' ' + (y - 22 * sc) + ' L' + (x + w + 4) + ' ' + y + ' L' + (x + w) + ' ' + (y + 3) + ' L' + (x + w / 2) + ' ' + (y - 17 * sc) + ' L' + x + ' ' + (y + 3) + ' Z" fill="#f6f2ea"/>' +
            '<rect class="cx-light" style="animation-duration:3.2s;animation-delay:' + (i * .5) + 's" x="' + (x + w * .2) + '" y="' + (y + ht * .3) + '" width="' + w * .2 + '" height="' + ht * .25 + '" fill="#f2c36b"/>' +
            '<rect x="' + (x + w * .6) + '" y="' + (y + ht * .3) + '" width="' + w * .2 + '" height="' + ht * .25 + '" fill="#f2c36b" opacity=".9"/>' +
            '<rect x="' + (x + w * .42) + '" y="' + (y + ht * .62) + '" width="' + w * .16 + '" height="' + ht * .38 + '" fill="#5a3a22"/></g>';
        });
        ft.appendChild(el('div', { 'class': 'cx-village cs-deco', 'aria-hidden': 'true' }, svg('0 0 ' + VW + ' 80', v).replace('<svg ', '<svg preserveAspectRatio="xMidYMax meet" ')));
        ft.appendChild(el('div', { 'class': 'cx-snowman cs-deco', 'aria-hidden': 'true', style: (mobile ? 'left:62%' : 'left:68%') }, svg('0 0 58 80',
          '<circle cx="29" cy="60" r="18" fill="#f6f2ea"/><circle cx="29" cy="32" r="12" fill="#f6f2ea"/><rect x="19" y="12" width="20" height="4" fill="#1a1712"/><rect x="22" y="0" width="14" height="13" fill="#1a1712"/><rect x="22" y="9" width="14" height="3" fill="' + RED + '"/>' +
          '<circle cx="25" cy="29" r="1.4" fill="#1a1712"/><circle cx="33" cy="29" r="1.4" fill="#1a1712"/><path d="M29 32 l8 2 -8 1 z" fill="#e8892c"/>' +
          '<path d="M17 40 Q29 46 41 40 L42 45 Q29 50 16 45 Z" fill="' + RED + '"/><path d="M36 44 l3 12 -6 0 z" fill="' + DRED + '"/>' +
          '<circle cx="29" cy="54" r="1.6" fill="#1a1712"/><circle cx="29" cy="61" r="1.6" fill="#1a1712"/><path d="M12 52 L0 42 M46 52 L58 44" stroke="#5a3a22" stroke-width="2" stroke-linecap="round"/>', 'width:100%;height:100%')));
      }
    });
  }

  // ---------- Musique de Noël (jamais automatique) ----------
  function musique() {
    if (/[?&]musique=non/.test(location.search)) return;
    css(
      '.cm-box{position:fixed;left:18px;bottom:18px;z-index:9995;display:flex;align-items:center;gap:6px;padding:7px 9px;border:1px solid ' + GOLD + ';border-radius:999px;' +
      'background:rgba(11,10,8,.92);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 6px 22px rgba(0,0,0,.45);font:500 12px/1 Inter,sans-serif;color:#efe9df}' +
      '.cm-box button{all:unset;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:50%;color:' + GOLD + ';transition:background .2s}' +
      '.cm-box button:hover,.cm-box button:focus-visible{background:rgba(214,182,120,.15)}' +
      '.cm-box button:focus-visible{outline:1px solid ' + GOLD + '}' +
      '.cm-box svg{width:16px;height:16px;display:block}' +
      '.cm-start{width:auto!important;padding:0 12px 0 8px;gap:8px;border-radius:999px!important;font:600 11px/1 Cinzel,serif!important;letter-spacing:.14em;text-transform:uppercase}' +
      '.cm-lvl{display:flex;align-items:flex-end;gap:2px;height:16px;margin:0 2px}' +
      '.cm-lvl i{display:block;width:3px;border-radius:1px;background:rgba(214,182,120,.25)}' +
      '.cm-lvl i.on{background:' + GOLD + '}' +
      '.cm-eq{display:flex;align-items:flex-end;gap:2px;height:12px}.cm-eq i{width:2px;background:' + GOLD + ';animation:cmEq .9s ease-in-out infinite}' +
      '.cm-eq i:nth-child(2){animation-delay:-.3s}.cm-eq i:nth-child(3){animation-delay:-.6s}' +
      '@keyframes cmEq{0%,100%{height:3px}50%{height:12px}}' +
      '.cm-box.paused .cm-eq i{animation:none;height:3px}' +
      '.cm-title{font:italic 400 13px/1 "Playfair Display",serif;color:#efe9df;margin:0 6px 0 4px;white-space:nowrap;max-width:190px;overflow:hidden;text-overflow:ellipsis}' +
      '.cm-sep{width:1px;height:18px;background:rgba(214,182,120,.3);margin:0 2px}' +
      '@media(max-width:700px){.cm-box{left:12px;bottom:12px;padding:5px 7px;gap:3px}.cm-box button{width:27px;height:27px}.cm-title{display:none}}' +
      '@media print{.cm-box{display:none!important}}'
    );
    var I = {
      note: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 18.5a3 3 0 1 1-2-2.83V5l12-2v12.5a3 3 0 1 1-2-2.83V7.1L9 8.6z"/></svg>',
      play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z"/></svg>',
      pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
      minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12M12 6v12"/></svg>',
      mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
      next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 5l9 7-9 7zM15 5h3v14h-3z"/></svg>',
      loud: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
    };
    var st = { on: false, vol: 4, muted: false };
    try { var sv = JSON.parse(localStorage.getItem('captivo_musique') || 'null'); if (sv) { st.vol = sv.vol || 4; st.muted = !!sv.muted; st.was = !!sv.on; } } catch (e) {}
    function save() { try { localStorage.setItem('captivo_musique', JSON.stringify({ on: st.on, vol: st.vol, muted: st.muted, tr: st.tr })); } catch (e) {} }
    var MAXV = 8, audio = null, fadeT = null;
    var LIST = [['vive-le-vent', 'Vive le vent'], ['douce-nuit', 'Douce nuit'], ['deck-the-halls', 'Deck the Halls'], ['we-wish-you', 'We Wish You a Merry Christmas']];
    st.tr = 0; try { st.tr = (JSON.parse(localStorage.getItem('captivo_musique') || '{}').tr || 0) % LIST.length; } catch (e) {}
    var box = el('div', { 'class': 'cm-box cs-deco paused', role: 'group', 'aria-label': 'Musique de Noël' });
    function target() { return st.muted ? 0 : Math.pow(st.vol / MAXV, 1.6) * .9; }
    function fadeTo(v, ms, done) {
      clearInterval(fadeT); var from = audio.volume, t0 = Date.now();
      fadeT = setInterval(function () { var k = Math.min(1, (Date.now() - t0) / ms); audio.volume = from + (v - from) * k; if (k >= 1) { clearInterval(fadeT); if (done) done(); } }, 40);
    }
    function ensure() {
      if (audio) return;
      audio = new Audio(); audio.preload = 'auto'; audio.volume = 0; audio.src = 'https://captivo.fr/musique/' + LIST[st.tr][0] + '.mp3';
      audio.addEventListener('ended', function () { nextTrack(true); });
    }
    function draw() {
      if (!st.on && !st.started) {
        box.innerHTML = '<button class="cm-start" type="button" aria-label="Écouter la musique de Noël">' + I.note + '<span>' + (st.was ? 'Reprendre la musique' : 'Musique de Noël') + '</span></button>';
        box.firstChild.onclick = function () { st.started = true; play(); };
        return;
      }
      var lv = '';
      for (var i = 1; i <= MAXV; i++) lv += '<i class="' + (!st.muted && i <= st.vol ? 'on' : '') + '" style="height:' + (4 + i * 1.5) + 'px"></i>';
      box.className = 'cm-box cs-deco' + (st.on ? '' : ' paused');
      box.innerHTML =
        '<button type="button" data-a="toggle" aria-label="' + (st.on ? 'Mettre en pause' : 'Lancer la musique') + '">' + (st.on ? I.pause : I.play) + '</button>' +
        '<button type="button" data-a="next" aria-label="Musique suivante">' + I.next + '</button>' +
        '<span class="cm-eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="cm-title">' + LIST[st.tr][1] + '</span><span class="cm-sep"></span>' +
        '<button type="button" data-a="mute" aria-label="' + (st.muted ? 'Remettre le son' : 'Couper le son') + '">' + (st.muted ? I.mute : I.loud) + '</button>' +
        '<button type="button" data-a="down" aria-label="Baisser le volume">' + I.minus + '</button>' +
        '<span class="cm-lvl" role="img" aria-label="Volume ' + (st.muted ? 0 : st.vol) + ' sur ' + MAXV + '">' + lv + '</span>' +
        '<button type="button" data-a="up" aria-label="Augmenter le volume">' + I.plus + '</button>';
    }
    function nextTrack(auto) {
      st.tr = (st.tr + 1) % LIST.length; save();
      if (!audio) { draw(); return; }
      var go = function () { audio.src = 'https://captivo.fr/musique/' + LIST[st.tr][0] + '.mp3'; if (st.on) { audio.volume = 0; audio.play().catch(function () {}); fadeTo(target(), 900); } draw(); };
      if (auto || !st.on) go(); else fadeTo(0, 350, go);
    }
    function play() { ensure(); var pr = audio.play(); st.on = true; save(); draw(); fadeTo(target(), 1800); if (pr && pr.catch) pr.catch(function () { st.on = false; draw(); }); }
    function pause() { st.on = false; save(); draw(); if (audio) fadeTo(0, 600, function () { audio.pause(); }); }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'toggle') { st.on ? pause() : play(); return; }
      if (a === 'next') { nextTrack(false); var nb2 = box.querySelector('[data-a="next"]'); if (nb2) nb2.focus(); return; }
      if (a === 'mute') st.muted = !st.muted;
      if (a === 'up') { st.muted = false; st.vol = Math.min(MAXV, st.vol + 1); }
      if (a === 'down') { st.vol = Math.max(1, st.vol - 1); }
      save(); draw(); if (audio && st.on) fadeTo(target(), 250);
      var nb = box.querySelector('[data-a="' + a + '"]'); if (nb) nb.focus();
    });
    document.addEventListener('visibilitychange', function () { if (!audio || !st.on) return; if (document.hidden) audio.pause(); else audio.play().catch(function () {}); });
    draw(); document.body.appendChild(box);
  }

  // ---------- NOUVEL AN ----------
  function nouvelan() {
    css(
      '.cs-ny-bar{position:relative;z-index:5;display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;padding:11px 16px;' +
        'background:linear-gradient(90deg,#0d0c0a,#1c1710 30%,#1c1710 70%,#0d0c0a);border-bottom:1px solid rgba(214,182,120,.35);' +
        'font:500 12px/1.3 Cinzel,serif;letter-spacing:.3em;text-transform:uppercase;color:' + GOLD + ';text-align:center}' +
      '.cs-ny-bar b{font:italic 400 17px/1 "Playfair Display",serif;letter-spacing:0;text-transform:none;color:#f3eee6}' +
      '.cs-ny-bar .cs-cd{font:600 12px/1 Inter,sans-serif;letter-spacing:.12em;color:#efe9df;border:1px solid rgba(214,182,120,.45);padding:6px 10px}' +
      '.cs-ny-title{display:block;margin:0 auto 18px;font:italic 400 30px/1 "Playfair Display",serif;color:' + GOLD + '}' +
      '.cs-ny-title span{font:500 11px/1 Cinzel,serif;letter-spacing:.4em;color:#b4ab9b;font-style:normal;display:block;margin-top:10px}' +
      '.hero .prestige-emblem{position:relative}' +
      '.cs-ring{position:absolute;inset:-14px;border-radius:50%;pointer-events:none;' +
        'background:conic-gradient(from 0deg,transparent 0 70%,rgba(214,182,120,.9) 80%,transparent 90%);' +
        '-webkit-mask:radial-gradient(circle,transparent 62%,#000 63%,#000 66%,transparent 67%);mask:radial-gradient(circle,transparent 62%,#000 63%,#000 66%,transparent 67%);' +
        'animation:csSpin 6s linear infinite}' +
      '@keyframes csSpin{to{transform:rotate(360deg)}}' +
      '.cs-fw{position:absolute;left:0;right:0;top:0;height:100%;pointer-events:none;z-index:0}' +
      '.hero{position:relative}.hero>*:not(.cs-fw){position:relative;z-index:1}'
    );

    ready(function () {
      // bandeau en haut de page avec compte à rebours
      var bar = el('div', { 'class': 'cs-ny-bar cs-deco' });
      var header = document.querySelector('nav');
      if (header && header.parentNode) header.parentNode.insertBefore(bar, header.nextSibling); else document.body.insertBefore(bar, document.body.firstChild);
      var target = Date.UTC(2027, 0, 1, -1, 0, 0); // 1er janvier 2027, 00:00 à Paris
      function tick() {
        var ms = target - Date.now();
        if (ms > 0) {
          var dd = Math.floor(ms / 864e5), hh = Math.floor(ms / 36e5) % 24, mm = Math.floor(ms / 6e4) % 60, ss = Math.floor(ms / 1e3) % 60;
          bar.innerHTML = '✦ Bientôt <b>2027</b> ✦ <span class="cs-cd">' + dd + 'j ' + String(hh).padStart(2, '0') + 'h ' + String(mm).padStart(2, '0') + 'm ' + String(ss).padStart(2, '0') + 's</span>';
        } else bar.innerHTML = '✦ <b>Bonne année 2027</b> ✦ Merci de faire partie de l\'aventure Captivo Pro';
      }
      tick(); setInterval(tick, 1000);

      // titre « Bonne année » au-dessus du titre principal
      var eb = document.querySelector('.hero .eyebrow');
      if (eb) eb.parentNode.insertBefore(el('div', { 'class': 'cs-ny-title cs-deco' }, 'Bonne année 2027<span>Toute l\'équipe Captivo Pro vous souhaite</span>'), eb);

      // anneau scintillant autour de l'emblème C
      var em = document.querySelector('.hero .prestige-emblem');
      if (em && !reduce) em.appendChild(el('span', { 'class': 'cs-ring cs-deco', 'aria-hidden': 'true' }));

      // feux d'artifice discrets derrière le haut de page
      var hero = document.querySelector('.hero');
      if (hero && !reduce) {
        var c = el('canvas', { 'class': 'cs-fw cs-deco', 'aria-hidden': 'true' }); hero.insertBefore(c, hero.firstChild);
        var x = c.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [];
        function size() { W = hero.clientWidth; H = hero.clientHeight; c.width = W * dpr; c.height = H * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
        size(); addEventListener('resize', size);
        function burst() {
          var cx = W * (.12 + Math.random() * .76), cy = H * (.08 + Math.random() * .3), n = mobile ? 34 : 54;
          var col = ['214,182,120', '240,217,166', '255,255,255'][(Math.random() * 3) | 0];
          for (var i = 0; i < n; i++) { var a = i / n * 6.283, v = 1.2 + Math.random() * 2.2; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: col }); }
        }
        burst(); setInterval(function () { if (!document.hidden) burst(); }, mobile ? 2600 : 1700);
        var last = 0;
        (function frame(t) {
          requestAnimationFrame(frame);
          if (t - last < 30) return; last = t;
          x.clearRect(0, 0, W, H);
          for (var i = parts.length - 1; i >= 0; i--) {
            var p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += .03; p.vx *= .985; p.vy *= .985; p.life -= .016;
            if (p.life <= 0) { parts.splice(i, 1); continue; }
            x.globalAlpha = p.life * .55; x.fillStyle = 'rgba(' + p.c + ',1)'; x.beginPath(); x.arc(p.x, p.y, 1.6, 0, 6.283); x.fill();
          }
          x.globalAlpha = 1;
        })(0);
      }
      particles('confetti');
    });
  }

  // ---------- Adaptation à Captivo Pro : points d'accroche ----------
  ready(function () {
    var img = document.querySelector('nav .w > img');
    if (img && !img.parentNode.classList.contains('cs-logo')) { var w = el('span', { 'class': 'cs-logo' }); img.parentNode.insertBefore(w, img); w.appendChild(img); }
    var h1 = document.querySelector('.hero h1');
    if (h1 && !document.querySelector('.hero .eyebrow')) h1.parentNode.insertBefore(el('span', { 'class': 'eyebrow', style: 'display:none' }), h1);
  });

  if (theme === 'noel') { noel(); if (MAX) noelMax(); ready(musique); } else nouvelan();
})();
