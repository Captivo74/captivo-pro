/* ---------------- COMPTEUR DE VISITES (captivo-pro.fr) ----------------
   Mesure d'audience interne et anonyme : un identifiant aléatoire valable le temps de la visite
   (sessionStorage, effacé à la fermeture de l'onglet), aucun cookie, aucune donnée personnelle. */
(function(){
  try{
    if(navigator.webdriver||/bot|crawl|spider|slurp|preview|lighthouse/i.test(navigator.userAgent))return;
    if(/(^|\/)admin/i.test(location.pathname))return;
    var id=sessionStorage.getItem('cv_id');
    if(!id){id=(window.crypto&&crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36)).replace(/-/g,'').slice(0,24);sessionStorage.setItem('cv_id',id);}
    var path=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'/')||'/';
    var ref='';try{if(document.referrer){var u=new URL(document.referrer);if(u.host!==location.host)ref=u.host;}}catch(e){}
    var K='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdwa2JndndudW56a3JwYmpwZHp1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTQ4OTMsImV4cCI6MjExMTg5MDg5M30.VAiHCnn2fJQlwnuWfOrSvVskNKPXZrPGr3VamZNM5Zs';
    fetch('https://gpkbgvwnunzkrpbjpdzu.supabase.co/rest/v1/rpc/log_visit',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',apikey:K,Authorization:'Bearer '+K},
      body:JSON.stringify({p_path:path,p_visitor:id,p_ref:ref||null})}).catch(function(){});
  }catch(e){}
})();
