// 姿なしの場面づくり。hozier/page の stage.js に、3つ足したもの: 場面が変わっても同じ粒のままの物(stay)、粒ごとに指定する物(own)、かたまりの形(solid)
import {make,put,unit,cross,add,tint,clamp,mix,rnd,disc,shuffleDisc,G1,G2,TAU} from '../parts.js';
import {stand,withBody} from './figure.js';
import * as DATA from './data.js';
const {sin,cos,abs,sqrt,PI}=Math,sub=(a,b)=>add(a,b,-1);
/* 動きの種類(engine.js の act): 12=動かない物, 20=木の葉, 21=地面の葉, 22=降る雪, 23=窓の灯り, 24=灯りを受ける雪, 25=せり上がる紙, 26=木の枝, 27=草 */
export const STILL=12,LEAF=20,FALLEN=21,FLAKE=22,LAMP=23,SNOW=24,POP=25,BRANCH=26,GRASS=27;
// 面1枚: f(u,v) が位置。nu,nv は下地の細かさ
export const face=(f,col,o={})=>({f,col,nu:8,nv:8,w:1,kind:STILL,sway:0,size:1,...o});
export const ball=(c,r,col,o)=>{r=r.length?r:[r,r,r];return[face((u,v)=>{const t=u*TAU,a=(v-.5)*PI;return[c[0]+r[0]*cos(a)*cos(t),c[1]+r[1]*sin(a),c[2]+r[2]*cos(a)*sin(t)]},col,{nu:20,nv:14,...o})]};
export const box=(c,s,col,o)=>[[0,1,2],[1,2,0],[2,0,1]].flatMap(([a,b,n])=>[1,-1].map(k=>face((u,v)=>{const p=[...c];p[a]+=(u-.5)*s[a];p[b]+=(v-.5)*s[b];p[n]+=k*s[n]/2;return p},col,{nu:2,nv:2,...o})));
export const tube=(path,r,col,o)=>{const R=typeof r==='function'?r:()=>r;return[face((u,v)=>{const p=path(v),d=unit(sub(path(Math.min(1,v+.01)),path(Math.max(0,v-.01)))),x=unit(cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),y=cross(d,x),a=u*TAU;return add(add(p,x,cos(a)*R(v)),y,sin(a)*R(v))},col,{nu:8,nv:16,...o})]};
export const rod=(a,b,r,col,o)=>tube(t=>add(a,sub(b,a),t),r,col,{nv:4,...o});
export const lathe=(c,P,col,o)=>[face((u,v)=>{const x=v*(P.length-1),i=Math.min(P.length-2,x|0),k=x-i,r=P[i][0]+(P[i+1][0]-P[i][0])*k,y=P[i][1]+(P[i+1][1]-P[i][1])*k,t=u*TAU;return[c[0]+cos(t)*r,c[1]+y,c[2]+sin(t)*r]},col,{nu:28,nv:(P.length-1)*2+1,...o})];
export const move=(L,t,[a,b,c]=[0,0,0],k=1)=>L.map(q=>{const g=([x,y,z])=>{x*=k;y*=k;z*=k;[y,z]=[y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];[x,z]=[x*cos(b)+z*sin(b),-x*sin(b)+z*cos(b)];[x,y]=[x*cos(c)-y*sin(c),x*sin(c)+y*cos(c)];return[x,y,z]};return q.tri?{...q,tri:q.tri.map(([p,n,c])=>[add(g(p),t),unit(g(n)),c])}:{...q,f:(u,v)=>add(g(q.f(u,v)),t)}});
export const set=(L,o)=>L.map(q=>({...q,...o}));
export const cloud=(share,f,col,kind,size=1,sway=0)=>({share,f,col,kind,size,sway});
// かたまり: 距離の式 f の表面に面を張る。col(p,n)
export function solid(f,lo,hi,h,col,o={}){
  const D=lo.map((v,i)=>Math.ceil((hi[i]-v)/h)+1),[X,Y,Z]=D,V=new Float32Array(X*Y*Z),id=(i,j,k)=>i+X*(j+Y*k),tri=[],TT=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]],C=[[0,0,0],[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)V[id(i,j,k)]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);
  const N=([x,y,z])=>{const e=h*.5;return unit([f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)])},push=(...t)=>{for(const p of t){const n=N(p);tri.push([p,n,col(p,n)])}};
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){const v=C.map(c=>V[id(i+c[0],j+c[1],k+c[2])]);if(v.every(q=>q>0)||v.every(q=>q<=0))continue;const P=C.map(c=>[lo[0]+(i+c[0])*h,lo[1]+(j+c[1])*h,lo[2]+(k+c[2])*h]),E=(a,b)=>{const s=v[a]/(v[a]-v[b]);return P[a].map((q,z)=>mix(q,P[b][z],s))};
    for(const t of TT){const I=t.filter(q=>v[q]<=0),O=t.filter(q=>v[q]>0);if(!I.length||!O.length)continue;
      if(I.length===1)push(E(I[0],O[0]),E(I[0],O[1]),E(I[0],O[2]));else if(O.length===1)push(E(O[0],I[0]),E(O[0],I[1]),E(O[0],I[2]));else{const a=E(I[0],O[0]),b=E(I[0],O[1]),c=E(I[1],O[1]),d=E(I[1],O[0]);push(a,b,c,a,c,d)}}}
  return[{tri,w:1,kind:STILL,size:1,sway:0,...o}]}

const val=(v,...a)=>typeof v==='function'?v(...a):v;
// 面の一覧から、下地の面(mesh)と、面積どおりに置いた m 個の粒を作る
function skin(list,m,R){
  const M={p:[],n:[],c:[],k:[],w:[],i:[]},T=[],A=[0],out=[];
  const vert=(q,p,n,c,s)=>{M.p.push(...p);M.n.push(...n);c=tint(c,.8);M.c.push(c[0],c[1],c[2],0);M.k.push(q.kind);M.w.push(s)},area=(a,b,c)=>Math.hypot(...cross(sub(b,a),sub(c,a)));
  for(const q of list){const b=M.p.length/3;
    if(q.tri){q.tri.forEach(([p,n,c])=>vert(q,p,n,c,val(q.sway)));for(let i=0;i<q.tri.length;i+=3){M.i.push(b+i,b+i+1,b+i+2);T.push([q,i]);A.push(A[A.length-1]+area(q.tri[i][0],q.tri[i+1][0],q.tri[i+2][0])*q.w)}continue}
    const U=q.nu,V=q.nv,g=[],nn=[];
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)g.push(q.f(i/U,j/V));
    for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=i/U,v=j/V,e=1e-3,s=u>.5?-1:1,h=v>.5?-1:1,v2=clamp(v,.002,.998),p2=q.f(u,v2);nn.push(unit(cross(sub(q.f(u+e*s,v2),p2).map(x=>x*s),sub(q.f(u,v2+e*h),p2).map(x=>x*h))))}
    g.forEach((p,x)=>{const u=x%(U+1)/U,v=(x/(U+1)|0)/V;vert(q,p,nn[x],val(q.col,u,v,p),val(q.sway,u,v))});
    for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i;[[a,a+1,a+U+1],[a+1,a+U+2,a+U+1]].forEach(([x,y,z],h)=>{M.i.push(b+x,b+y,b+z);T.push([q,i,j,h,g,nn,U,V]);A.push(A[A.length-1]+area(g[x],g[y],g[z])*q.w)})}
  }
  let k=0;const tot=A[A.length-1];
  for(let x=0;x<m;x++){const y=(x+.5)/m*tot;while(k<T.length-1&&A[k+1]<y)k++;const[q,i,j,h,g,nn,U,V]=T[k];let a=R(),b=R();if(a+b>1){a=1-a;b=1-b}
    if(q.tri){const[t0,t1,t2]=[0,1,2].map(e=>q.tri[i+e]),bl=e=>[0,1,2].map(c=>t0[e][c]*(1-a-b)+t1[e][c]*a+t2[e][c]*b);out.push([bl(0),unit(bl(1)),tint(bl(2),.93+.14*R()),q.kind,q.size,val(q.sway)]);continue}
    if(h){a=1-a;b=1-b}const u=(i+a)/U,v=(j+b)/V,at=j*(U+1)+i,w=[(1-a)*(1-b),a*(1-b),(1-a)*b,a*b],N=[0,1,2].map(c=>nn[at][c]*w[0]+nn[at+1][c]*w[1]+nn[at+U+1][c]*w[2]+nn[at+U+2][c]*w[3]),p=[0,1,2].map(c=>h?g[at+1][c]*(1-b)+g[at+U+1][c]*(1-a)+g[at+U+2][c]*(a+b-1):g[at][c]*(1-a-b)+g[at+1][c]*a+g[at+U+1][c]*b);
    out.push([p,unit(N),tint(val(q.col,u,v,p),.93+.14*R()),q.kind,q.size,val(q.sway,u,v)])}
  return{out,mesh:{halo:[0,1.4,0],p:new Float32Array(M.p),n:new Int8Array(M.n.map(v=>v*127)),c:new Uint8Array(M.c),k:new Uint8Array(M.k),w:new Uint8Array(M.w.map(v=>clamp(v)*255)),i:new Uint32Array(M.i)}}}

/* singer.stay = {share, faces, tone(look, 色, 向き)}: 全場面に立っている物。singer.own = {share, at(look, m) => 粒の一覧}: 場面が変わっても同じ番号の粒 */
// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,singer,give){
  const wait=Promise.resolve(DATA.load?.());give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*.36))});wait.then(()=>{
  const S=singer.stay(),nS=Math.round(n*S.share),nO=Math.round(n*singer.own.share),nM=Math.round(n*singer.man.share),st=skin(S.faces,nS,rnd(3));
  singer.looks.forEach((l,k)=>{const o=make(n),R=rnd(k+5),L=l();
    st.out.forEach(([p,N,c,...z],i)=>put(o,i,p,N,S.tone(k,c,N),...z));singer.own.at(k,nO).forEach((z,i)=>put(o,nS+i,...z));
    const cl=L.filter(q=>q.share),free=[];let left=n-nS-nO-nM;stand(o,nS+nO,nM,k,singer.man.lift[k]);
    for(const q of cl){const m=Math.round(n*q.share);left-=m;for(let i=0;i<m;i++){const p=q.f((i*G1)%1,(i*G2)%1,R);free.push([p,p.n||[0,0,1],p.col||val(q.col,i/m,R()),q.kind,q.size,p.sway??val(q.sway,i/m)])}}
    const s=skin(L.filter(q=>!q.share),left,R);for(const z of s.out)free.push(z);
    free.map(z=>[z[0][1]+R()*.25,z]).sort((a,b)=>a[0]-b[0]).forEach(([,z],i)=>put(o,nS+nO+nM+i,...z));
    give({pts:o,mesh:withBody(s.mesh,k,singer.man.lift[k]),stay:k?null:st.mesh})})})}
