// PrintWaveo – compteur de visites anonyme : des nombres seulement, sans cookie. Voir serveur-visites/worker.js et NOTES.md.
// Vos propres téléphones et ordinateurs : ouvrir une fois www.printwaveo.fr/?moi=1 pour ne pas les compter (?moi=0 pour annuler).
(function(){
  var U='https://visites.printwaveo.workers.dev/v',q=new URLSearchParams(location.search),moi='';
  try{if(q.get('moi')==='1')localStorage.setItem('pw-moi','1');if(q.get('moi')==='0')localStorage.removeItem('pw-moi');moi=localStorage.getItem('pw-moi')}catch(e){}
  window.PW_vu=function(){};
  if(moi||navigator.webdriver||!/(^|\.)printwaveo\.fr$/.test(location.hostname)&&!window.PW_TEST)return;
  var file=[],vus={},depart=null,t=0,nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).type||'navigate',ua=navigator.userAgent,hote='';
  try{hote=document.referrer?new URL(document.referrer).hostname.replace(/^www\./,''):''}catch(e){}
  // une visite = une arrivée sur le site (ni rechargement, ni retour depuis le paiement, ni passage d'une page à l'autre)
  if(nav==='navigate'&&!/\/merci/.test(location.pathname)&&!/printwaveo\.fr$|stripe\.com$/.test(hote)){
    var s=(q.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9.-]/g,'')||hote||(/Instagram/.test(ua)?'instagram':/FBAN|FBAV/.test(ua)?'facebook':/TikTok|musical_ly/i.test(ua)?'tiktok':/Pinterest/.test(ua)?'pinterest':'direct');
    ['instagram','facebook','tiktok','pinterest','google','bing','whatsapp','youtube','linkedin','snapchat'].forEach(function(x){if(s.indexOf(x)>=0)s=x});
    depart={s:s.slice(0,60),a:/iPad|Tablet/i.test(ua)||/Android/.test(ua)&&!/Mobile/.test(ua)?'tablette':/Mobi|iPhone|Android/i.test(ua)?'telephone':'ordinateur',l:(document.documentElement.lang||'fr').slice(0,2)}}
  function envoi(){clearTimeout(t);t=0;if(!file.length&&!depart)return;var b=JSON.stringify({d:depart,e:file.splice(0,25)});depart=null;
    try{if(!navigator.sendBeacon||!navigator.sendBeacon(U,b))fetch(U,{method:'POST',body:b,keepalive:true,mode:'no-cors'}).catch(function(){})}catch(e){}}
  // chaque chose n'est comptée qu'une fois par visite de page
  window.PW_vu=function(k,v){var c=k+' '+v;if(vus[c])return;vus[c]=1;file.push([k,String(v)]);if(file.length>=20)envoi();else if(!t)t=setTimeout(envoi,2500)};
  addEventListener('pagehide',envoi);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')envoi()});
  document.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('a[href],[data-quote],[data-q]');if(!x)return;var h=x.getAttribute('href')||'';
    var k=/wa\.me/.test(h)?'whatsapp':/^tel:/.test(h)?'telephone':/^mailto:/.test(h)?'email':/writereview/.test(h)?'avis':/instagram\.com/.test(h)?'instagram':x.matches('[data-quote],[data-q]')?'devis':'';if(k)PW_vu('contact',k)},true);
  var f=location.pathname.split('/').pop().replace(/\.html$/,'');
  if(f&&f!=='index'){PW_vu('page',f);if(f==='merci'&&q.get('commande')&&nav==='navigate')PW_vu('paye','oui')}
  if(depart&&!t)t=setTimeout(envoi,2500);
  // Cloudflare Web Analytics : pays, pages, vitesse
  if(f==='merci')return; // l'adresse contient le numéro de la commande
  var b=document.createElement('script');b.defer=true;b.src='https://static.cloudflareinsights.com/beacon.min.js';b.setAttribute('data-cf-beacon','{"token":"49373a756c9b4b9b9e7452793ba09fd4"}');document.head.append(b);
})();
