// 物を作る部品: 曲面を格子にして、その上に粒を並べる。人がいない場面と小物に使う(歌手に関わらず共通にできる)
import {unit,cross,add,mix,TAU} from '../parts.js';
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
// 面の表が外を向くようにそろえる
export const outward=g=>{const m=g.p.length,c=[0,1,2].map(k=>g.p.reduce((a,p)=>a+p[k],0)/m);let d=0;g.p.forEach((p,i)=>{for(let k=0;k<3;k++)d+=g.n[i][k]*(p[k]-c[k])});if(d<0)g.n=g.n.map(n=>n.map(v=>-v));return g};
// 曲面の一覧を、stage.js の「仕事」に変える。W=場面の中での粒の割合。q={g:曲面, col, kind, w:濃さ, size, fuzz:毛羽の長さ}
export function crew(list,W){
  const P=list.map(q=>{const g=q.g,A=g.rest||g.p,cum=[0];for(const[a,b,c]of g.t){const x=cross(add(A[b],A[a],-1),add(A[c],A[a],-1)),d=g.dens?(g.dens[a]+g.dens[b]+g.dens[c])/3:1;cum.push(cum[cum.length-1]+Math.hypot(...x)/2*d*(g.sc||1)**2)}return cum}),
    S=P.map((c,i)=>c[c.length-1]*(list[i].w??1)),sum=S.reduce((a,b)=>a+b,0);
  return list.map((q,i)=>{const g=q.g,cum=P[i],all=cum[cum.length-1],L=(a,t,w)=>a[0].map((_,z)=>a[t[0]][z]*w[0]+a[t[1]][z]*w[1]+a[t[2]][z]*w[2]);
    const f=(u,v,R,j)=>{const x=(j*.8191725134%1)*all;let lo=0,hi=g.t.length-1;while(lo<hi){const m=(lo+hi)>>1;if(cum[m+1]<x)lo=m+1;else hi=m}let a=j*.6710436067%1,b=j*.5497004779%1;if(a+b>1){a=1-a;b=1-b}
      const t=g.t[lo],w=[1-a-b,a,b],p=L(g.p,t,w),n=unit(L(g.n,t,w)),k=g.at?L(g.at,t,w):L(g.uv,t,w),h=q.fuzz?(q.fuzz.call?q.fuzz(k):q.fuzz)*R():0,o=h?add(p,n,h):p;
      o.n=n;o.col=g.at?q.col(k,p,R):q.col(...k,p,R);o.size=q.size?.call?q.size(k):q.size??.62;return o};
    f.mesh={g,col:q.col,kind:q.kind??0};return[S[i]/sum*W,f,[0,0,0],q.kind??0]})}

// 計算ずみの体(people.js)を曲面にする。at=[x,y,z(まっすぐ立った姿勢), 腕, 手, 頭, 足, 手足の先までの割合, 動きやすさ]
let cache;export function person(H,B,who,k,wt=()=>0){
  if(!cache){const s=atob(B);cache=new Uint8Array(s.length);for(let i=0;i<s.length;i++)cache[i]=s.charCodeAt(i)}
  const get=([o,n,t])=>t==='b'?Array.from(cache.subarray(o,o+n),v=>v/255):t==='i'?new Uint16Array(cache.buffer,o,n):Array.from(new Int16Array(cache.buffer,o,n),v=>v/1e4),W=H[who],three=a=>{const r=[];for(let i=0;i<a.length;i+=3)r.push([a[i],a[i+1],a[i+2]]);return r};
  const p=three(get(W.looks[k].pos)),rest=three(get(W.rest)),t=three(get(W.tri)),[a,h,e,f,l]=['arm','hand','head','foot','t'].map(q=>get(W[q])),n=p.map(()=>[0,0,0]);
  for(const[x,y,z]of t){const q=cross(add(p[y],p[x],-1),add(p[z],p[x],-1));for(const i of[x,y,z]){n[i][0]+=q[0];n[i][1]+=q[1];n[i][2]+=q[2]}}
  const at=rest.map((r,i)=>{const v=[...r,a[i],h[i],e[i],f[i],l[i]*1.2];v[8]=wt(v);return v});
  return{p,t,rest,n:n.map(unit),at,dens:at.map(v=>1+v[4]*2+v[5]*1.6),J:W.looks[k].J,sole:W.looks[k].sole}}
