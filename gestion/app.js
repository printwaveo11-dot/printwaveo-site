(()=>{
const $=s=>document.querySelector(s),B=window.CATALOGUE,VERSION='2.0',API=(window.PW_API||'').replace(/\/$/,'');
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mem=(k,v)=>{try{if(v===undefined)return localStorage.getItem('pw-'+k);localStorage.setItem('pw-'+k,v)}catch(e){return null}};
let lang=mem('lang')||(/^en/i.test(navigator.language||'')?'en':'fr');
const W={
ph:['Produit et quantité, par exemple : carte de visite 75','Product and quantity, for example: business card 75'],add:['+ Nouveau produit','+ New product'],cfg:['Réglages','Settings'],all:['Tous les produits','All products'],
none:['Aucun produit trouvé pour « {0} ».','No product found for “{0}”.'],noneTip:['Essayez un mot plus court, ou ajoutez ce produit.','Try a shorter word, or add this product.'],found:['{0} produits trouvés','{0} products found'],found1:['1 produit trouvé','1 product found'],
eh:['Quel prix cherchez-vous ?','Which price do you need?'],ep:['Tapez le produit en français ou en anglais, avec la quantité. Ou cliquez sur une photo.','Type the product in French or English, with the quantity. Or click a photo.'],ex:['Essayez :','Try:'],
opt:['Choix','Option'],qty:['Quantité','Quantity'],qtyPage:['Nombre de pages','Number of pages'],size:['Largeur x hauteur, cm','Width x height, cm'],pcs:['Pièces','Pieces'],client:['Client','Client'],std:['Normal','Normal'],stu:['Étudiant','Student'],pro:['Entreprise, 1re commande','Business, 1st order'],
say:['Prix à dire au client','Price to tell the client'],from:['À partir de','From'],quote:['Sur devis','On quote'],quoteWhy:['Pas de prix fixe pour cette quantité. Demandez au responsable.','No fixed price for this quantity. Ask the manager.'],need:['Entrez la taille en cm','Enter the size in cm'],each:['soit {0} {1}','that is {0} {1}'],per:['par {0}','per {0}'],
w_list:['Prix du tarif.','Price from the list.'],w_round:['Calcul exact {0}, arrondi à {1}.','Exact price {0}, rounded up to {1}.'],w_same:['Même prix que pour {0} {1}.','Same price as for {0} {1}.'],w_between:['Entre {0} et {1} {2} : calcul exact {3}, arrondi à {4}.','Between {0} and {1} {2}: exact price {3}, rounded up to {4}.'],w_between0:['Entre {0} et {1} {2}.','Between {0} and {1} {2}.'],w_above:['Calculé au prix de {0} {1}. À confirmer avec le responsable.','Worked out from the price of {0} {1}. Check with the manager.'],w_size:['Taille spéciale de {0} m², calculée entre deux tailles du tarif.','Special size, {0} m², worked out between two sizes in the list.'],w_smin:['Prix de la plus petite taille du tarif ({0} cm).','Price of the smallest size in the list ({0} cm).'],w_sover:['Taille spéciale de {0} m².','Special size, {0} m².'],w_min:['Prix minimum pour ce produit.','Minimum price for this product.'],w_m2:['{0} m² au total, {1} le m².','{0} m² in total, {1} per m².'],w_m2min:['{0} m² au total, facturé {1} m².','{0} m² in total, charged as {1} m².'],w_first:['Première page : {0} de plus.','First page: {0} more.'],
tipSame:['Proposez {0} {1} : c’est le même prix.','Offer {0} {1}: it is the same price.'],tipNext:['Pour {0} de plus, le client a {1} {2}.','For {0} more, the client gets {1} {2}.'],wide:['Plus large que {0} cm : impression en 2 parties. Vérifiez avec l’atelier.','Wider than {0} cm: printed in 2 parts. Check with the workshop.'],mino:['Commande minimum : {0}. Avec d’autres articles, le prix réel est {1}.','Minimum order: {0}. With other items, the real price is {1}.'],mino2:['Commande minimum : {0}.','Minimum order: {0}.'],
d_stu:['Tarif étudiant sur présentation de la carte, au lieu de {0}.','Student price with student card, instead of {0}.'],d_pro:['− 10 %, au lieu de {0}.','− 10%, instead of {0}.'],n_stu20:['Étudiant : − 25 % seulement à partir de 20 € d’achat.','Student: − 25% only from 20 € of purchase.'],n_stuNo:['Pas de réduction étudiante sur ce prix.','No student discount on this price.'],n_pro50:['Première commande : − 10 % seulement à partir de 50 € d’achat.','First order: − 10% only from 50 € of purchase.'],n_proNo:['Pas de réduction sur les packs.','No discount on packs.'],offer:['Offre jusqu’au {0} :','Offer until {0}:'],sep:['Séparément : {0}. Le client gagne {1}.','Bought separately: {0}. The client saves {1}.'],
toCart:['Ajouter au total du client','Add to the client total'],copy:['Copier','Copy'],copied:['Prix copié','Price copied'],added:['Ajouté au total du client','Added to the client total'],edit:['Modifier ce produit','Change this product'],back:['‹ Retour aux produits','‹ Back to products'],
cart:['Total du client','Client total'],cartE:['Total du client : vide','Client total: empty'],tht:['Total HT','Total HT (without VAT)'],tva:['TVA 20 %','VAT 20%'],ttc:['Total TTC','Total TTC'],newc:['Nouveau client','New client'],qn:['+ {0} article sur devis','+ {0} item on quote'],
HT:['HT','HT'],TTC:['TTC','TTC'],perM2:['le m²','per m²'],page1:['1re page','1st page'],more:[' et plus',' and more'],
nTitle:['Nouveau produit','New product'],eTitle:['Modifier le produit','Change the product'],photo:['Photo du produit','Product photo'],photo1:['Choisir une photo','Choose a photo'],photo2:['ou glissez-la ici, ou collez-la avec Ctrl + V','or drop it here, or paste it with Ctrl + V'],rmPhoto:['Enlever la photo','Remove the photo'],nfr:['Nom en français','Name in French'],nen:['Nom en anglais (pour la recherche)','Name in English (for the search)'],cat:['Catégorie','Category'],newCat:['+ Nouvelle catégorie…','+ New category…'],catName:['Nom de la nouvelle catégorie','Name of the new category'],ref:['Référence','Reference code'],desc:['Description','Description'],kw:['Autres mots pour la recherche','Other search words'],kwPh:['par exemple : verre, glass, cadeau','for example: verre, glass, gift'],
kind:['Comment se calcule le prix ?','How is the price worked out?'],k_fixe:['Un seul prix','One price'],k_fixe2:['Le même prix pour chaque pièce','The same price for each piece'],k_unite:['Prix par pièce, selon la quantité','Price per piece, by quantity'],k_unite2:['1 mug 10 €, dès 10 mugs 8 € le mug','1 mug 10 €, from 10 mugs 8 € each'],k_lot:['Prix du lot, selon la quantité','Price for the lot, by quantity'],k_lot2:['100 cartes 25 €, 200 cartes 35 €','100 cards 25 €, 200 cards 35 €'],k_taille:['Prix selon la taille','Price by size'],k_taille2:['40 x 60 cm 17 €, 60 x 80 cm 25 €','40 x 60 cm 17 €, 60 x 80 cm 25 €'],k_m2:['Prix au m²','Price per m²'],k_m22:['Dès 1 m² 33 €, dès 5 m² 23 €','From 1 m² 33 €, from 5 m² 23 €'],
prices:['Prix','Prices'],c_unite:['À partir de (pièces)','From (pieces)'],c_lot:['Quantité du lot','Lot quantity'],c_taille:['Taille en cm','Size in cm'],c_m2:['À partir de (m²)','From (m²)'],priceCol:['Prix en €','Price in €'],addRow:['+ Ajouter une ligne','+ Add a line'],addCol:['+ Ajouter un choix (couleur, recto verso…)','+ Add an option (colour, both sides…)'],optName:['Nom du choix {0}','Name of option {0}'],stuRow:['Prix étudiant','Student price'],over:['Au-delà de la plus grande taille : prix au m²','Above the largest size: price per m²'],overFrom:['Dès (m²)','From (m²)'],
tax:['Ces prix sont','These prices are'],taxHT:['HT (hors taxes)','HT (without VAT)'],taxTTC:['TTC (prix normal)','TTC (normal price)'],stuQ:['Réduction étudiante (− 25 % dès 20 €)','Student discount (− 25% from 20 €)'],yes:['Oui','Yes'],no:['Non','No'],upTo:['jusqu’à {0} pièces','up to {0} pieces'],minP:['Prix minimum en € (facultatif)','Minimum price in € (optional)'],
save:['Enregistrer','Save'],cancel:['Annuler','Cancel'],del:['Supprimer','Delete'],delSure:['Cliquez encore pour supprimer','Click again to delete'],reset:['Remettre le prix d’origine','Put back the original price'],saved:['Enregistré','Saved'],deleted:['Produit supprimé','Product deleted'],
e_name:['Écrivez le nom du produit en français.','Write the product name in French.'],e_ref:['Cette référence existe déjà. Choisissez-en une autre.','This reference already exists. Choose another one.'],e_ref0:['Écrivez une référence.','Write a reference code.'],e_cat:['Écrivez le nom de la nouvelle catégorie.','Write the name of the new category.'],e_price:['Écrivez au moins un prix.','Write at least one price.'],e_num:['Vérifiez « {0} » : ce n’est pas un nombre.','Check “{0}”: it is not a number.'],e_row:['Chaque ligne doit avoir une quantité.','Each line needs a quantity.'],e_size:['Écrivez la taille comme ceci : 40 x 60.','Write the size like this: 40 x 60.'],e_dup:['La ligne « {0} » est écrite deux fois.','The line “{0}” is there twice.'],e_opt:['Donnez un nom à chaque choix.','Give each option a name.'],e_img:['Cette photo ne peut pas être lue. Essayez un fichier JPG ou PNG.','This photo cannot be read. Try a JPG or PNG file.'],e_save:['Pas enregistré : {0}','Not saved: {0}'],
s_round:['Arrondi des prix','Rounding'],s_round1:['Pour une quantité ou une taille qui n’est pas dans le tarif, le prix monte à l’euro suivant. À partir du montant ci-dessous, il monte au multiple suivant.','For a quantity or size that is not in the list, the price goes up to the next euro. From the amount below, it goes up to the next multiple.'],s_from:['À partir de (€)','From (€)'],s_step:['Arrondir par (€)','Round up by (€)'],s_ex:['Exemple : 82,50 € devient {0}.','Example: 82.50 € becomes {0}.'],s_bak:['Sauvegarde','Backup'],s_bak1:['La sauvegarde contient vos nouveaux produits, vos photos et vos prix modifiés. Gardez-en une copie sur une clé USB.','The backup holds your new products, your photos and your changed prices. Keep a copy on a USB stick.'],s_exp:['Enregistrer une sauvegarde','Save a backup'],s_imp:['Ouvrir une sauvegarde','Open a backup'],s_impOk:['Sauvegarde ouverte : {0} éléments','Backup opened: {0} items'],s_impBad:['Ce fichier n’est pas une sauvegarde PrintWaveo Tarif.','This file is not a PrintWaveo Tarif backup.'],s_dir:['Plusieurs ordinateurs','Several computers'],s_dir1:['Pour avoir les mêmes prix partout, écrivez le même dossier partagé sur chaque ordinateur. Laissez vide pour garder les prix sur cet ordinateur seulement.','To have the same prices everywhere, write the same shared folder on each computer. Leave it empty to keep the prices on this computer only.'],s_dirPh:['par exemple : \\\\ACCUEIL\\Tarif','for example: \\\\ACCUEIL\\Tarif'],s_now:['Dossier utilisé : {0}','Folder in use: {0}'],s_use:['Utiliser ce dossier','Use this folder'],s_dirOk:['Dossier changé','Folder changed'],s_del:['Produits supprimés','Deleted products'],s_rest:['Remettre','Put back'],s_mod:['{0} prix ou produits ajoutés ou modifiés sur cette installation.','{0} prices or products added or changed on this installation.'],s_local:['Version en ligne : vos changements restent seulement dans ce navigateur.','Online version: your changes stay only in this browser.'],
o_open:['Code du responsable','Owner code'],o_open1:['Seul le responsable peut changer les prix. Écrivez le code.','Only the owner can change the prices. Enter the code.'],o_code:['Code','Code'],o_go:['Ouvrir','Open'],
o_new:['Choisissez votre code','Choose your code'],o_new1:['Ce code protège les prix : sans lui, personne ne peut ajouter, changer ou supprimer un prix. Vos employés n’en ont pas besoin pour chercher un prix. Écrivez-le et gardez-le en lieu sûr.','This code protects the prices: without it, nobody can add, change or delete a price. Your workers do not need it to look up a price. Write it down and keep it in a safe place.'],o_new2:['Nouveau code (4 caractères ou plus)','New code (4 characters or more)'],o_rep:['Le même code encore une fois','The same code again'],o_diff:['Les deux codes sont différents.','The two codes are different.'],o_short:['Le code doit avoir au moins 4 caractères.','The code needs at least 4 characters.'],o_bad:['Code incorrect.','Wrong code.'],o_ok:['Code enregistré','Code saved'],o_shared:['Code du dossier partagé','Code of the shared folder'],o_shared1:['Ce dossier a déjà un code du responsable. Écrivez-le.','This folder already has an owner code. Enter it.'],
lock:['Verrouiller','Lock'],locked:['Prix protégés','Prices locked'],s_code:['Code du responsable','Owner code'],s_code1:['Il est demandé avant chaque changement de prix. Il reste ouvert 15 minutes, ou jusqu’à « Verrouiller ».','It is asked before any price change. It stays open for 15 minutes, or until “Lock”.'],s_code2:['Changer le code','Change the code'],
s_site:['Site internet','Website'],s_site1:['Quand vous changez un prix ici, le site www.printwaveo.fr change aussi, en quelques minutes. À faire une seule fois, et sur un seul ordinateur.','When you change a price here, the website www.printwaveo.fr changes too, within a few minutes. To do once, and on one computer only.'],
s_g1:['Cliquez sur « Créer la clé » : la page GitHub s’ouvre, presque remplie. Connectez-vous avec le compte de votre site.','Click “Create the key”: the GitHub page opens, almost filled in. Sign in with the account of your website.'],s_g2:['Sous « Repository access », choisissez « Only select repositories », puis printwaveo-site.','Under “Repository access”, choose “Only select repositories”, then printwaveo-site.'],s_g3:['Tout en bas, cliquez sur « Generate token », puis copiez la clé et collez-la ici. Ne l’envoyez à personne.','At the bottom, click “Generate token”, then copy the key and paste it here. Do not send it to anybody.'],
s_mk:['Créer la clé','Create the key'],s_key:['Clé GitHub','GitHub key'],s_con:['Connecter le site','Connect the website'],s_dis:['Déconnecter le site','Disconnect the website'],s_dis2:['Cliquez encore pour déconnecter','Click again to disconnect'],s_send:['Envoyer maintenant','Send now'],s_conOk:['Site connecté','Website connected'],s_disOk:['Site déconnecté','Website disconnected'],s_no:['Écrivez la clé d’abord.','Paste the key first.'],
w_ok:['Le site a les mêmes prix que ce logiciel.','The website has the same prices as this software.'],w_ok1:['Dernier envoi : {0}.','Last sent: {0}.'],w_soon:['Des prix ont changé. Le site sera à jour dans quelques minutes.','Prices have changed. The website will be up to date in a few minutes.'],w_send:['Envoi vers le site…','Sending to the website…'],w_wait:['Pas encore envoyé : {0}. Le logiciel réessaie tout seul.','Not sent yet: {0}. The software tries again by itself.'],w_key:['Le site n’est plus mis à jour : {0}. Créez une nouvelle clé.','The website is no longer updated: {0}. Create a new key.'],w_bad:['Le site n’est pas mis à jour : {0}','The website is not updated: {0}'],w_until:['La clé marche jusqu’au {0}.','The key works until {0}.'],w_end:['La clé s’arrête le {0}. Créez-en une nouvelle avant cette date.','The key stops on {0}. Create a new one before that date.'],
b_ok:['Site à jour','Website up to date'],b_soon:['Site : bientôt à jour','Website: updating soon'],b_send:['Site : envoi…','Website: sending…'],b_wait:['Site : pas de connexion','Website: no connection'],b_key:['Site : clé à refaire','Website: new key needed'],b_bad:['Site : problème','Website: problem'],savedSite:['Enregistré. Le site sera à jour dans quelques minutes.','Saved. The website will be up to date in a few minutes.'],

a_t:['Connexion','Sign in'],a_u:['Identifiant','Username'],a_p:['Mot de passe','Password'],a_go:['Se connecter','Sign in'],a_first:['Première fois ? J’ai un code','First time? I have a code'],a_have:['J’ai déjà un mot de passe','I already have a password'],a_code:['Code reçu','Code received'],a_nu:['Choisissez un identifiant (par exemple votre prénom)','Choose a username (your first name, for example)'],a_np:['Choisissez un mot de passe (8 caractères ou plus)','Choose a password (8 characters or more)'],a_mk:['Créer mon accès','Create my access'],a_short:['Le mot de passe doit avoir au moins 8 caractères.','The password needs at least 8 characters.'],a_empty:['Remplissez toutes les cases.','Fill in every box.'],a_bad:['Identifiant ou mot de passe incorrect.','Wrong username or password.'],a_badc:['Code incorrect ou déjà utilisé.','Wrong code, or already used.'],a_net:['Pas de connexion internet.','No internet connection.'],a_hi:['Bonjour {0}','Hello {0}'],a_out:['Se déconnecter','Sign out'],
c_acc:['Mon accès','My access'],c_acc1:['Vous êtes connecté : {0}. Ont aussi un accès : {1}.','You are signed in: {0}. Also have access: {1}.'],c_acc0:['Vous êtes connecté : {0}.','You are signed in: {0}.'],c_pw:['Changer mon mot de passe','Change my password'],c_inv:['Ajouter une personne','Add a person'],c_inv1:['Code à donner à cette personne, valable 7 jours : {0}. Elle ouvre l’application et touche « Première fois ».','Code for this person, valid for 7 days: {0}. They open the app and tap “First time”.'],c_old:['Mot de passe actuel','Current password'],c_new:['Nouveau mot de passe (8 caractères ou plus)','New password (8 characters or more)'],c_pwok:['Mot de passe changé','Password changed'],
c_site:['Le site prend les prix directement ici. Un prix changé est visible en moins d’une minute.','The website takes its prices directly from here. A changed price shows in less than a minute.'],c_see:['Voir la boutique','See the shop'],
c_sh:['Shopify','Shopify'],c_sh0:['Reliez Shopify une seule fois : ensuite, un prix changé ici change aussi sur Shopify (prix pour 1 pièce, TTC).','Connect Shopify once: after that, a price changed here also changes on Shopify (price for 1 piece, with VAT).'],c_shs:['Adresse de la boutique','Store address'],c_shi:['Client ID','Client ID'],c_shk:['Client secret','Client secret'],c_shgo:['Relier Shopify','Connect Shopify'],c_shok:['Shopify a les mêmes prix ({0} prix vérifiés, le {1}).','Shopify has the same prices ({0} prices checked, {1}).'],c_shbad:['Shopify n’est pas à jour : {0}','Shopify is not up to date: {0}'],c_shnow:['Vérifier maintenant','Check now'],c_shoff:['Déconnecter Shopify','Disconnect Shopify'],c_shyes:['Shopify relié','Shopify connected'],
c_log:['Derniers changements','Latest changes'],l_change:['a changé','changed'],l_ajoute:['a ajouté','added'],l_supprime:['a supprimé','deleted'],l_origine:['a remis le prix d’origine de','put back the original price of'],l_sauvegarde:['a ouvert une sauvegarde','opened a backup'],
off:['Pas de connexion : prix du {0}. Vous pouvez chercher un prix, mais pas le changer.','No connection: prices of {0}. You can look up a price, but not change it.'],inst:['Pour installer l’application : touchez Partager, puis « Sur l’écran d’accueil ».','To install the app: tap Share, then “Add to Home Screen”.'],savedAll:['Enregistré. Le site change aussi.','Saved. The website changes too.'],
stop:['Le programme est arrêté. Fermez cette fenêtre et ouvrez-le de nouveau.','The program has stopped. Close this window and open it again.']};
const t=(k,...a)=>{let s=W[k][lang==='fr'?0:1];a.forEach((v,i)=>s=s.replaceAll('{'+i+'}',v));return s};
const src=u=>u&&u.startsWith('u/')?API+'/'+u:u;
const nm=o=>(lang==='en'&&o.en)||o.fr||'',ds=o=>(lang==='en'&&o.den)||o.dfr||'';
const nf=(v,d)=>v.toLocaleString(lang==='fr'?'fr-FR':'en-GB',{minimumFractionDigits:d,maximumFractionDigits:d}).replace(/\u202f/g,'\u00a0');
const int=v=>nf(v,0),eur=v=>nf(v,Math.abs(v-Math.round(v))<.005?0:2)+'\u00a0€',m2=v=>v.toLocaleString(lang==='fr'?'fr-FR':'en-GB',{maximumFractionDigits:2});
const eu3=v=>{const d=Math.abs(v*100-Math.round(v*100))<1e-6?(Math.abs(v-Math.round(v))<1e-9?0:2):3;return nf(v,d)+'\u00a0€'};
const tax=P=>t(P.ttc?'TTC':'HT');
const un=(P,n)=>{const u=(lang==='en'?P.uen:P.ufr)||(lang==='en'?'piece':'pièce');if(n<2||/[sx²V0-9]$/.test(u)||/^\d|de \d|of \d/.test(u))return u==='box'&&n>1?'boxes':u;return u==='copy'?'copies':/eau$/.test(u)?u+'x':u+'s'};
const sz=s=>s.replace('x',' x ');
const pill=(txt,on,attr)=>`<button ${attr} class="${on?'on':''}" aria-pressed="${!!on}">${h(txt)}</button>`;
let toastT;const toast=s=>{const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2600)};

/* ---------- data: price list + changes made in the shop ---------- */
const BASE=new Map(B.products.map(p=>[p.ref,p]));let over={},prods=[],cats=[],srv=null,stamp='';
const HX={'Content-Type':'application/json'};const tok=v=>{v===undefined||(v?mem('token',v):(()=>{try{localStorage.removeItem('pw-token')}catch(e){}})());const k=v===undefined?mem('token'):v;k?HX.Authorization='Bearer '+k:delete HX.Authorization};tok();let owner=false,ownerAt=0;
async function api(path,body){
  let r;try{r=await fetch(API+'/'+path,{method:body===undefined?'GET':'POST',headers:body===undefined?{...(HX.Authorization?{Authorization:HX.Authorization}:{})}:HX,body:body===undefined?undefined:JSON.stringify(body)})}catch(e){const x=Error(t('a_net'));x.net=true;throw x}
  if(r.status===401){owner=false;tok(null);bar();if(await gate())return api(path,body);throw Error(t('locked'))}
  if(!r.ok){const m=(await r.text()).trim(),e=Error(/^identifiant ou/.test(m)?t('a_bad'):/^code incorrect/.test(m)?t('a_badc'):m||r.status);e.status=r.status;throw e}return r.json()}
/* ---------- username and password: everybody reads, only these people change ---------- */
// the password itself never leaves the phone: only a key made from it
async function key(name,pw){const e=new TextEncoder(),n=name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),k=await crypto.subtle.importKey('raw',e.encode(pw.normalize('NFC')),'PBKDF2',false,['deriveBits']),b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('printwaveo-tarif:'+n),iterations:600000},k,256);return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
let pinDone=null,first=false,userName=mem('user')||'';
function sign(start){ // start: the first screen of the app
  const E=$('#pin');return new Promise(done=>{
    pinDone=v=>{pinDone=null;E.close();E.innerHTML='';E.className='';done(v)};
    const draw=()=>{
      E.className=start?'start':'';
      E.innerHTML=`<form class="db" method="dialog">${start?'<img class="biglogo" src="logo.webp" alt="PrintWaveo">':''}<h2>${t('a_t')}</h2>
      ${first?`<label class="lb" for="a_c">${t('a_code')}</label><input class="i" id="a_c" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false">`:''}
      <label class="lb" for="a_u">${t(first?'a_nu':'a_u')}</label><input class="i" id="a_u" name="username" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" value="${h(userName)}">
      <label class="lb" for="a_p">${t(first?'a_np':'a_p')}</label><input class="i" id="a_p" name="password" type="password" autocomplete="${first?'new-password':'current-password'}">
      <p class="err" id="perr" role="alert" hidden></p><button class="btn blue wide" type="submit" data-pin>${t(first?'a_mk':'a_go')}</button>
      <button class="lk" type="button" data-first>${t(first?'a_have':'a_first')}</button>${start?'':`<button class="lk" type="button" data-pinx>${t('cancel')}</button>`}</form>`;
      E.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=E.querySelector('[data-pin]'),x=$('#perr'),u=$('#a_u').value.trim(),p=$('#a_p').value,c=first?$('#a_c').value.trim():'';x.hidden=true;
        let m=!u||!p||(first&&!c)?t('a_empty'):first&&[...p].length<8?t('a_short'):'';
        if(!m){b.disabled=true;try{const r=await api(first?'api/join':'api/login',{user:u,key:await key(u,p),code:c});userName=u;mem('user',u);tok(r.token);owner=true;first=false;if(srv)srv=await api('api/data');bar()}catch(e){m=e.message}b.disabled=false}
        if(m){x.textContent=m;x.hidden=false}else if(pinDone)pinDone(true)};
      E.querySelector('[data-first]').onclick=()=>{userName=$('#a_u').value;first=!first;draw();$(first?'#a_c':'#a_u').focus()};
    };
    draw();E.showModal();if(!start)$(userName?'#a_p':'#a_u').focus();
  });
}
let gating=null;
function gate(){return owner?Promise.resolve(true):gating||(gating=sign(false).finally(()=>gating=null))}
async function lockNow(){try{await fetch(API+'/api/logout',{method:'POST',headers:HX,body:'{}'})}catch(e){}owner=false;tok(null);if(D.open)shut();bar();sign(true)}
const SITE=()=>srv&&srv.site&&srv.site.on?srv.site:null;
function bar(){$('#lock').hidden=owner;$('#lock').textContent=t('a_go');$('#new').hidden=!owner&&!!window.PW_VIEW;$('#site').hidden=true;const f=$('#off');f.hidden=!srv||!srv.off;if(!f.hidden)f.textContent=t('off',new Date(srv.off).toLocaleString(lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}))}
const day=d=>new Date(d.slice(0,10)+'T12:00:00');
function siteLine(){const s=SITE();if(!s)return'';const u=s.until?(day(s.until)-new Date())/864e5:999,at=s.at?new Date(s.at).toLocaleString(lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}):'';
  return`<p class="${['key','bad'].includes(s.state)?'err':''}"><b>${h(t('w_'+s.state,s.msg||''))}</b>${s.state==='ok'&&at?' '+h(t('w_ok1',at)):''}</p>${s.until&&s.state!=='key'?`<p>${h(t(u<22?'w_end':'w_until',fdate(s.until)))}</p>`:''}`}
function build(){
  cats=[...B.cats.map(c=>({...c})),...Object.entries(over).filter(([k])=>k.startsWith('c/')).map(([,c])=>c)];
  const m=new Map(BASE);for(const[k,v]of Object.entries(over))if(k.startsWith('p/')){const r=k.slice(2);v.del?m.delete(r):m.set(r,v)}
  const ci=Object.fromEntries(cats.map((c,i)=>[c.id,i]));
  prods=[...m.values()].map((p,i)=>({...p,_i:i,_new:!BASE.has(p.ref),_mod:!!over['p/'+p.ref]})).sort((a,b)=>(ci[a.cat]??99)-(ci[b.cat]??99)||a._i-b._i);
  prods.forEach(index);
  const s=over['s']||{};Calc.R.from=s.from??30;Calc.R.step=s.step??5;
}
async function load(){
  try{const d=await api('api/data');srv=d;over=d.data||{};stamp=d.stamp;owner=!!d.owner;if(!owner&&HX.Authorization)tok(null);mem('last',JSON.stringify({at:Date.now(),data:over}))}
  catch(e){let l=null;try{l=JSON.parse(mem('last')||'null')}catch(x){}if(srv&&!srv.off&&!e.net)throw e;srv={off:l?l.at:Date.now(),data:{}};over=l?l.data:{};stamp='';owner=owner||!!HX.Authorization}
  build();
}
// one change = one key, so two computers do not erase each other's work
async function put(ch){
  if(srv){const d=await api('api/set',ch);srv=d;over=d.data;stamp=d.stamp;mem('last',JSON.stringify({at:Date.now(),data:over}))}
  else{const n={...over};for(const[k,v]of Object.entries(ch))v===null?delete n[k]:n[k]=v;try{localStorage.setItem('pw-data',JSON.stringify(n))}catch(e){throw Error(lang==='fr'?'mémoire du navigateur pleine':'browser storage is full')}over=n}
  build();
}
const find=r=>prods.find(p=>p.ref===r);

/* ---------- search, French and English ---------- */
const norm=s=>String(s||'').toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' ').replace(/[^a-z0-9.,²]+/g,' ').trim();
const STOP=new Set('de du des d la le les l un une et a au aux en pour avec sur the of for with and an in on prix price tarif combien how much many is what cost coute svp please je veux want voudrais i need cm ex exemplaires pieces piece pcs'.split(' '));
const SYN={plastifie:'pellicule',plastifiee:'pellicule',plastifiees:'pellicule',pelliculee:'pellicule',pelliculees:'pellicule',laminate:'laminated',rv:'verso',nb:'noir',bw:'black',colour:'couleur',color:'couleur',tee:'t-shirt',tshirts:'tshirt',visting:'visiting',buisness:'business',buissness:'business',flayer:'flyer',flayers:'flyer',hoodies:'hoodie'};
const stem=w=>w.length>3?w.replace(/(s|x)$/,''):w;
const toks=s=>norm(s).split(' ').filter(Boolean).map(stem);
function index(p){const c=cats.find(c=>c.id===p.cat);p._f=[[10,toks(p.fr+' '+(p.en||''))],[6,toks(p.kw||'')],[4,toks(c?c.fr+' '+c.en:'')],[2,toks((p.dfr||'')+' '+(p.den||''))],[3,p.cols.flatMap(c=>toks(c.fr+' '+(c.en||'')))]];p._n=norm(p.fr+' | '+(p.en||''));p._o=p.cols.map(c=>new Set(toks(c.fr+' '+(c.en||''))))}
function lev(a,b,m){if(Math.abs(a.length-b.length)>m)return 9;let r=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=r[0]++;for(let j=1;j<=b.length;j++){const x=r[j];r[j]=Math.min(r[j]+1,r[j-1]+1,p+(a[i-1]!==b[j-1]));p=x}}return r[b.length]}
function hit(w,T){let b=0;for(const x of T){if(x===w)return 1;if(x.startsWith(w)&&w.length>1)b=Math.max(b,.8);else if(w.length>3&&x.includes(w))b=Math.max(b,.5);else if(w.length>4&&!/\d/.test(w)&&lev(w,x,w.length>7?2:1)<=(w.length>7?2:1))b=Math.max(b,.42)}return b}
function parse(s){
  let q=' '+s.toLowerCase().replace(/,(?=\d)/g,'.')+' ',o={raw:s.trim()};
  const z=q.match(/(\d+(?:\.\d+)?)\s*(cm|m|mm)?\s*[x×*]\s*(\d+(?:\.\d+)?)\s*(cm|mm|m)?(?![a-z0-9])/);
  if(z){const u=z[4]||z[2]||'cm',k=u==='m'?100:u==='mm'?.1:1;o.w=+(z[1]*k).toFixed(1);o.h=+(z[3]*k).toFixed(1);o.sz=norm(z[0]);q=q.replace(z[0],' ')}
  const n=q.match(/(?<![a-z0-9.\-])(\d{1,3}(?: \d{3})+|\d+)(?![a-z0-9.]|\s*(?:cm|mm|ml|cl|m2|m²|g|gr|pages?|volets|jours?|days?|plis?|folds?|h|heures?|hours?)(?![a-z]))/);
  if(n){o.qty=Math.min(1e6,+n[1].replace(/ /g,''));o.nq=n[1];q=q.replace(n[0],' ')}
  o.w_=norm(q).split(' ').filter(w=>w&&!STOP.has(w)).map(w=>stem(SYN[w]||w)).flatMap(w=>w.split('-'));
  return o;
}
function search(s){
  const o=parse(s),ref=s.trim().toUpperCase().replace(/\s+/g,'-'),out=[];
  if(!o.w_.length&&!o.sz&&o.qty===undefined)return{o,list:prods.map(p=>({p,s:0}))};
  const run=and=>{for(const p of prods){let sc=0,miss=0;
    for(const w of o.w_){let b=0;for(const[k,T]of p._f)b=Math.max(b,k*hit(w,T));b?sc+=b:miss++}
    if(and?miss:miss>=o.w_.length&&o.w_.length)continue;
    if(o.w_.length&&p._n.split(' | ').some(n=>n.startsWith(o.w_.join(' '))))sc+=6;
    if(o.sz&&p._n.includes(o.sz.replace(/ (cm|m|mm)$/,'')))sc+=30;else if(o.sz&&(p.type==='taille'||p.type==='m2'))sc+=9;
    if(o.nq&&(p.type==='fixe')&&p._n.split(/[ |]+/).includes(o.nq))sc+=8;
    if(!o.w_.length&&o.sz&&sc===0)continue;
    out.push({p,s:sc-miss*8})}};
  const ex=prods.filter(p=>p.ref===ref||(ref.length>3&&p.ref.startsWith(ref)&&/-\d/.test(ref)));
  if(ex.length)return{o:{raw:o.raw,w_:[]},list:ex.map(p=>({p,s:99}))};
  run(true);if(!out.length)run(false);
  out.sort((a,b)=>b.s-a.s);const top=out.length?out[0].s:0;
  return{o,list:out.filter(x=>x.s>=top*.45||o.w_.length===0)};
}
// what the typed text already says about this product
function preset(p,o){
  const x={ref:p.ref,opt:0,qty:p.rows.length&&p.type==='lot'?p.rows[0]:p.type==='unite'?p.rows[0]:1};
  if(o){
    let best=0;p._o.forEach((S,i)=>{let n=0;for(const w of o.w_)if(S.has(w)||[...S].some(y=>w.length>3&&y.startsWith(w)))n++;const v=n*10-S.size;if(n&&(best===0||v>best)){best=v;x.opt=i}});
    if(o.qty&&!(p.type==='fixe'&&p._n.split(/[ |]+/).includes(o.nq)))x.qty=p.type==='fixe'&&o.qty>5?1:Math.max(1,o.qty);else if(o.raw&&p.type==='unite'&&p.rows[0]<2)x.qty=1;
    if(o.w){x.w=o.w;x.h=o.h}
  }
  if(p.type==='taille'&&!x.w)[x.w,x.h]=p.rows[0].split('x').map(Number);
  if(p.type==='m2'&&!x.w){x.w=100;x.h=100}
  return x;
}

/* ---------- product list ---------- */
let cat='',cur=null,cart=[],client='std',open=false,res={o:null,list:[]};
try{cart=JSON.parse(sessionStorage.getItem('pw-cart')||'[]')}catch(e){}
const ph=(p,c='')=>`<div class="ph ${c}" ${p.img?`style="background-image:url('${h(src(p.img))}')"`:''}>${p.img?'':h(p.ref)}</div>`;
function hint(p,o){
  const x=preset(p,o);
  if(o&&(o.qty||o.w)){const r=Calc.total([{P:p,...x}],'std'),l=r.lines[0];if(l.quote)return t('quote');if(!l.need){const s=(l.from?t('from')+' ':'')+eur(l.say)+' '+tax(p);const a=p.type==='taille'||p.type==='m2'?`${m2(x.w)} x ${m2(x.h)} cm${x.qty>1?' × '+int(x.qty):''}`:p.type==='fixe'&&x.qty===1?'':`${int(x.qty)} ${un(p,x.qty)}`;return h((a?a+' : ':'')+s)}}
  const v=p.p.map(r=>r[x.opt]).filter(v=>v!=null);if(!v.length)return t('quote');
  if(p.type==='lot'){const i=p.p.findIndex(r=>r[x.opt]!=null);return h(`${int(p.rows[i])} ${un(p,p.rows[i])} : ${eur(p.p[i][x.opt])} ${tax(p)}`)}
  if(p.type==='taille')return h(`${t('from')} ${eur(Math.min(...v))} ${tax(p)}`);
  if(p.type==='m2')return h(`${p.from?t('from')+' ':''}${eur(v[0])} ${tax(p)} ${t('perM2')}`);
  const s=`${eur(v[0])} ${tax(p)}`;return h((p.from?t('from')+' ':'')+s+(p.type==='unite'&&!p.from?' '+t('per',un(p,1)):''));
}
const card=(p,o)=>`<button class="card ${cur&&cur.ref===p.ref?'on':''}" data-r="${h(p.ref)}">${ph(p)}<div class="t"><small><span>${h(p.ref)}</span>${p._new?`<span class="tag">${lang==='fr'?'Ajouté':'Added'}</span>`:p._mod?`<span class="tag">${lang==='fr'?'Modifié':'Changed'}</span>`:''}</small><b>${h(nm(p))}</b><span class="pr">${hint(p,o)}</span></div></button>`;
function list(){
  const s=$('#q').value;$('#qx').hidden=!s;res=search(s);let L=res.list,o=s.trim()?res.o:null,H='';
  if(cat&&!s.trim())L=L.filter(x=>x.p.cat===cat);
  if(s.trim()){H=L.length?`<p class="info">${L.length===1?t('found1'):t('found',L.length)}</p><div class="grid">${L.map(x=>card(x.p,o)).join('')}</div>`:`<p class="info"><b>${h(t('none',s.trim()))}</b><br>${t('noneTip')}</p><button class="btn blue" data-new>${t('add')}</button>`}
  else for(const c of cats){const l=L.filter(x=>x.p.cat===c.id);if(l.length)H+=`<h2>${h(nm(c))}</h2><div class="grid">${l.map(x=>card(x.p,null)).join('')}</div>`}
  $('#list').innerHTML=H;
}
function nav(){$('#cats').innerHTML=`<button data-c="" class="${cat?'':'on'}">${t('all')}<span>${prods.length}</span></button>`+cats.map(c=>{const n=prods.filter(p=>p.cat===c.id).length;return n?`<button data-c="${h(c.id)}" class="${cat===c.id?'on':''}">${h(nm(c))}<span>${n}</span></button>`:''}).join('')}

/* ---------- price of one product ---------- */
const proOn=()=>new Date()<new Date('2027-02-01T00:00:00');
const fdate=d=>new Date(d+'T12:00:00').toLocaleDateString(lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',year:'numeric'});
function why(p,l){
  const n=un(p,2),ex=Math.abs(l.exact-l.list)>.004,rd=ex?' '+t('w_round',eur(l.exact),eur(l.list)):'';let s='';
  if(l.why==='same')s=t('w_same',int(l.at),un(p,l.at));
  else if(l.why==='between')s=ex?t('w_between',int(l.a[0]),int(l.b[0]),n,eur(l.exact),eur(l.list)):t('w_between0',int(l.a[0]),int(l.b[0]),n);
  else if(l.why==='above')s=t('w_above',int(l.at),n)+rd;
  else if(l.why==='size')s=t('w_size',m2(l.area))+rd;
  else if(l.why==='size-min')s=t('w_smin',sz(l.at));
  else if(l.why==='size-over')s=t('w_sover',m2(l.area))+rd;
  else if(l.why==='min')s=t('w_min');
  else if(p.type==='m2')s=(l.why==='same-m2'?t('w_m2min',m2(l.area),m2(l.at)):t('w_m2',m2(l.area),eur(l.each)))+rd;
  else s=t('w_list')+rd;
  if(p.first&&l.q>0)s+=' '+t('w_first',eur(p.first));
  return s;
}
function tip(p,x,l){
  if(l.why==='same'&&l.at>l.q)return t('tipSame',int(l.at),un(p,l.at));
  if((p.type==='lot'||p.type==='unite')&&!p.ttc){const i=p.rows.findIndex(r=>r>l.q);if(i>0&&p.p[i][x.opt]!=null){const n=Calc.line(p,{...x,qty:p.rows[i]});if(n.say>l.list&&n.say-l.list<=Math.max(5,l.list*.45))return t('tipNext',eur(n.say-l.list),int(p.rows[i]),un(p,p.rows[i]))}}
  return '';
}
function calc(keep){
  const p=cur&&find(cur.ref),E=$('#calc');document.body.classList.toggle('det',!!p);
  if(!p){cur=null;const ex=lang==='fr'?['carte de visite recto verso 150','mug 13','bâche 150 x 250','photocopie couleur 60','magnet']:['business card both sides 150','mug 13','banner 150 x 250','colour photocopy 60','key ring 25'];E.innerHTML=`<div class="empty"><h2>${t('eh')}</h2><p>${t('ep')}</p><p style="margin-top:16px"><b>${t('ex')}</b></p>${ex.map(e=>`<button data-ex="${h(e)}">${h(e)}</button>`).join('')}</div>`;return}
  const x=cur;x.opt=Math.min(x.opt||0,p.cols.length-1);
  if(!keep){
    const f=[];
    if(p.cols.length>1)f.push(`<div class="f"><span class="lb">${t('opt')}</span><div class="seg" id="opts"></div></div>`);
    const Q=`<div class="f"><label for="n">${p.type==='taille'||p.type==='m2'?t('pcs'):(p.ufr==='page'?t('qtyPage'):t('qty'))}</label><div class="num"><button data-d="-1" aria-label="-">−</button><input class="n" id="n" inputmode="numeric" value="${x.qty}"><button data-d="1" aria-label="+">+</button></div></div>`;
    if(p.type==='taille'||p.type==='m2')f.push(`<div class="row tight"><div class="f"><span class="lb">${t('size')}</span><div class="num"><input class="n" id="w" aria-label="L" inputmode="decimal" value="${x.w??''}"> x <input class="n" id="hh" aria-label="H" inputmode="decimal" value="${x.h??''}"></div></div>${Q}</div>`);else f.push(Q);
    f.push(`<div class="f"><span class="lb">${t('client')}</span><div class="seg s" id="cli"></div></div>`);
    E.innerHTML=`<button class="back" data-back>${t('back')}</button><div class="hd">${ph(p)}<div><span class="ref">${h(p.ref)}</span><h1>${h(nm(p))}</h1><p>${h(ds(p))}</p></div></div>${f.join('')}<div id="out"></div>`;E.scrollTop=0;
  }
  const o=$('#opts');if(o)o.innerHTML=p.cols.map((c,i)=>pill(nm(c),i===x.opt,`data-o="${i}"`)).join('');
  $('#cli').innerHTML=pill(t('std'),client==='std','data-k="std"')+pill(t('stu'),client==='stu','data-k="stu"')+(proOn()?pill(t('pro')+' − 10 %',client==='pro','data-k="pro"'):'');
  const T=Calc.total([{P:p,...x}],client),l=T.lines[0];let H='';
  if(l.quote)H=`<div class="price"><span class="k">${t('say')}</span><div class="big"><strong>${t('quote')}</strong></div><p class="why">${t('quoteWhy')}</p></div>`;
  else if(l.need)H=`<div class="price"><p class="why"><b>${t('need')}</b></p></div>`;
  else{
    const big=p.ttc?T.ttc:T.ht,e=big/l.q,each=l.q>1&&p.type!=='fixe'?t('each',eu3(Math.round(e*1000)/1000),t('per',un(p.type==='m2'||p.type==='taille'?{}:p,1))):'';
    H=`<div class="price"><span class="k">${t('say')}</span><div class="big"><strong>${l.from?`<small>${t('from')} </small>`:''}${eur(big)}<small>${tax(p)}</small></strong>${p.ttc?'':`<span class="tt">${eur(T.ttc)} ${t('TTC')}</span>`}</div><p class="why">${h(why(p,l))}${each?' '+h(each.charAt(0).toUpperCase()+each.slice(1))+'.':''}</p>${l.disc?`<p class="why"><b>${h(t('d_'+l.disc,eur(l.list)))}</b></p>`:''}</div>`;
    const tp=tip(p,x,l);if(tp)H+=`<p class="tip">${h(tp)}</p>`;
    if(T.note&&client!=='std')H+=`<p class="tip w">${h(t('n_'+T.note))}</p>`;
    if(T.mino)H+=`<p class="tip w">${h(t('mino',eur(T.mino),eur(l.say)))}</p>`;
    if(l.wide)H+=`<p class="tip w">${h(t('wide',l.wide))}</p>`;
    if(p.off&&new Date()<new Date(p.off.until+'T23:59:59'))H+=`<p class="tip">${h(t('offer',fdate(p.off.until)))} ${h(nm(p.off))}</p>`;
    if(p.sep)H+=`<p class="tip">${h(t('sep',eur(p.sep),eur(p.sep-p.p[0][0])))}</p>`;
  }
  if(!l.need)H+=`<div class="acts"><button class="btn blue" data-add>${t('toCart')}</button><button class="btn line" data-copy>${t('copy')}</button></div>`;
  H+=table(p,x)+((lang==='en'?p.nen||p.nfr:p.nfr)?`<p class="note">${h(lang==='en'?p.nen||p.nfr:p.nfr)}</p>`:'')+`<button class="lk" data-edit>${t('edit')}</button>`;
  $('#out').innerHTML=H;
}
function table(p,x){
  if(p.type==='fixe'&&p.cols.length<2)return'';
  const rows=p.rows.map((r,i)=>[r,p.p[i]]),n=rows.length;
  const lab=(r,i)=>p.type==='taille'?sz(r)+' cm':p.type==='lot'?int(r):p.type==='fixe'?'':i===n-1?(n===1?(p.type==='m2'?'1 m²':'1'):int(r)+(p.type==='m2'?' m²':'')+t('more')):(p.type==='m2'?(r||1)+' m²':r===rows[i+1][0]-1?int(r):int(r)+' – '+int(rows[i+1][0]-1));
  let k=-1;if(p.type==='taille')k=rows.findIndex(([r])=>{const[a,b]=r.split('x').map(Number);return a===x.w&&b===x.h||a===x.h&&b===x.w});else if(p.type==='lot')k=rows.findIndex(([r])=>r===x.qty);else if(p.type==='m2'){const s=x.w*x.h/1e4*x.qty;rows.forEach(([r],i)=>{if(s>=r)k=i})}else rows.forEach(([r],i)=>{if(x.qty>=r)k=i});
  if(p.type==='fixe')k=0;
  return `<table class="p"><tr><th>${p.type==='taille'?t('c_taille'):p.type==='m2'?'m²':p.type==='fixe'?'':t('qty')}</th>${p.cols.map((c,i)=>`<th>${p.cols.length>1?h(nm(c)):p.type==='lot'?h(tax(p)):h(p.type==='m2'?tax(p)+' '+t('perM2'):p.type==='taille'?tax(p):tax(p)+' '+t('per',un(p,1)))}</th>`).join('')}</tr>${rows.map(([r,v],i)=>`<tr><td>${lab(r,i)}</td>${v.map((q,j)=>`<td>${q==null?'–':`<button data-t="${i},${j}" class="${i===k&&j===x.opt?'on':''}">${eur(q)}</button>`}</td>`).join('')}</tr>`).join('')}</table>`;
}
function pick(ref,o,focus){const p=find(ref);if(!p)return;cur=preset(p,o);if(open){open=false;drawCart()}calc();document.querySelectorAll('.card.on').forEach(e=>e.classList.remove('on'));const c=[...document.querySelectorAll('.card')].find(e=>e.dataset.r===ref);if(c)c.classList.add('on');if(focus&&innerWidth>900){const n=$('#n');n&&(n.focus(),n.select())}}

/* ---------- client total ---------- */
const keep=()=>{try{sessionStorage.setItem('pw-cart',JSON.stringify(cart))}catch(e){}};
const lineTxt=(p,x)=>[p.cols.length>1?nm(p.cols[Math.min(x.opt,p.cols.length-1)]):'',p.type==='taille'||p.type==='m2'?`${m2(x.w)} x ${m2(x.h)} cm`:'',p.type==='fixe'&&x.qty===1?'':`${int(x.qty)} ${un(p.type==='m2'||p.type==='taille'?{}:p,x.qty)}`].filter(Boolean).join(', ');
function cartT(){cart=cart.filter(x=>find(x.ref));return Calc.total(cart.map(x=>({P:find(x.ref),...x})),client)}
function drawCart(){
  const E=$('#cart');if(!cart.length){E.innerHTML=`<div class="cb" style="color:var(--mute)">${t('cartE')}</div>`;open=false;return}
  const T=cartT();
  let H=`<button class="cb" data-open aria-expanded="${open}">${t('cart')} <em>${cart.length}</em><i>${eur(T.ttc)} ${t('TTC')} ${open?'▾':'▴'}</i></button>`;
  if(open){H+=`<div class="cl">${T.lines.map((l,i)=>`<div><span>${h(nm(l.P))}<small>${h(lineTxt(l.P,cart[i]))}</small></span><b>${l.quote?t('quote'):(l.from?t('from')+' ':'')+eur(l.say)+' '+tax(l.P)}</b><button class="x" data-rm="${i}" aria-label="${t('del')}">×</button></div>`).join('')}</div><div class="ct">${client!=='std'?`<p><b>${t(client)}</b><span>${T.note?h(t('n_'+T.note)):''}</span></p>`:''}${T.mino?`<p>${h(t('mino2',eur(T.mino)))}</p>`:''}${T.quotes?`<p>${t('qn',T.quotes)}</p>`:''}<p><span>${t('tht')}</span><b>${eur(T.ht)}</b></p><p><span>${t('tva')}</span><b>${eur(T.tva)}</b></p><p class="tot"><span>${t('ttc')}</span><span>${eur(T.ttc)}</span></p><div class="acts"><button class="btn blue" data-newc>${t('newc')}</button><button class="btn line" data-copyall>${t('copy')}</button></div></div>`}
  E.innerHTML=H;
}
async function copy(s){try{await navigator.clipboard.writeText(s)}catch(e){const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()}toast(t('copied'))}
const money=(l,T)=>l.quote?t('quote'):l.P.ttc?`${eur(l.say)} ${t('TTC')}`:`${eur(l.say)} ${t('HT')}`;

/* ---------- windows: product form and settings ---------- */
const D=$('#dlg');let F=null;
const shut=()=>{D.close();F=null};
const nextRef=c=>{const k=(cats.find(x=>x.id===c)||{}).code||'NP';let n=1;const all=new Set([...BASE.keys(),...prods.map(p=>p.ref),...Object.keys(over).filter(x=>x.startsWith('p/')).map(x=>x.slice(2))]);while(all.has(`${k}-${String(n).padStart(2,'0')}`))n++;return`${k}-${String(n).padStart(2,'0')}`};
function form(ref){
  const p=ref&&find(ref);
  if(p){const c=JSON.parse(JSON.stringify(BASEless(p)));F={ref,p:c,isNew:false}}
  else{const c=cat||(res.list[0]&&$('#q').value.trim()?res.list[0].p.cat:cats[0].id);F={isNew:true,auto:true,p:{ref:nextRef(c),cat:c,fr:'',en:'',dfr:'',kw:'',type:'unite',ttc:false,rows:[1,10,50],cols:[{fr:'Prix',en:'Price'}],p:[[''],[''],['']],ufr:'pièce',uen:'piece',stu:49}}}
  F.p.p=F.p.p.map(r=>r.map(v=>v==null?'':String(v).replace('.',',')));F.p.rows=F.p.rows.map(r=>F.p.type==='taille'?sz(String(r)):String(r).replace('.',','));
  if(F.p.sp)F.p.sp=F.p.sp.map(v=>String(v).replace('.',','));if(F.p.over)F.p.over=F.p.over.map(r=>r.map(v=>String(v).replace('.',',')));
  drawForm();D.showModal();D.scrollTop=0;if(!F.isNew&&innerWidth<=900){const s=[...D.querySelectorAll('.sec')][1];if(s)D.scrollTop=s.offsetTop-70}if(F.isNew&&innerWidth>900)$('#f_fr').focus();
}
const BASEless=p=>Object.fromEntries(Object.entries(p).filter(([k])=>k[0]!=='_'));
function grab(){ // read the fields into F
  const v=id=>{const e=$('#'+id);return e?e.value:undefined},p=F.p;
  for(const[k,id]of[['fr','f_fr'],['en','f_en'],['kw','f_kw'],['ref','f_ref'],['min','f_min']])if(v(id)!==undefined)p[k]=v(id);
  if(v('f_d')!==undefined)p[lang==='en'&&p.den!==undefined?'den':'dfr']=v('f_d');
  if(v('f_cn')!==undefined)F.catName=v('f_cn');if(v('f_sm')!==undefined)F.stuMax=v('f_sm');
  D.querySelectorAll('[data-cell]').forEach(e=>{const[a,b]=e.dataset.cell.split(',').map(Number);p.p[a][b]=e.value});
  D.querySelectorAll('[data-row]').forEach(e=>p.rows[+e.dataset.row]=e.value);
  D.querySelectorAll('[data-col]').forEach(e=>p.cols[+e.dataset.col][lang==='en'&&p.cols[+e.dataset.col].en&&!F.isNew?'en':'fr']=e.value);
  D.querySelectorAll('[data-sp]').forEach(e=>p.sp[+e.dataset.sp]=e.value);
  D.querySelectorAll('[data-over]').forEach(e=>{const[a,b]=e.dataset.over.split(',').map(Number);p.over[a][b]=e.value});
}
function drawForm(){
  const p=F.p,many=p.cols.length>1,one=p.type==='fixe',st=D.scrollTop,cn=c=>lang==='en'&&c.en&&!F.isNew?c.en:c.fr;
  const kinds=['unite','lot','fixe','taille','m2'];
  D.innerHTML=`<div class="dh"><h2>${t(F.isNew?'nTitle':'eTitle')}</h2><button data-x aria-label="${t('cancel')}">×</button></div><div class="db">
  <button class="drop" id="drop" type="button"><div class="ph" ${p.img?`style="background-image:url('${h(src(p.img))}')"`:''}>${p.img?'':'+'}</div><span><b>${t('photo1')}</b>${t('photo2')}</span></button><input id="file" type="file" accept="image/*" hidden>${p.img?`<button class="lk" data-nophoto>${t('rmPhoto')}</button>`:''}
  <div class="g2" style="margin-top:14px">
   <div><label class="lb" for="f_fr">${t('nfr')}</label><input class="i" id="f_fr" value="${h(p.fr)}"></div><div><label class="lb" for="f_en">${t('nen')}</label><input class="i" id="f_en" value="${h(p.en)}"></div>
   <div><label class="lb" for="f_cat">${t('cat')}</label><select class="i" id="f_cat">${cats.map(c=>`<option value="${h(c.id)}" ${c.id===p.cat?'selected':''}>${h(nm(c))}</option>`).join('')}<option value="+" ${p.cat==='+'?'selected':''}>${t('newCat')}</option></select></div>
   <div><label class="lb" for="f_ref">${t('ref')}</label><input class="i" id="f_ref" value="${h(p.ref)}" ${F.isNew?'':'disabled'}></div>
   ${p.cat==='+'?`<div class="w"><label class="lb" for="f_cn">${t('catName')}</label><input class="i" id="f_cn" value="${h(F.catName||'')}"></div>`:''}
   <div class="w"><label class="lb" for="f_d">${t('desc')}</label><textarea class="i" id="f_d">${h(lang==='en'&&p.den!==undefined?p.den:p.dfr)}</textarea></div>
   <div class="w"><label class="lb" for="f_kw">${t('kw')}</label><input class="i" id="f_kw" placeholder="${h(t('kwPh'))}" value="${h(p.kw)}"></div>
  </div>
  <div class="sec"><h3>${t('kind')}</h3><div class="kinds">${kinds.map(k=>`<button type="button" data-kind="${k}" class="${p.type===k?'on':''}" aria-pressed="${p.type===k}"><b>${t('k_'+k)}</b><span>${t('k_'+k+'2')}</span></button>`).join('')}</div></div>
  <div class="sec"><h3>${t('prices')}</h3><div class="scroll"><table class="e"><tr>${one?'':`<th>${t('c_'+p.type)}</th>`}${p.cols.map((c,i)=>`<th>${many?`<input data-col="${i}" aria-label="${t('optName',i+1)}" placeholder="${t('optName',i+1)}" value="${h(cn(c))}">`:t('priceCol')}</th>`).join('')}<th></th></tr>
  ${(one?p.rows.slice(0,1):p.rows).map((r,i)=>`<tr>${one?'':`<td><input data-row="${i}" aria-label="${t('c_'+p.type)}" ${p.type==='taille'?'placeholder="40 x 60"':'inputmode="decimal"'} value="${h(r)}"></td>`}${p.cols.map((c,j)=>`<td><input data-cell="${i},${j}" aria-label="${t('priceCol')}" inputmode="decimal" value="${h(p.p[i][j])}"></td>`).join('')}<td>${!one&&p.rows.length>1?`<button type="button" class="x" data-delrow="${i}" aria-label="${t('del')}">×</button>`:''}</td></tr>`).join('')}
  ${p.sp?`<tr><td>${one?'':`<b>${t('stuRow')}</b>`}</td>${one?'':''}${p.sp.map((v,j)=>`<td>${one?`<b>${t('stuRow')}</b> `:''}<input data-sp="${j}" aria-label="${t('stuRow')}" inputmode="decimal" value="${h(v)}"></td>`).join('')}</tr>`:''}
  ${many?`<tr>${one?'':'<td></td>'}${p.cols.map((c,j)=>`<td><button type="button" class="lk" data-delcol="${j}">${t('del')}</button></td>`).join('')}</tr>`:''}</table></div>
  ${one?'':`<button type="button" class="lk" data-addrow>${t('addRow')}</button><br>`}<button type="button" class="lk" data-addcol>${t('addCol')}</button>
  ${p.type==='taille'?`<p style="margin-top:10px"><b>${t('over')}</b></p><table class="e">${(p.over||[]).map((r,i)=>`<tr><td><input data-over="${i},0" aria-label="${t('overFrom')}" placeholder="${t('overFrom')}" value="${h(r[0])}"></td><td><input data-over="${i},1" aria-label="${t('priceCol')}" placeholder="${t('priceCol')}" value="${h(r[1])}"></td><td><button type="button" class="x" data-delover="${i}">×</button></td></tr>`).join('')}</table><button type="button" class="lk" data-addover>${t('addRow')}</button>`:''}</div>
  <div class="sec g2"><div><span class="lb">${t('tax')}</span><div class="seg s">${pill(t('taxHT'),!p.ttc,'type="button" data-tax="0"')}${pill(t('taxTTC'),p.ttc,'type="button" data-tax="1"')}</div></div>
  ${p.sp?'':`<div><span class="lb">${t('stuQ')}</span><div class="seg s">${pill(t('no'),!p.stu,'type="button" data-stu="0"')}${pill(t('yes')+(p.stu?', '+t('upTo',p.stu):''),!!p.stu,'type="button" data-stu="1"')}</div></div>`}
  <div><label class="lb" for="f_min">${t('minP')}</label><input class="i" id="f_min" inputmode="decimal" value="${h(p.min??'')}"></div></div>
  </div><div class="df"><p class="err" id="err" hidden></p><button class="btn blue" data-save>${t('save')}</button><button class="btn line" data-x>${t('cancel')}</button>${F.isNew?'':`<button class="btn danger" data-del style="margin-left:auto">${t('del')}</button>`}${!F.isNew&&BASE.has(F.ref)&&over['p/'+F.ref]?`<button class="btn line" data-reset>${t('reset')}</button>`:''}</div>`;
  D.scrollTop=st;
}
const num=s=>{const v=String(s).trim().replace(/[\s\u00a0\u202f€]/g,'').replace(',','.');return v===''?null:/^\d*\.?\d+$/.test(v)?+v:NaN};
function check(){
  grab();const p=JSON.parse(JSON.stringify(F.p)),bad=(k,...a)=>{throw{msg:t(k,...a)}};
  for(const k of['fr','en','dfr','den','kw'])if(typeof p[k]==='string')p[k]=p[k].trim();
  p.ref=p.ref.trim().toUpperCase();
  if(!p.fr)bad('e_name');if(!p.ref)bad('e_ref0');
  if(F.isNew&&(BASE.has(p.ref)||over['p/'+p.ref]))bad('e_ref');
  let nc=null;if(p.cat==='+'){const n=(F.catName||'').trim();if(!n)bad('e_cat');nc={id:'x'+Date.now().toString(36),code:(norm(n).replace(/[^a-z]/g,'').slice(0,2)||'np').toUpperCase(),fr:n,en:''};p.cat=nc.id}
  const N=v=>{const n=num(v);if(Number.isNaN(n))bad('e_num',v);return n};
  if(p.type==='fixe'){p.rows=[1];p.p=p.p.slice(0,1)}
  let R=p.rows.map((r,i)=>[r,p.p[i].map(N)]);
  if(p.type!=='fixe'){R=R.filter(([r,v])=>String(r).trim()||v.some(x=>x!=null));R=R.map(([r,v])=>{if(!String(r).trim())bad('e_row');if(p.type==='taille'){const z=String(r).replace(/,/g,'.').match(/(\d+(?:\.\d+)?)\s*(?:cm)?\s*[x×*]\s*(\d+(?:\.\d+)?)/i);if(!z)bad('e_size');return[`${+z[1]}x${+z[2]}`,v]}return[N(r),v]});
    R=R.filter(([,v])=>v.some(x=>x!=null));R.sort((a,b)=>p.type==='taille'?Calc.area(a[0])-Calc.area(b[0]):a[0]-b[0]);R.forEach(([r],i)=>{if(i&&R[i-1][0]===r)bad('e_dup',r)})}
  if(!R.length||!R.some(([,v])=>v.some(x=>x!=null)))bad('e_price');
  p.rows=R.map(r=>r[0]);p.p=R.map(r=>r[1]);
  if(p.cols.length>1)p.cols.forEach(c=>{if(!(c.fr||'').trim())bad('e_opt')});
  if(p.sp){p.sp=p.sp.map(N);if(p.sp.some(v=>v==null))delete p.sp}
  if(p.type==='taille'&&p.over){p.over=p.over.map(r=>r.map(N)).filter(r=>r[0]!=null&&r[1]!=null).sort((a,b)=>a[0]-b[0]);if(!p.over.length)delete p.over}else if(p.type!=='taille')delete p.over;
  const mi=N(p.min??'');mi?p.min=mi:delete p.min;if(!p.stu)delete p.stu;if(!p.img)delete p.img;if(p.type!=='unite')delete p.first;
  return{p,nc};
}
async function saveForm(){
  const E=$('#err');E.hidden=true;let c;
  try{c=check()}catch(e){if(!e.msg)throw e;E.textContent=e.msg;E.hidden=false;return}
  const{p,nc}=c;
  try{
    if(srv&&p.img&&p.img.startsWith('data:'))p.img=(await api('api/image',{ref:p.ref,data:p.img.split(',')[1]})).path;
    const ch={['p/'+p.ref]:p};if(nc)ch['c/'+nc.id]=nc;await put(ch);
  }catch(e){E.textContent=t('e_save',e.message);E.hidden=false;return}
  shut();cat=p.cat;$('#q').value='';all();pick(p.ref);toast(t('savedAll'));
}
function readPhoto(f){
  if(!f)return;const u=URL.createObjectURL(f),i=new Image();
  i.onload=()=>{const k=Math.min(1,900/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(i.naturalWidth*k));c.height=Math.max(1,Math.round(i.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);if(F){grab();F.p.img=c.toDataURL('image/jpeg',.85);drawForm()}};
  i.onerror=()=>{const E=$('#err');if(E){E.textContent=t('e_img');E.hidden=false}};i.src=u;
}
const when=s=>new Date(s*1000).toLocaleString(lang==='fr'?'fr-FR':'en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
function shopBox(){const s=srv.shopify||{};return`<h3>${t('c_sh')}</h3>${s.on?`<p class="${s.ok===false?'err':''}">${h(s.ok===false?t('c_shbad',s.msg||''):s.at?t('c_shok',s.seen,when(s.at)):t('c_shyes'))}</p><div class="row"><button class="btn line" data-shnow>${t('c_shnow')}</button><button class="btn danger" data-shoff>${t('c_shoff')}</button></div>`:`<p>${t('c_sh0')}</p><label class="lb" for="sh_s">${t('c_shs')}</label><input class="i" id="sh_s" autocapitalize="none" spellcheck="false" value="printwaveo.myshopify.com"><label class="lb" for="sh_i">${t('c_shi')}</label><input class="i" id="sh_i" autocomplete="off" autocapitalize="none" spellcheck="false"><label class="lb" for="sh_k">${t('c_shk')}</label><input class="i" id="sh_k" type="password" autocomplete="off"><div class="row" style="margin-top:10px"><button class="btn blue" data-shgo>${t('c_shgo')}</button></div>`}<p class="err" id="sherr" role="alert" hidden></p>`}
function settings(){
  F=null;const dels=Object.entries(over).filter(([k,v])=>k.startsWith('p/')&&v.del).map(([k])=>k.slice(2)),n=Object.keys(over).filter(k=>k.startsWith('p/')).length,oth=(srv.people||[]).filter(x=>x!==srv.me);
  D.innerHTML=`<div class="dh"><h2>${t('cfg')}</h2><button data-x aria-label="${t('cancel')}">×</button></div><div class="db">
  <h3>${t('c_acc')}</h3><p class="tx">${h(oth.length?t('c_acc1',srv.me||userName,oth.join(', ')):t('c_acc0',srv.me||userName))}</p><div class="row"><button class="btn line" data-pw>${t('c_pw')}</button><button class="btn line" data-inv>${t('c_inv')}</button><button class="btn danger" data-out>${t('a_out')}</button></div><p class="ok" id="inv" hidden></p>
  <div class="sec"><h3>${t('s_site')}</h3><p>${t('c_site')}</p><a class="lk" href="https://www.printwaveo.fr/#boutique" target="_blank" rel="noopener">${t('c_see')}</a></div>
  <div class="sec" id="shop">${shopBox()}</div>
  ${(srv.log||[]).length?`<div class="sec"><h3>${t('c_log')}</h3><ul class="log">${srv.log.slice(0,12).map(l=>{const p=find(l.ref)||BASE.get(l.ref);return`<li><b>${h(l.who)}</b> ${t('l_'+l.what)} ${h(p?nm(p):l.ref)}<span>${h(when(l.at))}</span></li>`}).join('')}</ul></div>`:''}
  <div class="sec"><h3>${t('s_round')}</h3><p style="margin:5px 0 10px;font-size:15px;color:#3E475C">${t('s_round1')}</p><div class="row"><div><label class="lb" for="r1">${t('s_from')}</label><input class="n" id="r1" inputmode="decimal" value="${Calc.R.from}"></div><div><label class="lb" for="r2">${t('s_step')}</label><input class="n" id="r2" inputmode="decimal" value="${Calc.R.step}"></div><button class="btn line" data-round>${t('save')}</button></div><p style="margin-top:7px">${h(t('s_ex',eur(Calc.roundBetween(82.5))))}</p></div>
  <div class="sec"><h3>${t('s_bak')}</h3><p>${t('s_mod',n)} ${t('s_bak1')}</p><div class="row"><button class="btn line" data-exp>${t('s_exp')}</button><button class="btn line" data-imp>${t('s_imp')}</button><input id="impf" type="file" accept=".json,application/json" hidden></div></div>
  ${dels.length?`<div class="sec"><h3>${t('s_del')}</h3>${dels.map(r=>`<p>${h(r)} ${h(BASE.has(r)?nm(BASE.get(r)):(over['p/'+r].old||{}).fr||'')} <button class="lk" data-undel="${h(r)}">${t('s_rest')}</button></p>`).join('')}</div>`:''}
  <p class="err" id="err" hidden style="margin-top:12px"></p><p class="note">PrintWaveo Tarif ${VERSION}</p></div>`;
  if(!D.open)D.showModal();
}
function newPw(){const E=$('#pin');pinDone=()=>{pinDone=null;E.close();E.innerHTML=''};
  E.innerHTML=`<form class="db" method="dialog"><h2>${t('c_pw')}</h2><input name="username" autocomplete="username" value="${h(srv.me||userName)}" hidden><label class="lb" for="p1">${t('c_old')}</label><input class="i" id="p1" type="password" autocomplete="current-password"><label class="lb" for="p2">${t('c_new')}</label><input class="i" id="p2" type="password" autocomplete="new-password"><p class="err" id="perr" role="alert" hidden></p><div class="acts"><button class="btn blue" type="submit" data-pin>${t('save')}</button><button class="btn line" type="button" data-pinx>${t('cancel')}</button></div></form>`;
  E.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=E.querySelector('[data-pin]'),x=$('#perr'),n=srv.me||userName;x.hidden=true;let m=[...$('#p2').value].length<8?t('a_short'):'';if(!m){b.disabled=true;try{const r=await api('api/password',{key:await key(n,$('#p1').value),next:await key(n,$('#p2').value)});tok(r.token);pinDone();toast(t('c_pwok'));return}catch(e){m=e.message}b.disabled=false}x.textContent=m;x.hidden=false};
  E.showModal();$('#p1').focus()}
async function shop(body){const E=$('#sherr');E.hidden=true;try{srv=await api('api/shopify',body);$('#shop').innerHTML=shopBox();if(srv.shopify&&srv.shopify.on&&srv.shopify.ok)toast(t('c_shyes'))}catch(e){E.textContent=e.message;E.hidden=false}}
const fail=e=>{const E=$('#err');if(E){E.textContent=t('e_save',e.message);E.hidden=false}else toast(t('e_save',e.message))};
async function b64(u){const b=await(await fetch(u)).blob();return new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}
async function backup(){
  const d=JSON.parse(JSON.stringify(over));for(const v of Object.values(d))if(v.img&&v.img.startsWith('u/'))try{v.img=await b64(src(v.img))}catch(e){}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'printwaveo-tarif',date:new Date().toISOString(),data:d})],{type:'application/json'}));a.download=`PrintWaveo Tarif sauvegarde ${new Date().toISOString().slice(0,10)}.json`;a.click();
}
async function restore(f){
  let d;try{d=JSON.parse(await f.text())}catch(e){}
  if(!d||d.app!=='printwaveo-tarif'||typeof d.data!=='object'){const E=$('#err');E.textContent=t('s_impBad');E.hidden=false;return}
  try{const ch={};for(const[k,v]of Object.entries(d.data)){if(!/^(p|c)\/|^s$/.test(k))continue;if(srv&&v.img&&v.img.startsWith('data:'))v.img=(await api('api/image',{ref:k.slice(2),data:v.img.split(',')[1]})).path;ch[k]=v}await put(ch);shut();all();calc();toast(t('s_impOk',Object.keys(ch).length))}catch(e){fail(e)}
}

/* ---------- events ---------- */
function all(){document.documentElement.lang=lang;$('#q').placeholder=t('ph');$('#new').textContent=t('add');$('#cfg').textContent=t('cfg');bar();document.querySelectorAll('.lang button').forEach(b=>{b.classList.toggle('on',b.dataset.l===lang);b.setAttribute('aria-pressed',b.dataset.l===lang)});nav();list();drawCart()}
let qt;$('#q').addEventListener('input',()=>{clearTimeout(qt);qt=setTimeout(()=>{if(cat){cat='';nav()}list();$('#list').scrollTop=0},70)});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){clearTimeout(qt);list();const f=res.list[0];if(f&&$('#q').value.trim()){pick(f.p.ref,res.o,!res.o.qty);if(innerWidth<=900)$('#q').blur()}}if(e.key==='Escape'){$('#q').value='';list()}});
document.addEventListener('keydown',e=>{if(D.open||$('#pin').open||e.ctrlKey||e.metaKey||e.altKey)return;if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)&&/^[a-zA-Z]$/.test(e.key)&&innerWidth>900){$('#q').value='';$('#q').focus()}});
$('#calc').addEventListener('input',e=>{const p=cur&&find(cur.ref);if(!p)return;const i=e.target.id;if(i==='n')cur.qty=Math.min(1e6,Math.max(1,parseInt(e.target.value.replace(/\D/g,''))||1));if(i==='w')cur.w=num(e.target.value)||0;if(i==='hh')cur.h=num(e.target.value)||0;calc(true)});
$('#calc').addEventListener('focusin',e=>{if(e.target.matches('input.n'))e.target.select()});
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(b.id==='qx'){$('#q').value='';list();$('#q').focus()}
  else if(d.l){lang=d.l;mem('lang',lang);all();calc()}
  else if('pinx'in d){if(pinDone)pinDone(false)}
  else if('pin'in d||'first'in d)return;
  else if(b.id==='lock')gate();
  else if(b.id==='new'||'new'in d){if(await gate())form()}
  else if(b.id==='cfg'){if(await gate()){settings();try{const d=await api('api/data');srv=d;if($('#shop')&&!$('#sh_i')?.value&&!$('#sh_k')?.value)$('#shop').innerHTML=shopBox()}catch(e){}}}
  else if('c'in d&&b.closest('nav')){cat=d.c;$('#q').value='';nav();list();$('#list').scrollTop=0;if(innerWidth<=900)scrollTo(0,0)}
  else if(d.r)pick(d.r,$('#q').value.trim()?res.o:null,true);
  else if(d.ex){$('#q').value=d.ex;cat='';nav();list();if(res.list[0])pick(res.list[0].p.ref,res.o)}
  else if('back'in d){cur=null;calc();list()}
  else if(d.o){cur.opt=+d.o;calc(true)}
  else if(d.d){cur.qty=Math.max(1,cur.qty+ +d.d);$('#n').value=cur.qty;calc(true)}
  else if(d.k){client=d.k;calc(true);drawCart()}
  else if(d.t){const[i,j]=d.t.split(',').map(Number),p=find(cur.ref);cur.opt=j;if(p.type==='taille'){[cur.w,cur.h]=p.rows[i].split('x').map(Number);$('#w').value=cur.w;$('#hh').value=cur.h}else if(p.type==='m2'){cur.qty=1;cur.w=100;cur.h=100*Math.max(1,p.rows[i]);$('#w').value=cur.w;$('#hh').value=cur.h;$('#n').value=1}else if(p.type!=='fixe'){cur.qty=p.rows[i];$('#n').value=cur.qty}calc(true)}
  else if('add'in d){cart.push({...cur});keep();drawCart();toast(t('added'))}
  else if('copy'in d){const p=find(cur.ref),T=Calc.total([{P:p,...cur}],client),l=T.lines[0];copy(`${nm(p)}, ${lineTxt(p,cur)} : ${l.quote?t('quote'):p.ttc?eur(T.ttc)+' '+t('TTC'):eur(T.ht)+' '+t('HT')+' ('+eur(T.ttc)+' '+t('TTC')+')'}`.replace(/, :/,' :'))}
  else if('open'in d){open=!open;drawCart()}
  else if(d.rm){cart.splice(+d.rm,1);keep();drawCart()}
  else if('newc'in d){cart=[];client='std';open=false;keep();drawCart();cur=null;calc();$('#q').value='';list();if(innerWidth>900)$('#q').focus()}
  else if('copyall'in d){const T=cartT();copy(['PrintWaveo',...T.lines.map((l,i)=>`- ${nm(l.P)}, ${lineTxt(l.P,cart[i])} : ${money(l)}`.replace(/, :/,' :')),`${t('tht')} : ${eur(T.ht)}`,`${t('ttc')} : ${eur(T.ttc)}`].join('\n'))}
  else if('edit'in d){const r=cur.ref;if(await gate())form(r)}
  else if('x'in d)shut();
  else if(F&&b.id==='drop')$('#file').click();
  else if(F&&'nophoto'in d){grab();delete F.p.img;drawForm()}
  else if(F&&d.kind){grab();const p=F.p,was=p.type;p.type=d.kind;if((d.kind==='taille')!==(was==='taille')&&d.kind!=='fixe'){p.rows=p.rows.map(()=> '')}if(d.kind==='fixe'){p.rows=['1'];p.p=p.p.slice(0,1)}else if(was==='fixe'){p.rows=d.kind==='taille'?['','','']:d.kind==='lot'?['100','200','500']:d.kind==='m2'?['1','5','10']:['1','10','50'];while(p.p.length<3)p.p.push(p.cols.map(()=>''))}else if(F.isNew&&d.kind!=='taille'&&p.p.flat().every(v=>!v))p.rows=(d.kind==='lot'?['100','200','500']:d.kind==='m2'?['1','5','10']:['1','10','50']).slice(0,p.rows.length);drawForm()}
  else if(F&&'addrow'in d){grab();F.p.rows.push('');F.p.p.push(F.p.cols.map(()=>''));drawForm();const r=D.querySelectorAll('[data-row]');r[r.length-1].focus()}
  else if(F&&d.delrow){grab();F.p.rows.splice(+d.delrow,1);F.p.p.splice(+d.delrow,1);drawForm()}
  else if(F&&'addcol'in d){grab();if(F.p.cols.length===1&&/^(Prix|Price)$/.test(F.p.cols[0].fr))F.p.cols[0]={fr:'',en:''};F.p.cols.push({fr:'',en:''});F.p.p.forEach(r=>r.push(''));if(F.p.sp)F.p.sp.push('');drawForm()}
  else if(F&&d.delcol){grab();const j=+d.delcol;F.p.cols.splice(j,1);F.p.p.forEach(r=>r.splice(j,1));if(F.p.sp)F.p.sp.splice(j,1);if(F.p.cols.length===1&&!F.p.cols[0].fr)F.p.cols[0]={fr:'Prix',en:'Price'};drawForm()}
  else if(F&&'addover'in d){grab();(F.p.over=F.p.over||[]).push(['','']);drawForm()}
  else if(F&&d.delover){grab();F.p.over.splice(+d.delover,1);drawForm()}
  else if(F&&d.tax){grab();F.p.ttc=d.tax==='1';drawForm()}
  else if(F&&d.stu){grab();F.p.stu=d.stu==='1'?(F.p.stu||49):0;drawForm()}
  else if(F&&'save'in d){b.disabled=true;await saveForm();b.disabled=false}
  else if(F&&'del'in d){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=t('delSure')}else{const r=F.ref;try{await put({['p/'+r]:{del:true,old:BASE.has(r)?undefined:over['p/'+r]}});shut();cur=null;all();calc();toast(t('deleted'))}catch(e){fail(e)}}}
  else if(F&&'reset'in d){const r=F.ref;try{await put({['p/'+r]:null});shut();all();pick(r);toast(t('saved'))}catch(e){fail(e)}}
  else if('round'in d){const a=num($('#r1').value),s=num($('#r2').value);if(a==null||!s||Number.isNaN(a)||Number.isNaN(s)){$('#err').textContent=t('e_num',Number.isNaN(a)||a==null?$('#r1').value:$('#r2').value);$('#err').hidden=false}else try{await put({s:{from:a,step:s}});settings();calc(!!cur);list();drawCart();toast(t('saved'))}catch(e){fail(e)}}
  else if('exp'in d)backup();
  else if('imp'in d)$('#impf').click();
  else if('pw'in d)newPw();
  else if('out'in d)lockNow();
  else if('inv'in d){try{const r=await api('api/invite',{}),I=$('#inv');I.textContent=t('c_inv1',r.code);I.hidden=false}catch(e){fail(e)}}
  else if('shgo'in d){b.disabled=true;await shop({shop:$('#sh_s').value,id:$('#sh_i').value,secret:$('#sh_k').value});b.disabled=false}
  else if('shnow'in d){b.disabled=true;await shop({now:true});b.disabled=false}
  else if('shoff'in d){if(!d.sure){d.sure=1;b.textContent=t('s_dis2')}else await shop({off:true})}
  else if(d.undel){const r=d.undel,o=(over['p/'+r]||{}).old;try{await put({['p/'+r]:o||null});settings();all()}catch(e){fail(e)}}
});
D.addEventListener('change',e=>{if(e.target.id==='file')readPhoto(e.target.files[0]);if(e.target.id==='impf'&&e.target.files[0])restore(e.target.files[0]);if(e.target.id==='f_cat'){grab();const was=F.p.cat;F.p.cat=e.target.value;if(F.isNew&&F.auto&&F.p.cat!=='+')F.p.ref=nextRef(F.p.cat);else if(F.isNew&&F.auto)F.p.ref=nextRef('');drawForm();if(F.p.cat==='+')$('#f_cn').focus()}});
D.addEventListener('input',e=>{if(e.target.id==='f_ref')F.auto=false;if(e.target.id==='f_cn'&&F.auto){const k=(norm(e.target.value).replace(/[^a-z]/g,'').slice(0,2)||'np').toUpperCase();let n=1;const used=new Set(prods.map(p=>p.ref));while(used.has(`${k}-${String(n).padStart(2,'0')}`)||over[`p/${k}-${String(n).padStart(2,'0')}`])n++;$('#f_ref').value=`${k}-${String(n).padStart(2,'0')}`}});
for(const ev of['dragenter','dragover'])D.addEventListener(ev,e=>{const z=e.target.closest('#drop');if(F)e.preventDefault();if(z)z.classList.add('over')});
D.addEventListener('dragleave',e=>{const z=e.target.closest('#drop');if(z&&!z.contains(e.relatedTarget))z.classList.remove('over')});
D.addEventListener('drop',e=>{if(!F)return;e.preventDefault();readPhoto(e.dataTransfer.files[0])});
document.addEventListener('paste',e=>{if(!F||!D.open)return;const f=[...(e.clipboardData?.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();readPhoto(f)}});
D.addEventListener('close',()=>{F=null});$('#pin').addEventListener('close',()=>{const E=$('#pin');if(pinDone&&E.classList.contains('start'))E.showModal()});$('#pin').addEventListener('cancel',e=>{e.preventDefault();if(pinDone&&!$('#pin').classList.contains('start'))pinDone(false)});
D.addEventListener('cancel',e=>{if(F&&F.isNew){grab();if(F.p.fr||F.p.img)e.preventDefault()}});

load().then(async()=>{
  let hi=false;if(!owner&&!window.PW_VIEW){document.title='PrintWaveo';hi=await sign(true)}   // the price list is only for the people of the shop
  document.title='PrintWaveo Tarif';all();calc();bar();if(hi)toast(t('a_hi',(srv&&srv.me)||userName));
  const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches,ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  if(ios&&!standalone&&!mem('inst')){const e=$('#inst');e.querySelector('span').textContent=t('inst');e.hidden=false;e.querySelector('button').onclick=()=>{e.hidden=true;mem('inst','1')}}
  const look=async()=>{if(document.hidden||D.open)return;try{if(srv.off){await load();all();if(cur)calc(true);return}const r=await api('api/ping');if(r.stamp!==stamp){await load();all();if(cur)calc(true)}}catch(e){if(e.net&&!srv.off){srv={...srv,off:Date.now()};bar()}}};
  setInterval(look,20000);document.addEventListener('visibilitychange',look);
});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
})();
