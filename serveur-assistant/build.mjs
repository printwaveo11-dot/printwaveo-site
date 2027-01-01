// Construit savoir.json : ce que l'assistant sait (consignes + dimensions, matières et noms anglais des produits).
// Les prix n'y sont PAS : le serveur les lit en direct dans le logiciel de tarif. Lancer : node serveur-assistant/build.mjs
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const A=path.dirname(fileURLToPath(import.meta.url)),R=path.dirname(A),rd=f=>fs.readFileSync(path.join(R,f),'utf8');
const w={};new Function('window',rd('catalogue-data.js'))(w);new Function('window',rd('noms-en.js'))(w);
const {F}=await import('data:text/javascript;base64,'+Buffer.from(rd('fiches.js').replace(/^import.*$/gm,'')).toString('base64'));
const sh=rd('shop.js'),V=new Function(sh.slice(sh.indexOf('const V=['),sh.indexOf('export const RAYONS')).replace('const V=','return ')+'')();
const ray={};V.forEach(v=>v.ids.forEach(i=>ray[i]=[v.name,v.en]));const C={};w.PW_CATS.forEach(c=>C[c.id]=c.name);
const p={};for(const x of w.PW_PRODUCTS){const f=F[x.id],e=w.PW_EN&&w.PW_EN.p[x.id];p[x.id]={d:f&&f[0][0]||undefined,m:f&&f[1][0]||undefined,e:e&&e[0]||undefined,r:ray[x.id]?ray[x.id].join(' / '):C[x.cat]||undefined}}
const syn=new Function('return '+/const SYN=(\{.*?\});/.exec(sh)[1])();
// mots de clients en plus, pour l'assistant seulement
Object.assign(syn,{page:'photocopie impression',pdf:'impression',usb:'impression',document:'impression photocopie',copie:'photocopie',photocopieuse:'photocopie',lumineuse:'neon caisson enseigne',neon:'neon',devanture:'enseigne',facade:'enseigne',vehicule:'sticker vinyle',voiture:'sticker vinyle',bois:'bois',mariage:'mariage invitation',bapteme:'invitation',anniversaire:'photo',menu:'menus',telephone:'coque',ordi:'votre objet',pc:'votre objet',gravure:'gravure',graver:'gravure',engrave:'gravure',engraving:'gravure',laser:'gravure',gift:'cadeau photo mug',tasses:'mug',cup:'mug',shirt:'t shirt',hoody:'hoodie',signboard:'enseigne',sign:'enseigne',poster:'affiche',stamp:'tampon',card:'carte visite',cards:'carte visite',leaflet:'flyer',banner:'bache',copies:'photocopie',traduire:'traduction',translate:'traduction',cv:'cv',stylos:'stylo',pen:'stylo',keyring:'porte cle',keychain:'porte cle',trophee:'trophee',coupe:'trophee'});
fs.writeFileSync(path.join(A,'savoir.json'),JSON.stringify({v:1,consignes:fs.readFileSync(path.join(A,'consignes.txt'),'utf8').trim(),p,syn}));
console.log('ok',Object.keys(p).length,'produits',Object.values(p).filter(x=>x.d).length,'avec dimensions');
