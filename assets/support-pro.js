/* =====================================================================
   support-pro.js — Chloé, l'assistante du support Captivo Pro (version FAQ, sans IA)
   - Répond aux questions fréquentes à partir de la base ci-dessous (FAQ)
   - Si elle ne sait pas ou si le sujet est sensible : elle prend le prénom
     et l'email, et transmet la conversation à l'équipe (table contact_messages
     -> mail automatique sur captivo.contact@gmail.com)
   - Aucune donnée n'est envoyée tant que le visiteur n'a pas validé
   Pour ajouter une réponse : ajouter une entrée dans FAQ (mots-clés sans accents).
   ===================================================================== */
(function () {
  'use strict';
  if (window.__chloePro) return; window.__chloePro = true;
  if (/[?&]julie=non/.test(location.search)) return;

  var GOLD = '#d6b678';
  var AVATAR = 'https://captivo.fr/assets/julie-avatar.png';
  var MAIL = 'captivo.contact@gmail.com';
  // Clé PUBLIQUE de Captivo (faite pour être visible) : les demandes arrivent dans le support Captivo, comme celles de captivo.fr
  var CAPTIVO_KEY = 'sb_publishable_Dmpuq5e7RcVHxg_A7T5p6w_gdetzdd4';

  // ---------------------------------------------------------------- FAQ
  // k : mots-clés (minuscules, sans accents). a : réponse (HTML simple). c : suggestions
  var FAQ = [
    { id: 'quoi', k: ['captivo pro', 'c est quoi', 'cest quoi', 'a quoi ca sert', 'comment ca marche', 'fonctionne', 'presentation', 'logiciel', 'outil'],
      a: '<b>Captivo Pro</b> est l\'outil de gestion des photographes indépendants : vous remplissez <b>un seul formulaire</b> (client, séance, prestations, acompte) et vous obtenez votre <b>devis, contrat et facture</b>, prêts à envoyer.<br><br>Le client signe avec son doigt, sur votre téléphone ou à distance avec un lien. Vous suivez ensuite chaque document : brouillon, envoyé, signé, payé.',
      c: ['Le tarif', 'Signature du client', 'Créer mon compte'] },
    { id: 'tarif', k: ['tarif', 'prix', 'cout', 'coute', 'combien', 'abonnement', 'formule', 'mensuel', 'annuel', 'payant', 'gratuit', 'offert', 'essai', 'offre'],
      a: 'Deux formules, avec les mêmes fonctionnalités :<br>• <b>Mensuel</b> : 7,99 € par mois<br>• <b>Annuel</b> : 85 € par an (soit 10,88 € d\'économie)<br><br>🎁 <b>Offre des fêtes</b> : Captivo Pro est <b>offert jusqu\'au 31 janvier 2027</b>, sans carte bancaire. L\'abonnement devient payant à partir du 1er février 2027.',
      c: ['Résilier', 'Créer mon compte', 'Captivo, c\'est différent ?'] },
    { id: 'resilier', k: ['resilier', 'resiliation', 'arreter', 'desabonner', 'engagement', 'sans engagement', 'stopper'],
      a: 'Vous pouvez <b>résilier à tout moment</b>, sans engagement de durée.<br><br>Un remboursement au prorata de la période restante est possible : la demande se fait uniquement par mail à <a href="mailto:' + MAIL + '">' + MAIL + '</a>, avec votre nom, votre prénom et votre numéro d\'abonnement.',
      c: ['Numéro d\'abonnement', 'Le tarif'] },
    { id: 'rembourser', k: ['prorata', 'argent'],
      a: 'Un remboursement <b>au prorata</b> de la période restante est possible. Envoyez votre demande par mail à <a href="mailto:' + MAIL + '">' + MAIL + '</a> avec votre <b>nom</b>, votre <b>prénom</b> et votre <b>numéro d\'abonnement</b>.',
      c: ['Numéro d\'abonnement', 'Parler à l\'équipe'] },
    { id: 'numero', k: ['numero d abonnement', 'numero abonnement', 'n abonnement', 'fiche d abonnement', 'mon abonnement', 'reference'],
      a: 'Votre numéro d\'abonnement se trouve à deux endroits : <b>dans votre compte</b> Captivo Pro, et sur la <b>fiche d\'abonnement</b> que vous avez reçue par mail.',
      c: ['Résilier', 'Parler à l\'équipe'] },
    { id: 'signature', k: ['signature', 'signer', 'signe', 'doigt', 'a distance', 'lien', 'client doit', 'installer'],
      a: 'Le client signe <b>avec son doigt</b>, directement sur votre téléphone, ou <b>à distance</b> grâce au lien que vous lui envoyez. Il n\'a besoin d\'aucune application ni d\'aucun compte.<br><br>La signature est enregistrée avec la date, l\'heure et la mention « lu et approuvé ».',
      c: ['Valeur légale', 'Droit à l\'image'] },
    { id: 'legal', k: ['valeur legale', 'legal', 'juridique', 'preuve', 'valable', 'contrat valable'],
      a: 'Il s\'agit d\'une <b>signature électronique simple</b> : elle est enregistrée avec la date, l\'heure et « lu et approuvé », et peut servir d\'élément de preuve. Pour un besoin précis, faites valider vos modèles de contrat par un professionnel du droit.',
      c: ['Signature du client'] },
    { id: 'image', k: ['droit a l image', 'publication', 'reseaux sociaux', 'publier', 'book', 'diffusion'],
      a: 'Avant de signer, le client <b>autorise ou refuse chaque lieu de publication</b> : book, réseaux sociaux, site, publicité. Son choix figure sur le contrat.',
      c: ['Signature du client', 'Mentions légales'] },
    { id: 'statut', k: ['micro entreprise', 'auto entrepreneur', 'tva', 'siret', 'statut', 'mentions legales', 'mentions', 'iban', 'logo', 'penalites'],
      a: 'Pas besoin d\'être en micro-entreprise : vous choisissez <b>« Micro-entreprise »</b> (sans TVA) ou <b>« TVA 20 % »</b>, et les mentions légales s\'adaptent.<br><br>Vous pouvez ajouter votre <b>logo</b>, votre <b>IBAN</b>, la cession de droits d\'auteur et les pénalités de retard.',
      c: ['Créer mon compte', 'Le tarif'] },
    { id: 'suivi', k: ['suivi', 'suivre', 'tableau de bord', 'documents', 'statut du devis', 'encaisser', 'paye', 'impaye', 'relance'],
      a: 'Dans « Documents », vous retrouvez le statut de chaque devis (<b>brouillon, envoyé, signé, payé</b>) et les sommes qu\'il vous reste à encaisser.',
      c: ['Signature du client', 'Le tarif'] },
    { id: 'compte', k: ['creer un compte', 'creer mon compte', 'inscription', 'inscrire', 'commencer', 'essayer', 'demarrer'],
      a: 'Cliquez sur <b>« Essayer »</b> en haut de la page, puis créez votre compte avec votre adresse mail. C\'est gratuit jusqu\'au 31 janvier 2027, sans carte bancaire.',
      c: ['Le tarif', 'C\'est quoi Captivo Pro ?'] },
    { id: 'mdp', k: ['mot de passe', 'mdp', 'connexion', 'connecter', 'identifiant', 'oublie', 'login'],
      a: 'Sur la page de connexion, cliquez sur <b>« Mot de passe oublié ? »</b> : vous recevrez un lien par mail pour en choisir un nouveau. Pensez à regarder vos spams.<br><br>Toujours bloqué ? Je peux transmettre votre demande à l\'équipe.',
      c: ['Parler à l\'équipe'] },
    { id: 'captivo', k: ['captivo fr', 'difference', 'different', 'trouver des clients', 'reservation', 'reserver', 'annuaire', 'profil photographe'],
      a: '<b>Captivo</b> (captivo.fr) est la plateforme, 100 % gratuite, où les clients trouvent et réservent un photographe. <b>Captivo Pro</b> est l\'outil en plus pour gérer vos devis, contrats et factures.<br><br>Les deux fonctionnent séparément : vous pouvez utiliser l\'un, l\'autre, ou les deux.',
      c: ['C\'est quoi Captivo Pro ?', 'Le tarif'] },
    { id: 'contact', k: ['contact', 'contacter', 'joindre', 'telephone', 'mail', 'email', 'horaire', 'ouvert', 'support', 'equipe', 'service pro', 'assistance'],
      a: 'Le service pro est <b>inclus dans l\'abonnement</b>. L\'équipe répond du <b>lundi au vendredi, de 8h à 12h et de 14h à 20h</b>, et vous pouvez écrire à tout moment à <a href="mailto:' + MAIL + '">' + MAIL + '</a>… ou je transmets directement votre demande.',
      c: ['Parler à l\'équipe'] },
    { id: 'merci', k: ['merci', 'super', 'parfait', 'genial', 'top', 'ok merci', 'cool'],
      a: 'Avec plaisir ! 😊 N\'hésitez pas si vous avez une autre question.', c: [] },
    { id: 'bonjour', k: ['bonjour', 'salut', 'hello', 'coucou', 'bonsoir', 'hey'],
      a: 'Bonjour ! 👋 Que puis-je faire pour vous ?', c: ['C\'est quoi Captivo Pro ?', 'Le tarif', 'Signature du client'] }
  ];
  // Sujets qu'on ne traite jamais seule : transmis directement à l'équipe
  var SENSITIVE = ['litige', 'probleme avec', 'plainte', 'arnaque', 'escroc', 'pas venu', 'pas venue', 'pas recu mes photos', 'harcel', 'menace',
    'signaler', 'partenariat', 'partenaire', 'collaboration', 'collab', 'presse', 'journaliste', 'sponsor', 'supprimer mon compte', 'suppression', 'donnees personnelles', 'rgpd',
    'bug', 'ne marche pas', 'ne fonctionne pas', 'erreur', 'bloque', 'banni', 'avocat'];
  var CHIP = { 'C\'est quoi Captivo Pro ?': 'quoi', 'Le tarif': 'tarif', 'Résilier': 'resilier', 'Numéro d\'abonnement': 'numero', 'Signature du client': 'signature',
    'Valeur légale': 'legal', 'Droit à l\'image': 'image', 'Mentions légales': 'statut', 'Créer mon compte': 'compte', 'Captivo, c\'est différent ?': 'captivo' };

  // ---------------------------------------------------------------- outils
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9@. ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function byId(id) { for (var i = 0; i < FAQ.length; i++) if (FAQ[i].id === id) return FAQ[i]; return null; }
  function match(text) {
    var t = ' ' + norm(text) + ' ', best = null, score = 0;
    FAQ.forEach(function (f) {
      var s = 0; f.k.forEach(function (k) { if (t.indexOf(' ' + k) !== -1) s += k.length > 6 ? 2 : 1; });
      if (s > score) { score = s; best = f; }
    });
    return best;
  }
  function sensitive(text) { var t = norm(text); return SENSITIVE.some(function (k) { return t.indexOf(k) !== -1; }); }
  // Fermeture exceptionnelle du support (dates incluses, heure de Paris)
  var CLOSED_FROM = '2026-12-24', CLOSED_TO = '2026-12-31';
  function parisDay() {
    try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  }
  function inClosure() { var t = parisDay(); return t >= CLOSED_FROM && t <= CLOSED_TO; }
  function openNow() {
    if (inClosure()) return false;
    try {
      var p = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      var wd = '', h = 0; p.forEach(function (x) { if (x.type === 'weekday') wd = x.value; if (x.type === 'hour') h = +x.value; });
      return !/sam|dim/.test(wd) && ((h >= 8 && h < 12) || (h >= 14 && h < 20));
    } catch (e) { return true; }
  }
  var store = { get: function () { try { return JSON.parse(sessionStorage.getItem('captivo_pro_chloe') || 'null'); } catch (e) { return null; } },
    set: function (v) { try { sessionStorage.setItem('captivo_pro_chloe', JSON.stringify(v)); } catch (e) {} } };

  // ---------------------------------------------------------------- styles
  var css = document.createElement('style');
  css.textContent =
    '.jl-btn{position:fixed;right:18px;bottom:18px;z-index:9996;display:flex;align-items:center;gap:10px;padding:6px 16px 6px 6px;border:1px solid ' + GOLD + ';border-radius:999px;background:rgba(11,10,8,.94);color:#efe9df;cursor:pointer;font:500 13px/1 Inter,system-ui,sans-serif;box-shadow:0 8px 26px rgba(0,0,0,.5);transition:transform .2s}' +
    '.jl-btn:hover{transform:translateY(-2px)}.jl-btn:focus-visible{outline:2px solid ' + GOLD + ';outline-offset:3px}' +
    '.jl-av{width:38px;height:38px;border-radius:50%;object-fit:cover;border:1px solid ' + GOLD + ';background:#1a1712;flex:none}' +
    '.jl-dot{position:absolute;left:36px;bottom:8px;width:10px;height:10px;border-radius:50%;border:2px solid #0b0a08;background:#3c9a5f}.jl-dot.off{background:#8f8674}' +
    '.jl-panel{position:fixed;right:18px;bottom:18px;z-index:9997;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 36px);display:flex;flex-direction:column;background:#0f0e0b;border:1px solid rgba(214,182,120,.55);border-radius:14px;overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.6);font:400 14px/1.5 Inter,system-ui,sans-serif;color:#efe9df}' +
    '.jl-head{display:flex;align-items:center;gap:12px;padding:14px 14px 12px;border-bottom:1px solid rgba(214,182,120,.25);background:#0b0a08}' +
    '.jl-head b{display:block;font:400 17px/1.2 "Playfair Display",Georgia,serif;color:#f3eee6}.jl-head small{display:block;font-size:11.5px;color:#a89f8d;margin-top:2px}' +
    '.jl-x{all:unset;margin-left:auto;cursor:pointer;width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;color:' + GOLD + ';font-size:20px}.jl-x:hover,.jl-x:focus-visible{background:rgba(214,182,120,.15)}' +
    '.jl-log{flex:1;overflow-y:auto;padding:14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}' +
    '.jl-m{max-width:86%;padding:10px 13px;border-radius:14px;word-wrap:break-word}.jl-m a{color:' + GOLD + '}' +
    '.jl-m.bot{align-self:flex-start;background:#1c1915;border:1px solid rgba(214,182,120,.18);border-bottom-left-radius:4px}' +
    '.jl-m.me{align-self:flex-end;background:' + GOLD + ';color:#14120e;border-bottom-right-radius:4px}' +
    '.jl-chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:100%}' +
    '.jl-chip{all:unset;cursor:pointer;padding:8px 12px;border:1px solid rgba(214,182,120,.6);border-radius:999px;color:' + GOLD + ';font-size:12.5px;line-height:1.2}.jl-chip:hover,.jl-chip:focus-visible{background:rgba(214,182,120,.14)}' +
    '.jl-typing{align-self:flex-start;display:flex;gap:4px;padding:12px 14px;background:#1c1915;border-radius:14px}.jl-typing i{width:6px;height:6px;border-radius:50%;background:' + GOLD + ';animation:jlB 1s infinite}.jl-typing i:nth-child(2){animation-delay:.15s}.jl-typing i:nth-child(3){animation-delay:.3s}' +
    '@keyframes jlB{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}' +
    '.jl-form{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(214,182,120,.25);background:#0b0a08}' +
    '.jl-form input{flex:1;min-width:0;background:#1c1915;border:1px solid rgba(214,182,120,.3);border-radius:999px;padding:11px 14px;color:#efe9df;font:inherit;outline:none}.jl-form input:focus{border-color:' + GOLD + '}' +
    '.jl-send{all:unset;cursor:pointer;width:42px;height:42px;flex:none;border-radius:50%;background:' + GOLD + ';color:#14120e;display:flex;align-items:center;justify-content:center}.jl-send:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
    '.jl-foot{padding:0 12px 8px;background:#0b0a08;font-size:10.5px;color:#8f8674;text-align:center}' +
    '.jl-hidden{display:none!important}' +
    '@media(max-width:700px){.jl-btn{right:12px;bottom:12px;padding:4px 13px 4px 4px;gap:8px;font-size:12.5px}.jl-dot{left:34px;bottom:6px}' +
    '.jl-panel{right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0;border:0}}' +
    '@media print{.jl-btn,.jl-panel{display:none!important}}' +
    'body:has(.modal:not([hidden])) .jl-btn{display:none!important}';
  document.head.appendChild(css);

  // ---------------------------------------------------------------- interface
  var on = openNow();
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'jl-btn'; btn.setAttribute('aria-label', 'Support Captivo Pro : discuter avec Chloé, l\'assistante Captivo Pro');
  btn.innerHTML = '<span style="position:relative;display:flex"><img class="jl-av" src="' + AVATAR + '" alt=""><span class="jl-dot' + (on ? '' : ' off') + '"></span></span><span class="jl-lbl">Support Captivo Pro</span>';
  var panel = document.createElement('div');
  panel.className = 'jl-panel jl-hidden'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Chloé, assistante Captivo Pro');
  panel.innerHTML =
    '<div class="jl-head"><img class="jl-av" src="' + AVATAR + '" alt=""><div><b>Chloé</b><small>Assistante Captivo Pro · ' + (on ? 'l\'équipe est en ligne' : (inClosure() ? 'support fermé jusqu\'au 31 décembre' : 'réponse de l\'équipe du lundi au vendredi, 8h–12h et 14h–20h')) + '</small></div>' +
    '<button type="button" class="jl-x" aria-label="Fermer la discussion">×</button></div>' +
    '<div class="jl-log" aria-live="polite"></div>' +
    '<form class="jl-form"><input id="jl-in" type="text" aria-label="Votre question" autocomplete="off" maxlength="500" placeholder="Écrivez votre question…">' +
    '<button type="submit" class="jl-send" aria-label="Envoyer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>' +
    '<div class="jl-foot">Chloé est une assistante automatique. Vos coordonnées ne sont transmises qu\'avec votre accord.</div>';
  var log = panel.querySelector('.jl-log'), form = panel.querySelector('.jl-form'), input = panel.querySelector('#jl-in');

  // état : historique + étape de transmission
  var S = store.get() || { h: [], step: null, lead: {}, misses: 0 };
  function save() { store.set(S); }
  function scroll() { log.scrollTop = log.scrollHeight; }
  function addMsg(who, html, noSave) {
    var d = document.createElement('div'); d.className = 'jl-m ' + who; d.innerHTML = html; log.appendChild(d); scroll();
    if (!noSave) { S.h.push([who, html]); if (S.h.length > 60) S.h.shift(); save(); }
  }
  function chips(list) {
    var old = log.querySelector('.jl-chips'); if (old) old.remove();
    if (!list || !list.length) return;
    var w = document.createElement('div'); w.className = 'jl-chips';
    list.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'jl-chip'; b.textContent = c; b.onclick = function () { userSays(c); }; w.appendChild(b); });
    log.appendChild(w); scroll();
  }
  function botSays(html, ch) {
    var t = document.createElement('div'); t.className = 'jl-typing'; t.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(t); scroll();
    setTimeout(function () { t.remove(); addMsg('bot', html); chips(ch); }, 550 + Math.min(900, html.length * 4));
  }

  // ---------------------------------------------------------------- logique
  function startHandoff(reason) {
    S.step = 'name'; S.lead = { topic: reason || 'Question' }; save();
    botSays('Je préfère transmettre votre demande à l\'équipe Captivo Pro, qui reviendra vers vous <b>par mail</b>' + (openNow() ? ' rapidement.' : (inClosure() ? ' dès sa réouverture, après le 31 décembre (le support est fermé pour les fêtes).' : ' dès sa réouverture (du lundi au vendredi, 8h–12h et 14h–20h).')) + '<br><br>Quel est votre prénom ?', ['Annuler']);
  }
  function handoff(text) {
    if (norm(text) === 'annuler') { S.step = null; save(); botSays('Pas de souci ! Avez-vous une autre question ?', ['C\'est quoi Captivo Pro ?', 'Le tarif', 'Signature du client']); return; }
    if (S.step === 'name') { S.lead.name = text.slice(0, 60); S.step = 'email'; save(); botSays('Merci ' + esc(S.lead.name) + ' ! Quelle adresse mail pour vous répondre ?', ['Annuler']); return; }
    if (S.step === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text)) { botSays('Hmm, cette adresse ne semble pas valide. Pouvez-vous la vérifier ?', ['Annuler']); return; }
      S.lead.email = text.trim(); S.step = 'msg'; save();
      botSays('Parfait. Décrivez votre demande en quelques mots (document concerné, ce qui se passe, message d\'erreur…) : je joins aussi notre échange.', ['Annuler']); return;
    }
    if (S.step === 'msg') { S.lead.msg = text.slice(0, 1500); send(); }
  }
  function transcript() {
    return S.h.slice(-16).map(function (m) { var d = document.createElement('div'); d.innerHTML = m[1].replace(/<br\s*\/?>/g, '\n'); return (m[0] === 'me' ? 'Visiteur : ' : 'Chloé : ') + d.textContent; }).join('\n');
  }
  function send() {
    S.step = 'sending'; save();
    var msg = S.lead.msg + '\n\n— Conversation avec Chloé (' + location.pathname + ') —\n' + transcript();
    var done = function (ok) {
      S.step = null; save();
      if (ok) botSays('C\'est transmis ✓<br>L\'équipe Captivo Pro vous répondra à <b>' + esc(S.lead.email) + '</b>' + (openNow() ? ', en général dans la journée.' : (inClosure() ? ' dès la réouverture du support, après le 31 décembre.' : ' dès la réouverture du support (du lundi au vendredi, 8h–12h et 14h–20h).')) + '<br><br>Autre chose ?', ['Le tarif', 'Signature du client']);
      else botSays('Oups, l\'envoi n\'a pas fonctionné. 😕 Écrivez-nous directement à <a href="mailto:' + MAIL + '">' + MAIL + '</a>, on vous répondra vite.', []);
    };
    fetch('https://pieyxpbfjjpshzyevdxu.supabase.co/rest/v1/contact_messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: CAPTIVO_KEY, Authorization: 'Bearer ' + CAPTIVO_KEY, Prefer: 'return=minimal' },
      body: JSON.stringify({ photographer_id: null, name: S.lead.name, email: S.lead.email, subject: 'Captivo Pro — Assistante Chloé — ' + S.lead.topic, message: msg, read: false })
    }).then(function (r) { done(r.ok); }, function () { done(false); });
  }
  function userSays(text) {
    text = (text || '').trim(); if (!text || S.step === 'sending') return;
    chips(null); addMsg('me', esc(text));
    if (S.step) { handoff(text); return; }
    if (text === 'Parler à l\'équipe' || /^(parler|humain|conseiller)/.test(norm(text)) || /(parler a (quelqu|un |une |l equipe|quelqu un)|un humain|une vraie personne|un conseiller|une conseillere|etre rappele|me rappeler)/.test(norm(text))) { startHandoff('Demande de contact'); return; }
    if (CHIP[text]) { var f0 = byId(CHIP[text]); botSays(f0.a, f0.c); return; }
    if (sensitive(text)) { startHandoff('Sujet sensible'); return; }
    var f = match(text);
    if (f) { S.misses = 0; save(); botSays(f.a, f.c); return; }
    S.misses = (S.misses || 0) + 1; save();
    if (S.misses >= 2) { startHandoff('Question sans réponse'); return; }
    botSays('Je ne suis pas sûre d\'avoir bien compris. 🤔 Pouvez-vous reformuler ? Voici ce que je sais faire :', ['C\'est quoi Captivo Pro ?', 'Le tarif', 'Signature du client', 'Parler à l\'équipe']);
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value; input.value = ''; userSays(v); });
  function open() {
    panel.classList.remove('jl-hidden'); btn.classList.add('jl-hidden');
    if (!log.childNodes.length) {
      if (S.h.length) { S.h.forEach(function (m) { addMsg(m[0], m[1], true); }); if (S.step === 'sending') S.step = null; chips(['Le tarif', 'Parler à l\'équipe']); }
      else botSays('Bonjour, je suis <b>Chloé</b>, l\'assistante de Captivo Pro ✨<br>Je réponds à vos questions sur l\'outil, l\'abonnement, la signature de vos clients… et je transmets à l\'équipe si besoin.', ['C\'est quoi Captivo Pro ?', 'Le tarif', 'Signature du client', 'Parler à l\'équipe']);
    }
    setTimeout(function () { input.focus(); }, 50);
  }
  function close() { panel.classList.add('jl-hidden'); btn.classList.remove('jl-hidden'); btn.focus(); }
  btn.addEventListener('click', open);
  panel.querySelector('.jl-x').addEventListener('click', close);
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });


  // ---------------------------------------------------------------- fenêtre « fermeture pour les fêtes »
  // Affichée à l'arrivée sur le site jusqu'au 31 décembre inclus, une fois par visite.
  function holidayNotice() {
    if (parisDay() > CLOSED_TO || /[?&]annonce=non/.test(location.search)) return;
    try { if (sessionStorage.getItem('captivo_pro_annonce')) return; } catch (e) {}
    var st = document.createElement('style');
    st.textContent =
      '.hn-back{position:fixed;inset:0;z-index:10000;background:rgba(5,4,3,.72);display:flex;align-items:center;justify-content:center;padding:18px;animation:hnIn .35s ease}' +
      '.hn-box{position:relative;width:100%;max-width:440px;background:#0b0a08;border:1px solid ' + GOLD + ';border-radius:6px;padding:34px 30px 28px;text-align:center;color:#efe9df;box-shadow:0 24px 70px rgba(0,0,0,.6);animation:hnUp .45s ease}' +
      '.hn-box:before{content:"";position:absolute;inset:7px;border:1px solid rgba(214,182,120,.22);border-radius:3px;pointer-events:none}' +
      '.hn-em{width:52px;height:52px;margin:0 auto 14px;border-radius:50%;border:1px solid ' + GOLD + ';display:flex;align-items:center;justify-content:center;font:400 26px/1 "Playfair Display",Georgia,serif;color:' + GOLD + '}' +
      '.hn-eb{font:600 10.5px/1.4 Cinzel,Georgia,serif;letter-spacing:.34em;color:' + GOLD + ';text-transform:uppercase}' +
      '.hn-box h2{margin:12px 0 14px;font:400 29px/1.15 "Playfair Display",Georgia,serif;color:#f3eee6}.hn-box h2 i{color:' + GOLD + '}' +
      '.hn-box p{margin:0 0 12px;font:400 14.5px/1.6 Inter,system-ui,sans-serif;color:#cfc7b8}.hn-box p b{color:#f3eee6;font-weight:600}' +
      '.hn-ok{all:unset;cursor:pointer;margin-top:10px;display:inline-block;padding:13px 26px;background:' + GOLD + ';color:#14120e;font:600 12px/1 Cinzel,Georgia,serif;letter-spacing:.18em;text-transform:uppercase;border-radius:2px}' +
      '.hn-ok:hover{background:#e3c78f}.hn-ok:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
      '.hn-x{all:unset;cursor:pointer;position:absolute;top:10px;right:12px;width:36px;height:36px;display:flex;align-items:center;justify-content:center;color:' + GOLD + ';font-size:22px;border-radius:50%}.hn-x:hover,.hn-x:focus-visible{background:rgba(214,182,120,.15)}' +
      '.hn-box{overflow:hidden;padding-top:74px;padding-bottom:40px;background:radial-gradient(70% 45% at 50% 0%,rgba(179,36,47,.16),transparent 70%),radial-gradient(60% 40% at 50% 100%,rgba(214,182,120,.10),transparent 70%),#0b0a08}' +
      '.hn-snow{position:absolute;inset:0;pointer-events:none;overflow:hidden}.hn-snow i{position:absolute;top:-6px;border-radius:50%;background:#fff;opacity:.55;animation:hnSnow 6s linear infinite}' +
      '@keyframes hnSnow{to{transform:translateY(560px)}}' +
      '.hn-orn{position:absolute;top:0;transform-origin:50% 0;animation:hnSw 4s ease-in-out infinite;pointer-events:none}@keyframes hnSw{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-5deg)}}' +
      '.hn-star{position:absolute;color:' + GOLD + ';animation:hnTw 2.2s ease-in-out infinite;pointer-events:none}@keyframes hnTw{0%,100%{opacity:.25}50%{opacity:1}}' +
      '.hn-holly{position:absolute;pointer-events:none}.hn-h1{left:4px;bottom:6px}.hn-h2{right:4px;bottom:6px}' +
      '.hn-em{position:relative;width:52px;height:52px;margin:-38px auto 22px;border:0}.hn-em span{position:absolute;inset:0;border-radius:50%;border:1px solid ' + GOLD + ';display:flex;align-items:center;justify-content:center;background:#0b0a08}' +
      '.hn-wr{position:absolute;left:50%;top:50%;width:92px;height:92px;transform:translate(-50%,-50%)}' +
      '.hn-box>*:not(.hn-snow):not(.hn-orn):not(.hn-star):not(.hn-holly):not(.hn-x){position:relative}' +
      '.hn-sig{margin-top:18px;font:500 9.5px/1 Cinzel,Georgia,serif;letter-spacing:.3em;color:#8f8674}' +
      '@keyframes hnIn{from{opacity:0}to{opacity:1}}@keyframes hnUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '@media (prefers-reduced-motion:reduce){.hn-back,.hn-box,.hn-snow i,.hn-orn,.hn-star{animation:none}}@media print{.hn-back{display:none}}';
    document.head.appendChild(st);
    var back = document.createElement('div');
    back.className = 'hn-back';
    back.innerHTML =
      '<div class="hn-box" role="dialog" aria-modal="true" aria-labelledby="hn-t">' +
      '<div class="hn-snow" aria-hidden="true"><i style="left:0%;animation-delay:-0.00s;animation-duration:5s;width:2px;height:2px"></i><i style="left:37%;animation-delay:-0.73s;animation-duration:6s;width:3px;height:3px"></i><i style="left:74%;animation-delay:-1.46s;animation-duration:7s;width:4px;height:4px"></i><i style="left:11%;animation-delay:-2.19s;animation-duration:8s;width:2px;height:2px"></i><i style="left:48%;animation-delay:-2.92s;animation-duration:5s;width:3px;height:3px"></i><i style="left:85%;animation-delay:-3.65s;animation-duration:6s;width:4px;height:4px"></i><i style="left:22%;animation-delay:-4.38s;animation-duration:7s;width:2px;height:2px"></i><i style="left:59%;animation-delay:-5.11s;animation-duration:8s;width:3px;height:3px"></i><i style="left:96%;animation-delay:-5.84s;animation-duration:5s;width:4px;height:4px"></i><i style="left:33%;animation-delay:-0.57s;animation-duration:6s;width:2px;height:2px"></i><i style="left:70%;animation-delay:-1.30s;animation-duration:7s;width:3px;height:3px"></i><i style="left:7%;animation-delay:-2.03s;animation-duration:8s;width:4px;height:4px"></i><i style="left:44%;animation-delay:-2.76s;animation-duration:5s;width:2px;height:2px"></i><i style="left:81%;animation-delay:-3.49s;animation-duration:6s;width:3px;height:3px"></i><i style="left:18%;animation-delay:-4.22s;animation-duration:7s;width:4px;height:4px"></i><i style="left:55%;animation-delay:-4.95s;animation-duration:8s;width:2px;height:2px"></i><i style="left:92%;animation-delay:-5.68s;animation-duration:5s;width:3px;height:3px"></i><i style="left:29%;animation-delay:-0.41s;animation-duration:6s;width:4px;height:4px"></i><i style="left:66%;animation-delay:-1.14s;animation-duration:7s;width:2px;height:2px"></i><i style="left:3%;animation-delay:-1.87s;animation-duration:8s;width:3px;height:3px"></i><i style="left:40%;animation-delay:-2.60s;animation-duration:5s;width:4px;height:4px"></i><i style="left:77%;animation-delay:-3.33s;animation-duration:6s;width:2px;height:2px"></i></div>' +
      '<div class="hn-orn" style="left:34px;animation-delay:0s" aria-hidden="true"><svg width="26" height="64" viewBox="0 0 26 64"><line x1="13" y1="0" x2="13" y2="34" stroke="#d6b678" stroke-width="1" opacity=".7"/><rect x="9" y="34" width="8" height="5" rx="1" fill="#d6b678"/><circle cx="13" cy="50" r="11" fill="#b3242f"/><ellipse cx="9" cy="45" rx="3" ry="4.5" fill="#fff" opacity=".28"/></svg></div><div class="hn-orn" style="left:66px;animation-delay:-1.2s" aria-hidden="true"><svg width="26" height="88" viewBox="0 0 26 88"><line x1="13" y1="0" x2="13" y2="58" stroke="#d6b678" stroke-width="1" opacity=".7"/><rect x="9" y="58" width="8" height="5" rx="1" fill="#d6b678"/><circle cx="13" cy="74" r="11" fill="#d6b678"/><ellipse cx="9" cy="69" rx="3" ry="4.5" fill="#fff" opacity=".28"/></svg></div><div class="hn-orn" style="right:40px;animation-delay:-0.6s" aria-hidden="true"><svg width="26" height="76" viewBox="0 0 26 76"><line x1="13" y1="0" x2="13" y2="46" stroke="#d6b678" stroke-width="1" opacity=".7"/><rect x="9" y="46" width="8" height="5" rx="1" fill="#d6b678"/><circle cx="13" cy="62" r="11" fill="#2f6b45"/><ellipse cx="9" cy="57" rx="3" ry="4.5" fill="#fff" opacity=".28"/></svg></div>' +
      '<span class="hn-star" style="left:8%;top:30%;font-size:9px;animation-delay:0s" aria-hidden="true">✦</span><span class="hn-star" style="left:90%;top:38%;font-size:11px;animation-delay:0.6s" aria-hidden="true">✦</span><span class="hn-star" style="left:14%;top:62%;font-size:8px;animation-delay:1.1s" aria-hidden="true">✦</span><span class="hn-star" style="left:86%;top:70%;font-size:10px;animation-delay:0.3s" aria-hidden="true">✦</span><span class="hn-star" style="left:22%;top:14%;font-size:7px;animation-delay:0.9s" aria-hidden="true">✦</span><span class="hn-star" style="left:78%;top:18%;font-size:8px;animation-delay:1.4s" aria-hidden="true">✦</span><span class="hn-star" style="left:6%;top:86%;font-size:9px;animation-delay:0.5s" aria-hidden="true">✦</span><span class="hn-star" style="left:94%;top:90%;font-size:7px;animation-delay:1.7s" aria-hidden="true">✦</span>' +
      '<svg class="hn-holly hn-h1" width="64" height="34" viewBox="-32 -14 64 30" aria-hidden="true"><g transform="translate(0 0) rotate(-12) scale(1.3)"><path d="M0 0 C-6 -3 -10 -2 -14 -6 C-13 -2 -17 0 -20 0 C-17 1 -15 4 -16 8 C-12 5 -8 6 -4 4 Z" fill="#2f6b45"/><path d="M0 0 C6 -3 10 -2 14 -6 C13 -2 17 0 20 0 C17 1 15 4 16 8 C12 5 8 6 4 4 Z" fill="#1f4a33"/><circle cx="-3" cy="-2" r="3" fill="#c42b36"/><circle cx="3" cy="-3" r="3" fill="#c42b36"/><circle cx="0" cy="2" r="3" fill="#d8323e"/></g></svg>' +
      '<svg class="hn-holly hn-h2" width="64" height="34" viewBox="-32 -14 64 30" aria-hidden="true"><g transform="translate(0 0) rotate(168) scale(1.3)"><path d="M0 0 C-6 -3 -10 -2 -14 -6 C-13 -2 -17 0 -20 0 C-17 1 -15 4 -16 8 C-12 5 -8 6 -4 4 Z" fill="#2f6b45"/><path d="M0 0 C6 -3 10 -2 14 -6 C13 -2 17 0 20 0 C17 1 15 4 16 8 C12 5 8 6 4 4 Z" fill="#1f4a33"/><circle cx="-3" cy="-2" r="3" fill="#c42b36"/><circle cx="3" cy="-3" r="3" fill="#c42b36"/><circle cx="0" cy="2" r="3" fill="#d8323e"/></g></svg>' +
      '<button type="button" class="hn-x" aria-label="Fermer">×</button>' +
      '<div class="hn-em" aria-hidden="true"><svg class="hn-wr" viewBox="0 0 80 80"><g transform="rotate(0 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(20 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(40 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(60 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(80 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(100 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(120 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(140 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(160 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(180 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(200 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(220 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(240 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(260 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(280 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(300 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><g transform="rotate(320 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#23523a" transform="rotate(-35)"/></g><g transform="rotate(340 40 40) translate(40 5)"><path d="M0 0 c4 1.5 5 5.5 3 8 c3 0 3.5 3 1.5 5 c-2 2 -4.5 .5 -4.5 .5 c0 0 -2 1.5 -4.5 -.5 c-2 -2 -1.5 -5 1.5 -5 c-2 -2.5 -1 -6.5 3 -8 z" fill="#2f6b45" transform="rotate(35)"/></g><circle cx="72.5" cy="50.0" r="2.6" fill="#c42b36"/><circle cx="52.3" cy="71.7" r="2.6" fill="#c42b36"/><circle cx="22.8" cy="69.3" r="2.6" fill="#c42b36"/><circle cx="6.3" cy="44.8" r="2.6" fill="#c42b36"/><circle cx="15.3" cy="16.6" r="2.6" fill="#c42b36"/><circle cx="43.0" cy="6.1" r="2.6" fill="#c42b36"/><circle cx="68.4" cy="21.3" r="2.6" fill="#c42b36"/></svg><span>C</span></div>' +
      '<div class="hn-eb">Noël &amp; Nouvel An</div>' +
      '<h2 id="hn-t">Joyeux <i>Noël</i><br>&amp; belle année <i>2027</i></h2>' +
      '<p>Le support Captivo Pro sera <b>exceptionnellement fermé du 24 au 31 décembre</b>.</p>' +
      '<p>Captivo Pro reste accessible : vous pouvez toujours créer vos devis, contrats et factures et les faire signer.</p>' +
      '<p>Toute l\'équipe Captivo Pro vous souhaite de très belles fêtes de fin d\'année ✨</p>' +
      '<button type="button" class="hn-ok">Continuer</button>' +
      '<div class="hn-sig">Devis · Contrats · Factures</div></div>';
    var last = document.activeElement;
    function shut() {
      try { sessionStorage.setItem('captivo_pro_annonce', '1'); } catch (e) {}
      document.removeEventListener('keydown', key); back.remove(); if (last && last.focus) last.focus();
    }
    function key(e) {
      if (e.key === 'Escape') shut();
      if (e.key === 'Tab') { var f = back.querySelectorAll('button'), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    }
    back.querySelector('.hn-ok').onclick = shut; back.querySelector('.hn-x').onclick = shut;
    back.addEventListener('click', function (e) { if (e.target === back) shut(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(back);
    setTimeout(function () { var b = back.querySelector('.hn-ok'); if (b) b.focus(); }, 60);
  }
  // Pied de page : pendant la fermeture, le voyant indique « Support fermé (fêtes) »
  function footerClosure() {
    if (!inClosure()) return;
    function apply() {
      var st = document.getElementById('st'), t = document.getElementById('stt'), n = document.getElementById('stn');
      if (st) st.className = 'st off'; if (t) t.textContent = 'Fermé pour les fêtes'; if (n) n.textContent = 'Le support rouvre après le 31 décembre';
    }
    apply(); setInterval(apply, 5000);
  }

  function mount() { document.body.appendChild(btn); document.body.appendChild(panel); footerClosure(); setTimeout(holidayNotice, 700); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.CaptivoProChloe = { open: open, close: close };
})();
