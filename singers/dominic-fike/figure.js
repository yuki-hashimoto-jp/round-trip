// 立っている人。data.js(avatar-tools/export.py が書き出す)の粒と下地の面を読み出して、場面に足す。
// 頭は面の最後(i の head 番目から)。顔ができたら、そこだけ差しかえられる
import {put} from '../parts.js';import {FIG} from './data.js';
const raw=s=>typeof s==='string'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s.slice(),i16=s=>new Int16Array(raw(s).buffer),i8=s=>new Int8Array(raw(s).buffer),u16=s=>new Uint16Array(raw(s).buffer);
export const joint=(k,n)=>FIG[k].J[n];
// o の先頭 m 個を、場面 k の姿の粒にする。at=足もとの位置
export function stand(o,m,k,at){const g=FIG[k],p=i16(g.p),n=i8(g.n),c=raw(g.c),s=raw(g.s),N=s.length,z=Math.sqrt(N/m);
  for(let i=0;i<m;i++){const j=Math.floor((i+.5)/m*N),a=j*3;put(o,i,[p[a]/1e4+at[0],p[a+1]/1e4+at[1],p[a+2]/1e4+at[2]],[n[a]/127,n[a+1]/127,n[a+2]/127],[c[a],c[a+1],c[a+2]],0,s[j]/100*1.2*Math.min(1.25,z),0)}}
export function withBody(M,k,at){const g=FIG[k],p=i16(g.mp),n=i8(g.mn),c=raw(g.mc),I=u16(g.mi),v=p.length/3,V=M.p.length/3,J=(T,a,b)=>{const r=new T(a.length+b.length);r.set(a);r.set(b,a.length);return r};
  const c4=new Uint8Array(v*4);for(let i=0;i<v;i++)for(let e=0;e<3;e++)c4[i*4+e]=c[i*3+e]*.95;
  return{...M,p:J(Float32Array,M.p,Float32Array.from(p,(q,i)=>q/1e4+at[i%3])),n:J(Int8Array,M.n,n),c:J(Uint8Array,M.c,c4),k:J(Uint8Array,M.k,new Uint8Array(v)),w:J(Uint8Array,M.w,new Uint8Array(v)),i:J(Uint32Array,M.i,Uint32Array.from(I,q=>q+V))}}
