// 場面を作る。盤と同じ番号の粒は、D に「盤の上の場所」を受け取る。メダルと虹は D をそのまま使うので、盤からなめらかにつながる
import {make,put,rnd,G1,G2,disc,shuffleDisc} from '../parts.js';
import * as DATA from './people.js';
// 盤はデータなしで作れるので先に渡す。姿は、データ(people.js)が届いてから作る
export function build(n,singer,words,give){
  const d=shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*.36)),dp=d.p.slice();const wait=Promise.resolve(DATA.load?.());give({pts:d});wait.then(()=>{ // 渡した配列は裏側から消えるので、写しを取っておく
  singer.looks.forEach((L,k)=>{
    const o=make(n),R=rnd(k+5),jobs=L.props(),sum=jobs.reduce((a,j)=>a+j[0],0),ix=new Uint32Array(n);
    for(let i=0;i<n;i++)ix[i]=i;for(let i=n-1;i>0;i--){const j=R()*(i+1)|0,t=ix[i];ix[i]=ix[j];ix[j]=t}
    let at=0,acc=0;jobs.forEach(([w,f,c,kind,size=1,sway=0],j)=>{acc+=w;const end=j===jobs.length-1?n:Math.round(acc/sum*n);
      for(let i=1;at<end;at++,i++){const s=ix[at]*3,p=f((i*G1)%1,(i*G2)%1,R,i,[dp[s],dp[s+2]]);put(o,ix[at],p,p.n||[0,0,1],p.col||c,p.kind??kind,p.size??size,p.sway??sway)}});
    // 人の体の下地。粒のすき間から向こうが見えないようにする
    const F=Object.assign(()=>.5,{flat:1}),m={p:[],n:[],c:[],k:[],w:[],i:[]};for(const[,f]of jobs)if(f.mesh){const{g,col,kind}=f.mesh,b=m.p.length/3;g.p.forEach((p,i)=>{const c=g.at?col(g.at[i],p,F):col(...g.uv[i],p,F);m.p.push(...p);m.n.push(...g.n[i]);m.c.push(c[0],c[1],c[2],c[3]||0);m.k.push(kind);m.w.push(0)});for(const x of g.t)m.i.push(b+x[0],b+x[1],b+x[2])}
    give(m.i.length?{pts:o,mesh:{halo:[0,1.2,0],p:new Float32Array(m.p),n:new Int8Array(m.n.map(v=>v*127)),c:new Uint8Array(m.c),k:new Uint8Array(m.k),w:new Uint8Array(m.w),i:new Uint32Array(m.i)}}:{pts:o});
  });})
}
