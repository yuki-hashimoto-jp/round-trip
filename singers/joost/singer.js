// Joostだけの部分: 色、場面の小物、動き。姿(アバター)は figure.js と data.js
import {FIG} from './data.js';
import {hex,tint,mix,clamp,sm,unit,N3,dust,G1,G2,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI,max,min,hypot,sign,pow}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const blue=hex('#1746d6'),gold=hex('#ffcc1f'),white=hex('#f2f1ed'),steel=hex('#b9bcc6'),dark=hex('#34313b'),violet=hex('#3a2cf0');

/* 種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。38と39は、2つの場面で同じ粒を使う音楽プレーヤー。動きは下の glsl の act */
const flat=(c,rx,rz,y)=>(u,v)=>{const a=u*TAU,d=sqrt(v);return N3([c[0]+cos(a)*d*rx,y,c[1]+sin(a)*d*rz],[0,1,0])};
const ball=(c,r,ky=1,kz=1)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU;return N3([c[0]+cos(a)*q*r,c[1]+y*r*ky,c[2]+sin(a)*q*r*kz],unit([cos(a)*q,y/ky,sin(a)*q/kz]))};
// 2点を結ぶ管(太さは端から端へ変わる)
const rod=(a,b,r0,r1=r0)=>{const d=unit(b.map((x,i)=>x-a[i])),e=unit(abs(d[1])>.9?[0,-d[2],d[1]]:[-d[2],0,d[0]]),g=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];
  return(u,v)=>{const t=u*TAU,r=mix(r0,r1,v),n=e.map((x,i)=>x*cos(t)+g[i]*sin(t));return N3(a.map((x,i)=>mix(x,b[i],v)+n[i]*r),n)}};
// 曲線にそった管。f(t)=中心
const cord=(f,r)=>(u,v)=>{const p=f(u),q=f(u+.002);return rod(p,q,r)(v,0)};
const pick=(...L)=>(u,v,R)=>{const q=R()*L.length|0,p=L[q](u,v,R);p.id=q;return p};

/* 音楽プレーヤー。前、後ろ、ふちの割合をそろえ、2つの形の間で粒が自然に移る */
const slab=(hx,hy,hz,r)=>{const sx=hx-r,sy=hy-r,P=[2*sy,PI/2*r,2*sx,PI/2*r,2*sy,PI/2*r,2*sx,PI/2*r],S=P.reduce((a,b)=>a+b,0);
  return(u,v,w)=>{if(w<.78){const f=w<.62?1:-1,y=(v*2-1)*hy,o=max(0,abs(y)-sy),e=sx+sqrt(max(0,r*r-o*o));return N3([(u*2-1)*e*f,y,hz*f],[0,0,f])}
    let q=u*S,i=0;while(i<7&&q>P[i])q-=P[i++];const c=i>>1,a=i%2?q/r:0,k=[[1,-1],[1,1],[-1,1],[-1,-1]],th=c*PI/2;let x,y;
    if(i%2){const m=k[(c+1)%4];x=m[0]*sx+cos(th+a)*r;y=m[1]*sy+sin(th+a)*r}else{const m=k[c];x=m[0]*sx+cos(th)*r+(c===1?-q:c===3?q:0);y=m[1]*sy+sin(th)*r+(c===0?q:c===2?-q:0)}
    return N3([x,y,(v*2-1)*hz],[cos(th+a),sin(th+a),0])}};
const nano=slab(.33,.66,.05,.05),nanoC=p=>{const[x,y,z]=p,body=to(hex('#3a2bb4'),hex('#2f7bff'),clamp(y*.7+.5));if(z<.049||p.n[2]<.5)return tint(body,1);
  const d=hypot(x,y+.31);if(d<.215)return d<.075?tint(body,.55):white;
  if(abs(x)<.265&&y>-.02&&y<.58){if(y>.50)return hex('#39c6f0');const r=(.49-y)/.075,i=floor(r),f=r-i;return i<6&&f>.32&&f<.72&&x>-.22&&x<-.22+[.27,.2,.3,.24,.18,.34][i]?hex('#1b2a55'):hex('#e6f6ff')}
  return body};
const stick=slab(.86,.215,.1,.2149),stickC=p=>{const[x,y,z]=p;if(p.n[2]<.5)return abs(x-.5)<.012?hex('#121016'):dark;
  if(abs(x)<.34&&abs(y)<.1)return violet;const e=hypot(x/.52,y/.175);if(e<1)return hex('#131118');if(e<1.05)return hex('#8f8b9c');
  const d=hypot(x+.68,y);if(d<.105)return d<.05?dark:hex('#dcd8e2');return abs(x-.6)<.012?hex('#121016'):dark};

/* 風車: 8角の胴、丸い頭、4枚の羽根 */
const MZ=-.12,oct=(a,r)=>{const s=PI/4,b=((a%s)+s)%s-s/2;return r*cos(s/2)/cos(b)};
const tower=(u,v)=>{const a=u*TAU,y=mix(.06,1.36,v),r=oct(a,mix(.47,.22,pow(v,.8))),m=(floor(a/(PI/4))+.5)*PI/4;const p=N3([cos(a)*r,y,sin(a)*r+MZ],unit([cos(m),.18,sin(m)]));p.a=a;p.m=((a/(PI/4))%1);return p};
const towerC=(u,v,p)=>{const y=p[1],f=floor(p.a/(PI/4)),e=min(p.m,1-p.m);if(y<.34)return p[2]>.1&&abs(p[0])<.075&&y<.29?hex('#1746d6'):(floor(y*34)%2?floor(p.m*9)%2:floor(p.m*9+.5)%2)?hex('#a2543c'):hex('#8a432f');
  if(e<.045||y<.38)return white;if(abs(p.m-.5)<.13&&(abs(y-.72)<.055||abs(y-1.06)<.045)&&f%2)return hex('#ffd77a');return tint(hex('#4b6b58'),.85+.22*sin(y*88))};
const cap=(u,v)=>{const p=ball([0,1.36,MZ],.27,.72,1.12)(u,v*.5);return p};
const HUB=[0,1.42,.24],sail=(u,v,R)=>{const i=floor(R()*4)*PI/2,q=R();let x,y; // 1枚は、柱と格子と帆
  if(q<.22){x=(R()-.5)*.028;y=v*.98}else if(q<.62){const row=floor(u*13);if(R()<.6){y=.17+row*.0655;x=.02+v*.19}else{x=.02+floor(u*4)*.0633;y=.17+v*.79}}else{x=.03+u*.115;y=.18+v*.77}
  const c=cos(i),s=sin(i),p=N3([x*c-y*s,x*s+y*c,(q<.62?.012:0)],[0,0,1]);p.q=q;return p};

/* 青と黄色の、ふわふわの鳥。原点は足もと */
const fur=(f,l)=>(u,v,R)=>{const p=f(u,v,R),k=pow(R(),1.6)*l,n=p.n,g=N3([p[0]+n[0]*k+sin(p[1]*40)*.008,p[1]+n[1]*k-k*.35,p[2]+n[2]*k],n);g.k=k/l;return g};
const egg=(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU,r=.31*(1+.18*sm(.2,-.8,y));return N3([cos(a)*q*r,.86+y*.52,sin(a)*q*r*.92],unit([cos(a)*q,y*.6,sin(a)*q]))};
const birdC=(u,v,p)=>{const b=p[2]>.05&&hypot(p[0]/.23,(p[1]-.66)/.30)<1;return tint(b?gold:hex('#2a66ff'),.62+.5*p.k)};
const wingB=(u,v,R)=>{const s=R()<.5?-1:1,p=ball([.40,.86,0],.10,2.5,1)(u,v),k=pow(R(),1.6)*.06;const g=N3([s*(p[0]+p.n[0]*k),p[1]+p.n[1]*k-k*.4,p[2]+p.n[2]*k],[s*p.n[0],p.n[1],p.n[2]]);g.k=k/.06;return g};
const tuft=(u,v,R)=>{const i=floor(R()*5)-2,t=v,a=i*.3,L=.24*t;return N3([sin(a)*L+(u-.5)*.05*(1-t),1.36+cos(a)*L,(R()-.5)*.05*(1-t)],[sin(a)*.4,.5,.8])};
const beak=(u,v)=>{const a=u*TAU,r=.095*(1-v);return N3([cos(a)*r*1.15,1.06+sin(a)*r*.75-.03*v,.275+v*.2],unit([cos(a),sin(a),.5]))};
const eye=(u,v,R)=>{const s=R()<.5?-1:1,p=ball([s*.115,1.20,.235],.068)(u,v);p.e=p.n[2]>.5&&hypot(p.n[0]+s*.22,p.n[1]+.05)<.5;return p};
const leg=(u,v,R)=>{const s=R()<.5?-1:1,q=R();if(q<.45)return rod([s*.13,.03,.02],[s*.13,.40,0],.026)(u,v);const t=(floor(R()*3)-1)*.55,L=.17*v;return N3([s*.13+sin(t)*L+(u-.5)*.045,.03+.012*sin(u*PI),.02+cos(t)*L],[0,1,.3])};
// 12個の星の輪
const halo=(u,v,R)=>{const i=floor(R()*12),a=i/12*TAU,j=floor(u*10),w=u*10-j,P=q=>{const g=PI/2+q*PI/5,l=q%2?.054:.135;return[cos(g)*l,sin(g)*l]},A=P(j),B=P(j+1),k=sqrt(v);
  return N3([cos(a)*1.17+mix(A[0],B[0],w)*k,1.12+sin(a)*1.17+mix(A[1],B[1],w)*k,-.45],[0,0,1])};

/* 小さな舞台: 青いベルベットの背景、木の床、足もとの電球 */
const fold=x=>.05*sin(x*23+sin(x*5)*1.5)+.018*sin(x*57);
const velvet=(u,v)=>{const x=(u*2-1)*1.1,y=mix(.14,2.45,v),d=(fold(x+.004)-fold(x-.004))/.008;const p=N3([x,y,-.62+fold(x)],unit([-d,0,1]));p.f=fold(x);return p};
const deck=(u,v)=>{const p=flat([0,-.02],1.12,.72,.14)(u,v);return p},deckC=(u,v,p)=>{const w=p[0]*8.5,i=floor(w);return w-i<.05?hex('#1c120e'):tint(hex('#8a5a3c'),.62+.25*((i*G1%1+1)%1)+.08*sin(p[2]*50+i*3))};
const skirt=(u,v)=>{const a=u*PI;return N3([cos(a)*1.12,mix(.0,.14,v),-.02+sin(a)*.72],unit([cos(a),0,sin(a)*1.5]))};
const lamps=(u,v,R)=>{const i=floor(R()*11),a=(i+.5)/11*PI;return ball([cos(a)*1.06,.185,-.02+sin(a)*.67],.045)(u,v)};
// 有線のイヤホン: 両耳から胸で1本になり、後ろのプレーヤーへ
const H2=FIG[2],EAR=q=>H2.hc.map((v,i)=>v+H2.r[i]*.094*q-(i===1?.012:0)),bez=(...P)=>t=>{let L=P;while(L.length>1)L=L.slice(1).map((b,i)=>b.map((v,k)=>mix(L[i][k],v,t)));return L[0]},JT=[.02,1.20,.24];
const wires=pick(cord(bez(EAR(1),[.16,1.45,.28],JT),.010),cord(bez(EAR(-1),[-.16,1.45,.28],JT),.010),cord(bez(JT,[.22,1.02,.36],[.80,.98,.10],[.70,1.74,-.50]),.012));
const buds=pick(ball(EAR(1),.024),ball(EAR(-1),.024));

const MAN1=[0,.14,.02],GRIP=FIG[1].J['finger3-1.R'].map((v,i)=>v+MAN1[i]+[.03,.085,.045][i]);
const HIP=H2.J['upperleg01.L'],KNEE=H2.J['lowerleg01.L'],v3=a=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`;
export const singer={
  name:'Joost',label:'#ffcc1f',vinyl:'#2f55ff',words:[],
  glsl:`
#define BLOCKS
const vec3 HIPJ=${v3(HIP)},KNEE=${v3(KNEE)};
// 足踏みの進み具合。スクロールするほど速くなり、止めるとその姿勢で止まる
float beat(float h){return 3.14159*(8.*h+6.*h*h+.38);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(is(k,31.)){float a=t*.22+h*3.4+vel*.5;p.xy=R(-a)*p.xy;p+=vec3(0.,1.42,.24);}
  else if(is(k,36.)){p.y+=.012*sin(p.x*9.+t*1.3)+.008*sin(p.z*17.-t);c*=.8+.5*smoothstep(.6,1.,sin(p.z*38.+p.x*6.+sin(p.x*13.)+t*.8));}
  else if(is(k,32.)){float a=h*1.3+t*.04;p.y-=1.12;p.xy=R(a)*p.xy;p.y+=1.12;c*=1.25;}
  else if(k>21.5&&k<24.5){
    float f=beat(h*.55),s=sin(f),l=p.x<0.?-1.:1.;
    if(is(k,24.)){float u=max(0.,s*l);p.y+=u*.13;p.z+=u*.12;}
    else{if(is(k,22.)){vec2 q=vec2(abs(p.x)-.30,p.y-1.06);q=R(-(.25+.95*abs(s)+.08*sin(t*2.)))*q;p.x=l*(q.x+.30);p.y=q.y+1.06;}
      p.xy=R(s*.13)*p.xy;n.xy=R(s*.13)*n.xy;p.y+=.05*abs(cos(f))+.008*sin(t*1.7);}
    p.x+=.50;}
  else if(is(k,37.)){p.z+=.012*sin(p.x*6.+t*.8)*(1.2-p.y*.4);}
  else if(is(k,27.)){c*=1.3+1.3*pow(.5+.5*sin(atan(p.z,p.x)*7.-t*1.6-h*9.),3.);}
  else if(is(k,38.)){bool on=abs(p.x)<.265&&p.y>-.02&&p.y<.58&&p.z>.049&&n.z>.5;if(on)c*=1.45+.08*sin(t*2.);
    float a=-.12;p*=.19;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.xy=R(-.10)*p.xy;p+=${v3(GRIP)};}
  else if(is(k,39.)){float f=beat(h);
    if(abs(p.x)<.34&&abs(p.y)<.1&&n.z>.5){float i=floor((p.x+.34)/.0486),q=.02+.15*abs(sin(i*2.1+f*.5+i*i))*(.55+.45*abs(cos(f)));c=p.y+.09<q&&fract((p.x+.34)/.0486)<.7?vec3(.92,.94,1.)*1.2:c*1.25;}
    float a=.18*sin(f*.5);p*=.86;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.xy=R(-.33)*p.xy;n.xy=R(-.33)*n.xy;p.y+=1.52+.05*abs(cos(f));p.z-=.55;}
  else if(k>39.5&&k<42.5){ // 踊る本人。足は、つけ根とひざの2か所で曲げる
    float f=beat(h),y0=p.y;
    if(k>40.5){float s=is(k,41.)?1.:-1.,u=max(0.,s*sin(f)),g=1.75*u*smoothstep(KNEE.y+.07,KNEE.y-.07,y0),q=1.05*u*smoothstep(HIPJ.y+.06,HIPJ.y-.12,y0);
      p.yz-=KNEE.yz;p.yz=R(g)*p.yz;n.yz=R(g)*n.yz;p.yz+=KNEE.yz-HIPJ.yz;p.yz=R(-q)*p.yz;n.yz=R(-q)*n.yz;p.yz+=HIPJ.yz;}
    p.y-=.035*abs(cos(f))*smoothstep(.1,.9,y0);p.x+=.03*sin(f)*smoothstep(.5,1.7,y0);}
  else if(is(k,35.)){float b=fract(beat(h)/3.14159),d=length(p.xz-vec2(0.,.15)),w=exp(-pow((d-b*1.25)*8.,2.))*(1.-b);p.y+=.16*w;c*=1.+2.2*w;}
}`,
  looks:[
  { // 概要: 風車と水辺
    props:()=>[[3.4,tower,towerC,20,1.1],[.9,cap,hex('#5a3b2c'),20,1.1],[.1,ball([0,1.42,.21],.05),steel,20,.7],[2.1,sail,(u,v,p)=>p.q<.22?hex('#7a4b34'):p.q<.62?white:hex('#2f5cf0'),31,.75],
      [1.2,flat([0,-.1],.92,.62,.05),(u,v,p)=>tint(hex('#4f8a3c'),.7+.4*sin(p[0]*37+p[2]*51)**2),29,1.2],[.25,(u,v)=>{const a=u*TAU;return N3([cos(a)*.92,mix(-.03,.05,v),-.1+sin(a)*.62],[cos(a),0,sin(a)])},hex('#3a2a20'),20,1],
      [1.5,flat([0,-.1],1.5,1.05,-.03),hex('#2c5fd0'),36,1.0],[.05,dust(1.2),white,7]]},
  { // 2024: 本人、青と黄色の鳥、12個の星
    man:{at:[-.44,0,.05],kind:()=>28},
    props:()=>[[3.6,fur(egg,.075),birdC,23,1.35],[.7,wingB,(u,v,p)=>tint(hex('#1c4fe0'),.65+.5*p.k),22,1.3],[.16,tuft,gold,23,.8],[.16,beak,hex('#ff9d1f'),23,.8],[.3,eye,(u,v,p)=>p.e?hex('#0c0c12'):hex('#ffffff'),23,.8],[.32,leg,hex('#ff9d1f'),24,.8],
      [1.1,halo,gold,32,.95],[.7,flat([0,0],1.25,.8,.0),(u,v)=>v>.955?gold:hex('#16266e'),33,1.0],[.05,dust(1.1),gold,7]]},
  { // 2026: 小さな舞台と、光る音楽プレーヤー
    keep:[nano,nanoC,38,.34],man:{at:MAN1,kind:()=>28},
    props:()=>[[3.0,velvet,(u,v,p)=>tint(hex('#1c37b8'),.42+.75*sm(-.05,.055,p.f)),37,1.6],[1.7,deck,deckC,29,1.25],[.4,skirt,hex('#24398f'),20,1.1],[.25,lamps,hex('#ffe2a0'),27,.9],[.03,dust(.9),hex('#bcd2ff'),7]]},
  { // 2026: 棒の形のMP3プレーヤー、イヤホン、踊る靴
    keep:[stick,stickC,39,1.25],man:{at:[0,0,0],bare:1,kind:(x,y)=>y>HIP[1]+.06?40:x>0?41:42},
    props:()=>[[.9,wires,white,40,.9],[.25,buds,white,40,.8],
      [1.7,flat([0,0],1.3,.9,.0),(u,v)=>to(hex('#6e63d8'),hex('#2a2470'),v),35,1.1]]}],
  /* q=普段のます目の大きさ(0なら細かい粒のまま)、block=次へ移るときのます目 */
  scenes:[
   {n:'Record',phone:1.42,c:'#1b34b8',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ffd84a',fl:0,block:.055},
   {n:'About',phone:1.5,c:'#3f6f9c',cam:[[1.12,4.5,1.35,.28],[1.12,4.9,1.2,.5]],amb:.34,rim:'#cfe4ff',fl:0,block:.07},
   {n:'2024',phone:1.5,c:'#1a3fd0',cam:[[1.08,4.9,1.25,0],[1.08,5.2,1.1,-.2]],key:1.05,amb:.36,sp:.1,rim:'#ffe27a',block:.085},
   {n:'Jan 2026',phone:1.42,c:'#0f2390',cam:[[1.08,4.7,1.45,-.1],[1.1,4.1,1.3,0]],key:1.05,amb:.40,sp:.10,rim:'#7fb0ff',block:.1},
   {n:'Jul 2026',phone:1.42,c:'#6a5fb8',cam:[[.98,4.3,1.35,0],[.95,4.7,1.2,.2]],key:1.05,amb:.42,sp:.1,rim:'#c8c0ff',fl:.4,q:.019,block:.1},
   {n:'Record',phone:1.42,c:'#1b34b8',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ffd84a',fl:0}],
};
