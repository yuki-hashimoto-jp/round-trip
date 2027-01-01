// Ski Agguだけの部分: 色、場面の小物、動き。姿は figure.js と data.js
import {FIG} from './data.js';
import {hex,tint,mix,clamp,sm,unit,N3,dust,G1,G2,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI,max,min,hypot,sign,pow,exp,atan2}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const yellow=hex('#f2d21c'),white=hex('#f4f2ec'),ink=hex('#15151a'),snow=hex('#eef4fb'),red=hex('#e0322c'),blue=hex('#2a63d8'),wood=hex('#8a5836'),cream=hex('#d8d2c2'),silver=hex('#b9bfc9');

/* 種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。25〜28は本人(25と26はゴーグル、25と27は首がのびる人) */
const flat=(c,rx,rz,y)=>(u,v)=>{const a=u*TAU,d=sqrt(v);return N3([c[0]+cos(a)*d*rx,y,c[1]+sin(a)*d*rz],[0,1,0])};
const ball=(c,r,ky=1,kz=1)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU;return N3([c[0]+cos(a)*q*r,c[1]+y*r*ky,c[2]+sin(a)*q*r*kz],unit([cos(a)*q,y/ky,sin(a)*q/kz]))};
const rod=(a,b,r0,r1=r0)=>{const d=unit(b.map((x,i)=>x-a[i])),e=unit(abs(d[1])>.9?[0,-d[2],d[1]]:[-d[2],0,d[0]]),g=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];
  return(u,v)=>{const t=u*TAU,r=mix(r0,r1,v),n=e.map((x,i)=>x*cos(t)+g[i]*sin(t));const p=N3(a.map((x,i)=>mix(x,b[i],v)+n[i]*r),n);p.v=v;return p}};
const pick=(...L)=>(u,v,R)=>{const q=R()*L.length|0,p=L[q](u,v,R);p.id=q;return p};
// 箱。c=中心, h=半分の大きさ, yaw=向き, pit=前へのかたむき。p.f=面(0左右 1上下 2前後), p.l=箱の中の位置
const box=(c,h,yaw=0,pit=0)=>{const A=[h[1]*h[2],h[0]*h[2],h[0]*h[1]],S=A[0]+A[1]+A[2],cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit),rot=q=>{const y=q[1]*cp-q[2]*sp,z=q[1]*sp+q[2]*cp;return[q[0]*cy+z*sy,y,-q[0]*sy+z*cy]};
  return(u,v,R)=>{let w=R()*S,f=0;while(f<2&&w>A[f])w-=A[f++];const s=R()<.5?-1:1,l=[0,0,0],n=[0,0,0];l[f]=s;n[f]=s;l[(f+1)%3]=u*2-1;l[(f+2)%3]=v*2-1;const p=rot(l.map((x,i)=>x*h[i]));const o=N3(p.map((x,i)=>x+c[i]),rot(n));o.f=f;o.s=s;o.l=l;return o}};

/* ---- 概要: 雪の丘、旗門、もみの木、ベルリンのテレビ塔 */
const bump=(x,z)=>.035*sin(x*5+1)*cos(z*4)+.02*sin(x*11+z*9)-.02;
const hill=(u,v)=>{const a=u*TAU,d=sqrt(v),x=cos(a)*d*1.36,z=sin(a)*d*.95-.12,e=.01,y=bump(x,z)*sm(.0,.5,hypot(x*.8,z))*1.6+.02-.10*sm(.82,1,d);
  const q=(bump(x+e,z)-bump(x-e,z))/(2*e)*1.6,w=(bump(x,z+e)-bump(x,z-e))/(2*e)*1.6;const p=N3([x,y,z],unit([-q,1,-w]));p.t=min(abs(x+.55*sin(z*3.4+1.2)+.1),abs(x+.55*sin(z*3.4+1.2)+.04));return p};
const hillC=(u,v,p)=>p.t<.014?hex('#7fa3cf'):tint(snow,.92+.08*sin(p[0]*40+p[2]*57));
const gate=(x,z)=>{const g=.15;return pick(rod([x-g,0,z],[x-g,.95,z],.012),rod([x+g,0,z],[x+g,.95,z],.012),(u,v)=>N3([x-g+u*2*g,.62+v*.27+.012*sin(u*9),z+.02*sin(u*7)],[0,0,1]),(u,v)=>N3([x-g+u*2*g,.62+v*.27+.012*sin(u*9),z+.02*sin(u*7)],[0,0,1]))};
const fir=(x,z,s)=>(u,v,R)=>{if(R()<.05)return rod([x,0,z],[x,.2*s,z],.03*s)(u,v);const k=floor(R()*4),y0=.16+k*.20,r=(.27-.055*k),t=sqrt(v),a=u*TAU;const p=N3([x+cos(a)*r*t*s,(y0+.30*(1-t)-.03*sin(a*9)*t)*s,z+sin(a)*r*t*s],unit([cos(a),.7,sin(a)]));p.t=t;p.g=1;return p};
const TX=.92,TZ=-.95,tower=(u,v,R)=>{const q=R();if(q<.40)return rod([TX,0,TZ],[TX,1.42,TZ],.055,.024)(u,v);if(q<.74){const p=ball([TX,1.50,TZ],.115)(u,v);p.b=1;return p}if(q<.82)return rod([TX,1.60,TZ],[TX,1.68,TZ],.045,.03)(u,v);const p=rod([TX,1.68,TZ],[TX,2.12,TZ],.019,.005)(u,v);p.b=2;return p};
const towerC=(u,v,p)=>p.b===2?(floor(p.v*7)%2?red:white):p.b===1?(abs(p[1]-1.50)<.018?hex('#ffd98a'):tint(hex('#c3ccd6'),.72+.35*((floor(u*16)+floor(v*9))%2))):hex('#a9adb2');

/* ---- 2023: 渦をまく雲と太陽 */
const swirl=(u,v,R)=>{const arm=floor(R()*3),s=pow(u,.75),a=arm*TAU/3+s*5.2,r=.30+s*1.0,w=(.05+.17*s)*(1-.85*sm(.80,1,s))+.01,g=(R()+R()-1),e=(R()+R()-1)*.9;
  const x=cos(a)*(r+g*w),y=sin(a)*(r+g*w)*.92,z=e*w*.55+.05*sin(a*5+g*6);const p=N3([x,1.30+y,-.62+z],unit([cos(a)*g*1.1,sin(a)*g*1.1+.35,.75+e]));p.g=abs(g);return p};
const puff=L=>(u,v,R)=>{const[x,y,z,r]=L[floor(R()*L.length)],p=ball([x,y,z],r,.72,.85)(u,v),k=1+.07*sin(p[0]*31+p[1]*23)*cos(p[2]*29);return N3([x+(p[0]-x)*k,y+(p[1]-y)*k,z+(p[2]-z)*k],p.n)};
const cloudL=[[-.42,.05,.05,.24],[-.14,.02,.20,.27],[.18,.03,.14,.28],[.46,.05,.02,.23],[.02,.10,-.14,.27],[-.68,.01,-.02,.17],[.70,.01,-.02,.17]];

/* ---- 2024: 白い編み物の壁。スクロールで、下の段から順に編み上がる */
const KX=.074,KY=.064,knit=(u,v,R)=>{const i=floor(u*34),j=floor(v*33),s=R()<.5?-1:1,t=R(),w=(R()*2-1),x0=(i+.5-17)*KX,y0=.06+j*KY;
  const x=x0+s*(.006+.030*t)+w*.0145,y=y0+t*.060+abs(w)*.004,z=-.60+.020*sqrt(1-w*w)+.010*sin(t*PI);const p=N3([x,y,z],unit([w*1.1-s*.25,.15,.9]));p.e=abs(w);p.i=i;p.j=j;return p};
// 壁に編みこまれた、ゴーグルの模様
const knitC=(u,v,p)=>{const x=p.i-25.5,y=p.j-26.5,g=(abs(x)<6&&abs(y)<2.6&&!(abs(x)<1.2&&y<-1)),q=p.i*12.9+p.j*78.2,n=((sin(q)*43758.5)%1+1)%1;return tint(g?to(hex('#e01236'),hex('#ff5a86'),n):to(hex('#e6e2d8'),hex('#f5f3ec'),n),1-.28*p.e)};

/* ---- 2026: スタジオ。銀の大きな耳のスピーカー、黄色い板、いす、机、お札 */
// 耳: 外まわりの形 er と、もり上がり eh(ふちの山、中の山、手前の小さな山、耳たぶ)。+x が耳のうしろ側。p.c=まん中のスピーカー
const ER=[[-180,.175],[-160,.18],[-135,.25],[-112,.42],[-90,.49],[-70,.44],[-48,.33],[-25,.29],[0,.315],[30,.385],[58,.48],[90,.515],[118,.44],[140,.30],[160,.21],[180,.175]].map(([a,r])=>[a*PI/180,r]);
const er=a=>{a=atan2(sin(a),cos(a));let i=0;while(i<ER.length-2&&a>ER[i+1][0])i++;const k=sm(ER[i][0],ER[i+1][0],a);return mix(ER[i][1],ER[i+1][1],k)};
const line=(P,x,y)=>{let m=9;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1],X=c-a,Y=d-b,t=clamp(((x-a)*X+(y-b)*Y)/(X*X+Y*Y));m=min(m,hypot(x-a-X*t,y-b-Y*t))}return m},G=(d,w)=>exp(-d*d/w/w);
const HX=[[-.02,.03],[-.11,.06],[-.15,.20],[-.10,.37],[.05,.45],[.19,.37],[.255,.20],[.24,.0],[.17,-.17],[.09,-.28]],AX=[[.03,.33],[.09,.22],[.13,.06],[.11,-.10],[.03,-.20],[-.06,-.19]],AY=[[-.06,.25],[.04,.20],[.11,.12]];
const eh=(a,d)=>{const x=cos(a)*er(a)*d,y=sin(a)*er(a)*d,o=1-sm(.90,1,d);return o*(.045+.115*G(line(HX,x,y),.048)+.085*G(min(line(AX,x,y),line(AY,x,y)),.036)+.075*G(hypot(x+.125,(y+.07)*.8),.04)+.055*G(hypot(x,(y+.37)*.8),.085)-.075*G(hypot(x-.01,y+.05),.085))};
const ear=(c,S,m)=>{const P=(a,d)=>{const r=er(a)*d;return[c[0]+m*cos(a)*r*S,c[1]+sin(a)*r*S,c[2]+eh(a,d)*S]};
  return(u,v,R)=>{const q=R();if(q<.11||q>.97){const big=q<.11,o=big?[.0,-.055]:[.055,.365],r0=big?.092:.036,a=u*TAU,d=sqrt(v),z=d<.3?.05*(1-(d/.3)**2)*.6:d>.84?.03:.045*(d-.3)-.005,sl=d<.3?d*2:d>.84?0:-.8;const p=N3([c[0]+m*(o[0]+cos(a)*d*r0)*S,c[1]+(o[1]+sin(a)*d*r0)*S,c[2]+(big?.045+z:.085+z*.5)*S],unit([m*cos(a)*sl,sin(a)*sl,1]));p.c=d;return p}
    const a=u*TAU,d=sqrt(v)*.995,e=.012,A=P(a+e,d),B=P(a-e,d),C=P(a,d+e),D=P(a,d-e),x=A.map((w,i)=>w-B[i]),y=C.map((w,i)=>w-D[i]);let n=unit([x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]]);if(n[2]<0)n=n.map(w=>-w);const p=N3(P(a,d),n);p.h=eh(a,d);return p}};
const earC=(u,v,p)=>{if(p.c!==undefined)return p.c>.84?hex('#3a3c42'):p.c<.3?hex('#2a2a30'):hex('#131318');const n=p.n,k=.5+.5*sin(n[1]*5.5+n[0]*3.5);return tint(to(hex('#6a717c'),hex('#f6f8fb'),clamp(k*k*1.1)),.20+.95*sm(-.02,.13,p.h))};
const stand2=(x,z,y)=>pick(rod([x,0,z],[x,y,z],.016),box([x,.015,z],[.15,.012,.10]));
// 板に吹きつけた字。線からの近さで黒くする
const L2={S:[[.9,.95,.35,1,.1,.8,.3,.58,.75,.45,.85,.2,.5,0,.05,.08]],K:[[.12,1,.1,0],[.85,.98,.14,.45,.9,.02]],I:[[.5,1.05,.48,-.05]],A:[[.02,0,.45,1,.95,-.02],[.2,.38,.8,.36]],G:[[.9,.85,.45,1,.08,.6,.2,.1,.65,.02,.9,.35,.5,.4]],U:[[.08,1,.12,.2,.5,0,.88,.2,.9,1.02]],'!':[[.5,1.1,.48,.35],[.48,.06,.49,.02]]};
const strokes=[];[['SKI',-.48,.20,.32,.34],['AGGU!',-.56,-.34,.225,.36]].forEach(([w,x0,y0,dx,s])=>[...w].forEach((ch,i)=>L2[ch].forEach(l=>{for(let q=0;q<l.length-2;q+=2)strokes.push([x0+i*dx+l[q]*dx*.80,y0+l[q+1]*s,x0+i*dx+l[q+2]*dx*.80,y0+l[q+3]*s])})));
const spray=(x,y)=>{let m=9;for(const[a,b,c,d]of strokes){const X=c-a,Y=d-b,t=clamp(((x-a)*X+(y-b)*Y)/(X*X+Y*Y+1e-9));m=min(m,hypot(x-a-X*t,y-b-Y*t))}return 1-sm(.018,.058,m)};
const BC=[.14,1.02,-.66],board=(u,v)=>{const x=(u*2-1)*.66,y=(v*2-1)*.60;const p=N3([BC[0]+x,BC[1]+y-.03*x,BC[2]+.05*y*-1],[0,.06,1]);p.x=x;p.y=y;return p},boardC=(u,v,p,R)=>to(tint(yellow,.95+.05*sin(p.x*9)),ink,clamp(spray(p.x,p.y)*1.05));
const MAN3=[.34,0,.16],H3=FIG[3].J,mid=i=>(H3['upperleg01.L'][i]+H3['upperleg01.R'][i])/2+MAN3[i],BK=[.788,0,-.616],SD=[.616,0,.788],at=(b,s,y)=>[mid(0)+BK[0]*b+SD[0]*s,y,mid(2)+BK[2]*b+SD[2]*s],YA=atan2(BK[0],BK[2]);
const SEAT=mid(1)-.115,chair=pick(...[[-.20,-.19],[-.20,.19],[.24,-.19],[.24,.19]].map(([b,s])=>rod(at(b,s,0),at(b*.9,s*.95,SEAT),.017)),box(at(.02,0,SEAT),[.21,.018,.22],YA),box(at(.02,0,SEAT),[.21,.018,.22],YA),rod(at(.22,-.19,SEAT),at(.35,-.19,SEAT+.37),.016),rod(at(.22,.19,SEAT),at(.35,.19,SEAT+.37),.016),rod(at(.345,-.19,SEAT+.35),at(.345,.19,SEAT+.35),.022),rod(at(.30,-.19,SEAT+.20),at(.30,.19,SEAT+.20),.016));
const DX=-.50,DZ=-.20,DY=.60,desk=pick(box([DX,DY,DZ],[.40,.022,.22]),box([DX,DY,DZ],[.40,.022,.22]),box([DX,DY,DZ],[.40,.022,.22]),...[[-.36,-.18],[.36,-.18],[-.36,.18],[.36,.18]].map(([x,z])=>box([DX+x,DY/2,DZ+z],[.022,DY/2,.022])));
const pc=box([DX-.08,DY+.19,DZ-.02],[.155,.145,.13],.22,-.08),pcC=(u,v,p)=>{if(p.f===2&&p.s>0){const x=p.l[0]/.80,y=(p.l[1]-.10)/.74;if(abs(x)<1&&abs(y)<1){const r=floor((y+1)*6),n=((sin(r*7.7+floor((x+1)*4)*3.1)*999)%1+1)%1;return((y+1)*6)%1>.28&&n>.42?[hex('#7cf06a'),hex('#f2d21c'),hex('#6fb8ff')][r%3]:hex('#17303a')}return hex('#bdb7a8')}return p.f===0?hex('#3f8a86'):cream};
// 鍵盤: 机の手前と、床のスタンド
const keys=(c,h,yaw,pit,body)=>[box(c,h,yaw,pit),(u,v,p)=>{if(p.f===1&&p.s>0){const x=(p.l[2]),z=p.l[0];const X=z*.5+.5,Z=x;if(Z>-.15){const k=X*15,i=floor(k)%7;if(k%1<.10)return hex('#55555c');return Z<.45&&(k%1<.32||k%1>.80)&&![0,3].includes(k%1<.32?i:(i+1)%7)?ink:hex('#f7f5ee')}return((X*17)%1<.45&&abs(Z+.58)<.18)?ink:body}return body}];
const bill=(u,v,R)=>{const i=floor(R()*62),q=(i*.7548776662)%1,w=(i*.5698402909)%1,a=i*2.4,near=i<34,r=near?sqrt(q)*.42:sqrt(q)*1.35,X=(near?.58:.05)+cos(w*TAU)*r,Z=(near?.52:.25)+sin(w*TAU)*r*(near?.55:.62),x=(u-.5)*.155,z=(v-.5)*.08;const p=N3([X+cos(a)*x-sin(a)*z,.022+.010*sin(u*5+i)+(near?.0012*(i%34):0),Z+sin(a)*x+cos(a)*z],[.12*sin(i),1,.1]);p.u=u;p.w=v;return p};
const billC=(u,v,p)=>p.u<.06||p.u>.94||p.w<.1||p.w>.9?hex('#e9ece6'):abs(p.u-.72)<.10&&abs(p.w-.5)<.3?hex('#e8e4d4'):to(hex('#8f9fa3'),hex('#b9c6c0'),.5+.5*sin(p.u*14));
const fall=(u,v,R)=>{const i=floor(R()*16);const p=N3([(u-.5)*.15,(v-.5)*.078,0],[0,0,1]);p.u=u;p.w=v;p.n=[.02*(i+.5),0,1];p[2]=i;return p};
const floorW=flat([0,-.05],1.30,.95,.008),floorC=(u,v,p)=>{const a=p[0]*5.2,b=p[2]*5.2,i=floor(a),s=i%2?1:-1,w=(b+s*(a-i)*.8)*3.2,j=floor(w);return w-j<.07||a-i<.03?hex('#2c2018'):tint(hex('#9a7552'),.60+.26*(((i*G1+j*G2)%1+1)%1))};
const mic=pick(rod([1.28,0,.05],[1.12,1.42,-.05],.012),rod([1.12,1.42,-.05],[.80,1.34,-.02],.010),rod([.80,1.34,-.02],[.78,1.24,-.01],.034),(u,v)=>{const a=u*TAU,d=sqrt(v)*.075;return N3([.70+cos(a)*.02,1.27+cos(a)*d,.02+sin(a)*d],[-1,0,.3])});

const v3=a=>`vec3(${a.map(v=>v.toFixed(4)).join(',')})`,HC=FIG[1].hc;
export const singer={
  name:'Ski Aggu',label:'#15151a',vinyl:'#e8cb1e',words:[],
  // 2023年の人: 宙に浮き、首だけがねじれてのびる(アルバムのジャケットから)
  warp:`
void warp(inout vec3 p,inout vec3 n,float k,float h){
  if(k<24.5||k>27.5||abs(k-26.)<.5)return;
  float u=clamp((p.y-1.455)/.155,0.,1.),q=u*u*(3.-2.*u),L=.23+.16*sin(h*5.)+.025*sin(t*1.1);
  float a=q*(.30*sin(t*.5)+h*1.6);vec2 o=vec2(${HC[0].toFixed(3)},${(HC[2]+.03).toFixed(3)})*q;
  p.xz-=o;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.xz+=o;
  p.y+=L*q;p.x+=(.085+.05*h)*sin(u*6.2832)+.03*sin(t*.8)*q;
  p.y+=.20+.028*sin(t*.9);p.x+=.02*sin(t*.6);}`,
  glsl:`
#define TRAVEL
float h1(float x){return fract(sin(x*127.1)*43758.5453);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(is(k,26.)||is(k,25.)){float w=fract(p.x*1.1+p.y*.8-t*.13-h*.9)-.5;c+=vec3(.95,.97,1.)*(1.1*exp(-w*w*420.)+.35*exp(-(w-.09)*(w-.09)*1500.));}
  else if(is(k,31.)){p.y=mod(p.y-t*(.10+.16*r.x)-h*.5,2.6);p.x+=.06*sin(t*.7+r.y*40.);}
  else if(is(k,32.)){p.z+=.022*sin(p.x*16.+t*3.)*smoothstep(.0,.3,p.y);}
  else if(is(k,21.)){vec2 o=vec2(0.,1.30);float d=length(p.xy-o),a=-(t*.07+h*1.5)*(1.25-.45*d);p.xy=o+R(a)*(p.xy-o);n.xy=R(a)*n.xy;}
  else if(is(k,22.)){p.y+=.012*sin(t*.9+p.x*4.);}
  else if(is(k,33.)){c*=1.7;}
  else if(is(k,23.)){ // 編み目。下の段から順に編み上がり、できた壁を波が通る
    float row=clamp((h+.44)*9.-p.y*.85-.18*sin(p.x*2.)+.0,0.,1.),e=1.-row;p.z+=e*e*.9;p.x+=e*.7*sin(r.y*6.28);p.y-=e*.5;if(row<.02)p.y=-50.;
    float w=sin(p.x*2.2+p.y*2.6-t*1.1-h*9.);p.z+=.035*w;n=normalize(n+vec3(-.20,-.24,0.)*cos(p.x*2.2+p.y*2.6-t*1.1-h*9.));}
  else if(is(k,24.)){float b=pow(.5+.5*cos(t*5.2+h*26.),6.);p.z+=b*.018;if(c.r+c.g+c.b<.55)p.z+=b*.022;}
  else if(is(k,34.)){float i=p.z,q=fract(h1(i)+t*(.05+.03*h1(i+9.))+h*.35),a=t*(1.+h1(i+3.))+i*2.+h*6.,y=2.25*(1.-q);vec3 o=vec3((h1(i+5.)-.5)*2.5,y,-.1+h1(i+7.)*.8);
    vec3 s=vec3(p.x,p.y,0.);n=vec3(0.,0.,1.);s.yz=R(a)*s.yz;n.yz=R(a)*n.yz;s.xz=R(a*.6)*s.xz;n.xz=R(a*.6)*n.xz;p=o+s;p.x+=.12*sin(q*9.+i);}
}
float ridge(float x){return .03+.15*abs(fract(x*.55+.3)-.5)+.08*abs(fract(x*1.37+.1)-.5)+.016*sin(x*9.)+.006*sin(x*31.);}
// 場面の切り替え: 画面いっぱいの雪の斜面。数人の滑った跡が、奥からこちらへS字にのびてくる
vec3 curtain(vec2 q,vec4 cu,float m,out vec3 n,out vec3 c,out float d){
  float X=mix(cu.x,cu.y,q.x),Y=mix(cu.z,cu.w,q.y),W=cu.y-cu.x,xm=(q.x-.5)*W,hz=.72;d=q.y;n=vec3(0.,.25,1.);float z=.1;
  vec3 sky=seg<.5?vec3(.16,.42,.80):seg<1.5?vec3(.10,.45,.95):seg<2.5?vec3(.78,.30,.44):seg<3.5?vec3(.05,.07,.20):vec3(.60,.42,.10);
  vec3 sn=seg<1.5?vec3(.70,.75,.83):seg<2.5?vec3(.80,.66,.73):seg<3.5?vec3(.36,.44,.72):vec3(.80,.72,.52);
  float pk=ridge(xm)+hz;
  if(q.y>pk){c=mix(sky*1.15,sky*.55,(q.y-pk)/(1.-pk));return vec3(X,Y,.1);}
  if(q.y>hz){float f=(ridge(xm+.03)-ridge(xm-.03))*14.+.35*sin((pk-q.y)*60.+xm*7.)*smoothstep(0.,.1,pk-q.y);c=mix(sky*.8,sn,.40+.5*smoothstep(-.9,.9,f))*.9;n=normalize(vec3(-f*.5,.4,1.));return vec3(X,Y,.1);}
  float s=q.y/hz,pz=1./(1.06-s),gx=xm*pz*.62,go=smoothstep(.10,.92,m),gy=pz+go*7.;
  float b=sin(gx*2.1+gy*1.3)*sin(gy*.9-gx)*.5;n=normalize(vec3(-cos(gx*2.1+gy*1.3)*.35,.55+.25*b,1.));c=sn*(.80+.16*b+.06*s);
  for(int i=0;i<4;i++){float I=float(i);if(I>1.5+seg*.6)break;
    float at=1.02-(W<cu.w-cu.z?.66:1.12)*clamp(go*1.15-I*.07,0.,1.2),ph=I*2.4+seg,tx=(I-1.)*1.15+sin(log(pz)*5.+ph)*(.75-.12*I),e=gx-tx,w=.075;
    if(s>at){float g=min(abs(e-w*.8),abs(e+w*.8));if(g<w*.45){c=mix(sky*.55,sn,.30);n=normalize(vec3(sign(e)*.9,.2,.6));}}
    float u=(s-at)/.16; // 雪けむりと、滑る人(ゴーグルの光)
    if(u>0.&&u<1.){float sd=cos(log(pz)*5.+ph)>0.?-1.:1.,o=e*sd;if(o>0.&&o<.9*(1.-u)){float f=h1(q.x*91.+q.y*37.);if(f<.55*(1.-o)){Y+=(.34*f+.1*sin(o*7.))*(1.-u)*(1.2-s)*1.5;z+=.2*f;c=sn*1.12;n=vec3(0.,.3,1.);}}}
    // 滑る人: 板、ひざを曲げた体、金髪とゴーグル。大きさは手前ほど大きい
    if(at>-.05&&at<1.){float pa=1./(1.06-at),ta=(I-1.)*1.15+sin(log(pa)*5.+ph)*(.75-.12*I),ln=cos(log(pa)*5.+ph)*.55,z0=.05+.44*(1.06-at);vec2 g=vec2(xm-ta/(pa*.62),(s-at)*hz*(cu.w-cu.z))/z0;g.x+=ln*g.y*.8;
      vec3 w=i==0?vec3(.95,.80,.10):i==1?vec3(.88,.10,.42):i==2?vec3(.36,.28,.62):vec3(.90);float hd=length(g-vec2(0.,.86));bool on=true;
      if(hd<.17)c=abs(g.y-.86)<.065?vec3(1.5,.55,.14):vec3(.86,.72,.42);else if(length((g-vec2(0.,.52))/vec2(.21,.24))<1.)c=w;else if(length((g-vec2(.02,.20))/vec2(.17,.19))<1.)c=vec3(.08);else if(abs(abs(g.x+ln*.9*g.y)-.11)<.04&&g.y>-.42&&g.y<.10)c=vec3(.95,.25,.12);else if(abs(abs(g.x)-.20-.35*(.62-g.y))<.035&&g.y>.18&&g.y<.62)c=w*.7;else on=false;
      if(on){n=normalize(vec3(g.x*2.,.3,1.));return vec3(X,mix(cu.z,cu.w,q.y),.1);}}
  }
  return vec3(X,Y,z);}`,
  looks:[
  { // 概要: 雪の丘に立つ本人、旗門、うしろにベルリンのテレビ塔
    man:{at:[-.05,.02,.10]},
    props:()=>[[3.0,hill,hillC,29,1.75],[.55,gate(.66,.12),(u,v,p)=>p.id>1?red:tint(red,.8),32,.8],[.45,gate(-.86,-.42),(u,v,p)=>p.id>1?blue:tint(blue,.8),32,.8],[1.2,fir(-1.08,-.58,1.5),(u,v,p)=>p.g?(p.t<.45?snow:to(hex('#1f5a40'),snow,.25*sm(.9,1,p.t))):wood,20,1.5],[.7,fir(1.22,-.34,1.05),(u,v,p)=>p.g?(p.t<.45?snow:hex('#24664a')):wood,20,1.4],
      [1.3,tower,towerC,20,.9],[.09,dust(1.05),white,31]]},
  { // 2023: 青空の渦。本人は雲の上に浮き、首がのびる
    man:{at:[0,0,.12],kind:27,lens:25},
    props:()=>[[4.2,swirl,(u,v,p)=>to(hex('#ffffff'),hex('#7fb4ee'),clamp(p.g*1.1)),21,1.15],[1.9,puff(cloudL),(u,v,p)=>to(hex('#9cc4f0'),hex('#ffffff'),clamp(p.n[1]*.6+.55)),22,1.25],[.35,ball([-.98,2.02,-.75],.15),hex('#fff0a8'),33,1.0],[.05,dust(1.1),white,31]]},
  { // 2024: 編み物の壁の前に、証明写真のように立つ
    man:{at:[0,0,.10]},
    props:()=>[[6.6,knit,knitC,23,1.45],[1.0,flat([0,-.05],1.25,.80,.0),(u,v,p)=>{const d=sqrt(v);return tint(hex('#4a3c80'),.75+.35*(floor(d*13)%2))},30,1.5],[.03,dust(1.0),hex('#ff5a86'),31]]},
  { // 2026: スタジオ。のけぞって座る本人、耳のスピーカー、黄色い板
    man:{at:MAN3},
    props:()=>[[1.5,floorW,floorC,29,1.7],[2.3,ear([-.90,1.24,-.52],1.40,-1),earC,24,1.65],[1.8,ear([1.06,1.18,-.62],1.18,1),earC,24,1.5],[.10,stand2(-.92,-.54,.7),silver,20,.8],[.10,stand2(1.08,-.64,.7),silver,20,.8],
      [2.2,board,boardC,35,1.5],[.55,chair,(u,v,p)=>p.id===4||p.id===5?hex('#7c2a22'):hex('#33251c'),20,.85],[.75,desk,(u,v,p)=>tint(wood,.8+.2*sin(p[0]*60+p[2]*9)),20,1.3],[.6,pc,pcC,20,1.05],
      [.30,...keys([DX+.20,DY+.045,DZ+.06],[.17,.020,.085],-.1,.12,red),20,.9],[.45,...keys([-.80,.36,.26],[.32,.035,.11],.25,.30,white),20,1.0],[.20,pick(rod([-1.0,0,.14],[-.62,.33,.32],.014),rod([-.62,0,.14],[-1.0,.33,.32],.014)),ink,20,.7],
      [.9,bill,billC,35,1.15],[.28,fall,(u,v,p)=>billC(u,v,p),34,.8],[.20,mic,(u,v,p)=>p.id===2?silver:ink,35,.75],[.02,dust(.9),hex('#ffe9a0'),31]]}],
  scenes:[
   {n:'Record',phone:1.42,c:'#9a8512',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ff9a3c',fl:0},
   {n:'About',phone:1.5,c:'#3c6ea8',cam:[[1.10,4.7,1.35,.12],[1.10,5.1,1.2,-.25]],key:1.0,amb:.34,sp:.25,rim:'#cfe4ff'},
   {n:'2023',phone:1.5,c:'#1f6fd6',cam:[[1.22,5.0,1.15,-.10],[1.22,4.7,.95,.22]],key:1.05,amb:.40,sp:.2,rim:'#ffe9b0',fl:0},
   {n:'2024',phone:1.5,c:'#6a5aa8',cam:[[1.10,4.6,1.25,0],[1.10,4.9,1.2,.18]],key:1.0,amb:.38,sp:.12,rim:'#ff9ab4'},
   {n:'2026',phone:1.5,c:'#57564a',cam:[[.96,4.9,1.45,.0],[.94,4.5,1.25,.22]],key:1.08,amb:.36,sp:.2,rim:'#ffe27a',fl:.4},
   {n:'Record',phone:1.42,c:'#9a8512',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ff9a3c',fl:0}],
};
