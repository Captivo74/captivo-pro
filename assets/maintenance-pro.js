/* Captivo Pro — mode maintenance (activé depuis /admin/). Clé publique uniquement. */
(function(){
  var U='https://gpkbgvwnunzkrpbjpdzu.supabase.co', K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdwa2JndndudW56a3JwYmpwZHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTQ4OTMsImV4cCI6MjExMTg5MDg5M30.VAiHCnn2fJQlwnuWfOrSvVskNKPXZrPGr3VamZNM5Zs';
  if(location.pathname.indexOf('/admin')===0) return;
  var forced=/[?&]apercu-maintenance=1/.test(location.search);
  var d=document, H=d.documentElement;
  var st=d.createElement('style');
  st.textContent='html.cpm-wait body{visibility:hidden}'+
  'body.cpm-on>*:not(#cpm){display:none!important}body.cpm-on{overflow:hidden!important;margin:0}'+
  '#cpm{position:fixed;inset:0;z-index:2147483647;background:radial-gradient(1200px 600px at 50% -10%,#2a2112 0%,#0b0a08 55%,#070605 100%);color:#efe9dd;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:flex;flex-direction:column;overflow:auto}'+
  '#cpm .b{display:flex;align-items:center;justify-content:center;gap:10px;padding:26px 20px 0;font-family:Georgia,serif;font-size:20px;letter-spacing:.02em}#cpm .b em{color:#d6b678}'+
  '#cpm main{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 22px}'+
  '#cpm .em{position:relative;width:112px;height:112px;margin-bottom:30px}'+
  '#cpm .em:before{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:#d6b678;border-right-color:rgba(214,182,120,.35);animation:cpmr 2.4s linear infinite}'+
  '#cpm .em:after{content:"";position:absolute;inset:10px;border-radius:50%;border:1px solid rgba(214,182,120,.25)}'+
  '#cpm .em span{position:absolute;inset:20px;border-radius:50%;background:linear-gradient(145deg,#1c1812,#0d0c0a);box-shadow:0 0 40px rgba(214,182,120,.18),inset 0 0 0 1px rgba(214,182,120,.35);display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;font-size:36px;color:#d6b678}'+
  '#cpm .k{font-size:12px;letter-spacing:.32em;color:#d6b678;margin-bottom:16px}'+
  '#cpm h1{font-family:Georgia,serif;font-weight:400;font-size:clamp(32px,6vw,54px);line-height:1.12;margin:0 0 18px;max-width:780px}#cpm h1 em{color:#d6b678}'+
  '#cpm p.t{max-width:540px;color:#bdb4a3;font-size:16px;line-height:1.65;margin:0 0 30px;white-space:pre-line}'+
  '#cpm .pg{display:flex;flex-direction:column;align-items:center;gap:10px;font-size:13px;color:#8f877a}'+
  '#cpm .tr{width:240px;height:4px;border-radius:4px;background:rgba(214,182,120,.15);overflow:hidden}'+
  '#cpm .br{width:40%;height:100%;border-radius:4px;background:linear-gradient(90deg,transparent,#d6b678,transparent);animation:cpmb 1.8s ease-in-out infinite}'+
  '#cpm .re{margin-top:28px;font-size:13px;color:#8f877a}'+
  '#cpm footer{padding:22px 20px 30px;text-align:center;font-size:13px;color:#8f877a;border-top:1px solid rgba(214,182,120,.12)}#cpm footer a{color:#d6b678;text-decoration:none}'+
  '#cpm .ap{position:fixed;top:12px;left:50%;transform:translateX(-50%);background:#d6b678;color:#0b0a08;font-size:12px;font-weight:600;padding:6px 14px;border-radius:99px}'+
  '@keyframes cpmr{to{transform:rotate(360deg)}}@keyframes cpmb{0%{transform:translateX(-110%)}100%{transform:translateX(260%)}}'+
  '@media (prefers-reduced-motion:reduce){#cpm .em:before,#cpm .br{animation:none}}'+
  '.cpm-adm{position:fixed;bottom:14px;left:14px;z-index:2147483646;background:#b23a3a;color:#fff;font:600 12px/1.3 system-ui,sans-serif;padding:8px 12px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.35)}';
  (d.head||H).appendChild(st);
  H.classList.add('cpm-wait');
  var done=false; function reveal(){H.classList.remove('cpm-wait')}
  var safety=setTimeout(function(){if(!done){done=true;reveal()}},3000);
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  function whenBody(f){if(d.body)f();else d.addEventListener('DOMContentLoaded',f)}
  function token(){try{var r=localStorage.getItem('sb-gpkbgvwnunzkrpbjpdzu-auth-token');return r?JSON.parse(r).access_token:null}catch(e){return null}}
  function get(){return fetch(U+'/rest/v1/pro_settings?id=eq.1&select=maintenance,message',{headers:{apikey:K,Authorization:'Bearer '+K},cache:'no-store'}).then(function(r){return r.json()}).then(function(a){return a&&a[0]})}
  function isAdmin(){var t=token();if(!t)return Promise.resolve(false);
    return fetch(U+'/rest/v1/rpc/is_admin',{method:'POST',headers:{apikey:K,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:'{}'}).then(function(r){return r.ok?r.json():false}).catch(function(){return false})}
  function page(msg){
    whenBody(function(){
      if(d.getElementById('cpm'))return;
      var m=d.createElement('div');m.id='cpm';m.setAttribute('role','main');
      m.innerHTML='<div class="b"><span>Captivo<em>Pro</em></span></div>'+
      '<main><div class="em"><span>C</span></div><div class="k">MAINTENANCE EN COURS</div>'+
      '<h1>Captivo Pro <em>se refait une beauté.</em></h1>'+
      '<p class="t">'+esc(msg||"Nous améliorons Captivo Pro pour vous. Vos devis, contrats et factures sont en sécurité, et tout revient très vite !")+'</p>'+
      '<div class="pg"><div class="tr"><div class="br"></div></div><span>Mise à jour en cours</span></div>'+
      '<div class="re">Cette page se rechargera toute seule dès que le site sera de retour.</div></main>'+
      '<footer>Une question ? <a href="mailto:captivo.contact@gmail.com">captivo.contact@gmail.com</a> · <a href="https://captivo.fr">captivo.fr</a></footer>'+
      (forced?'<div class="ap">Aperçu de la page de maintenance</div>':'');
      d.body.appendChild(m);d.body.classList.add('cpm-on');d.title='Captivo Pro — Maintenance en cours';reveal();
      if(!forced)setInterval(function(){get().then(function(s){if(s&&!s.maintenance)location.reload()}).catch(function(){})},45000);
    });
  }
  get().then(function(s){
    if(forced){done=true;clearTimeout(safety);page(s&&s.message);return}
    if(!s||!s.maintenance){done=true;clearTimeout(safety);reveal();return}
    return isAdmin().then(function(adm){
      done=true;clearTimeout(safety);
      if(adm){reveal();whenBody(function(){var b=d.createElement('div');b.className='cpm-adm';b.textContent='Maintenance activée — tu vois le site car tu es admin';d.body.appendChild(b)});return}
      page(s.message);
    });
  }).catch(function(){done=true;clearTimeout(safety);reveal()});
})();
