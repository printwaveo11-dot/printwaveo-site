// PrintWaveo – prix en direct sur les pages de présentation (mug-personnalise-paris.html…). Aucun prix n'est écrit dans ces pages.
// [data-px="id"] = prix de départ ; [data-tab="id"] = tableau des prix, data-v = options montrées (numéros).
(function(){
const P=window.PW_PRODUCTS||[],by=id=>P.find(p=>p.id===id),eur=v=>v.toFixed(2).replace('.',',')+' €',min=a=>Math.min(...a),int=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
function depart(p){
  if(p.type==='quote')return'à partir de '+eur(p.from);
  const v=p.variants.filter(x=>!x.m2);
  if(p.type==='lot'){let m=null;v.forEach(x=>x.prices.forEach((y,i)=>{if(y!=null&&(!m||y<m[0]))m=[y,p.lots[i][0]]}));return'dès '+eur(m[0])+' les '+int(m[1])}
  const a=p.type==='tier'?v.map(x=>x.prices[0]):p.axes?v.flatMap(x=>x.sizes.map(s=>s[1])):v.map(x=>x.price),b=a.filter(x=>x!=null);
  return(new Set(b).size>1?'dès ':'')+eur(min(b));
}
document.querySelectorAll('[data-px]').forEach(e=>{const p=by(e.dataset.px);
  if(!p){const c=e.closest('.pc');if(c)c.remove();return}          // produit retiré de la liste de prix
  try{e.textContent=depart(p)+' TTC'}catch(x){}});
document.querySelectorAll('[data-tab]').forEach(e=>{const p=by(e.dataset.tab),s=e.closest('section');
  if(!p||!p.variants||!(p.lots||p.tiers)){s.remove();return}
  const V=(e.dataset.v||'0').split(',').map(i=>p.variants[+i]).filter(Boolean),R=p.lots||p.tiers,x=document.createElement('table');
  const row=(c,t)=>{const r=x.insertRow();c.forEach((y,i)=>{const d=document.createElement(t||i===0?'th':'td');d.scope=t?'col':'row';d.textContent=y;r.append(d)})};
  row([p.lots?'Quantité':'Nombre de pièces',...V.map(v=>v.name||'Prix par pièce')],1);
  R.forEach((r,i)=>{if(V.some(v=>v.prices[i]!=null))row([r[1],...V.map(v=>v.prices[i]==null?'sur devis':eur(v.prices[i]))])});
  e.replaceChildren(x)});
})();
