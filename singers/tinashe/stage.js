// 場面を作る。はじめの SB 割の点は「14個の星」専用で、全部の場面を通して同じ点が同じ星を受け持つ
import {make,put,mix,rnd,G1,G2,TAU,disc} from '../parts.js';
import {decode,build as figure} from './figure.js';import {H,B} from './data.js';
import * as DATA from './data.js';
export const K=14,SB=.11,R0=.46; // 星の数、星に使う点の割合、盤の上で星の輪になる帯の内側
// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,singer,words,give){
  const D=disc(n,singer.label,singer.vinyl),ns=Math.round(n*SB/K)*K,R=rnd(8),R1=Math.sqrt(R0*R0+SB),band=[],rest=[];
  for(let i=0;i<n;i++){const r=Math.hypot(D.p[i*3],D.p[i*3+2]);(r>R0&&r<R1&&band.length<ns?band:rest).push(i)}
  while(band.length<ns)band.push(rest.splice(R()*rest.length|0,1)[0]);
  // 帯を角度で14に分ける。j番目の星は、盤のj番目の区切りになる
  const an=i=>Math.atan2(D.p[i*3+2],D.p[i*3]);band.sort((a,b)=>an(a)-an(b));
  for(let i=rest.length-1;i>0;i--){const j=R()*(i+1)|0,t=rest[i];rest[i]=rest[j];rest[j]=t}
  const ord=[...band,...rest],d=make(n);ord.forEach((s,i)=>{for(let k=0;k<3;k++)d.p[i*3+k]=D.p[s*3+k];for(let k=0;k<4;k++){d.q[i*4+k]=D.q[s*4+k];d.c[i*4+k]=D.c[s*4+k]}d.s[i*2]=D.s[s*2]});
  const dp=d.p.slice();const wait=Promise.resolve(DATA.load?.());give({pts:d});wait.then(()=>{ // 渡した配列は裏側から消えるので、写しを取っておく
  // 星の後ろに、figure.js が作った姿と小物の点をつなぐ
  singer.dp=i=>[dp[(ns+i)*3],dp[(ns+i)*3+1],dp[(ns+i)*3+2]];let k=0;
  figure(n-ns,decode(H,B),singer,words,({pts:f,mesh})=>{const L=singer.looks[k++],o=make(n),per=ns/K;
    for(let i=0;i<ns;i++){const j=Math.floor(i/per),q=i%per+1,[p,nn,c,size=1]=L.star(j,(q*G1)%1,(q*G2)%1,q);put(o,i,p,nn,c,L.kind+j,size)}
    o.p.set(f.p,ns*3);o.q.set(f.q,ns*4);o.c.set(f.c,ns*4);o.s.set(f.s,ns*2);give({pts:o,mesh});
  });})
}
