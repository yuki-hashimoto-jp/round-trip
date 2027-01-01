// 立っている人(顔はまだない)。data.js の粒と面を読み出し、場面の点と面に足す。頭は面の最後(FIG[k].head 番目から)なので、顔ができたらそこだけ差し替えられる
import {put} from '../parts.js';import {FIG} from './data.js';
export const MAN=28;
const raw=s=>typeof s==='string'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s.slice(),i16=s=>new Int16Array(raw(s).buffer),i8=s=>new Int8Array(raw(s).buffer),u16=s=>new Uint16Array(raw(s).buffer);
const chest=y=>Math.exp(-((y-1.27)**2)*60); // 呼吸でふくらむ量
// o の at 番目から m 個を、時期 k の姿の粒にする。[x,y,z]=立つ場所
export function stand(o,at,m,k,[x,y,z]){const g=FIG[k],p=i16(g.p),n=i8(g.n),c=raw(g.c),s=raw(g.s),N=s.length,q=Math.sqrt(N/m);
  for(let i=0;i<m;i++){const j=Math.floor((i+.5)/m*N),a=j*3;put(o,at+i,[p[a]/1e4+x,p[a+1]/1e4+y,p[a+2]/1e4+z],[n[a]/127,n[a+1]/127,n[a+2]/127],[c[a],c[a+1],c[a+2]],MAN,s[j]/100*1.25*Math.min(1.25,q),chest(p[a+1]/1e4))}}
export function withBody(M,k,at){const g=FIG[k],p=i16(g.mp),n=i8(g.mn),c=raw(g.mc),I=u16(g.mi),v=p.length/3,V=M.p.length/3,J=(T,a,b)=>{const r=new T(a.length+b.length);r.set(a);r.set(b,a.length);return r};
  const c4=new Uint8Array(v*4),w=new Uint8Array(v);for(let i=0;i<v;i++){w[i]=chest(p[i*3+1]/1e4)*255;for(let e=0;e<3;e++)c4[i*4+e]=c[i*3+e]*.98}
  return{...M,p:J(Float32Array,M.p,Float32Array.from(p,(q,i)=>q/1e4+at[i%3])),n:J(Int8Array,M.n,n),c:J(Uint8Array,M.c,c4),k:J(Uint8Array,M.k,new Uint8Array(v).fill(MAN)),w:J(Uint8Array,M.w,w),i:J(Uint32Array,M.i,Uint32Array.from(I,q=>q+V))}}
