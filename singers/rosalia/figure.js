// 計算ずみの体、布、髪(data.js)を点と面に変える。歌手に関わらず共通
import {make,put,unit,cross,add,mix,clamp,sm,rnd,hex,tint,G1,G2,TAU,disc,shuffleDisc} from '../parts.js';
export function decode(H,B){
  const u=typeof B==='string'?Uint8Array.from(atob(B),c=>c.charCodeAt(0)):B;
  const get=([o,n,t])=>{if(t==='b'){const r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=u[o+i]/255;return r}if(t==='i')return new Uint16Array(u.buffer,o,n);const a=new Int16Array(u.buffer,o,n),r=new Float32Array(n);for(let i=0;i<n;i++)r[i]=a[i]/10000;return r};
  return{get,H};
}
function normals(p,t){const n=new Float32Array(p.length);for(let i=0;i<t.length;i+=3){const a=t[i]*3,b=t[i+1]*3,c=t[i+2]*3,x1=p[b]-p[a],y1=p[b+1]-p[a+1],z1=p[b+2]-p[a+2],x2=p[c]-p[a],y2=p[c+1]-p[a+1],z2=p[c+2]-p[a+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2;for(const k of[a,b,c]){n[k]+=x;n[k+1]+=y;n[k+2]+=z}}
  for(let i=0;i<n.length;i+=3){const l=Math.sqrt(n[i]*n[i]+n[i+1]*n[i+1]+n[i+2]*n[i+2])||1;n[i]/=l;n[i+1]/=l;n[i+2]/=l}return n}
// 顔を作らない歌手は、顔の面の向きをたまご形にそろえて、目や口の跡を消す
function egg(P,N,h,H){for(let i=0;i<h.length;i++){if(h[i]<.5)continue;const d=[P[i*3]-H.c[0],P[i*3+1]-H.c[1],P[i*3+2]-H.c[2]],[x,y,z]=[H.r,H.u,H.f].map(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2]),w=sm(1.2,.9,Math.abs(Math.atan2(x,z)))*sm(-.105,-.08,y);if(w<=0)continue;const q=[x/.0052,y/.0125,z/.0085],e=unit([0,1,2].map(k=>H.r[k]*q[0]+H.u[k]*q[1]+H.f[k]*q[2])),n=unit([0,1,2].map(k=>mix(N[i*3+k],e[k],w)));N[i*3]=n[0];N[i*3+1]=n[1];N[i*3+2]=n[2]}return N}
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
// 折れ線までの距離と、線の上の位置(0〜1)
const nearLine=(C,x,y)=>{let b=9,t=0;for(let i=1;i<C.length;i++){const ax=C[i-1][0],ay=C[i-1][1],dx=C[i][0]-ax,dy=C[i][1]-ay,k=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)),d=Math.hypot(x-ax-dx*k,y-ay-dy*k);if(d<b){b=d;t=(i-1+k)/(C.length-1)}}return[b,t]};
const bell=(d,w)=>Math.exp(-d*d/(w*w));
/* しわと影の線。T の線は写真の上でなぞったもの。[深さの強さ, 目の下のふくらみ] を返す */
function folds(T,x,y){const o={nl:0,tt:0,ac:0,mc:0,bag:0};
  if(y<-.27&&y>-.80&&x>.1&&x<.5){let[d,t]=nearLine(T.nl,x,y);o.nl=bell(d,.022+.022*t)*sm(-.05,.08,t)*mix(1,.45,sm(.1,.6,t))*sm(1,.72,t);[d,t]=nearLine(T.ac,x,y);o.ac=bell(d,.013)*sm(0,.25,t)*sm(1.02,.8,t);[d,t]=nearLine(T.mc,x,y);o.mc=bell(d,.020+.012*t)*sm(1.02,.3,t)}
  if(y<0&&y>-.32&&x>.08&&x<.55){const[d,t]=nearLine(T.tt,x,y),e=line(T.ex,T.el,x),l=line(T.tt.map(v=>v[0]),T.tt.map(v=>v[1]),x);o.tt=bell(d,.017)*sm(0,.18,t)*sm(1,.45,t);o.bag=sm(.012,-.012,y-e)*sm(-.03,.02,y-l)*sm(.13,.19,x)*sm(.50,.34,x)}
  return o}
/* 写真から測った線で顔をぬる。q は目の中心から見た [右, 上, 前]、T は測った線、K は化粧の色 */
function makeup(T,K){return(q,skin)=>{const x=Math.abs(q[0]),y=q[1];let c=skin;const sh=(k,r=.58)=>{c=to(c,[c[0]*r,c[1]*r*.80,c[2]*r*.76],k)};
  { // あごの下と首は影に入る。耳の手前と、耳の中のくぼみ
    sh(.55*sm(-.98,-1.12,y)*sm(-1.50,-1.18,y)*sm(.05,-.15,q[2]),.62);
    if(x>.60&&q[2]<-.35){const ey=sm(.12,.0,y)*sm(-.60,-.42,y);sh(.78*bell(q[2]+.60+.10*(y+.2),.055)*ey,.42);sh(.55*Math.exp(-(((q[2]+.74)/.075)**2+((y+.17)/.15)**2)),.45)}}
  if(q[2]<-.6)return c;
  c=to(c,K.blush,.24*Math.exp(-((x-.50)**2/.03+(y+.32)**2/.022)));
  const eu=line(T.ex,T.eu,x),el=line(T.ex,T.el,x),d=y-eu,cr=line(T.cx,T.cy,x),W=K.fold??1;
  // 大きな濃淡: 鼻のわき、眉の下のくぼみ、ほおの下、こめかみ、下唇の下、鼻の下のみぞ
  if(T.sg){const[gx,gy,G]=T.sg,u=clamp(x/.76)*(gx-1),v=clamp((y+1.1)/1.8)*(gy-1),i=Math.min(gx-2,u|0),j=Math.min(gy-2,v|0),a=u-i,b=v-j,w=sm(-.62,-.45,q[2])*(K.shade??1);c=[0,1,2].map(k=>{const o=(j*gx+i)*3+k;return Math.min(250,c[k]*Math.exp(w*((G[o]*(1-a)+G[o+3]*a)*(1-b)+(G[o+gx*3]*(1-a)+G[o+gx*3+3]*a)*b)))})}
  sh(.62*sm(.0,.012,y-cr)*sm(.085,.0,y-cr)*sm(.13,.22,x)*sm(.55,.42,x));sh(.26*bell(x-.155,.05)*bell(y-.045,.055));
  sh(.20*bell(y+.862,.030)*bell(x,.13));sh(.14*bell(x,.020)*sm(-.44,-.49,y)*sm(-.625,-.56,y));sh(.14*bell(y+.485,.024)*bell(x,.10));sh(.62*bell(x-.135,.055)*bell(y+.448,.030),.5);
  // しわと影の線
  const f=folds(T,x,y);sh(W*.72*f.nl);sh(W*.36*f.ac);sh(W*.50*f.mc);sh(W*.44*f.tt);sh(W*.26*f.bag,.62);
  // まぶた: 二重の線は細くはっきり、まつ毛のきわ、目じり
  sh(.58*sm(-.002,.004,d)*sm(.004,-.004,y-cr)*sm(.16,.20,x)*sm(.52,.46,x));sh(.88*sm(.155,.215,x)*sm(.515,.455,x)*bell(y-cr,.0100),.36);sh(.75*sm(.14,.19,x)*sm(.515,.475,x)*sm(-.018,-.004,y-el)*sm(.020,.010,y-el),.5);
  sh(.30*sm(.16,.21,x)*sm(.495,.445,x)*sm(.016,.004,Math.abs(y-el+.006)),.5);
  const lw=.009+.012*sm(.18,.36,x),wy=-.004+(x-.472)*.22,ww=.008*sm(.530,.472,x);
  c=to(c,K.liner,K.line*Math.max(sm(.142,.18,x)*(x<.478?1:0)*sm(lw+.006,lw-.004,d)*sm(-.02,-.006,d),x>=.457?.8*sm(ww+.005,ww-.004,Math.abs(y-wy))*(x<.53?1:0):0));
  sh(.8*Math.max(sm(.005,.015,y-el)*sm(.0,-.012,y-eu)*(x>.16&&x<.485?1:0),Math.exp(-((x-.479)**2/.0009+(y+.02)**2/.0005))),.45); // 目尻と、目の内側にのぞく肌
  c=to(c,K.liner,.90*sm(.150,.18,x)*sm(.515,.49,x)*sm(-.045,-.034,d)*sm(.004,-.001,d)*sm(-.045,-.025,y)); // 上まぶたのふちの内側は、まつ毛の色
  c=to(c,K.shadow,.55*bell(x-.488,.026)*bell(y+.012,.018)); // 目じり
  c=to(c,K.liner,.85*Math.exp(-((x-.118)**2/.0016+(y+.452)**2/.00022))); // 鼻の穴
  // 唇: 上は暗く、下の中ほどは少し明るい
  if(x<.275&&q[2]>-.3){const lu=line(T.lx,T.lu,x),ll=line(T.lx,T.ll,x),lm=line(T.lx,T.lm,x),a=sm(-.007,.007,Math.min(lu-y,y-ll));if(a>0){const up=y>lm,t=up?(y-lm)/(lu-lm+1e-4):(lm-y)/(lm-ll+1e-4);let l=tint(K.lip,up?.80+.12*t:1.0+.10*Math.exp(-((t-.40)**2)/.035-(x/.13)**2)-.18*sm(.7,1,t));l=to(l,tint(K.lip,.36),.9*sm(.012,.001,Math.abs(y-lm))*sm(.262,.235,x)*.85);if(!up)l=to(l,[206,148,142],.50*Math.exp(-((t-.38)**2)/.05-(x/.13)**2));l=tint(l,1-.20*sm(.024,.004,Math.min(lu-y,y-ll))*sm(.28,.05,x));c=to(c,l,a*.95)}
    c=to(c,tint(K.lip,.30),.75*Math.exp(-((x-.253)**2/.0003+(y+.660)**2/.00012)))}
  // 眉の下地
  if(x>.10&&x<.60){const u=line(T.bx,T.bu,x),l=line(T.bx,T.bl,x),h=(u-l)/2;c=to(c,K.brow,.88*sm(-.020,.022,h-Math.abs(y-(u+l)/2))*mix(.55,1,sm(.11,.27,x))*sm(.095,.14,x)*sm(.605,.55,x))}
  return c}}
// しわのくぼみを、光の当たり方にも出す(面の向きを少し傾ける)
const relief=(T,W)=>(q,n,head)=>{const x=Math.abs(q[0]),y=q[1];if(q[2]<-.6||y>.12||y<-.82||x>.56)return n;const h=(x,y)=>{const f=folds(T,x,y);return-W*(.0050*f.nl+.0*f.ac+.007*f.mc+.0065*f.tt)-.0035*bell(y-line(T.cx,T.cy,x),.011)*sm(.185,.235,x)*sm(.505,.44,x)-.004*bell(x,.024)*sm(-.44,-.49,y)*sm(-.63,-.58,y)},e=.004,gx=(h(x+e,y)-h(x-e,y))/(2*e)*Math.sign(q[0]),gy=(h(x,y+e)-h(x,y-e))/(2*e);return unit(add(add(n,head.r,-gx),head.u,-gy))};
const hairAt=(T,q)=>{const x=Math.abs(q[0]),y=q[1],z=q[2],bk=clamp((T.back-z)/.08);let h=Math.max((y-line(T.hx,T.hy,x))*(1-bk)+bk*(y+.62),-1);if(z>=T.back)h=Math.min(h,(y+.1)*.8);const e=(Math.hypot((z-T.ear[0])/T.ear[2],(y-T.ear[1])/T.ear[3])-1)*.3;return x>.6&&e<.3?Math.min(h,e):h};

// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,load,singer,words,give){
  const nb=Math.round(n*.36),wait=load();give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),nb)});
  wait.then(D=>{
  const{get,H}=D,tri=get(H.tri),M={};for(const k of['rest','lipu','lipl','cheek','lash','lid','arm','hand','head'])M[k]=get(H[k]);
  const B0=scatter(M.rest,tri,nb,(a,b,c)=>{const h=(M.head[a]+M.head[b]+M.head[c])/3,q=(M.hand[a]+M.hand[b]+M.hand[c])/3,z=M.rest[a*3+2];return 1+h*(z>.0?11:3)+q*2.6+(M.arm[a]>.5||M.rest[a*3+1]>1.33?1:0)},1);
  H.scenes.forEach((s,k)=>{
    const o=make(n),L=singer.looks[k],P=get(s.pos),AO=get(s.ao),hid=get(s.hid),head=s.head,N=singer.faceless?egg(P,normals(P,tri),get(H.head),head):normals(P,tri),R=rnd(k+5),g={H:s,head,N3:0,words,R};
    // 体の1点の色。場所は「まっすぐ立った姿勢」で見る
    const mask=(i,j,q,u,v)=>{const f={};for(const m of['lipu','lipl','cheek','lash','lid','arm','hand','head'])f[m]=lerp3(M[m],i,j,q,u,v,1);return f};
    const ms={p:[],n:[],c:[],k:[],w:[],i:[]},push=(p,nn,c,kind,sw)=>{ms.p.push(...p);ms.n.push(...nn);ms.c.push(c[0],c[1],c[2],c[3]??0);ms.k.push(kind);ms.w.push(sw)};
    const dark=(c,a)=>tint(c,.28+.72*Math.pow(a,1.25));
    // 写真から測った時期(s.paint)は、目の中心から見た座標で生えぎわと化粧を決める
    const HC=L.hairc||singer.hair,F=s.paint,em=F&&mixv(s.eye[0],s.eye[1]),fp=p=>{const d=add(p,em,-1);return[head.r,head.u,head.f].map(e=>(e[0]*d[0]+e[1]*d[1]+e[2]*d[2])/F.u)},mk=F&&(singer.faceless?(q,c)=>c:makeup(F,L.makeup)),rl=F&&(singer.faceless?(q,n)=>n:relief(F,L.makeup.fold??1));
    // 測った大きな影を、先に細かい表へ広げておく
    if(F&&F.sh&&!F.sg){const gx=39,gy=91,G=new Float32Array(gx*gy*3);for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const X=i/(gx-1)*.76,Y=j/(gy-1)*1.8-1.1;for(const[a,b,...k]of F.sh){const g=Math.exp(-((X-a)**2+(Y-b)**2)/.011025)+(a>0?Math.exp(-((X+a)**2+(Y-b)**2)/.011025):0);if(g>.002)for(let c=0;c<3;c++)G[(j*gx+i)*3+c]+=g*k[c]}}F.sg=[gx,gy,G]}
    const halo=(p,c)=>{if(!L.ring)return c;const d=add(p,head.c,-1),l=Math.hypot(...d),x=[head.r,head.u,head.f].map(e=>(e[0]*d[0]+e[1]*d[1]+e[2]*d[2])/l),a=Math.acos(clamp(x[1]*.97+x[2]*.24,-1,1)),k=sm(.15,.10,Math.abs(a-L.ring[1]))*sm(.24,.19,l);return c.map((v,i)=>mix(v,L.ring[0][i]*(.62+.38*Math.abs(Math.sin(p[0]*900+p[2]*700))),k))};
    let capAt;const cap=p=>{const d=add(p,head.c,-1),x=d[0]*head.r[0]+d[1]*head.r[1]+d[2]*head.r[2],y=d[0]*head.u[0]+d[1]*head.u[1]+d[2]*head.u[2],z=d[0]*head.f[0]+d[1]*head.f[1]+d[2]*head.f[2],a=Math.abs(Math.atan2(x,z)),e=Math.atan2(y,Math.hypot(x,z)),T=[[0,.60],[.3,.585],[.6,.52],[.9,.36],[1.1,.10],[1.27,-.16],[1.42,.06],[1.62,.10],[2,-.35],[3.2,-.62]];let l=9;for(let i=1;i<T.length;i++)if(a<=T[i][0]){l=mix(T[i-1][1],T[i][1],(a-T[i-1][0])/(T[i][0]-T[i-1][0]));break}capAt=[x,y,z,a];if(F){const q=fp(p);return hairAt(F,q)*.6+.012*Math.sin(q[0]*31+1)*Math.sin(q[0]*77)}return e-l+(L.slick?.016:.03)*Math.sin(a*41+1)*Math.sin(a*97)};
    // 体に直接ぬる服は、体の凹凸をそのまま拾わないよう、胴の光を筒のようにならす
    let tx=0,tz=0,tn=0;for(let i=0;i<M.rest.length;i+=3)if(M.rest[i+1]>1.1&&M.rest[i+1]<1.4&&Math.abs(M.rest[i])<.12){tx+=P[i];tz+=P[i+2];tn++}tx/=tn;tz/=tn;
    const tube=(p,nn,r,f)=>{const w=.9*sm(1.02,1.12,r[1])*sm(1.44,1.38,r[1])*(1-sm(.1,.5,f.arm));if(w<=0)return nn;const q=unit([p[0]-tx,.12,p[2]-tz]);return unit(add([nn[0]*(1-w),nn[1]*(1-w),nn[2]*(1-w)],q,w))};
    const bodyAt=(p,nn,r,f,ao)=>{if(singer.faceless&&f.head>.5&&M0(p))ao=Math.max(ao,.88);let hw=0;const c=f.head>.5?cap(p):-1;let z=L.body(r,f,p,s);if(F&&f.head>.5&&!z.cloth){const q=fp(p),m=mk(q,z.c);z={c:q[1]<-.95?to(z.c,m,mix(1,sm(.5,.97,f.head),sm(-.95,-1.1,q[1]))):m}};if(c>-.05&&f.head>.5&&!L.hood){const[hx,,hz]=capAt,t=tint(HC,(F?.13:.7)+(F?.12:1)*.55*Math.abs(Math.sin((L.slick?hx:hz)*420+Math.sin((L.slick?hz:hx)*60)*1.5))),w=sm(-.05,.06,c)*(1-(L.slick?0:.6)*sm(.0042,.0012,Math.abs(hx))*sm(.05,.1,hz+.04))*(F?1-.75*sm(.013,.004,Math.abs(fp(p)[0]))*sm(-.9,-.6,fp(p)[2]):1);hw=w;z={c:halo(p,t).map((v,i)=>mix(z.c[i],v,w))}};let q=p;if(z.lift)q=add(p,nn,z.lift);if(F&&f.head>.5){const e=fp(p);if(e[2]>-.4&&Math.abs(e[1])<.16)ao=Math.max(ao,.86)}const e=dark(z.c,z.cloth?mix(ao,1,.45+.45*sm(1.1,1.16,r[1])*sm(1.42,1.36,r[1])*(1-f.arm)):mix(ao,1,.15));e[3]=z.cloth?0:F?255:255;return[q,e,z.cloth?tube(p,nn,r,f):nn]};
    const M0=p=>{const d=add(p,head.c,-1);return d[0]*head.f[0]+d[1]*head.f[1]+d[2]*head.f[2]>.02};
    const vN=M.rest.length/3;
    for(let i=0;i<vN;i++){const f={};for(const m of['lipu','lipl','cheek','lash','lid','arm','hand','head'])f[m]=M[m][i];const p=[P[i*3],P[i*3+1],P[i*3+2]],nn=[N[i*3],N[i*3+1],N[i*3+2]],[q,c,n2]=bodyAt(p,nn,[M.rest[i*3],M.rest[i*3+1],M.rest[i*3+2]],f,AO[i]);push(add(q,nn,-.0012*(1-f.head)),n2,c,hid[i]>.5?8:0,0)}
    for(let i=0;i<tri.length;i+=3)if(!(hid[tri[i]]>.5||hid[tri[i+1]]>.5||hid[tri[i+2]]>.5))ms.i.push(tri[i],tri[i+1],tri[i+2]);
    const zb=new Map(),fr=[];for(let x=0;x<nb;x++){const t=B0.F[x]*3,i=tri[t],j=tri[t+1],q=tri[t+2],u=B0.W[x*2],v=B0.W[x*2+1];let p=lerp3(P,i,j,q,u,v,3);const nn=unit(lerp3(N,i,j,q,u,v,3)),f=mask(i,j,q,u,v),h=hid[i]>.5||hid[j]>.5||hid[q]>.5;p=round(P,N,i,j,q,u,v,p);const[z,c0,n2]=bodyAt(p,nn,lerp3(M.rest,i,j,q,u,v,3),f,lerp3(AO,i,j,q,u,v,1));const c=h&&L.cloth.bodice?L.cloth.bodice.col(.6,.5,z):c0; // 服の下の点は、着替えの途中でも服の色にしておく
      if(f.head>.5){const d=add(z,head.c,-1),e=[head.r,head.u,head.f].map(v=>v[0]*d[0]+v[1]*d[1]+v[2]*d[2]);if(e[2]>.03&&Math.abs(e[0])<.05){const g=Math.round(e[0]*600)*1000+Math.round(e[1]*600);fr.push([x,g,e[2]]);if(!(zb.get(g)>e[2]))zb.set(g,e[2])}}put(o,x,z,n2,c,h||(!singer.faceless&&f.head>.5&&lerp3(AO,i,j,q,u,v,1)<.62&&f.lash<.2&&Math.max(f.lipu,f.lipl)<.3)?8:0,F&&f.head>.5&&M.rest[i*3+2]>.03?.26:mix(mix(.86,.40,f.head*(M.rest[i*3+2]>0?1:.4)),.62,f.hand))}
    for(const[x,g,z]of fr)if(zb.get(g)-z>.0018)o.q[x*4+3]=8; // 口や鼻の中の点は、表にすけて黒い点に見えるので隠す
    // 布、髪、小物
    const jobs=[],face=[];
    // 顔の表面の前後の位置(唇などを丸みに沿って置く)と、髪に入れた光の輪
    {const F0=[];for(let i=0;i<vN;i++)if(M.head[i]>.6){const d=add([P[i*3],P[i*3+1],P[i*3+2]],head.c,-1),q=[head.r,head.u,head.f].map(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2]);if(q[2]>.03)F0.push(q)}
      g.skinZ=(x,y)=>{const d=F0.map(q=>[(q[0]-x)**2+(q[1]-y)**2,q[2]]).sort((a,b)=>a[0]-b[0]).slice(0,5);let s=0,w=0;for(const[e,z]of d){const k=1/(e+2e-5);s+=z*k;w+=k}return s/w}}
    // 顔だけ、下地の面を細かく割り、小さい粒を足す
    if(F){const T=[],near=i=>{const q=fp([P[i*3],P[i*3+1],P[i*3+2]]);return M.head[i]>.5&&Math.abs(q[0])<.85&&q[1]<1&&q[1]>-1.25&&q[2]>-.9};for(let i=0;i<tri.length;i+=3)if(near(tri[i])&&near(tri[i+1])&&near(tri[i+2]))T.push(tri[i],tri[i+1],tri[i+2]);
      const face=new Set();for(let i=0;i<T.length;i+=3)face.add(T[i]*1e10+T[i+1]*1e5+T[i+2]);
      const old=ms.i;ms.i=[];for(let i=0;i<old.length;i+=3)if(!face.has(old[i]*1e10+old[i+1]*1e5+old[i+2]))ms.i.push(old[i],old[i+1],old[i+2]);
      const val=(i,j,l,u,v)=>{const f={};for(const m of['lipu','lipl','cheek','lash','lid','arm','hand','head'])f[m]=lerp3(M[m],i,j,l,u,v,1);const n0=unit(lerp3(N,i,j,l,u,v,3)),p=round(P,N,i,j,l,u,v,lerp3(P,i,j,l,u,v,3)),nn=rl(fp(p),n0,head),ao=lerp3(AO,i,j,l,u,v,1);return[p,nn,bodyAt(p,nn,lerp3(M.rest,i,j,l,u,v,3),f,ao)[1],ao]};
      
      for(let t=0;t<T.length;t+=3){const qc=fp([0,1,2].map(k=>(P[T[t]*3+k]+P[T[t+1]*3+k]+P[T[t+2]*3+k])/3)),qx=Math.abs(qc[0]),K=qc[2]>-.35&&(qx>.11&&qx<.56&&Math.abs(qc[1])<.12||qx<.31&&qc[1]<-.56&&qc[1]>-.86)&&!singer.faceless?7:3;const b=ms.p.length/3,id=[];let n=0;for(let a=0;a<=K;a++){id.push([]);for(let e=0;e<=K-a;e++){const[p,nn,c]=val(T[t],T[t+1],T[t+2],a/K,e/K);const g=tint(c,1.03);g[3]=c[3];push(add(p,nn,-.0004),nn,g,0,0);id[a].push(b+n++)}}
        for(let a=0;a<K;a++)for(let e=0;e<K-a;e++){ms.i.push(id[a][e],id[a+1][e],id[a][e+1]);if(e<K-a-1)ms.i.push(id[a+1][e],id[a+1][e+1],id[a][e+1])}}
      const fine=i=>{const q=fp([P[i*3],P[i*3+1],P[i*3+2]]),x=Math.abs(q[0]),y=q[1];return 1+5.2*Math.exp(-((x-.33)**2/.035+(y-.03)**2/.012))+3.4*Math.exp(-(x*x/.08+(y+.62)**2/.03))+Math.exp(-(x*x/.05+(y+.3)**2/.03))};
      jobs.push([L.fine||6,m=>{const S=scatter(P,T,m,(a,b,c)=>(fine(a)+fine(b)+fine(c))/3,5),z=[];for(let x=0;x<m;x++){const t=S.F[x]*3,[p,nn,c,ao]=val(T[t],T[t+1],T[t+2],S.W[x*2],S.W[x*2+1]);const q=clamp((fine(T[t])-1.5)/1.6),g=tint(c,1+(R()-.5)*mix(.09,.05,q));g[3]=c[3];z.push([add(p,nn,.0004),nn,g,ao<.5&&!singer.faceless?8:9,singer.faceless?.3:mix(mix(.225,.155,q),.090,clamp((fine(T[t])-2.8)/1.2)),0])}return z}])}
    for(const[name,q]of Object.entries(s.cloth)){const C=L.cloth[name];if(C.off)continue;const p=get(q.p),a=get(q.ao),t=grid(q.nu,q.nv,q.open),nn=normals(p,t),w=C.w||1,base=ms.p.length/3;
      for(let i=0;i<p.length/3;i++){const v=(i/q.nu|0)/(q.nv-1),u=(i%q.nu)/q.nu,c=C.col(u,v,[p[i*3],p[i*3+1],p[i*3+2]]);push([p[i*3],p[i*3+1],p[i*3+2]],[nn[i*3],nn[i*3+1],nn[i*3+2]],dark(c,a[i]),1,C.sway?C.sway(u,v):0)}
      for(const i of t)ms.i.push(base+i);
      jobs.push([w,m=>{const S=scatter(p,t,m,null,3),z=[];for(let x=0;x<m;x++){const f=S.F[x]*3,i=t[f],j=t[f+1],l=t[f+2],u=S.W[x*2],v=S.W[x*2+1],pp=round(p,nn,i,j,l,u,v,lerp3(p,i,j,l,u,v,3)),V=((i/q.nu|0)*(1-u-v)+(j/q.nu|0)*u+(l/q.nu|0)*v)/(q.nv-1),U=(i%q.nu)/q.nu;z.push([pp,unit(lerp3(nn,i,j,l,u,v,3)),dark(C.col(U,V,pp),lerp3(a,i,j,l,u,v,1)),1,C.size||1.05,C.sway?C.sway(U,V):0])}return z}])}
    for(const[name,q]of Object.entries(s.hair)){const p=get(q.p),C=(L.hair||{})[name]||{},brow=name==='brow',cling=name==='slick'||name==='bun';if(brow&&singer.faceless||C.off)continue;const drop=new Uint8Array(q.n);
      // 髪の位置を整える: 顔の前に来た髪は左右によけ、まとめ髪は頭にぴったり寄せ、眉は少し下げる
      const loc=i=>{const d=[p[i]-head.c[0],p[i+1]-head.c[1],p[i+2]-head.c[2]];return[head.r,head.u,head.f].map(e=>e[0]*d[0]+e[1]*d[1]+e[2]*d[2])},set=(i,x,y,z)=>{for(let k=0;k<3;k++)p[i+k]=head.c[k]+head.r[k]*x+head.u[k]*y+head.f[k]*z};
      for(let a=0;a<q.n;a++){let side=0;for(let j=0;j<q.m;j++){const i=(a*q.m+j)*3;let[x,y,z]=loc(i);if(brow){if(F)continue;y-=.0012+.0042*(1-clamp(Math.abs(x)/.05));set(i,x,y,z);continue}
          if(cling){if(Math.hypot(x,y,z)>.19)drop[a]=1;if(name==='slick'&&!F)set(i,x*.955,y*.965,z*.965);continue}
          if(name==='hair'){side=side||Math.sign(x)||1;if(z>-.02&&y<.075){const t=sm(.075,.03,y),low=sm(-.10,-.2,y),mn=mix(.079+.004*Math.sin(a*2.3),.09+.1*((a*G1)%1)**1.6+.016*Math.sin(y*17+side)+.008*Math.sin(y*31+a),low);if(x*side<mn)x=side*mix(x*side,mn+(mn-x*side)*.12*((a*G2)%1),t);if(y>-.12&&z>.05)z=mix(z,.045,t);set(i,x,y,z)}}}
        if(name==='hair')for(let r=0;r<3;r++)for(let j=2;j<q.m-1;j++)for(let k=0;k<3;k++){const i=(a*q.m+j)*3+k;p[i]=p[i]*.5+(p[i-3]+p[i+3])*.25}}
      const w0=0,w=C.w??{brow:.12,tend:.1,bun:.5}[name]??1.25;
      const f=m=>{const z=[];for(let x=0;x<m;x++){let a=(x*G2%1*q.n|0),skip=drop[a],sp=C.spread??(brow?0:name==='slick'?.0022:.0042),v=(x*G1)%1,t=v*(q.m-1),i=Math.min(q.m-2,t|0),e=t-i,A=(a*q.m+i)*3,Bb=A+3,h=(x*7919%13),ox=[Math.sin(h*2.4+a),Math.sin(h*1.7+a*2),Math.sin(h*3.1+a*3)],d=[p[Bb]-p[A],p[Bb+1]-p[A+1],p[Bb+2]-p[A+2]],pp=add([p[A]+d[0]*e,p[A+1]+d[1]*e,p[A+2]+d[2]*e],ox,sp*(.4+v)*(name==='tail'||name==='hair'?1:.7));
          const hd=unit(add(pp,head.c,-1));if(brow)pp=add(pp,hd,.0012);const c0=brow?1:cap(pp);if(skip||name!=='tend'&&c0<-.05&&capAt[3]<.95&&capAt[1]>-.12&&capAt[2]>0){z.push([pp,hd,singer.hair,8,.5,0]);continue}z.push([pp,brow?hd:unit(d),brow?(F?tint(L.makeup.brow,.80+.35*(((a*7+h)*G1)%1)):singer.brow):halo(pp,tint(HC,F?.7+.35*(((a*13+h)*G1)%1):.7+.7*(((a*13+h)*G1)%1))),brow?9:6,brow?(F?.105:.24):C.size||.5,brow||name==='slick'||name==='bun'?0:C.sway===undefined?v*v:C.sway*v])}return z};
      jobs.push([w,f]);
      // 髪の下地: 1本の線を細い帯にして、すき間から向こうが見えないようにする
      if(!brow)for(let a=0;a<q.n;a++){const hw=C.ribbon??{tend:F?.00042:.0022,slick:F?.0024:.0075,bun:.006,tail:.007}[name]??.012,cc=tint(HC,F&&!brow?.55+.35*((a*G1)%1)+1.2*Math.pow((a*G2*7)%1,4):.5+.45*((a*G1)%1));let prev=-1,st0=0;
        for(let i=0;i<q.m;i++){const A=(a*q.m+i)*3,B1=(a*q.m+Math.min(q.m-1,i+1))*3,B2=(a*q.m+Math.max(0,i-1))*3,P0=[p[A],p[A+1],p[A+2]],d=unit([p[B1]-p[B2],p[B1+1]-p[B2+1],p[B1+2]-p[B2+2]]),out=[P0[0]-head.c[0],Math.max(0,P0[1]-head.c[1]),P0[2]-head.c[2]+.03],sd=unit(cross(d,out)),v=i/(q.m-1),W2=(F&&name==='slick'?hw*(1+v):F&&name==='tend'?hw*(.6+.5*v)*(v>.9?.6:1):hw*(1-.7*v*v))*Math.min(1,(i-st0+(F&&name==='slick'?.15:.25))/(F&&name==='slick'?6:3)),c0=cap(P0),bad=drop[a]||name!=='tend'&&c0<-.03&&capAt[3]<.8&&capAt[1]>-.11&&capAt[2]>0,b=ms.p.length/3,sw=name==='slick'||name==='bun'?0:C.sway===undefined?v*v:C.sway*v,I=add(P0,unit(out),F&&name==='tend'?0:-.002);
          {const c2=F&&name==='slick'?tint(cc,.72+1.7*(bell(v-.27-.05*Math.sin(a/q.n*23),.10)+.55*bell(v-.60-.05*Math.sin(a/q.n*31),.09))*sm(.0,1.1,Math.sin(a/q.n*61)+.5*Math.sin(a/q.n*143))):halo(P0,cc);push(add(I,sd,W2),d,c2,6,sw);push(add(I,sd,-W2),d,c2,6,sw)};if(i&&!bad&&prev>=0)ms.i.push(prev,prev+1,b,prev+1,b+1,b);if(bad)st0=i+1;prev=bad?-1:b}}}
    // まつ毛と目
    if(!F&&!singer.faceless){const lp=get(s.lash),lt=get(H.lasht);jobs.push([.05,m=>{const S=scatter(lp,lt,m,null,2),z=[];for(let x=0;x<m;x++){const f=S.F[x]*3,q=lerp3(lp,lt[f],lt[f+1],lt[f+2],S.W[x*2],S.W[x*2+1],3),e=s.eye[0],e2=s.eye[1],E=Math.hypot(q[0]-e[0],q[2]-e[2])<Math.hypot(q[0]-e2[0],q[2]-e2[2])?e:e2,low=add(q,E,-1).reduce((a,v,k)=>a+v*head.u[k],0)<.0;z.push([q,head.f,[14,9,8],low&&!L.closed&&x%3?8:9,low?.13:.2,0])}return z}])}
    if(!L.closed&&!singer.faceless)for(const e of s.eye){const c=e.slice(0,3),r=e[3]*.985,G=unit(add(add(head.f,head.u,L.gaze?.[1]??-.03),head.r,L.gaze?.[0]??0)),X=unit(cross(head.u,G)),Y=cross(G,X);
      const at=(a,t)=>{const d=add(add([G[0]*Math.cos(a),G[1]*Math.cos(a),G[2]*Math.cos(a)],X,Math.sin(a)*Math.cos(t)),Y,Math.sin(a)*Math.sin(t));return[add(c,d,r),d]};
      const colr=(a,t)=>{const hl=Math.hypot(a*Math.cos(t)+(F?.05:.12),a*Math.sin(t)-(F?.045:.17));return hl<(F?.05:.075)?[255,255,255]:a<(F?.20:.17)?[8,6,6]:a<(F?.485:.44)?tint(singer.iris,F?.80*(a>.43?.28:.40+.26*Math.abs(Math.sin(t*23))+(Math.sin(t)<0?.22:0)):a>.39?.35:.75+.6*Math.abs(Math.sin(t*23))+(Math.sin(t)<0?.5:0)):tint(F?[214,186,174]:[226,214,206],F?.74-.26*sm(.7,1.15,a)-.26*sm(.0,.5,Math.sin(t)*a):Math.sin(t)>.2&&a>.3?.72:.95)};
      const inn=p=>{if(!F)return 1;const q=fp(p),x=Math.abs(q[0]);return x>.14&&x<.503&&q[1]<line(F.ex,F.eu,x)+.016&&q[1]>line(F.ex,F.el,x)-.02};
      jobs.push([F?.02:.06,m=>Array.from({length:m},(_,x)=>{const a=Math.acos(1-(1-Math.cos(F?1.5:1.15))*((x*G1)%1)),t=(x*G2%1)*TAU,[p,d]=at(a,t);return[p,d,colr(a,t),F?8:inn(p)?9:8,.34,0]})]);
      const base=ms.p.length/3,ok=[],U=F?72:28,Y1=F?44:14;for(let i=0;i<=Y1;i++)for(let j=0;j<U;j++){const a=i/Y1*(F?1.5:1.15),[p,d]=at(a,j/U*TAU);ok.push(inn(p));push(add(p,d,-.0006),d,F?(q=>{const x=Math.abs(q[0]),g=line(F.ex,F.eu,x)-q[1],side=Math.max(sm(.20,.158,x),.7*sm(.43,.478,x));return tint(to(colr(a,j/U*TAU),L.makeup.liner,.9*sm(.012,.002,g)),1.2*mix(1,.62,sm(.038,.008,g))*mix(1,.62,side))})(fp(p)):colr(a,j/U*TAU),9,0)}const gr=grid(U,Y1+1,0);for(let i=0;i<gr.length;i+=3)if(ok[gr[i]]&&ok[gr[i+1]]&&ok[gr[i+2]])ms.i.push(base+gr[i],base+gr[i+1],base+gr[i+2])}
    for(const q of L.props?L.props(s,g):[]){const[w,f,col,kind,size=1,sway=0,net]=q;if(net){const[U,V]=net,b=ms.p.length/3,p=[];for(let j=0;j<V;j++)for(let i=0;i<U;i++)p.push(...f(i/(U-1),j/(V-1),R));const t=grid(U,V,1),nn=normals(p,t);for(let i=0;i<U*V;i++){const u=(i%U)/(U-1),v=(i/U|0)/(V-1),x=[p[i*3],p[i*3+1],p[i*3+2]];push(x,[nn[i*3],nn[i*3+1],nn[i*3+2]],tint(typeof col==='function'?col(u,v,x):col,.82),kind,typeof sway==='function'?sway(u,v):sway)}for(const i of t)ms.i.push(b+i)}jobs.push([w,m=>{const z=[];for(let j=1;j<=m;j++){const u=(j*G1)%1,v=(j*G2)%1,p=f(u,v,R),e=.002;let nn=p.n;if(!nn){const s1=v>.5?-1:1,a=add(f(u+e,v,R),p,-1),b=add(f(u,v+e*s1,R),p,-1);nn=unit(cross(a,b.map(x=>x*s1)))}z.push([p,nn,typeof col==='function'?col(u,v,p):col,kind,size,typeof sway==='function'?sway(u,v):sway])}return z}])}
    const tot=jobs.reduce((a,j)=>a+j[0],0),left=n-nb;let A=[],done=0,acc=0;for(const[w,f]of jobs){acc+=w;const e=Math.round(left*acc/tot);for(const z of f(e-done))A.push(z);done=e}
    A=A.map(z=>[z[0][1]+R()*.25,z]).sort((a,b)=>a[0]-b[0]);A.forEach(([,z],i)=>put(o,nb+i,...z));
    give({pts:o,mesh:{halo:add(s.head.c,L.halo||[0,0,0]),p:new Float32Array(ms.p),n:new Int8Array(ms.n.map(v=>v*127)),c:new Uint8Array(ms.c),k:new Uint8Array(ms.k),w:new Uint8Array(ms.w.map(v=>clamp(v)*255)),i:new Uint32Array(ms.i)}});
  });
  });
}
