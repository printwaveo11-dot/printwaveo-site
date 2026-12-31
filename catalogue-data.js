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
 variants:[{name:'100 étiquettes volantes (papier 350 g, perforées)',price:36},{name:'50 sacs kraft avec logo (22 x 10 x 30 cm)',price:60},
           {name:'25 boîtes kraft avec logo couleur (20 x 14 x 7,5 cm)',price:66},{name:'100 fourreaux ou bandeaux (savons, bougies, coffrets)',price:44.40}],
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
lz('porte-cles-cuir','Porte-clés cousu','Prénom ou initiales.',[7.20,4.80,3.60,3.00,2.40]);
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

// ---------- 31 déc. 2026 : décisions de Kirush (options, nouveaux produits, dimensions)
(function(){
const P=window.PW_PRODUCTS,by=id=>P.find(p=>p.id===id),V={"cartes-de-visite":["Recto","Recto verso","Recto pelliculé","Recto verso pelliculé","Recto soft touch","Recto verso soft touch"],"cartes-12j":["Sans pelliculage, 1 ou 2 faces","Pelliculée, 1 ou 2 faces"],"t-shirt":["Une face, 10 x 10 cm","Deux faces, 10 x 10 cm + 10 x 10 cm","Une face, A4","Deux faces, A4 + 10 x 10 cm","Deux faces, A4 + A4","Une face, 30 x 40 cm","Deux faces, 30 x 40 cm + 10 x 10 cm","Deux faces, 30 x 40 cm + A4","Deux faces, 30 x 40 cm + 30 x 40 cm"],"votre-vetement":["Une face, 10 x 10 cm","Deux faces, 10 x 10 cm + 10 x 10 cm","Une face, A4","Deux faces, A4 + 10 x 10 cm","Deux faces, A4 + A4","Une face, 30 x 40 cm","Deux faces, 30 x 40 cm + 10 x 10 cm","Deux faces, 30 x 40 cm + A4","Deux faces, 30 x 40 cm + 30 x 40 cm"],"coque-telephone":["J’apporte ma coque","Coque fournie"],"lampe-led-prenom":["Plexi 3 mm","Plexi 5 mm"],"prenom-bois":["30 x 30 cm","40 x 40 cm","90 x 40 cm"],"carnet-cuir":["A6, 14 x 9 cm","A5, 21 x 14 cm"],"portefeuille":["Porte-cartes, 10 x 7 cm","Portefeuille, cuir véritable, 12 x 9 cm"],"tote-bag":["Une face, A4","Deux faces, A4"],"flyers":["A6 recto","A6 recto verso","A5 recto","A5 recto verso","A4 recto","A4 recto verso","A4 recto, 1 pli","A4 recto verso, 1 pli","A4 recto, 2 plis","A4 recto verso, 2 plis","A4 recto, 24 h","A4 recto verso, 24 h"],"affiches":["A2 (42 x 59,4 cm)","A1 (59,4 x 84,1 cm)","A0 (84,1 x 118,9 cm)","Sur mesure"]};
const G4=[[1,'1'],[2,'2 à 9'],[10,'10 à 49'],[50,'50 et plus']],T6=[[1,'1'],[2,'2 à 9'],[10,'10 à 24'],[25,'25 à 49'],[50,'50 à 99'],[100,'100 et plus']];
// un seul produit « cartes de visite » : 24 h, ou 12 jours à partir de 1 000
P.splice(P.indexOf(by('cartes-5j')),1);
const c=by('cartes-de-visite');c.desc='Papier 350 g, 85 x 55 mm ou 90 x 55 mm.';c.note='Papiers spéciaux, dorure et relief : sur devis. Carte de fidélité ou de remerciement : même prix.';
Object.assign(by('cartes-12j'),{name:'Cartes de visite, 12 jours',desc:'Livraison comprise.',lots:[[1000,'1 000 cartes'],[2500,'2 500 cartes'],[5000,'5 000 cartes']]});
const add=(after,o)=>P.splice(P.indexOf(by(after))+1,0,o),one=(cat,id,name,desc,x)=>Object.assign({cat,id,name,desc,type:'unit',variants:[{name:'',price:0}],img:'img/p/'+id+'.webp'},x);
add('verre-whisky',one('gravure','carafe-whisky','Carafe à whisky gravée','Verre, avec bouchon. Prénom, date et décor.'));
add('carafe-whisky',one('gravure','trophee-cristal','Trophée en cristal','Gravé au laser avec votre texte et votre logo.'));
for(const id in V){const p=by(id);if(id==='votre-vetement'||id==='t-shirt'||id==='tote-bag'){p.type='tier';p.tiers=T6}else if(['coque-telephone','lampe-led-prenom','prenom-bois','carnet-cuir','portefeuille'].includes(id)){p.type='tier';p.tiers=G4}
 p.variants=V[id].map(name=>({name,prices:(p.lots||p.tiers).map(()=>null)}))}
by('affiches').variants[3].m2=true;by('affiches').desc='Impression couleur, taille standard ou sur mesure.';
by('affiches').note='Affiche A3 : voir Photocopies et impressions. Plus large que 130 cm : sur devis.';
by('flyers').note='Minimum : 100 flyers A6, 50 flyers A5, 20 flyers A4. À partir de 1 000 flyers : 1 semaine. Plus vite : appelez-nous. Papier plus épais ou pelliculé : sur devis. Pas de fichier ? Création : 30,00 € une face, 39,60 € deux faces (2 corrections comprises).';
const NM={'carnet-cuir':['Carnet personnalisé, couverture PU','Prénom, logo ou décor gravé.'],'carte-uv-photo':['Photo sur plexi, impression UV','Votre photo sur une plaque de plexi.'],portefeuille:['Portefeuille ou porte-cartes','Initiales, prénom ou logo gravé.'],'votre-vetement':['Impression sur votre vêtement','Vous apportez votre vêtement.'],'coque-telephone':['Coque de téléphone','Impression en couleur UV.'],livre:0};
for(const id in NM)if(NM[id]){by(id).name=NM[id][0];by(id).desc=NM[id][1]}
P.forEach(p=>{if(p.min_total!=null&&p.id!=='decoupe-facon')delete p.min_total});
/* options : [fr, en, supplément]. Supplément : nombre (par pièce) ou référence de la liste de prix (r). lot:1 = prix du lot, v:1 = colonne de l'option choisie */
const OP={
fmt:{id:'fmt',n:['Format','Size'],v:[['85 x 55 mm','85 x 55 mm'],['90 x 55 mm','90 x 55 mm']]},
pel:w=>({id:'pel',n:['Pelliculage','Lamination'],on:w,v:[['Mat','Matt'],['Brillant','Gloss']]}),
pap:w=>({id:'pap',n:['Papier','Paper'],on:w,v:[['Brillant','Gloss'],['Mat','Matt']]}),
coin:{id:'coin',n:['Coins','Corners'],v:[['Carrés','Square'],['4 coins ronds','4 round corners',{r:'CV-04',lot:1}]]},
lam:{id:'lam',n:['Finition','Finish'],v:[['Sans plastification','Not laminated'],['Plastifiée, prête en 1 semaine','Laminated, ready in 1 week',{r:'FL-10',v:1}]]}};
const OPT={'cartes-de-visite':[OP.fmt,OP.pap([0,1]),OP.pel([2,3]),OP.coin],'cartes-12j':[OP.fmt,OP.pap([0]),OP.pel([1])],flyers:[OP.pap()],affiches:[OP.lam],
'carte-metal':[{id:'col',n:['Couleur de la carte','Card colour'],v:[['Noir brillant','Glossy black'],['Noir mat','Matt black'],['Rouge','Red'],['Or foncé','Dark gold'],['Bleu','Blue']]}],
't-shirt':[{id:'col',n:['Couleur du T-shirt','T-shirt colour'],v:[['Blanc','White'],['Noir','Black'],['Bleu marine','Navy'],['Beige','Beige'],['Vert','Green']]}],
'planche-decouper':[{id:'fo',n:['Forme','Shape'],v:[['Rectangulaire','Rectangular'],['Ronde','Round']]}],
'carnet-cuir':[{id:'sty',n:['Stylo','Pen'],v:[['Sans stylo','No pen'],['Avec stylo gravé assorti','With a matching engraved pen',{r:'LA-31'}]]}],
'carte-uv-photo':[{id:'plx',n:['Plexi','Acrylic'],v:[['Blanc','White'],['Noir','Black'],['Transparent','Clear',{r:'UV-19'}]]}]};
for(const id in OPT)by(id).opt=OPT[id];
['t-shirt','t-shirt-epais','polo','sweat','hoodie'].forEach(id=>by(id).tailles=['S','M','L','XL','XXL']);
// en attente du marquage CE (jouets pour enfants) : pas en vente
const CE=['puzzle-prenom','pack-chambre'];window.PW_PRODUCTS=P.filter(p=>!CE.includes(p.id));
})();
