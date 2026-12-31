// FICHIER GÉNÉRÉ par build.py – ne pas modifier à la main.
const eur=v=>v.toFixed(2).replace('.',',')+'\u00a0€';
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

// PrintWaveo – poids estimés (en grammes, emballage compris) pour calculer la livraison.
// Mêmes poids que dans Shopify. Utilisé par le site (panier) et par le serveur de paiement.
(function(g){
const T={ // poids d'une pièce (produit seul)
'cartes-de-visite':1.6,'cartes-12j':1.6,'carte-metal':16,'carte-nfc':10,'depliant-3-volets':11,'invitations':2.2,
't-shirt':200,'t-shirt-epais':280,'polo':250,'sweat':500,'hoodie':650,'tote-bag':120,'casquette':100,'gilet-securite':150,'tablier':200,
'stylo-uv':12,'coque-telephone':30,'porte-cles-bois':12,'porte-cles-cuir':15,'dessous-verre':30,'stylo-bambou':15,'magnet-bois':15,'marque-place':10,
'planche-uvdtf':10,'plaque-avis-google':120,'roll-up':3000,'vinyle-m2':250};
const E={ // poids fixe d'une commande (emballage compris)
'pack-commerce':1050,'pack-ouverture':5650,'pack-restaurant':7650,'pack-equipe':5650,'pack-mariage':2650,'pack-naissance':850,'carte-100-impressions':170,'carte-test-metal':166,
'pack-decouverte':750,'pack-goodies-50':2150,'pack-salon-100':4150,'pack-bureau':6150,'pack-bar':2350,'pack-cabinet':1750,'pack-connecte':450,'pack-photo':1050,'pack-rentree':650,
'pack-chambre':950,'pack-table-mariage':2650,'pack-apero':1650,'horaires-vitrine':250,'sticker-uvdtf':155,'etiquettes-produit':250,'film-protection':300,
'visuel-rollup':650,'kakemono':1150,'stop-trottoir':6150,'body-bebe':230,'coussin-photo':550,'tampon-auto':230,'tampon-bois':210,'plaque-boite-lettres':170,
'plaque-porte':210,'entretoises':190,'plaque-nfc-logo':300};
const S={ // objets personnalisés : poids d'une pièce, emballage compris (comme dans Shopify)
'mug-photo':450,'mug-magique':450,'gourde-inox':350,'puzzle-photo':250,'carte-lumineuse':300,'bloc-plexi':400,'carte-uv-photo':200,'photo-bois':500,
'porte-cles-plexi':30,'magnet':30,'marque-page':20,'briquet-decapsuleur':60,'etiquettes-sac':40,'attrape-soleil':100,'trophee-plexi':600,'balles-golf':150,
'lampe-led-prenom':400,'prenom-bois':150,'puzzle-prenom':400,'planche-decouper':800,'verre-whisky':350,'carafe-whisky':1400,'trophee-cristal':1200,'ardoise':600,'gourde-laquee':350,'carnet-cuir':250,
'portefeuille':150,'boite-bijoux':500,'caisse-vin':700,'miroir':500,'horloge':800,'plan-ville':700,'decor-gateau':50,'livre-or':900};
const ZERO=new Set(['creation-menu','pose-vitrine','votre-vetement','votre-objet-uv','gravure-votre-objet','decoupe-facon']);
const A4=0.06237,F={A0:1,A1:.4997,A2:.2495,A3:.1247,A4:A4,A5:A4/2,A6:A4/4};
const fmt=s=>{const m=/A[0-6]/.exec(s||'');return m?F[m[0]]:null};
const cm2=s=>{const m=/(\d+)\s*x\s*(\d+)/.exec(s||'');return m?m[1]*m[2]/1e4:null};
const pack=w=>w<=0?0:w+(w<500?100:w<3000?200:400);
// p : produit du catalogue, s : {v,size,qty}, lotQty : quantité réelle du lot
g.PW_poids=function(p,s,lotQty){
  const id=p.id,vs=p.variants||[],v=vs[s.v]||{},o=v.name||'',z=p.axes&&v.sizes?v.sizes[s.size][0]:'',q=lotQty||s.qty||1;
  if(ZERO.has(id)||p.cat==='administratif')return 0;
  if(S[id])return Math.round(S[id]*q);
  if(E[id])return E[id]*Math.max(1,q);
  let w;
  switch(id){
    case 'roll-up':w=q*({85:3000,100:3600,120:4500,150:6000,200:8000}[parseInt(o,10)]||3000);break;
    case 'flyers':w=q*fmt(o)*135;break;
    case 'affiches':w=q*(v.m2?(s.w||0)*(s.h||0)/1e4:fmt(o))*(s.x&&s.x.lam?340:170)+150;break;
    case 'menus':w=q*fmt(o.split(/[ ,]/)[0])*350*1.1;break;
    case 'brochures':w=q*(parseInt(o,10)/4)*A4*135;break;
    case 'packaging':w=/^100 sacs/.test(o)?4000:/^50 sacs|^25 bo/.test(o)?2500:/^100 étiquettes/.test(o)?300:600;break;
    case 'stickers':w=q*Math.pow(parseInt(o,10)/100,2)*250;break;
    case 'grand-sticker':w=cm2(o)*250;break;
    case 'bache':case 'fond-photo':w=cm2(o)*500;break;
    case 'panneau-bienvenue':w=fmt(o)*1500;break;
    case 'panneau':w=cm2(z)*(/Akilux/.test(o)?650:/PVC/.test(o)?1500:3800);break;
    case 'plaque-laser':w=cm2(z)*(/Plexi/.test(o)?3600:2000);break;
    case 'plaque-pro':w=cm2(o)*3600;break;
    default:
      if(T[id]!=null){w=q*T[id];break}
      if(p.cat==='impressions')return Math.round(100+q*5);       // environ 5 g par page
      return 6000;                                              // inconnu : traité comme un gros colis
  }
  return Math.round(pack(w));
};
// Livraison (TTC). Colissimo selon le poids, offert dès 50 €. Coursier : Paris selon le poids, à partir de 6,99 €, offert dès 150 € ; Île-de-France 50 €.
g.PW_LIVRAISON={free:50,colissimo:[[500,7.9],[1000,9.9],[2000,11.9],[5000,17.9]],
  zones:[{id:'paris',nom:'Paris',prix:[[500,6.99],[2000,9.99],[5000,14.99],[1e9,19.99]],free:150},{id:'idf',nom:'Île-de-France, hors Paris',prix:50}]};
g.PW_colissimo=w=>{const r=g.PW_LIVRAISON.colissimo.find(x=>w<=x[0]);return r?r[1]:null};
// cartes de visite en 12 jours : livraison comprise. Express 24 h (Chronopost) : livraison normale + 9,99 €
const EXPRESS=9.99;
g.PW_comprise=id=>id==='cartes-12j';
// frais pour tout le panier. L : [{id,g,n,total}] (total en euros). null = trop lourd pour la poste
g.PW_port=(mode,L)=>{
  const V=g.PW_LIVRAISON,sub=L.reduce((s,l)=>s+l.total,0),rest=L.filter(l=>!g.PW_comprise(l.id)),w=rest.reduce((s,l)=>s+l.g*l.n,0);
  if(mode==='l'){if(!rest.length)return 0;if(w>5000)return null;return sub>=V.free?0:g.PW_colissimo(w)}
  if(mode==='x'){if(!rest.length||w>5000||w>2000&&sub<V.free&&!g.PW_colissimo(w))return null;return Math.round(((sub>=V.free?0:g.PW_colissimo(w))+EXPRESS)*100)/100}
  const z=V.zones.find(z=>z.id===mode);return z?(z.free&&sub>=z.free?0:z.prix.find?z.prix.find(x=>w<=x[0])[1]:z.prix):0};
})(typeof window!=='undefined'?window:globalThis);

// PrintWaveo – délais. Commande avant 15 h : elle compte pour aujourd'hui. Après 15 h : pour le jour suivant. Fermé le dimanche.
(function(g){
const COUPE=15,FERIES=['01-01','05-01','12-25'];
const paris=d=>{const o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(p=>o[p.type]=+p.value);return{j:new Date(Date.UTC(o.year,o.month-1,o.day,12)),h:o.hour+o.minute/60}};
const plus=(d,n)=>new Date(d.getTime()+n*864e5);
const ferme=d=>d.getUTCDay()===0||FERIES.includes(d.toISOString().slice(5,10));
const ouvert=d=>{while(ferme(d))d=plus(d,1);return d};
// jour où la commande commence à compter
const depart=now=>{const p=paris(now||new Date());return ouvert(p.h>=COUPE?plus(p.j,1):p.j)};
g.PW_heure=now=>paris(now||new Date());
g.PW_date=(k,now)=>{const d=depart(now);return k==='24'?ouvert(plus(d,1)):ouvert(plus(d,+k))};
g.PW_jour=(d,lang,court)=>new Intl.DateTimeFormat(lang==='en'?'en-GB':'fr-FR',{timeZone:'UTC',weekday:court?'short':'long',day:'numeric',month:court?'short':'long'}).format(d);
// quantités au-delà desquelles 24 h ne suffisent plus
const MAX={stickers:250,invitations:200,'depliant-3-volets':250,menus:100,'carte-metal':50,'carte-nfc':50,affiches:20,'affiche-a3':50,'etiquettes-produit':5,packaging:2,
 'roll-up':5,kakemono:5,'visuel-rollup':5};
const CAT={textile:10,'objets-uv':50,gravure:50,laser:50,baches:5,plaques:10,stickers:10,packs:3,'packs-uv-laser':3,impressions:2000,'cartes-visite':1000};
// 24 : prêt en 24 h ; 7 : 1 semaine ; 12 : cartes moins chères, livrées en 12 jours ; plus : plus de 24 h ; rdv : service sur rendez-vous
g.PW_delai=(p,s)=>{
  const q=s&&s.qty||1,id=p.id,c=p.cat;
  if(id==='cartes-12j')return{k:'12'};
  // flyers : 24 h jusqu'à 500 (A4 : jusqu'à 200, ou 500 en 24 h avec supplément), 1 semaine au-delà
  if(id==='flyers'){const v=s&&s.v||0;return{k:v>9?'24':q>=1000||(v>3&&q>=500)?'7':'24'}}
  if(c==='administratif'||id==='pose-vitrine'||id==='creation-menu')return{k:'rdv'};
  if(c==='enseignes')return{k:'plus',why:'enseigne'};
  if(id==='affiches'&&s&&s.x&&s.x.lam)return{k:'7'};   // plastification faite à l'extérieur
  if(id==='packaging'&&s&&s.v>0&&s.v<4)return{k:'7'};   // sacs et boîtes : à commander chez le fournisseur
  if(id==='brochures')return{k:'plus',why:'livre'};
  if(id==='pack-salon-100'||id==='pack-goodies-50')return{k:'plus',why:'quantite'};
  const m=MAX[id]||CAT[c];if(m&&q>m)return{k:'plus',why:c==='textile'?'textile':id==='roll-up'?'rollup':'quantite'};
  return{k:'24'}};
})(typeof window!=='undefined'?window:globalThis);

function buildCatalogue(T,D){
  const window={PW_TARIF:T,PW_PRODUCTS:D.p,PW_CATS:D.c};const console={warn(){},log(){}};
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
})();

  return {P:window.PW_PRODUCTS,C:window.PW_CATS};
}
// PrintWaveo – serveur de paiement (Cloudflare Worker « paiement »)
// Le client envoie seulement ce qu'il a choisi (produit, option, taille, quantité).
// Le serveur recalcule le prix avec les tarifs du logiciel, puis crée la page de paiement Stripe :
// le client ne peut pas changer le montant.
// Secret à ajouter dans Cloudflare (jamais dans ce fichier) : STRIPE_SECRET_KEY (clé restreinte rk_live_…)
// Lien « PRIX » : le serveur des prix (service binding vers le worker « prix »).

const ORIGINS = ['https://www.printwaveo.fr', 'https://printwaveo.fr'];
const SITE = 'https://www.printwaveo.fr';
// Livraison : mêmes règles que le site (poids.js). Colissimo selon le poids, coursier Paris / Île-de-France, retrait gratuit.
// Délais : mêmes règles que le site (delais.js).
const BAT = 'https://fichiers.printwaveo.workers.dev/b/';
const NO_TEXT = ['impressions', 'administratif', 'enseignes'];

let cache = null, cacheAt = 0;
async function catalogue(env) {
  if (cache && Date.now() - cacheAt < 60000) return cache;
  let T = null;
  try {
    const r = env.PRIX ? await env.PRIX.fetch('https://prix/tarif-logiciel.js') : null;
    if (r && r.ok) {
      const t = await r.text(), k = t.indexOf('window.PW_TARIF=');
      if (k >= 0) T = JSON.parse(t.slice(k + 16).trim().replace(/;\s*$/, ''));
    }
  } catch (e) {}
  let D = null;
  try { const r = await fetch(SITE + '/serveur-paiement/produits.json', { cf: { cacheTtl: 60 } }); if (r.ok) D = await r.json(); } catch (e) {}
  if (!T || T.v !== 1 || !Array.isArray(T.p) || !T.p.length || !D || !Array.isArray(D.p) || !D.p.length) throw new Error('Les prix ne peuvent pas être lus. Réessayez dans un instant.');
  cache = buildCatalogue(T, D); cacheAt = Date.now();
  return cache;
}

const cut = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n);

// Même calcul et même description que la page produit du site
export function lineFor(P, it) {
  const s = it && it.sel;
  if (!s || typeof s.id !== 'string') throw new Error('Un article de votre panier est ancien. Videz le panier et ajoutez-le à nouveau.');
  const p = P.find(x => x.id === s.id);
  if (!p || p.type === 'quote') throw new Error('Un produit de votre panier n\'est plus disponible en ligne.');
  const vs = p.variants || [];
  const v = Math.max(0, parseInt(s.v, 10) || 0), size = Math.max(0, parseInt(s.size, 10) || 0);
  const qty = Math.max(0, Math.min(100000, parseInt(s.qty, 10) || 0));
  if (v >= Math.max(1, vs.length) || (p.axes && (!vs[v] || size >= vs[v].sizes.length)) || !qty) throw new Error('Option invalide.');
  // options : seulement des numéros de choix qui existent ; dimensions et tailles contrôlées
  const x = {}; (p.opt || []).forEach(o => { const k = parseInt(s.x && s.x[o.id], 10) || 0; if (k > 0 && k < o.v.length) x[o.id] = k; });
  const dim = a => Math.max(0, Math.min(1000, Math.round((+a || 0) * 10) / 10));
  const S = { v, size, qty, x }; if (vs[v] && vs[v].m2) { S.w = dim(s.w); S.h = dim(s.h); }
  if (s.dos) S.dos = 1; if (s.inv) S.inv = 1; if (p.tailles && /^[\dSMLX, ]{1,80}$/.test(s.t || '')) S.t = s.t;
  const r = priceOf(p, S);
  if (r.err || r.quote || !(r.total > 0)) throw new Error(r.err || 'Prix indisponible.');
  const parts = [];
  if (vs[v] && vs[v].name && !vs[v].m2) parts.push(vs[v].name);
  if (p.axes) parts.push(vs[v].sizes[size][0]);
  parts.push(...optTxt(p, S));
  parts.push(p.type === 'lot' ? r.lotLabel : qty + ' ' + (p.unitLabel || 'pièce' + (qty > 1 ? 's' : '')));
  const n = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 1));
  const txt = NO_TEXT.includes(p.cat) ? {} : { prenom: cut(it.prenom, 40), msg: cut(it.msg, 300) };
  const g = globalThis.PW_poids(p, S, r.lot || qty);
  const d = globalThis.PW_delai(p, { ...S, qty: p.type === 'lot' ? qty : qty * n }).k;
  return { id: p.id, d, name: p.name, label: parts.join(', '), unit: Math.round(r.total * 100), n, g, ...txt, bat: /^[0-9a-f]{32}$/.test(it.bat || '') ? it.bat : '', lost: !!it.lost };
}

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}
const json = (data, status, origin) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json', ...cors(origin) } });

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors(origin) });
    if (req.method === 'GET') return json({ ok: true, cle: !!env.STRIPE_SECRET_KEY }, 200, origin);
    if (req.method !== 'POST') return json({ error: 'method' }, 405, origin);
    if (!ORIGINS.includes(origin)) return json({ error: 'origin' }, 403, origin);
    if (!env.STRIPE_SECRET_KEY) return json({ error: 'Le paiement en ligne n\'est pas encore activé.' }, 503, origin);

    let body;
    try { body = await req.json(); } catch { return json({ error: 'json' }, 400, origin); }
    const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    const mode = String(body.mode || 'r');
    const zone = (globalThis.PW_LIVRAISON.zones.find(z => z.id === mode)) || null;
    const delivery = mode === 'l' || mode === 'x' || !!zone;
    if (!items.length) return json({ error: 'Votre panier est vide.' }, 400, origin);

    let lines;
    try { const { P } = await catalogue(env); lines = items.map(it => lineFor(P, it)); }
    catch (e) { return json({ error: e.message }, 400, origin); }

    const p = new URLSearchParams();
    let subtotal = 0;
    lines.forEach((l, i) => {
      const extra = [l.prenom && 'Prénom : ' + l.prenom, l.msg && 'Message : ' + l.msg].filter(Boolean).join(' – ');
      p.append(`line_items[${i}][price_data][currency]`, 'eur');
      p.append(`line_items[${i}][price_data][unit_amount]`, String(l.unit));
      p.append(`line_items[${i}][price_data][product_data][name]`, cut(l.name + ' – ' + l.label, 250));
      if (extra) p.append(`line_items[${i}][price_data][product_data][description]`, cut(extra, 300));
      p.append(`line_items[${i}][quantity]`, String(l.n));
      const art = cut(l.n + ' x ' + l.name + ' (' + l.label + ')' + (extra ? ' – ' + extra : ''), 490), fic = l.bat ? BAT + l.bat : l.lost ? 'fichier non reçu : le demander au client' : '';
      for (const m of ['metadata', 'payment_intent_data[metadata]']) { p.append(`${m}[article_${i + 1}]`, art); if (fic && i < 14) p.append(`${m}[bat_${i + 1}]`, fic); }
      subtotal += l.unit * l.n;
    });
    if (subtotal < 499) return json({ error: 'Le minimum de commande en ligne est de 4,99 €. Ajoutez un article.' }, 400, origin);
    // mêmes règles que le panier du site (poids.js)
    const L = globalThis.PW_LIVRAISON, weight = lines.reduce((s, l) => s + l.g * l.n, 0);
    const port = globalThis.PW_port(mode, lines.map(l => ({ id: l.id, g: l.g, n: l.n, total: l.unit * l.n / 100 })));
    if (port == null) return json({ error: 'Votre colis pèse plus de 5 kg : choisissez le retrait à la boutique ou le coursier.' }, 400, origin);
    const ship = Math.round(port * 100), slow = lines.every(l => globalThis.PW_comprise(l.id));
    const shipName = mode === 'x' ? 'Livraison express 24 h, France' : mode === 'l' ? (slow ? 'Livraison comprise' : 'Livraison Colissimo France') : zone ? 'Coursier – ' + zone.nom : null;
    if (shipName) p.append('shipping_address_collection[allowed_countries][0]', 'FR');
    if (shipName && ship > 0) {
      const i = lines.length;
      p.append(`line_items[${i}][price_data][currency]`, 'eur');
      p.append(`line_items[${i}][price_data][unit_amount]`, String(ship));
      p.append(`line_items[${i}][price_data][product_data][name]`, shipName);
      p.append(`line_items[${i}][quantity]`, '1');
    }
    p.append('metadata[poids_estime]', Math.round(weight) + ' g');
    p.append('mode', 'payment');
    p.append('locale', 'fr');
    p.append('success_url', SITE + '/merci.html?commande={CHECKOUT_SESSION_ID}&panier=vide');
    p.append('cancel_url', SITE + '/#panier');
    p.append('phone_number_collection[enabled]', 'true');
    const fast = lines.every(l => l.d === '24'), jour = fast ? globalThis.PW_jour(globalThis.PW_date('24'), 'fr') : null;
    p.append('custom_text[submit][message]', cut((mode === 'l'
      ? (slow ? 'Livraison comprise dans le prix.' : 'Livraison Colissimo en France, 2 à 3 jours de poste après l’impression.')
      : mode === 'x' ? 'Livraison express : 24 h de poste après l’impression, jours ouvrés.'
      : zone ? 'Coursier (' + zone.nom + ') : nous vérifions votre adresse et vous appelons pour convenir de l’heure.'
      : 'Retrait gratuit à la boutique, 6 rue Pache, Paris 11e.')
      + (jour ? ' Commande prête ' + jour + ' si votre fichier est prêt.' : '')
      + (shipName && !ship && !slow ? ' Livraison offerte.' : '') + (lines.every(l => l.bat) ? ' Nous avons reçu votre fichier et votre BAT validé.' : ' Après le paiement, envoyez votre photo ou fichier sur WhatsApp au 07 53 41 39 45.') + ' En payant, vous acceptez nos CGV : www.printwaveo.fr/cgv.html', 1100));
    p.append('metadata[remise]', shipName || 'retrait en boutique');
    p.append('metadata[delai]', cut(lines.map(l => l.d === '24' ? '24 h' : l.d === '7' ? '1 semaine' : l.d === '5' || l.d === '12' ? l.d + ' jours' : l.d === 'rdv' ? 'rendez-vous' : 'plus de 24 h').join(' ; '), 490));
    p.append('payment_intent_data[description]', cut('Commande site : ' + lines.map(l => l.n + ' x ' + l.name).join(' ; '), 490));

    const r = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.STRIPE_SECRET_KEY, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: p,
    });
    const s = await r.json();
    if (!r.ok) return json({ error: 'stripe', detail: (s.error && s.error.message) || '' }, 502, origin);
    return json({ url: s.url }, 200, origin);
  },
};

