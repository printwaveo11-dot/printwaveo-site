// Fabrique les pages de présentation pour Google + catalogue.html + sitemap.xml.   node pages/build.mjs
// Textes ici ; les prix sont lus en direct par page-prix.js (jamais écrits dans les pages).
import fs from 'fs';
const U='https://www.printwaveo.fr/',V=1;
const PAGES=[
{f:'mug-personnalise-paris',nav:'Mugs personnalisés',title:'Mug personnalisé à Paris 11e, dès 1 pièce – PrintWaveo',h1:'Mug personnalisé à Paris 11e',
 desc:'Mug photo, mug magique ou gourde avec votre photo, un prénom ou votre logo. Dès une pièce, retrait gratuit à Paris 11e ou livraison en France.',
 intro:'Votre photo, un prénom ou votre logo sur un mug, dès une seule pièce. Vous voyez l’aperçu avant de commander.',
 main:'mug-photo',cta:'Créer mon mug',alt:'Mug blanc personnalisé avec une photo de famille et un texte',
 ids:['mug-photo','mug-magique','gourde-inox','gourde-laquee'],
 tab:['mug-photo','0','Prix du mug photo','Plus vous en prenez, moins la pièce est chère. Prix toutes taxes comprises.'],
 txt:[['Pour un cadeau ou pour votre entreprise',['Un mug avec une photo et un petit mot fait un cadeau simple pour un anniversaire, la Saint-Valentin, la fête des mères ou un départ. Le mug magique cache l’image quand il est froid : elle apparaît avec une boisson chaude.','Pour une entreprise, un café ou une association, nous imprimons votre logo sur un seul mug ou sur une série.']]],
 faq:[['Puis-je commander un seul mug ?','Oui. Il n’y a pas de quantité minimum pour les mugs et les gourdes.'],['Je n’ai pas de dessin, que faire ?','Envoyez votre photo ou votre texte. Une mise en page simple est comprise dans le prix.'],['La gourde peut-elle aussi avoir un prénom ?','Oui. Nous faisons les gourdes en inox en couleur, et les gourdes laquées au laser.']]},
{f:'stickers-personnalises-paris',nav:'Stickers et vitrines',title:'Stickers personnalisés à Paris 11e, dès 10 – PrintWaveo',h1:'Stickers personnalisés à Paris 11e',
 desc:'Stickers ronds, carrés ou découpés à votre forme, lettrage et vitrophanie pour vitrine. Vinyle résistant à l’eau. Retrait à Paris 11e ou livraison.',
 intro:'Ronds, carrés ou découpés à votre forme, en vinyle résistant à l’eau. À partir de 10 stickers.',
 main:'stickers',cta:'Commander mes stickers',alt:'Stickers ronds et découpés à la forme avec un logo en couleur',
 ids:['stickers','planche-stickers-a4','etiquettes-produit','grand-sticker','vinyle-m2','horaires-vitrine','sticker-uvdtf','pose-vitrine'],
 tab:['stickers','0,2','Prix des stickers à la forme','Prix du lot, toutes taxes comprises. Les tailles 7 cm et 15 cm sont sur la page du produit.'],
 txt:[['Pour vos produits, votre voiture ou votre vitrine',['Les petits stickers servent à décorer un emballage, un vélo ou un ordinateur. Les étiquettes produit sont faites pour les bocaux, les bouteilles et les boîtes.','Pour une boutique, nous imprimons aussi les grands stickers, la vitrophanie et le lettrage découpé, comme vos horaires. Nous pouvons faire la pose à Paris 11e.']]],
 faq:[['Les stickers résistent-ils à l’eau ?','Oui, ils sont imprimés sur un vinyle résistant à l’eau.'],['Quelle est la quantité minimum ?','10 stickers à la forme. Pour plusieurs petits modèles, la planche A4 se commande à l’unité.'],['Pouvez-vous découper autour de mon logo ?','Oui, nous découpons en rond, en carré ou à la forme de votre dessin.']]},
{f:'cartes-de-visite-paris',nav:'Cartes de visite',title:'Cartes de visite à Paris 11e, prêtes en 24 h – PrintWaveo',h1:'Cartes de visite à Paris 11e',
 desc:'Cartes de visite 350 g, recto ou recto verso, mates, brillantes ou soft touch. Commandé avant 15 h, prêt le jour ouvré suivant. Paris 11e.',
 intro:'Papier épais 350 g, recto ou recto verso. Commandé avant 15 h avec un fichier prêt, c’est prêt le jour ouvré suivant.',
 main:'cartes-de-visite',cta:'Commander mes cartes',alt:'Cartes de visite bleu marine et blanches posées sur une table en bois',
 ids:['cartes-de-visite','cartes-12j','carte-metal','carte-nfc'],
 tab:['cartes-de-visite','0,1','Prix des cartes de visite','Prix du lot, toutes taxes comprises. Pelliculage et soft touch : voir la page du produit.'],
 txt:[['Papier, métal ou NFC',['La carte en papier existe en 85 x 55 mm ou 90 x 55 mm, avec un pelliculage mat ou brillant, ou un toucher doux (soft touch).','Pour marquer les esprits, nous gravons ou imprimons aussi des cartes en métal. Avec une carte NFC, votre contact approche son téléphone et votre page s’ouvre : le lien est programmé et testé.'],],['Pressé ou pas ?',['Vous avez le temps et il vous faut au moins 1 000 cartes ? Le choix en 12 jours est moins cher et la livraison est comprise. Besoin en 4 heures ? Appelez-nous, c’est parfois possible.']]],
 faq:[['Combien de cartes au minimum ?','100 cartes en papier. Les cartes en métal et NFC se commandent à l’unité.'],['Quel fichier faut-il envoyer ?','Un fichier PDF, JPG ou PNG au format de la carte. Vous vérifiez l’aperçu avant l’impression.'],['Pouvez-vous créer ma carte ?','Oui, la création est en supplément. Écrivez-nous ou passez à la boutique.']]},
{f:'t-shirt-personnalise-paris',nav:'T-shirts et textile',title:'T-shirt personnalisé à Paris 11e, dès 1 pièce – PrintWaveo',h1:'T-shirt personnalisé à Paris 11e',
 desc:'T-shirts, polos, sweats, tote bags et casquettes imprimés avec votre logo, photo ou texte. Dès une pièce, T-shirt compris. Paris 11e.',
 intro:'Votre logo, une photo ou un texte, devant, derrière ou les deux. Le T-shirt est compris dans le prix, dès une pièce.',
 main:'t-shirt',cta:'Créer mon T-shirt',alt:'Cinq T-shirts imprimés noir, blanc, bleu marine, beige et vert',
 ids:['t-shirt','t-shirt-epais','polo','sweat','hoodie','tote-bag','casquette','votre-vetement'],
 tab:['t-shirt','2,3','Prix du T-shirt','Prix par T-shirt, toutes taxes comprises. Vous pouvez mélanger les tailles et les couleurs avec le même visuel.'],
 txt:[['Pour une équipe, un événement ou un cadeau',['T-shirts de travail, association, anniversaire, enterrement de vie de jeune fille ou de garçon : le prix par pièce baisse avec la quantité.','Les T-shirts existent en blanc, noir, bleu marine, beige et vert, du S au XXL. L’impression va jusqu’à 30 x 40 cm, devant et derrière.']]],
 faq:[['Puis-je apporter mon propre vêtement ?','Oui. Apportez-le à la boutique, vous payez seulement l’impression.'],['Combien de temps faut-il ?','Jusqu’à 10 vêtements, commandé avant 15 h avec un fichier prêt, c’est prêt le jour ouvré suivant. Au-delà, nous vous donnons la date.'],['Puis-je commander un seul T-shirt ?','Oui, dès une pièce.']]},
{f:'gravure-laser-paris',nav:'Gravure laser',title:'Gravure laser à Paris 11e, cadeaux et objets – PrintWaveo',h1:'Gravure laser à Paris 11e',
 desc:'Gravure laser sur bois, verre, métal et plexi : planche, verre, carafe, trophée, ou votre propre objet. Dès une pièce, à Paris 11e.',
 intro:'Un prénom, une date ou un logo gravé sur du bois, du verre, du métal ou du plexi. Sur nos objets ou sur le vôtre.',
 main:'planche-decouper',prix:'gravure-votre-objet',cta:'Voir la gravure',hash:'c/maison',alt:'Planche à découper en bois gravée au laser avec un nom de famille',
 ids:['planche-decouper','verre-whisky','carafe-whisky','trophee-cristal','lampe-led-prenom','prenom-bois','plaque-laser','gravure-votre-objet'],
 tab:['gravure-votre-objet','0,3','Prix pour graver votre objet','Prix par objet, toutes taxes comprises. Bouteilles et verres : voir la page du produit.'],
 txt:[['Nos objets, ou le vôtre',['Nous gravons des planches, des verres, des carafes, des trophées et des lampes pour un mariage, un anniversaire ou un départ à la retraite. L’objet est compris dans le prix.','Vous avez déjà l’objet ? Apportez votre gourde, votre bouteille, votre verre ou votre carnet au 6 rue Pache. Pour un ordinateur ou un objet de valeur, écrivez-nous d’abord avec une photo.']]],
 faq:[['Quelles matières gravez-vous ?','Le bois, le cuir, le verre, le plexi et le métal laqué ou peint. Pour une autre matière, envoyez-nous une photo.'],['Puis-je faire graver un seul objet ?','Oui, dès une pièce.'],['Que dois-je vous donner ?','Le texte, ou un dessin en JPG, PNG ou PDF. Une mise en page simple, comme un prénom et une date, est comprise sur nos cadeaux gravés.']]},
{f:'enseigne-neon-paris',nav:'Enseignes et néons',title:'Enseigne lumineuse et néon LED à Paris 11e – PrintWaveo',h1:'Enseignes et néons LED à Paris 11e',
 desc:'Néon LED sur mesure, caisson lumineux, lettres en relief et panneau Dibond pour votre boutique. Devis gratuit. Atelier à Paris 11e.',
 intro:'Néon avec votre prénom ou votre logo, caisson lumineux, lettres en relief ou panneau pour votre façade. Devis gratuit.',
 main:'neon-80',prix:'neon-50',cta:'Demander un devis',href:'devis.html',alt:'Néon LED jaune « Bon café » au mur d’un café',
 ids:['neon-50','neon-80','neon-100','caisson','lettres-relief','panneau-enseigne'],
 txt:[['Comment ça se passe',['Envoyez-nous une photo de votre façade ou de votre mur, la taille souhaitée et votre logo. Nous vous répondons avec un devis gratuit.','Le prix change selon la taille, le nombre de lettres et le dessin. Les prix de cette page sont des prix de départ, sans la pose ni le raccordement électrique.'],],['Néon, caisson ou lettres ?',['Le néon LED convient à l’intérieur d’un café, d’un salon ou d’une chambre. Le caisson lumineux se voit bien le soir. Les lettres en relief donnent un aspect soigné à une façade ou à un accueil. Le panneau en Dibond est le choix le plus simple.']]],
 faq:[['En combien de temps est-ce prêt ?','Plus de 24 heures : chaque enseigne est faite sur mesure. Nous vous donnons la date avec le devis.'],['Faut-il une autorisation pour une enseigne ?','Souvent, oui. Renseignez-vous auprès de la mairie et de votre propriétaire ou copropriété avant de commander.'],['La pose est-elle comprise ?','Non, elle n’est pas comprise dans les prix de départ. Dites-nous si vous en avez besoin dans votre demande.']]}
];
globalThis.window=globalThis;globalThis.document={readyState:'complete',querySelectorAll:()=>[]};
for(const f of ['catalogue-data.js','tarif-logiciel.js','tarif-sync.js'])(0,eval)(fs.readFileSync(f,'utf8'));
const by=id=>{const p=PW_PRODUCTS.find(x=>x.id===id);if(!p)throw Error('produit inconnu : '+id);return p};
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const src=id=>`img/p/s/${id}.webp`;
const head=(f,title,desc,img,extra='')=>`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta http-equiv="Cache-Control" content="no-cache">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#0b1637">
<link rel="canonical" href="${U+f}.html">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${U+f}.html">
<meta property="og:image" content="${U+img}">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/favicon-96.png">
<link rel="icon" type="image/png" sizes="192x192" href="/favicon-192.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
${extra}<link rel="stylesheet" href="site.css?v=8">
<link rel="stylesheet" href="chrome.css?v=7">
<link rel="stylesheet" href="pages.css?v=${V}">
<script src="mesure.js?v=1" defer></script>
</head>
<body data-page="catalogue">
<script src="nav.js?v=9"></script>
`;
const PRIX=`<script src="catalogue-data.js?v=8"></script>
<script>/* les prix en direct de l'application de la boutique */if(/(^|\\.)printwaveo\\.fr$/.test(location.hostname))document.write('<script src="https://prix.printwaveo.workers.dev/tarif-logiciel.js?t='+Math.floor(Date.now()/6e4)+'"><\\/script>')</script>
<script>window.PW_TARIF||document.write('<script src="tarif-logiciel.js"><\\/script>')</script>
<script src="tarif-sync.js?v=5"></script><script src="page-prix.js?v=${V}"></script>
<script src="assistant.js?v=3" defer></script>
</body>
</html>
`;
const card=id=>{const p=by(id);return`<a class="pc" href="index.html#p/${id}"><img src="${src(p.img.match(/([^/]+)\.webp$/)[1])}" alt="" width="480" height="320" loading="lazy"><b>${esc(p.name)}</b><small>${esc(p.desc||'')}</small><span data-px="${id}">Voir le prix</span></a>`};
const autres=me=>PAGES.filter(p=>p.f!==me).map(p=>`<a href="${p.f}.html">${p.nav}</a>`).join('');
for(const p of PAGES){
  const ld={'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[['Accueil',U],['Boutique',U+'catalogue.html'],[p.nav,U+p.f+'.html']].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))};
  fs.writeFileSync(p.f+'.html',head(p.f,p.title,p.desc,`img/p/${p.main}.webp`,`<script type="application/ld+json">${JSON.stringify(ld)}</script>\n`)+`<main class="pg">
<nav class="fil" aria-label="Vous êtes ici"><a href="index.html">Accueil</a> › <a href="catalogue.html">Boutique</a> › <span>${p.nav}</span></nav>
<section class="top1">
  <div><h1>${p.h1}</h1><p>${p.intro}</p><p class="px"><span data-px="${p.prix||p.main}">Voir le prix</span></p>
  <p class="bt"><a class="btn p" href="${p.href||'index.html#'+(p.hash||'p/'+p.main)}">${p.cta}</a><a class="btn" href="https://wa.me/33753413945">WhatsApp</a></p></div>
  <img src="img/p/${p.main}.webp" alt="${esc(p.alt)}" width="1200" height="800" fetchpriority="high">
</section>
<section><h2>Nos produits</h2><div class="gr">${p.ids.map(card).join('\n')}</div></section>
${p.tab?`<section class="bx"><h2>${p.tab[2]}</h2><p>${p.tab[3]}</p><div class="tb" data-tab="${p.tab[0]}" data-v="${p.tab[1]}"><a href="index.html#p/${p.tab[0]}">Voir les prix</a></div></section>\n`:''}${p.txt.map(([h,a])=>`<section class="bx"><h2>${h}</h2>${a.map(x=>`<p>${x}</p>`).join('')}</section>`).join('\n')}
<section class="bx"><h2>Questions fréquentes</h2>${p.faq.map(([q,r])=>`<h3>${q}</h3><p>${r}</p>`).join('')}</section>
<section class="bx ou"><h2>Retrait et livraison</h2><p><b>PrintWaveo, 6 rue Pache, 75011 Paris.</b> Ouvert du lundi au samedi, de 9h00 à 20h00. Retrait gratuit au magasin, ou <a href="livraison.html">livraison à domicile</a> partout en France.</p><p class="bt"><a class="btn" href="tel:+33753413945">07 53 41 39 45</a><a class="btn" href="https://www.google.com/maps/search/?api=1&amp;query=PrintWaveo%206%20rue%20Pache%2075011%20Paris">Itinéraire</a></p></section>
<nav class="au" aria-label="Autres produits"><h2>Voir aussi</h2>${autres(p.f)}<a href="catalogue.html">Toute la boutique</a></nav>
</main>
`+PRIX);
}
// boutique : une vraie page pour Google et les visiteurs ; les anciens liens (?p=, ?c=, ?panier) ouvrent toujours la boutique
const cats=PW_CATS.filter(c=>PW_PRODUCTS.some(p=>p.cat===c.id));
fs.writeFileSync('catalogue.html',head('catalogue','Boutique – PrintWaveo, impression et personnalisation à Paris 11e','Boutique PrintWaveo : objets personnalisés, cartes de visite, flyers, roll-ups, stickers, textile, gravure laser. Commande en ligne. Paris 11e.','og.jpg',`<script>/* les anciens liens (?p=produit, ?c=catégorie) ouvrent la boutique */
(function(){var q=new URLSearchParams(location.search),p=q.get('p'),c=q.get('c');if(p||c||q.has('panier'))location.replace('index.html#'+(p?'p/'+encodeURIComponent(p):c?'c/'+encodeURIComponent(c):'panier'))})()</script>
`)+`<main class="pg">
<nav class="fil" aria-label="Vous êtes ici"><a href="index.html">Accueil</a> › <span>Boutique</span></nav>
<section><h1>Impression et personnalisation à Paris 11e</h1><p>Commandez en ligne, puis retirez gratuitement au 6 rue Pache ou faites-vous livrer partout en France.</p><p class="bt"><a class="btn p" href="index.html#boutique">Ouvrir la boutique</a></p></section>
<section><h2>Les plus demandés</h2><div class="gr">${PAGES.map(p=>`<a class="pc" href="${p.f}.html"><img src="${src(p.main)}" alt="" width="480" height="320" loading="lazy"><b>${p.nav}</b><span data-px="${p.prix||p.main}">Voir le prix</span></a>`).join('\n')}</div></section>
${cats.map(c=>`<section class="bx"><h2>${esc(c.name)}</h2><p>${esc(c.desc)}</p><p class="ls">${PW_PRODUCTS.filter(p=>p.cat===c.id).map(p=>`<a href="index.html#p/${p.id}">${esc(p.name)}</a>`).join('')}</p></section>`).join('\n')}
</main>
`.replaceAll('Les plus demandés','Nos spécialités')+PRIX);
const S=['',...PAGES.map(p=>p.f+'.html'),'catalogue.html','devis.html','contact.html','livraison.html','retours.html','cgv.html','mentions-legales.html'];
fs.writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${S.map(s=>`<url><loc>${U+s}</loc></url>`).join('\n')}\n</urlset>\n`);
PAGES.forEach(p=>console.log(p.title.length,p.desc.length,p.f));
