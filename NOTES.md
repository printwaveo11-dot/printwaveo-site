
## 31 déc. 2026, soir : plus d'animation au défilement, navigation refaite
- `film.js` : vue fixe, 5 exemples par page (appui, flèches, glisser). Images `x/vt* vm* vs* vn* c-*` faites par `/home/claude/hero/vit.py` et `vit2.py`. Un exemple = une entrée dans `SCENES.<page>.models` + son nom dans `app.js` (`names`) + sa vignette `x/c-<page><n>.webp`.
- `shop.js` : `RAYONS` = rayons montrés au client (barre d'images en haut, fenêtre « Tous les produits »), `V` = rayons faits d'une liste de produits. Les catégories du tarif ne changent pas. Un produit ajouté dans l'application de prix trouve toujours un rayon.
- Vignettes rondes : `img/p/t/<produit>.webp`, 168 px.
- Téléphone : barre du bas (`#tabs`) ; sur une fiche produit, le prix et le bouton restent en bas (`.ob`).
- Recherche : mots des clients dans `SYN` (tasse, autocollant, poster…).
