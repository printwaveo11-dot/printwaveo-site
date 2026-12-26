// The scroll film: one engine, one set of objects per product.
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
const rings=lo=>merge([new T.TorusGeometry(.40,.036,lo?8:14,lo?28:64).translate(0,1.02,0),new T.TorusGeometry(.385,.030,lo?8:14,lo?28:64).translate(0,1.02,.05),new T.TorusGeometry(.105,.026,lo?6:10,lo?12:28).rotateY(Math.PI/2).translate(0,.60,0),new T.TorusGeometry(.105,.026,lo?6:10,lo?12:28).translate(0,.46,0),new T.TorusGeometry(.10,.026,lo?6:10,lo?12:28).rotateY(Math.PI/2).translate(0,.33,0)]);

/* ---------- the products ----------
   build(load) gives: parts(k,lo) = pieces of design k: {g,m,face} ; face pieces carry the design */
const W3=(a,b,c)=>[a,b,c];
export const SCENES={
 mug:{kind:'print',models:[{t:'r0',a:[255,96,40],b:[176,30,255],k:0xff7a2e,q:0xa53cff,z:'25% 50%/auto 128%'},{t:'r2',a:[255,92,150],b:[255,150,120],k:0xff86b4,q:0xffb08a,z:'25% 50%/auto 128%'},{t:'r1',a:[40,140,255],b:[20,70,220],k:0x58b0ff,q:0x2b62ff,z:'27% 50%/auto 128%'}],
  files:['lion','maman','famille','cafe','r0','r1','r2','r3','r4','r5','r6','r7'],hy:.80,turn:0,steam:1,order:[-1,0,3,7,2,6,1,4,5,0,3,7,2,6,4,1,5,3,0,7,2,4,6,1,5,2],
  build(t){const w=flat(247,246,243),coffee=new T.MeshPhysicalMaterial({map:t.cafe,roughness:.75,specularIntensity:.25,clearcoat:.1,clearcoatRoughness:.1,envMapIntensity:.95}),cer=phys({color:CERA}),gc=new T.CircleGeometry(.906,64).rotateX(-Math.PI/2).translate(0,.80,0);
   const big=[body(128),body(128,4),handle(72,24)],sm=[body(56),handle(30,12)],rm=[0,1,2,3,4,5,6,7].map(i=>phys({map:t['r'+i]}));
   return{one:(first)=>[{g:first?big[1]:big[0],face:1,o:{}},{g:big[2],m:cer},{g:gc,m:coffee,hole:1}],tex:i=>[w,[t.lion,t.maman,t.famille][i]],ring:k=>[{g:sm[0],m:rm[k]},{g:sm[1],m:cer},{g:gc,m:coffee}]}}},
 stickers:{kind:'print',models:[{t:'s0',a:[40,140,255],b:[20,70,220],k:0x58b0ff,q:0x2b62ff,z:'50% 50%/92%'},{t:'s1',a:[255,96,40],b:[176,30,255],k:0xff7a2e,q:0xa53cff,z:'50% 50%/96%'},{t:'s2',a:[255,180,40],b:[30,140,255],k:0xffc45a,q:0x3fa0ff,z:'50% 50%/96%'}],
  files:['s0','s1','s2','s3','s4','s5','s6','s7'],turn:1,flat:1,low:.10,big:.76,order:[-1,3,1,5,2,6,4,7,0,3,1,5,2,6,4,7,3,1,5,2,6,4,7,3,2,5],
  build(t){const w=flat(251,251,250),g=new T.PlaneGeometry(2.6,2.6,40,40),b=g.clone().translate(0,0,-.03),s=new T.PlaneGeometry(2.6,2.6),bk=std({color:0xd9dce2,roughness:.8,alphaTest:.5}),a={alphaTest:.5};
   return{one:()=>[{g,face:1,o:{...a,roughness:.5,clearcoat:.28,clearcoatRoughness:.2,envMapIntensity:1.3}},{g:b,m:bk,shape:1}],tex:i=>[w,t['s'+i]],own:1,ring:k=>[{g:s,m:phys({map:t['s'+k],alphaTest:.5,roughness:.5,clearcoat:.28,clearcoatRoughness:.2,envMapIntensity:1.25})},{g:s.clone().translate(0,0,-.03),m:std({color:0xd9dce2,alphaMap:null,map:t['s'+k],alphaTest:.5,emissive:0xffffff,emissiveIntensity:.0,roughness:.8})}],
    // the corner peels off at the end
    each(st,p){const k=S(.90,.985,p),pr=st.face.geometry.attributes.position,q=st.shapes[0].geometry.attributes.position;if(st.last===k)return;st.last=k;const src=g.userData.p||(g.userData.p=pr.array.slice());const A=mix(2.2,.72,k),r=.34;
      for(let i=0;i<pr.count;i++){const x=src[i*3],y=src[i*3+1],d=(x-y)*Math.SQRT1_2-A;let X=x,Y=y,Z=0;if(d>0){const th=Math.min(d/r,2.6),e=Math.max(0,d-2.6*r),n=r*Math.sin(th)+e*Math.cos(2.6);Z=r*(1-Math.cos(th))+e*Math.sin(2.6);const m=n-d;X+=m*Math.SQRT1_2;Y-=m*Math.SQRT1_2}pr.setXYZ(i,X,Y,Z);q.setXYZ(i,X,Y,Z-.02)}pr.needsUpdate=q.needsUpdate=true;st.face.geometry.computeVertexNormals();st.shapes[0].geometry.computeVertexNormals()}}}},
 tshirt:{kind:'print',models:[{t:'t1',a:[255,96,40],b:[176,30,255],k:0xff7a2e,q:0xa53cff,z:'50% 36%/210%'},{t:'t0',a:[40,140,255],b:[20,70,220],k:0x58b0ff,q:0x2b62ff,z:'50% 32%/190%'},{t:'t2',a:[255,180,40],b:[30,140,255],k:0xffc45a,q:0x3fa0ff,z:'50% 44%/230%'}],
  files:['t0','t1','t2','t3','t4','t5','t6','t7','tb0','tb1','tb2'],turn:1,flat:1,portal:[.16,.24],rail:1.42,low:-.55,big:.92,order:[-1,3,0,6,1,7,5,2,4,3,0,6,1,7,5,2,4,3,1,6,0,7,5,2,4,6],
  build(t){const Q=2.42,hh=3,P=['1','0','2'],G=P.map(i=>puff(t['t'+i].image,Q,hh,.24)),o={alphaTest:.45,roughness:.92,envMapIntensity:.72};const rg=[0,1,2,3,4,5,6,7].map(i=>puff(t['t'+i].image,Q,hh,.24,22,28)),bl=['tb0','tb1','tb2','tb0','tb0','tb0','tb2','tb0'];
   return{matte:1,geo:i=>G[i],one:()=>[{g:G[0][0],face:1,o},{g:G[0][1],back:1,m:std({...o})}],tex:i=>[t['tb'+P[i]],t['t'+P[i]]],own:1,ring:k=>[{g:rg[k][0],m:std({map:t['t'+k],...o})},{g:rg[k][1],m:std({map:t[k===5||k===3||k>5?'t'+k:bl[k]],...o})}]}}},
 nfc:{kind:'laser',models:[{t:'n0',a:[20,130,255],b:[0,60,220],k:0x58b0ff,q:0x2b62ff,z:'50% 48%/150%'},{t:'n1',a:[232,180,80],b:[180,110,30],k:0xffd27a,q:0xff9a3c,z:'50% 30%/170%'},{t:'n2',a:[255,95,74],b:[255,79,160],k:0xff7a5a,q:0xff4fa0,z:'90% 90%/150%'}],
  files:['n0','n1','n2','n3','n4','n5','n6','n7','phone'],turn:1,flat:1,low:.12,wide:1,order:[-1,1,4,2,5,3,7,0,6,1,4,2,5,3,7,0,6,4],
  build(t){const w=3.3,h=2.079,A=slab(round(w,h,.17),w,h,.05),B=slab(round(w,h,.17),w,h,.05,5),edge=std({color:0x2a3a5c,metalness:.6,roughness:.3,emissive:0x2f8dff,emissiveIntensity:1.5}),bk=flat(12,13,16),back=phys({color:0x0c0d10,roughness:.42,clearcoat:.6});
   return{one:()=>[{g:A[0],face:1,o:{roughness:.55,clearcoat:.30,clearcoatRoughness:.16,envMapIntensity:.95}},{g:A[1],m:back},{g:A[2],m:edge}],tex:i=>[bk,t['n'+i]],ring:k=>[{g:B[0],m:phys({map:t['n'+k],roughness:.5,clearcoat:.35,clearcoatRoughness:.14,envMapIntensity:1.25})},{g:B[1],m:back},{g:B[2],m:edge}],
    // the telephone and the waves of the last scene
    extra(sc,FY){const g=new T.Group,a=slab(round(1.62,3.37,.24),1.62,3.37,.16,20),s=new T.ShapeGeometry(round(1.5,3.25,.19),16),u=s.attributes.uv,p=s.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/1.5+.5,p.getY(i)/3.25+.5);
     const ft=std({color:0x0a0b0e,metalness:.4,roughness:.3,fog:false}),scr=new T.MeshBasicMaterial({map:t.phone,toneMapped:false,color:0x000000,fog:false});g.add(new T.Mesh(a[0],ft),new T.Mesh(a[1],ft),new T.Mesh(a[2],std({color:0xb9bec8,metalness:1,roughness:.25,fog:false})),new T.Mesh(s.translate(0,0,.083),scr));
     const wv=[0,1,2,3].map(i=>{const m=new T.Mesh(new T.RingGeometry(.30+i*.22,.37+i*.22,40,1,Math.PI*.30,Math.PI*.40),new T.MeshBasicMaterial({color:0x35b4ff,transparent:true,side:2,depthWrite:false,fog:false}));sc.add(m);return m});sc.add(g);
     return(p,t2,st,tall)=>{const k=S(.90,.965,p),z=st.position.z;g.visible=k>.001;g.position.set(tall?.62:.86,FY+1.72-(1-k)*1.2,z-.95);g.rotation.set(-.06,-.30,-.10*k);g.scale.setScalar(tall?.86:1);scr.color.setScalar(S(.955,.985,p));for(const o of[ft,scr])o.opacity=k;
      wv.forEach((m,i)=>{const o=S(.945,.965,p)*(still?.7:.25+.75*Math.max(0,Math.sin(t2*4-i*.9)));m.visible=o>.01;m.material.opacity=o;m.position.set(tall?-.52:-.72,FY+2.12,z-.15);m.rotation.set(0,.15,.35)})}},
    pose(st,p,tall){const k=S(.89,.965,p);st.position.x+=k*(tall?-.42:-.62);st.scale.setScalar(1-k*.20);st.position.y-=k*.20;return k*.38}}}},
 light:{kind:'warm',models:[{t:'l0',a:[255,170,70],b:[255,110,40],k:0xffb765,q:0xff8a3c,z:'34% 50%/170%'},{t:'l1',a:[70,160,255],b:[40,90,240],k:0x74b8ff,q:0x4a78ff,z:'30% 40%/190%'},{t:'l2',a:[255,120,170],b:[180,80,255],k:0xff8fc0,q:0xb06aff,z:'52% 40%/170%'}],
  files:['l0','l1','l2','l3','l4','l5','l6','l7','bois'],turn:1,flat:1,low:.20,big:1.04,wide:1,night:'#0a0603',order:[-1,3,1,5,2,4,6,7,0,3,1,5,2,4,6,7,0,3,4],
  build(t){const w=2.75,h=2.154,A=slab(round(w,h,.24),w,h,.09).map(g=>g.translate(0,.17,0)),B=slab(round(w,h,.24),w,h,.09,5).map(g=>g.translate(0,.17,0)),base=slab(round(3.05,.80,.36),3.05,.80,.36,14).map(g=>g.rotateX(-Math.PI/2).translate(0,-1.08,0)),bs=base[2];t.bois.wrapS=T.RepeatWrapping;
   const u=[];{const p=bs.attributes.position;for(let i=0;i<p.count;i++)u.push(p.getX(i)*.31+.5+p.getZ(i)*.02,p.getY(i)*1.6)}bs.setAttribute('uv',new T.Float32BufferAttribute(u,2));t.bois.wrapT=T.MirroredRepeatWrapping;
   const wood=std({map:t.bois,roughness:.55,envMapIntensity:1.1}),clear=flat(38,40,48),GL=[0xffc27a,0x8cc4ff,0xffa3cf,0xffc27a,0x9affd8,0xffd68a,0xff9d6e,0x8fb4ff];
   const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.45,'rgba(255,255,255,.24)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
   const hg=new T.PlaneGeometry(5.4,4.6).translate(0,.1,0),hm=c=>new T.MeshBasicMaterial({map:halo,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.40,side:2,fog:true});
   return{one:()=>{const e=std({color:0x222222,emissive:0xffffff,emissiveIntensity:0,roughness:.2});return[{g:A[0],face:1,o:{roughness:.4,clearcoat:.16}},{g:A[1],m:std({color:0x15161a,roughness:.2}),lit:.25},{g:A[2],m:e,lit:2.2},{g:base[0],m:wood},{g:base[1],m:wood},{g:bs,m:wood},{g:hg,m:hm(0xffffff),halo:.55}]},tex:i=>[clear,t['l'+i]],glow:i=>GL[i],
    ring:k=>[{g:B[0],m:phys({map:t['l'+k],emissiveMap:t['l'+k],emissive:0xffffff,emissiveIntensity:.42,roughness:.4,clearcoat:.16})},{g:B[1],m:std({map:t['l'+k],emissiveMap:t['l'+k],emissive:0xffffff,emissiveIntensity:.42,roughness:.4})},{g:B[2],m:std({color:0x222222,emissive:GL[k],emissiveIntensity:2.2})},{g:base[0],m:wood},{g:base[1],m:wood},{g:bs,m:wood},{g:hg,m:hm(GL[k]),after:1}]}}},
 key:{kind:'laser',models:[{t:'k0',a:[255,90,150],b:[60,110,255],k:0xff8fb4,q:0x5a8bff,z:'50% 50%/150%'},{t:'k1',a:[255,170,90],b:[255,90,120],k:0xffc27a,q:0xff7a9a,z:'50% 60%/120%'},{t:'k2',a:[255,110,190],b:[170,70,255],k:0xff9ad0,q:0xb377ff,z:'50% 50%/104%'}],
  files:['k0','k1','k2','k3','k4','k5','k6','k7','kb0','kb1','kb2','cafe'],turn:1,flat:1,rail:1.40,low:-.42,portal:[0,-.55],night:'#12040d',order:[-1,2,1,3,6,5,4,7,0,2,1,3,6,5,4,7,0,2,1,3,6,5,4,7,2,1],
  build(t){const chrome=std({color:0xd9dde4,metalness:1,roughness:.17,envMapIntensity:1.25}),rg=rings(),rl=rings(1),y=-.56;
   const mk=s=>({tag:slab(round(2.3,1.47,.20),2.3,1.47,.13,s).map(g=>g.translate(0,y+.07,0)),disc:slab(circ(.92),1.84,1.84,.13,s*3).map(g=>g.translate(0,y-.07,0)),heart:[0,1,2,3,4,5].map(i=>new T.PlaneGeometry(2.05,1.71).translate(0,y-.0,.06-i*.024))}),A=mk(16),B=mk(6),sh=['tag','disc','heart','tag','disc','tag','disc','heart'];
   const met={metalness:.85,roughness:.30,clearcoat:.15,envMapIntensity:1.2},mat=k=>sh[k]==='tag'?(k===5?{metalness:.7,roughness:.35,clearcoat:.4}:met):sh[k]==='disc'?(k===1?{roughness:.62,clearcoat:.12}:{roughness:.2}):{roughness:.12,alphaTest:.5};
   const edge=[std({color:0xc6cbd3,metalness:1,roughness:.24}),std({color:0xb98552,roughness:.7}),null,std({color:0xc6cbd3,metalness:1,roughness:.24}),std({color:0xc6cbd3,metalness:1,roughness:.24}),std({color:0x24262b,metalness:.8,roughness:.3}),std({color:0xdfe5ee,roughness:.25}),null];
   const back=k=>k===1||k===6?std({color:k===1?0xcfa06a:0xe8edf4,roughness:.6}):k===5?std({color:0x24262b,metalness:.7,roughness:.35}):std({color:0xc6cbd3,metalness:1,roughness:.3});
   const set=(L,k,face)=>{const o=mat(k);if(sh[k]==='heart')return[...L.heart.slice(1).map(g=>({g,m:phys({map:t['k'+k],...o,color:0xffd9ec}),shape:1})),{g:L.heart[0],...face(o)}];const s=L[sh[k]];return[{g:s[0],...face(o)},{g:s[1],m:back(k)},{g:s[2],m:edge[k]}]};
   return{sets:1,one:(f,i)=>[...set(A,i,o=>({face:1,o})),{g:rg,m:chrome}],tex:i=>[t['kb'+i],t['k'+i]],own:1,ring:k=>[...set(B,k,o=>({m:phys({map:t['k'+k],...o})})),{g:rl,m:chrome}]}}}
};

/* ---------- one film ---------- */
let current=null;
export async function start(root,id,say){stop();const C=SCENES[id],$=s=>root.querySelector(s),film=$('.film'),stage=$('.stage'),me={dead:false};current=me;stage.querySelector('.slot').append(cv);
 let done=0;const bar=$('.load i'),L={};await Promise.all(C.files.map(f=>tex(f).then(t=>{L[f]=t;bar&&(bar.style.width=++done/C.files.length*100+'%')})));if(me.dead)return;
 const K=C.build(L),scene=new T.Scene,cam=new T.PerspectiveCamera(30,1,.05,240),nightCol=new T.Color(C.night||'#050914');scene.environment=ENV;scene.fog=new T.Fog(nightCol,30,70);stage.style.setProperty('--night',C.night||'#050914');
 const L1=new T.DirectionalLight(0xffffff,3),L2=new T.DirectionalLight(0xffffff,2.4);scene.add(L1,L1.target,L2,L2.target);
 const FY=-47.15,CY=FY+1.15,Rr=10,N=C.order.length,lift=-(C.low||0),D=[];let model=0,sw=1,swT=0,P=0;
 /* a complete object with a printable face; for keyrings and clothes every design has its own shape */
 const make=(first,kind=C.kind)=>{const root=new T.Group,vars=[];const mk=i=>{const g=new T.Group,v={g,shapes:[],lit:[],halo:[]};for(const q of K.one(first,i)){let m=q.m;if(q.face){m=printed(kind,q.o||{},!K.matte);v.mat=m}else if(q.shape){m=q.m.clone();m.map=K.tex(i)[1];if(!K.sets)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','diffuseColor.a*=texture2D(map,vMapUv).a;')};m.customProgramCacheKey=()=>'s'+m.uuid}else if(q.back){m=q.m.clone();m.map=K.tex(i)[0]}else m=q.m.clone();
     m.fog=false;if(first&&(C.flat||q.hole))holed(m);D.push(m);const e=new T.Mesh(q.face||q.shape?q.g.clone():q.g,m);g.add(e);if(q.face)v.face=e;if(q.shape)v.shapes.push(e);if(q.back)v.backM=e;if(q.lit)v.lit.push([m,q.lit]);if(q.halo){v.halo.push([m,q.halo]);e.renderOrder=3}}
     const[a,b]=K.tex(i);v.mat.map=K.sets?a:a;v.mat.userData.uB.value=b;return v};
   if(K.sets)for(let i=0;i<3;i++){const v=mk(i);vars.push(v);root.add(v.g)}else{const v=mk(0);vars.push(v,v,v);root.add(v.g)}return{root,vars}};
 const hero=make(true),star=make(false);scene.add(hero.root,star.root);const starR=star.root.clone();scene.add(starR);
 const TX=i=>K.tex(i);
 // blank of a sticker keeps the outline of its design
 if(id==='stickers')for(const o of[hero,star]){const m=o.vars[0].mat,b=m.onBeforeCompile;m.onBeforeCompile=s=>{b.call(m,s);s.uniforms.uK={value:0};s.fragmentShader=s.fragmentShader.replace('cB=texture2D(uB,vMapUv);','cB=texture2D(uB,vMapUv);if(cA.a>.999)cA.a=cB.a;')}}
 /* the circle */
 const ringG=new T.Group,ringR=new T.Group;ringG.position.y=CY+lift;ringR.scale.y=-1;ringR.position.y=2*FY-CY-lift;scene.add(ringG,ringR);const packs=[];
 for(let k=0;k<8;k++){const l=C.order.map((d,i)=>[d,i]).filter(q=>q[0]===k&&q[1]>0).map(q=>q[1]);if(!l.length)continue;for(const q of K.ring(k)){const a=new T.InstancedMesh(q.g,q.m,l.length),b=new T.InstancedMesh(q.g,q.m,l.length);b.instanceMatrix=a.instanceMatrix;a.frustumCulled=b.frustumCulled=false;b.renderOrder=-2;if(q.after)a.renderOrder=2;ringG.add(a);ringR.add(b);packs.push([a,l]);D.push(q.m)}}
 const M4=new T.Matrix4,EU=new T.Euler,QU=new T.Quaternion,VE=new T.Vector3,ONE=new T.Vector3(1,1,1);let lastTurn=-1;
 const PV=C.rail||-(1.15+lift),MA=new T.Matrix4,MB=new T.Matrix4,tau=k=>(1-k)*1.22;
 const place=k=>{if(k===lastTurn)return;lastTurn=k;if(C.turn)MB.makeTranslation(0,PV,0).multiply(MA.makeRotationX(-tau(k))).multiply(MA.makeTranslation(0,-PV,0));
  for(const[a,l]of packs){l.forEach((i,j)=>{const f=i/N*TAU;EU.set(0,C.turn?f:f+Math.PI/2,0);QU.setFromEuler(EU);VE.set(Rr*Math.sin(f),0,Rr*Math.cos(f));M4.compose(VE,QU,ONE);if(C.turn)M4.multiply(MB);a.setMatrixAt(j,M4)});a.instanceMatrix.needsUpdate=true}};
 let rail=null;if(C.rail){rail=new T.Mesh(new T.TorusGeometry(Rr,.05,10,160).rotateX(Math.PI/2),std({color:0xcfd5de,metalness:1,roughness:.2}));rail.position.y=CY+lift+C.rail;scene.add(rail);D.push(rail.material)}
 /* floor */
 const fl=new T.Mesh(new T.PlaneGeometry(90,90).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new T.Vector2},r0:{value:26},r1:{value:44},a:{value:.84},col:{value:nightCol.clone()},g:{value:new T.Color(0)},s:{value:0},lg:{value:new T.Color(0)}},
  vertexShader:'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'varying vec3 w;uniform vec2 c;uniform float r0,r1,a,s;uniform vec3 col,g,lg;void main(){float d=length(w.xz-c);float sh=s*exp(-pow(max(d-.35,0.)/.62,2.));vec3 k=col+g*exp(-d*d/26.);gl_FragColor=vec4(mix(k,vec3(0.),sh)+lg*exp(-d*d/3.4),max(a,sh)*(1.-smoothstep(r0,r1,d)));\n#include <colorspace_fragment>\n}'}));
 fl.position.y=FY;fl.renderOrder=-1;scene.add(fl);D.push(fl.material);starR.traverse(o=>o.renderOrder=-2);
 /* steam */
 const steamM=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float t,o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float f(vec2 p){return .5*n(p)+.25*n(p*2.03)+.125*n(p*4.1)+.0625*n(p*8.3);}void main(){vec2 p=v;p.x+=(f(vec2(v.y*1.6-t*.22,3.))-.45)*.55*v.y;float a=f(vec2(p.x*3.2,p.y*1.5-t*.30))*1.5;a=smoothstep(.42,1.15,a);float w=mix(.16,.42,v.y);a*=smoothstep(w,0.,abs(p.x-.5))*smoothstep(0.,.14,v.y)*pow(1.-v.y,1.3);gl_FragColor=vec4(vec3(.92,.95,1.),a*o);}`});
 const st=C.steam?[0,1].map(()=>{const m=new T.Mesh(new T.PlaneGeometry(2.6,3.4),steamM());scene.add(m);D.push(m.material);return m}):[];
 const extra=K.extra&&K.extra(scene,FY);

 /* choosing a design */
 const pick=$('.pick'),btns=[...pick.children];
 const lamp=()=>{const m=C.models[model];stage.style.setProperty('--glow',m.a);stage.style.setProperty('--glow2',m.b);L1.color.set(m.k);L2.color.set(m.q)};lamp();
 const faces=(o,i)=>{o.vars.forEach((v,j)=>{if(K.sets)v.g.visible=j===i});return o.vars[i]};
 const dress=(o,i)=>{const v=o.vars[i];if(!K.sets){if(K.geo){v.face.geometry=K.geo(i)[0];v.backM.geometry=K.geo(i)[1];v.backM.material.map=K.tex(i)[0]}for(const s of v.shapes)s.material.map=K.tex(i)[1]}};
 let from=0;
 function choose(i){if(i===model)return;from=model;model=i;btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));sw=0;swT=performance.now();lamp();wake()}
 pick.onclick=e=>{const b=e.target.closest('button');if(b)choose(btns.indexOf(b))};

 /* size, drag */
 let W=1,HT=1,asp=1,tall=false,cut=0,slow=0;
 function size(){const r=stage.getBoundingClientRect();W=Math.max(1,r.width);HT=Math.max(1,r.height);asp=W/HT;tall=asp<1;R.setPixelRatio(Math.max(1,Math.min(devicePixelRatio||1,W*HT>1.6e6?1.5:2)-cut));R.setSize(W,HT,false);cam.aspect=asp;wake()}
 const ro=new ResizeObserver(size);ro.observe(stage);
 let spin=0,vel=0,drag=null;cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag!==null){vel=(e.clientX-drag)*.011;spin+=vel;drag=e.clientX;wake()}};cv.onpointerup=cv.onpointercancel=()=>drag=null;

 /* one picture of the film */
 const word=$('.word'),glow=$('.glow'),night=$('.night'),hint=$('.hint'),end=$('.end'),c1=$('[data-c=ring]'),c2=$('[data-c=print]');
 const show=(e,o)=>{e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden'};
 const big=(C.big||1)*(C.wide?1.12:1),ws=C.wide?1.22:1;
 function draw(p,t){P=p;const wide=Math.max(1,.90*ws/asp),FV=Math.max(30,2*Math.atan(11.4/(43*asp))*180/Math.PI),A=.33,hy=C.hy||0,py=C.portal||[0,0];let ty,tz,d,th;
  if(p<A){ty=key([[0,0],[.09,0],[.24,hy],[A,hy]],p);tz=0;th=key([[0,.07],[.08,.13],[.235,Math.PI/2],[A,Math.PI/2]],p);d=key([[0,9.6*wide*big],[.09,8.6*wide*big],[.22,6.2*Math.sqrt(wide)*big],[A,.10]],p)}
  else{ty=key([[A,CY],[.45,CY],[.64,FY+1.05+lift*.8],[.72,FY+1.2+lift*.8],[1,FY+1.18+lift*.9]],p);tz=key([[A,0],[.45,0],[.64,8],[.74,13.4],[1,13.4]],p);
   th=key([[A,Math.PI/2],[.42,Math.PI/2],[.53,.72],[.645,.10],[.74,.12],[1,.105]],p);d=key([[A,46.9],[.42,42.5],[.53,24],[.645,tall?15.5:11.2],[.74,8.1*wide*big],[.90,7.7*wide*big],[1,7.7*wide*big]],p)}
  cam.fov=key([[.25,30],[.40,FV],[.53,mix(30,FV,.8)],[.66,30]],p);cam.position.set(0,ty+d*Math.sin(th),tz+d*Math.cos(th));cam.up.set(0,Math.cos(th),-Math.sin(th));cam.lookAt(0,ty,tz);
  const e=S(.86,.95,p);let sx=tall?.05*e:-.20*e,sy=tall?.155*e:0;if(p<A)sy=(tall?-.02:-.105)*(1-S(.04,.2,p));cam.setViewOffset(W,HT,sx*W,sy*HT,W,HT);cam.updateProjectionMatrix();
  const live=still?0:Math.sin(t*.7)*.10,early=1-S(.05,.2,p),hr=hero.root;
  /* printing state */
  const swk=S(0,1,sw),old=sw<1,shown=old&&swk<.5&&K.own?from:model;
  for(const[o,isStar]of[[hero,0],[star,1]]){const v=faces(o,K.sets?shown:0),u=v.mat.userData;if(!K.sets)dress({vars:[v,v,v]},shown);const[a,b]=TX(K.sets||K.own?shown:model),pr=isStar?S(.785,.885,p):1;
   if(!old||(isStar&&p<.86)){v.mat.map=a;u.uB.value=b;u.uW.value=pr;u.uL.value=isStar?Math.min(S(.78,.80,p),1-S(.875,.895,p)):0}
   else if(K.own){v.mat.map=a;u.uB.value=b;u.uW.value=swk<.5?1-swk*2:swk*2-1;u.uL.value=Math.sin(Math.PI*cl(sw))}
   else{v.mat.map=TX(from)[1];u.uB.value=b;u.uW.value=swk;u.uL.value=Math.sin(Math.PI*swk)}
   const on=isStar?S(.80,.89,p):1;if(v.lit.length||v.halo.length){const c=new T.Color(K.glow(shown));for(const[m,i]of v.lit){m.emissive.copy(c);m.emissiveIntensity=i*(old&&(!isStar||p>.86)?Math.abs(1-2*swk):on)}for(const[m,i]of v.halo){m.color.copy(c);m.opacity=i*(isStar?on:1)}u.uG.value=.42*on;if(isStar)fl.material.uniforms.lg.value.copy(c).multiplyScalar(.16*on*S(.74,.80,p))}}
  if(extra||K.pose){}
  /* first object */
  hr.visible=p<.352;hole.value=S(.262,.352,p)*(C.flat?2.3:1.2);const bob=still?0:Math.sin(t*1.1)*.03*(1-S(.08,.2,p));
  if(C.flat){const k=S(.06,.235,p);hr.rotation.set(-th*k,0,0);const yaw=(-.30+live)*early+spin*early+(1-S(0,.20,p))*0+S(.0,.20,p)*TAU*(C.wide?0:0);hr.rotation.order='XYZ';hr.children.forEach(c=>c.rotation.y=yaw);const a=S(.08,.225,p);hr.position.set(-py[0]*a,bob+Math.sin(0),0);hr.position.y+=-py[1]*a*Math.cos(th*k);hr.position.z=py[1]*a*Math.sin(th*k)}
  else{hr.rotation.set(0,-.18+live*early+spin*early+S(0,.24,p)*(TAU+.18),0);hr.position.y=bob}
  /* circle */
  const vis=p>.25&&p<.728,phi=-2.5*(1-S(.33,.66,p))+S(.66,.77,p)*.10,tn=S(.43,.60,p);ringG.visible=ringR.visible=vis;ringG.rotation.y=ringR.rotation.y=phi;if(vis)place(tn);if(rail)rail.visible=vis;
  /* the one that comes forward */
  const s=star.root;s.visible=p>.25;const out=S(.645,.76,p),rad=mix(Rr,13.4,out),up=.35*Math.sin(Math.PI*out),f=phi*(1-out);s.scale.setScalar(1);s.position.set(rad*Math.sin(f),CY+lift*(1-out*(C.rail?.35:0))+up,rad*Math.cos(f));
  const yaw=C.turn?f+S(.63,.79,p)*TAU+S(.80,.93,p)*TAU:f+Math.PI/2+S(.60,.80,p)*(1.5*Math.PI-.20)+S(.80,.93,p)*TAU,ex=K.pose?K.pose(s,p,tall):(C.turn?-.24*S(.90,.96,p):0);
  if(C.turn){const q=tau(tn);for(const o of[s,starR])for(const c of o.children){c.rotation.x=-q;c.position.set(0,PV*(1-Math.cos(q)),PV*Math.sin(q))}}
  s.rotation.y=yaw+ex+spin*S(.88,.93,p)+(p>.93?live*.7:0);K.each&&K.each(star.vars[0],p);
  starR.visible=s.visible;starR.position.set(s.position.x,2*FY-s.position.y,s.position.z);starR.rotation.y=s.rotation.y;starR.scale.set(s.scale.x,-s.scale.y,s.scale.z);starR.children.forEach((c,i)=>{c.visible=s.children[i].visible;if(!K.sets)c.children.forEach((m,j)=>m.geometry=s.children[i].children[j].geometry)});
  extra&&extra(p,t,s,tall);
  /* light, floor, fog */
  const y=p<.4?0:FY+1,z=p<.4?0:s.position.z,li=p<.4?1-S(.1,.28,p)*.6:mix(.55,1,S(.66,.8,p));L1.position.set(5,y+2.2,z-4.5);L1.target.position.set(0,y,z);L2.position.set(-5,y+1.2,z-4);L2.target.position.set(0,y,z);L1.intensity=3.4*li*(K.matte?.34:1);L2.intensity=2.8*li*(K.matte?.34:1);
  fl.visible=p>.25;const g=S(.68,.78,p),fu=fl.material.uniforms;fu.c.value.set(0,mix(0,s.position.z,g));fu.r0.value=mix(26,2.6,g);fu.r1.value=mix(44,8.5,g);fu.a.value=mix(.86,tall?mix(.82,.95,S(.88,.95,p)):.80,g);fu.s.value=.9*(1-up*1.6)*S(.6,.7,p)*(C.rail?.5:1);fu.g.value.setRGB(.010,.014,.030).multiplyScalar(1-g*.6);
  const a1=S(.50,.63,p),a2=S(.665,.73,p);scene.fog.near=mix(mix(90,9,a1),6.4,a2);scene.fog.far=mix(mix(200,27,a1),7.2,a2);
  if(st.length){const o=[(1-S(.06,.14,p))*.55,S(.93,.99,p)*.5];st.forEach((m,i)=>{m.visible=o[i]>.01;m.material.uniforms.o.value=o[i];m.material.uniforms.t.value=still?4:t});st[0].position.set(0,2.35,0);st[1].position.set(0,FY+3.5,13.4)}
  /* page layers */
  const gg=S(.02,.17,p);word.style.transform=`scale(${1+gg*1.1})`;show(word,1-S(.05,.15,p));show(glow,p<.5?(1-S(.12,.24,p)):S(.74,.86,p)*.35);show(night,S(.735,.83,p));night.style.transform=`scale(${mix(1.10,1,S(.71,1,p))})`;show(hint,1-S(.01,.05,p));
  show(c1,Math.min(S(.605,.64,p),1-S(.675,.70,p)));show(c2,Math.min(S(.785,.815,p),1-S(.875,.90,p)));c1.style.transform=`translateY(${(1-S(.605,.645,p))*30}px)`;c2.style.transform=`translateY(${(1-S(.785,.82,p))*30}px)`;
  const en=S(.915,.965,p);show(end,en);end.style.transform=`translateY(${(1-en)*26}px)`;const pk=Math.max(1-S(.01,.06,p),en);show(pick,pk);pick.style.pointerEvents=pk>.6?'auto':'none';
  pick.style.left=tall?'50%':p>.5?'70%':'auto';pick.style.right=!tall&&p<.5?'clamp(16px,4vw,48px)':'auto';pick.style.translate=!tall&&p<.5?'0 0':'-50% 0';pick.style.bottom=p>.5?(tall?`${end.offsetHeight+42}px`:'44px'):(tall?'104px':'44px');
  R.render(scene,cam)}

 /* scroll */
 let cur=still?1:0,last=0,busy=false,seen=true;const goal=()=>{if(still)return 1;const r=film.getBoundingClientRect();return cl(-r.top/(r.height-HT))};
 function tick(t){busy=false;if(me.dead||!seen||document.hidden)return;const dt=Math.min(.05,(t-last)/1000||.016);last=t;if(dt<.05&&cut<1){slow=slow*.94+dt*.06;if(slow>.027){cut+=.5;slow=0;size()}}const g=goal();cur+=(g-cur)*(1-Math.exp(-dt*7));if(Math.abs(g-cur)<.00004)cur=g;
  if(drag===null){spin+=vel;vel*=Math.exp(-dt*3.5);if(Math.abs(vel)<.0002)vel=0}
  if(sw<1){sw=cl((t-swT)/(K.own?1200:900));vel=0;const f=Math.round(spin/TAU)*TAU;spin=sw<1?spin+(f-spin)*(1-Math.exp(-dt*7)):f}draw(cur,t/1000);
  if(!still||sw<1||vel)if(cur<.14||cur>.93||g!==cur||sw<1||vel)wake()}
 function wake(){if(!busy&&!me.dead&&!window.__hand){busy=true;requestAnimationFrame(tick)}}
 addEventListener('scroll',wake,{passive:true});document.addEventListener('visibilitychange',wake);const io=new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;wake()});io.observe(film);
 me.stop=()=>{me.dead=true;ro.disconnect();io.disconnect();removeEventListener('scroll',wake);document.removeEventListener('visibilitychange',wake);scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.dispose&&o.isInstancedMesh)o.dispose()});D.forEach(m=>m.dispose());cv.remove()};
 window.__film={draw,choose,finish(){sw=1},id};size();cur=goal();R.compile(scene,cam);draw(cur,0);const ld=$('.load');if(ld){ld.style.opacity=0;setTimeout(()=>ld.remove(),600)}root.dataset.ready=id;wake()}
// what the home film (atelier.js) shares with this file
export{T,R,cv,cl,S,mix,key,TAU,slab,round,circ,flat,phys,std,hole,holed};export const take=me=>{current=me};
export function stop(){if(current){current.stop?current.stop():current.dead=true;current=null}}
