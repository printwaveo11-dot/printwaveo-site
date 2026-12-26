// Price engine. No screen code here, so it can be tested alone.
(function(g){
const EPS=1e-9;
const R={from:30,step:5};                       // rounding rule, changed in the settings
const up=(v,s)=>Math.ceil(v/s-1e-7)*s;
const c2=v=>Math.round(v*100)/100;
const whole=v=>Math.abs(v-Math.round(v))<1e-7;
// All prices end in .99 (or .x9 under 5 euros), always rounded up. Copies, binding and paperwork keep their small prices.
const SMALL={copies:1,finition:1,admin:1};
const nine=v=>c2(v>=5-EPS?up(v+.01,1)-.01:up(v+.01,.1)-.01),nineDown=v=>v>=5.99-EPS?c2(Math.floor(v+.01+1e-7)-.01):c2(v);
// Price between two list prices: next .99, and next 4.99 or 9.99 from 30 euros
const roundBetween=v=>v>=R.from-EPS?c2(up(v+.01,R.step)-.01):nine(v);
const area=s=>{const[a,b]=String(s).split('x').map(Number);return a*b/1e4};
function tiers(rows,p,o){return rows.map((q,i)=>[q,p[i][o]]).filter(r=>r[1]!=null)}
// Never more than the price of the next quantity
function best(ts,q){let m=null;for(const[a,p]of ts){const v=Math.max(q,a)*p;if(!m||v<m.v-EPS)m={v,at:a,p}}return m}
function line(P,x){
  const o=Math.min(x.opt||0,P.cols.length-1),q=Math.max(1,Math.round(x.qty||1)),r={o,q,ttc:!!P.ttc,why:'list',exact:0,say:0};
  const T=P.type;
  if(T==='fixe'){const p=P.p[0][o];if(p==null)return{...r,quote:true};r.exact=r.say=c2(p*q);r.each=p}
  else if(T==='lot'){
    const t=P.rows.map((a,i)=>[a,P.p[i][o]]).filter(a=>a[1]!=null);if(!t.length)return{...r,quote:true};
    const L=t[t.length-1],hit=t.find(a=>a[0]===q);
    if(hit)r.exact=r.say=hit[1];
    else if(q<t[0][0]){r.exact=r.say=t[0][1];r.why='same';r.at=t[0][0]}
    else if(q>L[0]){r.exact=q*L[1]/L[0];r.say=roundBetween(r.exact);r.why='above';r.at=L[0]}
    else{const i=t.findIndex(a=>a[0]>q),A=t[i-1],B=t[i];r.exact=A[1]+(B[1]-A[1])*(q-A[0])/(B[0]-A[0]);
      r.say=Math.min(roundBetween(r.exact),B[1]);r.why='between';r.a=A;r.b=B;if(r.say>=B[1]-EPS){r.why='same';r.at=B[0]}}
    r.each=r.say/q;
  }
  else if(T==='unite'){
    const nulls=P.rows.filter((a,i)=>P.p[i][o]==null);
    if(nulls.length&&q>=Math.min(...nulls))return{...r,quote:true};
    const m=best(tiers(P.rows,P.p,o),q);if(!m)return{...r,quote:true};
    r.exact=m.v+(P.first||0);r.each=m.p;if(m.at>q){r.why='same';r.at=m.at}
    r.say=SMALL[P.cat]&&m.p<2.9?up(r.exact,.05):q===1?r.exact:nine(r.exact);
  }
  else if(T==='taille'){
    const w=+x.w||0,h=+x.h||0;if(!(w>0&&h>0))return{...r,need:'size'};
    const s=area(w+'x'+h),t=P.rows.map((a,i)=>[area(a),P.p[i][o],a]).filter(a=>a[1]!=null).sort((a,b)=>a[0]-b[0]);
    const k=P.rows.findIndex(a=>{const[m,n]=a.split('x').map(Number);return(m===w&&n===h)||(m===h&&n===w)}),L=t[t.length-1];
    let e,v;r.area=s;
    if(k>=0&&P.p[k][o]!=null){e=v=P.p[k][o]}
    else if(s<=t[0][0]+EPS){e=v=t[0][1];r.why='size-min';r.at=t[0][2]}
    else if(s>L[0]+EPS){e=P.over&&P.over.length?Math.max(L[1],best(P.over,s).v):s*L[1]/L[0];v=roundBetween(e);r.why='size-over'}
    else{const i=t.findIndex(a=>a[0]>=s-EPS),A=t[i-1],B=t[i];e=A[1]+(B[1]-A[1])*(s-A[0])/(B[0]-A[0]);v=Math.min(roundBetween(e),B[1]);r.why='size'}
    r.each=v;r.exact=e*q;r.say=v*q;r.w=w;r.h=h;
  }
  else if(T==='m2'){
    const w=+x.w||0,h=+x.h||0;if(!(w>0&&h>0))return{...r,need:'size'};
    const s=area(w+'x'+h)*q,m=best(tiers(P.rows,P.p,o),s);r.area=s;r.exact=m.v;r.each=m.p;r.w=w;r.h=h;if(m.at>s+EPS){r.why='same-m2';r.at=m.at}
    r.say=s<=1+EPS&&m.at<=1?c2(r.exact)===m.p?m.p:roundBetween(r.exact):roundBetween(r.exact);
  }
  if(P.lz&&r.w&&Math.min(r.w,r.h)>P.lz)r.wide=P.lz;
  if(P.min&&r.say<P.min){r.exact=r.say=P.min;r.why='min'}
  r.exact=c2(r.exact);r.say=c2(r.say);r.list=r.say;
  if(P.from)r.from=true;
  return r;
}
// client: 'std' | 'stu' | 'pro'. lines: [{P,opt,qty,w,h}]
function total(lines,client){
  const L=lines.map(x=>({x,P:x.P,...line(x.P,x)})),ok=L.filter(l=>!l.quote&&!l.need);
  const base=ok.filter(l=>!l.P.pack).reduce((a,l)=>a+l.say,0),out={lines:L,note:null};
  if(client==='stu'){
    for(const l of ok){
      if(l.P.sp){const v=c2(l.P.sp[l.o]*l.q+(l.P.first||0));if(v<l.say-EPS){l.say=v;l.disc='stu'}}
      else if(l.P.stu&&l.q<=l.P.stu){if(base>=20-EPS){l.say=nineDown(l.say*.75);l.disc='stu'}else out.note='stu20'}
    }
    if(ok.length&&!ok.some(l=>l.disc)&&!out.note)out.note='stuNo';
  }
  if(client==='pro'){
    if(base>=50-EPS){for(const l of ok)if(!l.P.pack){l.say=SMALL[l.P.cat]?c2(Math.floor(l.say*.9/.05+1e-7)*.05):nineDown(l.say*.9);l.disc='pro'}
      if(ok.length&&ok.every(l=>l.P.pack))out.note='proNo'}
    else out.note=ok.length&&ok.every(l=>l.P.pack)?'proNo':'pro50';
  }
  let ht=0,ttc=0;for(const l of ok)l.ttc?ttc+=l.say:ht+=l.say;
  const mo=Math.max(0,...ok.map(l=>l.P.mino||0));
  if(mo&&ht+ttc/1.2<mo-EPS){out.mino=mo;ht=mo-ttc/1.2}
  out.full=c2(ok.reduce((a,l)=>a+(l.ttc?l.list:l.list*1.2),0));
  out.ht=c2(ht+ttc/1.2);out.ttc=c2(ht*1.2+ttc);out.tva=c2(out.ttc-out.ht);out.quotes=L.filter(l=>l.quote).length;out.from=ok.some(l=>l.from);
  return out;
}
g.Calc={line,total,area,R,roundBetween};
})(typeof window==='undefined'?globalThis:window);
