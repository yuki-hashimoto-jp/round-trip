// Ikkimelだけの部分: 色、場面の小物、裏返るスパンコール。顔なしの姿
import {hex,tint,mix,clamp,sm,unit,add,cross,N3,dust,G1,G2,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI}=Math;
const gold=hex('#e9b23c'),sky=hex('#6fb4dc'),white=hex('#eef5f8'),pink=hex('#f47fb0'),green=hex('#5ccf52'),coal=hex('#34313f'),silver=hex('#c9ccd8');

/* 種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。動きは下の glsl の act にある */
const flat=(r,y,q=.5,z=0)=>(u,v)=>{const a=u*TAU,d=r*Math.pow(v,q);return N3([cos(a)*d,y,sin(a)*d+z],[0,1,0])};
// 箱。面の広さに合わせて粒を配る
const box=(c,s)=>{const A=[s[1]*s[2],s[1]*s[2],s[0]*s[2],0,s[0]*s[1],s[0]*s[1]*.12],S=A.reduce((a,b)=>a+b);return(u,v,R)=>{let q=R()*S,f=0;while(f<5&&q>A[f])q-=A[f++];
  const ax=f>>1,sg=f%2?-1:1,o=[1,2,0].map(i=>(ax+i)%3),p=[0,0,0],n=[0,0,0];n[ax]=sg;p[ax]=sg/2;p[o[0]]=u-.5;p[o[1]]=v-.5;const r=N3(p.map((x,i)=>c[i]+x*s[i]),n);r.l=p;r.ax=ax;return r}};
const areaBox=s=>1.12*s[0]*s[1]+2*s[1]*s[2]+s[0]*s[2]; // 底は見えないので粒を置かず、裏は少しだけ
// 三角形の集まり
const tris=(F,c)=>{let s=0;F.forEach(f=>{const e=cross(f[1].map((x,i)=>x-f[0][i]),f[2].map((x,i)=>x-f[0][i]));let n=unit(e);const m=f[0].map((x,i)=>x+f[1][i]+f[2][i]);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(x=>-x);f.n=n;f.s=s+=Math.hypot(...e)});
  return(u,v,R)=>{const q=R()*s,f=F.find(f=>f.s>=q);if(u+v>1){u=1-u;v=1-v}const w=1-u-v,p=N3([0,1,2].map(i=>c[i]+f[0][i]*w+f[1][i]*u+f[2][i]*v),f.n);p.e=Math.min(u,v,w);p.t=f.t??1;return p}};

// 文字。線分までの距離で太さを決める
const GL={I:[.22,[[.11,0,.11,1]]],K:[.62,[[.08,0,.08,1],[.08,.42,.55,1],[.24,.58,.58,0]]],E:[.55,[[.08,0,.08,1],[.08,1,.5,1],[.08,.5,.46,.5],[.08,0,.5,0]]],L:[.52,[[.08,0,.08,1],[.08,0,.48,0]]],
  M:[.82,[[.08,0,.08,1],[.08,1,.41,.3],[.41,.3,.74,1],[.74,1,.74,0]]],C:[.66,Array.from({length:9},(_,i)=>[i,i+1].flatMap(j=>{const a=.75+j/9*4.78;return[.36+cos(a)*.28,.5+sin(a)*.5]}))],' ':[.3,[]]};
const word=(s,W,H)=>{const S=[];let x=0;for(const c of s){const[w,L]=GL[c];L.forEach(l=>S.push([l[0]+x,l[1],l[2]+x,l[3]]));x+=w+.14}x-=.14;const k=W/x;const G=S.map(l=>[l[0]*k-W/2,(l[1]-.5)*H,l[2]*k-W/2,(l[3]-.5)*H]);
  return(x,y)=>{for(const[a,b,c,d]of G){const X=c-a,Y=d-b,q=clamp(((x-a)*X+(y-b)*Y)/(X*X+Y*Y));if(Math.hypot(x-a-X*q,y-b-Y*q)<.034)return 1}return 0}};
const w1=word('ICKE MEL',1.5,.40),w2=word('IKKIMEL',1.5,.40);
// クッション。表と裏のどちらからも文字が読める
const cushionAt=(C,K)=>(u,v,R)=>{const p=cushion(u,v,R),q=N3([C[0]+p[0]*K,C[1]+(p[1]-1.12)*K,C[2]+p[2]*K],p.n);q.w=p.w;return q};
const cushion=(u,v,R)=>{const s=R()<.5?1:-1,x=u*2-1,y=v*2-1,X=x*(1-.07*(1-y*y))*1.0,Y=y*(1-.10*(1-x*x))*.52,q=sqrt((1-x**4)*(1-y**4)),z=.25*q;
  const nx=.25*2*x**3*(1-y**4)/(q+.12),ny=.25*2*y**3*(1-x**4)/(q+.12)/.52,p=N3([X,1.12+Y,s*z],unit([nx,ny,s*.9]));p.w=w1(X*s,Y)+2*w2(X*s,Y);return p};

// スピーカー。左右に3段ずつ積む
const CAB=[];for(const x of[-.74,.74])for(let j=0;j<3;j++)CAB.push([x,.30+j*.60,-.4]);
const cabs=CAB.map(c=>box(c,[.66,.58,.44]));
const cab=(u,v,R)=>cabs[floor(R()*6)](u,v,R);
const cone=(u,v,R)=>{const i=floor(R()*6),c=CAB[i],a=u*TAU,r=sqrt(v),cap=r<.3,d=r*.245,z=cap?.03*sqrt(1-(r/.3)**2)-.075:-.10*(1-r);const p=N3([c[0]+cos(a)*d,c[1],c[2]+.236+z],cap?unit([cos(a)*r*2,sin(a)*r*2,1]):unit([-cos(a)*.42,-sin(a)*.42,1]));p[1]+=sin(a)*d;p.r=r;return p};
const ring=(u,v,R)=>{const c=CAB[floor(R()*6)],a=u*TAU,b=v*PI;return N3([c[0]+cos(a)*(.255+.02*cos(b)),c[1]+sin(a)*(.255+.02*cos(b)),c[2]+.225+.028*sin(b)],unit([cos(a)*cos(b),sin(a)*cos(b),sin(b)]))};

// 張り子の大きなダイヤ
const dia=(()=>{const F=[],P=(r,y,k)=>[cos(k/8*TAU)*r,y,sin(k/8*TAU)*r],T=.56,G=1.0,yt=.46,yg=.13,yb=-.92,ad=(a,b,c,t)=>{const f=[a,b,c];f.t=t;F.push(f)};
  for(let k=0;k<8;k++){ad([0,yt,0],P(T,yt,k),P(T,yt,k+1),1.16);ad(P(T,yt,k),P(T,yt,k+1),P(G,yg,k+.5),1.02);ad(P(T,yt,k),P(G,yg,k-.5),P(G,yg,k+.5),k%2?.84:.93);ad(P(G,yg,k-.5),P(G,yg,k+.5),[0,yb,0],k%2?.78:1.0)}
  return tris(F,[0,1.42,-1.0])})();
// ラインストーンのマイク。斜めに置く
const mic=(O,A)=>{const X=unit(cross(A,[0,0,1])),Y=cross(A,X),lathe=(l0,l1,f)=>(u,v)=>{const a=u*TAU,L=mix(l0,l1,v),r=f(L),d=(f(L+.002)-f(L-.002))/.004,n=[0,1,2].map(i=>(X[i]*cos(a)+Y[i]*sin(a))-A[i]*d);return N3([0,1,2].map(i=>O[i]+A[i]*L+(X[i]*cos(a)+Y[i]*sin(a))*r),unit(n))};
  return[lathe(-.13,.09,L=>.017+.03*(L+.13)),lathe(.08,.165,L=>sqrt(Math.max(1e-6,.0018-(L-.125)**2)))]};

// 5つの角の立体の星
const starAt=(C,K)=>(u,v,R)=>{const p=star(u,v,R),q=N3([C[0]+p[0]*K,C[1]+(p[1]-1.55)*K,C[2]+p[2]*K],p.n);q.t=p.t;return q};
const star=(()=>{const F=[],P=(r,k)=>[sin(k/10*TAU)*r,cos(k/10*TAU)*r,0],Q=k=>P(k%2?.325:.78,k);for(const z of[.2,-.2])for(let k=0;k<10;k++){const f=[[0,0,z],Q(k),Q(k+1)];f.t=k%2?.94:1.06;F.push(f)}return tris(F,[0,1.55,0])})();
// ビル街。まん中は空けておく
const TW=[[-1.12,1.75,-1.5,.44],[-.72,1.0,-1.05,.34],[-.34,1.35,-2.0,.34],[.32,1.1,-1.8,.36],[.74,1.6,-1.6,.36],[1.14,1.0,-1.0,.42],[1.66,1.95,-1.3,.46]].map(([x,h,z,w])=>({f:box([x,h/2,z],[w,h,w]),a:areaBox([w,h,w]),h,w}));
const TS=TW.reduce((a,b)=>a+b.a,0);
const tower=(u,v,R)=>{let q=R()*TS,i=0;while(i<TW.length-1&&q>TW[i].a)q-=TW[i++].a;const b=TW[i],p=b.f(u,v,R),h=(p.l[1]+.5)*b.h,s=(p.ax===0?p.l[2]:p.l[0])*b.w,g=Math.min(abs((h*9)%1-.5)<.40?1:0,abs((s*14+99)%1-.5)<.40?1:0);p.g=g;p.i=i;p.s=.8+.3*((floor(h*9)*7+floor(s*14+99)*3+i*5)%5)/4;return p};

/* ---- 姿。r=まっすぐ立ったときの場所[横,高さ,前], f=体のどこか。lift=服の厚み。顔は作らない */
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],clamp(k)));
const skin=hex('#dcae92'),bare=()=>({c:skin});
const wr=(r,k=1)=>k*(sin(r[1]*62+r[0]*34+sin(r[2]*30)*2)*.5+sin(r[1]*131-r[0]*50+r[2]*60)*.25);

const h1=x=>{x=sin(x*127.1)*43758.5453;return x-floor(x)};
// 光る布: しわの向きで明るさが大きく変わる
const n3=(x,y,z)=>{const i=floor(x),j=floor(y),k=floor(z),e=t=>t*t*(3-2*t),a=e(x-i),b=e(y-j),c=e(z-k),g=(p,q,w)=>h1((i+p)*.731+(j+q)*1.377+(k+w)*2.113);let o=0;for(const p of[0,1])for(const q of[0,1])for(const w of[0,1])o+=g(p,q,w)*(p?a:1-a)*(q?b:1-b)*(w?c:1-c);return o};
const foil=(c,r,k=1)=>{const w=n3(r[0]*16+9,r[1]*9+3,r[2]*16+7),v=1-abs(2*n3(r[0]*26+w*4+9,r[1]*15-w*3+5,r[2]*26+3)-1);return tint(c,.62+k*(.75*v**3+.30*w))};
// ひょう柄。升目ごとに1つ、輪の形のぶち
const leo=(x,y,q=.034)=>{const i=floor(x/q),j=floor(y/q+(i%2)*.5),a=h1(i*7.1+j*3.3),dx=x-(i+.5+(a-.5)*.4)*q,dy=y-(j+.5-(i%2)*.5+(h1(a*9)-.5)*.4)*q,d=Math.hypot(dx,dy*(.8+.4*a))/q,w=Math.atan2(dy,dx)+a*6;return d<.17?hex('#a8703a'):d<.37&&sin(w*2)>-.62?hex('#2a1a12'):hex('#d9ab6c')};
const skinTop=(r,f,lo,hi)=>f.head<.5&&f.arm<.35&&r[1]>lo&&r[1]<hi&&abs(r[0])<.128-.5*Math.max(0,r[1]-1.33);
const dressed={
  // 「Bikini Grell」の表紙: ピンクのトップス、白いスカート、白い雪用ブーツ
  about:(r,f)=>{const y=r[1];if(f.hand>.2)return bare();if(skinTop(r,f,1.165,1.43))return{c:tint(hex('#f0389c'),y<1.177?.75:1),cloth:1,lift:.005+.0012*wr(r)};
    if(y<.33){const b=floor(y/.062)%2,st=abs(y/.062%1-.5)>.44;return{c:y<.03?hex('#8f939c'):tint(hex('#eceef2'),st?.68:b?1:.93),cloth:1,lift:.030+.012*sin(((y/.062)%1)*PI)+(y>.30?.008:0)}}
    if(y<1.03&&y>.80&&f.arm<.3)return{c:hex('#e9e6e2'),cloth:1,lift:.004};return bare()},
  // 「Keta und Krawall」の表紙: 銀のトップス、首の飾り、黒いパンツ
  keta:(r,f)=>{const[x,y,z]=r;if(f.hand>.2)return bare();if(skinTop(r,f,1.165,1.43))return{c:foil(hex('#c3c7cf'),r),cloth:1,lift:.005+.0014*wr(r)};
    if(f.head<.6&&f.arm<.3&&y>1.452&&y<1.492)return{c:tint(hex('#e8ebf2'),.7+.5*abs(sin(x*300)*sin(y*340))),cloth:0,lift:.006};
    if(f.arm<.4&&y<1.0){if(y<.085)return{c:y<.025?hex('#d8d8dd'):hex('#26242c'),cloth:1,lift:.010+.008*sm(.05,0,y)};return{c:hex('#25232b'),cloth:1,lift:.013+.034*sm(.88,.5,y)*sm(.06,.14,y)+.008*wr(r)}}return bare()},
  // 「Mütter」の表紙: ひょう柄のトップス、手袋、長いブーツ、赤いショートパンツ
  leo:(r,f)=>{const[x,y,z]=r;if(skinTop(r,f,1.165,1.43))return{c:leo(x+3,y+(z<0?2:0)),cloth:1,lift:.005};
    if((f.arm>.5||f.hand>.3)&&abs(x)>.40)return{c:leo(abs(x)+2,z*1.1+y*.8+4),cloth:1,lift:.003};
    if(f.arm<.4&&y<.665)return{c:y<.045?hex('#241812'):leo(Math.atan2(z,abs(x)-.09)*.055+3,y+1),cloth:1,lift:.006+.012*sm(.05,0,y)+.004*wr(r)};
    if(f.arm<.4&&y<1.035&&y>.755)return{c:tint(hex('#d3202c'),(y>1.02?.75:1)*(y<.767?.8:1)),cloth:1,lift:.006+.0015*wr(r)};return bare()},
  // POPPSTAR: 金。ジャケットのビキニは、金のボディスーツに置きかえた
  gold:(r,f)=>{const y=r[1];if(f.hand>.2)return bare();if(skinTop(r,f,1.03,1.43))return{c:foil(gold,r),cloth:1,lift:.005+.0016*wr(r)};
    if(f.arm<.4&&y<=1.04)return{c:y<.03?hex('#a8741c'):foil(y>.70?gold:hex('#f0b52e'),r,y>.70?1:.55),cloth:1,lift:.005+.003*wr(r)+.008*sm(.06,0,y)};return bare()}};
// 頭のまわりの場所と向き
const on=(H,x,y,z)=>add(add(add(H.c,H.r,x),H.u,y),H.f,z),dirs=(H,n)=>[0,1,2].map(i=>H.r[i]*n[0]+H.u[i]*n[1]+H.f[i]*n[2]);
const wire=(f,r)=>(u,v)=>{const p=f(v),q=f(v+.002),T=unit(q.map((x,i)=>x-p[i])),U=unit(cross(T,abs(T[1])>.9?[1,0,0]:[0,1,0])),V=cross(T,U),w=u*TAU,n=U.map((x,i)=>x*cos(w)+V[i]*sin(w));return N3(p.map((x,i)=>x+n[i]*r),n)};
// 一枚レンズの大きなサングラス
const shades=(H,c)=>[[.7,(u,v)=>{const x=(u*2-1),w=.074*x,Y=(v-.5)*.050*(1-.35*x**6)-.004*x*x+(abs(x)<.16?.006:0);return N3(on(H,w,Y-.004,.112-3.0*w*w),dirs(H,unit([x*.7,.1,1])))},c,30,.42],
  [.2,(u,v)=>{const s=u<.5?-1:1;return N3(on(H,s*mix(.074,.092,v),.010+(u*2%1-.5)*.010,mix(.094,-.01,v)),dirs(H,[s,0,.1]))},hex('#d9dbe2'),30,.3]];
const hoops=(H,s,r=.030)=>[.16,(u,v,R)=>{const g=R()<.5?-1:1;return wire(t=>on(H,g*.086,-.072-r+r*cos(t*TAU),-.012+r*sin(t*TAU)),.0028)(u,v)},hex('#f3c24c'),20,.3];
// 首と腰の鎖
const chain=(c,rx,rz,y,drop,col,r=.0026,w=.2)=>[w,wire(t=>{const a=t*TAU;return[c[0]+sin(a)*rx,c[1]+y-drop*Math.max(0,cos(a))**2+.0012*sin(t*500),c[2]+cos(a)*rz]},r),col,20,.3];
const mid=(a,b)=>a.map((v,i)=>(v+b[i])/2),neckAt=s=>mid(s.J['upperarm01.L'],s.J['upperarm01.R']);
const skirt=s=>{const c=s.J.root;return[2.0,(u,v)=>{const a=u*TAU,f=Math.asin(sin(a*17))/1.57,r=mix(.142,.262,Math.pow(v,.8))+.013*f*v;return N3([c[0]+cos(a)*r,1.035-.27*v,-.005+sin(a)*r*.84],unit([cos(a)-sin(a)*cos(a*17)*.55*v,.35,sin(a)+cos(a)*cos(a*17)*.55*v]))},(u,v)=>v<.06?hex('#cfd0d6'):tint(hex('#f6f4f1'),.8+.2*Math.asin(sin(u*TAU*17))/1.57),1,1.0,(u,v)=>v*.12]};

export const singer={
  name:'Ikkimel',faceless:1,hair:hex('#35211a'),brow:hex('#35211a'),iris:coal,label:'#e2a932',vinyl:'#6fb0d6',words:[],
  glsl:`
#define SPILL
float beat(float d){return exp(-fract(t*2.2-d)*4.5)*(1.-still);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(k>20.5&&k<24.5){
    // クッション: 右へなでると、文字の所だけ裏返る。1回目は ICKE MEL、2回目は IKKIMEL
    float s1=still>.5?1.:smoothstep(-.12,.12,mix(-1.3,1.4,smoothstep(-.26,-.04,h))-p.x-(r.x-.5)*.16),s2=smoothstep(-.12,.12,mix(-1.3,1.4,smoothstep(.03,.21,h))-p.x-(r.y-.5)*.16);
    float a=is(k,22.)||is(k,24.)?1.:0.,b=is(k,23.)||is(k,24.)?1.:0.;FL=mix(a*s1,b,s2);
  }
  else if(is(k,25.)){p.y+=.012*beat(0.)*p.y;}
  else if(is(k,26.)){p.z+=.055*beat(0.);p.y+=.012*beat(0.)*p.y;}
  else if(is(k,31.)){
    // 音の輪が床を走り、通った所が裏返る
    float d=length(p.xz-vec2(0.,-.3)),q=fract(t*.55-d*.55+h),w=smoothstep(0.,.08,q)*smoothstep(.34,.2,q);FL=w;p.y+=.06*w;}
  else if(is(k,27.)){float a=t*.28+h*2.6+vel*.5;p.z+=1.;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.z-=1.;p.y+=.03*sin(t*.8);
    FL=smoothstep(-.1,.1,mix(-1.,2.6,smoothstep(.0,.24,h))-p.y-(r.x-.5)*.2);}
  else if(is(k,32.)){float d=length(p.xz);FL=smoothstep(-.12,.12,mix(-.3,2.4,smoothstep(.0,.24,h))-d-(r.x-.5)*.25);}
  else if(is(k,29.)){float a=sin(t*.5)*.05+h*.16,o=sin(p.x*9.+t*1.7+p.y*7.);p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;c*=.94+.12*o;}
  else if(is(k,20.)){p.y*=still>.5?1.:mix(.72,1.,smoothstep(-.35,-.02,h));}
  else if(is(k,36.)){float w=sin(p.x*6.+t*1.1)+sin(p.z*9.-t*1.4);p.y+=w*.012;n=normalize(vec3(cos(p.x*6.+t*1.1)*.2,1.,.35));}
}`,
  looks:[
  { // 概要: スパンコールのクッション。名前の元の言葉 ICKE MEL が、なでると IKKIMEL になる
    body:dressed.about,cloth:{},hair:{curl:{w:4.6,size:.42}},hairC:v=>to(hex('#33201a'),hex('#6d4a38'),sm(.05,1,v)),
    props:(s,g)=>[[4.6,cushionAt(add(mid(s.J['finger3-1.L'],s.J['finger3-1.R']),[0,-.01,-.02]),.288),sky,p=>21+p.w,.62],skirt(s),...shades(s.head,hex('#e98a92')),chain(neckAt(s),.066,.066,.075,.03,silver,.005,.25),chain(neckAt(s),.085,.085,.055,.06,silver),[.7,flat(1.25,0),tint(sky,.42),30,1.1],[.06,dust(1.05),gold,7]]},
  { // 2023: 積んだスピーカー。低音で円すいが押し出され、床に音の輪が走る
    body:dressed.keta,cloth:{},hair:{curl:{w:4.6,size:.42}},hairC:v=>to(hex('#24150f'),hex('#4a2f22'),sm(.05,1,v)),
    props:(s,g)=>[...shades(s.head,hex('#23232b')),chain(neckAt(s),.062,.062,.080,.022,silver,.0085,.5),chain(neckAt(s),.074,.074,.066,.052,silver,.0055,.35),chain(neckAt(s),.080,.080,.06,.095,silver,.003),[4.2,cab,(u,v,p)=>abs(p.l[0])>.48&&p.ax!==0||abs(p.l[1])>.48&&p.ax!==1?tint(coal,2.1):coal,25,2.4],[1.5,cone,(u,v,p)=>p.r<.3?silver:p.r>.9?tint(silver,.5):tint(silver,.78),26,1.45],[.5,ring,silver,26,.7],[1.5,flat(1.6,.0,.5,-.1),tint(silver,.62),31,1.3],[.04,dust(1.05),silver,7]]},
  { // 2025: ピンクの張り子のダイヤと、ラインストーンのマイク。緑に裏返る
    body:dressed.leo,cloth:{},hair:{curl:{w:4.6,size:.42},tend:{w:.9,size:.34,spread:.0012,sway:.05,ribbon:.0028}},hairC:v=>to(hex('#38231a'),hex('#7a5238'),sm(.05,1,v)),
    props:(s,g)=>[[4.2,dia,(u,v,p)=>p.e<.02?tint(pink,1.2):tint(pink,p.t),27,2.2],...(()=>{const W=s.J['wrist.R'],F=s.J['finger3-1.R'],H=s.head,O=add(add(mid(W,F),unit(add(F,W,-1)),.045),H.f,.035),M=on(H,0,-.075,.13),[g1,h2]=mic(O,unit(add(M,O,-1)));return[[.5,g1,(u,v)=>(floor(u*24)+floor(v*30))%2?tint(green,1.25):green,28,.42],[.55,h2,(u,v)=>(floor(u*24)+floor(v*12))%2?white:silver,28,.42]]})(),[1.5,flat(1.5,0),tint(pink,.5),32,1.2],[.05,dust(1.05),pink,7]]},
  { // 2026: 金の星がビルの間から持ち上がる
    body:dressed.gold,cloth:{},hair:{curl:{w:4.6,size:.42}},hairC:v=>to(hex('#4a2618'),hex('#a05a34'),sm(.05,1,v)),
    props:(s,g)=>[hoops(s.head),[3.4,starAt(add(mid(s.J['finger3-1.L'],s.J['finger3-1.R']),[0,.40,.02]),.70),(u,v,p)=>tint(gold,p.t),29,1.6],[9,tower,(u,v,p)=>p.g?tint(p.i%3===1?white:sky,p.s*.62):tint(white,.9),20,2.7],[1.0,flat(1.5,0),(u,v)=>v>.95?white:tint(sky,.62),36,1.1],[.09,dust(1.05),gold,7]]}],
  // bk は、スパンコールの裏の色
  scenes:[
   {n:'Record',phone:1.42,c:'#3d7ea6',bk:'#e9b23c',cam:[[1,3.95,1.45,0]],key:1.05,amb:.24,sp:1.0,rim:'#ffe2a0',fl:0},
   {n:'About',phone:1.38,c:'#38789f',bk:'#ffbe3a',cam:[[.98,3.75,1.3,0],[1.0,4.3,1.3,.22]],amb:.32,sp:.55,rim:'#ffe2a0',fl:.5},
   {n:'2023',phone:1.5,c:'#5b4a9c',bk:'#b07bff',cam:[[1.0,4.2,1.35,.0],[1.0,4.9,1.6,-.28]],amb:.34,sp:.9,rim:'#c9b0ff',fl:.5},
   {n:'2025',phone:1.5,c:'#b04a79',bk:'#5ccf52',cam:[[1.0,4.2,1.3,0],[1.05,4.6,1.4,.25]],amb:.34,sp:.8,rim:'#ffd0e2',fl:.4},
   {n:'2026',phone:1.45,c:'#5fa5cc',bk:'#dff2fb',cam:[[1.44,5.9,1.1,0],[1.42,6.3,.9,-.16]],key:1.12,amb:.36,sp:1.1,rim:'#fff0c4',fl:.3},
   {n:'Record',phone:1.42,c:'#3d7ea6',bk:'#e9b23c',cam:[[1,3.95,1.45,0]],key:1.05,amb:.24,sp:1.0,rim:'#ffe2a0',fl:0}],
};
