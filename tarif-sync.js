// PrintWaveo – les prix du site viennent du logiciel « PrintWaveo Tarif » de la boutique.
// Le logiciel écrit le fichier tarif-logiciel.js (window.PW_TARIF). Ce script applique ces prix
// aux produits de catalogue-data.js, à la boutique et à la page d'accueil.
// Pour changer un prix : le faire dans le logiciel, pas dans catalogue-data.js (voir README.md).
(function(){
const T=window.PW_TARIF;if(!T||T.v!==1||!Array.isArray(T.p)||!T.p.length)return;
const S={};T.p.forEach(s=>S[s.r]=s);
const V=T.tva||1.2;
const c2=v=>Math.round(v*100+1e-6)/100;
const eur=v=>v.toFixed(2).replace('.',',')+' €';
const int=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' ');
const tx=(s,v)=>{if(v==null)return null;v*=s.t?1:V;return v<1?Math.round(v*1e5)/1e5:c2(v)};
// colonne d'origine k → position actuelle (une colonne peut être supprimée ou ajoutée dans le logiciel)
const ci=(s,k)=>s.k.findIndex(c=>c.k===k);
const at=(s,k,i)=>{const c=ci(s,k);return c<0?null:tx(s,s.p[i][c])};
const one=(r,k)=>{const s=S[r];return s?at(s,k||0,0):null};           // prix du 1er palier

// produit du site → [référence, colonne] pour chaque option
const R=(r,n)=>Array.from({length:n||1},(_,i)=>[r,i]);
const M={
'pack-commerce':R('PK-01'),'pack-ouverture':R('PK-02'),'pack-restaurant':R('PK-03'),'pack-equipe':R('PK-04'),'pack-mariage':R('PK-05'),'pack-naissance':R('PK-06'),
'pack-decouverte':R('PK-07'),'pack-goodies-50':R('PK-08'),'pack-salon-100':R('PK-09'),'pack-bureau':R('PK-10'),'pack-bar':R('PK-11'),'pack-cabinet':R('PK-12'),'pack-connecte':R('PK-13'),'pack-photo':R('PK-14'),'pack-rentree':R('PK-15'),'pack-chambre':R('PK-16'),'pack-table-mariage':R('PK-17'),'pack-apero':R('PK-18'),
'carte-100-impressions':R('CO-12'),
'impression':[['CO-05',0],['CO-06',0],['CO-07',0],['CO-08',0],['CO-09',0],['CO-10',0]],
'photocopie':[['CO-01',0],['CO-02',0],['CO-03',0],['CO-04',0]],
'numerisation':R('CO-11'),'reliure-plastique':R('RE-01'),'reliure-metal':R('RE-02'),'plastification':[['RE-03',0],['RE-04',0]],'pack-memoire':R('RE-05'),'coupe-massicot':R('RE-06'),
'affiche-a3':R('FL-04'),'planche-stickers-a4':R('ST-09'),
'cartes-de-visite':R('CV-01',6),'cartes-12j':R('CV-02',2),'carte-metal':R('CM-01',4),'carte-nfc':R('CM-02',3),
'flyers':[['FL-01',0],['FL-01',1],['FL-02',0],['FL-02',1],['FL-03',0],['FL-03',1],['FL-03',2],['FL-03',3],['FL-03',4],['FL-03',5],['FL-08',0],['FL-08',1]],'affiches':[['FL-05',0],['FL-06',0],['FL-07',0]],
'menus':[['MN-01',0],['MN-01',1],['MN-02',0],['MN-02',1],['MN-03',0],['MN-04',0]],'creation-menu':R('CR-03',3),
'depliant-3-volets':R('PA-01'),'invitations':R('PA-02'),'brochures':R('PA-03',4),'packaging':[['PA-04',0],['PA-05',0],['PA-06',0],['PA-07',0]],
'stickers':R('ST-01',4),'grand-sticker':R('ST-02'),'vinyle-m2':[['ST-03',0],['ST-04',0],['ST-05',0]],'horaires-vitrine':R('ST-06'),'sticker-uvdtf':R('ST-07'),'planche-uvdtf':R('ST-08'),'etiquettes-produit':R('ST-10'),'film-protection':R('ST-11'),'pose-vitrine':R('ST-12'),
'bache':R('BA-01'),'panneau':R('BA-02',3),'roll-up':R('BA-03',5),'visuel-rollup':R('BA-04'),'kakemono':R('BA-05'),'stop-trottoir':R('BA-06'),'fond-photo':[['BA-07',0],['BA-08',0]],'panneau-bienvenue':[['BA-09',0],['BA-10',0]],
't-shirt':R('TX-01',9),'t-shirt-epais':R('TX-02',2),'polo':R('TX-03',2),'sweat':R('TX-04',2),'hoodie':R('TX-05',2),'tote-bag':R('TX-06',2),'casquette':R('TX-07'),'gilet-securite':R('TX-08',2),'tablier':R('TX-09'),'body-bebe':R('TX-10'),'coussin-photo':R('TX-11'),'votre-vetement':R('TX-12',9),
'stylo-uv':R('UV-01'),'porte-cles-plexi':R('UV-02'),'magnet':R('UV-03'),'marque-page':R('UV-04'),'briquet-decapsuleur':R('UV-05'),'mug-photo':R('UV-06'),'mug-magique':R('UV-07'),'gourde-inox':R('UV-08'),'coque-telephone':R('UV-09',2),'etiquettes-sac':R('UV-10'),'bloc-plexi':R('UV-11'),'photo-bois':R('UV-12'),'puzzle-photo':R('UV-13'),'carte-lumineuse':R('UV-14'),'attrape-soleil':R('UV-15'),'balles-golf':R('UV-16'),'trophee-plexi':R('UV-17'),'votre-objet-uv':R('UV-18'),'carte-uv-photo':R('UV-99'),
'verre-whisky':R('LA-01'),'carafe-whisky':R('LA-29'),'trophee-cristal':R('LA-30'),'gourde-laquee':R('LA-02'),'planche-decouper':R('LA-03'),'ardoise':R('LA-04'),'prenom-bois':R('LA-05',3),'lampe-led-prenom':R('LA-06',2),'carnet-cuir':R('LA-07',2),'portefeuille':R('LA-08',2),'boite-bijoux':R('LA-09'),'caisse-vin':R('LA-10'),'puzzle-prenom':R('LA-11'),'decor-gateau':R('LA-12'),'miroir':R('LA-13'),'horloge':R('LA-14'),'plan-ville':R('LA-15'),'livre-or':R('LA-16'),
'porte-cles-bois':R('LA-17'),'porte-cles-cuir':R('LA-18'),'dessous-verre':R('LA-19'),'stylo-bambou':R('LA-20'),'magnet-bois':R('LA-21'),'marque-place':R('LA-22'),'gravure-votre-objet':[['LA-23',0],['LA-24',0],['LA-25',0],['LA-26',0]],'plaque-laser':R('LA-27',4),'decoupe-facon':R('LA-28'),
'tampon-auto':R('PL-01',3),'tampon-bois':R('PL-02'),'plaque-boite-lettres':R('PL-03'),'plaque-porte':R('PL-04'),'plaque-pro':R('PL-05'),'entretoises':R('PL-06'),'plaque-avis-google':R('PL-07'),'plaque-nfc-logo':R('PL-08'),
'neon-50':[['EN-01',0]],'neon-80':[['EN-01',1]],'neon-100':[['EN-01',2]],'panneau-enseigne':R('EN-02'),'caisson':R('EN-03'),'lettres-relief':R('EN-04'),
'courrier':R('AD-01'),'cv':R('AD-02'),'pack-cv':R('AD-03'),'demarches':R('AD-04'),'traduction':R('AD-05'),'message-court':R('AD-06'),'cv-bilingue':R('AD-07')
};
const CAT={cartes:'cartes-visite',metal:'cartes-metal-nfc',copies:'impressions',finition:'impressions',flyers:'flyers-affiches',menus:'menus',papier:'depliants',stickers:'stickers',grand:'baches',textile:'textile',objets:'objets-uv',laser:'gravure',plaques:'plaques',enseignes:'enseignes',packs:'packs',admin:'administratif'};
const HOME={'mug-photo':'UV-06','mug-magique':'UV-07','gourde-inox':'UV-08','carte-lumineuse':'UV-14','bloc-plexi':'UV-11','puzzle-photo':'UV-13','carte-uv':'UV-99'};

const label=(rows,i,u)=>{const r=rows[i],n=rows[i+1],x=u==='m²'?' m²':'';return n===undefined?(rows.length===1?int(r)+x:int(r)+x+' et plus'):n-r<=1?int(r)+x:int(r)+' à '+int(n-1)+x};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const size=s=>s.replace('x',' x ')+' cm';
// prix d'une option pour chaque palier demandé
const fill=(s,k,rows,keep)=>rows.map(r=>{let j=-1;s.q.forEach((q,i)=>{if(keep?q===r:q<=r)j=i});return j<0?null:at(s,k,j)});
const union=(list)=>[...new Set(list.flatMap(s=>s.q))].sort((a,b)=>a-b);

function update(p,m){
  const vs=p.variants||[],L=m.map(([r,k],i)=>({s:S[r],k,o:vs[i]||{}})).filter(x=>x.s&&ci(x.s,x.k)>=0);
  const solo=new Set(m.map(x=>x[0])).size===1?S[m[0][0]]:null;
  p.ht=false;                                                           // 31 déc. 2026 : tous les prix du site sont affichés en TTC, le HT en petit
  if(!L.length)return false;                                            // supprimé dans le logiciel
  if(solo&&p.type!=='quote'){const known=new Set(m.map(x=>x[1]));solo.k.forEach(c=>{if(c.k==null||(!known.has(c.k)))L.push({s:solo,k:c.k,c,o:{name:c.n||''}})})}
  // une option ajoutée n'a pas de numéro : on la lit par sa position
  const get=(x,i)=>x.c?tx(x.s,x.s.p[i][x.s.k.indexOf(x.c)]):at(x.s,x.k,i);
  const col=(x,rows,keep)=>rows.map(r=>{let j=-1;x.s.q.forEach((q,i)=>{if(keep?q===r:q<=r)j=i});return j<0?null:get(x,j)});
  const nm=x=>{const c=x.c||x.s.k[ci(x.s,x.k)];return solo&&c.n&&L.length>1?c.n:x.o.name||''};
  if(solo){if(solo.n)p.name=solo.n;if(solo.d!=null)p.desc=solo.d;if(solo.img)p.img=solo.img}
  const s0=L[0].s,min=c2((s0.min||s0.mino||0)*(s0.t?1:V));
  if(p.type==='quote'){p.from=get(L[0],0);return true}
  if(p.type==='page'){p.variants=L.map(x=>{const n=get(x,0),f=c2(n+tx(x.s,x.s.first||0)),o={name:nm(x),first:f,next:n};if(x.s.q.length>1)o.tiers=x.s.q.map((q,i)=>[q,get(x,i)]);return o});return true}
  if(p.type==='lot'){
    const rows=union(L.map(x=>x.s)),old=p.lots,suf=(old[old.length-1][1].match(/[\d ]+(.*)$/)||[,''])[1];
    if(!same(rows,old.map(l=>l[0])))p.lots=rows.map((r,i)=>old.find(l=>l[0]===r&&(i>0||l===old[0]))||[r,int(r)+(suf?' '+suf.trim():'')]);
    p.variants=L.map(x=>({name:nm(x),prices:col(x,rows,true)}));return true}
  if(s0.y==='taille'){
    if(p.axes)p.variants=L.map(x=>({name:nm(x),sizes:x.s.q.map((q,i)=>[size(q),get(x,i)]).filter(z=>z[1]!=null)}));
    else p.variants=s0.q.map((q,i)=>({name:size(q),price:get(L[0],i)})).filter(v=>v.price!=null);
    if(p.min_total!=null)p.min_total=min;return true}
  if(s0.y==='lot'){                                                      // « 100 étiquettes », « 50 sacs »…
    p.variants=L.flatMap(x=>x.s.q.map((q,i)=>({name:(x.o.name||(x.s.q.length>1?int(q)+' '+(x.s.u||'pièces'):'')).replace(/^\d[\d ]*/,int(q)+' '),price:get(x,i)})));return true}
  const many=L.some(x=>x.s.q.length>1);
  if(p.type==='unit'&&!many)p.variants=L.map(x=>({name:nm(x),price:get(x,0)}));
  else{
    const rows=[...new Set(union(L.map(x=>x.s)).map(r=>r||1))].sort((a,b)=>a-b),u=p.unitLabel;
    while(rows.length>1&&L.every(x=>col(x,rows).at(-1)==null))rows.pop();   // « sur devis » au-delà : le site garde le dernier prix
    if(!p.tiers||!same(rows,p.tiers.map(t=>t[0])))p.tiers=rows.map((r,i)=>[r,label(rows,i,u)]);
    p.type='tier';if(rows[0]>1)p.min=rows[0];else delete p.min;
    p.variants=L.map(x=>{const o={name:nm(x),prices:col(x,rows)};if(p.id==='vinyle-m2'&&x.s.min)o.min=c2(x.s.min*V);return o})}
  if(p.id!=='vinyle-m2'&&(p.min_total!=null||min))p.min_total=min;
  if(s0.sep)p.was=tx(s0,s0.sep);else delete p.was;
  return true;
}
// options payantes et affiches sur mesure : les prix viennent aussi de la liste
function extras(p){
  (p.opt||[]).forEach(o=>o.v=o.v.map(x=>{const e=x[2];if(!e||!e.r)return x;const s=S[e.r];if(!s)return null;
    return[x[0],x[1],e.lot?{lot:Object.fromEntries(s.q.map((q,i)=>[q,tx(s,s.p[i][0])]))}:e.v?{v:s.p[0].map(v=>tx(s,v))}:tx(s,s.p[0][0])]}).filter(Boolean));
  if(p.id==='affiches'){const s=S['FL-09'],i=p.variants.findIndex(v=>v.m2);if(i>=0){if(s)p.variants[i].m2=s.q.map((q,j)=>[q,tx(s,s.p[j][0])]);else p.variants.splice(i,1)}}
}
// produit ajouté dans le logiciel
function create(s,C){
  const id='sw-'+s.r.toLowerCase().replace(/[^a-z0-9-]/g,'-'),cat=CAT[s.c]||s.c;if(!C.some(c=>c.id===cat))return null;
  const p={cat,id,ht:false,name:s.n||s.r,desc:s.d||'',type:'unit',variants:[{name:''}]};if(s.img)p.img=s.img;
  if(s.u&&s.u!=='pièce')p.unitLabel=s.u==='m²'?'m²':/[sx]$/.test(s.u)?s.u:/eau$/.test(s.u)?s.u+'x':s.u+'s';
  const n=s.k.length,V_=s.k.map((c,j)=>({name:n>1?c.n||'':'',g:i=>tx(s,s.p[i][j])}));
  if(s.from){const v=s.p.flat().filter(x=>x!=null);return Object.assign(p,{type:'quote',from:tx(s,Math.min(...v)),variants:undefined,note:'Les prix « dès » dépendent de la taille et du dessin. Devis gratuit.'})}
  if(s.y==='lot'){p.type='lot';delete p.unitLabel;p.lots=s.q.map(q=>[q,int(q)]);p.variants=V_.map(v=>({name:v.name,prices:s.q.map((_,i)=>v.g(i))}))}
  else if(s.y==='taille'){if(n>1){p.axes=['Option','Taille'];p.variants=V_.map(v=>({name:v.name,sizes:s.q.map((q,i)=>[size(q),v.g(i)]).filter(z=>z[1]!=null)}))}else p.variants=s.q.map((q,i)=>({name:size(q),price:V_[0].g(i)})).filter(v=>v.price!=null)}
  else if(s.q.length>1){const rows=s.q.map(q=>q||1);while(rows.length>1&&s.p[rows.length-1].every(v=>v==null))rows.pop();p.type='tier';p.tiers=rows.map((r,i)=>[r,label(rows,i,p.unitLabel)]);if(rows[0]>1)p.min=rows[0];p.variants=V_.map(v=>({name:v.name,prices:rows.map((_,i)=>v.g(i))}))}
  else p.variants=V_.map(v=>({name:v.name,price:v.g(0)}));
  const min=c2((s.min||s.mino||0)*(s.t?1:V));if(min)p.min_total=min;
  return p;
}
// prix écrits dans les textes : [produits, texte d'origine, référence, colonne]
const N=[
[['cartes-de-visite','cartes-12j','carte-metal'],'20,40 €','CR-01',0],[['flyers'],'30,00 €','CR-02',0],[['flyers'],'39,60 €','CR-02',1],[['packaging'],'72,00 €','CR-04',0],[['packaging'],'30,00 €','CR-05',0],[['packaging'],'12,00 €','CR-06',0],
[['bache'],'30,00 €','CR-08',0],[['roll-up'],'39,60 €','CR-08',1],['textile','20,40 €','CR-09',0],['objets-uv','9,60 €','CR-10',0],['gravure','9,60 €','CR-10',0],['enseignes','30,00 €','CR-11',0],[['carte-test-metal'],'8,40 €','CM-01',0]];
function texts(P){
  const by=id=>P.find(p=>p.id===id),rep=(p,f,a,b)=>{if(p&&p[f]&&a!==b)p[f]=p[f].replace(a,b)};
  for(const[w,a,r,k]of N){const v=one(r,k);if(v==null)continue;for(const p of P)if(Array.isArray(w)?w.includes(p.id):p.cat===w)for(const f of['note','desc'])rep(p,f,a,eur(v))}
  const g=by('carte-100-impressions'),gp=one('CO-12');if(g&&gp!=null)rep(g,'desc','0,20 €',eur(c2(gp/100)));
  const i=S['CO-05'],a=by('impression');if(i&&a){const n=one('CO-05'),f=c2(n+(i.first||0));rep(a,'desc','10 centimes',Math.round((i.first||0)*100)+' centimes');const x=v=>v.toFixed(2).replace('.',',');rep(a,'note','0,40 + 0,30 + 0,30 = 1,00 €',`${x(f)} + ${x(n)} + ${x(n)} = ${eur(c2(f+2*n))}`)}
  const m=S['MN-02'],mv=one('MN-02',1);if(m&&mv!=null)rep(by('menus'),'note','10 menus A4 recto verso = 36,00 €',`${m.q[0]} menus A4 recto verso = ${eur(c2(m.q[0]*mv))}`);
  const b=S['BA-01'];if(b&&b.over&&b.over.length){const o=b.over[b.over.length-1];rep(by('bache'),'note','Dès 6 m² : 24,00 €',`Dès ${o[0]} m² : ${eur(tx(b,o[1]))}`)}
  const q=r=>S[r]?S[r].q[0]:null,fl=[q('FL-01'),q('FL-02'),q('FL-03')];if(fl.every(Boolean))rep(by('flyers'),'note','100 flyers A6, 50 flyers A5, 20 flyers A4',`${fl[0]} flyers A6, ${fl[1]} flyers A5, ${fl[2]} flyers A4`);
}
if(window.PW_PRODUCTS&&window.PW_CATS){
  const C=window.PW_CATS,P=window.PW_PRODUCTS,out=[],used=new Set(['CV-04','FL-09','FL-10','UV-19','LA-11','LA-31','PK-16','CR-01','CR-02','CR-04','CR-05','CR-06','CR-07','CR-08','CR-09','CR-10','CR-11']);
  Object.values(M).forEach(m=>m.forEach(x=>used.add(x[0])));
  (T.c||[]).forEach(c=>{const f=T.p.find(p=>p.c===c.id&&p.img);if(!C.some(x=>x.id===c.id)&&T.p.some(p=>p.c===c.id))C.push({id:c.id,name:c.n,desc:'',img:f?f.img:'img/s-uv.webp'})});
  for(const p of P){
    let q=p,ok=true;
    try{
      if(p.id==='carte-test-metal'){const v=one('CM-01');if(v!=null)p.variants[0].price=v}
      else if(M[p.id]){q=JSON.parse(JSON.stringify(p));{const keep=q.variants&&q.variants.filter(v=>v.m2);ok=update(q,M[p.id]);if(ok&&keep&&keep.length)q.variants.push(...keep.map(v=>({...v,prices:q.tiers.map(()=>null)})))}if(ok)extras(q)}
    }catch(e){q=p;console.warn('tarif',p.id,e)}
    if(ok)out.push(q);
  }
  T.p.forEach(s=>{if(!used.has(s.r))try{const p=create(s,C);if(p)out.push(p)}catch(e){console.warn('tarif',s.r,e)}});
  texts(out);
  window.PW_PRODUCTS=out;window.PW_CATS=C.filter(c=>out.some(p=>p.cat===c.id));
}
// boutique et accueil : prix pour 1 pièce, ou null si le produit n'existe plus dans le logiciel
window.PW_prix1=id=>HOME[id]?one(HOME[id]):undefined;
const home=()=>document.querySelectorAll('a.hs-c[data-id]').forEach(a=>{const v=window.PW_prix1(a.dataset.id);if(v===undefined)return;if(v===null){a.style.display='none';return}const s=a.querySelector('span');if(s)s.textContent=(/^dès/.test(s.textContent)?'dès ':'')+eur(v)});
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',home):home();
})();
