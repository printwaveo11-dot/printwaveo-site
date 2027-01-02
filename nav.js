// Header, footer and WhatsApp button for the text pages (delivery, terms, contact, quote…)
(function(){
const here=document.body.dataset.page||'';
const svg=d=>'<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const IG=svg('<rect x="3" y="3" width="18" height="18" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.3 6.7h.01"/>'),CART=svg('<path d="M2 3.5h3.5l2.7 11.500h10.300L21 7H6.500"/><circle cx="9.500" cy="19.500" r="1.700"/><circle cx="17" cy="19.500" r="1.700"/>');
const wa='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.300-2.900c-.3-.4.2-.4.7-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.200 5.200 5.200 0 0 0 1.100 2.700 11.800 11.800 0 0 0 4.600 4c1.700.7 2.300.8 3.200.6a2.700 2.700 0 0 0 1.800-1.200 2.200 2.200 0 0 0 .1-1.200c0-.1-.2-.2-.4-.3z"/></svg>';
window.PW_WA_ICON=wa;
let n=0;try{n=(JSON.parse(localStorage.getItem('pw_cart_v1')||'{}').items||[]).reduce((s,x)=>s+x.qty,0)}catch(e){}
const L=[['index.html','Accueil','home'],['index.html#boutique','Boutique','catalogue'],['index.html#perso','Personnaliser',''],['devis.html','Devis','devis'],['contact.html','Contact','contact']];
document.body.insertAdjacentHTML('afterbegin',`<header class="top"><a class="logo" href="index.html" aria-label="PrintWaveo, accueil"><img src="h/logo-dark.webp" alt="PrintWaveo" width="900" height="204"></a><nav class="nv" id="menu" aria-label="Menu principal">${L.map(l=>`<a href="${l[0]}"${l[2]&&l[2]===here?' aria-current="page"':''}>${l[1]}</a>`).join('')}</nav><div class="hact"><a href="https://www.instagram.com/printwaveo/" target="_blank" rel="noopener" aria-label="Instagram @printwaveo">${IG}</a><a class="ct0" href="index.html#panier" aria-label="Panier">${CART}<b>${n}</b></a><button class="mb" data-menu aria-label="Ouvrir le menu" aria-expanded="false">${svg('<path d="M3 6h18M3 12h18M3 18h18"/>')}</button></div></header>`);
const foot=`<footer class="foot"><div class="wrap">
 <div><img src="h/logo-white.webp" alt="PrintWaveo" width="900" height="204"><p style="margin-top:12px"><a href="https://www.instagram.com/printwaveo/">Instagram @printwaveo</a><br><a href="https://search.google.com/local/writereview?placeid=ChIJ2Z6X1fNt5kcRHTRGjOBurEI" target="_blank" rel="noopener">Laisser un avis Google</a></p></div>
 <div><h3>La boutique</h3><ul><li>6 rue Pache, 75011 Paris</li><li>Du lundi au samedi, 9h00 à 20h00</li></ul></div>
 <div><h3>Contact</h3><ul><li><a href="tel:+33753413945">07 53 41 39 45</a></li><li><a href="mailto:printwaveo11@gmail.com">printwaveo11@gmail.com</a></li><li><a href="https://wa.me/33753413945">WhatsApp</a></li></ul></div>
 <div><h3>Infos utiles</h3><ul><li><a href="catalogue.html">Nos services</a></li><li><a href="livraison.html">Livraison</a></li><li><a href="retours.html">Retours et remboursements</a></li><li><a href="cgv.html">Conditions de vente</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul></div>
 </div><p class="legal">© 2026 Printwaveo · EURL au capital de 5 000 € · RCS Paris 132 489 030</p></footer>
 <a class="wa" href="https://wa.me/33753413945" aria-label="Nous écrire sur WhatsApp">${wa}</a>`;
window.addEventListener('DOMContentLoaded',()=>{
  document.body.insertAdjacentHTML('beforeend',foot);
  const m=document.getElementById('menu'),b=document.querySelector('[data-menu]'),set=o=>{m.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
  b.onclick=()=>set(!m.classList.contains('open'));document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.05});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
});
})();
