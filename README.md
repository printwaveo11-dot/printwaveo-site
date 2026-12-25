# PrintWaveo

Site web de PrintWaveo, imprimerie et atelier de personnalisation, 6 rue Pache, 75011 Paris.

https://www.printwaveo.fr


## Prix : une seule liste, dans l'application

Les prix se changent dans l'application https://www.printwaveo.fr/gestion/ (identifiant et mot de passe). Le site les suit tout seul.

- `gestion/` : l'application (iPhone, ordinateur). `gestion/catalogue.json` est la liste de départ ; les changements sont gardés sur le serveur.
- `serveur-prix/worker.js` : le serveur, installé chez Cloudflare sous le nom `prix` (https://prix.printwaveo.workers.dev, base D1 `printwaveo-prix`). Aucun secret dans ce fichier.
- Les pages lisent `https://prix.printwaveo.workers.dev/tarif-logiciel.js`. Si le serveur ne répond pas, elles lisent la copie `tarif-logiciel.js` de ce dépôt.
- `tarif-sync.js` : applique ces prix aux produits de `catalogue-data.js`, à `boutique.html` et à `index.html`. La table `M` relie chaque produit du site à sa référence.
- `tarif.html` et `tarif/` : la liste de tous les prix, à l'adresse https://www.printwaveo.fr/tarif, imprimée en QR code sur l'affiche du comptoir. Ne pas supprimer.
- `img/p/` : une photo réaliste par produit (nom du fichier = id du produit), version légère dans `img/p/s/`. Ne pas remettre la même photo sur plusieurs produits.

Un prix changé dans `catalogue-data.js` pour un produit relié ne s'affiche pas. Pour un nouveau produit : l'ajouter dans l'application, il apparaît seul sur le site.
