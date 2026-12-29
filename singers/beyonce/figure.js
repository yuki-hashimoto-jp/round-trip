// 計算ずみの体、布、髪(data.js)を点と面に変える。singer-rosalia-v4 の figure.js から、1人を1つずつ作れるようにした物。顔は作らない(L.face を付けると元の動き)
import {make,put,unit,cross,add,mix,clamp,sm,rnd,hex,tint,G1,G2,TAU,disc,shuffleDisc} from '../parts.js';
export function decode(H,B){
  const s=atob(B),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const get=([o,n,t])=>{if(t==='b'){const r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=u[o+i]/255;return r}if(t==='i')return new Uint16Array(u.buffer,o,n);const a=new Int16Array(u.buffer,o,n),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=a[i]/10000;return r};
  return{get,H};
}
function normals(p,t){const n=new Float32Array(p.length);for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,x1=p[b]-p[a],y1=p[b+1]-p[a+1],z1=p[b+2]-p[a+2],x2=p[c]-p[a],y2=p[c+1]-p[a+1],z2=p[c+2]-p[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;for(const k of[a,b,c]){n[k]+=x;n[k+1]+=y;n[k+2]+=z}}
  for(let i=0;i<n.length;i+=3){const l=Math.sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
const grid=(nu,nv,open)=>{const T=[],U=open?nu-1:nu;for(let j=0;j<nv-1;j++)for(let i=0;i<U;i++){const a=j*nu+i,b=j*nu+(i+1)%nu;T.push(a,b,a+nu,b,b+nu,a+nu)}return T};
// 面の広さに応じて、点の置き場所(三角形と、その中の位置)を決める
function scatter(p,t,n,w,seed){const m=t.length/3,A=new Float32Array(m+1);for(let i=0;i<m;i++){const a=t[i*3]*3,b=t[i*3+1]*3,c=t[i*3+2]*3,q=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]);A[i+1]=A[i]+Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2])*(w?w(t[i*3],t[i*3+1],t[i*3+2]):1)}
  const F=new Uint32Array(n),W=new Float32Array(n*2);let k=0;for(let i=0;i<n;i++){const x=(i+.5)/n*A[m];while(k<m-1&&A[k+1]<x)k++;F[i]=k;let u=((i+seed)*G1)%1,v=((i+seed)*G2)%1;if(u+v>1){u=1-u;v=1-v}W[i*2]=u;W[i*2+1]=v}return{F,W}}
const mixv=(a,b)=>[0,1,2].map(i=>(a[i]+b[i])/2);
const lerp3=(a,i,j,k,u,v,s)=>{const w=1-u-v;return s===1?a[i]*w+a[j]*u+a[k]*v:[a[i*3]*w+a[j*3]*u+a[k*3]*v,a[i*3+1]*w+a[j*3+1]*u+a[k*3+1]*v,a[i*3+2]*w+a[j*3+2]*u+a[k*3+2]*v]};
// 角ばりを消す: 各頂点の接する面に寄せる
function round(P,N,i,j,k,u,v,p){const w=1-u-v;let o=[0,0,0];[[i,w],[j,u],[k,v]].forEach(([a,b])=>{const n=[N[a*3],N[a*3+1],N[a*3+2]],d=(p[0]-P[a*3])*n[0]+(p[1]-P[a*3+1])*n[1]+(p[2]-P[a*3+2])*n[2];o=add(o,add(p,n,-d),b)});return add(p,add(o,p,-1),.65)}

// 測った線(x の並びと高さ)を読む
const line=(X,Y,x)=>{if(x<=X[0])return Y[0];for(let i=1;i<X.length;i++)if(x<=X[i])return mix(Y[i-1],Y[i],(x-X[i-1])/(X[i]-X[i-1]));return Y[Y.length-1]};
const to=(a,b,k)=>k>0?a.map((v,i)=>mix(v,b[i],k)):a;
/* 写真から測った線で顔をぬる。q は目の中心から見た [右, 上, 前]、T は測った線、K は化粧の色 */
function makeup(T,K){return(q,skin)=>{const x=Math.abs(q[0]),y=q[1];if(q[2]<-.6)return skin;let c=skin;
  c=to(c,K.blush,.30*Math.exp(-((x-.50)**2/.03+(y+.32)**2/.022)));
  // まぶた: くぼみの影、目のきわの線、目じりのはね
  const eu=line(T.ex,T.eu,x),el=line(T.ex,T.el,x),d=y-eu,inX=sm(.15,.23,x)*sm(.53,.45,x),cr=line(T.cx,T.cy,x);
  c=to(c,K.shadow,K.smoky*inX*sm(-.02,.01,d)*sm(.075,.0,y-cr));c=to(c,K.shadow,K.smoky*.6*sm(.2,.4,x)*sm(.48,.43,x)*sm(.05,.0,el-y)*(y<el?1:0));
  c=to(c,K.shadow,.6*sm(.18,.23,x)*sm(.48,.44,x)*sm(.017,.006,Math.abs(y-el+.004)));
  const lw=.008+.013*sm(.18,.38,x),wy=.002+(x-.445)*.36,ww=.012*sm(.56,.44,x);
  c=to(c,K.liner,K.line*Math.max(sm(.145,.18,x)*(x<.452?1:0)*sm(lw+.006,lw-.004,d)*sm(-.02,-.006,d),x>=.43?sm(ww+.006,ww-.004,Math.abs(y-wy))*(x<.56?1:0):0));
  c=to(c,K.shadow,.60*sm(.19,.25,x)*sm(.50,.45,x)*Math.exp(-((y-cr)**2)/.00009)); // 二重の線
  c=to(c,K.shadow,.8*Math.max(sm(.005,.015,y-el)*sm(.0,-.012,y-eu)*(x>.17&&x<.46?1:0),Math.exp(-((x-.452)**2/.0009+(y+.02)**2/.0005)))); // 目尻と、目の内側にのぞく肌
  c=to(c,K.liner,.85*Math.exp(-((x-.118)**2/.0016+(y+.452)**2/.00022))); // 鼻の穴
  // 唇: 上は暗く、下の中ほどは少し明るい
  if(x<.275&&q[2]>-.3){const lu=line(T.lx,T.lu,x),ll=line(T.lx,T.ll,x),lm=line(T.lx,T.lm,x),a=sm(-.007,.007,Math.min(lu-y,y-ll));if(a>0){const up=y>lm,t=up?(y-lm)/(lu-lm+1e-4):(lm-y)/(lm-ll+1e-4);let l=tint(K.lip,up?.80+.12*t:.98+.34*Math.exp(-((t-.42)**2)/.05-(x/.11)**2)-.18*sm(.7,1,t));l=to(l,tint(K.lip,.42),.85*sm(.011,.001,Math.abs(y-lm))*sm(.262,.235,x)*.8);c=to(c,l,a*.95)}
    c=to(c,tint(K.lip,.35),.55*Math.exp(-((x-.251)**2/.0002+(y+.669)**2/.00010)))}
  // 眉の下地
  if(x>.10&&x<.60){const u=line(T.bx,T.bu,x),l=line(T.bx,T.bl,x),h=(u-l)/2;c=to(c,K.brow,.72*sm(-.012,.020,h-Math.abs(y-(u+l)/2))*mix(.35,1,sm(.10,.24,x))*sm(.095,.125,x)*sm(.605,.55,x))}
  return c}}
const hairAt=(T,q)=>{const x=Math.abs(q[0]),y=q[1],z=q[2],bk=clamp((T.back-z)/.08);let h=Math.max((y-line(T.hx,T.hy,x))*(1-bk)+bk*(y+.62),-1);if(z>=T.back)h=Math.min(h,(y+.1)*.8);const e=(Math.hypot((z-T.ear[0])/T.ear[2],(y-T.ear[1])/T.ear[3])-1)*.3;return x>.6&&e<.3?Math.min(h,e):h};

export function person(n,D,k,L,singer,words=[]){
  let result;const give=r=>result=r;
  const{get,H}=D,tri=get(H.tri),nb=Math.round(n*.36),M={};for(const k of['rest','lipu','lipl','cheek','lash','lid','arm','hand','head'])M[k]=get(H[k]);
  const B0=scatter(M.rest,tri,nb,(a,b,c)=>{const h=(M.head[a]+M.head[b]+M.head[c])/3,q=(M.hand[a]+M.hand[b]+M.hand[c])/3,z=M.rest[a*3+2];return 1+h*(L.face?z>.0?11:3:2.2)+q*2.6+(M.arm[a]>.5||M.rest[a*3+1]>1.33?1:0)},1);
  { const s=H.scenes[k],hairC=L.hairc||singer.hair,o=make(n),P=get(s.pos),AO=get(s.ao),hid=get(s.hid),N=normals(P,tri),head=s.head,R=rnd(k+5),g={H:s,head,N3:0,words,R};
    // 体の1点の色。場所は「まっすぐ立った姿勢」で見る
    const mask=(i,j,q,u,v)=>{const f={};for(const m of['lipu','lipl','cheek','lash','lid','arm','hand','head'])f[m]=lerp3(M[m],i,j,q,u,v,1);return f};
    const ms={p:[],n:[],c:[],k:[],w:[],i:[]},push=(p,nn,c,kind,sw)=>{ms.p.push(...p);ms.n.push(...nn);ms.c.push(c[0],c[1],c[2],c[3]??0);ms.k.push(kind);ms.w.push(sw)};
    const dark=(c,a)=>tint(c,.28+.72*Math.pow(a,1.25));
    // 写真から測った時期(s.paint)は、目の中心から見た座標で生えぎわと化粧を決める
    const F=s.paint,em=F&&mixv(s.eye[0],s.eye[1]),fp=p=>{const d=add(p,em,-1);return[head.r,head.u,head.f].map(e=>(e[0]*d[0]+e[1]*d[1]+e[2]*d[2])/F.u)},mk=F&&makeup(F,L.makeup);
    let capAt;const cap=p=>{const d=add(p,head.c,-1),x=d[0]*head.r[0]+d[1]*head.r[1]+d[2]*head.r[2],y=d[0]*head.u[0]+d[1]*head.u[1]+d[2]*head.u[2],z=d[0]*head.f[0]+d[1]*head.f[1]+d[2]*head.f[2],a=Math.abs(Math.atan2(x,z)),e=Math.atan2(y,Math.hypot(x,z)),T=[[0,.60],[.3,.585],[.6,.52],[.9,.36],[1.1,.10],[1.27,-.16],[1.42,.06],[1.62,.10],[2,-.35],[3.2,-.62]];let l=9;for(let i=1;i<T.length;i++)if(a<=T[i][0]){l=mix(T[i-1][1],T[i][1],(a-T[i-1][0])/(T[i][0]-T[i-1][0]));break}capAt=[x,y,z,a];if(F){const q=fp(p);return hairAt(F,q)*.6+.012*Math.sin(q[0]*31+1)*Math.sin(q[0]*77)}return e-l+(L.slick?.016:.03)*Math.sin(a*41+1)*Math.sin(a*97)};
    // 体に直接ぬる服は、体の凹凸をそのまま拾わないよう、胴の光を筒のようにならす
    let tx=0,tz=0,tn=0;for(let i=0;i<M.rest.length;i+=3)if(M.rest[i+1]>1.1&&M.rest[i+1]<1.4&&Math.abs(M.rest[i])<.12){tx+=P[i];tz+=P[i+2];tn++}tx/=tn;tz/=tn;
    const tube=(p,nn,r,f)=>{const w=.9*sm(1.02,1.12,r[1])*sm(1.44,1.38,r[1])*(1-sm(.1,.5,f.arm));if(w<=0)return nn;const q=unit([p[0]-tx,.12,p[2]-tz]);return unit(add([nn[0]*(1-w),nn[1]*(1-w),nn[2]*(1-w)],q,w))};
    const bodyAt=(p,nn,r,f,ao)=>{let hw=0;if(!L.face&&f.head>.02){const w=sm(.3,.9,f.head)*sm(-.13,-.09,add(p,head.c,-1).reduce((a,v,i)=>a+v*head.u[i],0));nn=unit(add(nn,unit(add(p,head.c,-1)),w*3));ao=mix(ao,1,w*.9)}const c=f.head>.5?cap(p):-1;let z=L.body(r,f,p,s);if(F&&f.head>.5&&!z.cloth)z={c:mk(fp(p),z.c)};if(c>-.05&&f.head>.5&&!L.hood){const[hx,,hz]=capAt,t=tint(hairC,(F?.12:.7)+(F?.35:1)*.55*Math.abs(Math.sin((L.slick?hx:hz)*420+Math.sin((L.slick?hz:hx)*60)*1.5))),w=sm(-.05,.06,c)*(1-(L.slick?0:.6)*sm(.0042,.0012,Math.abs(hx))*sm(.05,.1,hz+.04))*(F?1-.75*sm(.013,.004,Math.abs(fp(p)[0]))*sm(-.9,-.6,fp(p)[2]):1);hw=w;z={c:t.map((v,i)=>mix(z.c[i],v,w))}};let q=p;if(z.lift)q=add(p,nn,z.lift);if(F&&f.head>.5){const e=fp(p);if(e[2]>-.4&&Math.abs(e[1])<.16)ao=Math.max(ao,.86)}const e=dark(z.c,z.cloth?mix(ao,1,.45+.45*sm(1.1,1.16,r[1])*sm(1.42,1.36,r[1])*(1-f.arm)):mix(ao,1,.15));e[3]=z.cloth?0:F?255*(1-hw):255;return[q,e,z.cloth&&!z.raw?tube(p,nn,r,f):nn,z.kind||0]};
    const vN=M.rest.length/3;
    for(let i=0;i<vN;i++){const f={};for(const m of['lipu','lipl','cheek','lash','lid','arm','hand','head'])f[m]=M[m][i];const p=[P[i*3],P[i*3+1],P[i*3+2]],nn=[N[i*3],N[i*3+1],N[i*3+2]],[q,c,n2,kd]=bodyAt(p,nn,[M.rest[i*3],M.rest[i*3+1],M.rest[i*3+2]],f,AO[i]);push(add(q,nn,-.0012*(1-f.head)),n2,c,hid[i]>.5?8:kd,0)}
    for(let i=0;i<tri.length;i+=3)if(!(hid[tri[i]]>.5||hid[tri[i+1]]>.5||hid[tri[i+2]]>.5))ms.i.push(tri[i],tri[i+1],tri[i+2]);
    const zb=new Map(),fr=[];for(let x=0;x<nb;x++){const t=B0.F[x]*3,i=tri[t],j=tri[t+1],q=tri[t+2],u=B0.W[x*2],v=B0.W[x*2+1];let p=lerp3(P,i,j,q,u,v,3);const nn=unit(lerp3(N,i,j,q,u,v,3)),f=mask(i,j,q,u,v),h=hid[i]>.5||hid[j]>.5||hid[q]>.5;p=round(P,N,i,j,q,u,v,p);const[z,c0,n2,kd]=bodyAt(p,nn,lerp3(M.rest,i,j,q,u,v,3),f,lerp3(AO,i,j,q,u,v,1));const c=h&&L.cloth.bodice?L.cloth.bodice.col(.6,.5,z):c0; // 服の下の点は、着替えの途中でも服の色にしておく
      if(L.face&&f.head>.5){const d=add(z,head.c,-1),e=[head.r,head.u,head.f].map(v=>v[0]*d[0]+v[1]*d[1]+v[2]*d[2]);if(e[2]>.03&&Math.abs(e[0])<.05){const g=Math.round(e[0]*600)*1000+Math.round(e[1]*600);fr.push([x,g,e[2]]);if(!(zb.get(g)>e[2]))zb.set(g,e[2])}}put(o,x,z,n2,c,h||(L.face&&f.head>.5&&lerp3(AO,i,j,q,u,v,1)<.62&&f.lash<.2&&Math.max(f.lipu,f.lipl)<.3)?8:kd,F&&f.head>.5&&M.rest[i*3+2]>.03?.26:mix(mix(.86,.40,f.head*(M.rest[i*3+2]>0?1:.4)),.62,f.hand))}
    for(const[x,g,z]of fr)if(zb.get(g)-z>.0018)o.q[x*4+3]=8; // 口や鼻の中の点は、表にすけて黒い点に見えるので隠す
    // 布、髪、小物
    const jobs=[],face=[];
    // 顔だけ、下地の面を細かく割り、小さい粒を足す
    if(F){const T=[],near=i=>{const q=fp([P[i*3],P[i*3+1],P[i*3+2]]);return M.head[i]>.5&&Math.abs(q[0])<.85&&q[1]<1&&q[1]>-1.25&&q[2]>-.9};for(let i=0;i<tri.length;i+=3)if(near(tri[i])&&near(tri[i+1])&&near(tri[i+2]))T.push(tri[i],tri[i+1],tri[i+2]);
      const face=new Set();for(let i=0;i<T.length;i+=3)face.add(T[i]*1e10+T[i+1]*1e5+T[i+2]);
      const old=ms.i;ms.i=[];for(let i=0;i<old.length;i+=3)if(!face.has(old[i]*1e10+old[i+1]*1e5+old[i+2]))ms.i.push(old[i],old[i+1],old[i+2]);
      const val=(i,j,l,u,v)=>{const f={};for(const m of['lipu','lipl','cheek','lash','lid','arm','hand','head'])f[m]=lerp3(M[m],i,j,l,u,v,1);const nn=unit(lerp3(N,i,j,l,u,v,3)),p=round(P,N,i,j,l,u,v,lerp3(P,i,j,l,u,v,3)),ao=lerp3(AO,i,j,l,u,v,1);return[p,nn,bodyAt(p,nn,lerp3(M.rest,i,j,l,u,v,3),f,ao)[1],ao]};
      const K=4;for(let t=0;t<T.length;t+=3){const b=ms.p.length/3,id=[];let n=0;for(let a=0;a<=K;a++){id.push([]);for(let e=0;e<=K-a;e++){const[p,nn,c]=val(T[t],T[t+1],T[t+2],a/K,e/K);const g=tint(c,1.03);g[3]=c[3];push(add(p,nn,-.0004),nn,g,0,0);id[a].push(b+n++)}}
        for(let a=0;a<K;a++)for(let e=0;e<K-a;e++){ms.i.push(id[a][e],id[a+1][e],id[a][e+1]);if(e<K-a-1)ms.i.push(id[a+1][e],id[a+1][e+1],id[a][e+1])}}
      const fine=i=>{const q=fp([P[i*3],P[i*3+1],P[i*3+2]]),x=Math.abs(q[0]),y=q[1];return 1+2.2*Math.exp(-((x-.3)**2/.05+(y-.03)**2/.02))+2*Math.exp(-(x*x/.08+(y+.62)**2/.03))+Math.exp(-(x*x/.05+(y+.3)**2/.03))};
      jobs.push([L.fine||6,m=>{const S=scatter(P,T,m,(a,b,c)=>(fine(a)+fine(b)+fine(c))/3,5),z=[];for(let x=0;x<m;x++){const t=S.F[x]*3,[p,nn,c,ao]=val(T[t],T[t+1],T[t+2],S.W[x*2],S.W[x*2+1]);const q=clamp((fine(T[t])-1.5)/1.6),g=tint(c,1+(R()-.5)*mix(.09,.05,q));g[3]=c[3];z.push([add(p,nn,.0004),nn,g,ao<.5?8:9,mix(.235,.165,q),0])}return z}])}
    for(const[name,q]of Object.entries(s.cloth)){const C=L.cloth[name],p=get(q.p),a=get(q.ao),t=grid(q.nu,q.nv,q.open),nn=normals(p,t),w=C.w||1,base=ms.p.length/3;
      for(let i=0;i<p.length/3;i++){const v=(i/q.nu|0)/(q.nv-1),u=(i%q.nu)/q.nu,c=C.col(u,v,[p[i*3],p[i*3+1],p[i*3+2]]);push([p[i*3],p[i*3+1],p[i*3+2]],[nn[i*3],nn[i*3+1],nn[i*3+2]],dark(c,a[i]),1,C.sway?C.sway(u,v):0)}
      for(const i of t)ms.i.push(base+i);
      jobs.push([w,m=>{const S=scatter(p,t,m,null,3),z=[];for(let x=0;x<m;x++){const f=S.F[x]*3,i=t[f],j=t[f+1],l=t[f+2],u=S.W[x*2],v=S.W[x*2+1],pp=round(p,nn,i,j,l,u,v,lerp3(p,i,j,l,u,v,3)),V=((i/q.nu|0)*(1-u-v)+(j/q.nu|0)*u+(l/q.nu|0)*v)/(q.nv-1),U=(i%q.nu)/q.nu;z.push([pp,unit(lerp3(nn,i,j,l,u,v,3)),dark(C.col(U,V,pp),lerp3(a,i,j,l,u,v,1)),1,C.size||1.05,C.sway?C.sway(U,V):0])}return z}])}
    for(const[name,q]of Object.entries(s.hair)){if(name==='brow'&&!L.face)continue;const p=get(q.p),C=(L.hair||{})[name]||{},brow=name==='brow',cling=name==='slick'||name==='bun',drop=new Uint8Array(q.n);
      // 髪の位置を整える: 顔の前に来た髪は左右によけ、まとめ髪は頭にぴったり寄せ、眉は少し下げる
      const loc=i=>{const d=[p[i]-head.c[0],p[i+1]-head.c[1],p[i+2]-head.c[2]];return[head.r,head.u,head.f].map(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2])},set=(i,x,y,z)=>{for(let k=0;k<3;k++)p[i+k]=head.c[k]+head.r[k]*x+head.u[k]*y+head.f[k]*z};
      for(let a=0;a<q.n;a++){let side=0;for(let j=0;j<q.m;j++){const i=(a*q.m+j)*3;let[x,y,z]=loc(i);if(brow){if(F)continue;y-=.0012+.0042*(1-clamp(Math.abs(x)/.05));set(i,x,y,z);continue}
          if(cling){if(Math.hypot(x,y,z)>.19)drop[a]=1;if(name==='slick'&&!F)set(i,x*.955,y*.965,z*.965);continue}
          if(name==='hair'){side=side||Math.sign(x)||1;if(z>-.02&&y<.075){const t=sm(.075,.03,y),low=sm(-.10,-.2,y),mn=mix(.079+.004*Math.sin(a*2.3),.09+.1*((a*G1)%1)**1.6+.016*Math.sin(y*17+side)+.008*Math.sin(y*31+a),low);if(x*side<mn)x=side*mix(x*side,mn+(mn-x*side)*.12*((a*G2)%1),t);if(y>-.12&&z>.05)z=mix(z,.045,t);set(i,x,y,z)}}}
        if(name==='hair')for(let r=0;r<3;r++)for(let j=2;j<q.m-1;j++)for(let k=0;k<3;k++){const i=(a*q.m+j)*3+k;p[i]=p[i]*.5+(p[i-3]+p[i+3])*.25}}
      const w0=0,w=C.w??{brow:.12,tend:.1,bun:.5}[name]??1.25;
      const f=m=>{const z=[];for(let x=0;x<m;x++){let a=(x*G2%1*q.n|0),skip=drop[a],sp=C.spread??(brow?0:name==='slick'?.0022:.0042),v=(x*G1)%1,t=v*(q.m-1),i=Math.min(q.m-2,t|0),e=t-i,A=(a*q.m+i)*3,Bb=A+3,h=(x*7919%13),ox=[Math.sin(h*2.4+a),Math.sin(h*1.7+a*2),Math.sin(h*3.1+a*3)],d=[p[Bb]-p[A],p[Bb+1]-p[A+1],p[Bb+2]-p[A+2]],pp=add([p[A]+d[0]*e,p[A+1]+d[1]*e,p[A+2]+d[2]*e],ox,sp*(.4+v)*(name==='tail'||name==='hair'?1:.7));
          const hd=unit(add(pp,head.c,-1));if(brow)pp=add(pp,hd,.0012);const c0=brow?1:cap(pp);if(skip||name!=='tend'&&c0<-.05&&capAt[3]<.95&&capAt[1]>-.12&&capAt[2]>0){z.push([pp,hd,hairC,8,.5,0]);continue}z.push([pp,brow?hd:unit(d),brow?singer.brow:tint(hairC,F?.7+.35*(((a*13+h)*G1)%1):.7+.7*(((a*13+h)*G1)%1)),brow?9:6,brow?(F?.11:.24):C.size||.5,brow||name==='slick'||name==='bun'?0:C.sway===undefined?v*v:C.sway*v])}return z};
      jobs.push([w,f]);
      // 髪の下地: 1本の線を細い帯にして、すき間から向こうが見えないようにする
      if(!brow)for(let a=0;a<q.n;a++){const hw=C.ribbon??{tend:F?.00042:.0022,slick:F?.0036:.0075,bun:.006,tail:.007}[name]??.012,cc=tint(hairC,.5+.45*((a*G1)%1));let prev=-1,st0=0;
        for(let i=0;i<q.m;i++){const A=(a*q.m+i)*3,B1=(a*q.m+Math.min(q.m-1,i+1))*3,B2=(a*q.m+Math.max(0,i-1))*3,P0=[p[A],p[A+1],p[A+2]],d=unit([p[B1]-p[B2],p[B1+1]-p[B2+1],p[B1+2]-p[B2+2]]),out=[P0[0]-head.c[0],Math.max(0,P0[1]-head.c[1]),P0[2]-head.c[2]+.03],sd=unit(cross(d,out)),v=i/(q.m-1),W2=(F&&name==='slick'?hw*(1+v):F&&name==='tend'?hw*(.6+.5*v)*(v>.9?.6:1):hw*(1-.7*v*v))*Math.min(1,(i-st0+.25)/3),c0=cap(P0),bad=drop[a]||name!=='tend'&&c0<-.03&&capAt[3]<.8&&capAt[1]>-.11&&capAt[2]>0,b=ms.p.length/3,sw=name==='slick'||name==='bun'?0:C.sway===undefined?v*v:C.sway*v,I=add(P0,unit(out),F&&name==='tend'?0:-.002);
          push(add(I,sd,W2),d,cc,6,sw);push(add(I,sd,-W2),d,cc,6,sw);if(i&&!bad&&prev>=0)ms.i.push(prev,prev+1,b,prev+1,b+1,b);if(bad)st0=i+1;prev=bad?-1:b}}}
    // まつ毛と目
    if(L.face&&!F){const lp=get(s.lash),lt=get(H.lasht);jobs.push([.05,m=>{const S=scatter(lp,lt,m,null,2),z=[];for(let x=0;x<m;x++){const f=S.F[x]*3,q=lerp3(lp,lt[f],lt[f+1],lt[f+2],S.W[x*2],S.W[x*2+1],3),e=s.eye[0],e2=s.eye[1],E=Math.hypot(q[0]-e[0],q[2]-e[2])<Math.hypot(q[0]-e2[0],q[2]-e2[2])?e:e2,low=add(q,E,-1).reduce((a,v,k)=>a+v*head.u[k],0)<.0;z.push([q,head.f,[14,9,8],low&&!L.closed&&x%3?8:9,low?.13:.2,0])}return z}])}
    if(L.face&&!L.closed)for(const e of s.eye){const c=e.slice(0,3),r=e[3]*.985,G=unit(add(add(head.f,head.u,L.gaze?.[1]??-.03),head.r,L.gaze?.[0]??0)),X=unit(cross(head.u,G)),Y=cross(G,X);
      const at=(a,t)=>{const d=add(add([G[0]*Math.cos(a),G[1]*Math.cos(a),G[2]*Math.cos(a)],X,Math.sin(a)*Math.cos(t)),Y,Math.sin(a)*Math.sin(t));return[add(c,d,r),d]};
      const colr=(a,t)=>{const hl=Math.hypot(a*Math.cos(t)+.12,a*Math.sin(t)-.17);return hl<.075?[255,255,255]:a<.17?[8,6,6]:a<(F?.49:.44)?tint(singer.iris,F?(a>.45?.58:.62+.4*Math.abs(Math.sin(t*23))+(Math.sin(t)<0?.3:0)):a>.39?.35:.75+.6*Math.abs(Math.sin(t*23))+(Math.sin(t)<0?.5:0)):tint(F?[222,200,188]:[226,214,206],F?.85-.32*sm(.65,1.15,a)-.30*sm(.0,.5,Math.sin(t)*a):Math.sin(t)>.2&&a>.3?.72:.95)};
      const inn=p=>{if(!F)return 1;const q=fp(p),x=Math.abs(q[0]);return x>.15&&x<.475&&q[1]<line(F.ex,F.eu,x)+.016&&q[1]>line(F.ex,F.el,x)-.02};
      jobs.push([F?.24:.06,m=>Array.from({length:m},(_,x)=>{const a=Math.acos(1-(1-Math.cos(F?1.5:1.15))*((x*G1)%1)),t=(x*G2%1)*TAU,[p,d]=at(a,t);return[p,d,colr(a,t),inn(p)?9:8,F?.12:.34,0]})]);
      const base=ms.p.length/3,ok=[],U=F?56:28,Y1=F?28:14;for(let i=0;i<=Y1;i++)for(let j=0;j<U;j++){const a=i/Y1*(F?1.5:1.15),[p,d]=at(a,j/U*TAU);ok.push(inn(p));push(add(p,d,-.0006),d,colr(a,j/U*TAU),9,0)}const gr=grid(U,Y1+1,0);for(let i=0;i<gr.length;i+=3)if(ok[gr[i]]&&ok[gr[i+1]]&&ok[gr[i+2]])ms.i.push(base+gr[i],base+gr[i+1],base+gr[i+2])}
    for(const q of L.props?L.props(s,g):[]){const[w,f,col,kind,size=1,sway=0]=q;jobs.push([w,m=>{const z=[];for(let j=1;j<=m;j++){const u=(j*G1)%1,v=(j*G2)%1,p=f(u,v,R),e=.002;let nn=p.n;if(!nn){const s1=v>.5?-1:1,a=add(f(u+e,v,R),p,-1),b=add(f(u,v+e*s1,R),p,-1);nn=unit(cross(a,b.map(x=>x*s1)))}z.push([p,nn,typeof col==='function'?col(u,v,p):col,kind,size,typeof sway==='function'?sway(u,v):sway])}return z}])}
    const tot=jobs.reduce((a,j)=>a+j[0],0),left=n-nb;let A=[],done=0,acc=0;for(const[w,f]of jobs){acc+=w;const e=Math.round(left*acc/tot);for(const z of f(e-done))A.push(z);done=e}
    A=A.map(z=>[z[0][1]+R()*.25,z]).sort((a,b)=>a[0]-b[0]);A.forEach(([,z],i)=>put(o,nb+i,...z));
    give({pts:o,mesh:{halo:add(s.head.c,L.halo||[0,0,0]),p:new Float32Array(ms.p),n:new Int8Array(ms.n.map(v=>v*127)),c:new Uint8Array(ms.c),k:new Uint8Array(ms.k),w:new Uint8Array(ms.w.map(v=>clamp(v)*255)),i:new Uint32Array(ms.i)}});
  }
  return result;
}
