# PrintWaveo

Site web de PrintWaveo, imprimerie et atelier de personnalisation, 6 rue Pache, 75011 Paris.

https://www.printwaveo.fr


## Dépôt du fichier, aperçu et BAT (31 déc. 2026)

- `fiches.js` : dimensions, matière et type d'aperçu de chaque produit. `apercu.js` : les dessins. `bat.js` : dépôt, réglages, contrôle de la qualité, « Je valide le BAT ».
- `serveur-fichiers/worker.js` : serveur Cloudflare « fichiers » (espace KV `printwaveo-fichiers`, 1 Go gratuit, effacement après 90 jours). Le lien du BAT est dans le paiement Stripe (`bat_1`, `bat_2`…).
- Options payantes (coins ronds, stylo, plexi transparent, affiche au m²) : prix dans la liste (CV-04, LA-31, UV-19, FL-09, FL-10), reliés dans `catalogue-data.js` (`opt`).
- Serveur de paiement : `serveur-paiement/build.py` refait `produits.json` (lu sur le site) et `dist.js` (à réinstaller seulement si les règles de calcul changent).
- Plastification des affiches (`OP.lam` dans `catalogue-data.js`) : faite à l’extérieur, délai 1 semaine. Puzzle prénom et Pack chambre : cachés en attendant le marquage CE (`CE` dans `catalogue-data.js`).

## Prix : une seule liste, dans l'application

Tous les prix de la liste sont en TTC depuis le 31 déc. 2026.

Les prix se changent dans l'application https://www.printwaveo.fr/gestion/ (identifiant et mot de passe). Le site les suit tout seul.

- `gestion/` : l'application (iPhone, ordinateur). `gestion/catalogue.json` est la liste de départ ; les changements sont gardés sur le serveur.
- `serveur-prix/worker.js` : le serveur, installé chez Cloudflare sous le nom `prix` (https://prix.printwaveo.workers.dev, base D1 `printwaveo-prix`). Aucun secret dans ce fichier.
- Les pages lisent `https://prix.printwaveo.workers.dev/tarif-logiciel.js`. Si le serveur ne répond pas, elles lisent la copie `tarif-logiciel.js` de ce dépôt.
- `tarif-sync.js` : applique ces prix aux produits de `catalogue-data.js`. La table `M` relie chaque produit du site à sa référence.
- `tarif/` : la liste de tous les prix pour les clients qui scannent le QR code du comptoir. La page est cachée : aucun lien du site n'y va, elle n'est pas dans Google, et sans le code du QR elle renvoie à l'accueil. Le code n'est pas écrit dans ce dépôt (il est public). `tarif.html` renvoie à l'accueil. Ne pas supprimer.
- `img/p/` : une photo réaliste par produit (nom du fichier = id du produit), version légère dans `img/p/s/`. Ne pas remettre la même photo sur plusieurs produits.

Un prix changé dans `catalogue-data.js` pour un produit relié ne s'affiche pas. Pour un nouveau produit : l'ajouter dans l'application, il apparaît seul sur le site.


Quand un prix change dans la liste de départ (`gestion/catalogue.json`), changer aussi les prix de Shopify (Pinterest et TikTok Shop les suivent). Prix de Shopify = prix TTC.
