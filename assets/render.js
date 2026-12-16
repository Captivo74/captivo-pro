// Rendu partagé des documents (outil photographe + page de signature client)
(function(){
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const eur=n=>new Intl.NumberFormat('fr-FR',{style:'currency',currency:'EUR'}).format(n||0);
const num=n=>Number(n)||0;
const dfr=d=>{try{return d?new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}):'à définir'}catch(e){return d}};
const DIFF=[
 ['book','Book et portfolio du photographe (papier ou en ligne)'],
 ['reseaux','Réseaux sociaux (Instagram, Facebook, TikTok, etc.)'],
 ['site','Site web du photographe'],
 ['pub','Publicité et supports imprimés (flyers, expositions, presse)'],
 ['ailleurs','Partout ailleurs : toute autre publication, à l’initiative du photographe']
];
function totals(S){const ht=S.lignes.reduce((a,l)=>a+num(l.q)*num(l.p),0);const tv=S.tva==='20';const tva=tv?Math.round(ht*20)/100:0;return{ht,tv,tva,total:ht+tva}}
function offered(S,k){return !S.offre||S.offre[k]!==false}
function diffBlock(S,o){
  const rows=DIFF.filter(([k])=>offered(S,k)).map(([k,l])=>{
    const v=(S.diffusion||{})[k];
    const a=v==='oui'?'<b>✓ Autorisé</b>':v==='non'?'<b>✗ Non autorisé</b>':'<i>à renseigner par le client avant signature</i>';
    return `<tr><td>${esc(l)}</td><td style="text-align:right;white-space:nowrap">${a}</td></tr>`}).join('');
  return `<h3>Article 6. Publication des photos</h3><p>Le photographe ne peut publier les photos de la séance que dans les lieux ci-dessous, et seulement si le client les a autorisés <b>avant la signature du contrat</b>. Tout lieu non autorisé, ou non listé, est interdit sans nouvel accord écrit du client.</p><table><tbody>${rows}</tbody></table><p><small>Le client peut retirer son autorisation pour l’avenir à tout moment, en écrivant au photographe. Si des tiers sont visibles sur les photos (invités, enfants), le client confirme avoir leur accord ou celui de leurs représentants légaux.</small></p>`;
}
function renderDoc(S,o){
  o=o||{};const T=totals(S),total=T.total,tv=T.tv,ht=T.ht,tva=T.tva;
  const ac=Math.round(total*num(S.ac))/100;
  const ref=o.numero||'à l’enregistrement';
  const lg=o.logo?`<img src="${o.logo}" alt="" class="lg">`:'';
  const head=t=>`${lg}<h2>${t}</h2><div class="meta">N° ${esc(ref)}, ${o.date?'émis le '+esc(o.date):'brouillon'}</div><div class="parties"><div><b>${esc(S.ph.nom)}</b><br>${S.ph.siret?'SIRET '+esc(S.ph.siret)+'<br>':''}${esc(S.ph.ville)}</div><div><b>${esc(S.cl.nom)}</b><br>${esc(S.cl.adr)}</div></div>`;
  const rows=S.lignes.map(l=>`<tr><td>${esc(l.d)}</td><td>${num(l.q)}</td><td>${eur(num(l.p))}</td><td>${eur(num(l.q)*num(l.p))}</td></tr>`).join('');
  const tt=tv?`<tr class="tot"><td colspan="3">Total HT</td><td>${eur(ht)}</td></tr><tr class="tot"><td colspan="3">TVA 20 %</td><td>${eur(tva)}</td></tr><tr class="tot"><td colspan="3">Total TTC</td><td>${eur(total)}</td></tr>`:`<tr class="tot"><td colspan="3">Total</td><td>${eur(total)}</td></tr>`;
  const vat=tv?'':'<small>TVA non applicable, article 293 B du CGI.</small>';
  const table=extra=>`<table><thead><tr><th>Prestation</th><th>Qté</th><th>Prix</th><th>Total</th></tr></thead><tbody>${rows}${tt}${extra||''}</tbody></table>${vat}`;
  const pay=S.ph.iban?`<p>Règlement par virement : IBAN ${esc(S.ph.iban)}.</p>`:'';
  const sess=`${esc(S.seance)} du ${dfr(S.date)}, ${esc(S.lieu)}`;
  const sg=o.sig?`<img src="${o.sig}" alt="Signature du client" class="sg"><br><small>${o.signer?esc(o.signer)+', ':''}signé le ${esc(o.sigDate)}, « lu et approuvé »</small>`:'';
  const psg=o.phSig?`<img src="${o.phSig}" alt="Signature du photographe" class="sg"><br><small>${esc(S.ph.nom)}${o.phDate?', signé le '+esc(o.phDate):''}</small>`:`<small>${esc(S.ph.nom)}</small>`;
  const sign=`<div class="sign"><div>Le photographe<br>${psg}</div><div>Le client<br>${sg||'<small>Date, signature et mention « lu et approuvé »</small>'}</div></div>`;
  if(S.type==='devis')return head('Devis')+`<p>Séance : ${sess}.</p>`+table(`<tr class="big"><td colspan="3">Acompte à la signature (${num(S.ac)} %)</td><td>${eur(ac)}</td></tr>`)+`<p>Devis valable 30 jours. Le solde de ${eur(total-ac)} est dû à la livraison des photos.</p>${pay}<div class="sign"><div>Le photographe<br>${psg}</div><div>Bon pour accord (le client)<br>${sg||'<small>Date et signature du client</small>'}</div></div>`;
  if(S.type==='facture')return head('Facture')+`<p>Séance : ${sess}.</p>`+table(`<tr class="tot"><td colspan="3">Acompte déjà versé</td><td>− ${eur(ac)}</td></tr><tr class="big"><td colspan="3">Reste à payer</td><td>${eur(total-ac)}</td></tr>`)+`<p>Paiement sous 30 jours par virement. En cas de retard, pénalités au taux de trois fois le taux d’intérêt légal et indemnité forfaitaire de 40 € pour frais de recouvrement (clients professionnels).</p>${pay}<div class="sign"><div>Le photographe<br>${psg}</div></div>`;
  return head('Contrat de prestation photographique')+`<h3>Article 1. Objet</h3><p>Le photographe réalise pour le client une séance photo : ${sess}.</p><h3>Article 2. Prix et acompte</h3><p>Le prix total est de ${eur(total)} ${tv?'TTC (dont TVA 20 %)':'(TVA non applicable, art. 293 B du CGI)'}. Un acompte de ${eur(ac)} (${num(S.ac)} %) est versé à la signature et n’est pas remboursable en cas d’annulation par le client. Le solde est payable à la livraison.</p>${pay}<h3>Article 3. Livraison</h3><p>Les photos retouchées sont livrées en galerie en ligne sous ${num(S.delai)} semaines après la séance.</p><h3>Article 4. Cession des droits</h3><p>Le photographe reste titulaire des droits d’auteur. Il cède au client, à compter du paiement intégral, un droit d’utilisation pour un usage ${esc(String(S.usage).toLowerCase())}, en France, pour ${num(S.duree)} ans. Toute autre utilisation nécessite son accord écrit.</p><h3>Article 5. Annulation</h3><p>En cas d’annulation par le photographe, l’acompte est restitué. En cas de force majeure, la séance est reportée à une date convenue ensemble.</p>`+diffBlock(S,o)+sign;
}
window.CPR={renderDoc,DIFF,offered,totals,eur,esc,num,dfr};
})();
