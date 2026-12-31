// The shop: products, options, prices, delays, file and proof, cart and payment.
import {mount} from './bat.js?v=2';import {F,ZN} from './fiches.js?v=2';
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)],esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let X={t:v=>v[1],lang:()=>'fr',quote(){}};const t=v=>X.t(v),en=()=>X.lang()==='en';
export const P=window.PW_PRODUCTS,C=window.PW_CATS;export const get=id=>P.find(p=>p.id===id);
const TEL='07 53 41 39 45',WA='33753413945',PAY='https://paiement.printwaveo.workers.dev',LIVE=/(^|\.)printwaveo\.fr$/.test(location.hostname);
export const INSTA='https://www.instagram.com/printwaveo/',AVIS='https://search.google.com/local/writereview?placeid=ChIJ2Z6X1fNt5kcRHTRGjOBurEI';
export const setup=x=>Object.assign(X,x);

/* ---------- names ---------- */
const EN=window.PW_EN||{p:{},c:{}};
const nm=p=>en()&&EN.p[p.id]?EN.p[p.id][0]:p.name,ds=p=>en()&&EN.p[p.id]?EN.p[p.id][1]:p.desc,vn=(p,i)=>{const v=p.variants[i];return en()&&EN.p[p.id]&&EN.p[p.id][2]&&EN.p[p.id][2][i]||v.name};
// personal things first, then the printed products, then the services
export const ORDER=[['perso',['Personalised items','Objets personnalisés'],['objets-uv','gravure','textile','cartes-metal-nfc','laser']],['print',['Printed products','Imprimés et communication'],['cartes-visite','flyers-affiches','baches','depliants','stickers','menus','plaques','enseignes']],['plus',['Packs and services','Packs et services'],['packs','packs-uv-laser','impressions','administratif']]];
const cat=id=>C.find(c=>c.id===id),cn=id=>en()&&EN.c[id]||cat(id).name,cimg=c=>small(({'cartes-visite':'img/p/cartes-de-visite.webp','flyers-affiches':'img/p/flyers.webp',baches:'img/p/roll-up.webp',textile:'img/p/t-shirt.webp','objets-uv':'img/p/mug-photo.webp',gravure:'img/p/planche-decouper.webp',laser:'img/p/porte-cles-bois.webp',depliants:'img/p/depliant-3-volets.webp',stickers:'img/p/stickers.webp',plaques:'img/p/tampon-auto.webp',enseignes:'img/p/neon-100.webp',packs:'img/p/pack-ouverture.webp','packs-uv-laser':'img/p/pack-photo.webp',impressions:'img/p/impression.webp',administratif:'img/p/cv.webp',menus:'img/p/menus.webp','cartes-metal-nfc':'img/p/carte-nfc.webp'})[c]||'img/p/flyers.webp');
const small=u=>u.replace(/^img\/p\//,'img/p/s/');
const TOP=['mug-photo','mug-magique','coque-telephone','gourde-inox','carte-lumineuse','bloc-plexi','puzzle-photo','photo-bois','porte-cles-plexi','lampe-led-prenom','planche-decouper','gourde-laquee','prenom-bois','roll-up'],rk=p=>{const k=TOP.indexOf(p.id);return k<0?99:k};
const list=c=>P.filter(p=>p.cat===c&&!p.avec&&p.id!=='cartes-12j').sort((a,b)=>rk(a)-rk(b));

/* ---------- prices (same calculation as the payment server) ---------- */
const eur=v=>v.toFixed(2).replace('.',en()?'.':',')+'\u00a0€',c2=v=>Math.round(v*100+1e-6)/100,ht=v=>c2(v/1.2),int=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0');
const each=v=>(v<.1?v.toFixed(3):v.toFixed(2)).replace('.',en()?'.':',')+'\u00a0€';
/*PRIX*/
function tierIndex(tiers,qty){let k=-1;tiers.forEach((t,i)=>{if(qty>=t[0])k=i;});return k;}
const r99=v=>{const b=Math.floor(v+1e-6),x=v-b;return Math.round((x<=.01?b-.01:b+(x<=.49+1e-6?.49:.99))*100)/100};
const optOn=(o,s)=>!o.on||o.on.includes(s.v);
// options payantes : s.x={id de l'option:numéro du choix}
function extraOf(p,s,lot,m){let e=0;(p.opt||[]).forEach(o=>{if(!optOn(o,s))return;const c=(o.v[s.x&&s.x[o.id]||0]||[])[2];if(c==null)return;e+=typeof c==='number'?c*s.qty:c.lot?c.lot[lot]||0:m?Math.ceil(c.v[c.v.length-1]*m-1e-6)*s.qty:(c.v[s.v]||0)*s.qty});return e}
function priceOf(p,s){ // s={v,size,qty,x,w,h}
  const vm=p.variants&&p.variants[s.v];
  if(vm&&vm.m2){ // affiche à la taille du client : prix au m², petites tailles un peu plus chères au m²
    const w=+s.w||0,h=+s.h||0,a=w*h/1e4;if(!(w>=10&&h>=10))return{err:'Indiquez la largeur et la hauteur en cm (10 cm minimum).'};
    if(Math.min(w,h)>130||Math.max(w,h)>500)return{err:'Au-delà de 130 x 500 cm : demandez un devis.'};if(!(s.qty>=1))return{err:'Indiquez une quantité.'};
    const f=a<1?1+(1-a)/2:1;let k=0;vm.m2.forEach((q,i)=>{if(a*s.qty>=q[0]-1e-9)k=i});const u=Math.max(4.99,r99(a*f*vm.m2[k][1])),e=extraOf(p,s,0,a*f);
    return{total:Math.round((u*s.qty+e)*100)/100,unit:u,info:''}}
  const v=p.variants?p.variants[s.v]:null;let total=null,unit=null,info='';
  if(p.type==='tier'){
    const pr=v.prices,k=tierIndex(p.tiers,s.qty);
    if(k<0||pr[k]==null)return {err:'Minimum : '+p.tiers[0][0]+' '+(p.unitLabel||'pièces')+'.'};
    unit=pr[k];total=unit*s.qty;
    for(let j=k+1;j<p.tiers.length;j++){if(pr[j]!=null){const alt=p.tiers[j][0]*pr[j];if(alt<total){total=alt;info='Prix plafonné au palier suivant ('+p.tiers[j][0]+' '+(p.unitLabel||'pièces')+').';}}}
  }else if(p.type==='lot'){
    const pr=v.prices;let k=p.lots.findIndex((l,i)=>l[0]>=s.qty&&pr[i]!=null);
    if(k<0)return {err:'Au-delà de '+p.lots[p.lots.length-1][0]+' : demandez un devis.'};
    if(s.qty<p.lots[0][0])k=Math.max(k,0);
    total=pr[k];unit=total/p.lots[k][0];total+=extraOf(p,s,p.lots[k][0]);info='Lot de '+p.lots[k][1].replace(/ cartes| ex\./,'')+(p.lots[k][0]!==s.qty?' (quantité arrondie au lot supérieur)':'');
    return {total,unit,info,lot:p.lots[k][0],lotLabel:p.lots[k][1]};
  }else if(p.type==='unit'){
    unit=p.axes?v.sizes[s.size][1]:v.price;total=unit*s.qty;
  }else if(p.type==='page'){
    if(s.qty<1)return {err:'Au moins 1 page.'};
    if(v.tiers&&s.qty>1){const k=tierIndex(v.tiers,s.qty);const nx=v.tiers[k][1];total=v.first+(s.qty-1)*nx;unit=nx;
      for(let j=k+1;j<v.tiers.length;j++){const alt=v.first+(v.tiers[j][0]-1)*v.tiers[j][1];if(alt<total)total=alt;}}
    else{total=v.first+(s.qty-1)*v.next;unit=v.next;}
    info='1re page '+eur(v.first)+', puis '+eur(unit)+' la page.';
  }else return {quote:true};
  total+=extraOf(p,s);
  const mn=Math.max(p.min_total||0,(v&&v.min)||0);
  if(total<mn){info='Commande minimum : '+eur(mn)+'.';total=mn;}
  return {total:Math.round(total*100)/100,unit,info};
}
// ce que le client a choisi, écrit en clair (panier, paiement, BAT)
function optTxt(p,s,en){const a=[];if(p.variants&&p.variants[s.v]&&p.variants[s.v].m2)a.push(s.w+' x '+s.h+' cm');(p.opt||[]).forEach(o=>{if(optOn(o,s)){const k=s.x&&s.x[o.id]||0,c=o.v[k];if(c&&(k||!['coin','sty','lam'].includes(o.id)))a.push(['pap','pel','col','plx'].includes(o.id)?(en?o.n[1]:o.n[0])+' : '+c[en?1:0].toLowerCase():c[en?1:0])}});if(s.dos)a.push(en?'printed on the back':'imprimé au dos');if(s.inv)a.push(en?'larger design on the back':'le plus grand visuel au dos');if(p.tailles&&s.t)a.push((en?'sizes: ':'tailles : ')+s.t);return a}
/*FIN*/
// the smallest order: {ttc, from (several prices), q (what you get)}
export function first(p){
  if(p.type==='quote')return{ttc:p.from,from:true};const v=p.variants.filter(x=>!x.m2),all=(f)=>{const a=v.map(f).filter(x=>x!=null);return{ttc:Math.min(...a),from:new Set(a).size>1}};
  if(p.type==='lot'){let m=null;v.forEach(x=>x.prices.forEach((y,i)=>{if(y!=null&&(!m||y<m.ttc))m={ttc:y,q:int(p.lots[i][0])}}));return{...m,from:true}}
  if(p.type==='tier'){const r=all(x=>x.prices[0]);return{...r,q:p.tiers[0][0]>1?'1':'',from:r.from||p.tiers[0][0]>1}}
  if(p.type==='page')return all(x=>x.next);
  return p.axes?{ttc:Math.min(...v.flatMap(x=>x.sizes.map(s=>s[1]))),from:true}:all(x=>x.price)}
const big=v=>`<b>${eur(v)}</b> <i>TTC</i>`,other=v=>`${eur(ht(v))} HT`;
export const fromTxt=id=>{const p=get(id);if(!p)return'';const f=first(p);return(f.from?t(['From ','Dès ']):'')+eur(f.ttc)};
export const px=id=>{const p=get(id);return p?eur(first(p).ttc):''},name=p=>nm(p);
const tag=p=>{const f=first(p);return`${f.from?`<span>${p.type==='quote'?t(['from','à partir de']):t(['from','dès'])}</span> `:''}${big(f.ttc,p)}${f.q&&f.q!=='1'?` <span>${t(['for','les'])} ${f.q}</span>`:''}`};
export const card=p=>`<a class="pc" href="#p/${p.id}"><span class="im"><img src="${esc(small(p.img))}" alt="" loading="lazy" width="480" height="360"></span><b class="n">${esc(nm(p))}</b><span class="pr">${tag(p)}</span></a>`;
export const grid=ids=>`<div class="pgrid">${ids.map(get).filter(Boolean).map(card).join('')}</div>`;

/* ---------- small drawings ---------- */
const i=(d,w=2)=>`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IG=i('<rect x="3" y="3" width="18" height="18" rx="5.500"/><circle cx="12" cy="12" r="4.200"/><path d="M17.300 6.700h.01"/>'),PHONE=i('<path d="M21 16.500v3a2 2 0 0 1-2.200 2A18.500 18.500 0 0 1 2.500 5.200 2 2 0 0 1 4.500 3h3a2 2 0 0 1 2 1.700l.6 2.700a2 2 0 0 1-.6 1.900L8.300 10.500a15 15 0 0 0 5.200 5.200l1.200-1.200a2 2 0 0 1 1.900-.6l2.700.6a2 2 0 0 1 1.700 2z"/>');
const CLOCK=i('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.200l3.400 2"/>'),TRUCK=i('<path d="M2.500 6h11v10.500h-11zM13.500 9.500h4l3.500 3.500v3.500h-7.500z"/><circle cx="7" cy="17.500" r="1.900"/><circle cx="17" cy="17.500" r="1.900"/>'),ARR=i('<path d="M5 12h14M13 6l6 6-6 6"/>',2.2);

/* ---------- delays ---------- */
const WHY={enseigne:['Signs and neon lights take more than 24 hours.','Les enseignes et les néons demandent plus de 24 h.'],livre:['Booklets take more than 24 hours.','Les brochures demandent plus de 24 h.'],textile:['More than 10 garments take more than 24 hours.','Au-delà de 10 vêtements, comptez plus de 24 h.'],rollup:['More than 5 roll-ups take more than 24 hours.','Au-delà de 5 roll-ups, comptez plus de 24 h.'],quantite:['This quantity takes more than 24 hours.','Pour cette quantité, comptez plus de 24 h.']};
const jour=(k,c)=>window.PW_jour(window.PW_date(k),X.lang(),c);
const when=d=>d.k==='24'?`${t(['Ready','Prêt'])} <b>${jour('24')}</b>`:d.k==='5'||d.k==='12'?`${t(['Delivered','Livré'])} <b>${jour(d.k)}</b>, ${t(['delivery included','livraison comprise'])}`:d.k==='7'?`${t(['Ready','Prêt'])} <b>${jour('7')}</b> (${t(['1 week','1 semaine'])}). ${t(['Faster? Call us.','Plus vite ? Appelez-nous.'])}`:d.k==='rdv'?t(['By appointment: we call you to set the time.','Sur rendez-vous : nous vous appelons pour fixer l’heure.']):`${t(WHY[d.why]||WHY.quantite)} ${t(['We tell you the date after your order.','Nous vous donnons la date après votre commande.'])}`;
const cut=()=>window.PW_heure().h>=15?t(['It is after 3 pm: your order counts for the next working day.','Il est plus de 15 h : votre commande compte pour le prochain jour ouvré.']):t(['Order before 3 pm: it counts for today.','Commande avant 15 h : elle compte pour aujourd’hui.']);

/* ---------- choosing a product: options, quantity, price ---------- */
const NOTEXT=['impressions','administratif','enseignes','packs','packs-uv-laser'];
const fOf=v=>v>9?2:v>5?2:v>>1,pOf=v=>v>9?0:v>5?((v-6)>>1)+1:0,vOf=(f,c,p)=>f===2&&p?4+2*p+c:f*2+c;
const MAIL='printwaveo11@gmail.com',SIGN=()=>t(['These are starting prices, for a standard size. The price goes up or down with the size, the letters and the design. The best is to call us.','Ce sont des prix de départ, pour une taille standard. Le prix monte ou baisse selon la taille, les lettres et le dessin. Le mieux est de nous appeler.']);
const AT=i('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="m4 7 8 6 8-6"/>');
const STAR=i('<path d="m12 3.500 2.600 5.400 5.900.800-4.300 4.100 1.050 5.900L12 16.900l-5.250 2.800L7.800 13.800 3.500 9.700l5.900-.800z"/>');
const SW={'t-shirt':['#f7f6f3','#1b1c1f','#17264a','#dccab0','#1f4d3a'],'carte-metal':['#0e0f11','#2b2c2f','#a11722','#b08a3e','#1746a8']};
let uid=0,NEXT=null;
export function buy(el,id,o={}){
  const n='b'+(++uid),cards=id==='cartes-de-visite',shirt=id==='t-shirt'||id==='votre-vetement',fly=id==='flyers';
  // cartes : 24 h ou 12 jours. T-shirt : le nôtre ou celui du client
  const G=(cards?['cartes-de-visite','cartes-12j']:shirt?['t-shirt','votre-vetement']:[id]).map(get).filter(Boolean),K=['24','12'];
  let g=id==='votre-vetement'?1:0,file=true,bat=null;const base=G[0],p=()=>G[g];
  const S={v:fly?2:shirt?3:0,size:0,qty:1,x:{}},Ta={};
  if(base.type==='lot'){const w=base.lots.findIndex((l,k)=>l[0]>=(o.qty||(cards||fly?500:0))&&base.variants[S.v].prices[k]!=null);S.qty=base.lots[Math.max(0,w)][0]}else S.qty=p().min||(p().tiers?p().tiers[0][0]:1);
  if(!o.compact&&NEXT&&NEXT.id===id){Object.assign(S,NEXT.S);g=NEXT.g;NEXT=null}
  if(base.tailles)Ta.M=S.qty;
  const op=(k,v,l,sub,on)=>`<label class="op"><input type="radio" name="${n}${k}" data-k="${k}" value="${v}"${on?' checked':''}><span>${l}${sub?`<small>${sub}</small>`:''}</span></label>`;
  const set=(h,k,x,c='')=>`<fieldset class="ops ${c}" data-f="${k}"><legend>${h}</legend><div>${x}</div></fieldset>`;
  if(base.type==='quote'){el.innerHTML=`<div class="sum"><p class="tot"><span>${t(['from','à partir de'])}</span> ${big(base.from)}</p><p class="ot">${other(base.from)}</p><p class="sg">${SIGN()}</p><a class="btn go" href="tel:+${WA}">${PHONE}${t(['Call','Appeler le'])} ${TEL}</a><a class="btn" href="mailto:${MAIL}?subject=${encodeURIComponent(nm(base))}">${AT}${MAIL}</a><button class="btn" type="button" data-q>${t(['Request a quote','Demander un devis'])}</button><p class="dl">${CLOCK}<span>${when(window.PW_delai(base,{qty:1}))}</span></p></div>`;$('[data-q]',el).onclick=()=>X.quote(nm(base));return{}}
  const FM=['A6','A5','A4'],FMS=['10,5 × 14,8 cm','14,8 × 21 cm','21 × 29,7 cm'],up=!!(F[id]&&F[id][2]||shirt),print=['cartes-visite','flyers-affiches','depliants','stickers','baches','menus'].includes(base.cat)&&up;
  let h='';
  if(cards&&!o.compact)h+=set(t(['Delay','Délai']),'g','','one');
  if(shirt)h+=set(t(['Garment','Vêtement']),'g',op('g',0,t(['T-shirt included','T-shirt fourni']),'',!g)+op('g',1,t(['I bring my own garment','J’apporte mon vêtement']),'',!!g));
  if(shirt){const Q=[['','—'],['S',t(['Small logo, 10 x 10 cm','Petit logo, 10 x 10 cm'])],['M',t(['A4, 21 x 30 cm','A4, 21 x 30 cm'])],['L',t(['Large, 30 x 40 cm','Grand, 30 x 40 cm'])]],a=sh();h+=set(t(['Print on the front','Impression devant']),'av',Q.map((q,j)=>op('av',j,j?q[1]:t(['Nothing','Rien']),'',q[0]===a[0])).join(''))+set(t(['Print on the back','Impression au dos']),'ar',Q.map((q,j)=>op('ar',j,j?q[1]:t(['Nothing','Rien']),'',q[0]===a[1])).join(''))}
  else if(fly)h+=set(t(['Size','Format']),'fm',FM.map((x,j)=>op('fm',j,x,FMS[j],j===fOf(S.v))).join(''))+set(t(['Printed sides','Impression']),'fc',op('fc',0,t(['One side','Recto']),'',!(S.v&1))+op('fc',1,t(['Both sides','Recto verso']),'',!!(S.v&1)))+set(t(['Folding (A4, from 1,000 flyers)','Pliage (A4, à partir de 1 000 flyers)']),'pl',op('pl',0,t(['No fold','Sans pli']),'',!pOf(S.v))+op('pl',1,t(['1 fold','1 pli']),'',pOf(S.v)===1)+op('pl',2,t(['2 folds','2 plis']),'',pOf(S.v)===2));
  else if(cards||base.variants.length>1)h+=set(base.axes?t(['Material','Matière']):['roll-up','affiches','prenom-bois','carnet-cuir'].includes(id)||base.type==='unit'&&/\d x \d/.test(base.variants[0].name)?t(['Size','Taille']):['textile','cartes-visite'].includes(base.cat)?t(['Printing','Impression']):base.cat==='menus'?t(['Size','Format']):t(['Option','Option']),'v','');
  if(id==='affiches')h+=`<div class="ops wh" hidden><label>${t(['Width (cm)','Largeur (cm)'])}<input type="number" inputmode="decimal" data-w="w" min="10" max="500" value="60"></label><label>${t(['Height (cm)','Hauteur (cm)'])}<input type="number" inputmode="decimal" data-w="h" min="10" max="500" value="80"></label></div>`;
  if(base.axes)h+=set(t(['Size','Taille']),'size','');
  if(!o.compact)h+='<div class="opx"></div>';
  if(base.type==='lot')h+=set(t(['Quantity and price with VAT','Quantité et prix TTC']),'qty','','qs');
  else if(base.tailles&&!o.compact)h+=`<div class="ops"><p class="lg">${t(['Quantity for each size','Quantité par taille'])}</p><div class="tls">${base.tailles.map(z=>`<label>${z}<input type="number" inputmode="numeric" min="0" data-z="${z}" value="${Ta[z]||0}"></label>`).join('')}</div><div class="trs"></div></div>`;
  else h+=`<div class="ops"><p class="lg">${t(['Quantity','Quantité'])}${base.unitLabel?` (${esc(base.unitLabel)})`:''}</p><div class="stp"><button type="button" data-d="-1" aria-label="${t(['Less','Moins'])}">−</button><input type="number" inputmode="numeric" min="1" value="${S.qty}" aria-label="${t(['Quantity','Quantité'])}"><button type="button" data-d="1" aria-label="${t(['More','Plus'])}">+</button></div>${base.type==='tier'&&!(o.compact&&base.id==='roll-up')?'<div class="trs"></div>':''}</div>`;
  if(fly)h+=set(t(['Delay','Délai']),'ex','','one');
  if(cards&&o.compact)h+=set(t(['Delay','Délai']),'g','','one');
  if(!o.compact&&print)h+=set(t(['Do you have your print file?','Avez-vous votre fichier ?']),'file',op('file',1,t(['Yes, I add it here','Oui, je le dépose ici']),'',true)+op('file',0,t(['No, please design it for me','Non, créez-le pour moi']),''),'one');
  if(!o.compact&&up)h+='<div class="batb"></div>';
  else if(!o.compact&&!NOTEXT.includes(base.cat))h+='<div class="batb"></div>';
  el.innerHTML=h+'<div class="sum"></div>';
  const sum=$('.sum',el),num=$('.stp input',el);
  function sh(){const a=ZN[S.v].split('+');return a.length>1?(S.inv?[a[1],a[0]]:a):S.dos?['',a[0]]:[a[0],'']}
  const sel=()=>{const s={v:S.v,size:S.size,qty:S.qty},pp=p(),x={};(pp.opt||[]).forEach(q=>{if(optOn(q,S)&&S.x[q.id])x[q.id]=S.x[q.id]});if(Object.keys(x).length)s.x=x;if(pp.variants[S.v]?.m2){s.w=S.w;s.h=S.h}if(S.dos&&!/\+/.test(ZN[S.v]))s.dos=1;if(S.inv)s.inv=1;if(base.tailles&&!o.compact&&pp.id!=='votre-vetement')s.t=base.tailles.filter(z=>Ta[z]>0).map(z=>Ta[z]+' '+z).join(', ');return s};
  const drawOpts=()=>{const b=$('.opx',el);if(!b)return;b.innerHTML=(p().opt||[]).filter(q=>optOn(q,S)).map(q=>set(t([q.n[1],q.n[0]]),'x_'+q.id,q.v.map((c,j)=>{const e=c[2];let a='';if(typeof e==='number')a='+ '+eur(e);else if(e&&e.lot)a='+ '+eur(e.lot[S.qty]||0);else if(e&&e.v){a=p().variants[S.v].m2?'':'+ '+eur(e.v[S.v])}const w=q.id==='col'&&SW[id];return`<label class="op${w?' sw':''}"><input type="radio" name="${n}x${q.id}" data-x="${q.id}" value="${j}"${j===(S.x[q.id]||0)?' checked':''}><span>${w?`<i style="background:${w[j]}"></i>`:''}${esc(t([c[1],c[0]]))}${a?`<small>${a}</small>`:''}</span></label>`}).join(''))).join('')};
  function dyn(){ // parts that depend on the choice
    const pf=$('[data-f=pl]',el);if(pf)pf.hidden=fOf(S.v)!==2;
    const pp=p(),v=pp.variants[S.v],vs=pp.variants,wh=$('.wh',el);if(wh)wh.hidden=!v.m2;
    const vb=$('[data-f=v]>div',el);if(vb){const pr=pp.type==='unit'&&!pp.axes,L=o.compact&&cards?vs.slice(0,2):vs;vb.innerHTML=L.map((x,j)=>op('v',j,esc(vn(pp,j)),x.m2?t(['up to 130 cm wide','jusqu’à 130 cm de large']):pr?eur(x.price):'',j===S.v)).join('');vb.parentNode.classList.toggle('one',vs.some(x=>x.name.length>24))}
    const z=$('[data-f=size]>div',el);if(z)z.innerHTML=v.sizes.map((s,j)=>op('size',j,esc(s[0]),eur(s[1]),j===S.size)).join('');
    const q=$('[data-f=qty]>div',el);if(q)q.innerHTML=pp.lots.map((l,j)=>{const x=fly&&S.v>9&&l[0]!==500?vs[S.v-6].prices[j]:v.prices[j];return x==null?'':op('qty',l[0],int(l[0]),eur(x),l[0]===S.qty)}).join('');
    const d=$('[data-f=g]>div',el);if(d&&cards){d.innerHTML=[0,1].map(j=>{const a=G[j];if(!a)return'';const x=j?a.variants[+(S.v>1)]?.prices[Math.max(0,a.lots.findIndex(m=>m[0]===S.qty))]:0;return`<label class="op dly"><input type="radio" name="${n}g" data-k="g" value="${j}"${j===g?' checked':''}><span><b>${j?t(['12 days','12 jours']):t(['24 hours','24 h'])}</b><small>${j?t(['delivered','livrées']):t(['ready','prêtes'])} ${jour(K[j],1)}${j?', '+t(['from 1,000 cards','dès 1 000 cartes']):''}</small>${j?`<em>${t(['from','dès'])} ${eur(Math.min(...a.variants.map(y=>y.prices[0])))}</em>`:''}</span></label>`}).join('')}
    const ex=$('[data-f=ex]',el);if(ex){const w=S.qty===500&&fOf(S.v)===2;ex.hidden=!w;if(w){const c=S.v&1;$('div',ex).innerHTML=[[0,t(['1 week','1 semaine']),vs[4+c].prices[pp.lots.findIndex(l=>l[0]===500)]],[1,t(['24 hours','24 h']),vs[10+c].prices[pp.lots.findIndex(l=>l[0]===500)]]].filter(a=>a[2]!=null).map(a=>`<label class="op dly"><input type="radio" name="${n}ex" data-k="ex" value="${a[0]}"${a[0]===+(S.v>9)?' checked':''}><span><b>${a[1]}</b><small>${t(['ready','prêts'])} ${jour(a[0]?'24':'7',1)}</small><em>${eur(a[2])}</em></span></label>`).join('')}}
    const tr=$('.trs',el);if(tr){const T=pp.tiers,k=tierIndex(T,S.qty);tr.innerHTML=!T||v.m2?'':T.map((x,j)=>v.prices[j]==null?'':`<button type="button" data-t="${x[0]}" aria-pressed="${j===k}">${esc(en()?x[1].replace(' à ',' to ').replace('et plus','or more'):x[1])}<b>${v.prices[j]<1?each(v.prices[j]):eur(v.prices[j])}</b></button>`).join('')}
    drawOpts();
  }
  function upd(soft){
    if(!soft)dyn();else{const tr=$('.trs',el);if(tr&&!el.contains(document.activeElement?.closest?.('.opx')))dyn()}
    if(bat)bat.refresh();else tot()}
  function tot(){
    const pp=p(),r=priceOf(pp,sel()),d=file?window.PW_delai(pp,sel()):{k:'plus',why:'maq'},mq=!file,rush=d.k==='24',go=o.compact&&up,rdy=!bat||!file||bat.ready();
    if(!S.qty||r.err)sum.innerHTML=`<p class="tot sm">${esc(r.err||t(['Enter a quantity','Indiquez une quantité']))}</p>${r.err&&/devis/.test(r.err)?`<button class="btn go" type="button" data-q>${t(['Request a quote','Demander un devis'])}</button>`:''}`;
    else sum.innerHTML=`<p class="tot">${big(r.total)}</p><p class="ot">${other(r.total)}${S.qty>1?` · ${each(r.total/S.qty)} ${t(['each','pièce'])}`:''}${mq?` · ${t(['printing only','impression seule'])}`:''}${r.info&&/minimum|1re page/i.test(r.info)?` · ${esc(r.info)}`:''}</p>
      <p class="dl${rush?' ok':''}">${CLOCK}<span>${mq?t(['When we make the design, 24 hours is not possible. Tell us what you need: we reply with a price and a date.','Quand nous créons votre visuel, 24 h ne suffisent pas. Dites-nous ce qu’il vous faut : nous répondons avec un prix et une date.']):when(d)}${rush&&!mq?`<small>${cut()}</small>`:''}</span></p>
      ${mq?`<button class="btn go" type="button" data-q>${t(['Request a quote','Demander un devis'])}</button>`:go?`<button class="btn go" type="button" data-next>${t(['Add my file and order','Déposer mon fichier et commander'])}</button>`:`<button class="btn go${rdy?'':' wait'}" type="button" data-add>${t(['Add to cart','Ajouter au panier'])}</button>${rdy?'':`<p class="why">${esc(bat.why())}</p>`}`}
      ${mq?'':`<p class="urg">${t(['Need it in 4 hours?','Besoin en 4 h ?'])} <a href="tel:+${WA}">${t(['Call','Appelez le'])} ${TEL}</a></p>`}${o.compact?`<a class="more" href="#p/${id}">${t(['All the options','Toutes les options'])}${ARR}</a>`:''}`;
    if(o.on)o.on({...S,g});
  }
  const label=()=>{const pp=p(),a=[],s=sel();if(pp.variants.length>1&&!pp.variants[S.v].m2)a.push(vn(pp,S.v));if(pp.axes)a.push(pp.variants[S.v].sizes[S.size][0]);a.push(...optTxt(pp,s,en()));const r=priceOf(pp,s);a.push(pp.type==='lot'?r.lotLabel:S.qty+' '+(pp.unitLabel||'pièce'+(S.qty>1?'s':'')));return a.join(', ')};
  const fixQ=()=>{const pp=p();if(pp.type!=='lot')return;const pr=pp.variants[S.v].prices,j=pp.lots.findIndex(l=>l[0]===S.qty);if(j<0||pr[j]==null)S.qty=pp.lots[pr.findIndex(x=>x!=null)][0]};
  el.onchange=e=>{const D=e.target.dataset;if(D.x){S.x[D.x]=+e.target.value;const w=$('.opx',el);upd(1);return void w}const k=D.k,v=+e.target.value;if(!k)return;
    if(k==='file'){file=!!v;const b=$('.batb',el);if(b)b.hidden=!file;tot();return}
    if(k==='av'||k==='ar'){let a=sh();const Q=['','S','M','L'];a[k==='av'?0:1]=Q[v];if(!a[0]&&!a[1]){a[k==='av'?1:0]='S'}const w=a.filter(Boolean),O=['S','M','L'];S.dos=!a[0]?1:0;S.inv=w.length>1&&O.indexOf(a[1])>O.indexOf(a[0])?1:0;S.v=ZN.indexOf(w.length>1?(S.inv?a[1]+'+'+a[0]:a.join('+')):w[0]);const c=sh();['av','ar'].forEach((q,i)=>{const r=$(`[data-k=${q}][value="${Q.indexOf(c[i])}"]`,el);if(r)r.checked=true})}
    else if(k==='fm'||k==='fc'||k==='pl'){const f=k==='fm'?v:fOf(S.v),c=k==='fc'?v:S.v&1,q=k==='pl'?v:k==='fm'?0:pOf(S.v);S.v=vOf(f,c,q);if(k==='fm')$('[data-k=pl][value="0"]',el).checked=true;fixQ()}
    else if(k==='ex'){S.v=(v?10:4)+(S.v&1)}
    else if(k==='g'){if(cards&&g!==v){S.v=v?+(S.v>1):S.v?2:0}g=v;fixQ()}
    else{S[k]=v;if(k==='qty'&&fly&&v!==500&&S.v>9)S.v=4+(S.v&1);if(k==='v')fixQ()}
    upd()};
  el.onclick=async e=>{const b=e.target.closest('button');if(!b||b.closest('.batb'))return;const D=b.dataset;if(D.t){if(base.tailles&&!o.compact){base.tailles.forEach(z=>Ta[z]=0);Ta.M=+D.t;$$('[data-z]',el).forEach(i=>i.value=Ta[i.dataset.z]||0)}S.qty=+D.t;if(num)num.value=S.qty;upd(1)}else if(D.d){S.qty=Math.max(1,(S.qty||0)+ +D.d);num.value=S.qty;upd(1)}
    else if('q'in D)X.quote(nm(p())+' : '+label());
    else if('next'in D){NEXT={id,g,S:{...S,x:{...S.x}}};location.hash='#p/'+id}
    else if('add'in D){if(bat&&!bat.ready()){const w=$('.batb',el);w.scrollIntoView({behavior:'smooth',block:'start'});return}const lb=label(),pp=p();b.disabled=true;const old=b.innerHTML;if(bat)b.textContent=t(['One moment…','Un instant…']);const r=bat?await bat.save(lb,nm(pp)):null;b.disabled=false;b.innerHTML=old;cart.add({id:pp.id,...sel()},lb,'',bat?bat.msg():'',r)}};
  if(num)num.oninput=()=>{S.qty=Math.max(0,Math.min(100000,parseInt(num.value,10)||0));upd(1)};
  el.oninput=e=>{const D=e.target.dataset;if(D.z){Ta[D.z]=Math.max(0,parseInt(e.target.value,10)||0);S.qty=base.tailles.reduce((s,z)=>s+(Ta[z]||0),0);upd(1)}else if(D.w){S[D.w]=Math.round((parseFloat(String(e.target.value).replace(',','.'))||0)*10)/10;upd(1)}};
  S.w=S.w||60;S.h=S.h||80;
  function addBat(){const b=$('.batb',el);if(b)bat=mount(b,{p:p(),state:()=>S,t,live:LIVE||/[?&]test=1/.test(location.search),change:tot})}
  dyn();addBat();tot();
  return{set(v){S.v=v;if(fly){$(`[data-k=fm][value="${fOf(v)}"]`,el).checked=true;$(`[data-k=fc][value="${v&1}"]`,el).checked=true;$(`[data-k=pl][value="${pOf(v)}"]`,el).checked=true}fixQ();upd()},get:()=>({...S,g})}
}

/* ---------- cart, kept on the client's phone ---------- */
const KEY='pw_cart_v1';let st={items:[],mode:'r'};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&Array.isArray(s.items))st=s}catch(e){}
const MODES=['r','l','x','paris','idf'];if(!MODES.includes(st.mode))st.mode='r';
// prices are calculated again at each visit
const MIN=4.99;
const line=(sel,q)=>{const p=get(sel.id);if(!p||p.type==='quote')return null;try{const r=priceOf(p,sel);return r.err||!(r.total>0)?null:{p,price:r.total,g:window.PW_poids(p,sel,r.lot||sel.qty)}}catch(e){return null}};
st.items=st.items.map(x=>{const l=x.sel&&line(x.sel);return l&&{sel:x.sel,label:x.label,qty:x.qty,prenom:x.prenom||'',msg:x.msg||'',bat:x.bat||null,name:l.p.name,img:l.p.img,price:l.price,g:l.g}}).filter(Boolean);
if(new URLSearchParams(location.search).get('panier')==='vide')st.items=[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};save();
const L=()=>st.items.map(x=>({id:x.sel.id,g:x.g,n:x.qty,total:x.price*x.qty})),sub=()=>st.items.reduce((s,x)=>s+x.price*x.qty,0);
export const cart={
  count:()=>st.items.reduce((s,x)=>s+x.qty,0),
  add(sel,label,pn,pm,bat){const l=line(sel);if(!l)return;pn=pn.trim();pm=pm.trim();const f=!bat&&st.items.find(x=>!x.bat&&JSON.stringify(x.sel)===JSON.stringify(sel)&&x.prenom===pn&&x.msg===pm);if(f)f.qty++;else st.items.push({sel,label,qty:1,prenom:pn,msg:pm,bat:bat||null,name:l.p.name,img:l.p.img,price:l.price,g:l.g});save();X.badge&&X.badge();cart.open(true)},
  open(added){draw(added);if(!box().open)box().showModal()}};
const box=()=>{let d=$('#cart');if(!d){d=document.createElement('dialog');d.id='cart';d.className='side';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('a[href^="#"]'))d.close()})}return d};
function draw(added){
  const d=box(),s=sub(),slow=st.items.length&&st.items.every(x=>window.PW_comprise(x.sel.id));
  if(slow&&(st.mode==='paris'||st.mode==='idf'||st.mode==='x'))st.mode='l';
  if((st.mode==='l'||st.mode==='x')&&window.PW_port(st.mode,L())===null)st.mode='r';
  const V=window.PW_LIVRAISON,port=m=>window.PW_port(m,L()),pt=m=>{const v=port(m);return v===null?t(['too heavy','trop lourd']):v?eur(v):slow&&m==='l'?t(['included','comprise']):m==='r'?t(['free','gratuit']):t(['free','offerte'])};
  const ds=st.items.map(x=>({x,d:window.PW_delai(get(x.sel.id),{...x.sel,qty:x.sel.qty*(get(x.sel.id).type==='lot'?1:x.qty)})})),far=ds.filter(a=>a.d.k!=='24');
  const T=s+(port(st.mode)||0),Z=V.zones[0],miss=st.mode==='l'&&!slow?V.free-s:st.mode==='paris'?Z.free-s:0;
  d.innerHTML=`<div class="ch"><h2>${t(['Your cart','Votre panier'])}</h2><button class="x" type="button" aria-label="${t(['Close','Fermer'])}">×</button></div>
  ${!st.items.length?`<div class="cb"><p>${t(['Your cart is empty.','Votre panier est vide.'])}</p><a class="btn go" href="#boutique">${t(['See the shop','Voir la boutique'])}</a></div>`:`<div class="cb">${added?`<p class="okm">${t(['Added to your cart.','C’est dans votre panier.'])}</p>`:''}
  <ul class="its">${ds.map(({x,d},k)=>`<li><img src="${esc(x.bat&&x.bat.th||small(x.img))}" alt="" width="84" height="63"><div><b>${esc(nm(get(x.sel.id)))}</b><small>${esc(x.label)}</small>${x.bat?`<small class="${x.bat.lost?'er':'ok'}">${x.bat.lost?t(['File not received: send it by WhatsApp','Fichier non reçu : envoyez-le par WhatsApp']):t(['Proof approved','BAT validé'])}</small>`:''}${x.prenom?`<small>${t(['First name','Prénom'])} : ${esc(x.prenom)}</small>`:''}${x.msg?`<small>${x.bat?'':t(['Text','Texte'])+' : '}${esc(x.msg)}</small>`:''}<small class="${d.k==='24'?'ok':''}">${d.k==='24'?t(['Ready ','Prêt '])+jour('24'):d.k==='7'?t(['Ready ','Prêt '])+jour('7')+t([' (1 week)',' (1 semaine)']):d.k==='5'||d.k==='12'?t(['Delivered ','Livré '])+jour(d.k):d.k==='rdv'?t(['By appointment','Sur rendez-vous']):t(['More than 24 hours, date to be confirmed','Plus de 24 h, date à confirmer'])}</small></div><div class="r"><b>${eur(x.price*x.qty)}</b><span class="stp s"><button type="button" data-m="${k}" aria-label="${t(['Less','Moins'])}">−</button><i>${x.qty}</i><button type="button" data-p="${k}" aria-label="${t(['More','Plus'])}">+</button></span></div></li>`).join('')}</ul>
  <fieldset class="ship"><legend>${t(['How do you want to receive it?','Comment voulez-vous le recevoir ?'])}</legend>${[['r',t(['Pick up at the shop','Retrait à la boutique']),t(['6 rue Pache, Paris 11e','6 rue Pache, Paris 11e'])],['paris',t(['Courier in Paris','Coursier à Paris']),t([`Price by weight. Free from ${Z.free} €`,`Prix selon le poids. Offert dès ${Z.free} €`])],['idf',t(['Courier in Île-de-France, outside Paris','Coursier en Île-de-France, hors Paris']),t(['We call you to set the time','Nous vous appelons pour fixer l’heure'])],['l',slow?t(['Delivery to your address','Livraison chez vous']):t(['Colissimo, all of France','Colissimo, toute la France']),slow?'':t([`At your home in 2 to 5 days. Free from ${V.free} €`,`Chez vous en 2 à 5 jours. Offert dès ${V.free} €`])],['x',t(['Express, all of France','Express, toute la France']),t(['24 hours of post after printing, working days','24 h de poste après l’impression, jours ouvrés'])]].filter(m=>!slow||m[0]==='r'||m[0]==='l').map(m=>`<label class="sh${port(m[0])===null?' no':''}"><input type="radio" name="ship" value="${m[0]}"${m[0]===st.mode?' checked':''}${port(m[0])===null?' disabled':''}><span><b>${m[1]}</b>${m[2]?`<small>${m[2]}</small>`:''}</span><em>${pt(m[0])}</em></label>`).join('')}</fieldset></div>
  <div class="cf"><p><span>${t(['Products','Produits'])}</span><span>${eur(s)}</span></p><p><span>${st.mode==='r'?t(['Pick up','Retrait']):t(['Delivery','Livraison'])}</span><span>${pt(st.mode)}</span></p>${miss>0?`<p class="mi">${t([`${eur(miss)} more for free delivery.`,`Plus que ${eur(miss)} pour la livraison offerte.`])}</p>`:''}<p class="to"><span>${t(['Total with VAT','Total TTC'])}</span><b>${eur(T)}</b></p><p class="hts">${t(['of which VAT 20%:','dont TVA 20 % :'])} ${eur(T-ht(T))}</p>
  ${far.length&&far.length<ds.length?`<p class="mi">${t(['Your products do not all have the same delay. Everything leaves together, or we call you to do it in two times.','Vos produits n’ont pas tous le même délai. Nous vous appelons pour tout livrer ensemble ou en deux fois.'])}</p>`:''}
  ${s<MIN?`<p class="mi er">${t([`The minimum online order is ${eur(MIN)}. Add another item.`,`Le minimum de commande en ligne est de ${eur(MIN)}. Ajoutez un article.`])}</p>`:''}<button class="btn go" type="button" id="pay"${s<MIN?' disabled':''}>${t(['Pay by card','Payer par carte'])} · ${eur(T)}</button><p class="cc">CB · Visa · Mastercard · Apple Pay · Google Pay</p><p class="cg">${t(['By paying you accept our','En payant, vous acceptez nos'])} <a href="cgv.html">${t(['terms of sale','conditions de vente'])}</a>, <a href="livraison.html">${t(['delivery','livraison'])}</a> ${t(['and','et'])} <a href="retours.html">${t(['returns','retours'])}</a>.</p></div>`}`;
  $('.x',d).onclick=()=>d.close();
  const re=()=>{save();X.badge&&X.badge();const y=$('.cb',d)?.scrollTop;draw();if(y)$('.cb',d).scrollTop=y};
  $$('[data-m]',d).forEach(b=>b.onclick=()=>{const x=st.items[b.dataset.m];if(--x.qty<=0)st.items.splice(b.dataset.m,1);re()});$$('[data-p]',d).forEach(b=>b.onclick=()=>{st.items[b.dataset.p].qty++;re()});
  $$('[name=ship]',d).forEach(b=>b.onchange=()=>{st.mode=b.value;re()});const py=$('#pay',d);if(py)py.onclick=()=>pay(py);
}
async function pay(b){
  const old=b.innerHTML,msg=m=>{let e=$('#perr');if(!e){e=document.createElement('p');e.id='perr';e.className='mi er';e.setAttribute('role','alert');b.before(e)}e.textContent=m;b.disabled=false;b.innerHTML=old};
  if(!LIVE)return msg(t(['Preview: on the real site, the secure card payment opens here. Nothing has been ordered.','Aperçu : sur le vrai site, le paiement sécurisé par carte s’ouvre ici. Rien n’a été commandé.']));
  b.disabled=true;b.textContent=t(['Opening the payment…','Ouverture du paiement…']);
  try{const r=await fetch(PAY,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode:st.mode,items:st.items.map(x=>({sel:x.sel,qty:x.qty,prenom:x.prenom,msg:x.msg,bat:x.bat&&x.bat.id||'',lost:!!(x.bat&&x.bat.lost)}))})}),d=await r.json().catch(()=>({}));if(d.url){location.href=d.url;return}if(r.status===400&&d.error)return msg(d.error);throw 0}
  catch(e){msg(t(['The payment did not open. Try again in a moment, or call us: ','Le paiement ne s’est pas ouvert. Réessayez dans un instant, ou appelez-nous au '])+TEL+'.')}
}

/* ---------- pages ---------- */
const chips=on=>`<nav class="chips" aria-label="${t(['Categories','Catégories'])}"><a href="#boutique"${on?'':' aria-current="page"'}>${t(['Everything','Tout'])}</a>${ORDER.flatMap(o=>o[2]).filter(cat).map(c=>`<a href="#c/${c}"${c===on?' aria-current="page"':''}>${esc(cn(c))}</a>`).join('')}</nav>`;
const tiles=ids=>`<div class="tiles${ids.length===5?' n5':''}">${ids.filter(cat).map(c=>{return`<a href="#c/${c}"><img src="${cimg(c)}" alt="" loading="lazy" width="480" height="360"><b>${esc(cn(c))}</b><small>${list(c).length} ${t(list(c).length>1?['products','produits']:['product','produit'])}</small></a>`}).join('')}</div>`;
export const menu=()=>ORDER.map(o=>`<div${o[0]==='perso'?' class="pm"':''}><b>${t(o[1])}</b>${o[2].filter(cat).map(c=>o[0]==='perso'?`<details${c==='objets-uv'?' open':''}><summary>${esc(cn(c))}</summary><a class="tt" href="#c/${c}">${t(['See all','Tout voir'])}</a>${list(c).map(p=>`<a href="#p/${p.id}">${esc(nm(p))}</a>`).join('')}</details>`:`<a href="#c/${c}">${esc(cn(c))}</a>`).join('')}</div>`).join('');
export const all={html:()=>`<section class="shop"><h1>${t(['The shop','La boutique'])}</h1><label class="find"><span>${t(['Search a product','Chercher un produit'])}</span><input type="search" id="fq" placeholder="${t(['Flyers, T-shirt, mug…','Flyers, T-shirt, mug…'])}"></label><div id="fr">${ORDER.map(o=>`<h2>${t(o[1])}</h2>${tiles(o[2])}`).join('')}</div></section>`,
  bind(){const q=$('#fq'),r=$('#fr'),h=r.innerHTML;q.oninput=()=>{const f=find(q.value);r.innerHTML=q.value.trim().length<2?h:f.length?`<div class="pgrid">${f.map(card).join('')}</div>`:`<p>${t(['Nothing found. Ask us, we also make custom products.','Aucun résultat. Demandez-nous, nous faisons aussi du sur-mesure.'])}</p>`}}};
const nz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export const find=(q,n=60)=>{const w=nz(q.trim()).split(/\s+/).filter(Boolean);return w.length?P.filter(p=>{if(p.avec||p.id==='cartes-12j')return false;const h=nz([p.name,p.desc,nm(p),cat(p.cat).name,...(p.variants||[]).map(v=>v.name)].join(' '));return w.every(x=>h.includes(x.replace(/s$/,'')))}).sort((a,b)=>score(b)-score(a)).slice(0,n):[];function score(p){const x=nz(nm(p));return(x.startsWith(w[0].replace(/s$/,''))?2:0)+(w.every(y=>x.includes(y.replace(/s$/,'')))?1:0)-(p.cat.startsWith('packs')?.5:0)}};
export const category=id=>cat(id)?{title:cn(id),html:()=>`<section class="shop">${chips(id)}<h1>${esc(cn(id))}</h1>${en()?'':`<p class="ds">${esc(cat(id).desc)}</p>`}${id==='enseignes'?`<div class="signs"><p>${SIGN()}</p><div><a class="btn go" href="tel:+${WA}">${PHONE}${TEL}</a><a class="btn" href="mailto:${MAIL}?subject=${encodeURIComponent('Enseigne')}">${AT}${MAIL}</a></div></div>`:''}<div class="pgrid">${list(id).map(card).join('')}</div></section>`,bind(){const a=$('.chips [aria-current]');if(a)a.parentNode.scrollLeft=a.offsetLeft-24}}:null;
const fiche=p=>{const f=F[p.id];return f?`<dl class="fi"><div><dt>${t(['Size','Dimensions'])}</dt><dd>${esc(t([f[0][1],f[0][0]]))}</dd></div><div><dt>${t(['Material','Matière'])}</dt><dd>${esc(t([f[1][1],f[1][0]]))}</dd></div></dl>`:''};
export const product=id=>{if(id==='cartes-12j'||id==='cartes-5j')id='cartes-de-visite';const p=get(get(id)?.avec||id);if(!p)return null;const near=list(p.cat).filter(x=>x!==p).slice(0,4);return{title:nm(p),html:()=>`<section class="shop">${chips(p.cat)}<div class="pp"><div class="ph"><img src="${esc(p.img)}" alt="${esc(nm(p))}" width="1200" height="800">${fiche(p)}<ul class="fa"><li>${t(['We check your file before we print.','Nous vérifions votre fichier avant l’impression.'])}</li><li>${t(['Free pick-up at 6 rue Pache, Paris 11e, or courier in Île-de-France.','Retrait gratuit au 6 rue Pache, Paris 11e, ou coursier en Île-de-France.'])}</li><li>${F[p.id]&&F[p.id][2]?t(['You add your file here and see the result before you pay.','Vous déposez votre fichier ici et voyez le résultat avant de payer.']):t(['After the payment, send your files by WhatsApp or e-mail.','Après le paiement, envoyez vos fichiers par WhatsApp ou e-mail.'])}</li></ul></div><div><h1>${esc(nm(p))}</h1><p class="ds">${esc(ds(p))}</p><div class="buy" id="buy"></div>${p.note&&!en()?`<p class="nt">${esc(p.note)}</p>`:''}${p.was?`<p class="nt">${t(['Bought separately:','Prix séparément :'])} <s>${eur(p.was)} TTC</s></p>`:''}</div></div>${near.length?`<h2>${t(['In the same category','Dans la même catégorie'])}</h2><div class="pgrid">${near.map(card).join('')}</div>`:''}</section>`,bind(){buy($('#buy'),p.id);const a=$('.chips [aria-current]');if(a)a.parentNode.scrollLeft=a.offsetLeft-24}}};

/* ---------- home, after the opening film ---------- */
const GIFTS=['mug-photo','t-shirt','coque-telephone','gourde-laquee','lampe-led-prenom','porte-cles-plexi','carte-lumineuse','planche-decouper','hoodie','bloc-plexi','prenom-bois','photo-bois','puzzle-photo','tote-bag','carnet-cuir','magnet'];
const ROLL=[['r85',85],['r100',100],['r120',120],['r150',150],['r200',200]];
export const home=perso=>`${perso}
 <section class="gifts"><div class="hd"><h2>${t(['Ready to offer, from one piece','À offrir, dès une seule pièce'])}</h2><div class="ar"><button type="button" data-s="-1" aria-label="${t(['Previous','Précédent'])}">${ARR}</button><button type="button" data-s="1" aria-label="${t(['Next','Suivant'])}">${ARR}</button></div></div><div class="rail" tabindex="0">${GIFTS.map(get).filter(Boolean).map(card).join('')}</div><p class="mr"><a href="#boutique">${t(['See all the personalised items','Voir tous les objets personnalisés'])}${ARR}</a></p></section>
 <section class="day"><div class="dt"><h2>${t(['Ordered before 3 pm, ready the next day.','Commandé avant 15\u00a0h, prêt le lendemain.'])}</h2><p>${t(['If you order now, it is ready','Si vous commandez maintenant, c’est prêt'])} <b>${jour('24')}</b>. ${t(['Free pick-up in Paris 11e, or courier: from 6.99 € in Paris, 50 € in the rest of Île-de-France.','Retrait gratuit à Paris 11e, ou coursier : à partir de 6,99 € à Paris, 50 € dans le reste de l’Île-de-France.'])}</p>
  <div class="bar2" role="img" aria-label="${t(['Before 3 pm the order counts for today, after 3 pm for the next working day','Avant 15 h la commande compte pour aujourd’hui, après 15 h pour le prochain jour ouvré'])}"><span class="a">${t(['counts for today','compte pour aujourd’hui'])}</span><span class="b">${t(['counts for the next day','compte pour le lendemain'])}</span><i class="now"><b></b></i><em style="left:0">9\u00a0h</em><em style="left:54.5%">15\u00a0h</em><em style="left:100%">20\u00a0h</em></div>
  <p class="lo">${t(['More than 24 hours: signs and neon lights, booklets, large quantities, more than 10 garments or 5 roll-ups, and everything we design for you.','Plus de 24 h : enseignes et néons, brochures, grandes quantités, plus de 10 vêtements ou de 5 roll-ups, et tout ce que nous créons pour vous.'])}</p></div>
  <aside><h3>${t(['In 4 hours?','En 4 heures ?'])}</h3><p>${t(['This is not ordered online. Call us: we tell you straight away if it is possible.','Ce délai ne se commande pas en ligne. Appelez-nous : nous vous disons tout de suite si c’est possible.'])}</p><a class="btn" href="tel:+${WA}">${PHONE}${TEL}</a></aside></section>
 <section class="duo cv" id="cartes"><div class="st"><div class="fan">${['v4','v3','v1','v2','v0'].map((x,k)=>`<img src="h/${x}.webp" alt="" loading="lazy" style="--k:${k}" width="680" height="440">`).join('')}</div></div><div class="bx"><h2>${t(['Business cards','Cartes de visite'])}</h2><p>${t(['350 g paper, 85 × 55 mm or 90 × 55 mm. Ready in 24 hours.','Papier 350 g, 85 × 55 mm ou 90 × 55 mm. Prêtes en 24 h.'])}</p><div class="buy" data-b="cartes-de-visite"></div></div></section>
 <section class="duo fl2" id="flyers"><div class="bx"><h2>Flyers</h2><p>${t(['Colour, 135 g paper, gloss or matt. The three sizes are drawn to scale.','En couleur, papier 135 g brillant ou mat. Les trois formats sont dessinés à l’échelle.'])}</p><div class="buy" data-b="flyers"></div></div><div class="st"><div class="sc">${[['fa6','A6',49.8],['fa5','A5',70.7],['fa4','A4',100]].map(([f,n,h],k)=>`<button type="button" data-v="${k*2}" style="--h:${h}" aria-pressed="${k===1}"><img src="h/${f}.webp" alt="Flyer ${n}" loading="lazy"><b>${n}</b></button>`).join('')}</div></div></section>
 <section class="rolls" id="roll-ups"><div class="hd"><div><h2>Roll-ups</h2><p>${t(['Print, stand and bag included. All 2 metres high, drawn to scale: choose the width.','Impression, structure et housse comprises. Tous font 2 mètres de haut, dessinés à l’échelle : choisissez la largeur.'])}</p></div></div><div class="rs"><div class="rr">${ROLL.map(([f,w],k)=>`<button type="button" data-v="${k}" style="--w:${w}" aria-pressed="${!k}"><span><img src="h/${f}.webp" alt="Roll-up ${w} x 200 cm" loading="lazy"></span><b>${w} cm</b></button>`).join('')}</div></div><div class="buy" data-b="roll-up"></div></section>
 <section class="rest"><h2>${t(['And everything else you print','Et tout le reste de vos impressions'])}</h2>${tiles(['depliants','stickers','menus','plaques','enseignes','cartes-metal-nfc','impressions','packs'])}<p class="mr"><a href="#boutique">${t(['See the whole shop','Voir toute la boutique'])}${ARR}</a></p></section>
 <section class="rev"><div><h2>${t(['Tell us how it went','Votre avis nous aide'])}</h2><p>${t(['Have you already ordered from us? Leave a review on Google, it takes one minute.','Vous avez déjà commandé chez nous ? Donnez votre avis sur Google, cela prend une minute.'])}</p></div><a class="btn go" href="${AVIS}" target="_blank" rel="noopener">${STAR}${t(['Leave a Google review','Laisser un avis Google'])}</a></section>
 <section class="ig"><div><h2>${t(['Follow the workshop on Instagram','Suivez l’atelier sur Instagram'])}</h2><a class="btn" href="${INSTA}" target="_blank" rel="noopener">${IG}@printwaveo</a></div><a class="igs" href="${INSTA}" target="_blank" rel="noopener" aria-label="Instagram @printwaveo">${['coque-telephone','t-shirt','gourde-laquee','neon-100','roll-up','planche-decouper'].map(x=>`<img src="img/p/s/${x}.webp" alt="" loading="lazy" width="480" height="360">`).join('')}</a></section>`;
export function bindHome(){
  const now=$('.day .now');if(now){const h=window.PW_heure().h;now.style.left=Math.max(0,Math.min(100,(h-9)/11*100))+'%';$('b',now).textContent=`${t(['now','maintenant'])} ${Math.floor(h)}\u00a0h\u00a0${String(Math.round(h%1*60)%60).padStart(2,'0')}`;now.classList.toggle('late',h>=14.5);now.hidden=h<8||h>=20.5}
  const rail=$('.rail');$$('.gifts [data-s]').forEach(b=>b.onclick=()=>rail.scrollBy({left:b.dataset.s*rail.clientWidth*.8,behavior:'smooth'}));
  $$('[data-b]').forEach(el=>{const sec=el.closest('section'),bs=$$('[data-v]',sec),id=el.dataset.b,c=buy(el,id,{compact:1,qty:id==='flyers'?100:500,on:s=>bs.forEach(b=>b.setAttribute('aria-pressed',id==='flyers'?+b.dataset.v===fOf(s.v)*2:+b.dataset.v===s.v))});bs.forEach(b=>b.onclick=()=>c.set(+b.dataset.v+(id==='flyers'?c.get().v&1:0)))});
}
