// 計算ずみの姿(data.js)を、場面に足せる「かたまり」にする。体、服、髪。頭は M.head の値で分けられる(顔はまだない)
import {unit,cross,add,mix,clamp,sm,tint,G1,G2} from '../parts.js';
import {H,B} from './data.js';
let raw;const get=([o,n,t])=>(raw||=typeof B==='string'?Uint8Array.from(atob(B),c=>c.charCodeAt(0)):B,t==='b'?Float32Array.from(raw.subarray(o,o+n),v=>v/255):t==='i'?new Uint16Array(raw.buffer,o,n):Float32Array.from(new Int16Array(raw.buffer,o,n),v=>v/10000));
const dark=(c,a)=>tint(c,.34+.66*a**1.2);
function normals(p,t){const n=new Float32Array(p.length);for(let i=0;i<t.length;i+=3){const[a,b,c]=[t[i]*3,t[i+1]*3,t[i+2]*3],q=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]);for(const k of[a,b,c])for(let j=0;j<3;j++)n[k+j]+=q[j]}for(let i=0;i<n.length;i+=3){const q=unit([n[i],n[i+1],n[i+2]]);n[i]=q[0];n[i+1]=q[1];n[i+2]=q[2]}return n}
// at(頂点の番号と割合) → [位置,向き,色,種類,大きさ,ゆれ]。面積に応じて点をまき、同じ関数で下地の面も作る
function solid(share,p,t,wt,at,cut=1){return{share,
  points(m){const n=t.length/3,A=new Float64Array(n+1);for(let i=0;i<n;i++){const[a,b,c]=[t[i*3]*3,t[i*3+1]*3,t[i*3+2]*3];A[i+1]=A[i]+Math.hypot(...cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]))*wt(t[i*3])}
    const o=[];let k=0;for(let i=0;i<m;i++){const y=(i+.5)/m*A[n];while(k<n-1&&A[k+1]<y)k++;let u=(i*G1)%1,v=(i*G2)%1;if(u+v>1){u=1-u;v=1-v}o.push(at([t[k*3],t[k*3+1],t[k*3+2]],[1-u-v,u,v]))}return o},
  mesh(M){const id=new Map(),vert=(T,w,key)=>{if(!id.has(key)){const[q,n,c,k,,s]=at(T,w,1);id.set(key,M.p.length/3);M.p.push(...q);M.n.push(...n);M.c.push(c[0],c[1],c[2],c[3]??0);M.k.push(k);M.w.push(s)}return id.get(key)};
    for(let i=0;i<t.length;i+=3){const T=[t[i],t[i+1],t[i+2]],V=[[1,0,0],[0,1,0],[0,0,1]].map((w,j)=>vert(T,w,T[j]));if(cut<2){M.i.push(...V);continue}
      const E=[[0,1],[1,2],[2,0]].map(([a,b])=>vert(T,[0,1,2].map(j=>j===a||j===b?.5:0),Math.min(T[a],T[b])*65536+Math.max(T[a],T[b])+1e6));M.i.push(V[0],E[0],E[2],E[0],V[1],E[1],E[2],E[1],V[2],E[0],E[1],E[2])}}}}
const blend=(a,T,w,s=3)=>s===1?a[T[0]]*w[0]+a[T[1]]*w[1]+a[T[2]]*w[2]:[0,1,2].map(k=>a[T[0]*3+k]*w[0]+a[T[1]*3+k]*w[1]+a[T[2]*3+k]*w[2]);
export function avatar(k,look){
  const S=H.scenes[k],o=look.at,Z=look.k||1,tri=get(H.tri),P=get(S.pos),HB=look.curl||0,rest=get(H.rest),AO=get(S.ao),K={};for(const q of['arm','hand','head','foot'])K[q]=get(H[q]);
  const h=S.head,N=normals(P,tri),mv=p=>[p[0]*Z+o[0],p[1]*Z+o[1],p[2]*Z+o[2]],L=[],inHead=p=>{const d=add(p,h.c,-1);return[h.r,h.u,h.f].map(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2])};
  // 顔はまだないので、頭はたまご形の光にする
  const egg=(p,n,k)=>{if(k<=0)return n;const[x,y,z]=inHead(p),q=[x/.0052,y/.0125,z/.0085],e=[0,1,2].map(i=>h.r[i]*q[0]+h.u[i]*q[1]+h.f[i]*q[2]);return unit(n.map((v,i)=>mix(v,unit(e)[i],k)))};
  // 生えぎわ。頭の地肌は髪の色で下ぬりする
  const T=[[0,.60],[.5,.55],[.9,.36],[1.1,.10],[1.27,-.10],[1.62,.04],[2,-.35],[3.2,-.62]],cap=p=>{const[x,y,z]=inHead(p),a=Math.abs(Math.atan2(x,z)),e=Math.atan2(y,Math.hypot(x,z));let i=1;while(i<T.length-1&&a>T[i][0])i++;return e-mix(T[i-1][1],T[i][1],(a-T[i-1][0])/(T[i][0]-T[i-1][0]))+.02*Math.sin(a*41)};
  // 顔の表面の前後の位置。唇などを、頭の丸みに沿って置くのに使う
  const front=[];for(let i=0;i<K.head.length;i++)if(K.head[i]>.6){const q=inHead([P[i*3],P[i*3+1],P[i*3+2]]);if(q[2]>.03)front.push(q)}
  const skinZ=(x,y)=>{const d=front.map(q=>[(q[0]-x)**2+(q[1]-y)**2,q[2]]).sort((a,b)=>a[0]-b[0]).slice(0,5);let s=0,w=0;for(const[e,z]of d){const g=1/(e+2e-5);s+=z*g;w+=g}return s/w};
  L.push(solid(look.w,P,tri,i=>1+K.head[i]*1.6+K.hand[i]*1.5,(I,w,mesh)=>{const p=blend(P,I,w),r=blend(rest,I,w),f={};for(const q in K)f[q]=blend(K[q],I,w,1);const n=egg(p,unit(blend(N,I,w)),sm(.6,.95,f.head)*sm(-.115,-.07,inHead(p)[1]));let z=look.body(r,f),c=z.c;if(f.head>.5){const g=sm(-.05,.06,cap(p));if(look.paint)c=look.paint(inHead(p),c);c=c.map((v,i)=>mix(v,look.hair[i]*.62,g));if(g>.5)z={cloth:1}}
    const e=dark(c,mix(mix(blend(AO,I,w,1),1,z.k?.85:z.cloth?.25:.4),1,sm(.6,.95,f.head)*.85));e[3]=0;return[mv(add(p,n,(z.lift||0)-(mesh?.001:0))),n,e,z.k||0,mix(.8,.55,Math.max(f.head,f.hand)),0]},2));
  for(const[name,q]of Object.entries(S.cloth)){const C=look.cloth[name],p=get(q.p),a=get(q.ao),t=[];for(let j=0;j<q.nv-1;j++)for(let i=0;i<q.nu;i++){const x=j*q.nu+i,y=j*q.nu+(i+1)%q.nu;t.push(x,x+q.nu,y,y,x+q.nu,y+q.nu)}const n=normals(p,t);{let d=0;for(let j=0;j<q.nv;j++){const m=[0,0,0];for(let i=0;i<q.nu;i++)for(let k=0;k<3;k++)m[k]+=p[(j*q.nu+i)*3+k]/q.nu;for(let i=0;i<q.nu;i++)for(let k=0;k<3;k++){const x=(j*q.nu+i)*3+k;d+=n[x]*(p[x]-m[k])}}if(d<0)for(let i=0;i<n.length;i++)n[i]=-n[i]} // 布の向きを外側にそろえる(集合写真は裏返しを直さないため)
    L.push(solid(C.w,p,t,()=>1,(I,w)=>{const u0=I.map(i=>i%q.nu),m=Math.max(...u0),u=(u0[0]+(m-u0[0]>q.nu/2?q.nu:0))*w[0]+(u0[1]+(m-u0[1]>q.nu/2?q.nu:0))*w[1]+(u0[2]+(m-u0[2]>q.nu/2?q.nu:0))*w[2],v=blend({[I[0]]:I[0]/q.nu|0,[I[1]]:I[1]/q.nu|0,[I[2]]:I[2]/q.nu|0},I,w,1)/(q.nv-1),pp=blend(p,I,w);return[mv(pp),unit(blend(n,I,w)),dark(C.col(u/q.nu%1,v,pp),Math.max(C.ao||0,blend(a,I,w,1))),C.kind??1,C.size||.8,C.sway?C.sway*v*v:0]},2))}
  for(const[name,q]of Object.entries(S.hair)){const p=get(q.p),C=look.strands[name],pt=(a,j)=>{const i=(a*q.m+j)*3,A=[p[i],p[i+1],p[i+2]];if(!HB)return A;
      // 巻き髪: 毛束ごとに位相をそろえて波打たせ、外へふくらませる
      const v=j/(q.m-1),d=inHead(A),side=unit([d[0],0,Math.min(d[2],.02)-.01]),g=sm(.05,.35,v),t=v*HB*15+((a%23)*2.4),w=.017*HB*g,o2=(.030+.022*Math.sin(a%23*1.7))*HB*g*(d[0]*side[0]>0?1:0),k=[side[0]*(o2+w*Math.cos(t)),w*.7*Math.sin(t),side[2]*(o2+w*Math.cos(t))];return add(add(add(A,h.r,k[0]),h.u,k[1]),h.f,k[2])},hue=a=>tint(look.hair,.62+.6*((a*G1*7)%1)+(a%9===0?.35:0));
    L.push({share:C.w,points:m=>Array.from({length:m},(_,x)=>{const a=(x*G2)%1*q.n|0,v=(x*G1)%1,t=v*(q.m-1),j=Math.min(q.m-2,t|0),A=pt(a,j),D=add(pt(a,j+1),A,-1),s=C.sp??.004,q3=[Math.sin(x*2.4),Math.sin(x*1.7+1),Math.sin(x*3.1+2)];return[mv(add(add(A,D,t-j),q3,s*(.3+v))),unit(D),hue(a),6,.42,(C.sway||0)*v*v]}),
      mesh:M=>{for(let a=0;a<q.n;a++)for(let j=0;j<q.m;j++){const A=pt(a,j),d=unit(add(pt(a,Math.min(q.m-1,j+1)),pt(a,Math.max(0,j-1)),-1)),out=add(A,h.c,-1),s=unit(cross(d,out)),v=j/(q.m-1),W=(C.rib||.007)*(1-.75*v*v)*Math.min(1,(j+.3)/2),c=tint(hue(a),.8),b=M.p.length/3;for(const g of[1,-1]){M.p.push(...mv(add(A,s,W*g)));M.n.push(...d);M.c.push(c[0],c[1],c[2],0);M.k.push(6);M.w.push((C.sway||0)*v*v)}if(j)M.i.push(b-2,b-1,b,b-1,b+1,b)}}})}
  // 頭のまわりに物を置く。[右, 上, 前] の座標で書いた面を、頭の向きに合わせる
  const onHead=G=>G.map(q=>({...q,f:(u,v)=>{const a=q.f(u,v);return mv(add(add(add(h.c,h.r,a[0]),h.u,a[1]),h.f,a[2]))}}));
  // 服の表面の場所。ベルトや金具をのせるのに使う
  const on=(name,u,v,lift=0)=>{const q=S.cloth[name],p=get(q.p),x=((u%1+1)%1)*q.nu,y=clamp(v)*(q.nv-1.001),i=x|0,j=y|0,g=(i,j)=>{const k=(j*q.nu+i%q.nu)*3;return[p[k],p[k+1],p[k+2]]},a=x-i,b=y-j,P0=add(add(g(i,j),add(g(i+1,j),g(i,j),-1),a),add(g(i,j+1),g(i,j),-1),b);
    if(!lift)return mv(P0);const n=unit(cross(add(g(i+2,j),g(i+q.nu-2,j),-1),add(g(i,j+1),g(i,j),-1)));return mv(add(P0,n,lift))};
  return{list:L,skinZ,onHead,on,J:Object.fromEntries(Object.entries(S.J).map(([a,b])=>[a,mv(b)])),mv,head:h,mouth:mv(add(add(h.c,h.f,.118),h.u,-.05))}}
