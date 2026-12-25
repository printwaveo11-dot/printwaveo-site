# PrintWaveo

Site web de PrintWaveo, imprimerie et atelier de personnalisation, 6 rue Pache, 75011 Paris.

https://www.printwaveo.fr


## Prix : ils viennent du logiciel de la boutique

Les prix affichés sur le site sont ceux du logiciel « PrintWaveo Tarif » utilisé en boutique.

- `tarif-logiciel.js` : écrit automatiquement par le logiciel à chaque changement de prix. Ne pas modifier à la main, le logiciel le remplace.
- `img/tarif/` : photos des produits ajoutés dans le logiciel.
- `tarif-sync.js` : applique ces prix aux produits de `catalogue-data.js`, à `boutique.html` et à `index.html`. La table `M` relie chaque produit du site à sa référence dans le logiciel.
- `tarif.html` et `tarif/` : la liste de tous les prix, à l'adresse https://www.printwaveo.fr/tarif, imprimée en QR code sur l'affiche du comptoir. Ne pas supprimer.

Pour changer un prix : le faire dans le logiciel. Un prix changé dans `catalogue-data.js` pour un produit relié ne s'affiche pas.
Pour un nouveau produit : l'ajouter dans le logiciel, il apparaît seul sur le site.
- `img/p/` : une photo réaliste par produit (nom du fichier = id du produit), version légère dans `img/p/s/`. Ne pas remettre la même photo sur plusieurs produits.
