// Earth, Wind & Fireだけの部分: 色、場面の小物、動き。3人の姿は band.js
import {G1,G2,hex,tint,mix,clamp,sm,unit,N3,TAU} from '../parts.js';import {band} from './band.js';
const {sin,cos,abs,sqrt,floor,hypot,PI,atan2,exp,max,min}=Math;
const gold=hex('#e2a62c'),white=hex('#f2f1ed'),wood=hex('#a8683a'),silver=hex('#cfd3da');
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],clamp(k)));

/* 金のメダル。盤の粒がその場で浮き彫りになる。太陽と翼の古い組み合わせを、丸と羽根の形だけで作った */
const relief=(x,y)=>{const r=hypot(x,y),a=atan2(y,x);let h=0;
  h+=.030*sm(.93,.95,r);h+=.018*sm(.022,.0,abs(r-.70));
  const n=9,q=((a-PI/2)/TAU*n%1+1.5)%1-.5,dx=q*TAU/n*.815;h+=.035*sqrt(max(0,1-(dx*dx+(r-.815)**2)/.0030)); // 縁の玉は9つ
  const sr=hypot(x,y-.20)/.155;h+=.085*sqrt(max(0,1-sr*sr));h+=.02*sm(.02,.0,abs(hypot(x,y-.20)-.185));
  const X=abs(x)-.07,Y=y-.16,wr=hypot(X,Y),wa=atan2(Y,X);
  if(X>0&&wa>-1.35&&wa<.55&&sr>1.25){const len=mix(.30,.56,sm(-1.35,.35,wa)),t=wr/len;if(t<1){const lay=t<.42?0:t<.70?1:2,f=((wa+1.35)*[9,11,13][lay]/1.9)%1;h+=(.052-.011*lay)*sqrt(max(0,1-(2*f-1)**2))*sm(1,.95,t)+.012*(1-t)}}
  if(abs(x)<.10&&y<.05&&y>-.52){const f=((x+.10)/.20*3)%1,w=.05+.10*sm(.05,-.5,y);if(abs(x)<w)h+=.034*sqrt(max(0,1-(2*f-1)**2))}
  return h};
const medal=(u,v,R,i,[x,z])=>{const q=hypot(x,z),r=sqrt(max(0,(q*q-.0025)/.9975)),X=x/q*r,Y=-z/q*r,e=.004,h=relief(X,Y),gx=(relief(X+e,Y)-h)/e,gy=(relief(X,Y+e)-h)/e,a=atan2(Y,X);
  const p=N3([X,h,-Y],unit([-gx*1.1,1,gy*1.1]));let k=.92+h*4.2-min(.42,(abs(gx)+abs(gy))*.22);if(r>.955)k*=sin(a*150)>0?1.12:.62;p.col=tint(gold,k);return p};
// 土、風、火の3つの流れ。p=[流れの中の場所, 太さの方向, 番号]
const flow=(u,v,R,i)=>{const j=i%3,w=sqrt(R())*(j===1?.085:.06),a=R()*TAU,p=N3([u*TAU,cos(a)*w,sin(a)*w],[0,0,1]),b=R();p.sway=j*80/255;
  p.col=j===0?tint(b<.5?hex('#8a5a36'):hex('#5f7a3e'),.7+.6*R()):j===1?tint(hex('#cfe4f2'),.65+.4*b):to(hex('#ff5a1e'),hex('#ffc53d'),b*b);p.size=[1.25,.55,.95][j]*(.6+.7*R());return p};

const faces=(c,s,f)=>{const [w,h,d]=s,A=[w*h,w*h,d*h,d*h,w*d,w*d],S=A.reduce((a,b)=>a+b),C=[0,0,0,0,0,0];return(u,v,R,i)=>{let t=R()*S,k=0;while(k<5&&t>A[k])t-=A[k++];const m=++C[k],a=(m*G1)%1-.5,b=(m*G2)%1-.5,g=k%2?-1:1;
  const p=k<2?N3([a*w,b*h,g*d/2],[0,0,g]):k<4?N3([g*w/2,b*h,a*d],[g,0,0]):N3([a*w,g*h/2,b*d],[0,g,0]);p.col=f&&f(...p,k,R);for(let i=0;i<3;i++)p[i]+=c[i];return p}};
const tube=(a,b,r,col)=>(u,v)=>{const d=unit(b.map((q,i)=>q-a[i])),s=abs(d[1])>.9?[1,0,0]:[0,1,0],x=unit([d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]]),y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],h=u*TAU,m=x.map((q,i)=>q*cos(h)+y[i]*sin(h)),p=N3(a.map((q,i)=>mix(q,b[i],v)+m[i]*r),m);if(col)p.col=col;return p};
const flat=(r,y,col,q=.5)=>(u,v,R)=>{const a=u*TAU,d=r*v**q,p=N3([cos(a)*d,y,sin(a)*d],[0,1,0]);if(col)p.col=col(d/r,a,R);return p};
const rim=(c,r,h,col)=>(u,v)=>{const a=u*TAU,p=N3([c[0]+cos(a)*r,c[1]+v*h,c[2]+sin(a)*r],[cos(a),0,sin(a)]);if(col)p.col=col(a,v);return p};
const top=(c,r,col)=>(u,v)=>{const a=u*TAU,d=r*sqrt(v),p=N3([c[0]+cos(a)*d,c[1],c[2]+sin(a)*d],[0,1,0]);if(col)p.col=col(d/r,a);return p};

/* カリンバ。座標は本体の中心から。揺れと向きは glsl の kal */
const KW=1.02,KH=1.16,KD=.20,HO=[0,-.27];
const grain=(x,y,z,k,R)=>{const g=.82+.16*sin(x*46+sin(y*4+x*3)*2.4)+.10*sin(x*131+y*2);let c=tint(wood,g*(k<2?1:.62));
  if(k===0){const d=hypot(x-HO[0],y-HO[1]);if(d<.125)c=tint(hex('#1a0f0a'),1);else if(d<.150)c=hex('#f0d9a8');const e=min(KW/2-abs(x),KH/2-abs(y));if(abs(e-.045)<.007)c=hex('#f0d9a8')}return c};
const TN=9,TL=[.34,.41,.48,.55,.61,.57,.50,.43,.36];
const tine=(u,v,R,i)=>{const j=i%TN,x=(j-(TN-1)/2)*.094,L=TL[j],w=.027*(v>.9?1.15:1),back=R()<.12,a=(u-.5)*2,p=N3([x+a*w,.50-v*L,KD/2+.055+.02*(1-a*a)+.035*sm(0,1,v)],unit([a*.9,0,back?-1:1]));p.sway=j*20/255;p.col=tint(hex('#dfeaff'),v>.9?1.1:.86);return p};
// 音の輪: 穴から広がる。p=[角度, 輪の番号と位置, 太さ]
const waves=(u,v,R,i)=>{const j=i%5,p=N3([u*TAU,j/5,(R()-.5)],[0,0,1]);p.col=[white,hex('#5f78e0'),white,hex('#e0543a'),white][j];p.size=.5+.5*R();return p};

/* 空飛ぶピラミッド。p=[面の横, 面の高さ, 面の番号]。形は glsl の pyr */
const pyr=(u,v,R,i)=>{const f=i%4,m=floor(i/4)+1,y=1-sqrt(1-((m*G2)%1)*.9999),x=(((m*G1)%1)*2-1)*(1-y),N=15,row=floor(y*N),fy=(y*N)%1,bx=((x*7+row*.5)%1+1)%1;
  const j=fy<.10||bx<.035,p=N3([x,y,f],[0,0,1]);p.col=tint(to(hex('#d8932a'),hex('#ffd977'),y*1.1),j?.45:.82+.25*((row*7+floor(x*7+row*.5+20)*13)%5)/5);return p};
const PB=.62,PH=.78,PY=1.50,PZ=-.40; // ピラミッドの底の幅の半分、高さ、底の高さ、奥行き
const KS=.27,KP=[0,1.03,.515]; // 1975: 手の中のカリンバの大きさと場所
const ray=(u,v,R,i)=>{const j=i%8,a=j/8*TAU,l=(j%2?.13:j%4?.24:.36)*v*v,p=N3([cos(a)*l,sin(a)*l,(R()-.5)*.01],[0,0,1]);p.size=mix(1.3,.25,v);p.col=to(white,hex('#ffe39a'),v);return p};
const spots=[[-.66,.12],[0,.30],[.66,.12]]; // 3人が立つ場所
const cone=(u,v,R)=>{const y=mix(.16,PY,R()),w=mix(1.0,.60,y/PY),p=N3([(u*2-1)*w,y,(v*2-1)*w*.7],[0,0,1]);p.size=.25+.4*R();p.col=tint(hex('#ffdf9a'),.35+.5*(y/PY)*R());return p};
const beams=(u,v,R,i)=>{const j=i%6,s=(j-2.5)/2.5,t=R(),a=R()*TAU,r=mix(.02,.17,t)*sqrt(R()),p=N3([s*1.25+(-s*.9)*t+cos(a)*r,mix(2.35,.03,t),-1.0+sin(a)*r+.35*t],[0,0,1]);p.size=.3+.45*R();p.col=tint(hex('#4a62ff'),mix(1,.25,t));return p};

/* 虹。盤の輪を半分に開いた形。p=[角度の2倍, 半径] */
const HUE=['#2f8f3a','#9ccf3a','#f2d23c','#f08a2c','#c2402c','#8e2fc0','#5a3cf0'].map(hex);
const arch=(u,v,R,i,[x,z])=>{const r=sqrt(.30+.70*(x*x+z*z)),a=(-atan2(z,x)+TAU)%TAU,q=clamp((r-.55)/.45)*6.999,k=floor(q),p=N3([a,r,0],[0,0,1]);p.col=to(HUE[k],HUE[min(6,k+1)],q-k);return p};
const bars=(u,v,R,i)=>{const s=i%2?1:-1,j=floor(R()*3),t=R()**1.35,w=(v-.5)*.10,X=s*(t*1.25),Y=2.42-t*1.02-j*.17+w,p=N3([X,Y,-.85],[0,0,1]),g=1-abs(2*v-1);p.col=tint(to(hex('#c23a1c'),hex('#ffb07a'),g*g),1-.15*j);p.size=.95*(1-.5*t);return p};
// スパンコール: 台の上で渦になって上がる。p=[中の場所x, y, 番号]
const NS=150;const seq=(u,v,R,i)=>{const a=u*TAU,r=sqrt(v),p=N3([cos(a)*r,sin(a)*r,i%NS],[0,0,1]);p.col=(i%NS)%3?silver:hex('#e6bd62');return p};

export const singer={
  name:'Earth, Wind & Fire',label:'#c22a1c',vinyl:'#e2a62c',words:[],
  glsl:`
vec2 ro(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
float hsh(float x){return fract(sin(x*78.233+1.7)*43758.5453);}
// 金に見せる照明
vec3 shine(vec3 p,vec3 n){vec3 q=(modelMatrix*vec4(p,1.)).xyz,V=normalize(cameraPosition-q),N=normalize(mat3(modelMatrix)*n);if(dot(N,V)<0.)N=-N;vec3 r=reflect(-V,N);
  float s=smoothstep(.55,.90,dot(r,normalize(vec3(-.5,.6,.6))))*1.1+smoothstep(.75,.96,dot(r,normalize(vec3(.7,.2,.65))))*.7+smoothstep(.88,.97,dot(r,normalize(vec3(-.1,-.4,.9))))*.35;s+=.75*pow(max(0.,dot(r,normalize(vec3(-.12,.22,.95)))),9.);return vec3(.50,.45,.42)+vec3(1.,.95,.86)*s;}
void kal(inout vec3 p,inout vec3 n,float h){float a=-.30+.03*sin(t*.7);p.yz=ro(p.yz,a);n.yz=ro(n.yz,a);a=.05*sin(t*.5);p.xz=ro(p.xz,-a);n.xz=ro(n.xz,-a);a=.02*sin(t*.6+1.);p.xy=ro(p.xy,a);n.xy=ro(n.xy,a);p=p*${KS}+vec3(${KP.map(v=>v.toFixed(3))});}
vec3 rain(float fi,float r){return (tilt*vec4(cos(fi)*r,0.,-sin(fi)*r,1.)).xyz;}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r,float s,inout float em){
  float id=floor(s*255.+.5);
  if(is(k,40.)){p.xz=R(sa)*p.xz;n.xz=R(sa)*n.xz;p=(tilt*vec4(p,1.)).xyz;n=normalize(mat3(tilt)*n);c*=shine(p,n);em=.9;}
  else if(is(k,41.)){float j=floor(id/80.+.5),a=p.x-t*(.22+.10*j)-h*(3.+j),w=.55+.45*sin(p.x*2.+j*2.);vec2 o=p.yz*w;
    float rr=.97+.05*sin(p.x*3.+t*.8)+o.x;vec3 q=vec3(cos(a)*rr,o.y+.035*sin(p.x*5.+t*1.6)*(j==1.?2.2:1.),sin(a)*rr*.34)*vec3(1.12,1.,1.);
    if(j>1.5)q.y+=r.x*r.x*.16*(.6+.4*sin(t*7.+r.y*40.));q.xy=ro(q.xy,j<.5?.36:j<1.5?-.30:.03);p=q+vec3(0.,j<.5?1.02:j<1.5?1.18:.92,-.40);em=j>1.5?1.:.55;}
  else if(is(k,22.)){kal(p,n,h);}
  else if(is(k,23.)){float j=floor(id/20.+.5),v=clamp((.50-p.y)/.7,0.,1.),b=fract(t*.31+j*.377+h*2.),am=exp(-b*5.)*.55+min(1.,abs(vel))*.7+(tap>0.?exp(-tap*3.):0.);p.z+=v*v*am*.075*sin(t*(38.+j*3.));c*=1.+.5*exp(-b*6.);kal(p,n,h);em=.75;}
  else if(is(k,42.)){float f=fract(p.y+t*.10+h*.6),R0=.14+3.6*f;vec3 q=vec3(cos(p.x)*R0,-.27*(1.-f)+sin(p.x)*R0,.16-2.2*f+p.z*.02);q.xy+=normalize(q.xy+1e-4)*p.z*.07;vec3 m1=n;kal(q,m1,h);p=q;c*=1.-.45*f;em=1.;if(r.z>1.1-f*1.15)p.y-=60.;}
  else if(is(k,43.)||is(k,45.)||is(k,49.)){float up=.05*sin(t*.8)+h*.22,sp=t*.12+h*1.5+.62;
    if(is(k,43.)){float op=smoothstep(.04,.36,h)*.40,y=p.y;vec3 q=vec3(p.x*${PB.toFixed(3)},0.,0.);vec2 e=vec2(-${PB.toFixed(3)}*y,${PH.toFixed(3)}*y);vec2 nn=normalize(vec2(${PH.toFixed(3)},${PB.toFixed(3)}));
      e=ro(e,-op);nn=ro(nn,-op);q.y=e.y;q.z=${PB.toFixed(3)}+e.x;n=vec3(0.,nn.y,nn.x);float a=p.z*1.5707963;q.xz=ro(q.xz,a);n.xz=ro(n.xz,a);p=q;p.xz=ro(p.xz,sp);n.xz=ro(n.xz,sp);
      c*=mix(vec3(1.),shine(p,n),.45);em=.45;}
    else if(is(k,49.)){float pu=.85+.15*sin(t*2.);p*=pu*(.15+smoothstep(.02,.30,h)*1.7);p.y+=.36;em=1.;n=vec3(0.,0.,1.);}
    else{p*=.85+.15*sin(t*1.7);p.xz=ro(p.xz,0.);p.y+=${PH.toFixed(3)}+.03;em=1.;p.y+=0.*sp;}
    p.y+=${PY.toFixed(3)}+up;p.z+=${PZ.toFixed(3)};}
  else if(is(k,44.)){p.y+=0.;p.xy+=vec2(sin(t+r.x*30.),cos(t*.8+r.y*30.))*.012;em=1.;c*=.7+.3*sin(t*1.5+r.x*50.);}
  else if(is(k,60.)){float g=fract(p.y*3.2-t*.16-h*1.6),l=smoothstep(.10,.0,abs(g-.5));c=c*(.72+.30*sin(p.y*120.))+vec3(1.,.95,.9)*l*.35;p=rain(p.x*.5,p.y);n=vec3(0.,0.,1.);em=.9;}
  else if(is(k,47.)){float f=fract(abs(p.x)*.8-t*.22-h*1.4);c*=.75+.7*exp(-f*4.);em=1.;}
  else if(is(k,48.)){float i=p.z,f=fract(i/${NS}.+t*.035+h*.30),a=i*2.39996+t*.5+h*3.,w=.95+.42*sin(f*3.14159)*(.3+.7*hsh(i)),z=.036*(.7+.6*hsh(i+7.));
    vec2 l=p.xy*z;float b=t*(1.2+hsh(i+3.))+i;vec3 q=vec3(l.x*cos(b),l.y,l.x*sin(b));n=vec3(-sin(b),0.,cos(b));p=q+vec3(cos(a)*w,.18+1.62*f,-abs(sin(a))*w*.8);vec3 g=shine(p,n);c*=g*g*.95+.22;em=1.;}
}
#define COIN`,
  looks:[
  { // 概要: 金のメダルと、土、風、火の流れ
    props:()=>[[6.6,medal,gold,40,1.38],[1.3,flow,white,41],...band('about',6.2)]},
  { // 1975: 暗い舞台で光るカリンバ
    props:()=>[...band('1975',9.6),[1.1,faces([0,0,0],[KW,KH,KD],grain),wood,22,.60],[.55,tine,white,23,.36],[.06,tube([-.43,.40,KD/2+.055],[.43,.40,KD/2+.055],.026),silver,22,.3],[.05,tube([-.43,.50,KD/2+.05],[.43,.50,KD/2+.05],.018),silver,22,.3],
      [1.5,waves,white,42],[1.5,flat(1.05,.02,(r,a,R)=>r>.965?white:tint(hex('#8b8d95'),(.55+.45*R())*(1-r*.75)),.5),white,20,1.1]]},
  { // 1978: 空飛ぶピラミッド。下の3つの台は、3人が立つ場所
    props:()=>[...band('1978',9),[4.2,pyr,gold,43,1.15],[.30,ray,white,45],[.35,(u,v,R)=>{const a=u*TAU,z=v*2-1,q=sqrt(1-z*z),e=.16*R()**.5;return N3([cos(a)*q*e,z*e,sin(a)*q*e],[0,0,1])},hex('#fff0c0'),49,1.1],
      [.55,cone,gold,44],[.8,beams,white,44],[1.7,flat(1.35,.012,(r,a,R)=>tint(to(hex('#5a4a9c'),hex('#1c2f9a'),r),(1.1-r)*(.5+.6*R()))),white,20,1.2],
      ...spots.flatMap(([x,z])=>[[.26,top([x,.13,z],.27,r=>r>.90?hex('#ffd977'):tint(hex('#c0261a'),.95-.25*r)),white,20,1.05],[.16,rim([x,.012,z],.27,.118,a=>sin(a*24)>.1?hex('#ffcf5e'):hex('#6e1610')),white,20,.9]])]},
  { // 1981: 虹の輪とスパンコール
    props:()=>[...band('1981',9),[5.2,arch,white,60,1.3],[1.3,bars,white,47],[1.7,seq,silver,48,.62],[.8,top([0,.13,.10],1.0,(r,a)=>r>.95?hex('#dff2ff'):r>.9?hex('#2b57c8'):tint(hex('#3f78d8'),.45+.5*r+.12*sin(r*60))),white,20,1.05],[.35,rim([0,.02,.10],1.0,.11,(a,v)=>v>.6?hex('#bfe0ff'):hex('#1d3a8a')),white,20,.9],[.6,flat(1.4,.01,(r,a,R)=>tint(hex('#57308f'),(1-r)*(.5+.7*R()))),white,20,1.0]]}],
  // 盤、メダル、虹の置き方: [傾き, ひねり, 中心y, 中心z, 大きさ]
  plates:{medal:[PI/2-.04,0,1.22,-.62,1.02],arch:[PI/2,0,.10,-.62,1.52]},
  scenes:[
   {n:'Record',phone:1.42,c:'#9a2a18',cam:[[1,3.95,1.45,0]],key:1.05,amb:.24,sp:1.0,rim:'#ffe6b0',fl:0},
   {n:'About',phone:1.6,c:'#8e3216',cam:[[1.02,4.6,1.2,.08],[1.02,5.0,1.2,.2]],amb:.34,sp:.5,rim:'#ffe2a0',fl:0},
   {n:'1975',phone:1.68,c:'#4c5160',cam:[[1.06,4.75,1.2,0],[1.06,5.1,1.2,-.12]],key:1.05,amb:.32,sp:.35,rim:'#dfe6ff',fl:.3},
   {n:'1978',phone:1.6,c:'#233394',cam:[[1.08,4.9,1.0,0],[1.12,5.3,.9,-.12]],key:1.05,amb:.36,sp:.3,rim:'#ffd98a',fl:.3},
   {n:'1981',phone:1.66,c:'#5a2596',cam:[[1.14,4.7,1.2,0],[1.14,5.1,1.2,.14]],key:1.0,amb:.4,sp:.4,rim:'#e6d6ff',fl:.3},
   {n:'Record',phone:1.42,c:'#9a2a18',cam:[[1,3.95,1.45,0]],key:1.05,amb:.24,sp:1.0,rim:'#ffe6b0',fl:0}],
};
