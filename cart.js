// PrintWaveo – panier (gardé dans le navigateur du client) + paiement Stripe ou commande à payer plus tard
(function(){
const KEY='pw_cart_v1';
// Adresse du petit serveur de paiement (Cloudflare Worker). Vide = bouton « Payer maintenant » masqué.
const CHECKOUT_URL=window.PW_CHECKOUT_URL||'https://paiement.printwaveo.workers.dev';
const WA='33753413945';
const FREE=50;
// mêmes règles que poids.js et le serveur de paiement
const COLI=[[500,7.9],[1000,9.9],[2000,11.9],[5000,17.9]];
const ZONES={z3:{km:3,prix:10,free:true},z10:{km:10,prix:25},z25:{km:25,prix:45},z50:{km:50,prix:70}};
// Liens Stripe « montant du panier » (en attendant le serveur de paiement)
const eur=v=>v.toFixed(2).replace('.',',')+'\u00a0€';
let st={items:[],mode:'r'};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.items))st=s;}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}};
const sub=()=>st.items.reduce((s,i)=>s+i.price*i.qty,0);
const poids=()=>st.items.reduce((s,i)=>s+(i.g||0)*i.qty,0);
const heavy=()=>poids()>5000;
function ship(){const s=sub();
  if(st.mode==='l'){if(heavy())return null;if(s>=FREE)return 0;const r=COLI.find(x=>poids()<=x[0]);return r?r[1]:null;}
  const z=ZONES[st.mode];if(z)return z.free&&s>=FREE?0:z.prix;
  return 0;}
const modeName=m=>m==='l'?'Livraison Colissimo':ZONES[m]?'Livraison PrintWaveo (jusqu’à '+ZONES[m].km+' km de la boutique)':'Retrait en boutique';
const count=()=>st.items.reduce((s,i)=>s+i.qty,0);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const bag='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 14H5L6 7z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>';
document.body.insertAdjacentHTML('beforeend',`
<button class="cartfab" id="cfab" type="button" aria-label="Voir mon panier" hidden>${bag}<span>Panier</span><span class="n" id="cn">0</span></button>
<div class="cbg" id="cbg"></div>
<aside class="cdr" id="cdr" role="dialog" aria-modal="true" aria-label="Mon panier">
 <div class="chd"><h2>Mon panier</h2><button type="button" id="cx" aria-label="Fermer">×</button></div>
 <div class="cbody" id="cbody"></div>
 <div class="cfoot" id="cfoot"></div>
</aside>
<div class="toast" id="ctoast">Ajouté au panier ✓</div>`);
const $=id=>document.getElementById(id);
const open=()=>{$('cdr').classList.add('on');$('cbg').classList.add('on');render();};
const close=()=>{$('cdr').classList.remove('on');$('cbg').classList.remove('on');};
$('cfab').onclick=open;$('cx').onclick=close;$('cbg').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape')close();});

function summary(){
  return st.items.map(i=>`- ${i.qty} × ${i.name}${i.label?' ('+i.label+')':''} : ${eur(i.price*i.qty)}${i.prenom?'\n   Prénom : '+i.prenom:''}${i.msg?'\n   Message : '+i.msg:''}`).join('\n')+
   `\nMode : ${modeName(st.mode)}${ship()?' (+'+eur(ship())+')':''}\nTotal : ${eur(sub()+(ship()||0))}`;
}
function render(){
  $('cn').textContent=count();$('cfab').hidden=count()===0;
  const body=$('cbody'),foot=$('cfoot');
  if(!st.items.length){body.innerHTML='<p class="cempty">Votre panier est vide.</p>';foot.innerHTML='';return;}
  body.innerHTML=st.items.map((i,k)=>`<div class="ci"><img src="${esc(i.img)}" alt=""><div><b>${esc(i.name)}</b>${i.label?`<small>${esc(i.label)}</small>`:''}${i.prenom?`<small>Prénom : ${esc(i.prenom)}</small>`:''}${i.msg?`<small>Message : ${esc(i.msg)}</small>`:''}<small>${eur(i.price)} / pièce</small></div>
   <div class="qt"><button type="button" data-a="m" data-k="${k}" aria-label="Moins">−</button><span>${i.qty}</span><button type="button" data-a="p" data-k="${k}" aria-label="Plus">+</button></div></div>`).join('');
  if(st.mode==='l'&&heavy())st.mode='r';
  const s=sub(),sh=ship(),miss=FREE-s,isZ=!!ZONES[st.mode];
  foot.innerHTML=`<div class="opt"><label class="t">Remise</label><div class="seg seg3" role="group" aria-label="Remise">
     <button type="button" data-m="r" aria-pressed="${st.mode==='r'}">Retrait en boutique</button>
     <button type="button" data-m="l" aria-pressed="${st.mode==='l'}"${heavy()?' disabled':''}>Colissimo France</button>
     <button type="button" data-m="z3" aria-pressed="${isZ}">Livraison par nous</button></div>
     ${heavy()?'<p class="cnote">Colis de plus de 5 kg : retrait en boutique ou livraison par PrintWaveo.</p>':''}
     ${isZ?`<label class="t" for="czone" style="margin-top:10px">Distance de la boutique (6 rue Pache, Paris 11e)</label>
       <select id="czone" class="czone">${Object.entries(ZONES).map(([k,z],n)=>`<option value="${k}"${k===st.mode?' selected':''}>${n?'De '+Object.values(ZONES)[n-1].km+' à '+z.km:'Jusqu’à '+z.km} km – ${z.free?eur(z.prix)+', offerte dès 50 €':eur(z.prix)}</option>`).join('')}</select>
       <p class="cnote">Nous vérifions votre adresse et vous appelons pour convenir de l’heure. Au-delà de 50 km : retrait en boutique.</p>`:''}</div>
   <div class="crow"><span>Produits</span><span>${eur(s)}</span></div>
   ${st.mode!=='r'?`<div class="crow"><span>${st.mode==='l'?'Livraison Colissimo':'Livraison PrintWaveo'}</span><span>${sh?eur(sh):'Offerte'}</span></div>${sh&&(st.mode==='l'||st.mode==='z3')&&miss>0?`<p class="cnote">Plus que ${eur(miss)} pour la livraison offerte.</p>`:''}`:''}
   <div class="crow t"><span>Total</span><span>${eur(s+(sh||0))}</span></div>
   <button type="button" class="btn p" id="cpay">Payer maintenant par carte</button>
   <div class="cards-pay" style="justify-content:center"><i>CB</i><i>VISA</i><i>Mastercard</i><i>Apple Pay</i><i>Google Pay</i></div>
   <p class="cnote">En payant, vous acceptez nos <a href="cgv.html">conditions générales de vente</a>, notre <a href="livraison.html">politique de livraison</a> et nos <a href="retours.html">conditions de retour</a>. Votre panier reste enregistré sur ce téléphone.</p>`;
  body.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const i=st.items[+b.dataset.k];i.qty+=b.dataset.a==='p'?1:-1;
    if(i.qty<=0)st.items.splice(+b.dataset.k,1);save();render();});
  foot.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{st.mode=b.dataset.m;save();render();});
  const cz=$('czone');if(cz)cz.onchange=()=>{st.mode=cz.value;save();render();};
  $('cpay').onclick=pay;
}
async function pay(){
  const btn=$('cpay');btn.disabled=true;btn.textContent='Ouverture du paiement…';
  const reset=()=>{btn.disabled=false;btn.textContent='Payer maintenant par carte';};
  try{
    const r=await fetch(CHECKOUT_URL,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({mode:st.mode,items:st.items.map(i=>({sel:i.sel,qty:i.qty,prenom:i.prenom||'',msg:i.msg||''}))})});
    const d=await r.json().catch(()=>({}));
    if(d.url){location.href=d.url;return;}
    if(r.status===400&&d.error){alert(d.error);reset();return;}
    throw new Error(d.error||'erreur');
  }catch(e){alert('Le paiement n\'a pas pu s\'ouvrir. Réessayez dans un instant, ou appelez-nous au 07 53 41 39 45.');reset();}
}
function later(){
  $('cfoot').innerHTML=`<div class="cform"><label class="t" for="cnm">Votre nom</label><input id="cnm" autocomplete="name" required>
   <label class="t" for="ctel">Votre téléphone</label><input id="ctel" type="tel" autocomplete="tel" required>
   <label class="t" for="cmsg">Texte ou prénom à imprimer (facultatif)</label><textarea id="cmsg" rows="2"></textarea>
   <p class="cnote">Nous vous confirmons la commande et vous envoyons l'aperçu. Vous payez au retrait en boutique, ou par un lien de paiement par carte que nous vous envoyons.</p>
   <button type="button" class="btn p" id="cwa">Envoyer ma commande sur WhatsApp</button>
   <button type="button" class="btn" id="cml">Envoyer par e-mail</button>
   <button type="button" class="btn" id="cbk">Retour au panier</button></div>`;
  const msg=()=>{const nm=$('cnm').value.trim(),tel=$('ctel').value.trim();
    if(!nm||!tel){alert('Indiquez votre nom et votre téléphone.');return null;}
    return `Bonjour PrintWaveo, je souhaite commander (paiement plus tard) :\n${summary()}\nNom : ${nm}\nTéléphone : ${tel}${$('cmsg').value.trim()?'\nTexte à imprimer : '+$('cmsg').value.trim():''}\nJe vous envoie ma photo dans ce message.`;};
  $('cwa').onclick=()=>{const m=msg();if(m)location.href='https://wa.me/'+WA+'?text='+encodeURIComponent(m);};
  $('cml').onclick=()=>{const m=msg();if(m)location.href='mailto:printwaveo11@gmail.com?subject='+encodeURIComponent('Commande PrintWaveo')+'&body='+encodeURIComponent(m);};
  $('cbk').onclick=render;
}
window.PWCart={
  add(item,mode){item.prenom=(item.prenom||'').trim();item.msg=(item.msg||'').trim();const f=st.items.find(i=>i.key===item.key&&i.opts===item.opts&&(i.prenom||'')===item.prenom&&(i.msg||'')===item.msg);if(f)f.qty+=item.qty;else st.items.push(item);
    if(mode)st.mode=mode;save();render();const t=$('ctoast');t.classList.add('on');setTimeout(()=>t.classList.remove('on'),1400);},
  open, clear(){st.items=[];save();render();}
};
if(new URLSearchParams(location.search).get('panier')==='vide'){st.items=[];save();}
render();
})();
