// 計算ずみの姿(data.js)を、粒と下地の面の材料にする。頭(head)は別の部品なので、あとで差しかえられる
import {H,B} from './data.js';import {G1,G2,unit,cross,add} from '../parts.js';
export const NB=.25; // 全体の粒のうち、体に使う割合
let u,tri,rest,hand;
const get=([o,n,t])=>{if(t==='b')return u.subarray(o,o+n);if(t==='i')return new Uint16Array(u.buffer,o,n);const a=new Int16Array(u.buffer,o,n),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=a[i]/10000;return r};
/* データが届いてから1回だけ呼ぶ(stage.js) */
export const begin=()=>{if(u)return;u=typeof B==='string'?Uint8Array.from(atob(B),c=>c.charCodeAt(0)):B;tri=get(H.tri);rest=get(H.rest);hand=get(H.hand)};
function normals(p,t){const n=new Float32Array(p.length);for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,q=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]);for(const k of[a,b,c])for(let j=0;j<3;j++)n[k+j]+=q[j]}for(let i=0;i<n.length;i+=3){const l=Math.hypot(n[i],n[i+1],n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
const topo=([k,a,b,c],p)=>{const T=[];if(k==='grid'){for(let j=0;j<b-1;j++)for(let i=0;i<(c?a-1:a);i++){const x=j*a+i,y=j*a+(i+1)%a;T.push(x,y,x+a,y,y+a,x+a)}return{p,T}}
  const q=new Float32Array(p.length*2),n=new Float32Array(p.length*2);for(let s=0;s<a;s++)for(let j=0;j<b;j++){const i=s*b+j,A=(s*b+Math.max(0,j-1))*3,E=(s*b+Math.min(b-1,j+1))*3,d=unit([p[E]-p[A],p[E+1]-p[A+1],p[E+2]-p[A+2]]),x=unit(cross(d,[Math.sin(s*2.4)+.01,.2,Math.cos(s*2.4)])),v=j/(b-1),w=c*(1-.75*v*v)*Math.min(1,(j+.6)/3);for(let k=0;k<3;k++){q[i*6+k]=p[i*3+k]+x[k]*w;q[i*6+3+k]=p[i*3+k]-x[k]*w;n[i*6+k]=n[i*6+3+k]=d[k]}if(j<b-1){const o=i*2;T.push(o,o+1,o+2,o+1,o+3,o+2)}}return{p:q,T,n,two:1}};
function pick(p,t,n,w,seed){const m=t.length/3,A=new Float64Array(m+1);for(let i=0;i<m;i++){const a=t[i*3]*3,b=t[i*3+1]*3,c=t[i*3+2]*3,q=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]);A[i+1]=A[i]+Math.hypot(...q)*(w?w(t[i*3]):1)}const F=new Uint32Array(n),W=new Float32Array(n*2);let k=0;for(let i=0;i<n;i++){const x=(i+.5)/n*A[m];while(k<m-1&&A[k+1]<x)k++;F[i]=k;let a=((i+seed)*G1)%1,b=((i+seed)*G2)%1;if(a+b>1){a=1-a;b=1-b}W[i*2]=a;W[i*2+1]=b}return{F,W}}
let same;
/* k番目の姿。out=粒の並び(先頭が体。どの場面でも同じ場所の粒が同じ番号になる)、mesh=下地 */
export function figure(k,n,R,at=[0,0,0],dye){
  const S=H.scenes[k],out=[],M=[],nb=Math.round(n*NB),mv=p=>{for(let i=0;i<p.length;i+=3){p[i]+=at[0];p[i+1]+=at[1];p[i+2]+=at[2]}return p};
  const emit=(P,N,C,W,T,q,kind,size,flat)=>{const o=[],m=q.F.length;for(let x=0;x<m;x++){const f=q.F[x]*3,i=T[f],j=T[f+1],l=T[f+2],a=q.W[x*2],b=q.W[x*2+1],c=1-a-b,L=(A,s,k)=>A[i*s+k]*c+A[j*s+k]*a+A[l*s+k]*b,g=.93+.14*R(),lamp=C[i*4]>252&&C[i*4+1]>252&&C[i*4+2]>252,col=[0,1,2].map(k=>lamp?255:Math.min(250,L(C,4,k)*g));col[3]=L(C,4,3);let sz=typeof size==='function'?size(i):size;o.push([[L(P,3,0),L(P,3,1),L(P,3,2)],unit([L(N,3,0),L(N,3,1),L(N,3,2)]),col,kind,sz,W?L(W,1,0)/255:0])}return o};
  same=same||{};const key=nb;same[key]=same[key]||pick(rest,tri,nb,i=>1+hand[i]/255*1.6,1);
  const bp=mv(get(S.body.p)),bc=get(S.body.c),bn=normals(bp,tri);out.push(...emit(bp,bn,bc,null,tri,same[key],0,i=>.66-.2*hand[i]/255));M.push({p:bp,n:bn,c:bc,k:0,T:tri});
  for(const q of S.parts){const g=topo(q.topo,mv(get(q.p))),N=g.n||normals(g.p,g.T);let C=get(q.c),W=get(q.w);if(dye&&q.name==='hair'){C=C.slice();for(let i=0;i<C.length;i+=4){const l=(C[i]+C[i+1]+C[i+2])/3/70;for(let e=0;e<3;e++)C[i+e]=Math.min(250,dye[e]*(.55+.5*l))}}if(g.two){const c=new Uint8Array(C.length*2),w=new Uint8Array(W.length*2);for(let i=0;i<W.length;i++)for(const e of[0,1]){w[i*2+e]=W[i];for(let k=0;k<4;k++)c[(i*2+e)*4+k]=C[i*4+k]}C=c;W=w}
    out.push(...emit(g.p,N,C,W,g.T,pick(g.p,g.T,Math.round(n*q.share),null,3),q.kind,q.size));if(!q.bare)M.push({p:g.p,n:N,c:C,w:W,k:q.kind,T:g.T})}
  return{out,M,nb};
}
// 頭の中心と向き(小物を頭に合わせるため)
export function headOf(k,at=[0,0,0]){const q=get(H.scenes[k].parts.find(p=>p.name==='head').p),A=(i,j)=>[0,1,2].map(e=>q[(j*64+i)*3+e]+at[e]),c=[0,1,2].map(e=>[0,16,32,48].reduce((s,i)=>s+A(i,26)[e]/4,0)),r=unit(add(A(16,26),A(48,26),-1)),u0=unit(add(A(0,47),A(0,0),-1)),f=unit(cross(r,u0)),u=cross(f,r);return{c,r,u,f,on:(x,y,z)=>add(add(add(c,r,x),u,y),f,z)}}
