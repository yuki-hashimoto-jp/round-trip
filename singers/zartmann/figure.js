// 立っている人。data.js の粒と面を読み出し、場面の点と面に足す。頭は面の最後(head 番目から)なので、顔ができたらそこだけ差し替えられる
import {put} from '../parts.js';import {FIG} from './data.js';
export const MAN=33,RIDER=32; // RIDER はバイクと一緒に走ってくる
// 場面ごとの立つ場所 [右, 上, 手前, 向き]
export const PLACE=[[.22,.005,.12,0],[.322,.337,.065,0],[-.40,.005,.62,.10],[.88,.005,.32,-.12]];
const raw=s=>typeof s==='string'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s.slice(),i16=s=>new Int16Array(raw(s).buffer),i8=s=>new Int8Array(raw(s).buffer),u16=s=>new Uint16Array(raw(s).buffer);
const kind=k=>k===1?RIDER:MAN,spin=(k,x,y,z)=>{const a=PLACE[k][3],c=Math.cos(a),s=Math.sin(a);return[x*c+z*s,y,-x*s+z*c]};
export const at=(k,x,y,z)=>spin(k,x,y,z).map((v,i)=>v+PLACE[k][i]),joint=(k,n)=>at(k,...FIG[k].J[n]);
// o の from 番目から m 個を、時期 k の姿の粒にする。場面が変わっても同じ番号なので、同じ粒が着替える
export function stand(o,from,m,k){const g=FIG[k],p=i16(g.p),n=i8(g.n),c=raw(g.c),s=raw(g.s),N=s.length,z=Math.min(1.25,Math.sqrt(N/m));
  for(let i=0;i<m;i++){const j=Math.floor((i+.5)/m*N),a=j*3;put(o,from+i,at(k,p[a]/1e4,p[a+1]/1e4,p[a+2]/1e4),spin(k,n[a]/127,n[a+1]/127,n[a+2]/127),[c[a],c[a+1],c[a+2]],kind(k),s[j]/100*1.25*z,0)}}
export function withBody(M,k){const g=FIG[k],p=i16(g.mp),n=i8(g.mn),c=raw(g.mc),I=u16(g.mi),v=p.length/3,V=M.p.length/3,J=(T,a,b)=>{const r=new T(a.length+b.length);r.set(a);r.set(b,a.length);return r};
  const P=new Float32Array(v*3),N=new Int8Array(v*3),C=new Uint8Array(v*4);for(let i=0;i<v;i++){const a=i*3;P.set(at(k,p[a]/1e4,p[a+1]/1e4,p[a+2]/1e4),a);N.set(spin(k,n[a],n[a+1],n[a+2]),a);for(let e=0;e<3;e++)C[i*4+e]=c[a+e]*.98}
  return{...M,p:J(Float32Array,M.p,P),n:J(Int8Array,M.n,N),c:J(Uint8Array,M.c,C),k:J(Uint8Array,M.k,new Uint8Array(v).fill(kind(k))),w:J(Uint8Array,M.w,new Uint8Array(v)),i:J(Uint32Array,M.i,Uint32Array.from(I,q=>q+V))}}
