// keeps the application usable without internet
const V='pw-25',F=['./','index.html','style.css','config.js','calc.js','catalogue.js','app.js','logo.webp','manifest.webmanifest','icon-192.png','font/Lato-Regular.woff2','font/Lato-Bold.woff2','font/Montserrat-Bold.woff2','font/Montserrat-ExtraBold.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pw-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin!==location.origin){if(/\/u\/[^/]+\.jpg$/.test(u.pathname))e.respondWith(caches.open(V).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));return}
  if(u.pathname.includes('/img/')||u.pathname.includes('/font/'))e.respondWith(caches.open(V).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r})));
  else e.respondWith(fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok){const x=r.clone();caches.open(V).then(c=>c.put(e.request,x))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
