// 場面ごとに粒を並べる。figs=人(figure.js の person)、fixed=場面が変わっても同じ番号のままの粒(馬)、jobs=小物
import {make,put,rnd,G1,G2,disc,shuffleDisc} from '../parts.js';
import {decode,person} from './figure.js';import {H,B} from './data.js';
import * as DATA from './data.js';
// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,singer,words,give){
  const wait=Promise.resolve(DATA.load?.());give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*.36))});wait.then(()=>{
  const D=decode(H,B),ctx={n,R:rnd(77),D,person:(m,k,L)=>person(m,D,k,L,singer)};
  singer.looks.forEach((L,k)=>{
    const o=make(n),R=rnd(k+5),{fixed=[],figs=[],jobs}=L.props(ctx);let nf=fixed.length;fixed.forEach((a,i)=>put(o,i,...a));
    // 人: s=大きさ, at=場所, step=粒を間引く, kind と col で見た目を差し替える
    const ms={p:[],n:[],c:[],k:[],w:[],i:[]};
    for(const{f,s=1,at=[0,0,0],step=1,kind=q=>q,col=c=>c}of figs){const P=f.pts,M=f.mesh,b=ms.p.length/3;
      for(let i=0;i<P.n;i+=step,nf++){for(let z=0;z<3;z++)o.p[nf*3+z]=P.p[i*3+z]*s+at[z];const c=col([P.c[i*4],P.c[i*4+1],P.c[i*4+2]]);for(let z=0;z<3;z++){o.q[nf*4+z]=P.q[i*4+z];o.c[nf*4+z]=Math.min(255,c[z])}o.q[nf*4+3]=kind(P.q[i*4+3]);o.c[nf*4+3]=P.c[i*4+3];o.s[nf*2]=Math.min(255,P.s[i*2]*(step>1?1.5:1));o.s[nf*2+1]=P.s[i*2+1]}
      for(let i=0;i<M.p.length/3;i++){for(let z=0;z<3;z++){ms.p.push(M.p[i*3+z]*s+at[z]);ms.n.push(M.n[i*3+z])}ms.c.push(...col([M.c[i*4],M.c[i*4+1],M.c[i*4+2]]),M.c[i*4+3]);ms.k.push(kind(M.k[i]));ms.w.push(M.w[i])}
      for(const i of M.i)ms.i.push(b+i)}
    const m=n-nf,sum=jobs.reduce((a,j)=>a+j[0],0),ix=new Uint32Array(m);
    for(let i=0;i<m;i++)ix[i]=nf+i;for(let i=m-1;i>0;i--){const j=R()*(i+1)|0,t=ix[i];ix[i]=ix[j];ix[j]=t}
    let at=0,acc=0;jobs.forEach(([w,f,c,kind,size=1,sway=0],j)=>{acc+=w;const end=j===jobs.length-1?m:Math.round(acc/sum*m);
      for(let i=1;at<end;at++,i++){const u=(i*G1)%1,v=(i*G2)%1,p=f(u,v,R,i),q=p.col||(typeof c==='function'?c(u,v,p):c);put(o,ix[at],p,p.n||[0,0,1],q,kind,p.size??size,p.sway??sway)}});
    give({pts:o,mesh:ms.p.length?{halo:[0,1.5,0],p:new Float32Array(ms.p),n:new Int8Array(ms.n),c:new Uint8Array(ms.c),k:new Uint8Array(ms.k),w:new Uint8Array(ms.w),i:new Uint32Array(ms.i)}:undefined});
  });})
}
