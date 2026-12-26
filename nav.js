// Shared header, menu, footer and WhatsApp button for PrintWaveo pages
(function(){
const here=document.body.dataset.page||'';
const phone='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>';
const wa='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.2c0-.1-.2-.2-.4-.3z"/></svg>';
window.PW_WA_ICON=wa;
const L=[['index.html','Accueil','home'],['index.html#services','Services','services'],['catalogue.html','Boutique','catalogue'],['devis.html','Devis','devis'],['contact.html','Contact','contact']];
const isHome=here==='home';
const nav=L.map(l=>`<a href="${isHome&&l[0].startsWith('index.html#')?l[0].slice(10):l[0]}"${l[2]===here?' aria-current="page"':''}>${l[1]}</a>`).join('');
const head=isHome?'':`<header class="top"><a class="logo" href="index.html" aria-label="PrintWaveo, accueil"><img src="img/logo-white.webp" alt="PrintWaveo"></a>
 <div class="hact"><a class="call" href="tel:+33753413945">${phone}Appeler<span>&nbsp;07 53 41 39 45</span></a><button class="mb" data-menu aria-label="Ouvrir le menu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div></header>`;
document.body.insertAdjacentHTML('afterbegin',head+`<nav class="menu" id="menu" aria-label="Menu principal"><button class="mb x" data-close aria-label="Fermer le menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${nav}</nav>`);
const foot=`<footer class="foot"><div class="wrap">
 <div><img src="img/logo-white.webp" alt="PrintWaveo"><p style="margin-top:12px">Impression, personnalisation et communication visuelle à Paris 11e.</p></div>
 <div><h3>L’atelier</h3><ul><li>6 rue Pache, 75011 Paris</li><li>Du lundi au samedi, 9h00–20h00</li><li>Fermé le dimanche</li></ul></div>
 <div><h3>Nous contacter</h3><ul><li><a href="tel:+33753413945">07 53 41 39 45</a></li><li><a href="mailto:printwaveo11@gmail.com">printwaveo11@gmail.com</a></li><li><a href="https://www.instagram.com/printwaveo/">Instagram @printwaveo</a></li></ul></div>
 <div><h3>Pages</h3><ul>${L.map(l=>`<li><a href="${l[0]}">${l[1]}</a></li>`).join('')}<li><a href="cgv.html">CGV</a></li><li><a href="livraison.html">Livraison</a></li><li><a href="retours.html">Retours et remboursements</a></li><li><a href="mentions-legales.html">Mentions légales</a></li></ul></div>
 </div><p class="legal">© 2026 Printwaveo · EURL au capital de 5 000 € · RCS Paris 132 489 030</p></footer>
 <a class="wa" href="https://wa.me/33753413945" aria-label="Nous écrire sur WhatsApp">${wa}</a>`;
window.addEventListener('DOMContentLoaded',()=>{
  document.body.insertAdjacentHTML('beforeend',foot);
  const m=document.getElementById('menu');
  const set=o=>{m.classList.toggle('open',o);document.querySelectorAll('[data-menu]').forEach(b=>b.setAttribute('aria-expanded',o))};
  document.addEventListener('click',e=>{if(e.target.closest('[data-menu]'))set(true);else if(e.target.closest('[data-close]')||e.target.closest('.menu a'))set(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll('.rv').forEach(el=>io.observe(el));
});
})();
