// PrintWaveo – serveur des prix. Une seule liste de prix pour l'application, le site et Shopify.
// Tout le monde peut lire les prix. Seules les personnes avec un identifiant et un mot de passe peuvent les changer.
const SITE='https://www.printwaveo.fr',BASE=SITE+'/gestion/catalogue.json',DAYS=90;
const te=new TextEncoder(),hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',te.encode(s)));
const rnd=(n=32)=>hex(crypto.getRandomValues(new Uint8Array(n)));
const same=(a,b)=>{a=String(a);b=String(b);let x=a.length^b.length;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i%(b.length||1));return x===0};
class Stop extends Error{constructor(s,m){super(m);this.status=s}}
const now=()=>Math.floor(Date.now()/1000);
const TABLES=`create table if not exists kv(k text primary key,v text not null);
create table if not exists people(name text primary key,shown text not null,hash text not null);
create table if not exists invites(hash text primary key,shown text not null,until integer not null);
create table if not exists sessions(hash text primary key,name text not null,seen integer not null);
create table if not exists photos(name text primary key,data blob not null);
create table if not exists tries(who text primary key,n integer not null,until integer not null);
create table if not exists log(id integer primary key autoincrement,at integer not null,who text not null,ref text not null,what text not null);`;
let ready=false;
async function init(db){if(ready)return;await db.batch(TABLES.split(';').filter(s=>s.trim()).map(s=>db.prepare(s)));ready=true}
const get=async(db,k)=>{const r=await db.prepare('select v from kv where k=?').bind(k).first();return r&&r.v};
const put=(db,k,v)=>db.prepare('insert into kv(k,v) values(?,?) on conflict(k) do update set v=excluded.v').bind(k,v);
/* ---------- people ---------- */
// The phone sends PBKDF2(password), never the password. Only a hash of that is kept here.
const login=n=>String(n||'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const okKey=k=>/^[0-9a-f]{64}$/.test(k||'');
async function slow(db,who,max=5){const r=await db.prepare('select n,until from tries where who=?').bind(who).first();if(r&&r.n>=max&&r.until>now())throw new Stop(429,'trop d’essais. Attendez '+Math.ceil((r.until-now())/60)+' minutes.');return r&&r.until>now()?r.n:0}
const missed=(db,who,n)=>db.prepare('insert into tries(who,n,until) values(?,?,?) on conflict(who) do update set n=excluded.n,until=excluded.until').bind(who,n+1,now()+600).run();
async function session(db,name){const t=rnd();await db.batch([db.prepare('delete from sessions where seen<?').bind(now()-DAYS*86400),db.prepare('insert into sessions(hash,name,seen) values(?,?,?)').bind(await sha(t),name,now())]);return t}
async function me(db,q){
  const t=(q.headers.get('authorization')||'').replace(/^Bearer /,'');if(!/^[0-9a-f]{64}$/.test(t))return null;
  const h=await sha(t),r=await db.prepare('select s.name,s.seen,p.shown from sessions s join people p on p.name=s.name where s.hash=?').bind(h).first();
  if(!r||r.seen<now()-DAYS*86400)return null;
  if(r.seen<now()-3600)await db.prepare('update sessions set seen=? where hash=?').bind(now(),h).run();
  return{name:r.name,shown:r.shown,hash:h};
}
/* ---------- prices ---------- */
const KEY=/^(p\/[A-Za-z0-9][A-Za-z0-9 ._-]{0,39}|c\/[A-Za-z0-9_-]{1,40}|s)$/;
async function data(db){const r=await db.prepare("select k,v from kv where k='s' or k like 'p/%' or k like 'c/%'").all(),o={};for(const x of r.results)o[x.k]=JSON.parse(x.v);return o}
async function base(db){
  try{const r=await fetch(BASE,{cf:{cacheTtl:300}});if(r.ok){const t=await r.text();JSON.parse(t);if(t!==await get(db,'_base'))await put(db,'_base',t).run();return JSON.parse(t)}}catch(e){}
  const t=await get(db,'_base');if(!t)throw new Stop(503,'la liste de départ ne peut pas être lue');return JSON.parse(t);
}
const some=v=>v==null||v===0||v===''||v===false||(Array.isArray(v)&&!v.length)?undefined:v;
// the file that the website reads (same format as the Windows program)
export function siteText(B,over,origin){
  const old=new Map(B.products.map(p=>[p.ref,p])),all=new Map(old),bc=new Set(B.cats.map(c=>c.id)),cats=[];
  for(const[k,v]of Object.entries(over)){if(k.startsWith('p/')){const r=k.slice(2);!v||v.del||!v.fr?all.delete(r):all.set(r,{...v,ref:r})}else if(k.startsWith('c/')&&v&&v.id&&!bc.has(v.id))cats.push({id:v.id,n:v.fr})}
  cats.sort((a,b)=>a.id<b.id?-1:1);
  const P=[...all.values()].sort((a,b)=>a.ref<b.ref?-1:1).map(p=>{
    const b=old.get(p.ref),K=p.cols.map((c,j)=>{let k=c.k;if(b&&k==null){k=b.cols.findIndex(x=>x.fr===c.fr);if(k<0)k=undefined}if(!b)k=j;const o={};if(k!=null&&(!b||k<b.cols.length))o.k=k;if(!b||o.k==null||b.cols[k].fr!==c.fr)o.n=c.fr;return o});
    const m=/^u\/([A-Za-z0-9._-]+\.jpg)$/.exec(p.img||'');
    return{r:p.ref,c:p.cat,y:p.type,t:p.ttc?1:undefined,q:p.rows,k:K,p:p.p,first:some(p.first),min:some(p.min),mino:some(p.mino),over:some(p.over),sep:some(p.sep),from:some(p.from)&&1,u:b?undefined:some(p.ufr),n:!b||b.fr!==p.fr?p.fr:undefined,d:!b||(b.dfr||'')!==(p.dfr||'')?some(p.dfr):undefined,img:m?origin+'/u/'+m[1]:undefined}});
  return'window.PW_TARIF='+JSON.stringify({v:1,tva:1.2,c:cats,p:P}).replace(/</g,'\\u003c')+';\n';
}
async function refresh(db,origin){const B=await base(db),o=await data(db);await put(db,'_site',siteText(B,o,origin)).run();return{B,o}}
/* ---------- Shopify: price for one piece, with VAT, found by SKU ---------- */
const SKU={'MUG-PHOTO':'UV-06','MUG-MAGIQUE':'UV-07','GOURDE-UV':'UV-08','PUZZLE-PHOTO':'UV-13','BLOC-PLEXI':'UV-11','PHOTO-BOIS':'UV-12','PC-PLEXI':'UV-02','MAGNET-UV':'UV-03','MARQUE-PAGE':'UV-04','DECAPSULEUR':'UV-05','ETIQ-SAC':'UV-10','ATTRAPE-SOLEIL':'UV-15','TROPHEE-PLEXI':'UV-17','GOLF-3':'UV-16','LAMPE-LED':'LA-06','PRENOM-BOIS':'LA-05','PUZZLE-PRENOM':'LA-11','PLANCHE':'LA-03','VERRE-WHISKY':'LA-01','ARDOISE':'LA-04','GOURDE-LASER':'LA-02','CARNET-CUIR':'LA-07','PORTEFEUILLE':'LA-08','BOITE-BIJOUX':'LA-09','CAISSE-VIN':'LA-10','MIROIR':'LA-13','HORLOGE':'LA-14','PLAN-VILLE':'LA-15','DECOR-GATEAU':'LA-12','LIVRE-OR':'LA-16','CARTE-UV':'UV-99'};
const LUM={REC:0,COEU:5,RON:5,CHA:0,COU:5,SAN:0,AVE:5};   // carte lumineuse : options en plus, TTC
const HANDLE={'sans-titre-23-dec-a-15-07':'UV-99'};
export function wanted(B,over){const m=new Map(B.products.map(p=>[p.ref,p]));for(const[k,v]of Object.entries(over))if(k.startsWith('p/'))!v||v.del?m.delete(k.slice(2)):m.set(k.slice(2),v);
  const one=r=>{const p=m.get(r);if(!p||!p.p.length||p.p[0][0]==null)return null;return Math.round(p.p[0][0]*(p.ttc?1:1.2)*100+1e-6)/100};
  return(sku,handle)=>{const L=/^CARTE-LUM-([A-Z]+)-([A-Z]+)-([A-Z]+)$/.exec(sku||'');if(L){const b=one('UV-14');return b==null?null:Math.round((b+(LUM[L[1]]||0)+(LUM[L[2]]||0)+(LUM[L[3]]||0))*100)/100}
    const r=SKU[sku]||HANDLE[handle];if(r)return one(r);return m.has(sku)?one(sku):null}}
async function box(env){return crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',te.encode(env.SECRET)),'AES-GCM',false,['encrypt','decrypt'])}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))),un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function seal(env,o){const iv=crypto.getRandomValues(new Uint8Array(12));return b64(iv)+'.'+b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await box(env),te.encode(JSON.stringify(o))))}
async function unseal(env,s){const[a,b]=s.split('.');return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(a)},await box(env),un64(b))))}
async function shopToken(c){
  const r=await fetch(`https://${c.shop}/admin/oauth/access_token`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'client_credentials',client_id:c.id,client_secret:c.secret})});
  if(!r.ok)throw new Stop(400,r.status>=500?'Shopify ne répond pas':'Shopify refuse ces clés');const j=await r.json();if(!j.access_token)throw new Stop(400,'Shopify refuse ces clés');return j.access_token}
async function gql(c,t,query,variables){const r=await fetch(`https://${c.shop}/admin/api/2026-07/graphql.json`,{method:'POST',headers:{'content-type':'application/json','X-Shopify-Access-Token':t},body:JSON.stringify({query,variables})});if(!r.ok)throw new Stop(400,'Shopify a répondu '+r.status);const j=await r.json();if(j.errors)throw new Stop(400,/access|scope/i.test(JSON.stringify(j.errors))?'la clé Shopify n’a pas le droit de changer les produits':'Shopify : '+(j.errors[0]&&j.errors[0].message||'erreur'));return j.data}
async function shopify(env,B,over){
  const db=env.DB,k=await get(db,'_shopkey');if(!k)return null;
  let st;try{
    const c=await unseal(env,k),t=await shopToken(c),want=wanted(B,over);let after=null,n=0,seen=0;
    do{const d=await gql(c,t,'query($a:String){products(first:50,after:$a){pageInfo{hasNextPage endCursor}nodes{id handle variants(first:100){nodes{id sku price}}}}}',{a:after});
      for(const p of d.products.nodes){const V=[];for(const v of p.variants.nodes){const w=want(v.sku,p.handle);if(w==null)continue;seen++;if(Math.abs(+v.price-w)>.004)V.push({id:v.id,price:w.toFixed(2)})}
        if(V.length){const u=(await gql(c,t,'mutation($p:ID!,$v:[ProductVariantsBulkInput!]!){productVariantsBulkUpdate(productId:$p,variants:$v){userErrors{message}}}',{p:p.id,v:V})).productVariantsBulkUpdate;if(u.userErrors.length)throw new Stop(400,'Shopify : '+u.userErrors[0].message);n+=V.length}}
      after=d.products.pageInfo.hasNextPage?d.products.pageInfo.endCursor:null}while(after);
    st={on:true,ok:true,at:now(),n,seen};
  }catch(e){st={on:true,ok:false,at:now(),msg:e.status?e.message:'pas de connexion à Shopify'}}
  await put(db,'_shopst',JSON.stringify(st)).run();return st}
/* ---------- answers ---------- */
async function state(env,u){const db=env.DB,d=await data(db),st=await get(db,'_stamp')||'0',o={data:d,stamp:st,code:true,owner:!!u,cloud:true,shared:false,dir:'',site:{on:true,state:'ok'}};
  if(u){o.me=u.shown;o.people=(await db.prepare('select shown from people order by shown').all()).results.map(r=>r.shown);o.log=(await db.prepare('select at,who,ref,what from log order by id desc limit 30').all()).results;const s=await get(db,'_shopst');o.shopify=s?JSON.parse(s):{on:!!await get(db,'_shopkey')}}
  return o}
async function route(q,env,ctx){
  const U=new URL(q.url),P=U.pathname,db=env.DB,ip=q.headers.get('cf-connecting-ip')||'?',origin=U.origin;await init(db);
  if(q.method==='GET'||q.method==='HEAD'){
    if(P==='/tarif-logiciel.js'){let t=await get(db,'_site');if(!t){await refresh(db,origin);t=await get(db,'_site')}return new Response(t,{headers:{'content-type':'text/javascript; charset=utf-8','cache-control':'public, max-age=30'}})}
    if(P.startsWith('/u/')){const r=await db.prepare('select data from photos where name=?').bind(P.slice(3)).first();if(!r)throw new Stop(404,'photo introuvable');return new Response(new Uint8Array(r.data),{headers:{'content-type':'image/jpeg','cache-control':'public, max-age=31536000, immutable','x-content-type-options':'nosniff'}})}
    if(P==='/api/data')return Response.json(await state(env,await me(db,q)));
    if(P==='/api/ping')return Response.json({stamp:await get(db,'_stamp')||'0',owner:!!await me(db,q),site:{on:true,state:'ok'}});
    if(P==='/')return Response.redirect(SITE+'/gestion/',302);
    throw new Stop(404,'page introuvable')}
  if(q.method!=='POST')throw new Stop(405,'non');
  if(+(q.headers.get('content-length')||0)>3e6)throw new Stop(413,'fichier trop lourd');
  let b;try{b=await q.json()}catch(e){throw new Stop(400,'demande illisible')}
  if(P==='/api/login'){
    const n=login(b.user),who='l:'+n,w2='i:'+ip,k=await slow(db,who),k2=await slow(db,w2,20);if(!okKey(b.key))throw new Stop(400,'demande illisible');
    const r=await db.prepare('select shown,hash from people where name=?').bind(n).first(),h=await sha(n+':'+b.key);
    if(!same(h,r?r.hash:rnd())){await missed(db,who,k);await missed(db,w2,k2);throw new Stop(403,'identifiant ou mot de passe incorrect')}
    await db.prepare('delete from tries where who=?').bind(who).run();return Response.json({token:await session(db,n),me:r.shown})}
  if(P==='/api/join'){ // first time: a code, used once, then the person chooses the password
    const w='j:'+ip,k=await slow(db,w),n=login(b.user),h=await sha('invite:'+String(b.code||'').trim().toUpperCase().replace(/[^A-Z0-9]/g,'')),r=await db.prepare('select until from invites where hash=?').bind(h).first();
    if(!r||r.until<now()){await missed(db,w,k);throw new Stop(403,'code incorrect ou déjà utilisé')}
    if(!/^[a-z][a-z0-9._-]{1,23}$/.test(n)||!okKey(b.key))throw new Stop(400,'identifiant : lettres et chiffres, sans espace');
    if(await db.prepare('select 1 from people where name=?').bind(n).first())throw new Stop(400,'cet identifiant existe déjà');
    const shown=String(b.user).trim();await db.batch([db.prepare('delete from invites where hash=?').bind(h),db.prepare('insert into people(name,shown,hash) values(?,?,?)').bind(n,shown,await sha(n+':'+b.key))]);
    return Response.json({token:await session(db,n),me:shown})}
  const u=await me(db,q);if(!u)throw new Stop(401,'connectez-vous');
  if(P==='/api/logout'){await db.prepare('delete from sessions where hash=?').bind(u.hash).run();return Response.json({ok:true})}
  if(P==='/api/password'){
    const w='l:'+u.name,k=await slow(db,w),r=await db.prepare('select hash from people where name=?').bind(u.name).first();if(!okKey(b.key)||!okKey(b.next))throw new Stop(400,'demande illisible');
    if(!same(await sha(u.name+':'+b.key),r.hash)){await missed(db,w,k);throw new Stop(403,'identifiant ou mot de passe incorrect')}
    await db.batch([db.prepare('update people set hash=? where name=?').bind(await sha(u.name+':'+b.next),u.name),db.prepare('delete from sessions where name=?').bind(u.name)]);return Response.json({token:await session(db,u.name)})}
  if(P==='/api/image'){
    const ref=String(b.ref||'').replace(/[^A-Za-z0-9_-]/g,'')||'photo';let a;try{a=un64(b.data)}catch(e){throw new Stop(400,'photo illisible')}
    if(a.length<100||a.length>15e5||a[0]!==0xff||a[1]!==0xd8)throw new Stop(400,'photo illisible');
    const n=`${ref}-${(await sha(b.data)).slice(0,8)}.jpg`;await db.prepare('insert into photos(name,data) values(?,?) on conflict(name) do nothing').bind(n,a).run();return Response.json({path:'u/'+n})}
  if(P==='/api/set'){
    const E=Object.entries(b),S=[],del=[],up=[],L=[];if(!E.length||E.length>400)throw new Stop(400,'demande illisible');const o=await data(db),old=new Set((await base(db)).products.map(p=>'p/'+p.ref));
    for(const[k,v]of E){if(!KEY.test(k))throw new Stop(400,'référence non valable : '+k.slice(0,40));if(v===null)del.push(k);else{const j=JSON.stringify(v);if(typeof v!=='object'||j.length>1e5)throw new Stop(400,'demande illisible');up.push([k,j])}
      if(E.length<20&&k!=='s')L.push([k.slice(2),v===null?'origine':v.del?'supprime':(o[k]?!o[k].del:old.has(k))?'change':'ajoute'])}
    if(E.length>=20)L.push(['','sauvegarde']);
    if(del.length)S.push(db.prepare('delete from kv where k in(select value from json_each(?))').bind(JSON.stringify(del)));
    if(up.length)S.push(db.prepare("insert into kv(k,v) select json_extract(value,'$[0]'),json_extract(value,'$[1]') from json_each(?) where true on conflict(k) do update set v=excluded.v").bind(JSON.stringify(up)));
    if(L.length)S.push(db.prepare("insert into log(at,who,ref,what) select ?,?,json_extract(value,'$[0]'),json_extract(value,'$[1]') from json_each(?)").bind(now(),u.shown,JSON.stringify(L)));
    S.push(put(db,'_stamp',Date.now()+'-'+rnd(3)));await db.batch(S);const r=await refresh(db,origin);
    ctx.waitUntil(shopify(env,r.B,r.o));return Response.json(await state(env,u))}
  if(P==='/api/invite'){const c=Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[x%31]).join('');await db.prepare('insert into invites(hash,shown,until) values(?,?,?)').bind(await sha('invite:'+c),u.shown,now()+7*86400).run();return Response.json({code:c.slice(0,5)+'-'+c.slice(5)})}
  if(P==='/api/shopify'){
    if(b.off){await db.prepare("delete from kv where k in('_shopkey','_shopst')").run();return Response.json(await state(env,u))}
    if(!b.now){const c={shop:String(b.shop||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/\/.*$/,''),id:String(b.id||'').trim(),secret:String(b.secret||'').trim()};
      if(!/^[a-z0-9-]+\.myshopify\.com$/.test(c.shop)||!c.id||!c.secret)throw new Stop(400,'remplissez les 3 cases');await shopToken(c);await put(db,'_shopkey',await seal(env,c)).run()}
    const r=await refresh(db,origin);await shopify(env,r.B,r.o);return Response.json(await state(env,u))}
  throw new Stop(404,'page introuvable')}
export default{
  async fetch(q,env,ctx){
    const o=q.headers.get('origin'),pub=/^\/(tarif-logiciel\.js|u\/)/.test(new URL(q.url).pathname),ok=o&&(o===SITE||o==='https://printwaveo.fr'||(env.TEST&&o===env.TEST));
    const H=pub?{'access-control-allow-origin':'*'}:ok?{'access-control-allow-origin':o,'access-control-allow-headers':'content-type,authorization','access-control-allow-methods':'GET,POST','access-control-max-age':'86400',vary:'origin'}:{vary:'origin'};
    if(q.method==='OPTIONS')return new Response(null,{status:ok?204:403,headers:H});
    let r;try{if(o&&!ok&&!pub)throw new Stop(403,'adresse non autorisée');r=await route(q,env,ctx)}catch(e){r=new Response(e.status?e.message:'problème du serveur',{status:e.status||500,headers:{'content-type':'text/plain; charset=utf-8'}});if(!e.status)console.error(e&&e.stack||e)}
    r=new Response(r.body,r);for(const k in H)r.headers.set(k,H[k]);if(!r.headers.has('cache-control'))r.headers.set('cache-control','no-store');return r},
  async scheduled(ev,env,ctx){await init(env.DB);const r=await refresh(env.DB,env.ORIGIN);await shopify(env,r.B,r.o)}
};
