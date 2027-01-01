// 姿なしの場面づくり。小物を「面」で書くと、点(粒)と下地の面の両方にする。figure.js の代わりに使う
import {figure,NB,begin} from './avatar.js';
import {make,put,unit,cross,add,tint,clamp,rnd,disc,shuffleDisc,G1,G2,TAU} from '../parts.js';
import * as DATA from './data.js';
const {sin,cos,abs,sqrt,PI}=Math,sub=(a,b)=>add(a,b,-1),sg=(v,e)=>Math.sign(v)*abs(v)**e;
/* 動きの種類(engine.js の pose): 1=ゆれる布や草, 7=のぼるちり, 10=水面, 11=水に浮く物(swayが物ごとの番号), 12=動かない物 */
export const STILL=12,WAVE=10,FLOAT=11,SWAY=1,DUST=7;
// 面1枚: f(u,v) が位置。nu,nv は下地の細かさ
export const face=(f,col,o={})=>({f,col,nu:8,nv:8,w:1,kind:STILL,sway:0,size:1,...o});
export const ball=(c,r,col,o)=>{r=r.length?r:[r,r,r];const e=o?.e??1;return[face((u,v)=>{const t=u*TAU,a=(v-.5)*PI;return[c[0]+r[0]*sg(cos(a),e)*sg(cos(t),e),c[1]+r[1]*sg(sin(a),e),c[2]+r[2]*sg(cos(a),e)*sg(sin(t),e)]},col,{nu:20,nv:14,...o})]};
export const box=(c,s,col,o)=>[[0,1,2],[1,2,0],[2,0,1]].flatMap(([a,b,n])=>[1,-1].map(k=>face((u,v)=>{const p=[...c];p[a]+=(u-.5)*s[a];p[b]+=(v-.5)*s[b];p[n]+=k*s[n]/2;return p},col,{nu:2,nv:2,...o})));
// 線に沿った管。path(t) が中心、r(t) が太さ
export const tube=(path,r,col,o)=>{const R=typeof r==='function'?r:()=>r;return[face((u,v)=>{const p=path(v),d=unit(sub(path(Math.min(1,v+.01)),path(Math.max(0,v-.01)))),x=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),y=cross(d,x),a=u*TAU;return add(add(p,x,cos(a)*R(v)),y,sin(a)*R(v))},col,{nu:8,nv:16,...o})]};
export const rod=(a,b,r,col,o)=>tube(t=>add(a,sub(b,a),t),r,col,{nv:4,...o});
// ろくろ: [半径, 高さ] を並べた形を回す
export const lathe=(c,P,col,o)=>[face((u,v)=>{const x=v*(P.length-1),i=Math.min(P.length-2,x|0),k=x-i,r=P[i][0]+(P[i+1][0]-P[i][0])*k,y=P[i][1]+(P[i+1][1]-P[i][1])*k,t=u*TAU;return[c[0]+cos(t)*r,c[1]+y,c[2]+sin(t)*r]},col,{nu:28,nv:(P.length-1)*2+1,...o})];
// 形をまとめて動かす: 回転(x,y,z)のあと移動
export const move=(L,t,[a,b,c]=[0,0,0],k=1)=>L.map(q=>({...q,f:(u,v)=>{let[x,y,z]=q.f(u,v);x*=k;y*=k;z*=k;[y,z]=[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];[x,z]=[x*cos(b)+z*sin(b),-x*sin(b)+z*cos(b)];[x,y]=[x*cos(c)-y*sin(c),x*sin(c)+y*cos(c)];return[x+t[0],y+t[1],z+t[2]]}}));
export const set=(L,o)=>L.map(q=>({...q,...o}));
// 面のない粒だけの物(光のすじ、ちり)。n は全体に対する割合
export const cloud=(share,f,col,kind,size=1,sway=0)=>({share,f,col,kind,size,sway});

function scene(n,list,seed,key,fig,at,ride){
  const o=make(n),R=rnd(seed),AV=figure(fig,n,R,at),nb=AV.nb,M={p:[],n:[],c:[],k:[],w:[],i:[]},T=[],A=[0],out=[];
  const val=(v,...a)=>typeof v==='function'?v(...a):v;
  for(const q of list.filter(q=>!q.share)){
    const b=M.p.length/3,U=q.nu,V=q.nv,g=[],nn=[];
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)g.push(q.f(i/U,j/V));
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=i/U,v=j/V,e=1e-3,s=u>.5?-1:1,h=v>.5?-1:1,p=g[j*(U+1)+i];let v2=v;if(v<.002)v2=.002;if(v>.998)v2=.998;const p2=q.f(u,v2);nn.push(unit(cross(sub(q.f(u+e*s,v2),p2).map(x=>x*s),sub(q.f(u,v2+e*h),p2).map(x=>x*h))))}
    g.forEach((p,x)=>{const u=x%(U+1)/U,v=(x/(U+1)|0)/V;M.p.push(...p);M.n.push(...nn[x]);const c=tint(val(q.col,u,v,p),.8);M.c.push(c[0],c[1],c[2],0);M.k.push(q.kind);M.w.push(val(q.sway,u,v))});
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,t=[[a,a+1,a+U+1],[a+1,a+U+2,a+U+1]];for(const[x,y,z]of t){M.i.push(b+x,b+y,b+z);const c=cross(sub(g[y],g[x]),sub(g[z],g[x]));T.push([q,i,j,t[0][0]===x?0:1,g,nn,U,V]);A.push(A[A.length-1]+Math.hypot(...c)*q.w)}}
  }
  const cl=list.filter(q=>q.share);let left=n-AV.out.length;
  for(const q of cl){const m=Math.round(n*q.share);left-=m;for(let i=0;i<m;i++)out.push([q.f((i*G1)%1,(i*G2)%1,R),[0,0,1],val(q.col,i/m,R()),q.kind,q.size,val(q.sway,i/m)])}
  let k=0;const tot=A[A.length-1];
  for(let x=0;x<left;x++){const y=(x+.5)/left*tot;while(A[k+1]<y)k++;const[q,i,j,h,g,nn,U,V]=T[k];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}if(h){a=1-a;b=1-b}
    const u=(i+a)/U,v=(j+b)/V,at=j*(U+1)+i,w=[(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],N=[0,1,2].map(c=>nn[at][c]*w[0]+nn[at+1][c]*w[1]+nn[at+U+1][c]*w[2]+nn[at+U+2][c]*w[3]),p=[0,1,2].map(c=>{const s=h?g[at+1][c]*(1-b)+g[at+U+1][c]*(1-a)+g[at+U+2][c]*(a+b-1):g[at][c]*(1-a-b)+g[at+1][c]*a+g[at+U+1][c]*b;return s});
    out.push([p,unit(N),tint(val(q.col,u,v,p),.93+.14*R()),q.kind,q.size,val(q.sway,u,v)])}
  // 姿: 体の粒はいつも先頭に置く(場面が変わっても、同じ粒が体の同じ場所になる)。髪と服は小物とまぜる
  AV.out.slice(0,nb).forEach((z,i)=>put(o,i,...z));out.push(...AV.out.slice(nb));
  for(const q of AV.M){const b=M.p.length/3,m=q.p.length/3;for(let i=0;i<m;i++){const e=q.k===0?.0012:0;for(let k=0;k<3;k++){M.p.push(q.p[i*3+k]-q.n[i*3+k]*e);M.n.push(q.n[i*3+k])}for(let k=0;k<4;k++)M.c.push(q.c[i*4+k]*(k<3?.8:1));M.k.push(q.k);M.w.push(q.w?q.w[i]/255:0)}for(const t of q.T)M.i.push(b+t)}
  // 高さの順(singer.sort があればその順)に並べる(盤の外側の溝が、下の物になる)
  out.map(z=>[key?key(z[0]):z[0][1]+R()*.25,z]).sort((a,b)=>a[0]-b[0]).forEach(([,z],i)=>put(o,nb+i,...z));
  return{pts:o,mesh:{halo:[ride,1.4,0],p:new Float32Array(M.p),n:new Int8Array(M.n.map(v=>v*127)),c:new Uint8Array(M.c),k:new Uint8Array(M.k),w:new Uint8Array(M.w.map(v=>clamp(v)*255)),i:new Uint32Array(M.i)}};
}
// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,singer,give){const wait=Promise.resolve(DATA.load?.());give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*NB))});wait.then(()=>{begin();singer.looks.forEach((l,k)=>give(scene(n,l(),k+5,singer.sort,k,singer.at[k],singer.ride[k])))})}
