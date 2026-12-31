// PrintWaveo – délais. Commande avant 15 h : elle compte pour aujourd'hui. Après 15 h : pour le jour suivant. Fermé le dimanche.
(function(g){
const COUPE=15,FERIES=['01-01','05-01','12-25'];
const paris=d=>{const o={};new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).forEach(p=>o[p.type]=+p.value);return{j:new Date(Date.UTC(o.year,o.month-1,o.day,12)),h:o.hour+o.minute/60}};
const plus=(d,n)=>new Date(d.getTime()+n*864e5);
const ferme=d=>d.getUTCDay()===0||FERIES.includes(d.toISOString().slice(5,10));
const ouvert=d=>{while(ferme(d))d=plus(d,1);return d};
// jour où la commande commence à compter
const depart=now=>{const p=paris(now||new Date());return ouvert(p.h>=COUPE?plus(p.j,1):p.j)};
g.PW_heure=now=>paris(now||new Date());
g.PW_date=(k,now)=>{const d=depart(now);return k==='24'?ouvert(plus(d,1)):ouvert(plus(d,+k))};
g.PW_jour=(d,lang,court)=>new Intl.DateTimeFormat(lang==='en'?'en-GB':'fr-FR',{timeZone:'UTC',weekday:court?'short':'long',day:'numeric',month:court?'short':'long'}).format(d);
// quantités au-delà desquelles 24 h ne suffisent plus
const MAX={stickers:250,invitations:200,'depliant-3-volets':250,menus:100,'carte-metal':50,'carte-nfc':50,affiches:20,'affiche-a3':50,'etiquettes-produit':5,packaging:2,
 'roll-up':5,kakemono:5,'visuel-rollup':5};
const CAT={textile:10,'objets-uv':50,gravure:50,laser:50,baches:5,plaques:10,stickers:10,packs:3,'packs-uv-laser':3,impressions:2000,'cartes-visite':1000};
// 24 : prêt en 24 h ; 7 : 1 semaine ; 12 : cartes moins chères, livrées en 12 jours ; plus : plus de 24 h ; rdv : service sur rendez-vous
g.PW_delai=(p,s)=>{
  const q=s&&s.qty||1,id=p.id,c=p.cat;
  if(id==='cartes-12j')return{k:'12'};
  // flyers : 24 h jusqu'à 500 (A4 : jusqu'à 200, ou 500 en 24 h avec supplément), 1 semaine au-delà
  if(id==='flyers'){const v=s&&s.v||0;return{k:v>9?'24':q>=1000||(v>3&&q>=500)?'7':'24'}}
  if(c==='administratif'||id==='pose-vitrine'||id==='creation-menu')return{k:'rdv'};
  if(c==='enseignes')return{k:'plus',why:'enseigne'};
  if(id==='affiches'&&s&&s.x&&s.x.lam)return{k:'7'};   // plastification faite à l'extérieur
  if(id==='packaging'&&s&&s.v>0&&s.v<4)return{k:'7'};   // sacs et boîtes : à commander chez le fournisseur
  if(id==='brochures')return{k:'plus',why:'livre'};
  if(id==='pack-salon-100'||id==='pack-goodies-50')return{k:'plus',why:'quantite'};
  const m=MAX[id]||CAT[c];if(m&&q>m)return{k:'plus',why:c==='textile'?'textile':id==='roll-up'?'rollup':'quantite'};
  return{k:'24'}};
})(typeof window!=='undefined'?window:globalThis);
