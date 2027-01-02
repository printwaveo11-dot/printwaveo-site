
## 31 déc. 2026, soir : plus d'animation au défilement, navigation refaite
- `film.js` : vue fixe, 5 exemples par page (appui, flèches, glisser). Images `x/vt* vm* vs* vn* c-*` faites par `/home/claude/hero/vit.py` et `vit2.py`. Un exemple = une entrée dans `SCENES.<page>.models` + son nom dans `app.js` (`names`) + sa vignette `x/c-<page><n>.webp`.
- `shop.js` : `RAYONS` = rayons montrés au client (barre d'images en haut, fenêtre « Tous les produits »), `V` = rayons faits d'une liste de produits. Les catégories du tarif ne changent pas. Un produit ajouté dans l'application de prix trouve toujours un rayon.
- Vignettes rondes : `img/p/t/<produit>.webp`, 168 px.
- Téléphone : barre du bas (`#tabs`) ; sur une fiche produit, le prix et le bouton restent en bas (`.ob`).
- Recherche : mots des clients dans `SYN` (tasse, autocollant, poster…).

## 1er janv. 2027 : livraison simplifiée (décision de Kirush)
- Deux choix : retrait au magasin (gratuit) et livraison à domicile partout en France, à partir de 6,99 € selon le poids, gratuite dès 150 € d'achat. Plus de coursier, d'express ni de Colissimo nommé.
- Prix : `PW_LIVRAISON` dans `poids.js` (250 g 6,99 ; 500 g 7,99 ; 1 kg 10,99 ; 2 kg 11,99 ; 5 kg 18,99 ; 10 kg 26,99 ; 15 kg 33,99 ; plus 41,99), calés sur le tarif Colissimo à domicile 2027.
- Pour les changer : `poids.js` + `livraison.html` + serveur `paiement` (à réinstaller) + Shopify (marché France, `marketUpdate` : le paiement Shopify ne lit pas le profil de livraison).
- Cartes de visite en 12 jours : livraison toujours comprise.

## Compteur de visites (1er janvier 2027)
- `mesure.js` est chargé par les pages publiques (index, cgv, contact, devis, livraison, mentions-legales, merci, retours). **Jamais** dans `tarif/`, `gestion/` ni `app/`.
- Il envoie des événements anonymes au Worker Cloudflare `visites` (source : `serveur-visites/worker.js`), qui ajoute 1 dans la base D1 `visites`, table `n(j, k, v, n)` : jour, quoi, valeur, nombre. Ni nom, ni IP, ni cookie.
- Valeurs de `k` : visite, heure, pays, appareil, langue, source, page, produit, prix (prix essayé), qte (« produit quantité »), recherche, vide (recherche sans résultat), panier, fichier, paiement, paye, contact.
- Cloudflare Web Analytics compte aussi les visites (sauf sur `merci`, dont l'adresse contient le numéro de commande).
- Vos propres appareils : ouvrir une fois `www.printwaveo.fr/?moi=1` pour ne pas être compté ; `?moi=0` pour annuler.
- Si `mesure.js` change, augmenter `?v=` dans toutes les pages ci-dessus.

## Assistant IA du site (1er janvier 2027)
- `assistant.js` (chargé par les pages publiques) = la boîte de discussion. `PRIVE=true` : visible seulement après avoir ouvert `www.printwaveo.fr/?assistant=1` sur l'appareil (`?assistant=0` pour l'enlever).
- Serveur : Worker Cloudflare `assistant` (source `serveur-assistant/worker.js` + `moteur.js` = le calcul des prix du Worker `paiement`, exports `catalogue` et `prix`). IA : Cloudflare Workers AI (`@cf/google/gemma-4-26b-a4b-it`), part gratuite de chaque jour : environ 190 réponses ; au-delà, la boîte propose WhatsApp.
- Les prix sont lus en direct (Worker `prix`), comme le panier. Une réponse avec un montant absent des fiches est refusée, refaite, puis remplacée par un texte sans prix.
- Pour changer ce qu'il sait : modifier `serveur-assistant/consignes.txt`, lancer `node serveur-assistant/build.mjs`, publier le site. À relancer aussi quand les produits ou les fiches changent.
- Les questions sont gardées 30 jours dans D1 `visites`, table `q`, sans e-mail ni numéro.
- **Mise en ligne pour tous** (après accord de Kirush) : `PRIVE=false`, augmenter `?v=`, ajouter l'assistant dans `mentions-legales.html` (données et prestataire Cloudflare, 30 jours), vider la table `q`, ajouter les questions au rapport du matin.


## Avis Google sur l’accueil (1er janvier 2027)
- `avis.js` : les avis recopiés mot pour mot depuis la fiche Google (captures envoyées par Kirush). Les mettre tous, du plus récent au plus ancien, sans choisir seulement les bons. Liste vide = ancien bloc « Votre avis nous aide ».
- Après un changement : augmenter `avis.js?v=` dans index.html.
- Lien automatique possible plus tard : Google Places API (5 avis maximum, clé Google avec carte bancaire, pas de copie gardée) ou Business Profile API (fiche validée depuis 60 jours et accès demandé à Google).

## Pages de présentation pour Google (2 janvier 2027)
- 6 pages (`mug-personnalise-paris.html`, `stickers-personnalises-paris.html`, `cartes-de-visite-paris.html`, `t-shirt-personnalise-paris.html`, `gravure-laser-paris.html`, `enseigne-neon-paris.html`) + `catalogue.html` + `sitemap.xml` : toutes fabriquées par `node pages/build.mjs`. Changer les textes dans ce fichier, jamais dans les pages.
- Aucun prix écrit dans les pages : `page-prix.js` lit la liste en direct. Relancer le fichier quand un produit est ajouté ou renommé.
- Lien « Nos services » en bas de toutes les pages. Anciens liens `catalogue.html?p=…` et `?c=…` : toujours valables.
