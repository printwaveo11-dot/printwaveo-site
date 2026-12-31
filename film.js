// The product viewer: one still scene per product, five examples to choose (tap, arrows or swipe). Nothing moves with the scroll.
import * as T from './three.module.min.js';
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),S=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t,TAU=Math.PI*2;
const key=(k,p)=>{if(p<=k[0][0])return k[0][1];const n=k.length;if(p>=k[n-1][0])return k[n-1][1];let i=0;while(p>k[i+1][0])i++;
  const s=j=>j<=0||j>=n-1?0:(()=>{const a=(k[j][1]-k[j-1][1])/(k[j][0]-k[j-1][0]),b=(k[j+1][1]-k[j][1])/(k[j+1][0]-k[j][0]);return a*b<=0?0:2*a*b/(a+b)})();
  const h=k[i+1][0]-k[i][0],t=(p-k[i][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*k[i][1]+(t3-2*t2+t)*h*s(i)+(3*t2-2*t3)*k[i+1][1]+(t3-t2)*h*s(i+1)};
export const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- renderer, shared by every page ---------- */
const cv=document.createElement('canvas');cv.className='gl';let R=null;
try{R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'})}catch(e){}
export const ok=!!R;
let ENV;
if(R){R.toneMapping=T.NeutralToneMapping;R.setClearColor(0,0);
 const s=new T.Scene(),box=(x,y,z,w,h,i,c=0xffffff)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 s.background=new T.Color(.035,.042,.06);box(0,9,1,9,7,3.2);box(-8,2.4,4,2.6,9,6.5);box(8.5,2,2.2,1.5,9,5);box(2.5,3,10,7,4.2,1.9);box(-3.4,-.6,10,7,6,1.15);box(0,-8,0,16,16,.10,0x8fa6ff);
 const g=new T.PMREMGenerator(R);ENV=g.fromScene(s,.018).texture;g.dispose()}
const TL=new T.TextureLoader(),cache={};
const tex=(f,note)=>cache[f]||(cache[f]=new Promise(r=>TL.load('x/'+f+'.webp',t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;note&&note();r(t)},undefined,()=>{note&&note();r(null)})));
const flat=(r,g,b)=>{const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle=`rgb(${r},${g},${b})`;x.fillRect(0,0,4,4);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const sr=(r,g,b)=>new T.Color().setRGB(r/255,g/255,b/255,T.SRGBColorSpace),CERA=sr(247,246,243);

/* ---------- materials ---------- */
const hole={value:0};
// a hole that opens around the vertical axis: the camera falls through it
const holed=m=>{const o=m.onBeforeCompile;m.transparent=true;m.onBeforeCompile=s=>{o&&o.call(m,s);s.uniforms.uH=hole;
  s.vertexShader='varying vec3 vWp;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;');
  s.fragmentShader='varying vec3 vWp;uniform float uH;\n'+s.fragmentShader.replace('#include <opaque_fragment>','if(uH>.001){float r=length(vWp.xz);diffuseColor.a*=smoothstep(uH-.14,uH+.02,r);outgoingLight*=mix(.12,1.,smoothstep(uH-.02,uH+.5,r));}\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'h'+m.uuid;return m};
// a face whose design is printed by a line of light (map: before, uB: after)
const LINE={print:[.25,.75,1],laser:[1,.42,.08],warm:[1,.72,.30]};
const printed=(kind,o,phys=true)=>{const u={uB:{value:null},uW:{value:1},uL:{value:0},uG:{value:0},uC:{value:new T.Color(...LINE[kind])}},m=phys?new T.MeshPhysicalMaterial({roughness:.34,clearcoat:1,clearcoatRoughness:.045,side:2,...o}):new T.MeshStandardMaterial({side:2,...o});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.fragmentShader='uniform sampler2D uB;uniform float uW,uL,uG;uniform vec3 uC;\n'+s.fragmentShader
    .replace('#include <map_fragment>','vec4 cA=texture2D(map,vMapUv),cB=texture2D(uB,vMapUv);float ed=uW*1.12-.06,hid=step(.995,vMapUv.y);vec4 cM=mix(cA,cB,smoothstep(ed+.004,ed-.004,vMapUv.y)*(1.-hid));diffuseColor*=cM;')
    .replace('#include <emissivemap_fragment>','float dl=vMapUv.y-ed;totalEmissiveRadiance+=uL*(1.-hid)*(uC*2.6*exp(-abs(dl)*55.)*step(0.,dl)+uC*1.2*exp(-abs(dl)*20.)+vec3(1.6)*exp(-abs(dl)*320.))+cM.rgb*uG;')};
  m.customProgramCacheKey=()=>'p'+m.uuid;m.userData=u;return m};
const phys=o=>new T.MeshPhysicalMaterial({roughness:.34,clearcoat:1,clearcoatRoughness:.045,side:2,...o}),std=o=>new T.MeshStandardMaterial({side:2,...o});

/* ---------- shapes ---------- */
const H=2.3,prof=(()=>{const p=[[.001,-1.13],[.80,-1.13],[.84,-1.15],[.90,-1.15],[.955,-1.125],[.99,-1.07],[1,-1]];for(let i=1;i<9;i++)p.push([1,-1+i*.26]);
  p.push([1,1.10],[.994,1.128],[.975,1.146],[.95,1.15],[.925,1.143],[.912,1.12],[.908,1.08],[.905,.5],[.905,0],[.90,-.6]);return p.map(a=>new T.Vector2(...a))})();
const body=(seg,cut=0)=>{const pr=prof.slice(cut),g=new T.LatheGeometry(pr,seg,-Math.PI,TAU),p=g.attributes.position,u=g.attributes.uv,n=pr.length;for(let i=0;i<p.count;i++)u.setY(i,i%n>=18-cut?.999:cl((p.getY(i)+H/2)/H,.001,.999));return g};
const handle=(A,B)=>{const c=new T.CatmullRomCurve3([[.90,.70],[1.16,.775],[1.52,.70],[1.76,.38],[1.79,-.06],[1.65,-.46],[1.36,-.73],[1.10,-.79],[.90,-.74]].map(a=>new T.Vector3(a[0],a[1],0)),false,'centripetal');
  const P=[],N=[],I=[],q=new T.Vector3;for(let i=0;i<=A;i++){const t=i/A;c.getPointAt(t,q);const d=c.getTangentAt(t),nx=-d.y,ny=d.x,e=Math.min(t,1-t),f=1+.5*Math.exp(-((e/.055)**2)),ra=.108*f,rb=.165*f;
    for(let j=0;j<=B;j++){const a=j/B*TAU,s=Math.sin(a),k=Math.cos(a),sg=(v,p)=>Math.sign(v)*Math.abs(v)**p,x=sg(k,.86)*ra,z=sg(s,.86)*rb;P.push(q.x+nx*x,q.y+ny*x,z);const m=new T.Vector3(nx*k/ra,ny*k/ra,s/rb).normalize();N.push(m.x,m.y,m.z)}}
  for(let i=0;i<A;i++)for(let j=0;j<B;j++){const a=i*(B+1)+j,b=a+B+1;I.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g};
// flat panel with round corners. Returns [front and back faces, edge]
const round=(w,h,r)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,1.5*Math.PI);return s};
const circ=r=>{const s=new T.Shape();s.absarc(0,0,r,0,TAU);return s};
const slab=(sh,w,h,d,seg=16)=>{const f=new T.ShapeGeometry(sh,seg),p=f.attributes.position,u=f.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);
  const b=f.clone().rotateY(Math.PI);f.translate(0,0,d/2);b.translate(0,0,-d/2);const pts=sh.extractPoints(seg).shape,P=[],N=[],I=[];pts.push(pts[0]);
  pts.forEach((q,i)=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],n=new T.Vector2(c.y-a.y,a.x-c.x).normalize();for(const z of[d/2,-d/2]){P.push(q.x,q.y,z);N.push(n.x,n.y,0)}if(i){const k=i*2;I.push(k-2,k-1,k,k,k-1,k+1)}});
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(P,3));e.setAttribute('normal',new T.Float32BufferAttribute(N,3));e.setIndex(I);return[f,b,e]};
// clothes: the picture of the garment, blown up into a soft volume
const puff=(img,w,h,thick,nx=46,ny=58)=>{const c=document.createElement('canvas');c.width=nx+1;c.height=ny+1;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,nx+1,ny+1);const a=x.getImageData(0,0,nx+1,ny+1).data,D=new Float32Array((nx+1)*(ny+1)),I=(i,j)=>j*(nx+1)+i;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)D[I(i,j)]=a[I(i,j)*4+3]>120&&j>ny*.075?1e3:0;const q=Math.SQRT2;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){let d=D[I(i,j)];if(i)d=Math.min(d,D[I(i-1,j)]+1);if(j)d=Math.min(d,D[I(i,j-1)]+1);if(i&&j)d=Math.min(d,D[I(i-1,j-1)]+q);if(j&&i<nx)d=Math.min(d,D[I(i+1,j-1)]+q);D[I(i,j)]=d}
  for(let j=ny;j>=0;j--)for(let i=nx;i>=0;i--){let d=D[I(i,j)];if(i<nx)d=Math.min(d,D[I(i+1,j)]+1);if(j<ny)d=Math.min(d,D[I(i,j+1)]+1);if(i<nx&&j<ny)d=Math.min(d,D[I(i+1,j+1)]+q);if(j<ny&&i)d=Math.min(d,D[I(i-1,j+1)]+q);D[I(i,j)]=d}
  const mk=s=>{const g=new T.PlaneGeometry(w,h,nx,ny),p=g.attributes.position;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const d=Math.max(0,D[I(i,j)]-1),z=thick*Math.sqrt(1-(1-Math.min(1,d/11))**2);p.setZ(I(i,j),s*(z+.004)+(j>ny*.8?.02*Math.sin(i*.9)*Math.min(1,d/3):0))}g.computeVertexNormals();if(s<0){const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))}return g};return[mk(1),mk(-.8)]};
// split ring and small links for the keyrings
const merge=l=>{const P=[],N=[],U=[],I=[];let o=0;for(const g of l){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(const i of g.index.array)I.push(i+o);o+=g.attributes.position.count}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g};
const rings=()=>merge([new T.TorusGeometry(.40,.036,14,64).translate(0,1.02,0),new T.TorusGeometry(.385,.030,14,64).translate(0,1.02,.05),new T.TorusGeometry(.105,.026,10,28).rotateY(Math.PI/2).translate(0,.60,0),new T.TorusGeometry(.105,.026,10,28).translate(0,.46,0),new T.TorusGeometry(.10,.026,10,28).rotateY(Math.PI/2).translate(0,.33,0)]);

/* ---------- the products ----------
   five examples each: design = file in x/, a and b = glow behind, k and q = colours of the two lamps.
   box = what the camera must show: left, right, bottom, top (small = on a phone).
   build(t) gives: one(i) = pieces of the object {g,m,face} ; the face carries the design ; tex(i) = [blank, design] */
export const SCENES={
 mug:{kind:'print',steam:1,box:[-1,1.8,0,2.55],base:['cafe'],models:[
   {f:['lion'],a:[255,96,40],b:[176,30,255],k:0xff7a2e,q:0xa53cff},{f:['maman'],a:[255,92,150],b:[255,150,120],k:0xff86b4,q:0xffb08a},{f:['famille'],a:[40,140,255],b:[20,70,220],k:0x58b0ff,q:0x2b62ff},
   {f:['vmpapa'],a:[70,120,255],b:[30,60,200],k:0x7aa8ff,q:0x4a6cff},{f:['vmchien'],a:[255,190,70],b:[40,150,230],k:0xffcf7a,q:0x4ab4ff}],
  build(t){const w=flat(247,246,243),coffee=new T.MeshPhysicalMaterial({map:t.cafe,roughness:.75,specularIntensity:.25,clearcoat:.1,clearcoatRoughness:.1,envMapIntensity:.95}),cer=phys({color:CERA}),gc=new T.CircleGeometry(.906,64).rotateX(-Math.PI/2).translate(0,.80,0),bg=body(128),hg=handle(72,24);
   return{one:()=>[{g:bg,face:1,o:{}},{g:hg,m:cer},{g:gc,m:coffee}],tex:i=>[w,t[SCENES.mug.models[i].f[0]]]}}},
 stickers:{kind:'print',turn:1,low:.10,box:[-1.3,1.3,-.1,2.35],base:[],models:[
   {f:['s0'],a:[40,140,255],b:[20,70,220],k:0x58b0ff,q:0x2b62ff},{f:['s1'],a:[255,96,40],b:[176,30,255],k:0xff7a2e,q:0xa53cff},{f:['s2'],a:[255,180,40],b:[30,140,255],k:0xffc45a,q:0x3fa0ff},
   {f:['vs3'],a:[90,130,255],b:[230,180,60],k:0x8fb0ff,q:0xffcf6a},{f:['vs4'],a:[255,110,150],b:[255,150,170],k:0xff9ab8,q:0xffb0c4}],
  build(t){const w=flat(251,251,250),g=new T.PlaneGeometry(2.6,2.6,40,40),b=g.clone().translate(0,0,-.03),bk=std({color:0xd9dce2,roughness:.8,alphaTest:.5});
   // the corner peels off a little
   const p=g.attributes.position,q=b.attributes.position,A=.72,r=.34;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=(x-y)*Math.SQRT1_2-A;if(d>0){const th=Math.min(d/r,2.6),e=Math.max(0,d-2.6*r),n=r*Math.sin(th)+e*Math.cos(2.6),z=r*(1-Math.cos(th))+e*Math.sin(2.6),m=(n-d)*Math.SQRT1_2;p.setXYZ(i,x+m,y-m,z);q.setXYZ(i,x+m,y-m,z-.02)}}g.computeVertexNormals();b.computeVertexNormals();
   return{outline:1,own:1,one:()=>[{g,face:1,o:{alphaTest:.5,roughness:.5,clearcoat:.28,clearcoatRoughness:.2,envMapIntensity:1.3}},{g:b,m:bk,shape:1}],tex:i=>[w,t[SCENES.stickers.models[i].f[0]]]}}},
 tshirt:{kind:'print',turn:1,rail:1,low:-.55,box:[-1.2,1.2,0,2.95],base:[],models:[
   {f:['vt0','vtb0'],a:[255,96,40],b:[176,30,255],k:0xff7a2e,q:0xa53cff},{f:['vt1','vtb1'],a:[40,140,255],b:[20,70,220],k:0x58b0ff,q:0x2b62ff},{f:['vt2','vtb2'],a:[40,200,170],b:[255,180,40],k:0x7af0d0,q:0xffcf7a},
   {f:['vt3','vtb3'],a:[60,110,255],b:[255,190,60],k:0x7fa4ff,q:0xffd27a},{f:['vt4','vtb4'],a:[255,60,60],b:[255,130,70],k:0xff7a70,q:0xffa070}],
  build(t){const G={},o={alphaTest:.45,roughness:.92,envMapIntensity:.72},geo=i=>G[i]||(G[i]=puff(t['vt'+i].image,2.42,3,.24));
   return{matte:1,own:1,geo,one:()=>[{g:geo(0)[0],face:1,o},{g:geo(0)[1],back:1,m:std({...o})}],tex:i=>[t['vtb'+i],t['vt'+i]]}}},
 nfc:{kind:'laser',turn:1,low:.12,box:[-1.95,1.75,0,3.4],small:[-1.75,1.45,0,3.2],base:['phone'],models:[
   {f:['n0'],a:[20,130,255],b:[0,60,220],k:0x58b0ff,q:0x2b62ff},{f:['n1'],a:[232,180,80],b:[180,110,30],k:0xffd27a,q:0xff9a3c},{f:['n2'],a:[255,95,74],b:[255,79,160],k:0xff7a5a,q:0xff4fa0},
   {f:['vn3'],a:[90,140,230],b:[233,196,106],k:0x9ac0ff,q:0xffd98a},{f:['vn4'],a:[190,60,255],b:[241,7,163],k:0xc07aff,q:0xff5ac0}],
  build(t){const w=3.3,h=2.079,A=slab(round(w,h,.17),w,h,.05),edge=std({color:0x2a3a5c,metalness:.6,roughness:.3,emissive:0x2f8dff,emissiveIntensity:1.5}),bk=flat(12,13,16),back=phys({color:0x0c0d10,roughness:.42,clearcoat:.6});
   return{one:()=>[{g:A[0],face:1,o:{roughness:.55,clearcoat:.30,clearcoatRoughness:.16,envMapIntensity:.95}},{g:A[1],m:back},{g:A[2],m:edge}],tex:i=>[bk,t[SCENES.nfc.models[i].f[0]]],
    // the telephone behind the card, and the waves
    extra(sc){const g=new T.Group,a=slab(round(1.62,3.37,.24),1.62,3.37,.16,20),s=new T.ShapeGeometry(round(1.5,3.25,.19),16),u=s.attributes.uv,p=s.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1.5+.5,p.getY(i)/3.25+.5);
     const ft=std({color:0x0a0b0e,metalness:.4,roughness:.3});g.add(new T.Mesh(a[0],ft),new T.Mesh(a[1],ft),new T.Mesh(a[2],std({color:0xb9bec8,metalness:1,roughness:.25})),new T.Mesh(s.translate(0,0,.083),new T.MeshBasicMaterial({map:t.phone,toneMapped:false})));sc.add(g);
     const wv=[0,1,2,3].map(i=>{const m=new T.Mesh(new T.RingGeometry(.30+i*.22,.37+i*.22,40,1,Math.PI*.30,Math.PI*.40),new T.MeshBasicMaterial({color:0x35b4ff,transparent:true,opacity:.7,side:2,depthWrite:false}));sc.add(m);return m});
     return tall=>{g.position.set(tall?.62:.86,1.72,-.95);g.rotation.set(-.06,-.30,-.10);g.scale.setScalar(tall?.86:1);wv.forEach(m=>{m.position.set(tall?-.52:-.72,2.12,-.15);m.rotation.set(0,.15,.35)})}},
    pose(s,tall){s.position.x=tall?-.42:-.62;s.position.y-=.20;s.scale.setScalar(.8);return .38}}}},
 light:{kind:'warm',turn:1,low:.20,box:[-1.55,1.55,-.35,2.2],night:'#0a0603',base:['bois'],models:[
   {f:['l0'],a:[255,170,70],b:[255,110,40],k:0xffb765,q:0xff8a3c,g:0xffc27a},{f:['l1'],a:[70,160,255],b:[40,90,240],k:0x74b8ff,q:0x4a78ff,g:0x8cc4ff},{f:['l2'],a:[255,120,170],b:[180,80,255],k:0xff8fc0,q:0xb06aff,g:0xffa3cf},
   {f:['l3'],a:[255,190,110],b:[200,130,80],k:0xffcf96,q:0xffa870,g:0xffd9a8},{f:['l6'],a:[255,120,60],b:[230,70,60],k:0xff9d6e,q:0xff6a5a,g:0xff9d6e}],
  build(t){const w=2.75,h=2.154,A=slab(round(w,h,.24),w,h,.09).map(g=>g.translate(0,.17,0)),base=slab(round(3.05,.80,.36),3.05,.80,.36,14).map(g=>g.rotateX(-Math.PI/2).translate(0,-1.08,0)),bs=base[2];
   const u=[],p=bs.attributes.position;for(let i=0;i<p.count;i++)u.push(p.getX(i)*.31+.5+p.getZ(i)*.02,p.getY(i)*1.6);bs.setAttribute('uv',new T.Float32BufferAttribute(u,2));t.bois.wrapT=T.MirroredRepeatWrapping;
   const wood=std({map:t.bois,roughness:.55,envMapIntensity:1.1}),clear=flat(38,40,48);
   const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.45,'rgba(255,255,255,.24)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
   const hg=new T.PlaneGeometry(5.4,4.6).translate(0,.1,0);
   return{one:()=>[{g:A[0],face:1,o:{roughness:.4,clearcoat:.16}},{g:A[1],m:std({color:0x15161a,roughness:.2}),lit:.25},{g:A[2],m:std({color:0x222222,emissive:0xffffff,emissiveIntensity:0,roughness:.2}),lit:2.2},{g:base[0],m:wood},{g:base[1],m:wood},{g:bs,m:wood},{g:hg,m:new T.MeshBasicMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:2}),halo:.55}],tex:i=>[clear,t[SCENES.light.models[i].f[0]]],glow:i=>SCENES.light.models[i].g}}},
 key:{kind:'laser',turn:1,rail:1,low:-.42,box:[-1.15,1.15,-.12,2.88],night:'#12040d',base:[],models:[
   {n:0,f:['k0','kb0'],a:[255,90,150],b:[60,110,255],k:0xff8fb4,q:0x5a8bff},{n:1,f:['k1','kb1'],a:[255,170,90],b:[255,90,120],k:0xffc27a,q:0xff7a9a},{n:2,f:['k2','kb2'],a:[255,110,190],b:[170,70,255],k:0xff9ad0,q:0xb377ff},
   {n:6,f:['k6','kb6'],a:[70,180,230],b:[255,180,60],k:0x7ad0ff,q:0xffcf7a},{n:5,f:['k5','kb5'],a:[230,190,110],b:[90,110,170],k:0xffe0a0,q:0x9ab4ff}],
  // every keyring has its own shape and material: 0 steel tag, 1 wooden disc, 2 heart, 5 dark steel tag, 6 acrylic disc
  build(t){const chrome=std({color:0xd9dde4,metalness:1,roughness:.17,envMapIntensity:1.25}),rg=rings(),y=-.56,num=i=>SCENES.key.models[i].n,sh={0:'tag',1:'disc',2:'heart',5:'tag',6:'disc'};
   const A={tag:slab(round(2.3,1.47,.20),2.3,1.47,.13,16).map(g=>g.translate(0,y+.07,0)),disc:slab(circ(.92),1.84,1.84,.13,48).map(g=>g.translate(0,y-.07,0)),heart:[0,1,2,3,4,5].map(i=>new T.PlaneGeometry(2.05,1.71).translate(0,y,.06-i*.024))};
   const mat={0:{metalness:.85,roughness:.30,clearcoat:.15,envMapIntensity:1.2},1:{roughness:.62,clearcoat:.12},2:{roughness:.12,alphaTest:.5},5:{metalness:.7,roughness:.35,clearcoat:.4},6:{roughness:.2}};
   const edge={0:std({color:0xc6cbd3,metalness:1,roughness:.24}),1:std({color:0xb98552,roughness:.7}),5:std({color:0x24262b,metalness:.8,roughness:.3}),6:std({color:0xdfe5ee,roughness:.25})},back={0:std({color:0xc6cbd3,metalness:1,roughness:.3}),1:std({color:0xcfa06a,roughness:.6}),5:std({color:0x24262b,metalness:.7,roughness:.35}),6:std({color:0xe8edf4,roughness:.6})};
   return{sets:1,own:1,one:i=>{const k=num(i),s=A[sh[k]],o=mat[k],l=sh[k]==='heart'?[...s.slice(1).map(g=>({g,m:phys({map:t['k'+k],...o,color:0xffd9ec})})),{g:s[0],face:1,o}]:[{g:s[0],face:1,o},{g:s[1],m:back[k]},{g:s[2],m:edge[k]}];return[...l,{g:rg,m:chrome}]},tex:i=>[t['kb'+num(i)],t['k'+num(i)]]}}}
};

/* ---------- the viewer ---------- */
let current=null;
export async function start(root,id){stop();const C=SCENES[id],$=s=>root.querySelector(s),stage=$('.stage'),me={dead:false};current=me;
 const pick=$('.pick'),btns=[...pick.children],end=$('.end'),n=C.models.length,L={},load=l=>Promise.all(l.map(f=>tex(f).then(t=>{L[f]=t})));
 stage.style.setProperty('--night',C.night||'#050914');
 const lamp=i=>{const m=C.models[i];stage.style.setProperty('--glow',m.a);stage.style.setProperty('--glow2',m.b)};lamp(0);
 const under=()=>{const r=stage.getBoundingClientRect();pick.style.bottom=r.width<r.height?end.offsetHeight+40+'px':''};under();
 await load([...C.base,...C.models[0].f]);if(me.dead)return;
 stage.querySelector('.slot').append(cv);
 const K=C.build(L),scene=new T.Scene,cam=new T.PerspectiveCamera(30,1,.05,240);scene.environment=ENV;
 const L1=new T.DirectionalLight(0xffffff,3.4*(K.matte?.34:1)),L2=new T.DirectionalLight(0xffffff,2.8*(K.matte?.34:1));L1.position.set(5,3.2,-4.5);L2.position.set(-5,2.2,-4);L1.target.position.set(0,1,0);L2.target.position.set(0,1,0);scene.add(L1,L1.target,L2,L2.target);
 const lift=-(C.low||0),D=[],vars=[],star=new T.Group,refl=new T.Group;scene.add(star,refl);let model=0,from=0,want=0,sw=1,swT=0;
 /* the object with a printable face; every keyring has its own shape, so its own set of pieces */
 const mk=i=>{const g=new T.Group,v={g,shapes:[],lit:[],halo:[]};for(const q of K.one(i)){let m;if(q.face){m=v.mat=printed(C.kind,q.o||{},!K.matte);
    if(K.outline){const b=m.onBeforeCompile;m.onBeforeCompile=s=>{b.call(m,s);s.fragmentShader=s.fragmentShader.replace('cB=texture2D(uB,vMapUv);','cB=texture2D(uB,vMapUv);if(cA.a>.999)cA.a=cB.a;')}}}
   else{m=q.m.clone();if(q.shape){m.map=K.tex(i)[1];m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor.a*=texture2D(map,vMapUv).a;')};m.customProgramCacheKey=()=>'s'+m.uuid}if(q.back)m.map=K.tex(i)[0]}
   D.push(m);const e=new T.Mesh(q.g,m);g.add(e);if(q.face)v.face=e;if(q.shape)v.shapes.push(e);if(q.back)v.back=e;if(q.lit)v.lit.push([m,q.lit]);if(q.halo){v.halo.push([m,q.halo]);e.renderOrder=3}}
  [v.mat.map,v.mat.userData.uB.value]=K.tex(i);v.r=g.clone();v.r.traverse(o=>o.renderOrder=-2);star.add(v.g);refl.add(v.r);return v};
 const get=i=>{const j=K.sets?i:0;return vars[j]||(vars[j]=mk(j))};
 /* floor */
 const fl=new T.Mesh(new T.PlaneGeometry(90,90).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:.8},s:{value:C.rail?.45:.9},col:{value:new T.Color(C.night||'#050914')},lg:{value:new T.Color(0)}},
  vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 w;uniform float a,s;uniform vec3 col,lg;void main(){float d=length(w.xz);float sh=s*exp(-pow(max(d-.35,0.)/.62,2.));vec3 k=col+vec3(.004,.0056,.012)*exp(-d*d/26.);gl_FragColor=vec4(mix(k,vec3(0.),sh)+lg*exp(-d*d/3.4),max(a,sh)*(1.-smoothstep(2.6,8.5,d)));\n#include <colorspace_fragment>\n}'}));
 fl.renderOrder=-1;scene.add(fl);D.push(fl.material);
 /* steam over the coffee: one still picture */
 if(C.steam){const m=new T.Mesh(new T.PlaneGeometry(2.6,3.4),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float f(vec2 p){return .5*n(p)+.25*n(p*2.03)+.125*n(p*4.1)+.0625*n(p*8.3);}void main(){vec2 p=v;p.x+=(f(vec2(v.y*1.6-.88,3.))-.45)*.55*v.y;float a=f(vec2(p.x*3.2,p.y*1.5-1.2))*1.5;a=smoothstep(.42,1.15,a);float w=mix(.16,.42,v.y);a*=smoothstep(w,0.,abs(p.x-.5))*smoothstep(0.,.14,v.y)*pow(1.-v.y,1.3);gl_FragColor=vec4(vec3(.92,.95,1.),a*.5);}`}));m.position.y=3.5;scene.add(m);D.push(m.material)}
 const extra=K.extra&&K.extra(scene);

 /* one picture */
 let W=1,HT=1,tall=false;
 function draw(){const[x0,x1,y0,y1]=tall&&C.small||C.box,F=pick.offsetTop-(tall?10:30),mid=F/2+(tall?4:12),k=.536,th=.105,cx=(x0+x1)/2,cy=(y0+y1)/2;
  const d=Math.max((y1-y0)*HT/(k*F*.94),(x1-x0)*HT/(k*W*(tall?.90:.34)));cam.aspect=W/HT;cam.position.set(cx,cy+d*Math.sin(th),d*Math.cos(th));cam.lookAt(cx,cy,0);cam.setViewOffset(W,HT,tall?0:-.20*W,HT/2-mid,W,HT);cam.updateProjectionMatrix();stage.style.setProperty('--mid',tall?F-34+'px':mid+'px');
  const e=S(0,1,sw),old=sw<1,i=old&&K.own&&e<.5?from:model,v=get(i),u=v.mat.userData,[a,b]=K.tex(i);vars.forEach(x=>{x.g.visible=x.r.visible=x===v});
  if(K.geo){[v.face.geometry,v.back.geometry]=K.geo(i);v.back.material.map=a;v.r.children.forEach((m,j)=>m.geometry=v.g.children[j].geometry)}for(const s of v.shapes)s.material.map=b;
  if(old&&!K.own){v.mat.map=K.tex(from)[1];u.uB.value=b;u.uW.value=e;u.uL.value=Math.sin(Math.PI*e)}else{v.mat.map=a;u.uB.value=b;u.uW.value=old?Math.abs(1-2*e):1;u.uL.value=old?Math.sin(Math.PI*cl(sw)):0}
  if(K.glow){const c=new T.Color(K.glow(e<.5&&old?from:model));for(const[m,q]of v.lit){m.emissive.copy(c);m.emissiveIntensity=q*(old?Math.abs(1-2*e):1)}for(const[m,q]of v.halo){m.color.copy(c);m.opacity=q}u.uG.value=.42;fl.material.uniforms.lg.value.copy(c).multiplyScalar(.16)}
  L1.color.set(C.models[model].k);L2.color.set(C.models[model].q);
  star.position.set(0,1.15+lift*(C.rail?.65:1),0);star.scale.setScalar(1);star.rotation.y=(C.turn?0:-.20)+(K.pose?K.pose(star,tall):C.turn?-.24:0);refl.position.set(star.position.x,-star.position.y,0);refl.rotation.y=star.rotation.y;refl.scale.set(star.scale.x,-star.scale.y,star.scale.z);
  extra&&extra(tall);fl.material.uniforms.a.value=tall?.95:.80;R.render(scene,cam)}
 let busy=false;const wake=()=>{if(!busy&&!me.dead){busy=true;requestAnimationFrame(tick)}};
 function tick(t){busy=false;if(me.dead)return;if(sw<1){sw=still?1:cl((t-swT)/(K.own?1200:900));wake()}draw()}
 function size(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);HT=Math.max(1,r.height);tall=W<HT;R.setPixelRatio(Math.max(1,Math.min(devicePixelRatio||1,W*HT>1.6e6?1.5:2)));R.setSize(W,HT,false);under();draw()}
 const ro=new ResizeObserver(size);ro.observe(stage);

 /* choosing an example: tap a picture, an arrow, or swipe */
 async function choose(i){i=(i%n+n)%n;if(i===want)return;want=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));lamp(i);await load(C.models[i].f);if(me.dead||want!==i||i===model)return;from=model;model=i;sw=0;swT=performance.now();wake()}
 pick.onclick=e=>{const b=e.target.closest('button');if(b)choose(btns.indexOf(b))};
 stage.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>choose(want+ +b.dataset.go));
 let x0=null;cv.onpointerdown=e=>{x0=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>36)choose(want+(e.clientX<x0?1:-1));x0=null};cv.onpointercancel=()=>x0=null;
 const lost=()=>wake();cv.addEventListener('webglcontextrestored',lost);
 me.stop=()=>{me.dead=true;ro.disconnect();cv.removeEventListener('webglcontextrestored',lost);cv.onpointerdown=cv.onpointerup=cv.onpointercancel=null;scene.traverse(o=>{if(o.geometry)o.geometry.dispose()});D.forEach(m=>m.dispose());cv.remove()};
 size();stage.classList.add('on');root.dataset.ready=id;window.__film={draw,choose,finish(){sw=1;draw()},id};
 // the other examples, ready before they are asked
 for(const m of C.models.slice(1)){await load(m.f);if(me.dead)return}root.dataset.tout=id}
// what the home film (atelier.js) shares with this file
export{T,R,cv,cl,S,mix,key,TAU,slab,round,circ,flat,phys,std,hole,holed};export const take=me=>{current=me};
export function stop(){if(current){current.stop?current.stop():current.dead=true;current=null}}
