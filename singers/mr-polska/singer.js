// Mr. Polskaだけの部分: 色、場面の小物、動き。姿は figure.js と data.js
import {FIG} from './data.js';
import {hex,tint,mix,clamp,sm,unit,N3,dust,G1,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI,max,min,hypot,pow}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const red=hex('#e3142c'),white=hex('#f4f2ec'),steel=hex('#c3cbd8'),green=hex('#7fa23a'),black=hex('#15141a');
/* 種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。動きは下の glsl の act */
const flat=(c,rx,rz,y)=>(u,v)=>{const a=u*TAU,d=sqrt(v);return N3([c[0]+cos(a)*d*rx,y,c[1]+sin(a)*d*rz],[0,1,0])};
const ball=(c,r,ky=1,kz=1)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU;return N3([c[0]+cos(a)*q*r,c[1]+y*r*ky,c[2]+sin(a)*q*r*kz],unit([cos(a)*q,y/ky,sin(a)*q/kz]))};
const rod=(a,b,r0,r1=r0)=>{const d=unit(b.map((x,i)=>x-a[i])),e=unit(abs(d[1])>.9?[0,-d[2],d[1]]:[-d[2],0,d[0]]),g=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];
  return(u,v)=>{const t=u*TAU,r=mix(r0,r1,v),n=e.map((x,i)=>x*cos(t)+g[i]*sin(t));return N3(a.map((x,i)=>mix(x,b[i],v)+n[i]*r),n)}};
const pick=(...L)=>(u,v,R)=>{const q=R()*L.length|0,p=L[q](u,v,R);p.id=q;return p};
// 曲がった管: f(t)=中心, r(t)=太さ
const cord=(f,r)=>(u,v)=>{const p=f(u),q=f(min(1,u+.004)),o=f(max(0,u-.004)),g=rod(o,q,1)(v,0).n,R=r(u);return N3(p.map((x,i)=>x+g[i]*R),g)};

/* ピクルスのびん。中で、きゅうりとディルがゆっくり浮き沈みする */
const JR=.62,cuke=(u,v,R)=>{const i=floor(R()*9),a=i*2.4,d=i?.20+.17*((i*G1)%1):0,c=[cos(a)*d*1.1,.52+((i*.37)%1)*.72,sin(a)*d],t=(i*1.7)%1*1.1-.55,y=1-2*v,q=pow(max(0,1-y*y*y*y),.5),w=u*TAU,b=1+.07*sin(y*17+sin(w*3)*2)*(sin(w*6)>.3?1:0),l=.30,r=.098*b,
  x=cos(w)*q*r+.05*y*y,z=sin(w)*q*r,Y=y*l,p=N3([c[0]+x*cos(t)-Y*sin(t),c[1]+x*sin(t)+Y*cos(t),c[2]+z],unit([cos(w)*cos(t),y*.5+sin(t)*cos(w),sin(w)]));p.w=w;p.y=y;return p};
const glass=(u,v)=>{const a=u*TAU,y=v*1.50,r=JR*(y<.07?.90+.1*sm(0,.07,y):y>1.22?mix(1,.74,sm(1.22,1.42,y)):1);return N3([cos(a)*r,.10+y,sin(a)*r],[cos(a),.08,sin(a)])};
const lid=(u,v)=>{const a=u*TAU;if(v<.45){const r=.50*sqrt(v/.45);return N3([cos(a)*r,1.80,sin(a)*r],[0,1,0])}const g=1+.018*sin(a*44);return N3([cos(a)*.50*g,mix(1.60,1.80,(v-.45)/.55),sin(a)*.50*g],[cos(a),0,sin(a)])};
const dill=(u,v,R)=>{const i=floor(R()*5),a=i*1.9+.5,c=[cos(a)*.40,.32+i*.24,sin(a)*.40],b=(R()-.5)*2.2,L=v*.20,k=(R()-.5)*.05;return N3([c[0]+sin(b)*L*.7+k,c[1]+cos(b)*L,c[2]+(R()-.5)*.04+.05*sin(b*3)*v],[sin(b),.4,.8])};

/* 火をはく白いガチョウとサングラス。原点は足もと、向きは +x と手前 */
const neckP=t=>{const k=t*t*(3-2*t);return[mix(.02,.20,sin(t*PI*.9))+.07*k,mix(.62,1.52,t),mix(.10,.16,t)]};
const fur=(f,l)=>(u,v,R)=>{const p=f(u,v,R),k=pow(R(),1.6)*l,n=p.n,g=N3([p[0]+n[0]*k,p[1]+n[1]*k-k*.35,p[2]+n[2]*k],n);g.k=k/l;return g};
const gbody=(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU,X=y*.46;return N3([X-.16,.50+sin(a)*q*.27-.14*min(0,y)*abs(y)*1.6,cos(a)*q*.27],unit([y*.6,sin(a)*q,cos(a)*q]))};
const gneck=cord(neckP,t=>mix(.135,.076,sm(0,.55,t)));
const HEAD=[neckP(1)[0]+.05,1.58,.16],ghead=ball(HEAD,.125,.86,.84),wing=(u,v,R)=>{const s=R()<.5?-1:1,p=ball([-.20,.55,s*.235],.27,.62,.28)(u,v);p[0]-=.10*max(0,-p.n[0]);p.r=floor((p[0]+.6)*16);return p};
const BK=[HEAD[0]+.09,HEAD[1]-.01,HEAD[2]],bill=(u,v,R)=>{const s=R()<.58?1:-1,a=u*PI,L=.235,r=.062*(1-.62*v)*(1-.25*v),x=BK[0]+v*L*(s>0?1:.90),y=BK[1]+s*(.012+.085*v)*(s>0?.72:1)+s*sin(a)*r*.62;return N3([x,y,BK[2]+cos(a)*r],unit([.1,s*sin(a),cos(a)]))};
// 巻きつく形のサングラス
const gog=(u,v)=>{const a=(u*2-1)*1.75,h=.060*(1-.72*pow(abs(u*2-1),1.6)),y=(v*2-1)*h;const p=N3([HEAD[0]+cos(a)*.134+.012,HEAD[1]+.042+y+.02*abs(u*2-1),HEAD[2]+sin(a)*.124],[cos(a),.2,sin(a)]);p.u=u;p.v=v;return p};
const gleg=(u,v,R)=>{const s=R()<.5?-1:1,q=R();if(q<.4)return rod([-.10,.03,s*.11],[-.12,.34,s*.11],.024)(u,v);const t=(floor(R()*3)-1)*.5,L=.17*v;return N3([-.10+cos(t)*L,.03+.01*sin(u*PI),s*.11+sin(t)*L+(u-.5)*.05],[0,1,.2])};
const GO=[.44,0,-.10],at=(f,o)=>(u,v,R)=>{const p=f(u,v,R),c=cos(1.0),s=sin(1.0),n=p.n,g=N3([o[0]+p[0]*c-p[2]*s,o[1]+p[1],o[2]+p[0]*s+p[2]*c],[n[0]*c-n[2]*s,n[1],n[0]*s+n[2]*c]);for(const k of['k','r','u','v','id'])if(p[k]!==undefined)g[k]=p[k];return g};
// 炎の粒は act で動かす。p=口の先、色は act で決める
const MOUTH=at(()=>N3([BK[0]+.20,BK[1]-.015,BK[2]],[1,0,0]),GO)(0,0,()=>0),FD=unit([.50,.50,.62]);
/* プールの底のようなタイル */
const TL=.085,tiles=(u,v,R)=>{const a=u*TAU,d=sqrt(v)*1.34,x=cos(a)*d,z=sin(a)*d*.80,i=floor(x/TL),j=floor(z/TL),h=abs(sin(i*12.9898+j*78.233)*43758.5453)%1;const e=min(x/TL-i,1-x/TL+i,z/TL-j,1-z/TL+j),p=N3([x,.004,z],unit([(h-.5)*.35,1,(h*7%1-.5)*.35]));p.h=h;p.e=e;return p};
const tileC=(u,v,p)=>p.e<.07?hex('#d8ecf5'):p.h<.10?hex('#4b46c9'):p.h<.34?hex('#0e63ad'):p.h<.72?hex('#2391d6'):p.h<.92?hex('#7cc4ea'):white;

/* 大きな「+48」。ポーランドの国番号で、アルバムの題名 */
const box=(x0,y0,x1,y1,z0,z1)=>(u,v,R)=>{const w=x1-x0,h=y1-y0,d=z1-z0,F=w*h,T=w*d,S=h*d,q=R()*(F*1.6+T*2+S*2);if(q<F*1.6)return N3([x0+u*w,y0+v*h,z1],[0,0,1]);if(q<F*1.6+T*2)return N3([x0+u*w,q<F*1.6+T?y1:y0,z0+v*d],[0,q<F*1.6+T?1:-1,0]);const s=q<F*1.6+T*2+S;return N3([s?x1:x0,y0+v*h,z0+u*d],[s?1:-1,0,0])};
const Z0=-.72,Z1=-.50,ringB=(cx,cy,rx,ry,w)=>(u,v,R)=>{const a=u*TAU,c=cos(a),s=sin(a),q=R();if(q<.6){const k=1-w*v;return N3([cx+c*rx*k,cy+s*ry*k,Z1],[0,0,1])}const o=q<.85?1:1-w;return N3([cx+c*rx*o,cy+s*ry*o,mix(Z0,Z1,v)],q<.85?[c,s,0]:[-c,-s,0])};
const slant=(u,v,R)=>{const p=box(0,0,.17,.86,Z0,Z1)(u,v,R);return N3([p[0]+.06+p[1]*.34,p[1]+.74,p[2]],unit([p.n[0],p.n[1]-.3*p.n[0],p.n[2]]))};
const plus=pick(box(-1.24,.86,-.66,1.03,Z0,Z1),box(-1.035,.655,-.865,1.235,Z0,Z1)),digits=pick(box(.06,.60,.70,.77,Z0,Z1),box(.43,.14,.60,1.60,Z0,Z1),slant,ringB(1.09,1.22,.29,.38,.50),ringB(1.09,.56,.33,.44,.48),ringB(1.09,.56,.33,.44,.48));
const SQ=f=>(u,v,R)=>{const p=f(u,v,R);p[0]=p[0]*.88-.02;return p},numC=(u,v,p)=>p.n[2]>.5?(p[1]>.86?white:red):tint(p[1]>.86?white:red,.42);
const bulbs=(u,v,R)=>{const i=floor(R()*26),a=i/26*TAU;return ball([cos(a)*1.22,.05,sin(a)*.84],.034)(u,v)};

/* 2026のライブ: 床の輪と、後ろから広がる光の線 */
const BEAMS=9,beam=(u,v,R)=>{const i=floor(R()*BEAMS),y=pow(v,.8)*2.7,p=N3([(u-.5)*.016*(1+y*.4),y,(R()-.5)*.012],[0,0,1]);p.i=i;p[0]+=i*10;return p};
const rings=(u,v,R)=>{const i=floor(R()*4),r=.56+i*.235,a=u*TAU;return N3([cos(a)*(r+(v-.5)*.022),.008,sin(a)*(r+(v-.5)*.022)*.8],[0,1,0])};
const rig=pick(rod([-1.2,.16,-.72],[1.2,.16,-.72],.02),rod([-1.2,.05,-.72],[1.2,.05,-.72],.02),(u,v,R)=>{const i=floor(R()*BEAMS);return ball([(i-4)*.28,.12,-.70],.062)(u,v)});

const F0=FIG[0],HIP=F0.J['upperleg01.L'],KNEE=F0.J['lowerleg01.L'],v3=a=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`,MAN0=[-.50,0,.10];
export const singer={
  name:'Mr. Polska',label:'#f4f2ec',vinyl:'#e3203a',words:[],
  glsl:`
#define FLAME
const vec3 HIPJ=${v3(HIP)},KNEE=${v3(KNEE)},M0=${v3(MAN0)},MO=${v3(MOUTH)},FD=${v3(FD)};
// 跳ぶ速さ。スクロールで進み、止めるとその姿勢で止まる
float beat(float h){return 3.14159*(9.*h+.42);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(is(k,24.)){float i=floor(p.y*2.+p.x*3.);p.y+=.030*sin(t*.7+i*1.3)+.05*h*sin(i*2.1);}
  else if(k>39.5&&k<42.5){ // ジャンプスタイル: 片足ずつ前へけり、反対の足は後ろへ引く
    p-=M0;n=n;float f=beat(h),y0=p.y;
    if(k>40.5){float s=is(k,41.)?1.:-1.,q=s*sin(f),u=max(0.,q),d=max(0.,-q);float g=(.55*u*(1.-u)*2.+1.15*d)*smoothstep(KNEE.y+.07,KNEE.y-.07,y0),a=(1.05*u-.30*d)*smoothstep(HIPJ.y+.06,HIPJ.y-.12,y0);
      p.yz-=KNEE.yz;p.yz=R(g)*p.yz;n.yz=R(g)*n.yz;p.yz+=KNEE.yz-HIPJ.yz;p.yz=R(-a)*p.yz;n.yz=R(-a)*n.yz;p.yz+=HIPJ.yz;}
    float w=smoothstep(.85,1.5,y0);p.yz-=HIPJ.yz;p.yz=R(.10*abs(sin(f))*w)*p.yz;p.yz+=HIPJ.yz;p.x+=.035*sin(f)*w;
    p.y+=.13*abs(sin(f));p+=M0;}
  else if(is(k,30.)){ // ガチョウの炎。口から吹き出して、上へ巻く
    float q=fract(r.x+t*.55+h*2.2),a=r.y*6.28318,w=(.02+.26*pow(q,.85))*sqrt(r.z);vec3 s=normalize(cross(FD,vec3(0.,1.,0.))),v=cross(s,FD);
    p=MO+FD*q*.95+(s*cos(a)+v*sin(a))*w;p.y+=.34*q*q+.05*sin(q*11.-t*5.+a);p.x+=.04*sin(q*9.-t*4.);
    float e=1.-q+(.5-r.z)*.5;c=mix(mix(vec3(.55,.04,.02),vec3(1.,.34,.03),smoothstep(0.,.5,e)),vec3(1.,.93,.5),smoothstep(.55,1.05,e))*1.5;if(q>.9)p.y-=(q-.9)*.6;}
  else if(k>24.5&&k<26.5){if(is(k,26.)){float w=smoothstep(.55,1.4,p.y);p.x+=.025*sin(beat(h)*.5)*w;p.y+=.020*abs(sin(beat(h)))*w;}}
  else if(is(k,35.)){float d=length(p.xz-M0.xz),b=fract(beat(h)/3.14159),w=exp(-pow((d-b*1.4)*7.,2.))*(1.-b);p.y+=.07*w;c*=.95+1.3*w+.18*sin(p.x*9.+t*.9)*sin(p.z*11.-t*.7);}
  else if(is(k,27.)){c*=1.1+1.5*pow(.5+.5*sin(atan(p.z,p.x)*5.-t*1.6-h*12.),3.);}
  else if(is(k,36.)){ // 光の線。スクロールで扇のように開いて閉じる
    float i=floor(p.x/10.+.5);p.x-=i*10.;float q=i-4.,a=q*(.10+.11*sin(h*6.28318+t*.35))+.10*sin(t*.5+i);float y=p.y;p.xy=R(-a)*p.xy;p.x+=q*.28;p.y+=.14;p.z-=.72+y*.10;c*=1.5*(1.-y/3.1);}
  else if(is(k,33.)){float d=length(vec2(p.x,p.z/.8));c*=.6+2.4*pow(.5+.5*sin(d*7.-t*2.2-h*22.),4.);}
}`,
  looks:[
  { // 概要: 観客に配るピクルスのびん
    props:()=>[[4.6,cuke,(u,v,p)=>{const k=sin(p.y*23+sin(p.w*4)*2)*sin(p.w*6)>.62?1.35:1;return tint(to(hex('#5f8a2c'),hex('#a9bd52'),.5+.5*sin(p.w*5)),k*.95)},24,1.0],[.55,glass,hex('#bfe0c8'),34,.55],[1.5,lid,(u,v,p)=>p.n[1]>.5?((floor((p[0]+2)*9)+floor((p[2]+2)*9))%2?red:white):red,20,1.0],
      [.5,dill,hex('#4f9a3a'),24,.55],[.22,(u,v,R)=>{const i=floor(R()*5);return ball([cos(i*2.2)*.36,.30+i*.05,sin(i*2.2)*.36],.06,.9)(u,v)},hex('#f2ead2'),20,.7],
      [.9,flat([0,0],1.2,.85,.02),(u,v)=>(floor(sqrt(v)*9)%2?hex('#3a1218'):hex('#571a22')),33,1.1],[.05,dust(1.1),white,7]]},
  { // 2023: 本人と、火をはくガチョウ、プールのタイル
    man:{at:MAN0,kind:(x,y)=>y>HIP[1]+.06?40:x>0?41:42},
    props:()=>[[2.3,at(fur(gbody,.045),GO),(u,v,p)=>tint(white,.62+.42*p.k),25,1.45],[1.0,at(fur(gneck,.022),GO),(u,v,p)=>tint(white,.72+.32*p.k),25,1.15],[.45,at(fur(ghead,.014),GO),(u,v,p)=>tint(white,.8+.25*p.k),25,.7],[.7,at(wing,GO),(u,v,p)=>tint(hex('#dcd8cf'),p.r%2?.95:.72),25,1.25],
      [.42,at(bill,GO),(u,v,p)=>tint(hex('#f0851c'),1),31,.7],[.42,at(gog,GO),(u,v,p)=>abs(p.u-.58-.10*p.v)<.035?hex('#e6ecf6'):p.v>.86?hex('#5a4a40'):hex('#1c1714'),31,.6],[.28,at(gleg,GO),hex('#f0851c'),20,.7],
      [1.5,()=>N3([0,1,0],[0,0,1]),white,30,.85],[2.5,tiles,tileC,35,1.0],[.04,dust(1.2),white,7]]},
  { // 2024: 銀のよろいの腕と、大きな「+48」
    man:{at:[-.24,0,.16],kind:()=>28},
    props:()=>[[1.1,SQ(plus),numC,21,1.3],[3.9,SQ(digits),numC,21,1.5],[.4,bulbs,hex('#ffe2a8'),27,.9],[1.1,flat([0,0],1.26,.88,.004),(u,v)=>v>.94?steel:hex('#22242c'),33,1.05],[.05,dust(1.2),hex('#ffd0d4'),7]]},
  { // 2026: マイクとピクルス、赤いコート、光の線
    man:{at:[-.14,0,.05],kind:()=>28},
    props:()=>[[1.7,beam,(u,v,p)=>p.i%3===1?hex('#ffffff'):hex('#ff2a42'),36,.62],[.9,rings,(u,v)=>hex('#ff4a58'),33,.8],[.9,flat([0,0],1.3,1.04,.0),hex('#1b0c12'),32,1.1],[.5,rig,(u,v,p)=>p.id===2?hex('#ffb3b8'):hex('#4a4852'),20,.8],[.05,dust(1.3),hex('#ff8a94'),7]]}],
  scenes:[
   {n:'Record',phone:1.42,c:'#a3122a',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ffffff',fl:0},
   {n:'About',phone:1.5,c:'#5d7a2c',cam:[[1.02,4.6,1.35,.1],[1.02,4.9,1.2,.35]],amb:.36,sp:.25,rim:'#e6ffd0'},
   {n:'2023',phone:1.5,c:'#1577b8',cam:[[1.0,5.0,1.45,0],[1.0,5.2,1.30,-.18]],key:1.05,amb:.40,sp:.10,rim:'#ffb060',fl:.3},
   {n:'2024',phone:1.5,c:'#8d1526',cam:[[1.02,4.8,1.30,-.08],[1.04,4.3,1.35,.12]],key:1.05,amb:.34,sp:.22,rim:'#cfe0ff'},
   {n:'2026',phone:1.5,c:'#b00f26',cam:[[1.06,4.9,1.10,0],[1.10,4.5,1.0,.16]],key:1.05,amb:.34,sp:.12,rim:'#ff6a78'},
   {n:'Record',phone:1.42,c:'#a3122a',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ffffff',fl:0}],
};
