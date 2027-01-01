// 場面を作る。man=人の姿(figure.js)。人の粒は、どの場面でも同じ番号を使う
// keep=次の場面でも同じ粒を使う物。同じ番号の粒が、形だけを変える
import {stand,under} from './figure.js';
import {make,put,rnd,G1,G2,disc,shuffleDisc} from '../parts.js';
import * as DATA from './data.js';
const KEEP=.12,MAN=.27,shuffle=(a,R)=>{for(let i=a.length-1;i>0;i--){const j=R()*(i+1)|0,t=a[i];a[i]=a[j];a[j]=t}return a};
// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,singer,words,give){
  const wait=Promise.resolve(DATA.load?.());give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*.36))});wait.then(()=>{
  let fig=0;const P=shuffle(Uint32Array.from({length:n},(_,i)=>i),rnd(77)),F=Math.round(n*KEEP),K=Math.round(n*MAN);
  singer.looks.forEach((L,k)=>{
    const o=make(n),R=rnd(k+5),k0=L.man?fig++:0,ix=shuffle(Uint32Array.from([...(L.keep?[]:P.subarray(0,F)),...(L.man?[]:P.subarray(F,F+K)),...P.subarray(F+K)]),R),N=ix.length,jobs=L.props({},{words,R}),sum=jobs.reduce((a,j)=>a+j[0],0);
    if(L.keep){const[f,c,kind,size]=L.keep;for(let i=0;i<F;i++){const p=f((i*G1)%1,(i*G2)%1,(i*.3819660113+.5)%1);put(o,P[i],p,p.n,c(p),kind,size,0)}}
    if(L.man)stand(o,P.subarray(F,F+K),k0,L.man);
    let at=0,acc=0;jobs.forEach(([w,f,c,kind,size=1,sway=0],j)=>{acc+=w;const end=j===jobs.length-1?N:Math.round(acc/sum*N);
      for(let i=1;at<end;at++,i++){const u=(i*G1)%1,v=(i*G2)%1,p=f(u,v,R),q=typeof c==='function'?c(u,v,p):c;put(o,ix[at],p,p.n||[0,0,1],q,kind,size,sway)}});
    give(L.man&&!L.man.bare?{pts:o,mesh:under(k0,L.man)}:{pts:o});
  });})
}
