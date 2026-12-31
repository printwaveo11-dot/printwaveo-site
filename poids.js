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
