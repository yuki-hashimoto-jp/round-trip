// 計算ずみの体、布、髪(data.js)を点と面に変える。singer-rosalia-v6 の figure.js から、顔(目、眉、唇、化粧)を外した版
import {make,put,unit,cross,add,mix,clamp,sm,rnd,hex,tint,G1,G2,TAU,disc,shuffleDisc} from '../parts.js';
export function decode(H,B){
  const u=typeof B==='string'?Uint8Array.from(atob(B),c=>c.charCodeAt(0)):B;
  const get=([o,n,t])=>{if(t==='b'){const r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=u[o+i]/255;return r}if(t==='i')return new Uint16Array(u.buffer,o,n);const a=new Int16Array(u.buffer,o,n),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=a[i]/10000;return r};
  return{get,H};
}
function normals(p,t){const n=new Float32Array(p.length);for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,x1=p[b]-p[a],y1=p[b+1]-p[a+1],z1=p[b+2]-p[a+2],x2=p[c]-p[a],y2=p[c+1]-p[a+1],z2=p[c+2]-p[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;for(const k of[a,b,c]){n[k]+=x;n[k+1]+=y;n[k+2]+=z}}
  for(let i=0;i<n.length;i+=3){const l=Math.sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
const grid=(nu,nv,open)=>{const T=[],U=open?nu-1:nu;for(let j=0;j<nv-1;j++)for(let i=0;i<U;i++){const a=j*nu+i,b=j*nu+(i+1)%nu;T.push(a,b,a+nu,b,b+nu,a+nu)}return T};
// 面の広さに応じて、点の置き場所(三角形と、その中の位置)を決める
function scatter(p,t,n,w,seed){const m=t.length/3,A=new Float32Array(m+1);for(let i=0;i<m;i++){const a=t[i*3]*3,b=t[i*3+1]*3,c=t[i*3+2]*3,q=cross([p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]]);A[i+1]=A[i]+Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2])*(w?w(t[i*3],t[i*3+1],t[i*3+2]):1)}
  const F=new Uint32Array(n),W=new Float32Array(n*2);let k=0;for(let i=0;i<n;i++){const x=(i+.5)/n*A[m];while(k<m-1&&A[k+1]<x)k++;F[i]=k;let u=((i+seed)*G1)%1,v=((i+seed)*G2)%1;if(u+v>1){u=1-u;v=1-v}W[i*2]=u;W[i*2+1]=v}return{F,W}}
const mix3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const lerp3=(a,i,j,k,u,v,s)=>{const w=1-u-v;return s===1?a[i]*w+a[j]*u+a[k]*v:[a[i*3]*w+a[j*3]*u+a[k*3]*v,a[i*3+1]*w+a[j*3+1]*u+a[k*3+1]*v,a[i*3+2]*w+a[j*3+2]*u+a[k*3+2]*v]};
// 角ばりを消す: 各頂点の接する面に寄せる
function round(P,N,i,j,k,u,v,p){const w=1-u-v;let o=[0,0,0];[[i,w],[j,u],[k,v]].forEach(([a,b])=>{const n=[N[a*3],N[a*3+1],N[a*3+2]],d=(p[0]-P[a*3])*n[0]+(p[1]-P[a*3+1])*n[1]+(p[2]-P[a*3+2])*n[2];o=add(o,add(p,n,-d),b)});return add(p,add(o,p,-1),.65)}


const blank=()=>{const ms={p:[],n:[],c:[],k:[],w:[],i:[]};ms.push=(p,nn,c,kind,sw)=>{ms.p.push(...p);ms.n.push(...nn);ms.c.push(c[0],c[1],c[2],c[3]??0);ms.k.push(kind);ms.w.push(sw)};return ms};
const pack=(ms,halo)=>({halo,p:new Float32Array(ms.p),n:new Int8Array(ms.n.map(v=>v*127)),c:new Uint8Array(ms.c.map(v=>clamp(v,0,255))),k:new Uint8Array(ms.k),w:new Uint8Array(ms.w.map(v=>clamp(v)*255)),i:new Uint32Array(ms.i)});
// 小物。f.mesh=[横,縦] があれば、粒の下に面もしく(動かない物だけ)
const things=(L,R,ms)=>L.map(([w,f,col,kind,size=1,sway=0])=>{const C=(u,v,p)=>typeof col==='function'?col(u,v,p):col;
  for(const g of f.parts||(f.mesh?[f]:[])){const f=g,[nu,nv]=g.mesh,b=ms.p.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=Math.min(i/nu,.99999),v=Math.min(j/nv,.99999),p=f(u,v,R),n=p.n||[0,0,1];ms.push(add(p,n,-.003),n,tint(C(u,v,p),.8),20,0)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i;ms.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
  return[w,m=>{const z=[];for(let j=1;j<=m;j++){const u=(j*G1)%1,v=(j*G2)%1,p=f(u,v,R);z.push([p,p.n||[0,0,1],C(u,v,p),kind,size,sway])}return z}]});
const emit=(o,nb,n,jobs,R)=>{const tot=jobs.reduce((a,j)=>a+j[0],0),left=n-nb;let A=[],done=0,acc=0;for(const[w,f]of jobs){acc+=w;const e=Math.round(left*acc/tot);for(const z of f(e-done))A.push(z);done=e}
  A=A.map(z=>[z[0][1]+R()*.25,z]).sort((a,b)=>a[0]-b[0]);A.forEach(([,z],i)=>put(o,nb+i,...z))};

// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,load,singer,words,give){
  const nb=Math.round(n*.36),wait=load();give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),nb)});
  wait.then(D=>{
  const{get,H}=D,tri=get(H.tri),M={};for(const k of['rest','arm','hand','head'])M[k]=get(H[k]);
  const B0=scatter(M.rest,tri,nb,(a,b,c)=>1+(M.head[a]+M.head[b]+M.head[c])/3*(M.rest[a*3+2]>0?3.2:1.2)+(M.hand[a]+M.hand[b]+M.hand[c])/3*2.2,1);
  singer.looks.forEach((L,k)=>{
    // 人のいない場面(fig なし)は、物だけで作る
    if(L.fig==null){const o=make(n),R=rnd(k+5),ms=blank();emit(o,0,n,things(L.props({},{R}),R,ms),R);give({pts:o,mesh:pack(ms,[0,0,0])});return}
    const s=H.scenes[L.fig],o=make(n),P=get(s.pos),AO=get(s.ao),N=normals(P,tri),head=s.head,R=rnd(k+5),hc=L.hairC,g={H:s,head,words,R};
    const ms=blank(),push=ms.push;
    const dark=(c,a)=>tint(c,.28+.72*Math.pow(a,1.25)),loc=p=>{const d=add(p,head.c,-1);return[head.r,head.u,head.f].map(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2])};
    // 生えぎわ。正なら髪の中
    const T=[[0,.60],[.3,.585],[.6,.52],[.9,.36],[1.1,.10],[1.27,-.16],[1.42,.06],[1.62,.10],[2,-.35],[3.2,-.62]];let at;
    const cap=p=>{const[x,y,z]=loc(p),a=Math.abs(Math.atan2(x,z)),e=Math.atan2(y,Math.hypot(x,z));let l=9;for(let i=1;i<T.length;i++)if(a<=T[i][0]){l=mix(T[i-1][1],T[i][1],(a-T[i-1][0])/(T[i][0]-T[i-1][0]));break}at=[x,y,z,a];return e-l+.03*Math.sin(a*41+1)*Math.sin(a*97)};
    // 顔がまだないあいだ、目と口の跡が光で見えないよう、面の向きを卵形にそろえる
    const face=(p,h)=>{if(h<.5)return 0;const[x,y,z]=loc(p);return z<.02?0:sm(1.15,.85,Math.hypot(x/.068,(y+.035)/.085))},egg=(p,n,w)=>{if(!w)return n;const[x,y,z]=loc(p),e=[x/.0062,(y+.01)/.013,z/.0100],l=Math.hypot(...e);return unit([0,1,2].map(k=>mix(n[k],(head.r[k]*e[0]+head.u[k]*e[1]+head.f[k]*e[2])/l,w)))};
    const bodyAt=(p,nn,r,f,ao)=>{let z=L.body(r,f,p,nn),hw=0;if(f.head>.5){const c=cap(p);if(c>-.05){hw=sm(-.05,.06,c);const t=tint(hc,.7+.5*Math.abs(Math.sin(at[0]*420)));z={c:z.c.map((v,i)=>mix(v,t[i],hw))}}}
      const e=dark(z.c,mix(ao,1,Math.max(z.cloth?.45:.15,face(p,f.head))));e[3]=z.cloth?0:255*(1-hw);return[z.lift?add(p,nn,z.lift):p,e]};
    const vN=M.rest.length/3,Q=new Float32Array(P.length),cols=[],A3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]];
    for(let i=0;i<vN;i++){const[q,c]=bodyAt(A3(P,i),A3(N,i),A3(M.rest,i),{arm:M.arm[i],hand:M.hand[i],head:M.head[i]},AO[i]);Q.set(q,i*3);cols.push(c)}
    const N2=normals(Q,tri);for(let i=0;i<vN;i++){const w=face(A3(Q,i),M.head[i]);if(w)N2.set(egg(A3(Q,i),A3(N2,i),w),i*3)}for(let i=0;i<vN;i++)push(add(A3(Q,i),A3(N2,i),-.0012),A3(N2,i),cols[i],0,0);
    for(const i of tri)ms.i.push(i);
    for(let x=0;x<nb;x++){const t=B0.F[x]*3,i=tri[t],j=tri[t+1],q=tri[t+2],u=B0.W[x*2],v=B0.W[x*2+1],m=a=>lerp3(a,i,j,q,u,v,1),f={arm:m(M.arm),hand:m(M.hand),head:m(M.head)},nn=unit(lerp3(N2,i,j,q,u,v,3)),p=round(Q,N2,i,j,q,u,v,lerp3(Q,i,j,q,u,v,3)),c=bodyAt(p,unit(lerp3(N,i,j,q,u,v,3)),lerp3(M.rest,i,j,q,u,v,3),f,m(AO))[1];
      put(o,x,p,nn,c,0,mix(mix(.86,.52,f.head),.62,f.hand))}
    const jobs=[];
    for(const[name,q]of Object.entries(s.cloth)){const C=L.cloth[name],p=get(q.p),a=get(q.ao),t=grid(q.nu,q.nv,q.open),nn=normals(p,t),base=ms.p.length/3;
      for(let i=0;i<p.length/3;i++){const v=(i/q.nu|0)/(q.nv-1),u=(i%q.nu)/q.nu;push(A3(p,i),A3(nn,i),dark(C.col(u,v),a[i]),1,C.sway?C.sway(u,v):0)}
      for(const i of t)ms.i.push(base+i);
      jobs.push([C.w||1,m=>{const S=scatter(p,t,m,null,3),z=[];for(let x=0;x<m;x++){const f=S.F[x]*3,i=t[f],j=t[f+1],l=t[f+2],u=S.W[x*2],v=S.W[x*2+1],V=((i/q.nu|0)*(1-u-v)+(j/q.nu|0)*u+(l/q.nu|0)*v)/(q.nv-1),i0=i%q.nu,w=k=>{const d=k%q.nu-i0;return d<-q.nu/2?d+q.nu:d>q.nu/2?d-q.nu:d},U=(i0+w(j)*u+w(l)*v)/q.nu;z.push([lerp3(p,i,j,l,u,v,3),unit(lerp3(nn,i,j,l,u,v,3)),dark(C.col(U,V),lerp3(a,i,j,l,u,v,1)),1,C.size||.9,C.sway?C.sway(U,V):0])}return z}])}
    for(const[name,q]of Object.entries(s.hair)){const p=get(q.p),C=(L.hair||{})[name]||{},bang=name==='bang',set=(i,x,y,z)=>{for(let k=0;k<3;k++)p[i+k]=head.c[k]+head.r[k]*x+head.u[k]*y+head.f[k]*z};
      // 顔の前に来た髪は左右によけ、なめらかにしてから、波をつける
      if(!bang)for(let a=0;a<q.n;a++){let side=0;for(let j=0;j<q.m;j++){const i=(a*q.m+j)*3;let[x,y,z]=loc([p[i],p[i+1],p[i+2]]);side=side||Math.sign(x)||1;if(z>-.02&&y<.075){const t=sm(.075,.03,y),low=sm(-.10,-.2,y),mn=mix(.072+.006*Math.sin(a*2.3),.08+.1*((a*G1)%1)**1.6,low);if(x*side<mn)x=side*mix(x*side,mn+(mn-x*side)*.12*((a*G2)%1),t);if(y>-.12&&z>.05)z=mix(z,.045,t);set(i,x,y,z)}}
        for(let r=0;r<3;r++)for(let j=2;j<q.m-1;j++)for(let k=0;k<3;k++){const i=(a*q.m+j)*3+k;p[i]=p[i]*.5+(p[i-3]+p[i+3])*.25}
        const cl=C.curl||0,ph=Math.floor(a*G2*60%60)*1.7;if(cl)for(let j=2;j<q.m;j++){const i=(a*q.m+j)*3,v=j/(q.m-1),e=cl*sm(.08,.5,v),w=j*(C.freq||1.1)+ph,O=unit([p[i]-head.c[0],0,p[i+2]-head.c[2]]),X=[-O[2],0,O[0]];for(let k=0;k<3;k++)p[i+k]+=X[k]*Math.sin(w)*e+O[k]*(Math.cos(w)*.8+.9)*e}}
      const tone=(a,v)=>{const t=(a*G1)%1,c=C.tip?mix3(hc,C.tip,sm(C.t0??.35,C.t1??.8,v+.16*(t-.5))):hc;return tint(c,.62+.75*t)},bad=(p,c)=>!bang&&c<-.05&&at[3]<.95&&at[1]>-.12&&at[2]>0;
      jobs.push([C.w??1.5,m=>{const z=[];for(let x=0;x<m;x++){const a=x*G2%1*q.n|0,v=(x*G1)%1,t=v*(q.m-1),i=Math.min(q.m-2,t|0),e=t-i,A=(a*q.m+i)*3,h=x*7919%13,ox=[Math.sin(h*2.4+a),Math.sin(h*1.7+a*2),Math.sin(h*3.1+a*3)],d=[0,1,2].map(k=>p[A+3+k]-p[A+k]),pp=add(add([p[A],p[A+1],p[A+2]],d,e),ox,(C.spread??.0042)*(.4+v)),no=bad(pp,cap(pp));z.push([pp,unit(d),tone(a+h*.37,v),no?8:6,C.size||.5,bang?0:v*v*(C.sway??1)])}return z}]);
      // 髪の下地: 1本の線を細い帯にして、すき間をうめる
      for(let a=0;a<q.n;a++){let prev=-1,st0=0;const W=C.ribbon??.011;for(let i=0;i<q.m;i++){const A=(a*q.m+i)*3,b1=(a*q.m+Math.min(q.m-1,i+1))*3,b2=(a*q.m+Math.max(0,i-1))*3,P0=[p[A],p[A+1],p[A+2]],d=unit([0,1,2].map(k=>p[b1+k]-p[b2+k])),out=[P0[0]-head.c[0],Math.max(0,P0[1]-head.c[1]),P0[2]-head.c[2]+.03],sd=unit(cross(d,out)),v=i/(q.m-1),w=W*(1-.7*v*v)*Math.min(1,(i-st0+.25)/3),no=bad(P0,cap(P0)),b=ms.p.length/3,sw=bang?0:v*v*(C.sway??1),I=add(P0,unit(out),-.002),cc=tint(tone(a,v),.75);
        push(add(I,sd,w),d,cc,6,sw);push(add(I,sd,-w),d,cc,6,sw);if(i&&!no&&prev>=0)ms.i.push(prev,prev+1,b,prev+1,b+1,b);if(no)st0=i+1;prev=no?-1:b}}}
    // 顔の表面の前後の位置(唇を丸みに沿って置く)
    {const F0=[];for(let i=0;i<vN;i++)if(M.head[i]>.6){const q=loc(A3(Q,i));if(q[2]>.03)F0.push(q)}g.skinZ=(x,y)=>{const d=F0.map(q=>[(q[0]-x)**2+(q[1]-y)**2,q[2]]).sort((a,b)=>a[0]-b[0]).slice(0,5);let z=0,w=0;for(const[e,q]of d){const k=1/(e+2e-5);z+=q*k;w+=k}return z/w}}
    jobs.push(...things(L.props(s,g),R,ms));emit(o,nb,n,jobs,R);give({pts:o,mesh:pack(ms,head.c)});
  });
  });
}
