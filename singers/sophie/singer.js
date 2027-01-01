// SOPHIEだけの部分: 色、場面の小物、場面の間の動き。姿は data.js(計算ずみの体、髪、布)と、下の looks の body。顔は作らない
import {hex,tint,mix,clamp,sm,unit,cross,add,N3,dust,G1,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI,pow}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],clamp(k))),hs=(a,b=0,c=0)=>{const x=sin(a*127.1+b*311.7+c*74.7)*43758.5453;return x-floor(x)};
const white=[255,255,255],skin=hex('#e6c3b2'),hairC=hex('#9a3a1f'),lilac=hex('#b79ad0'),deep=hex('#1a1820'),steel=hex('#b9bcc6'),gold=hex('#e0a52c'),pink=hex('#ff2fa4');

/* 形の部品。種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。動きは下の glsl の act */
const M=(f,a,b)=>(f.mesh=[a,b],f);
const flat=(r,y,q=.5)=>(u,v)=>{const a=u*TAU,d=r*pow(v,q);return N3([cos(a)*d,y,sin(a)*d],[0,1,0])};
const pipe=(a,b,r0,r1=r0)=>{const T=unit(b.map((x,i)=>x-a[i])),U=unit(cross(T,abs(T[1])>.9?[1,0,0]:[0,1,0])),V=cross(T,U);
  return(u,v)=>{const w=u*TAU,r=mix(r0,r1,v),n=U.map((x,i)=>x*cos(w)+V[i]*sin(w));return N3(a.map((x,i)=>mix(x,b[i],v)+n[i]*r),n)}};
const ball=(c,r,k=1)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU;return N3([c[0]+cos(a)*q*r,c[1]+y*r*k,c[2]+sin(a)*q*r],[cos(a)*q,y,sin(a)*q])};
const box=(c,s)=>{const A=[s[1]*s[2],s[0]*s[2],s[0]*s[1]],sum=A[0]+A[1]+A[2];const f=(u,v)=>{let q=u*sum*2,g=-1,k=0;if(q>=sum){q-=sum;g=1}while(k<2&&q>A[k])q-=A[k++];u=clamp(q/A[k]);
  const p=[0,0,0],n=[0,0,0],i=(k+1)%3,j=(k+2)%3;n[k]=g;p[k]=c[k]+g*s[k]/2;p[i]=c[i]+(u-.5)*s[i];p[j]=c[j]+(v-.5)*s[j];const o=N3(p,n);o.e=Math.min((.5-abs(u-.5))*s[i],(.5-abs(v-.5))*s[j]);return o};
  f.parts=[0,1,2].flatMap(k=>[-1,1].map(g=>M((a,b)=>{const p=[...c],n=[0,0,0],i=(k+1)%3,j=(k+2)%3;n[k]=g;p[k]+=g*s[k]/2;p[i]+=(a-.5)*s[i];p[j]+=(b-.5)*s[j];const o=N3(p,n);o.e=1;return o},1,1)));return f};
const pick=L=>{const f0=pick0(L);if(L[0][1].parts)f0.parts=L.flatMap(l=>l[1].parts);return f0};
const pick0=L=>{const s=L.reduce((a,l)=>a+l[0],0);return(u,v,R)=>{let q=u*s,i=0;while(i<L.length-1&&q>L[i][0])q-=L[i++][0];return L[i][1](clamp(q/L[i][0]),v,R)}};
// 曲線に沿う管
const along=(P,r)=>(u,v)=>{const a=P(v),T=unit(add(P(v+.004),P(v-.004),-1)),U=unit(cross(T,[.13,.97,.2])),V=cross(T,U),w=u*TAU,n=U.map((x,i)=>x*cos(w)+V[i]*sin(w)),q=typeof r==='function'?r(v):r;return N3(add(a,n,q),n)};
// つや。面の向きだけで決まる、ゴムやビニールの映りこみ
const gloss=(c,n,k=1)=>{const a=Math.max(0,n[0]*-.45+n[1]*.62+n[2]*.64),b=Math.max(0,n[0]*.78+n[1]*.1+n[2]*.6);return to(tint(c,.62+.5*a),white,k*(.85*pow(a,16)+.5*pow(b,22)))};
// 金属の映りこみ: 空と地平線
const chrome=(n,t=lilac)=>{const y=n[1]+.25*n[0]+.12*sin(n[0]*9);return y>.05?to(tint(t,.75),white,sm(.05,.75,y)):to(hex('#15131c'),tint(t,.6),sm(-.35,-1,y))};
// 見る向きで色が変わるフィルム
const RB=['#ff8fd0','#ffd56b','#8df5c8','#7db8ff','#b58bff'].map(hex),film=x=>{x=((x%1)+1)%1*5;const i=floor(x);return to(RB[i],RB[(i+1)%5],sm(0,1,x-i))};

// 手で持つ形のマイク
const mic=s=>{const H=s.head,h=add(add(H.c,H.f,.155),H.u,-.075),g=[0,1,2].map(i=>(s.J['finger2-1.R'][i]+s.J['finger5-1.R'][i])/2),d=unit(add(g,h,-1)),q=k=>add(h,d,k);
  return[[.22,pipe(q(.02),q(.20),.021,.014),hex('#2b2c34'),10,.42],[.05,pipe(q(.016),q(.03),.026),steel,10,.4],[.16,ball(h,.030,1.1),(u,v)=>sin(u*90)*sin(v*60)>0?hex('#e4e4ea'):hex('#7c7d8a'),10,.36]]};
// 唇だけに色をのせる
const lips=(s,g,c)=>{const H=s.head;return[1,-1].map(q=>[.10,(u,v)=>{const x=(u*2-1)*.0235,a=abs(u*2-1),up=(.0085-.0026*Math.exp(-((x/.0045)**2)))*pow(1-a**2.2,.8),lo=.0115*pow(1-a*a,.75),y=-.060+(q>0?up*v:-lo*v)-.0012*a*a,z=g.skinZ(x,y)+.0024+.004*sin(v*PI)*(1-a);
  return N3(add(add(add(H.c,H.r,x),H.u,y),H.f,z),unit(add(H.f,H.u,q*(v-.3)*.8)))},(u,v)=>[...tint(c,q>0?.78+.12*v:1+.45*Math.exp(-(((v-.45)/.22)**2)-(((u-.5)/.25)**2))-.3*(v<.08?1:0)),255],9,.26])};

// 透けて光るゴムの長い手袋
const glove=(f,r)=>abs(r[0])>.255&&(f.arm>.4||f.hand>.2);
const latex=(n,ax)=>{const c=gloss(hex('#edb9b4'),n,1);return abs(ax-.265)<.008?hex('#fff3ee'):c};

/* ---- 概要: 舞台。3段のワゴンに機材をのせて、赤い床までのドレスで歌う */
const CX=.98,CZ=-.28,TR=[.16,.56,.96],post=pick([-1,1].flatMap(a=>[-1,1].map(b=>[1,pipe([CX+a*.34,.07,CZ+b*.20],[CX+a*.34,1.04,CZ+b*.20],.014)])));
const tray=pick(TR.map(y=>[1,box([CX,y,CZ],[.74,.026,.46])])),rail=pick(TR.flatMap(y=>[-1,1].map(b=>[1,pipe([CX-.34,y+.07,CZ+b*.2],[CX+.34,y+.07,CZ+b*.2],.008)])));
const wheel=pick([-1,1].flatMap(a=>[-1,1].map(b=>[1,(u,v)=>{const t=u*TAU,q=v*TAU,r=.042+.018*cos(q);return N3([CX+a*.34+.018*sin(q),.05+r*sin(t)*.85,CZ+b*.2+r*cos(t)],[sin(q),cos(q)*sin(t),cos(q)*cos(t)])}])));
// 機材は手前へかたむく箱。上の面に16個のボタン(順番に光る)
const tilt=(f,y0)=>{const F=tilt0(f,y0);if(f.parts)F.parts=f.parts.map(g=>M(tilt0(g,y0),1,1));return F};
const tilt0=(f,y0)=>(u,v,R)=>{const p=f(u,v,R),c=cos(.42),s=sin(.42),y=p[1]-y0,z=p[2]-CZ,o=N3([p[0],y0+y*c-z*s,CZ+y*s+z*c],[p.n[0],p.n[1]*c-p.n[2]*s,p.n[1]*s+p.n[2]*c]);o.e=p.e;return o};
const sam=tilt(box([CX,1.09,CZ],[.60,.07,.34]),1.05),low=box([CX,.655,CZ],[.56,.14,.32]),low2=box([CX-.08,.235,CZ],[.40,.11,.30]);
const keys=tilt((u,v)=>{const i=floor(u*16),q=u*16%1,o=N3([CX-.26+(i+.15+q*.7)*.0325,1.128,CZ+.10+(v-.5)*.045],[0,1,0]);return o},1.05);
const keyF=(u,v)=>{const p=keys(u,v);p.n=[floor(u*16)/8-1,0,0];return p};
const knobs=tilt((u,v)=>{const i=floor(u*8),a=(u*8%1)*TAU;return N3([CX-.20+(i%4)*.075+cos(a)*.017*sqrt(v),1.14,CZ-.07+floor(i/4)*.075+sin(a)*.017*sqrt(v)],[0,1,0])},1.05);
const beam=(u,v)=>{const i=floor(u*5),x=(u*5%1-.5),w=mix(.03,.34,v);return N3([mix([-1.5,-.8,0,.8,1.5][i],[-1.15,-.55,.05,.5,.95][i],v)+x*w*2,mix(3.0,.02,v),mix(-.95,-.25,v)+.03*i],[0,0,1])};

/* ---- 2015: 素材の音。まん中のかたまりが、スクロールでゴム→風船→泡→金属→ばねのように変わる */
const SC=['#ffd21f','#ff4f9a','#28c5f0'].map(hex);
// 水色、桃、黄のすべり台: 上が開いた管をらせんに
const slide=(t0,r,dir,y0,y1,w=.15)=>M((u,v)=>{const P=q=>{const a=t0+dir*q*TAU*.92;return[cos(a)*r,mix(y0,y1,q),sin(a)*r]},a=P(v),T=unit(add(P(v+.01),P(v-.01),-1)),S=unit(cross(T,[0,1,0])),U=cross(S,T),w0=-PI*1.06+u*PI*1.12,n=S.map((x,i)=>x*cos(w0)+U[i]*sin(w0)),o=N3(add(a,n,w),n.map(x=>-x));o.e=Math.min(u,1-u);return o},26,90);
const slideC=c=>(u,v,p)=>{const k=gloss(c,p.n,1);return p.e<.04?to(c,white,.55):tint(k,.72+.34*Math.max(0,-p.n[1]*-1)+.1*(floor(v*12)%2))};
const bubs=(N,sd,R0,r0,r1)=>(u,v)=>{const i=floor(u*N),a=hs(i,sd)*TAU,d=R0*(.55+.6*hs(i,sd,2)),r=mix(r0,r1,hs(i,sd,3)**2),q=(u*N%1)*TAU,y=1-2*v,z=sqrt(1-y*y);return N3([cos(a)*d+cos(q)*z*r,.1+hs(i,sd,4)*2.3+y*r,sin(a)*d*.8+sin(q)*z*r],[cos(q)*z,y,sin(q)*z])};
const bubC=(u,v,p)=>{const e=1-abs(p.n[2]);return tint(film(p.n[1]*.6+p.n[0]*.5+u*7),.25+1.0*e*e)};
const spring=(x,z,c)=>M(along(v=>{const a=v*TAU*9;return[x+cos(a)*.10,.03+v*.62,z+sin(a)*.10]},.020),8,220);
const loon=(c,r,col)=>[[1.5*r/.2,M(ball(c,r,1.16),26,20),(u,v,p)=>gloss(col,p.n,1),20,.9],[.10,M(pipe([c[0],c[1]-r*1.27,c[2]],[c[0],c[1]-r*1.13,c[2]],r*.13,r*.04),10,2),tint(col,.8),20,.7],[.08,along(v=>[c[0]+.03*sin(v*9),mix(c[1]-r*1.25,.03,v),c[2]+.03*cos(v*7)],.003),hex('#d8d4de'),32,.35]];

/* ---- 2018: 紫の空と水。セロハンのスカートは data.js の布 */
const wv=(x,z)=>.020*sin(x*3.1+z*5+sin(z*2.3)*1.4)+.012*sin(x*7-z*9+sin(x*2)*2)+.006*sin(x*17+z*21);
const water=(u,v)=>{const a=u*TAU,d=.15+1.75*pow(v,.62),x=cos(a)*d+.22,z=sin(a)*d*.85+.1,y=.012+wv(x,z)*.6,e=.01;return Object.assign(N3([x,y,z],unit([-(wv(x+e,z)-wv(x-e,z))/(2*e)*1.6,1,-(wv(x,z+e)-wv(x,z-e))/(2*e)*1.6])),{d})};
const waterC=(u,v,p)=>{const g=p.n[0]*2.4+p.n[2]*3.2,x=p[0],c=g>.28?to(hex('#a98bc4'),hex('#fbe9ff'),sm(.28,.8,g)):to(hex('#3a2a52'),hex('#7e5f9e'),sm(-.8,.28,g));
  const q=Math.exp(-(((x+.62)/.75)**2)-((p[2]-.75)/.35)**2);return tint(to(c,x<-.5?hex('#d08a30'):hex('#5b6fe0'),.5*q*(g>0?1:.5)),1-.55*sm(1.0,1.9,p.d)*(p[0]<.2?1.5:1))};
const cl=(x,y)=>{let s=0,a=.5,f=1.3;for(let i=0;i<4;i++){s+=a*sin(x*f+2.1*i+1.7*sin(y*f*1.3+i))*cos(y*f*1.5-i*1.3+1.1*sin(x*f*.9));a*=.55;f*=2.05}return s};
const sky=(u,v,R)=>{let x,y,c;for(let i=0;i<7;i++){x=-1.35+R()*3.5;y=.05+R()*2.9;c=cl(x*1.1+2,y*1.6);if(R()<(.05+.95*sm(-.1,.55,c))*sm(-1.35,-.3,x)*sm(2.95,2.2,y))break}const a=x/2.1;return Object.assign(N3([sin(a)*1.9,y,-1.15-.25*cos(a)+.45*a*a*.4],[0,0,1]),{k:c,x})};
const skyC=(u,v,p)=>{const k=sm(-.1,.7,p.k),e=1;const w=Math.exp(-(((p.x-.95)/.7)**2)-((p[1]-1.75)/.45)**2);return tint(to(to(hex('#6b4a8c'),hex('#b286bd'),k),hex('#f1ecdf'),.9*w*k),(.72+.45*k)*e)};
const ray=(u,v)=>{const i=floor(u*6),q=u*6%1-.5,x0=-2.1+i*.34,t=v;return N3([x0+t*-.0+q*.09*(1+t)+ (1-t)*.95,mix(.15,2.8,1-t),-1.05],[0,0,1])};
/* 2018の体にぬる色 */
const SQ=[['#1f9a72',3],['#53d6a0',2],['#d9c24a',1.4],['#5a62d8',1.6],['#2a6f8f',2],['#0f1716',2.4]].flatMap(([c,w])=>Array(Math.round(w*5)).fill(hex(c)));
const cell=(a,b)=>{const i=floor(a),j=floor(b);let m=9,id=0;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++){const d=Math.hypot(i+x+.5+.4*(hs(i+x,j+y)-.5)*2-a,j+y+.5+.4*(hs(j+y,i+x)-.5)*2-b);if(d<m){m=d;id=hs(i+x,j+y,5)}}return[m,id]};
const sequin=(a,y)=>{const[d,id]=cell(a*17,y*58);return d>.46?hex('#0d0c10'):tint(SQ[floor(id*SQ.length)],.55+1.5*hs(id*99)**3)};
const gem=(a,y)=>{const[d,id]=cell(a*7,y*62);return d>.44?hex('#2a0d12'):to(['#7d1f1a','#c2701c','#e0b04a','#4a1410','#a63a22'].map(hex)[floor(id*5)],white,.75*sm(.20,.05,d)*(id>.5?1:.3))};

/* ---- 2024: 宇宙。小惑星と、桃色の光の線と、とけた金属 */
const ast=(d)=>{const[x,y,z]=d;let r=.50+.07*sin(x*3+1.2*sin(y*2.5))+.05*sin(y*4.2+z*2)+.035*sin(z*6.5-x*3)+.007*sin(x*13+3*sin(y*7))*sin(z*11+2*sin(x*9))+.004*sin(z*23+4*sin(y*13))*sin(x*21-y*17);for(let i=0;i<30;i++){const y0=1-2*((i*.618)%1),q=sqrt(1-y0*y0),a=i*2.4,c=x*cos(a)*q+y*y0+z*sin(a)*q,w=.08+.22*hs(i,9)**2,t=Math.acos(clamp(c,-1,1))/w;if(t<1.5)r+=w*.34*(t<1?t*t-1+.25*t**6:.25*sm(1.5,1,t))}return r};
const rock=(u,v,R)=>{u=(u+R()*.03)%1;const y=1-2*v,q=sqrt(1-y*y),a=u*TAU,d=[cos(a)*q,y,sin(a)*q],r=ast(d),U=unit(cross(d,abs(y)>.9?[1,0,0]:[0,1,0])),V=cross(d,U),e=.015,g=k=>(ast(unit(add(d,k,e)))-ast(unit(add(d,k,-e))))/(2*e*r);return Object.assign(N3([d[0]*r*1.22,d[1]*r*.95,d[2]*r],unit(add(add(d,U,-g(U)),V,-g(V)))),{r})};
const LZ=[[[-1.9,2.75,-.5],[1.5,-.3,.35]],[[-1.95,.75,-.6],[1.9,2.5,-.5]],[[-.75,2.9,-.7],[-1.9,1.25,-.1]],[[.15,2.05,.75],[1.95,.6,.5]]];
const laser=pick(LZ.map(([a,b])=>[1,(u,v)=>{const g=u<.55?.006:.030*((u-.55)/.45)**1.5+.006,q=u*91%1*TAU,T=unit(add(b,a,-1)),U=unit(cross(T,[0,0,1])),V=cross(T,U);return Object.assign(N3(a.map((x,i)=>mix(x,b[i],v)+(U[i]*cos(q)+V[i]*sin(q))*g),[0,0,1]),{g})}]));
// とけた金属の糸
const goo=(k,a0,r0,y0)=>along(v=>{const a=a0+v*(3.6+k*.5);return[cos(a)*(r0+.10*sin(v*9+k)),y0+.34*sin(a*1.3+k)+.10*sin(v*21+k*2),sin(a)*(r0*.82+.08*cos(v*11+k))]},v=>.006+.034*pow(.5+.5*sin(v*23+k*3+2*sin(v*7)),3)*sin(v*PI)+.008*sin(v*PI));
const stars=(u,v,R)=>{const a=R()*TAU,y=R()*3.1-.1,r=1.25+R()*.9;return Object.assign(N3([cos(a)*r,y,sin(a)*r*.9-.1],[0,0,1]),{k:R()})};
const drop=(u,v)=>{const i=floor(u*16),a=hs(i,3)*TAU,d=.72+.5*hs(i,4),r=.012+.035*hs(i,5)**2,q=(u*16%1)*TAU,y=1-2*v,z=sqrt(1-y*y);return N3([cos(a)*d+cos(q)*z*r,.45+hs(i,6)*1.5+y*r,sin(a)*d*.8+sin(q)*z*r],[cos(q)*z,y,sin(q)*z])};

export const singer={
  name:'SOPHIE',label:'#f2c14a',vinyl:'#a98bc4',words:[],
  glsl:`
vec3 film(float x){x=fract(x)*4.;vec3 a=vec3(1.,.56,.82),b=vec3(1.,.84,.42),d=vec3(.52,.95,.80),e=vec3(.52,.62,1.);float f=smoothstep(0.,1.,fract(x));return x<1.?mix(a,b,f):x<2.?mix(b,d,f):x<3.?mix(d,e,f):mix(e,a,f);}
float wob(vec3 d,float s,float q){return sin(d.x*s+q)*sin(d.y*s*1.1+q*1.3)*sin(d.z*s*.9-q*.8)+.5*sin(d.y*s*1.9-q*1.1+d.x*2.);}
// ひとつのかたまりが、ゴム(波打つ)→風船→泡(ふちだけ)→金属(角ばる)→ばね(横じま)と変わる
float body(vec3 d,float h){
  float a=smoothstep(-.30,-.20,h),b=smoothstep(-.13,-.04,h),c=smoothstep(.03,.12,h),e=smoothstep(.17,.27,h);
  float r=.43+.085*wob(d,4.2,t*1.1);
  r=mix(r,.50*(1.+.12*d.y-.16*pow(max(0.,-d.y),5.)),a);r=mix(r,.53+.016*wob(d,2.4,t*1.7),b);
  vec3 q=abs(d);float oc=.60/(pow(pow(q.x,5.)+pow(q.y,5.)+pow(q.z,5.),.2))*.80+.03*wob(d,5.,t*.5);r=mix(r,oc,c);
  return mix(r,.44+.085*sin(d.y*26.+t*1.2+atan(d.x,d.z)),e);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(is(k,35.)||is(k,36.)||is(k,37.)){p=transpose(mat3(modelMatrix))*p;n=transpose(mat3(modelMatrix))*n;} // 空と光は、人を回しても背景にとどまる
  if(is(k,24.)||is(k,33.)){
    vec3 d=normalize(p);d.xz=R(t*.22+h*3.)*d.xz;float e=.02;vec3 u1=normalize(cross(d,abs(d.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.))),v1=cross(d,u1);
    float R0=body(d,h),ga=(body(normalize(d+u1*e),h)-R0)/e,gb=(body(normalize(d+v1*e),h)-R0)/e;n=normalize(d-u1*ga/R0-v1*gb/R0);
    float sq=1.+.05*sin(t*2.1);p=d*R0*vec3(1./sqrt(sq),sq,1./sqrt(sq))+vec3(0.,1.12+.03*sin(t*.9),0.);
    float a=smoothstep(-.30,-.20,h),b=smoothstep(-.13,-.04,h),cc=smoothstep(.03,.12,h),f=smoothstep(.17,.27,h);
    float s1=pow(max(0.,dot(n,normalize(vec3(-.45,.62,.64)))),18.),s2=pow(max(0.,dot(n,normalize(vec3(.78,.1,.6)))),26.),y=n.y+.25*n.x+.12*sin(n.x*9.+t*.6),rim=pow(1.-abs(n.z),2.);
    vec3 m1=mix(vec3(1.,.80,.10)*(.55+.5*max(0.,n.y)),vec3(1.),s1*.9+s2*.5),m2=mix(vec3(1.,.16,.50)*(.6+.45*max(0.,n.y)),vec3(1.),s1+s2*.5);
    vec3 m3=film(n.y*.5+n.x*.4+t*.08)*(.10+1.3*rim)+s1,m4=y>.05?mix(vec3(.50,.48,.58),vec3(1.15),smoothstep(.05,.75,y)):mix(vec3(.05,.05,.08),vec3(.45,.40,.52),smoothstep(-.3,-1.,y)),m5=mix(vec3(.10,.72,.95)*(.5+.55*max(0.,n.y)),vec3(1.),s1*.8+s2*.4);
    c=mix(mix(mix(mix(m1,m2,a),m3,b),m4,cc),m5,f);
    if(is(k,33.)&&b*(1.-cc)<.5)p.y=-9.;}
  else if(is(k,25.)){float q=p.y+t*.10*(.6+fract(c.r*7.));p.y=mod(q,2.6);p.x+=.05*sin(t*.8+p.y*3.);c*=smoothstep(2.6,2.2,p.y)*smoothstep(0.,.2,p.y);}
  else if(is(k,31.)){float g=sin(p.x*9.-t*1.3+p.z*6.)*sin(p.z*13.+t*.9+p.x*4.);p.y+=.010*g;c*=.90+.30*g;n.y=1.;}
  else if(is(k,35.)){p.x+=.05*sin(t*.10+p.y*1.3);}
  else if(is(k,36.)){c*=.34+.30*sin(t*.3+p.x*2.2)*sin(t*.21+p.x*1.1);}
  else if(is(k,37.)){float f=smoothstep(.0,.9,3.-p.y);c*=(.34+.14*sin(t*.5+floor(p.x*1.6)*2.))*mix(1.2,.35,f);}
  else if(is(k,38.)){float i=(n.x+1.)*8.,q=mod(t*5.,16.);float o=1.-smoothstep(.4,1.3,abs(i-floor(q)));c=mix(c,vec3(2.2,.5,.9),o);n=vec3(0.,.8,.6);}
  else if(is(k,26.)){p.xz=R(t*.13+h*1.6)*p.xz;n.xz=R(t*.13+h*1.6)*n.xz;float a=.35;p.xy=R(a)*p.xy;n.xy=R(a)*n.xy;p.y+=1.14;c+=vec3(.55,.02,.28)*pow(max(0.,dot(n,normalize(vec3(.7,.45,.2)))),3.);}
  else if(is(k,27.)){p.y-=1.12;p.xz=R(-t*.16-h*1.2)*p.xz;n.xz=R(-t*.16-h*1.2)*n.xz;p.y+=1.12+.03*sin(t*.7+p.x*3.);float y=n.y+.3*n.x;c=y>.05?mix(vec3(.34,.33,.42),vec3(1.2,1.12,1.2),smoothstep(.1,.8,y)):mix(vec3(.03,.03,.05),vec3(1.,.12,.56),smoothstep(-.1,-.9,y));}
  else if(is(k,39.)){c*=1.5+.4*sin(t*2.3+p.x*3.);}
  else if(is(k,34.)){c*=.55+.75*sin(t*(.5+r.x*1.6)+r.y*60.);}
  else if(is(k,32.)){p.x+=.02*sin(t*.9+p.y*2.);}
}
// 場面の間: 粒がみんな集まって大きなシャボン玉になり、ふくらんで、次の形へはじける
#define TRAVEL
vec3 curtain(vec2 q,vec4 cu,float m,out vec3 n,out vec3 c,out float d){
  float y=1.-2.*q.x,s=sqrt(max(0.,1.-y*y)),a=q.y*6.28318;n=vec3(cos(a)*s,y,sin(a)*s);
  float R1=.52+.50*smoothstep(.15,.75,m)+.03*wob(n,2.2,t*2.2)*(1.+2.*abs(vel));
  float z=abs(n.z),rim=pow(1.-z,2.2);vec3 l=normalize(vec3(-.45,.62,.64));
  c=film(n.y*.55+n.x*.35+.25*wob(n,1.7,t*.6)+t*.07)*(.13+1.5*rim);
  c+=1.4*pow(max(0.,dot(n,l)),60.)+.8*pow(max(0.,dot(n,-l)),90.);d=.35+.5*(1.-y)*.5;
  return n*vec3(R1,R1,R1)+vec3(0.,1.12,0.);}`,
  looks:[
  { // 概要: 2018年の舞台。床までの赤いドレス(形は創作)と、機材をのせた3段のワゴン
    fig:0,hairC,hair:{hair:{w:3.4,curl:.017,freq:1.35,sway:.6}},
    cloth:{skirt:{w:5.2,size:.95,sway:(u,v)=>v*v*.5,col:(u,v)=>{const q=sin(u*TAU*17+3*sin(u*TAU*3)+v*2)*.5+.5;return tint(to(hex('#8c0d1c'),hex('#f02a3a'),q),.8+.35*v)}}},
    body:(r,f,p,n)=>{const[x,y,z]=r,ax=abs(x);if(glove(f,r))return{c:latex(n,ax),lift:.003};if(f.head>.35||f.arm>.42||f.hand>.3||y>1.245+.022*sin(ax*26)||ax>.15&&y>1.2)return{c:skin};
      const a=Math.atan2(z,x);return{c:y<.1?hex('#7a0c18'):to(gloss(hex('#d31a2c'),n,.5),hex('#5f0812'),.55*sm(.94,1,cos(a*12))),cloth:1,lift:.006+.006*sm(1.215,1.245,y)}},
    props:(s,g)=>[...lips(s,g,hex('#c4473f')),...mic(s),
      [2.0,tray,(u,v,p)=>p.e<.008?white:chrome(p.n,hex('#c8c4d2')),20,.9],[1.1,post,(u,v,p)=>chrome(p.n,hex('#c8c4d2')),20,.6],[.5,rail,(u,v,p)=>chrome(p.n,hex('#c8c4d2')),20,.5],[.5,wheel,hex('#4a4854'),20,.6],
      [1.5,sam,(u,v,p)=>p.e<.006?hex('#8c8a98'):hex('#3a3844'),20,.8],[.35,keyF,hex('#8c8a98'),38,.5],[.16,knobs,hex('#e8e6ee'),30,.4],[1.1,low,(u,v,p)=>p.e<.006?hex('#8c8a98'):hex('#2c2a34'),20,.9],[.8,low2,(u,v,p)=>p.e<.006?hex('#8c8a98'):hex('#2c2a34'),20,.9],
      [1.9,beam,hex('#ff5a78'),37,.62],[1.2,flat(1.5,0),(u,v)=>tint(hex('#6a2030'),1.2-v*.9),30,.85],[.05,dust(1.1),hex('#ffc0cc'),7]]},
  { // 2015: 人はいない。素材の音だけの時期
    props:()=>[[9.0,ball([0,0,0],1),white,24,1.25],[1.6,ball([0,0,0],1),white,33,.55],
      [3.4,slide(2.4,.98,-1,1.98,.20),slideC(SC[2]),20,1.0],[3.4,slide(5.5,.98,-1,1.98,.20),slideC(SC[1]),20,1.0],
      ...loon([-.95,1.95,-.55],.20,SC[0]),...loon([.98,1.62,.25],.16,hex('#ff5f3d')),...loon([1.22,2.05,-.45],.14,hex('#b48bff')),
      [.9,spring(-.62,.72),(u,v,p)=>chrome(p.n,hex('#c6c2d4')),20,.6],[.7,spring(.70,.78),(u,v,p)=>gloss(SC[0],p.n,1),20,.6],
      [1.5,bubs(46,1,1.15,.02,.10),bubC,25,.42],[.8,flat(1.3,0),(u,v)=>tint(hex('#4b3f70'),1.1-v*.9),30,.8]]},
  { // 2018: ジャケットの姿。紫の空、水、黒い岩、セロハンのスカート
    fig:1,hairC,hair:{hair:{w:3.4,curl:.017,freq:1.35,sway:.35}},
    cloth:{rock:{w:1.3,size:.95,col:(u,v)=>{const a=u*TAU,f=floor((a+.2)/(PI/2))%4;return tint(hex('#39353f'),[1.1,.8,.95,1.25][f]*(v>.72?1.35:1))}},
      cello:{w:6.5,size:.78,sway:(u,v)=>v*v*.25,col:(u,v)=>{const a=u*TAU-PI,b=.5+.5*cos(a+PI-.5),k=sin(u*121+v*37+3*sin(v*23+u*39))*sin(v*71-u*83+2*sin(u*61)),g=to(hex('#c9781c'),hex('#f2b53a'),hs(floor(u*40),floor(v*14))),w=sm(.2,.85,b+.18*sin(v*9+u*11)-.28*v);
        let c=to(to(hex('#6a5fd6'),hex('#c6a4e6'),.5+.5*sin(u*33+v*8)),g,w);if(v<.10)c=to(c,hex('#d9cfd8'),.5);c=to(c,hex('#3a2350'),.35*sm(-.1,-.7,k));return to(c,white,.85*sm(.72,.92,k)+.35*sm(.96,1,v))}}},
    body:(r,f,p,n)=>{const[x,y,z]=r,ax=abs(x),a=Math.atan2(z,x);if(glove(f,r))return{c:latex(n,ax),lift:.003};
      if(f.arm<.4&&y>1.408&&y<1.462)return{c:gem(a*2.4,y),cloth:1,lift:.008+.003*hs(floor(a*17),floor(y*62))};
      if(f.head>.35||f.arm>.42||f.hand>.3||ax>.15&&y>1.2)return{c:skin};
      const top=1.235+.014*sin(a*3);if(y>top)return{c:skin};
      if(y>top-.045){const k=sin(a*31+y*90)*sin(y*160+a*13);return{c:to(hex('#d79a1e'),hex('#ffe27a'),.5+.5*k),cloth:1,lift:.012+.010*k}}
      if(y>.95){const s=sin(a*13);return{c:s>.72?hex('#e8dfd0'):s>.45?hex('#4b4038'):to(hex('#a88a6a'),gold,.5+.5*sin(a*5+y*20)),cloth:1,lift:.006}}
      if(x<0&&y<.90)return{c:y>.885?hex('#15131a'):sequin(a*1.2,y),cloth:1,lift:.003};return{c:y>.84?hex('#cfc7d4'):skin,cloth:y>.84}},
    props:(s,g)=>[...lips(s,g,hex('#c0685c')),[5.2,water,waterC,31,1.15],[5.0,sky,skyC,35,1.5],[.9,ray,hex('#d9b7cf'),36,.9],[.04,dust(1.2),hex('#f3dcff'),7]]},
  { // 2024: 人はいない。SOPHIEの名がついた小惑星
    props:()=>[[11,rock,(u,v,p)=>tint(to(hex('#5d5868'),hex('#a9a2b4'),sm(.40,.60,p.r)),.85+.3*hs(floor(u*300),floor(v*200))),26,1.95],[1.4,goo(0,.3,.92,1.18),white,27,.55],[1.4,goo(1,2.6,.86,1.0),white,27,.55],[1.2,goo(2,4.5,1.0,1.25),white,27,.5],[.5,drop,white,27,.5],
      [1.5,laser,(u,v,p)=>p.g<.0062?hex('#ffc4ea'):pink,39,.55],[.9,stars,(u,v,p)=>p.k>.9?hex('#ff9ad6'):white,34,.34]]}],
  scenes:[
   {n:'Record',phone:1.42,c:'#6b4f86',cam:[[1,3.95,1.45,0]],key:1.0,amb:.26,sp:1.0,rim:'#ffe2a8',fl:0},
   {n:'About',phone:1.6,c:'#7a1626',cam:[[1.08,4.6,1.35,.05],[1.25,3.7,1.3,.25]],amb:.50,sp:.4,rim:'#ff9aa8'},
   {n:'2015',phone:1.6,c:'#3a5fb0',cam:[[1.12,4.9,1.7,-.1],[1.12,4.6,1.3,.30]],key:.85,amb:.55,sp:.5,rim:'#fff0b0'},
   {n:'2018',phone:1.75,c:'#8a68ac',cam:[[.86,3.9,1.10,.0],[1.0,3.1,1.15,-.25]],amb:.58,sp:.45,rim:'#ffd9f6'},
   {n:'2024',phone:1.5,c:'#5c0d3c',cam:[[1.14,4.3,1.2,.1],[1.14,3.6,1.5,-.3]],key:1.05,amb:.30,sp:.3,rim:'#ff4fb4',fl:0},
   {n:'Record',phone:1.42,c:'#6b4f86',cam:[[1,3.95,1.45,0]],key:1.0,amb:.26,sp:1.0,rim:'#ffe2a8',fl:0}],
};
