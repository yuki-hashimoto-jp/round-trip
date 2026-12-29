// かたまりを組み合わせた形(距離の式)から、表面に粒を並べる。馬と手に使う。歌手に関わらず共通にできる
import {mix,clamp,sm,unit,rnd} from '../parts.js';
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
// 両端の太さが違う棒。fz<1 で横幅を細くする
export const cone=(x,y,z,a,ra,b,rb,fz=1)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=(b[2]-a[2])/fz,px=x-a[0],py=y-a[1],pz=(z-a[2])/fz,t=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz||1)),q=Math.sqrt((px-bx*t)**2+(py-by*t)**2+(pz-bz*t)**2);return(q-mix(ra,rb,t))*(fz<1?.5+.5*fz:1)};
export const egg=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],l=Math.sqrt(a*a+b*b+d*d);return(l-1)*Math.min(...r)*(l>1?1:1)};
// f を格子で測り、面を張って、n 個の点を面積どおりに置く。返り値は点ごとの [位置, 向き]
export function skin(f,lo,hi,h,n,seed=1){
  const D=lo.map((v,i)=>Math.ceil((hi[i]-v)/h)+1),[X,Y,Z]=D,V=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k);
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)V[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const at=(x,y,z)=>{const g=[(x-lo[0])/h,(y-lo[1])/h,(z-lo[2])/h].map((v,i)=>clamp(v,0,D[i]-1.001)),i=g[0]|0,j=g[1]|0,k=g[2]|0,a=g[0]-i,b=g[1]-j,c=g[2]-k,q=id(i,j,k),r=q+X*Y;
    return mix(mix(mix(V[q],V[q+1],a),mix(V[q+X],V[q+X+1],a),b),mix(mix(V[r],V[r+1],a),mix(V[r+X],V[r+X+1],a),b),c)};
  const T=[],cum=[0],TT=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]],C=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  const tri=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],A=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2;if(A>1e-10){T.push([a,b,c]);cum.push(cum[cum.length-1]+A)}};
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v0=V[id(i,j,k)];if(Math.abs(v0)>h*2.4)continue;
    const P=C.map(c=>[lo[0]+(i+c[0])*h,lo[1]+(j+c[1])*h,lo[2]+(k+c[2])*h]),v=C.map(c=>V[id(i+c[0],j+c[1],k+c[2])]);if(v.every(q=>q>0)||v.every(q=>q<=0))continue;
    for(const t of TT){const I=t.filter(q=>v[q]<=0),O=t.filter(q=>v[q]>0);if(!I.length||!O.length)continue;const E=(a,b)=>{const s=v[a]/(v[a]-v[b]);return P[a].map((q,z)=>mix(q,P[b][z],s))};
      if(I.length===1)tri(E(I[0],O[0]),E(I[0],O[1]),E(I[0],O[2]));else if(O.length===1)tri(E(O[0],I[0]),E(O[0],I[1]),E(O[0],I[2]));
      else{const a=E(I[0],O[0]),b=E(I[0],O[1]),c=E(I[1],O[1]),d=E(I[1],O[0]);tri(a,b,c);tri(a,c,d)}}}
  const R=rnd(seed),out=[],sum=cum[cum.length-1],e=h*.7;let k=0;
  for(let i=0;i<n;i++){const s=(i+.5)/n*sum;while(k<T.length-1&&cum[k+1]<s)k++;let u=R(),v=R();if(u+v>1){u=1-u;v=1-v}const [a,b,c]=T[k],p=[0,1,2].map(z=>a[z]*(1-u-v)+b[z]*u+c[z]*v),
    g=unit([at(p[0]+e,p[1],p[2])-at(p[0]-e,p[1],p[2]),at(p[0],p[1]+e,p[2])-at(p[0],p[1]-e,p[2]),at(p[0],p[1],p[2]+e)-at(p[0],p[1],p[2]-e)]);out.push([p,g])}
  return out}
