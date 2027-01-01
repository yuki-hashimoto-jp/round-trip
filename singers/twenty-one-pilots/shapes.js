// 物を作る部品: 曲面を格子にして、その上に粒を並べる。人がいない場面と小物に使う(歌手に関わらず共通にできる)
import {make,put,unit,cross,add,mix,clamp,rnd,G1,G2,TAU,disc} from '../parts.js';
import * as DATA from './people.js';
const {sin,cos,abs,PI}=Math;
// 向きと位置。place([x,y,z],{ry,rx,rz}) は、部品の座標を舞台の座標に変える
export const place=(o,{rx=0,ry=0,rz=0,s=1}={})=>([x,y,z])=>{x*=s;y*=s;z*=s;let a=y*cos(rx)-z*sin(rx),b=y*sin(rx)+z*cos(rx);y=a;z=b;a=x*cos(rz)-y*sin(rz);b=x*sin(rz)+y*cos(rz);x=a;y=b;a=x*cos(ry)+z*sin(ry);b=-x*sin(ry)+z*cos(ry);return[o[0]+a,o[1]+y,o[2]+b]};
export const id=p=>p,chain=(f,g)=>p=>f(g(p));
// f(u,v) の曲面
export function surf(f,nu,nv,T=id){const p=[],uv=[],t=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(T(f(i/nu,j/nv)));uv.push([i/nu,j/nv])}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;t.push([a,b,c],[b,d,c])}
  const n=p.map(()=>[0,0,0]);for(const[a,b,c]of t){const q=cross(add(p[b],p[a],-1),add(p[c],p[a],-1));for(const k of[a,b,c])n[k]=add(n[k],q)}
  return{p,uv,t,n:n.map(unit)}}
// 回転体。r=[[半径,高さ],...] を y 軸のまわりに回す
export const lathe=(r,T,nu=40)=>{const m=r.length-1;return surf((u,v)=>{const k=Math.min(m-1,v*m|0),e=v*m-k,R=mix(r[k][0],r[k+1][0],e),y=mix(r[k][1],r[k+1][1],e);return[cos(u*TAU)*R,y,-sin(u*TAU)*R]},nu,m*2,T)};
export const tube=(pts,r,T,nu=8)=>{const m=pts.length-1;return surf((u,v)=>{const k=Math.min(m-1,v*m|0),e=v*m-k,a=pts[k],b=pts[k+1],d=unit(add(b,a,-1)),x=unit(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),y=cross(d,x),c=a.map((q,i)=>mix(q,b[i],e)),h=u*TAU;return add(add(c,x,cos(h)*r),y,sin(h)*r)},nu,m*(m>1?2:6),T)};
export const ring=(R,r,T)=>surf((u,v)=>{const a=u*TAU,b=v*TAU,q=R+r*cos(b);return[cos(a)*q,r*sin(b),-sin(a)*q]},48,8,T);
export const quad=(a,b,c,d,T,k=6)=>surf((u,v)=>a.map((_,i)=>mix(mix(a[i],b[i],u),mix(d[i],c[i],u),v)),k,k,T);
// 箱の6面。中心が底の真ん中
export const box=(w,h,d,T)=>{const x=w/2,z=d/2;return[quad([-x,0,z],[x,0,z],[x,h,z],[-x,h,z],T),quad([x,0,-z],[-x,0,-z],[-x,h,-z],[x,h,-z],T),quad([x,0,z],[x,0,-z],[x,h,-z],[x,h,z],T),quad([-x,0,-z],[-x,0,z],[-x,h,z],[-x,h,-z],T),quad([-x,h,z],[x,h,z],[x,h,-z],[-x,h,-z],T)]};
const area=(g,[a,b,c])=>{const P=g.rest||g.p,q=cross(add(P[b],P[a],-1),add(P[c],P[a],-1));return Math.hypot(...q)/2*(g.dens?(g.dens[a]+g.dens[b]+g.dens[c])/3:1)};

// 1つの場面: list=[{g:曲面, col:(u,v,p)=>色, kind, w:粒の濃さ, size}] か [{pt:(R,j)=>[位置,向き,色,大きさ], share, kind}]
function fill(o,at,n,list,R,sort){
  const A=list.map(q=>q.share!=null?0:(q.w??1)*q.g.t.reduce((s,t)=>s+area(q.g,t),0)),sum=A.reduce((a,b)=>a+b,0),fix=list.reduce((s,q)=>s+(q.share??0),0),out=[];let acc=0,done=0;
  list.forEach((q,i)=>{acc+=q.share??A[i]/(sum||1)*(sum?1-fix:0);const e=i===list.length-1?n:Math.round(acc*n),m=e-done;done=e;
    if(q.pt){for(let j=0;j<m;j++){const[p,nn,c,s=1]=q.pt(R,j);out.push([p,nn,c,q.kind,s,0])}return}
    const g=q.g,cum=[0];for(const t of g.t)cum.push(cum[cum.length-1]+area(g,t));let k=0;
    for(let j=0;j<m;j++){const x=(j+.5)/m*cum[g.t.length];while(k<g.t.length-1&&cum[k+1]<x)k++;let u=((j+1)*G1)%1,v=((j+1)*G2)%1;if(u+v>1){u=1-u;v=1-v}const t=g.t[k],w=[1-u-v,u,v],L=(a,d)=>Array.from({length:d},(_,z)=>a[t[0]][z]*w[0]+a[t[1]][z]*w[1]+a[t[2]][z]*w[2]),p=L(g.p,3);if(g.at){const f=L(g.at,g.at[0].length),n=unit(L(g.n,3)),h=q.fuzz?q.fuzz(f)*R():0;out.push([h?add(p,n,h):p,n,q.col(f,p,R),q.kind??0,q.size?q.size(f):.62,f[8]||0]);continue}const[a,b]=L(g.uv,2);out.push([p,unit(L(g.n,3)),q.col(a,b,p),q.kind??10,q.size??.62,0])}});
  if(sort)out.sort((a,b)=>a[0][1]-b[0][1]);out.forEach((z,i)=>put(o,at+i,...z))}

// 盤はデータなしで作れるので先に渡す。姿は、データ(people.js)が届いてから作る
export function build(n,singer,words,give){
  const nf=Math.round(n*.11),nk=Math.round(n*.52),nt=Math.round(n*.17),nr=n-nf-nk-nt; // 床、残る物とジョシュ、タイラー、小物
  // 盤: いちばん外側の溝は床の輪に、右側はドラムに、左側はほかの物になる
  const D=disc(n,singer.label,singer.vinyl),d=make(n),ix=[...Array(n).keys()].map(i=>[i,Math.hypot(D.p[i*3],D.p[i*3+2])]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]),inn=ix.slice(nf).sort((a,b)=>D.p[b*3]-D.p[a*3]),R0=rnd(4),mixup=a=>{for(let i=a.length-1;i>0;i--){const j=R0()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  [...ix.slice(0,nf),...mixup(inn.slice(0,nk)),...mixup(inn.slice(nk))].forEach((s,i)=>{for(let k=0;k<3;k++)d.p[i*3+k]=D.p[s*3+k];for(let k=0;k<4;k++){d.q[i*4+k]=D.q[s*4+k];d.c[i*4+k]=D.c[s*4+k]}d.s[i*2]=D.s[s*2]});
  const wait=Promise.resolve(DATA.load?.());give({pts:d});wait.then(()=>{
  singer.looks.forEach((L,k)=>{const o=make(n),kit=singer.kit(L),props=L.props();
    fill(o,0,nf,[{pt:singer.floor(L,nf),share:1,kind:13}],rnd(9));fill(o,nf,nk,kit,rnd(5),0);fill(o,nf+nk,nt,L.lead(),rnd(6),0);fill(o,nf+nk+nt,nr,props,rnd(k+20),1);
    const m={p:[],n:[],c:[],k:[],w:[],i:[]};for(const q of[...kit,...L.lead(),...props])if(q.g&&!q.bare){const b=m.p.length/3;q.g.p.forEach((p,i)=>{const nn=q.g.n[i],c=q.g.at?q.col(q.g.at[i],p,()=>.5):q.col(...q.g.uv[i],p);m.p.push(...p);m.n.push(...nn);m.c.push(c[0],c[1],c[2],c[3]||0);m.k.push(q.kind??10);m.w.push(q.g.at?q.g.at[i][8]||0:0)});for(const t of q.g.t)m.i.push(b+t[0],b+t[1],b+t[2])}
    give({pts:o,mesh:{halo:singer.hit,p:new Float32Array(m.p),n:new Int8Array(m.n.map(v=>v*127)),c:new Uint8Array(m.c),k:new Uint8Array(m.k),w:new Uint8Array(m.w),i:new Uint32Array(m.i)}})});})
}

// 計算ずみの体(people.js)を曲面にする。at=[x,y,z(まっすぐ立った姿勢), 腕, 手, 頭, 足, 手足の先までの割合, 動きやすさ]
let cache;export function person(H,B,who,k,wt=()=>0){
  if(!cache)cache=typeof B==='string'?Uint8Array.from(atob(B),c=>c.charCodeAt(0)):B;
  const get=([o,n,t])=>t==='b'?Array.from(cache.subarray(o,o+n),v=>v/255):t==='i'?new Uint16Array(cache.buffer,o,n):Array.from(new Int16Array(cache.buffer,o,n),v=>v/1e4),W=H[who],three=a=>{const r=[];for(let i=0;i<a.length;i+=3)r.push([a[i],a[i+1],a[i+2]]);return r};
  const p=three(get(W.looks[k].pos)),rest=three(get(W.rest)),t=three(get(W.tri)),[a,h,e,f,l]=['arm','hand','head','foot','t'].map(q=>get(W[q])),n=p.map(()=>[0,0,0]);
  for(const[x,y,z]of t){const q=cross(add(p[y],p[x],-1),add(p[z],p[x],-1));for(const i of[x,y,z]){n[i][0]+=q[0];n[i][1]+=q[1];n[i][2]+=q[2]}}
  const at=rest.map((r,i)=>{const v=[...r,a[i],h[i],e[i],f[i],l[i]*1.2];v[8]=wt(v);return v});
  return{p,t,rest,n:n.map(unit),at,dens:at.map(v=>1+v[4]*2+v[5]*1.6),J:W.looks[k].J}}
