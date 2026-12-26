// FICHIER GÉNÉRÉ par build.py – ne pas modifier à la main.
const eur=v=>v.toFixed(2).replace('.',',')+'\u00a0€';
function tierIndex(tiers,qty){let k=-1;tiers.forEach((t,i)=>{if(qty>=t[0])k=i;});return k;}
function priceOf(p,s){ // s={v,size,qty}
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
    total=pr[k];unit=total/p.lots[k][0];info='Lot de '+p.lots[k][1].replace(/ cartes| ex\./,'')+(p.lots[k][0]!==s.qty?' (quantité arrondie au lot supérieur)':'');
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
  const mn=Math.max(p.min_total||0,(v&&v.min)||0);
  if(total<mn){info='Commande minimum : '+eur(mn)+'.';total=mn;}
  return {total:Math.round(total*100)/100,unit,info};
}

const FALLBACK_TARIF=null;
// PrintWaveo – poids estimés (en grammes, emballage compris) pour calculer la livraison.
// Mêmes poids que dans Shopify. Utilisé par le site (panier) et par le serveur de paiement.
(function(g){
const T={ // poids d'une pièce (produit seul)
'cartes-de-visite':1.6,'cartes-5j':1.6,'cartes-12j':1.6,'carte-metal':16,'carte-nfc':10,'depliant-3-volets':11,'invitations':2.2,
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
'mug-photo':450,'mug-magique':450,'gourde-inox':350,'puzzle-photo':250,'carte-lumineuse':300,'bloc-plexi':400,'carte-uv-photo':30,'photo-bois':500,
'porte-cles-plexi':30,'magnet':30,'marque-page':20,'briquet-decapsuleur':60,'etiquettes-sac':40,'attrape-soleil':100,'trophee-plexi':600,'balles-golf':150,
'lampe-led-prenom':400,'prenom-bois':150,'puzzle-prenom':400,'planche-decouper':800,'verre-whisky':350,'ardoise':600,'gourde-laquee':350,'carnet-cuir':250,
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
    case 'affiches':w=q*fmt(o)*170+150;break;
    case 'menus':w=q*fmt(o.split(/[ ,]/)[0])*350*1.1;break;
    case 'brochures':w=q*(parseInt(o,10)/4)*A4*135;break;
    case 'packaging':w=/^50 sacs|^25 bo/.test(o)?2500:/^100 étiquettes/.test(o)?300:600;break;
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
// cartes de visite en 5 ou 12 jours : livraison comprise
g.PW_comprise=id=>id==='cartes-5j'||id==='cartes-12j';
// frais pour tout le panier. L : [{id,g,n,total}] (total en euros). null = trop lourd pour la poste
g.PW_port=(mode,L)=>{
  const V=g.PW_LIVRAISON,sub=L.reduce((s,l)=>s+l.total,0),rest=L.filter(l=>!g.PW_comprise(l.id)),w=rest.reduce((s,l)=>s+l.g*l.n,0);
  if(mode==='l'){if(!rest.length)return 0;if(w>5000)return null;return sub>=V.free?0:g.PW_colissimo(w)}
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
const MAX={flyers:1000,stickers:250,invitations:200,'depliant-3-volets':250,menus:100,'carte-metal':50,'carte-nfc':50,affiches:20,'affiche-a3':50,'etiquettes-produit':5,packaging:2,
 'roll-up':5,kakemono:5,'visuel-rollup':5};
const CAT={textile:10,'objets-uv':50,gravure:50,laser:50,baches:5,plaques:10,stickers:10,packs:3,'packs-uv-laser':3,impressions:2000,'cartes-visite':1000};
// 24 : prêt en 24 h ; 5 ou 12 : cartes moins chères ; plus : plus de 24 h ; rdv : service sur rendez-vous
g.PW_delai=(p,s)=>{
  const q=s&&s.qty||1,id=p.id,c=p.cat;
  if(id==='cartes-5j')return{k:'5'};if(id==='cartes-12j')return{k:'12'};
  if(c==='administratif'||id==='pose-vitrine'||id==='creation-menu')return{k:'rdv'};
  if(c==='enseignes')return{k:'plus',why:'enseigne'};
  if(id==='brochures')return{k:'plus',why:'livre'};
  if(id==='flyers'&&s&&s.v>5)return{k:'plus',why:'pli'};
  if(id==='pack-salon-100'||id==='pack-goodies-50')return{k:'plus',why:'quantite'};
  const m=MAX[id]||CAT[c];if(m&&q>m)return{k:'plus',why:c==='textile'?'textile':id==='roll-up'?'rollup':'quantite'};
  return{k:'24'}};
})(typeof window!=='undefined'?window:globalThis);

function buildCatalogue(T){
  const window={PW_TARIF:T};const console={warn(){},log(){}};
// PrintWaveo – catalogue et prix (d'après le tarif « Prix de lancement », TTC)
// Types de prix :
//  tier  : prix à l'unité selon la quantité (paliers). Règle : on ne paie jamais plus que le palier suivant.
//  lot   : prix du lot pour des quantités fixes (cartes de visite, flyers, stickers…).
//  unit  : prix unique à la pièce (avec option, ex. taille), multiplié par la quantité.
//  page  : impressions (1re page + pages suivantes).
//  quote : sur devis (prix « dès »).
window.PW_CATS=[
 {id:'packs',name:"Offres d'ouverture",desc:'Des packs prêts pour lancer votre activité ou préparer votre événement.',img:'img/s-evenementiel.webp'},
 {id:'packs-uv-laser',name:'Packs cadeaux et goodies',desc:'Nos exemples de packs, à adapter avec vos couleurs et votre logo.',img:'img/p/c-packs-uv-laser.webp'},
 {id:'impressions',name:'Photocopies, impressions, scans',desc:'Sans rendez-vous, depuis votre papier, clé USB, e-mail ou téléphone.',img:'img/x-copie.webp'},
 {id:'cartes-visite',name:'Cartes de visite',desc:'Papier 350 g brillant ou mat, 85 x 55 mm.',img:'img/s-impression.webp'},
 {id:'cartes-metal-nfc',name:'Cartes en métal et NFC',desc:'Gravées au laser ou imprimées en couleur UV.',img:'img/p/c-cartes-metal-nfc.webp'},
 {id:'flyers-affiches',name:'Flyers et affiches',desc:'Flyers en couleur, papier 135 g brillant ou mat.',img:'img/p/c-flyers-affiches.webp'},
 {id:'menus',name:'Menus de restaurant',desc:'Papier 350 g, pelliculage brillant ou mat compris.',img:'img/p/c-menus.webp'},
 {id:'depliants',name:'Dépliants, brochures et packaging',desc:'Pour les commerces, mariages, associations et créateurs.',img:'img/s-packaging.webp'},
 {id:'stickers',name:'Stickers et vitrines',desc:'Vinyle résistant à l’eau, pour produits, voitures, murs et vitrines.',img:'img/stickers.webp'},
 {id:'baches',name:'Roll-ups, bâches et panneaux',desc:'Pour façades, salons, fêtes et mariages.',img:'img/p/c-baches.webp'},
 {id:'textile',name:'Textile personnalisé',desc:'Vêtement et impression compris, dès une pièce.',img:'img/tshirt.webp'},
 {id:'objets-uv',name:'Cadeaux et objets photo',desc:'Impression couleur, objet compris, dès une pièce.',img:'img/s-uv.webp'},
 {id:'gravure',name:'Gravure laser : cadeaux',desc:'Bois, cuir, verre, plexi, métal laqué, objet compris.',img:'img/s-laser.webp'},
 {id:'laser',name:'Goodies en bois et gravure',desc:'Goodies en bois, bouteilles, contreplaqué, MDF et plexi.',img:'img/p/c-laser.webp'},
 {id:'plaques',name:'Plaques et tampons',desc:'Pour votre cabinet, votre boutique ou votre boîte aux lettres.',img:'img/s-signaletique.webp'},
 {id:'enseignes',name:'Enseignes et néons',desc:'Pour votre vitrine, votre façade ou votre décoration.',img:'img/s-enseigne.webp'},
 {id:'administratif',name:'Aide administrative et traduction',desc:'Courriers, CV, démarches en ligne et tamoul – français.',img:'img/x-admin.webp'}
];
(function(){
const T5=[[1,'1 à 9'],[10,'10 à 49'],[50,'50 à 99'],[100,'100 à 499'],[500,'500 et plus']];
const G4=[[1,'1'],[2,'2 à 9'],[10,'10 à 49'],[50,'50 et plus']];
const TX=[[1,'1'],[2,'2 à 9'],[10,'10 à 24'],[25,'25 à 49'],[50,'50 à 99'],[100,'100 et plus']];
const NOFILE_UV='Pas de fichier ? Mise en page simple comprise. Création d’un dessin : 9,60 €.';
const NOFILE_LASER='Pas de fichier ? Mise en page simple (prénom, date) comprise. Création d’un dessin : 9,60 €.';
const P=[];
const add=o=>P.push(o);
const tierP=(cat,id,name,desc,tiers,prices,x={})=>add(Object.assign({cat,id,name,desc,type:'tier',tiers,variants:[{name:'',prices}]},x));
const fixed=(cat,id,name,desc,price,x={})=>add(Object.assign({cat,id,name,desc,type:'unit',variants:[{name:'',price}]},x));

// ---------- Offres d'ouverture (packs)
[['pack-commerce','Pack Commerce','100 cartes de visite recto verso, 100 flyers A5 recto verso, horaires de vitrine, plaque avis Google NFC.',112.80,94.80],
 ['pack-ouverture','Pack Ouverture de boutique','500 flyers A5 recto verso, roll-up, 100 cartes de visite recto verso.',180,159.60],
 ['pack-restaurant','Pack Restaurant','25 menus A4 pliés en A5, stop-trottoir A1, plaque NFC avec logo, 100 cartes de fidélité.',265.20,228],
 ['pack-equipe','Pack Équipe','10 T-shirts recto verso, roll-up.',222,199.20],
 ['pack-mariage','Pack Mariage','50 invitations, panneau de bienvenue A2, livre d’or en bois, décor de gâteau.',103.20,86.40],
 ['pack-naissance','Pack Naissance','Body bébé, lampe LED prénom, prénom en bois.',42,33.60]
].forEach(([id,n,d,sep,pr])=>fixed('packs',id,n,d,pr,{was:sep,img:'img/s-evenementiel.webp'}));
add({cat:'packs',id:'carte-100-impressions',name:'Carte de 100 impressions A4 noir et blanc',desc:'0,20 € la page même en petite quantité, valable 1 an.',type:'unit',variants:[{name:'',price:19.90}],img:'img/x-copie.webp'});
add({cat:'packs',id:'carte-test-metal',name:'Carte de test en métal',desc:'Commandez une carte à 8,40 €, elle est déduite dès 25 cartes.',type:'unit',variants:[{name:'',price:8.40}],img:'img/nfc.webp'});

// ---------- Packs UV et laser
[['pack-decouverte','Pack Découverte','10 cartes en métal, 10 porte-clés plexi, 10 stylos.',66,50.40],
 ['pack-goodies-50','Pack Goodies 50','50 stylos, 50 porte-clés plexi, 50 magnets.',216,168],
 ['pack-salon-100','Pack Salon 100','100 stylos, 100 porte-clés bois, 100 cartes en métal.',312,240],
 ['pack-bureau','Pack Bureau 10 personnes','10 gourdes, 10 mugs et 10 stylos avec logo.',252,204],
 ['pack-bar','Pack Bar et café','50 dessous de verre, 10 décapsuleurs, plaque NFC avec logo.',152.40,120],
 ['pack-cabinet','Pack Cabinet','50 cartes en métal, plaque 20 x 15 cm, plaque de porte, tampon 38 x 14 mm.',110.40,90],
 ['pack-connecte','Pack Connecté','10 cartes NFC en PVC, plaque avis Google NFC.',134.40,108],
 ['pack-photo','Pack Photo','Mug, porte-clés, magnet et bloc plexi avec votre photo.',34.20,26.40],
 ['pack-rentree','Pack Rentrée','Gourde, étiquettes de sac et porte-clés avec prénom.',30,24],
 ['pack-chambre','Pack Chambre d’enfant','Lampe LED, prénom en bois et puzzle prénom.',45.60,36],
 ['pack-table-mariage','Pack Table de mariage','50 marque-places, livre d’or, décor de gâteau, 2 verres gravés.',109.20,84],
 ['pack-apero','Pack Apéro','Planche à découper, 4 dessous de verre, 2 verres gravés.',48,38.40]
].forEach(([id,n,d,sep,pr])=>fixed('packs-uv-laser',id,n,d,pr,{was:sep,note:'Même visuel pour toutes les pièces d’un pack, sauf les prénoms. Autre quantité ou autre mélange : devis gratuit.'}));

// ---------- Photocopies, impressions, scans
add({cat:'impressions',id:'impression',name:'Impression depuis votre fichier',desc:'Clé USB, e-mail ou téléphone. La 1re page coûte 10 centimes de plus (ouverture et préparation du fichier, une seule fois par commande).',type:'page',unitLabel:'pages',
 variants:[{name:'A4 noir et blanc',first:0.40,next:0.30,tiers:[[1,0.30],[50,0.25],[100,0.20],[500,0.10]]},
           {name:'A4 couleur',first:0.80,next:0.70,tiers:[[1,0.70],[50,0.60],[100,0.50],[500,0.35]]},
           {name:'A3 noir et blanc',first:0.70,next:0.60},{name:'A3 couleur',first:1.50,next:1.40},
           {name:'A4 couleur, papier épais 120 g',first:1.30,next:1.20},{name:'A4 couleur, papier épais 200 à 350 g',first:2.10,next:2.00}],
 note:'Exemple : 3 pages A4 noir et blanc = 0,40 + 0,30 + 0,30 = 1,00 €. Tarif étudiant en boutique, sur présentation de la carte étudiante.'});
add({cat:'impressions',id:'photocopie',name:'Photocopies',desc:'Depuis votre document papier.',type:'tier',unitLabel:'pages',
 tiers:[[1,'1 à 49'],[50,'50 à 99'],[100,'100 à 499'],[500,'500 et plus']],
 variants:[{name:'A4 noir et blanc',prices:[0.20,0.15,0.10,0.08]},{name:'A4 couleur',prices:[0.60,0.50,0.40,0.30]},
           {name:'A3 noir et blanc',prices:[0.40,0.40,0.40,0.40]},{name:'A3 couleur',prices:[1.20,1.20,1.20,1.20]}],
 note:'Tarif étudiant en boutique, sur présentation de la carte étudiante.'});
fixed('impressions','numerisation','Numérisation','Envoi par e-mail ou sur clé USB, la page.',0.60,{unitLabel:'pages'});
fixed('impressions','reliure-plastique','Reliure plastique A4','Jusqu’à 50 feuilles.',3.50);
fixed('impressions','reliure-metal','Reliure métal A4 (Wire-O)','Jusqu’à 50 feuilles.',4.50);
add({cat:'impressions',id:'plastification',name:'Plastification',desc:'Brillante, bords soudés.',type:'unit',variants:[{name:'A4',price:2.50},{name:'A3',price:3.50}]});
fixed('impressions','pack-memoire','Pack mémoire ou rapport','100 pages A4 (80 noir, 20 couleur), reliure métal.',19.90);
fixed('impressions','coupe-massicot','Coupe au massicot','La pile, jusqu’à 5 cm.',2.00);
tierP('impressions','affiche-a3','Affiche A3','Papier 135 ou 170 g.',[[1,'1 à 9'],[10,'10 et plus']],[4.90,2.90]);
fixed('impressions','planche-stickers-a4','Planche A4 de stickers','Vinyle, prédécoupé, votre visuel.',9.90);

// ---------- Cartes de visite
[['cartes-de-visite','Cartes de visite','Papier 350 g brillant ou mat, 85 x 55 mm. Cartes de fidélité et de remerciement : même prix.',[100,200,300,500,1000]],
 ['cartes-5j','Cartes de visite, livrées en 5 jours','Papier 350 g brillant ou mat, 85 x 55 mm. Livraison comprise.',[100,200,300,500,1000,2500,5000]],
 ['cartes-12j','Cartes de visite, livrées en 12 jours','Papier 350 g brillant ou mat, 85 x 55 mm. Livraison comprise.',[100,200,300,500,1000,2500,5000]]
].forEach(([id,name,desc,q])=>add({cat:'cartes-visite',id,name,desc,type:'lot',img:'img/p/cartes-de-visite.webp',avec:id==='cartes-de-visite'?undefined:'cartes-de-visite',
 lots:q.map(n=>[n,(n>999?Math.floor(n/1000)+' '+String(n%1000).padStart(3,'0'):n)+' cartes']),
 variants:['Recto','Recto verso','Recto pelliculé','Recto verso pelliculé'].map(name=>({name,prices:q.map(()=>null)})),
 note:'Pelliculage brillant ou mat. Papiers spéciaux, dorure et relief : sur devis. Pas de fichier ? Création de votre carte : 20,40 € (2 corrections comprises).'}));

// ---------- Cartes en métal et NFC
add({cat:'cartes-metal-nfc',id:'carte-metal',name:'Carte de visite en métal',desc:'Carte vierge comprise. Gravée au laser ou imprimée en couleur UV.',type:'tier',img:'img/nfc.webp',
 tiers:[[1,'1'],[2,'2 à 5'],[6,'6 à 10'],[11,'11 à 24'],[25,'25 à 49'],[50,'50 à 99'],[100,'100 à 199'],[200,'200 à 499'],[500,'500 et plus']],
 variants:[{name:'Gravure laser 1 face',prices:[8.40,4.80,2.40,1.80,1.44,1.20,0.96,0.84,0.60]},
           {name:'Gravure laser 2 faces',prices:[9.60,6.00,3.00,2.28,1.80,1.56,1.20,1.08,0.78]},
           {name:'Couleur UV 1 face',prices:[9.60,4.80,2.40,1.80,1.44,1.20,0.96,0.84,0.60]},
           {name:'Couleur UV 2 faces',prices:[13.20,6.60,3.36,2.52,2.04,1.68,1.32,1.20,0.84]}],
 note:'Grandes quantités : 1 à 2 semaines. Pas de fichier ? Création : 20,40 €, offerte dès 100 cartes une face ou 50 cartes deux faces.'});
add({cat:'cartes-metal-nfc',id:'carte-nfc',name:'Carte de visite NFC',desc:'Lien programmé et testé, compris dans le prix (contact, avis Google, Instagram ou menu).',type:'tier',img:'img/nfc.webp',
 tiers:[[1,'1 à 9'],[10,'10 à 49'],[50,'50 et plus']],
 variants:[{name:'PVC, couleur UV – blanche ou noire, logo et QR code',prices:[18,12,8.40]},
           {name:'Bambou, gravure laser – bois naturel, logo et texte',prices:[22.80,16.80,12]},
           {name:'Métal, couleur UV – noire, argent ou or',prices:[34.80,28.80,22.80]}]});

// ---------- Flyers et affiches
add({cat:'flyers-affiches',id:'flyers',name:'Flyers',desc:'Flyers en couleur, papier 135 g brillant ou mat.',type:'lot',img:'img/s-impression.webp',
 lots:[[20,'20 ex.'],[50,'50 ex.'],[100,'100 ex.'],[150,'150 ex.'],[200,'200 ex.'],[500,'500 ex.'],[1000,'1 000 ex.'],[2000,'2 000 ex.'],[5000,'5 000 ex.'],[10000,'10 000 ex.']],
 variants:[{name:'A6 recto',prices:[null,null,14.40,18,20.40,30,50.40,69.60,102]},
           {name:'A6 recto verso',prices:[null,null,19.20,24,26.40,39.60,60,84,120]},
           {name:'A5 recto',prices:[null,12,19.20,24,30,44.40,69.60,98.40,150]},
           {name:'A5 recto verso',prices:[null,16.80,26.40,33.60,39.60,60,84,120,168]},
           {name:'A4 recto',prices:[14.40,24,36,45.60,54,84,120,162,240]},
           {name:'A4 recto verso',prices:[19.20,32.40,45.60,57.60,69.60,104.40,138,180,258]},
           ...['A4 recto, 1 pli','A4 recto verso, 1 pli','A4 recto, 2 plis','A4 recto verso, 2 plis'].map(name=>({name,prices:Array(10).fill(null)}))],
 note:'Minimum : 100 flyers A6, 50 flyers A5, 20 flyers A4. Pliage : flyers A4 seulement, à partir de 1 000. Papier plus épais ou pelliculé : sur devis. Pas de fichier ? Création : 30,00 € une face, 39,60 € deux faces (2 corrections comprises).'});
add({cat:'flyers-affiches',id:'affiches',name:'Affiches grand format',desc:'Impression couleur.',type:'tier',tiers:[[1,'1 à 9'],[10,'10 et plus']],
 variants:[{name:'A2 (42 x 59,4 cm)',prices:[18,14.40]},{name:'A1 (59,4 x 84,1 cm)',prices:[24,19.20]},{name:'A0 (84,1 x 118,9 cm)',prices:[42,33.60]}],
 note:'Affiche A3 : voir Photocopies et impressions.'});

// ---------- Menus
add({cat:'menus',id:'menus',name:'Menus de restaurant',desc:'Papier 350 g, pelliculage brillant ou mat compris. Prix pour 1 menu.',type:'tier',min:10,unitLabel:'menus',
 tiers:[[10,'10 à 24'],[25,'25 à 49'],[50,'50 à 99'],[100,'100 et plus']],
 variants:[{name:'A5 recto (14,8 x 21 cm)',prices:[1.80,1.44,1.20,0.84]},{name:'A5 recto verso',prices:[2.40,1.80,1.44,1.08]},
           {name:'A4 recto (21 x 29,7 cm)',prices:[3.00,2.40,1.80,1.32]},{name:'A4 recto verso',prices:[3.60,2.88,2.16,1.56]},
           {name:'A4 plié en A5, 4 pages',prices:[4.20,3.36,2.64,1.80]},{name:'A3 plié en A4, 4 pages',prices:[5.40,4.80,3.84,3.00]}],
 note:'Exemple : 10 menus A4 recto verso = 36,00 €. Vous fournissez un fichier PDF prêt à imprimer.'});
add({cat:'menus',id:'creation-menu',name:'Création du menu (maquette)',desc:'2 corrections comprises, fichier prêt à imprimer. Se paie une seule fois.',type:'unit',
 variants:[{name:'1 page',price:48},{name:'2 pages',price:72},{name:'4 pages',price:102}]});

// ---------- Dépliants, brochures, packaging
tierP('depliants','depliant-3-volets','Dépliant 3 volets','A4 ouvert, 170 g, recto verso, plié. Prix pour 1 dépliant.',[[25,'25 à 49'],[50,'50 à 99'],[100,'100 à 249'],[250,'250 à 499'],[500,'500 et plus']],[1.44,1.08,0.72,0.48,0.36],{min:25});
add({cat:'depliants',id:'invitations',name:'Invitations et faire-part',desc:'Format A6, 350 g, recto verso.',type:'lot',lots:[[25,'25'],[50,'50'],[100,'100'],[200,'200'],[500,'500']],variants:[{name:'',prices:[20.40,30,44.40,69.60,120]}]});
add({cat:'depliants',id:'brochures',name:'Brochures A5 agrafées',desc:'Petit livret agrafé, comme un catalogue. Couleur, papier 135 g. Prix pour 1 brochure.',type:'tier',min:10,unitLabel:'brochures',
 tiers:[[10,'10 à 24'],[25,'25 à 49'],[50,'50 à 99'],[100,'100 et plus']],
 variants:[{name:'8 pages',prices:[4.80,3.36,2.40,1.92]},{name:'16 pages',prices:[7.20,4.80,3.60,3.00]},{name:'24 pages',prices:[9.00,6.00,4.80,3.96]},{name:'32 pages',prices:[10.80,7.80,6.00,4.80]}]});
add({cat:'depliants',id:'packaging',name:'Packaging avec logo',desc:'Le lot.',type:'unit',unitLabel:'lots',
 variants:[{name:'100 étiquettes volantes (papier 350 g, perforées)',price:36},{name:'50 sacs papier avec logo (format moyen)',price:60},
           {name:'25 boîtes kraft avec logo couleur',price:66},{name:'100 fourreaux ou bandeaux (savons, bougies, coffrets)',price:44.40}],
 note:'Maquette en plus : dépliant 72,00 €, invitation ou étiquette 30,00 €, brochure 12,00 € la page.'});

// ---------- Stickers et vitrines
add({cat:'stickers',id:'stickers',name:'Stickers ronds, carrés ou à la forme',desc:'Vinyle résistant à l’eau.',type:'lot',img:'img/stickers.webp',
 lots:[[10,'10'],[25,'25'],[50,'50'],[100,'100'],[250,'250'],[500,'500']],
 variants:[{name:'5 cm',prices:[6,12,16.80,24,43.20,66]},{name:'7 cm',prices:[7.20,14.40,20.40,31.20,57.60,96]},
           {name:'10 cm',prices:[9.60,19.20,28.80,43.20,86.40,144]},{name:'15 cm',prices:[13.20,28.80,43.20,72,144,252]}]});
add({cat:'stickers',id:'grand-sticker',name:'Grand sticker vinyle imprimé',desc:'Brillant ou mat, l’unité.',type:'unit',
 variants:[{name:'40 x 50 cm',price:14.40},{name:'50 x 70 cm',price:20.40},{name:'70 x 80 cm',price:27.60},{name:'100 x 100 cm',price:39.60},{name:'100 x 200 cm',price:69.60}]});
add({cat:'stickers',id:'vinyle-m2',name:'Sticker, vitrophanie et lettrage au m²',desc:'Prix au m².',type:'tier',unitLabel:'m²',img:'img/s-vitrophanie.webp',
 tiers:[[1,'1 m²'],[2,'2 à 4 m²'],[5,'5 à 9 m²'],[10,'10 m² et plus']],
 variants:[{name:'Sticker vinyle imprimé (brillant ou mat, coupe droite)',prices:[39.60,34.80,27.60,21.60]},
           {name:'Vitrophanie imprimée (transparent, dépoli ou microperforé)',prices:[60,50.40,44.40,39.60]},
           {name:'Lettrage découpé une couleur',prices:[60,55.20,50.40,44.40],min:30}]});
fixed('stickers','horaires-vitrine','Horaires de vitrine','Lettrage découpé, prêt à poser.',30,{img:'img/s-vitrophanie.webp'});
fixed('stickers','sticker-uvdtf','Sticker UV-DTF en relief','Pour verre, métal, plastique, jusqu’à 8 cm.',3.60,{img:'img/s-uvdtf.webp'});
tierP('stickers','planche-uvdtf','Planche A4 UV-DTF','Plusieurs logos à coller.',[[1,'1 à 9'],[10,'10 et plus']],[10.80,7.20],{img:'img/s-uvdtf.webp'});
fixed('stickers','etiquettes-produit','100 étiquettes produit','Bocaux, bouteilles, boîtes, jusqu’à 6 x 8 cm.',24,{unitLabel:'lots'});
fixed('stickers','film-protection','Film de protection','Pour vinyle imprimé, le m².',9.60,{unitLabel:'m²'});
fixed('stickers','pose-vitrine','Pose sur vitrine','Paris 11e, jusqu’à 5 m².',90,{img:'img/s-vitrophanie.webp'});

// ---------- Bâches, panneaux, événements
add({cat:'baches',id:'bache',name:'Bâche publicitaire avec œillets',desc:'Intérieur, extérieur, l’unité.',type:'unit',
 variants:[{name:'100 x 100 cm',price:36},{name:'100 x 200 cm',price:60},{name:'100 x 300 cm',price:84},{name:'100 x 400 cm',price:108},{name:'100 x 500 cm',price:132}],
 note:'Autre taille : calculée au m². Dès 6 m² : 24,00 € le m² (devis). Pas de fichier ? Création : 30,00 €.'});
add({cat:'baches',id:'panneau',name:'Panneau imprimé',desc:'L’unité.',type:'unit',axes:['Matière','Taille'],
 variants:[{name:'Akilux 3,5 mm (léger, usage court)',sizes:[['40 x 60 cm',20.40],['60 x 80 cm',30],['80 x 120 cm',48]]},
           {name:'PVC 3 mm (rigide, intérieur et extérieur)',sizes:[['40 x 60 cm',24],['60 x 80 cm',39.60],['80 x 120 cm',69.60]]},
           {name:'Dibond 3 mm (aluminium, longue durée)',sizes:[['40 x 60 cm',36],['60 x 80 cm',66],['80 x 120 cm',102]]}]});
add({cat:'baches',id:'roll-up',name:'Roll-up',desc:'Impression, structure et housse. Hauteur 200 cm.',type:'tier',tiers:[[1,'1 à 2'],[3,'3 et plus']],variants:['85 x 200 cm','100 x 200 cm','120 x 200 cm','150 x 200 cm','200 x 200 cm'].map(name=>({name,prices:[null,null]})),note:'Pas de fichier ? Création du roll-up : 39,60 €.'});
fixed('baches','visuel-rollup','Visuel de rechange pour roll-up','Impression seule, 85 x 200 cm.',39.60);
fixed('baches','kakemono','Kakémono 60 x 160 cm','Avec barres de suspension.',60);
fixed('baches','stop-trottoir','Stop-trottoir A1','Chevalet et 2 affiches.',118.80);
add({cat:'baches',id:'fond-photo',name:'Fond photo / photocall',desc:'Bâche pour fête ou photocall, sans structure.',type:'unit',variants:[{name:'130 x 200 cm',price:78},{name:'200 x 200 cm (en 2 lés)',price:120}]});
add({cat:'baches',id:'panneau-bienvenue',name:'Panneau de bienvenue',desc:'Mariage, baptême, support rigide.',type:'unit',variants:[{name:'A2',price:34.80},{name:'A1',price:50.40}]});

// ---------- Textile
const tex=(id,n,d,one,two,img)=>add({cat:'textile',id,name:n,desc:d,type:'tier',tiers:TX,img:img||'img/tshirt.webp',
  variants:[one&&{name:'Une face',prices:one},two&&{name:'Deux faces',prices:two}].filter(Boolean),
  note:'Même visuel, tailles et couleurs mélangées. Pas de fichier ? Création de votre visuel : 20,40 €, offerte dès 25 pièces.'});
tex('t-shirt','T-shirt','Coton, blanc ou couleur.',[14.40,13.20,10.80,9.60,8.40,7.80],[20.40,18,14.40,13.20,12,10.80],'img/r-t-blanc.webp');
tex('t-shirt-epais','T-shirt épais','Coton lourd ou oversize.',[20.40,18,16.80,15.60,14.40,13.20],[25.20,22.80,20.40,19.20,18,16.80],'img/r-t-noir.webp');
tex('polo','Polo','Logo cœur, ou cœur et dos.',[20.40,19.20,16.80,15.60,14.40,13.20],[25.20,24,21.60,20.40,19.20,18],'img/r-polo.webp');
tex('sweat','Sweat col rond','',[25.20,24,21.60,20.40,19.20,18],[30,28.80,26.40,25.20,22.80,21.60],'img/r-sweat.webp');
tex('hoodie','Sweat à capuche','',[30,28.80,26.40,25.20,24,22.80],[34.80,33.60,32.40,28.80,27.60,26.40],'img/r-hoodie.webp');
tex('tote-bag','Tote bag','Coton naturel.',[8.40,7.20,6.60,6,5.40,4.80],[10.80,9.60,9,8.40,7.80,7.20],'img/r-tote.webp');
tex('casquette','Casquette','Impression devant.',[13.20,12,10.80,9.60,8.40,7.20],null);
tex('gilet-securite','Gilet de sécurité','Dos, ou cœur et dos.',[9.60,8.40,7.80,7.20,6,5.40],[14.40,13.20,10.80,9.60,8.40,7.80]);
tierP('textile','tablier','Tablier','Tablier compris, une face.',[[1,'1 à 9'],[10,'10 et plus']],[14.40,12],{img:'img/r-tablier.webp'});
fixed('textile','body-bebe','Body bébé','Body compris, prénom et dessin.',14.40);
fixed('textile','coussin-photo','Coussin photo','Coussin compris, 40 x 40 cm.',20.40);
add({cat:'textile',id:'votre-vetement',name:'Impression sur votre vêtement',desc:'Vous apportez votre vêtement.',type:'unit',variants:[{name:'Petit logo, jusqu’à 10 cm',price:6},{name:'Format A4, une face',price:8.40}]});

// ---------- Objets UV
const uvSmall=(id,n,d,pr,img)=>tierP('objets-uv',id,n,d,T5,pr,{min_total:6,note:NOFILE_UV,img});
uvSmall('stylo-uv','Stylo personnalisé','Prénom ou logo.',[2.40,1.20,0.96,0.72,0.60],'img/p-stylos.webp');
uvSmall('porte-cles-plexi','Porte-clés plexi','Photo ou logo.',[4.80,3.00,2.16,1.68,1.32],'img/porte-cles.webp');
uvSmall('magnet','Magnet','Photo ou logo.',[3.00,1.80,1.20,0.96,0.72]);
uvSmall('marque-page','Marque-page','Prénom et dessin.',[3.00,1.80,1.20,0.96,0.72]);
uvSmall('briquet-decapsuleur','Briquet ou décapsuleur','Logo ou texte.',[6.00,4.20,3.36,2.76,2.40]);
const gift=(cat,id,n,d,pr,img,x={})=>tierP(cat,id,n,d,G4.slice(0,pr.length),pr,Object.assign({img,min_total:cat==='objets-uv'?6:0,note:cat==='objets-uv'?NOFILE_UV:NOFILE_LASER},x));
const sh='https://cdn.shopify.com/s/files/1/1114/9760/9561/files/';
gift('objets-uv','mug-photo','Mug photo','Photo et texte.',[12,10.80,9.60,8.40],sh+'Mug_Maman_je_t_aime_fleuri.png?width=600');
gift('objets-uv','mug-magique','Mug magique','L’image apparaît avec une boisson chaude.',[18,14.40,13.20,12],sh+'Mug_magique_pour_anniversaire_avec_photo.png?width=600');
gift('objets-uv','gourde-inox','Gourde inox 500 ml','Prénom et dessin en couleur.',[18,15.60,14.40,12],'shop-img/gourde-inox-1.jpg');
gift('objets-uv','coque-telephone','Coque de téléphone','Selon modèle. 50 et plus : sur devis.',[12,10.80,8.40]);
gift('objets-uv','etiquettes-sac','Étiquettes de sac d’école','Les 2, prénom et dessin.',[7.20,6,4.80,3.60]);
gift('objets-uv','bloc-plexi','Bloc photo plexi','Environ 10 x 15 cm. 50 et plus : sur devis.',[14.40,13.20,10.80],'shop-img/bloc-plexi-1.jpg');
gift('objets-uv','photo-bois','Photo sur bois','20 x 30 cm.',[16.80,14.40,12,9.60]);
gift('objets-uv','puzzle-photo','Puzzle photo','Environ 120 pièces.',[12,10.80,8.40,7.20],'shop-img/puzzle-photo-1.jpg');
gift('objets-uv','carte-lumineuse','Carte photo lumineuse','Votre photo, éclairage LED.',[12,10.80,8.40,7.20],'shop-img/carte-lumineuse-1.jpg');
gift('objets-uv','attrape-soleil','Attrape-soleil','Effet vitrail, prénom et dessin.',[12,10.80,8.40,7.20]);
gift('objets-uv','balles-golf','3 balles de golf','Logo ou message.',[12,10.80,9.60,8.40]);
gift('objets-uv','trophee-plexi','Trophée plexi','Texte et logo.',[24,21.60,18,14.40]);
gift('objets-uv','votre-objet-uv','Impression sur votre objet','Objet plat jusqu’au A5, impression seule.',[9.60,7.20,4.80,3.00]);
fixed('objets-uv','carte-uv-photo','Carte photo – impression UV','Carte rigide imprimée en UV avec votre photo.',5,{img:sh+'carte-uv-fond-blanc.jpg?width=600',min_total:0});

// ---------- Gravure laser : cadeaux
[['verre-whisky','Verre à whisky','Prénom, date et décor.',[9.60,8.40,6.60,5.40]],
 ['gourde-laquee','Gourde laquée 500 ml','Prénom ou logo.',[18,15.60,14.40,12]],
 ['planche-decouper','Planche à découper','Bois massif, prénom et décor.',[16.80,14.40,12,9.60]],
 ['ardoise','Ardoise photo ou apéro','Portrait ou texte.',[10.80,9.60,7.20,6]],
 ['prenom-bois','Prénom en bois','Découpé, pour chambre ou décoration.',[9.60,8.40,7.20,6]],
 ['lampe-led-prenom','Lampe LED prénom','Plexi gravé et socle lumineux.',[18,16.80,14.40,12]],
 ['carnet-cuir','Carnet en cuir','Prénom et décor.',[13.20,12,9.60,7.80]],
 ['portefeuille','Portefeuille ou porte-cartes','Cuir, initiales.',[21.60,19.20,16.80,14.40]],
 ['boite-bijoux','Boîte à bijoux','Bois, prénom et décor.',[20.40,18,14.40,12]],
 ['caisse-vin','Caisse à vin gravée','Une bouteille, sans le vin.',[15.60,14.40,12,10.20]],
 ['puzzle-prenom','Puzzle prénom enfant','Bois, lettres en couleur.',[18,16.80,13.20,10.80]],
 ['decor-gateau','Décor de gâteau','Prénoms et date.',[9.60,8.40,6,4.80]],
 ['miroir','Miroir gravé','Environ 20 cm.',[18,15.60,13.20,10.80]],
 ['horloge','Horloge en bois','Environ 30 cm, nom de famille.',[27.60,25.20,21.60,18]],
 ['plan-ville','Plan de ville en bois','Environ 30 cm, votre adresse.',[31.20,28.80,24,20.40]],
 ['livre-or','Livre d’or en bois','Mariage, prénoms et date. 50 et plus : sur devis.',[28.80,26.40,21.60]]
].forEach(([id,n,d,pr])=>gift('gravure',id,n,d,pr,'img/s-laser.webp'));

// ---------- Laser : quantités et matières
const lz=(id,n,d,pr,img)=>tierP('laser',id,n,d,T5,pr,{min_total:6,img});
lz('porte-cles-bois','Porte-clés bois','Prénom, logo ou QR code.',[4.80,2.40,1.80,1.44,1.08],'img/porte-cles.webp');
lz('porte-cles-cuir','Porte-clés cuir','Prénom ou initiales.',[7.20,4.80,3.60,3.00,2.40]);
lz('dessous-verre','Dessous de verre','Bois ou liège.',[3.60,2.40,1.80,1.44,1.20]);
lz('stylo-bambou','Stylo en bambou','Prénom ou logo.',[3.00,1.56,1.20,0.96,0.84],'img/p-stylos.webp');
lz('magnet-bois','Magnet en bois','Logo ou dessin.',[3.00,1.80,1.20,0.96,0.72]);
lz('marque-place','Marque-place prénom','Mariage, un prénom par pièce.',[3.00,1.44,1.08,0.84,0.60]);
add({cat:'laser',id:'gravure-votre-objet',name:'Gravure sur votre objet',desc:'Vous apportez votre objet.',type:'tier',tiers:G4,min_total:6,
 variants:[{name:'Gourde ou thermos (métal laqué ou peint)',prices:[9.60,7.20,4.80,3.00]},{name:'Bouteille en verre (vin, champagne, parfum)',prices:[10.80,8.40,6.00,4.20]},
           {name:'Verre, flûte ou carafe (texte et décor)',prices:[7.20,6.00,4.20,3.00]},{name:'Objet plat (bois, cuir, plexi, 10 minutes comprises)',prices:[9.60,7.20,4.80,3.00]}]});
add({cat:'laser',id:'plaque-laser',name:'Plaque gravée, matière comprise',desc:'Contreplaqué, MDF ou plexi 3 mm.',type:'unit',axes:['Matière','Taille'],min_total:6,
 variants:[{name:'Contreplaqué 3 mm, gravé',sizes:[['10 x 10 cm',3.60],['15 x 20 cm',7.20],['20 x 30 cm',10.80],['30 x 40 cm',18],['40 x 60 cm',30]]},
           {name:'Contreplaqué 3 mm, gravé et découpé à la forme',sizes:[['10 x 10 cm',4.80],['15 x 20 cm',8.40],['20 x 30 cm',13.20],['30 x 40 cm',21.60],['40 x 60 cm',34.80]]},
           {name:'MDF 3 mm, gravé',sizes:[['10 x 10 cm',3.00],['15 x 20 cm',6.00],['20 x 30 cm',9.60],['30 x 40 cm',15.60],['40 x 60 cm',26.40]]},
           {name:'Plexi 3 mm, gravé (transparent ou couleur)',sizes:[['10 x 10 cm',6.00],['15 x 20 cm',12.00],['20 x 30 cm',19.20],['30 x 40 cm',31.20],['40 x 60 cm',54.00]]}]});
fixed('laser','decoupe-facon','Découpe laser à façon','Bois, plexi, carton, sans la matière. Prix à la minute.',1.20,{unitLabel:'minutes',min_total:12});

// ---------- Plaques et tampons
add({cat:'plaques',id:'tampon-auto',name:'Tampon automatique',desc:'Encreur compris. Mise en page comprise.',type:'unit',
 variants:[{name:'38 x 14 mm (3 lignes ou logo)',price:19.20},{name:'47 x 18 mm (4 lignes ou logo)',price:22.80},{name:'58 x 22 mm (5 lignes et logo)',price:27.60}]});
fixed('plaques','tampon-bois','Tampon bois','Logo ou message, jusqu’à 5 cm.',12);
fixed('plaques','plaque-boite-lettres','Plaque boîte aux lettres','Nom, avec adhésif.',6);
fixed('plaques','plaque-porte','Plaque de porte 20 x 5 cm','Plexi gravé.',10.80);
add({cat:'plaques',id:'plaque-pro',name:'Plaque professionnelle','desc':'Plexi gravé ou imprimé.',type:'unit',variants:[{name:'20 x 15 cm',price:20.40},{name:'30 x 20 cm',price:30},{name:'40 x 30 cm',price:45.60}]});
fixed('plaques','entretoises','Entretoises (les 4)','Pour plaque professionnelle.',9.60);
tierP('plaques','plaque-avis-google','Plaque avis Google NFC','Prête à l’emploi, lien programmé.',[[1,'1 à 4'],[5,'5 et plus']],[14.40,10.80],{img:'img/nfc.webp'});
fixed('plaques','plaque-nfc-logo','Plaque NFC avec votre logo','Avis, Instagram ou menu, en couleur.',20.40,{img:'img/nfc.webp'});

// ---------- Enseignes (devis)
[['neon-50','Néon LED, 50 cm','Prénom ou logo.',132],['neon-80','Néon LED, 80 cm','Prénom ou logo.',180],['neon-100','Néon LED, 100 cm','Prénom ou logo.',228],
 ['caisson','Caisson lumineux','Hors pose et raccordement.',492],['lettres-relief','Lettres en relief','Selon le nombre et la taille des lettres.',690],['panneau-enseigne','Panneau d’enseigne Dibond','Imprimé, le m².',120]
].forEach(([id,n,d,p])=>add({cat:'enseignes',id,name:n,desc:d,type:'quote',from:p,note:'Hors pose. Devis gratuit. Dessin d’une enseigne : 30,00 €.'}));

// ---------- Aide administrative
[['courrier','Courrier simple','Rédaction et impression, 1 page.',15],['cv','CV','Rédaction et mise en page, 1 page.',30],
 ['pack-cv','Pack CV et lettre de motivation','Avec 5 impressions couleur.',49],['demarches','Démarches en ligne','Accompagnement, les 30 minutes.',15],
 ['traduction','Traduction tamoul – français, 1 page','Traduction simple, non assermentée.',25],['message-court','Message court tamoul – français','Jusqu’à 10 lignes.',10],
 ['cv-bilingue','CV bilingue tamoul – français','Traduction et mise en page.',45]
].forEach(([id,n,d,p])=>fixed('administratif',id,n,d,p,{note:'Tarif étudiant en boutique (−25 %), sur présentation de la carte étudiante. Traductions simples, non assermentées.'}));

window.PW_PRODUCTS=P;
})();

// Photos des produits : une photo par produit, dans img/p/ (et une version légère dans img/p/s/).
(function(){const L=' mug-photo mug-magique gourde-inox bloc-plexi puzzle-photo carte-lumineuse carte-uv-photo affiche-a3 affiches ardoise attrape-soleil bache balles-golf body-bebe boite-bijoux briquet-decapsuleur brochures caisse-vin caisson carnet-cuir carte-100-impressions carte-metal carte-nfc carte-test-metal cartes-de-visite casquette coque-telephone coupe-massicot courrier coussin-photo creation-menu cv cv-bilingue decor-gateau decoupe-facon demarches depliant-3-volets dessous-verre entretoises etiquettes-produit etiquettes-sac film-protection flyers fond-photo gilet-securite gourde-laquee grand-sticker gravure-votre-objet hoodie horaires-vitrine horloge impression invitations kakemono lampe-led-prenom lettres-relief livre-or magnet magnet-bois marque-page marque-place menus message-court miroir neon-100 neon-50 neon-80 numerisation pack-apero pack-bar pack-bureau pack-cabinet pack-chambre pack-commerce pack-connecte pack-cv pack-decouverte pack-equipe pack-goodies-50 pack-mariage pack-memoire pack-naissance pack-ouverture pack-photo pack-rentree pack-restaurant pack-salon-100 pack-table-mariage packaging panneau panneau-bienvenue panneau-enseigne photo-bois photocopie plan-ville planche-decouper planche-stickers-a4 planche-uvdtf plaque-avis-google plaque-boite-lettres plaque-laser plaque-nfc-logo plaque-porte plaque-pro plastification polo porte-cles-bois porte-cles-cuir porte-cles-plexi portefeuille pose-vitrine prenom-bois puzzle-prenom reliure-metal reliure-plastique roll-up sticker-uvdtf stickers stop-trottoir stylo-bambou stylo-uv sweat t-shirt t-shirt-epais tablier tampon-auto tampon-bois tote-bag traduction trophee-plexi verre-whisky vinyle-m2 visuel-rollup votre-objet-uv votre-vetement ';
window.PW_PRODUCTS.forEach(p=>{if(L.includes(' '+p.id+' '))p.img='img/p/'+p.id+'.webp';});})();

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
const tx=(s,v)=>v==null?null:c2(v*(s.t?1:V));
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
'cartes-de-visite':R('CV-01',4),'cartes-5j':R('CV-02',4),'cartes-12j':R('CV-03',4),'carte-metal':R('CM-01',4),'carte-nfc':R('CM-02',3),
'flyers':[['FL-01',0],['FL-01',1],['FL-02',0],['FL-02',1],['FL-03',0],['FL-03',1],['FL-03',2],['FL-03',3],['FL-03',4],['FL-03',5]],'affiches':[['FL-05',0],['FL-06',0],['FL-07',0]],
'menus':[['MN-01',0],['MN-01',1],['MN-02',0],['MN-02',1],['MN-03',0],['MN-04',0]],'creation-menu':R('CR-03',3),
'depliant-3-volets':R('PA-01'),'invitations':R('PA-02'),'brochures':R('PA-03',4),'packaging':[['PA-04',0],['PA-05',0],['PA-06',0],['PA-07',0]],
'stickers':R('ST-01',4),'grand-sticker':R('ST-02'),'vinyle-m2':[['ST-03',0],['ST-04',0],['ST-05',0]],'horaires-vitrine':R('ST-06'),'sticker-uvdtf':R('ST-07'),'planche-uvdtf':R('ST-08'),'etiquettes-produit':R('ST-10'),'film-protection':R('ST-11'),'pose-vitrine':R('ST-12'),
'bache':R('BA-01'),'panneau':R('BA-02',3),'roll-up':R('BA-03',5),'visuel-rollup':R('BA-04'),'kakemono':R('BA-05'),'stop-trottoir':R('BA-06'),'fond-photo':[['BA-07',0],['BA-08',0]],'panneau-bienvenue':[['BA-09',0],['BA-10',0]],
't-shirt':R('TX-01',2),'t-shirt-epais':R('TX-02',2),'polo':R('TX-03',2),'sweat':R('TX-04',2),'hoodie':R('TX-05',2),'tote-bag':R('TX-06',2),'casquette':R('TX-07'),'gilet-securite':R('TX-08',2),'tablier':R('TX-09'),'body-bebe':R('TX-10'),'coussin-photo':R('TX-11'),'votre-vetement':R('TX-12',2),
'stylo-uv':R('UV-01'),'porte-cles-plexi':R('UV-02'),'magnet':R('UV-03'),'marque-page':R('UV-04'),'briquet-decapsuleur':R('UV-05'),'mug-photo':R('UV-06'),'mug-magique':R('UV-07'),'gourde-inox':R('UV-08'),'coque-telephone':R('UV-09'),'etiquettes-sac':R('UV-10'),'bloc-plexi':R('UV-11'),'photo-bois':R('UV-12'),'puzzle-photo':R('UV-13'),'carte-lumineuse':R('UV-14'),'attrape-soleil':R('UV-15'),'balles-golf':R('UV-16'),'trophee-plexi':R('UV-17'),'votre-objet-uv':R('UV-18'),'carte-uv-photo':R('UV-99'),
'verre-whisky':R('LA-01'),'gourde-laquee':R('LA-02'),'planche-decouper':R('LA-03'),'ardoise':R('LA-04'),'prenom-bois':R('LA-05'),'lampe-led-prenom':R('LA-06'),'carnet-cuir':R('LA-07'),'portefeuille':R('LA-08'),'boite-bijoux':R('LA-09'),'caisse-vin':R('LA-10'),'puzzle-prenom':R('LA-11'),'decor-gateau':R('LA-12'),'miroir':R('LA-13'),'horloge':R('LA-14'),'plan-ville':R('LA-15'),'livre-or':R('LA-16'),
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
  p.ht=!L.length||!L[0].s.t;                                            // prix affiché d'abord en HT (imprimés) ou en TTC (cadeaux, copies)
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
  if(s0.sep)p.was=tx(s0,s0.sep);
  return true;
}
// produit ajouté dans le logiciel
function create(s,C){
  const id='sw-'+s.r.toLowerCase().replace(/[^a-z0-9-]/g,'-'),cat=CAT[s.c]||s.c;if(!C.some(c=>c.id===cat))return null;
  const p={cat,id,ht:!s.t,name:s.n||s.r,desc:s.d||'',type:'unit',variants:[{name:''}]};if(s.img)p.img=s.img;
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
[['cartes-de-visite','cartes-5j','cartes-12j','carte-metal'],'20,40 €','CR-01',0],[['flyers'],'30,00 €','CR-02',0],[['flyers'],'39,60 €','CR-02',1],[['packaging'],'72,00 €','CR-04',0],[['packaging'],'30,00 €','CR-05',0],[['packaging'],'12,00 €','CR-06',0],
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
  const C=window.PW_CATS,P=window.PW_PRODUCTS,out=[],used=new Set(['CR-01','CR-02','CR-04','CR-05','CR-06','CR-07','CR-08','CR-09','CR-10','CR-11']);
  Object.values(M).forEach(m=>m.forEach(x=>used.add(x[0])));
  (T.c||[]).forEach(c=>{const f=T.p.find(p=>p.c===c.id&&p.img);if(!C.some(x=>x.id===c.id)&&T.p.some(p=>p.c===c.id))C.push({id:c.id,name:c.n,desc:'',img:f?f.img:'img/s-uv.webp'})});
  for(const p of P){
    let q=p,ok=true;
    try{
      if(p.id==='carte-test-metal'){const v=one('CM-01');if(v!=null)p.variants[0].price=v}
      else if(M[p.id]){q=JSON.parse(JSON.stringify(p));ok=update(q,M[p.id])}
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
  if (!T || T.v !== 1 || !Array.isArray(T.p) || !T.p.length) throw new Error('Les prix ne peuvent pas être lus. Réessayez dans un instant.');
  cache = buildCatalogue(T); cacheAt = Date.now();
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
  const r = priceOf(p, { v, size, qty });
  if (r.err || r.quote || !(r.total > 0)) throw new Error(r.err || 'Prix indisponible.');
  const parts = [];
  if (vs[v] && vs[v].name && (vs.length > 1 || vs[v].name)) parts.push(vs[v].name);
  if (p.axes) parts.push(vs[v].sizes[size][0]);
  parts.push(p.type === 'lot' ? r.lotLabel : qty + ' ' + (p.unitLabel || 'pièce' + (qty > 1 ? 's' : '')));
  const n = Math.max(1, Math.min(99, parseInt(it.qty, 10) || 1));
  const txt = NO_TEXT.includes(p.cat) ? {} : { prenom: cut(it.prenom, 40), msg: cut(it.msg, 200) };
  const g = globalThis.PW_poids(p, { v, size, qty }, r.lot || qty);
  const d = globalThis.PW_delai(p, { v, size, qty: p.type === 'lot' ? qty : qty * n }).k;
  return { id: p.id, d, name: p.name, label: parts.join(', '), unit: Math.round(r.total * 100), n, g, ...txt };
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
    const delivery = mode === 'l' || !!zone;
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
      p.append(`metadata[article_${i + 1}]`, cut(l.n + ' x ' + l.name + ' (' + l.label + ')' + (extra ? ' – ' + extra : ''), 490));
      subtotal += l.unit * l.n;
    });
    // mêmes règles que le panier du site (poids.js)
    const L = globalThis.PW_LIVRAISON, weight = lines.reduce((s, l) => s + l.g * l.n, 0);
    const port = globalThis.PW_port(mode, lines.map(l => ({ id: l.id, g: l.g, n: l.n, total: l.unit * l.n / 100 })));
    if (port == null) return json({ error: 'Votre colis pèse plus de 5 kg : choisissez le retrait à la boutique ou le coursier.' }, 400, origin);
    const ship = Math.round(port * 100), slow = lines.every(l => globalThis.PW_comprise(l.id));
    const shipName = mode === 'l' ? (slow ? 'Livraison comprise' : 'Livraison Colissimo France') : zone ? 'Coursier – ' + zone.nom : null;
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
      : zone ? 'Coursier (' + zone.nom + ') : nous vérifions votre adresse et vous appelons pour convenir de l’heure.'
      : 'Retrait gratuit à la boutique, 6 rue Pache, Paris 11e.')
      + (jour ? ' Commande prête ' + jour + ' si votre fichier est prêt.' : '')
      + (shipName && !ship && !slow ? ' Livraison offerte.' : '') + ' Après le paiement, envoyez votre photo ou fichier sur WhatsApp au 07 53 41 39 45. En payant, vous acceptez nos CGV : www.printwaveo.fr/cgv.html', 1100));
    p.append('metadata[remise]', shipName || 'retrait en boutique');
    p.append('metadata[delai]', cut(lines.map(l => l.d === '24' ? '24 h' : l.d === '5' || l.d === '12' ? l.d + ' jours' : l.d === 'rdv' ? 'rendez-vous' : 'plus de 24 h').join(' ; '), 490));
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

