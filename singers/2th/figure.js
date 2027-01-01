// 立っている人。data.js の粒と面を読み出し、場面の点と面に足す。頭は面の最後(head 番目から)なので、顔ができたらそこだけ差し替えられる
import {put} from '../parts.js';import {FIG} from './data.js';
export const MAN=33;
// 場面ごとの立つ場所 [右, 上, 手前, 向き]
export const PLACE=[[.16,.005,.10,0],[-.34,.005,.10,0],[.10,.005,.42,0],[.04,.005,.18,0]];
// 場面の光の色。0=赤い部屋、1=左から赤、右と正面から青むらさき
const mx=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};
export const grade=(k,c,n)=>{if(k>1)return c;const l=c[0]*.35+c[1]*.45+c[2]*.2;
  if(!k){const g=[l*1.05+34,l*.20+6,l*.24+12];return c.map((v,i)=>Math.min(255,mx(v,g[i],.56)))}
  const t=ss(-.75,.05,n[0]),L=[mx(1.05,.52,t),mx(.14,.38,t),mx(.24,1.22,t)];return c.map((v,i)=>Math.min(255,mx(v,l,.45)*L[i]+[10,4,16][i]))};
const raw=s=>typeof s==='string'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s.slice(),i16=s=>new Int16Array(raw(s).buffer),i8=s=>new Int8Array(raw(s).buffer),u16=s=>new Uint16Array(raw(s).buffer);
const kind=k=>MAN,spin=(k,x,y,z)=>{const a=PLACE[k][3],c=Math.cos(a),s=Math.sin(a);return[x*c+z*s,y,-x*s+z*c]};
export const at=(k,x,y,z)=>spin(k,x,y,z).map((v,i)=>v+PLACE[k][i]),joint=(k,n)=>at(k,...FIG[k].J[n]);
// o の from 番目から m 個を、時期 k の姿の粒にする。場面が変わっても同じ番号なので、同じ粒が着替える
export function stand(o,from,m,k){const g=FIG[k],p=i16(g.p),n=i8(g.n),c=raw(g.c),s=raw(g.s),N=s.length,z=Math.min(1.25,Math.sqrt(N/m));
  for(let i=0;i<m;i++){const j=Math.floor((i+.5)/m*N),a=j*3;const N3=spin(k,n[a]/127,n[a+1]/127,n[a+2]/127);put(o,from+i,at(k,p[a]/1e4,p[a+1]/1e4,p[a+2]/1e4),N3,grade(k,[c[a],c[a+1],c[a+2]],N3),kind(k),s[j]/100*1.25*z,0)}}
export function withBody(M,k){const g=FIG[k],p=i16(g.mp),n=i8(g.mn),c=raw(g.mc),I=u16(g.mi),v=p.length/3,V=M.p.length/3,J=(T,a,b)=>{const r=new T(a.length+b.length);r.set(a);r.set(b,a.length);return r};
  const P=new Float32Array(v*3),N=new Int8Array(v*3),C=new Uint8Array(v*4);for(let i=0;i<v;i++){const a=i*3;P.set(at(k,p[a]/1e4,p[a+1]/1e4,p[a+2]/1e4),a);const q=spin(k,n[a],n[a+1],n[a+2]),z=grade(k,[c[a],c[a+1],c[a+2]],q.map(v=>v/127));N.set(q,a);for(let e=0;e<3;e++)C[i*4+e]=z[e]*.98}
  return{...M,p:J(Float32Array,M.p,P),n:J(Int8Array,M.n,N),c:J(Uint8Array,M.c,C),k:J(Uint8Array,M.k,new Uint8Array(v).fill(kind(k))),w:J(Uint8Array,M.w,new Uint8Array(v)),i:J(Uint32Array,M.i,Uint32Array.from(I,q=>q+V))}}
// 姿の粒を、別の人や残像の材料として取り出す: {位置, 向き, 色}
export function grains(k){const g=FIG[k],p=i16(g.p),n=i8(g.n),c=raw(g.c);return Array.from({length:c.length/3},(_,i)=>({p:[p[i*3]/1e4,p[i*3+1]/1e4,p[i*3+2]/1e4],n:[n[i*3]/127,n[i*3+1]/127,n[i*3+2]/127],c:[c[i*3],c[i*3+1],c[i*3+2]]}))}
