// 立っている2人。data.js の粒と面を読み出し、場面の点と面に足す。頭は面の最後(mi の head 番目から)なので、顔ができたらそこだけ差し替えられる
import {put} from '../parts.js';import {FIG} from './data.js';
export const MAN=28,WHO=['T','M'],TALL={T:1.03,M:.93}; // T=Tyler, M=Maggie
const raw=s=>typeof s==='string'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s.slice(),i16=s=>new Int16Array(raw(s).buffer),i8=s=>new Int8Array(raw(s).buffer),u16=s=>new Uint16Array(raw(s).buffer);
// at={x,y,z,r}: 立つ場所と向き
const frame=(w,{x=0,y=0,z=0,r=0})=>{const c=Math.cos(r),s=Math.sin(r),k=TALL[w];return{p:(a,b,d)=>[(a*c+d*s)*k+x,b*k+y,(d*c-a*s)*k+z],n:(a,b,d)=>[a*c+d*s,b,d*c-a*s]}};
export const joint=(w,k,n,at)=>frame(w,at).p(...FIG[w][k].J[n]),front=(w,k,at)=>frame(w,at).n(...FIG[w][k].f);
// o の i0 番目から m 個を、w さんの時期 k の姿の粒にする
export function stand(o,i0,m,w,k,at){const g=FIG[w][k],T=frame(w,at),p=i16(g.p),n=i8(g.n),c=raw(g.c),s=raw(g.s),N=s.length,z=Math.sqrt(N/m);
  for(let i=0;i<m;i++){const j=Math.floor((i+.5)/m*N),a=j*3;put(o,i0+i,T.p(p[a]/1e4,p[a+1]/1e4,p[a+2]/1e4),T.n(n[a]/127,n[a+1]/127,n[a+2]/127),[c[a],c[a+1],c[a+2]],MAN,s[j]/100*1.12*Math.min(1.25,z),0)}}
export function withBody(M,w,k,at){const g=FIG[w][k],T=frame(w,at),p=i16(g.mp),n=i8(g.mn),c=raw(g.mc),I=u16(g.mi),v=p.length/3,V=M.p.length/3,J=(A,a,b)=>{const r=new A(a.length+b.length);r.set(a);r.set(b,a.length);return r},P=new Float32Array(v*3),Q=new Int8Array(v*3),C=new Uint8Array(v*4);
  for(let i=0;i<v;i++){const a=i*3;P.set(T.p(p[a]/1e4,p[a+1]/1e4,p[a+2]/1e4),a);Q.set(T.n(n[a],n[a+1],n[a+2]).map(Math.round),a);for(let e=0;e<3;e++)C[i*4+e]=c[a+e]*.98}
  return{...M,p:J(Float32Array,M.p,P),n:J(Int8Array,M.n,Q),c:J(Uint8Array,M.c,C),k:J(Uint8Array,M.k,new Uint8Array(v).fill(MAN)),w:J(Uint8Array,M.w,new Uint8Array(v)),i:J(Uint32Array,M.i,Uint32Array.from(I,q=>q+V))}}
