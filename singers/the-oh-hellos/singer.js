// The Oh Hellosだけの部分: 小物、色、場面。手紙の流れ: 消印 → 楽器 → 起き上がる紙の谷 → 封筒 → 4つの風
import {hex,tint,mix,sm,rnd,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,SWAY,FLOAT,DUST,STILL} from './stage.js';import {joint,front} from './figure.js';import {unit,cross,add} from '../parts.js';
const {sin,cos,abs,sqrt,PI,floor,max,min,hypot}=Math,H=hex,to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const LETTER=13,FLAP=14,POP=15,FLY=16; // engine.js の pose で動く: 便せん、ふた、起き上がる紙、鳥
const wood=H('#7a4a2b'),dark=H('#33241c'),cream=H('#efe3c8'),brass=H('#d0a045'),steel=H('#b9b6b0'),ink=H('#4a2c1a'),green=H('#9db878'),red=H('#8c3340'),blue=H('#2f7590'),gold=H('#d9ae4c');
const grain=(c,k=60)=>(u,v,p)=>tint(c,.84+.16*sin((p[0]+p[1]*.7+p[2])*k+3*sin(p[1]*9)));
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.55);
// 折れ線の幅 [高さ0-1, 幅] をなめらかにつなぐ
const prof=P=>v=>{for(let i=1;i<P.length;i++)if(v<=P[i][0]){const k=(v-P[i-1][0])/(P[i][0]-P[i-1][0]);return mix(P[i-1][1],P[i][1],k*k*(3-2*k))}return P.at(-1)[1]};
// 手書きふうの線。読める文字ではない
const scrawl=(x,y,z,w,s,seed,o,c=H('#2a2622'),r=.0045)=>{const R=rnd(seed),L=[];let a=x;while(a<x+w-.04){const l=min(x+w-a,.11+.17*R()),q=R()*9,n=max(2,Math.round(l/.034)),x0=a;L.push(...tube(t=>[x0+t*l+.010*sin(t*n*TAU+1),y+s*(.42*sin(t*n*TAU)+.38*sin(t*n*2.3+q)*(t<.2?1.5:.7)),z],r,c,{nu:4,nv:n*7,w:3.5,...o}));a+=l+.045}return L};

/* 弦楽器。下が原点 */
function fiddle(k,top,side,neckL,holes){const wd=prof([[0,.02],[.07,.12],[.24,.19],[.42,.16],[.54,.115],[.66,.125],[.82,.15],[.94,.11],[1,.02]]),h=.48,L=[];
  const col=(u,v)=>{const x=(u*2-1)*wd(v),y=(v-.62)*h;if(!holes){const d=hypot(x,y);if(d<.046)return H('#140d0a');if(d<.056)return cream}else if(v>.36&&v<.6&&abs(abs(x)-.062-.012*sin((v-.36)*26))<.006)return H('#140d0a');return abs(abs(u*2-1)-.96)<.035?tint(side,.6):tint(top,.9+.1*sin(u*70))};
  L.push(face((u,v)=>[(u*2-1)*wd(v),v*h,.045+(holes?.018*sin(u*PI)*sin(v*PI):0)],col,{nu:20,nv:34,w:1.6}),face((u,v)=>[(u*2-1)*wd(v),v*h,-.045],side,{nu:6,nv:20}),...[-1,1].map(s=>face((u,v)=>[s*wd(v),v*h,(u-.5)*.09],side,{nu:2,nv:28})));
  L.push(...set(box([0,h*.8+neckL/2,.056],[.044,neckL,.02],(u,v,p)=>!holes&&(p[1]*22)%1<.1?steel:H('#2b1b14')),{nv:26}),...box([0,h*.8+neckL+.06,.045],[holes?.03:.07,.14,.022],dark),...box([0,.1,.058],[holes?.03:.13,holes?.16:.02,.012],dark));
  if(holes){L.push(...box([0,.2,.075],[.09,.035,.006],cream),...ball([0,h*.8+neckL+.14,.045],[.018,.028,.022],dark,{nu:10,nv:8}))}
  const S=holes?4:6;for(let i=0;i<S;i++){const x=(i-(S-1)/2)*(holes?.011:.0075);L.push(...rod([x,.11,holes?.084:.071],[x*.7,h*.8+neckL,.07],.0011,cream,{w:5,nu:4}));L.push(...ball([(i%2?1:-1)*(holes?.032:.048),h*.8+neckL+.02+(i>>1)*.036,.045],[.013,.008,.008],brass,{nu:8,nv:6,w:2}))}
  return move(L,[0,0,0],[0,0,0],k)}
function banjo(){const L=[],r=.165,c=.17;
  L.push(face((u,v)=>[cos(u*TAU)*v*r,c+sin(u*TAU)*v*r,.04],(u,v)=>v>.93?steel:tint(H('#f1ead9'),.94+.06*sin(v*30)),{nu:36,nv:10,w:1.7}),face((u,v)=>[cos(u*TAU)*r*1.03,c+sin(u*TAU)*r*1.03,(v-.5)*.085],(u,v)=>v>.8||v<.12?steel:wood,{nu:40,nv:6,w:1.6}));
  L.push(face((u,v)=>[cos(u*TAU)*v*r*1.1,c+sin(u*TAU)*v*r*1.1,-.045-.02*(1-v)],grain(H('#8a4a28')),{nu:30,nv:5}));
  for(let i=0;i<16;i++){const a=i/16*TAU;L.push(...rod([cos(a)*r*1.05,c+sin(a)*r*1.05,-.035],[cos(a)*r*1.05,c+sin(a)*r*1.05,.048],.0045,brass,{nu:5,w:3}))}
  L.push(...set(box([0,.63,.05],[.042,.6,.02],(u,v,p)=>(p[1]*19)%1<.1?steel:abs((p[1]*19/2)%1-.5)<.06&&abs(p[0])<.008?cream:H('#2b1b14')),{nv:30}),...box([0,.99,.042],[.075,.14,.02],dark),...box([0,.12,.056],[.07,.012,.022],wood));
  for(let i=0;i<5;i++){const x=(i-2)*.008;L.push(...rod([x,.03,.05],[x*.8,.93,.066],.0011,cream,{w:5,nu:4}));L.push(...ball([(i%2?1:-1)*.05,.95+(i>>1)*.035,.042],[.014,.009,.009],cream,{nu:8,nv:6,w:2}))}
  return L}
const drum=(c,r,h,col,rot=[0,0,0])=>move([face((u,v)=>[cos(u*TAU)*r,(v-.5)*h,sin(u*TAU)*r],(u,v)=>v>.86||v<.14?brass:abs((u*8)%1-.5)<.045?steel:tint(col,.85+.25*sin(u*TAU*2+1)),{nu:44,nv:12,w:1.4}),...[1,-1].map(s=>face((u,v)=>[cos(u*TAU)*v*r,s*h/2,sin(u*TAU)*v*r],(u,v)=>v>.95?brass:tint(H('#e9dfca'),.95-.12*(v<.4)),{nu:36,nv:10,w:1.2}))],c,rot);
const cym=(c,r,t)=>[...move(lathe([0,0,0],[[0,.05],[r*.18,.035],[r*.22,.02],[r,0]],(u,v)=>tint(brass,.85+.3*(sin(v*70)>0)),{nu:44,nv:18,w:1.6}),c,[t,0,.1]),...rod([c[0],0,c[2]],[c[0],c[1]+.09,c[2]],.008,steel,{w:2}),...[0,1,2].flatMap(i=>rod([c[0],.26,c[2]],[c[0]+.2*cos(i*2.1),.0,c[2]+.2*sin(i*2.1)],.007,steel,{w:2}))];
const mic=(x,z,y,d)=>[...lathe([x,0,z],[[0,.025],[.12,.02],[.13,.008],[.13,0]],dark),...rod([x,.02,z],[x,y,z],.009,steel,{w:3}),...move([...lathe([0,-.13,0],[[0,0],[.017,.0],[.022,.12],[.024,.13]],H('#4a4644'),{nu:14,w:2.5}),...ball([0,.025,0],[.034,.036,.034],(u,v)=>sin(u*130)*sin(v*60)>0?steel:H('#7a7773'),{w:4})],[x,y+.05,z+.05],[-.95,d,0],1.1)];

// ---- どんな人たち: お母さんの誕生日から始まった、にぎやかな楽器の部屋。まん中の2本のマイクは2人の場所
function room(){const L=[];
  // じゅうたん
  L.push(face((u,v)=>[(u-.5)*2.3,.006,(v-.5)*1.35+.05],(u,v)=>{const x=abs(u-.5)*2.3,y=abs(v-.5)*1.35,e=min(1.15-x,.675-y);if(e<.03)return cream;if(e<.12)return abs(((x+y)*9)%1-.5)<.25?H('#c08a3e'):H('#5a2028');const q=abs(((x*4)%1)-.5)+abs(((y*4)%1)-.5);return q<.22?H('#d9b26a'):q<.36?H('#2f5f70'):H('#7c2c34')},{nu:24,nv:16,w:.8}));
  L.push(...mic(-.30,.36,1.36,.2),...mic(.27,.36,1.24,-.2));
  // 後ろに2台のドラム
  for(const[s,c]of[[-1,H('#8fae62')],[1,H('#2f7590')]]){L.push(...drum([s*.42,.3,-.42],.27,.34,c,[PI/2,0,0]),...drum([s*.76,.55,-.2],.15,.13,c,[.18,0,-s*.12]),...drum([s*.27,.73,-.4],.115,.16,c,[.35,0,s*.1]),...drum([s*.55,.73,-.42],.125,.17,c,[.35,0,-s*.1]),...cym([s*.93,1.22,-.45],.23,.22),...cym([s*.14,1.12,-.62],.18,.26));for(const i of[0,1,2])L.push(...rod([s*.76,.48,-.2],[s*.76+.15*cos(i*2.1+.4),0,-.2+.15*sin(i*2.1+.4)],.008,steel,{w:2}))}
  // 手前に弦楽器
  L.push(...move(fiddle(1.12,H('#cf9048'),H('#6b3a20'),.4,false),[-.88,.03,.26],[-.2,.3,.13]),...move(banjo(),[.86,.03,.26],[-.2,-.3,-.14],1.05),...move(fiddle(.78,H('#b5602c'),H('#6e2f18'),.27,true),[1.2,.03,.1],[-.22,-.45,-.2]),...rod([1.22,.02,.34],[1.38,.62,.08],.006,H('#5a3420'),{w:3}));
  // アコーディオン
  const ac=[...box([-.15,.17,0],[.07,.34,.18],red),...box([.17,.17,0],[.09,.34,.18],red),face((u,v)=>[-.115+u*.24,.34-.0*v+.012*abs(((u*9)%1)-.5)*2,(v-.5)*.17],(u,v)=>abs((u*9)%1-.5)<.2?cream:dark,{nu:36,nv:3,w:1.4}),face((u,v)=>[-.115+u*.24,v*.34,.085+.014*abs(((u*9)%1)-.5)*2],(u,v)=>abs((u*9)%1-.5)<.2?cream:H('#5a2028'),{nu:36,nv:3,w:1.4}),...box([.222,.17,.0],[.02,.31,.12],cream)];
  for(let i=0;i<10;i++)ac.push(...box([.236,.04+i*.029,.0],[.012,.011,.07],i%3?dark:cream,{w:3}));L.push(...move(ac,[-.60,.02,.66],[0,.35,.0]));
  // 誕生日のケーキと、三角の旗
  L.push(...lathe([0,0,.62],[[0,.4],[.15,.4],[.16,.385],[.15,.37],[.02,.36],[.02,.03],[.1,.015],[.11,0]],grain(wood)),...lathe([0,.4,.62],[[0,.13],[.105,.13],[.115,.12],[.115,.0]],(u,v)=>v<.45?H('#f6ecdc'):v<.72+.08*sin(u*TAU*9)?H('#f6ecdc'):H('#d98a8a'),{nu:36,nv:12,w:2.2}));
  for(let i=0;i<7;i++){const a=i/7*TAU,x=.07*cos(a),z=.62+.07*sin(a);L.push(...rod([x,.53,z],[x,.6,z],.005,[red,blue,green][i%3],{w:5}),...ball([x,.617,z],[.007,.015,.007],H('#ffe09a'),{nu:8,nv:6,w:5}))}
  const fl=[green,red,cream,blue,gold];for(const[a,b,dip,n,o]of[[[-1.35,2.1,-.55],[.15,2.28,-.7],.24,9,0],[[-.1,2.28,-.7],[1.35,2.05,-.55],.25,9,2]]){const P=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-dip*4*t*(1-t),mix(a[2],b[2],t)];L.push(...tube(P,.005,cream,{nv:40,nu:4,w:2,kind:SWAY,sway:.1}));
    for(let i=0;i<n;i++){const t=(i+.5)/n,p=P(t),c=fl[(i+o)%5];L.push(face((u,v)=>[p[0]+(u-.5)*.125*(1-v),p[1]-v*.17,p[2]+.012*sin(v*3)],(u,v)=>v<.07?tint(c,1.3):c,{kind:SWAY,sway:(u,v)=>.1+v*.25,nu:3,nv:4,w:1.8}))}}
  L.push(dust(.02,H('#ffe2ae')));return L}

// ---- 2012: 飛び出す絵本。茶色いペン画の谷。swayは起き上がる順番(奥が先)
function valley(){const L=[],pg=H('#ecdfc2'),W=1.12,Y=.035;
  // 台になる本
  L.push(...box([0,.012,.06],[2.42,.018,1.7],H('#5a3a26')));for(const s of[-1,1])L.push(face((u,v)=>[s*u*1.17,Y-.0+.03*sin(u*PI)*(1-u),(v-.5)*1.62+.06],(u,v,p)=>{const x=p[0],z=p[2],r=.12*sin(z*4+.6)+.05;if(abs(x-r)<.09+.05*z)return sin(z*60+x*22)>.45?ink:tint(blue,1.5);return noise(x*1.3,z*1.6)>.32&&sin((x+z)*120)>.1?tint(pg,.55):tint(pg,.8)},{nu:14,nv:14,w:.8,under:(u,v,p)=>abs(p[0]-.12*sin(p[2]*4+.6)-.05)<.09?tint(blue,1.3):tint(pg,.75)}));
  const pop=(z,order,h,col,tone,x0=-W,x1=W,o={})=>L.push(face((u,v)=>{const x=mix(x0,x1,u);return[x,v*h(x),z]},(u,v,p)=>{const y=p[1],e=h(p[0])-y;return e<.012?H('#fff8e6'):e<.021?ink:col(p[0],y,e)},{kind:POP,sway:order,nu:64,nv:10,under:(u,v,p)=>H(tone),...o}));
  // 空と太陽。光の線は太陽から放射状にのびる
  const S=[.16,1.2],R=.4;
  pop(-.62,0,x=>1.98-.10*(x/W)**2,(x,y)=>{const d=hypot(x-S[0],y-S[1]),a=Math.atan2(y-S[1],x-S[0]);if(d<R)return H('#fff6df');if(d<R+.018)return ink;if(W-abs(x)<.02)return ink;const q=(a/TAU*44+44)%1,l=.5+.5*sin(floor(a/TAU*44+44)*12.9);return abs(q-.5)<.13+.05/d*.6&&d>R+.05+.10*l&&(d<R+.42+.55*l||l>.62)?ink:H('#e3cf9f')},'#d8c394',-W,W,{w:1.05});
  // 海と遠い山
  pop(-.5,.16,x=>.66+.10*sin(x*3+1)+.05*sin(x*8),(x,y,e)=>sin(e*150+3*sin(x*9))>.35-e?ink:H('#b0905f'),'#9c7d50');
  // 右の丘と塔
  const hill=x=>.30+.62*sm(-.35,.72,x)+.03*sin(x*14);
  pop(-.33,.32,hill,(x,y,e)=>{const q=noise(x*1.5,y*1.7);return sin((y*1.4-x)*95+q*4)>.62-e*1.1?ink:H('#c9a872')},'#b99862',-.5,W);
  const T=(cx,w,h,z,o)=>{const b=hill(cx)-.05;L.push(face((u,v)=>[cx+(u-.5)*w,b+v*h,z],(u,v)=>{const m=v>.55&&v<.8&&abs(u-.5)<.17;return m?ink:min(u,1-u)<.07||v>.95||sin(v*46)>.86?ink:H('#f0e2c0')},{kind:POP,sway:o,nu:6,nv:12,w:2.4}),face((u,v)=>[cx+(u-.5)*w*1.25*(1-v),b+h+v*h*.62,z],(u,v)=>sin(v*50)>.2?ink:H('#a9764a'),{kind:POP,sway:o,nu:6,nv:6,w:2.6}))};
  T(.62,.13,.34,-.31,.36);T(.8,.1,.24,-.31,.36);
  // 森
  const tri=(x,n,s)=>1-abs(((x*n+s)%1+1)%1-.5)*2,wood2=(b,n,s,a)=>x=>b(x)+a*tri(x,n,s)**1.1*(.75+.35*sin(floor(x*n+s)*7.7));
  const tr=(x,y,e)=>sin(e*70+4*abs(sin(x*30)))>.1-e*.6?H('#2f1a10'):H('#8f6238');
  pop(-.16,.48,wood2(x=>.22+.36*sm(.1,1,x),7,.3,.30),(x,y,e)=>tr(x,y,e),'#74492a',.12,W);
  pop(-.05,.56,wood2(x=>.20+.30*sm(.0,-1,x),6.5,.1,.34),(x,y,e)=>tr(x,y,e),'#74492a',-W,-.28);
  // 手前の岩と草
  const rk=(x0,x1,z,o,b)=>pop(z,o,x=>{const t=(x-x0)/(x1-x0);return max(.03,b*(sin(min(1,max(0,t))*PI)**.45)*(.8+.2*sin(x*19+z*9)))},(x,y,e)=>noise(x*1.2,y*2.1,z)+e*1.2-y*.6>.12&&sin((x*.8+y)*140)>-.1?ink:H('#f0e1bd'),'#e2d0a6',x0,x1);
  rk(-1.12,-.42,.2,.68,.3);rk(.36,1.12,.16,.72,.34);rk(-1.0,-.62,.5,.88,.2);rk(.62,1.05,.48,.92,.21);
  const g=rnd(12);for(let i=0;i<34;i++){const s=g()<.5?-1:1,x=s*(.42+.7*g()),z=.3+.45*g(),h=.07+.12*g(),b=(g()-.5)*.08;L.push(face((u,v)=>[x+b*v*v+(u-.5)*.016*(1-v),v*h,z],i%3?ink:H('#8a5a34'),{kind:POP,sway:.95,nu:1,nv:4,w:2}))}
  // 鳥
  for(const[x,y,s]of[[-.55,1.6,1],[-.38,1.7,.75],[-.72,1.74,.6],[.75,1.68,.7]])for(const k of[-1,1])L.push(...tube(t=>[x+k*t*.085*s,y+s*.05*sin(t*2.6)-.02*t,-.57],t=>.008*(1.1-t)*s+.001,ink,{kind:POP,sway:.02,nu:4,nv:8,w:4}));
  L.push(dust(.012,H('#e8cf9a')));return L}

// Tylerが抱えるギター。右手が弦の上、左手がネックに来るように置く
function held(k,at){const J=n=>joint('T',k,n,at),R=J('finger3-1.R'),F=J('finger3-1.L'),f=front('T',k,at),y=unit(add(F,R,-1)),q=[f[0]*.5,.10,f[2]*.5+.5],d=q[0]*y[0]+q[1]*y[1]+q[2]*y[2],z=unit(add(q,y,-d)),x=cross(y,z),o=add(add(R,y,-.24),z,-.10),A=([a,b,c])=>[0,1,2].map(i=>o[i]+x[i]*a+y[i]*b+z[i]*c);
  const L=fiddle(1,H('#c98f4e'),H('#5e2f1a'),.36,false).map(q=>({...q,f:(u,v)=>A(q.f(u,v))}));
  const a=A([0,.0,-.02]),b=A([0,.52,.0]),h=J('head'),s=[h[0]+.10,h[1]-.13,h[2]+.03];L.push(face((u,v)=>{const p=[0,1,2].map(i=>(1-v)*(1-v)*b[i]+2*v*(1-v)*((b[i]+s[i])/2+(i===2?.07:0))+v*v*s[i]);return[p[0]+(u-.5)*.045,p[1]+(u-.5)*.02,p[2]+.02]},H('#5a3a24'),{nu:3,nv:16,w:2,size:.7}));return L}

// ---- 2015: 封筒。ふたが開いて、便せんが出てくる。手前に剣とペンと王冠
const EW=1.86,EY=.36,EH=1.1,TOP=EY+EH;
function envelope(){const L=[],Z=-.12,fr=H('#5a5030'),paper=(u,v,p)=>tint(green,.93+.07*noise(p[0]*.8,p[1]*.9)+.05*noise(p[0]*5,p[1]*6));
  L.push(face((u,v)=>[(u-.5)*EW,EY+v*EH,Z],(u,v,p)=>{const x=EW/2-abs(p[0]),y=min(p[1]-EY,TOP-p[1]),e=min(x,y);return e<.012?tint(green,1.2):abs(e-.05)<.0085||(abs(e-.075)<.004)?fr:paper(u,v,p)},{nu:30,nv:20,w:1.15,under:green}));
  L.push(face((u,v)=>[(u-.5)*EW,EY+v*EH,Z-.07],tint(green,.7),{nu:8,nv:6,w:.5}),...[-1,1].map(s=>face((u,v)=>[s*EW/2,EY+v*EH,Z-.07*u],tint(green,.8),{nu:2,nv:6})));
  // ふた(内側は柄つきの紙)
  L.push(face((u,v)=>{const w=(1-v)**.86;return[(u-.5)*EW*w,TOP+v*.8,Z-.07]},(u,v,p)=>{const x=(1-v)**.86*EW/2-abs(p[0]);if(x<.05||v>.93)return tint(green,1.02);return abs(((p[0]+p[1])*11)%1)<.16||abs(((p[0]-p[1])*11+40)%1)<.16?H('#c9d3a0'):H('#5f7a4c')},{kind:FLAP,nu:24,nv:18,w:1.1,under:H('#6f8a55')}));
  // 便せん
  const lw=1.34,lh=.98,ly=TOP-.46;L.push(face((u,v)=>[(u-.5)*lw,ly+v*lh,Z-.035],(u,v)=>abs(v-.34)<.004||abs(v-.67)<.004?tint(cream,.78):tint(cream,.97+.04*sin(v*30+u*7)),{kind:LETTER,nu:20,nv:20,w:1.15}));
  L.push(...scrawl(-.55,ly+.87,Z-.026,.5,.04,3,{kind:LETTER},H('#33291f')));for(let i=0;i<6;i++)L.push(...scrawl(-.55,ly+.76-i*.075,Z-.026,i===5?.6:1.09-.1*(i%2),.026,20+i,{kind:LETTER},H('#4a3a2c'),.0034));
  // 宛名(読めない手書き)
  L.push(...scrawl(-.5,.82,Z+.008,.86,.075,41,{},H('#25211d'),.0062),...scrawl(-.28,.65,Z+.008,.84,.07,57,{},H('#25211d'),.0062));
  // 切手。絵はオリジナルの鳥と月
  const stamp=(x,y,c,rot,art)=>{const s=[.27,.33],q=[face((u,v)=>[(u-.5)*s[0],(v-.5)*s[1],0],(u,v)=>{const a=(u-.5)*s[0],b=(v-.5)*s[1],e=min(s[0]/2-abs(a),s[1]/2-abs(b));if(e<.02)return cream;if(e<.03)return c;if(e<.037)return cream;return art(a,b)?cream:tint(c,.95+.12*sin((a+b)*260))},{nu:14,nv:16,w:3.4})];for(let i=0;i<9;i++)for(const k of[-1,1])q.push(...ball([(i-4)*.0325,k*s[1]/2,.0],[.0095,.0095,.003],cream,{nu:8,nv:5,w:3}));for(let i=0;i<10;i++)for(const k of[-1,1])q.push(...ball([k*s[0]/2,(i-4.5)*.0345,.0],[.0095,.0095,.003],cream,{nu:8,nv:5,w:3}));return move(q,[x,y,Z+.012],[0,0,rot])};
  L.push(...stamp(-.6,1.18,red,.05,(a,b)=>{const d=hypot(a/1.5,b+.01);return d<.036||hypot(a-.052,b-.03)<.02||(abs(b-.02-1.1*(a+.02))<.016*(1-(a+.05)*3)&&a>-.05&&a<.02&&b>0)||(a>.068&&a<.092&&abs(b-.03)<.008)||(a<-.045&&a>-.095&&abs(b+.012+.3*(a+.05))<.012)}),...stamp(.6,1.16,blue,-.08,(a,b)=>(hypot(a,b-.01)<.068&&hypot(a-.03,b-.028)>.056)||hypot(a-.045,b-.045)<.009||hypot(a+.02,b+.105)<.0||(b<-.085&&b>-.1&&abs(a)<.07)));
  // 消印
  const bk=H('#1f1c1a');for(let i=0;i<6;i++)L.push(...tube(t=>[-.93+t*.98,1.295-i*.052+.018*sin(t*11+.4),Z+.026],.005,bk,{nu:4,nv:44,w:3}));
  const cx=.72,cy=.92;for(const r of[.205,.155])L.push(...tube(t=>[cx+cos(t*TAU)*r,cy+sin(t*TAU)*r,Z+.028],.0055,bk,{nu:4,nv:60,w:3}));for(let i=0;i<12;i++){const a=i/12*TAU;L.push(...rod([cx+cos(a)*.168,cy+sin(a)*.168,Z+.028],[cx+cos(a)*.192,cy+sin(a)*.192,Z+.028],.005,bk,{nu:4,w:3}))}
  L.push(...scrawl(cx-.1,cy,Z+.028,.21,.045,77,{},bk,.0055));
  L.push(...held(2,singer.cast[2].T));
  // 剣
  const sw=[face((u,v)=>[(u-.5)*.05*min(1,(1-v)*9),.2+v*.82,.006*(1-abs(u-.5)*2)],(u,v)=>abs(u-.5)<.1?H('#8f9499'):H('#d9dcdf'),{nu:4,nv:14,w:2.4}),...rod([0,.03,0],[0,.18,0],.015,(u,v)=>sin(v*50)>0?H('#5a2028'):H('#7c2c34'),{w:2.4}),...tube(t=>[(t-.5)*.26,.19+.05*(t-.5)**2*4,0],.013,brass,{w:2.4}),...ball([0,.01,0],.026,brass,{w:2.4,nu:12,nv:8})];
  L.push(...move(sw,[-1.0,1.0,.12],[PI-.16,0,-.2],.98));
  // 手紙の束
  const env=(c,s,y,ry,h=.022)=>move(box([0,0,0],[s[0],h,s[1]],(u,v,p)=>abs(abs(p[0])*s[1]/s[0]-abs(p[2]))<.004&&p[1]>0?tint(c,.6):c),[.0,y,0],[0,ry,0]);
  const st=[];['#9db878','#e6d8b8','#c98a72','#8fb0b8','#e6d8b8'].forEach((c,i)=>st.push(...env(H(c),[.44,.29],.012+i*.025,.12*sin(i*3))));L.push(...move(st,[.12,0,.5],[0,-.25,0]));
  // 王冠
  const cr=lathe([0,0,0],[[.105,0],[.108,.0],[.108,.035]],(u,v)=>(u*8)%1<.2&&v>.5?red:gold,{nu:40,w:3});cr.push(face((u,v)=>{const a=u*TAU,k=abs(((u*8)%1)-.5)*2,r=.108+.02*v;return[cos(a)*r,.035+v*(.03+.075*(1-k)),sin(a)*r]},(u,v)=>v>.88?H('#ffe6a0'):gold,{nu:64,nv:5,w:3}));for(let i=0;i<8;i++){const a=(i+.5)/8*TAU;cr.push(...ball([cos(a)*.13,.148,sin(a)*.13],.012,H('#f4ead2'),{nu:8,nv:6,w:3}))}
  L.push(...move(cr,[.12,.128,.5],[-.0,.2,.0],1.15));
  // インクびんと羽ペン
  L.push(...lathe([-.16,0,.5],[[0,0],[.075,0],[.08,.02],[.08,.075],[.04,.1],[.036,.125],[.046,.13],[.046,.14],[.03,.14]],(u,v)=>v>.8?brass:v>.2&&v<.42&&u>.1&&u<.4?cream:H('#28465a'),{nu:24,w:2.4}));
  const Q=t=>[-.16-.20*t*t-.05*t,.1+.5*t,.5-.02*t];L.push(...tube(Q,t=>.0065*(1.1-t),cream,{nv:24,nu:5,w:3}),face((u,v)=>{const t=.22+.78*v,q=Q(t),s=u*2-1,w=.075*sin(min(1,v*1.04)*PI)**.6;return[q[0]+s*w*.92,q[1]-abs(s)*.05-s*w*.45,q[2]+.012*s*s]},(u,v)=>abs(u-.5)<.05?cream:sin((v*1.0-abs(u-.5)*.5)*110)>.72?tint(H('#c9d3a0'),.7):v>.8?green:H('#f4efe0'),{nu:10,nv:30,w:2.4}));
  // ただよう小さな封筒
  [[-1.05,1.62,-.35,.3,'#8fb0b8'],[1.08,1.72,-.3,.62,'#c98a72'],[1.16,1.18,.05,.86,'#e6d8b8'],[-1.2,1.98,.0,.12,'#9db878']].forEach(([x,y,z,id,c],i)=>{const q=H(c);L.push(...set(move([face((u,v)=>[(u-.5)*.3,(v-.5)*.19,0],(u,v)=>abs(v-(.35+abs(u-.5)*1.3))<.022&&v>.3?tint(q,.55):q,{nu:8,nv:8,w:2.4}),...ball([0,-.02,.006],[.02,.02,.007],red,{w:3,nu:10,nv:6})],[x,y,z],[.3*sin(i*3),.5*cos(i*2),.35*sin(i*5+1)]),{kind:FLOAT,sway:id}))});
  L.push(dust(.015,H('#e8e6c0')));return L}

// ---- 2017-2020: 4つの風。金の輪のまわりに、虫、鳥、熊、野うさぎ
const bone=H('#e9e6de'),line=H('#4b4a4c');
// 白い毛並み。流れにそった短い線を入れる
const fur=(k=1,d=.8)=>(u,v,p)=>{const q=sin((p[0]*.9+p[1]*1.5+p[2]*.7)*46*k+5*noise(p[0]*2,p[1]*2,p[2]*2)),g=noise(p[0]*7,p[1]*8,p[2]*7);return q>.86&&g>-.1?tint(line,1.6):tint(bone,.94+.06*g)};
function bear(){const L=[],f=fur(),B=(c,r,o)=>L.push(...ball(c,r,f,{nu:24,nv:18,w:1.3,under:bone,...o}));
  B([.12,.25,-.05],[.42,.27,.29]);B([.36,.22,.0],[.24,.23,.27]);B([-.16,.26,-.0],[.25,.23,.26]);B([-.4,.17,.14],[.17,.145,.155],{w:1.8});B([-.45,.115,.265],[.082,.066,.09],{w:2});
  for(const s of[-1,1]){const x=-.4+s*.12;L.push(...ball([x,.295,.09],[.05,.055,.03],f,{w:2.4}),...ball([x,.293,.112],[.027,.032,.018],tint(line,1.7),{w:2.6,nu:12,nv:8}));L.push(...tube(t=>[-.415+s*.075+(t-.5)*.055,.19-.014*sin(t*PI),.283-.028*abs(s)],.0055,H('#1d1c1e'),{nu:5,w:5}))}
  L.push(...ball([-.462,.143,.345],[.027,.018,.018],H('#1d1c1e'),{nu:12,nv:8,w:4}));
  B([-.2,.06,.27],[.2,.06,.085],{w:1.7});B([-.62,.055,.2],[.12,.055,.08],{w:1.7});B([.44,.075,.22],[.17,.075,.09],{w:1.6});B([.6,.2,-.05],[.05,.05,.05]);
  for(const x of[-.4,-.375,-.35])L.push(...rod([x,.045,.33],[x-.008,.02,.375],.007,H('#1d1c1e'),{nu:5,w:4}));return L}
function hare(){const L=[],f=fur(1.4),B=(c,r,o)=>L.push(...ball(c,r,f,{nu:22,nv:18,w:1.8,under:bone,...o}));
  B([0,.2,-.03],[.145,.19,.16]);B([0,.4,.0],[.105,.18,.105]);B([0,.62,.035],[.074,.082,.092]);B([0,.596,.112],[.043,.039,.045]);for(const s of[-1,1]){B([s*.1,.13,.04],[.075,.12,.12]);B([s*.085,.028,.13],[.044,.028,.12]);B([s*.05,.37,.115],[.027,.095,.032]);B([s*.045,.285,.135],[.024,.028,.034]);
    L.push(face((u,v)=>{const x=(u-.5)*2,w=.034*sin(min(1,.12+v*.88)*PI)**.6;return[s*(.032+.05*v)+x*w,.685+v*.3,.02-.035*v*v+.022*x*x]},(u,v)=>v>.88?tint(line,.8):abs(u-.5)<.27&&v>.08?H('#c9a7a0'):bone,{nu:8,nv:16,w:3}),...ball([s*.06,.64,.075],[.012,.015,.013],H('#161517'),{nu:10,nv:8,w:5}));for(let i=0;i<3;i++)L.push(...rod([s*.03,.595-.008*i,.14],[s*.12,.605-.018*i,.13],.0018,bone,{nu:4,w:6}))}
  L.push(...ball([0,.605,.156],[.012,.009,.008],line,{w:5,nu:8,nv:6}));B([0,.13,-.18],[.05,.05,.05]);return L}
function goose(){const L=[],f=fur(1.3),fly=(q,s)=>set(q,{kind:FLY,sway:s});
  L.push(...fly(ball([0,0,0],[.25,.09,.088],f,{nu:24,nv:16,w:1.8}),0),...fly(tube(t=>[-.2-.27*t,.02+.05*sin(t*PI*.9)+.03*t,0],t=>.056-.026*sin(min(1,t*1.4)*PI/2),f,{nu:14,nv:16,w:2.2}),0),...fly(ball([-.5,.06,0],[.052,.036,.034],line,{w:2.6}),0),...fly(lathe([0,0,0],[[.02,0],[.014,.05],[.002,.085]],H('#d99a3a'),{nu:12,w:4}),0).map(q=>({...q,f:(u,v)=>{const p=q.f(u,v);return[-.545-p[1],.05+p[0]*.7,p[2]]}})),...fly(ball([-.515,.07,.031],[.007,.007,.005],bone,{nu:8,nv:6,w:6}),0),...fly([face((u,v)=>[.2+.16*u,.0+.012*sin(u*3),(v-.5)*(.06+.13*u)],(u,v)=>sin(v*40)>.3?bone:line,{nu:6,nv:8,w:2.2})],0));
  for(const s of[-1,1])L.push(face((u,v)=>{const c=.27*(1-.42*v)*(1-.55*sm(.7,1,v)),x=-.11+.19*v*v+c*(u-.05),fr=u>.72?.02*abs(sin(v*24)):0;return[x+fr,.045+.36*v**1.15*(s>0?.82:1)-.03*u*u,s*(.045+.42*v)]},(u,v)=>u<.09?tint(bone,1):u>.52?(abs((v*11+u*.6)%1-.5)<.09||v>.84?line:bone):abs((v*13+floor(u*12)*.5)%1-.5)<.1||(u*12)%1<.12?tint(line,1.7):bone,{kind:FLY,sway:(u,v)=>v,nu:16,nv:28,w:2.2}));return L}
function cicada(){const L=[];L.push(...ball([0,.0,0],[.062,.15,.05],(u,v)=>(v*9)%1<.16?line:bone,{w:2.6}),...ball([0,.17,.01],[.082,.075,.055],(u,v,p)=>abs(p[0])<.008||abs(abs(p[0])-.04)<.006?line:bone,{w:2.8}),...ball([0,.255,.015],[.066,.034,.036],bone,{w:3}));
  for(const s of[-1,1]){L.push(...ball([s*.066,.264,.02],[.022,.022,.022],H('#a32a35'),{w:4,nu:12,nv:8}),...tube(t=>[s*(.02+.05*t),.285+.05*t,.02],.0025,bone,{nu:4,w:5}));
    for(const[l,b,o]of[[.47,.115,0],[.31,.085,.03]])L.push(face((u,v)=>{const x=(u-.5)*2,w=b*sin(min(1,.08+v*.92)*PI)**.55,a=.42+o*8;return[s*(.05+sin(a)*v*l+cos(a)*x*w),.2-cos(a)*v*l+sin(a)*x*w*1,.052-.0*v+.018*(1-x*x)-o]},(u,v)=>{const x=abs(u-.5)*2;return x>.9||abs((v*6+x*1.4)%1-.5)<.055||abs(x-.42)<.05?gold:to(H('#6f6a2c'),H('#b9ad62'),v)},{kind:SWAY,sway:(u,v)=>v*.1,nu:10,nv:20,w:2.4}));
    for(const[y,a]of[[.2,.7],[.13,.05],[.07,-.6]])L.push(...tube(t=>[s*(.06+.17*t),y+a*.17*t+.05*sin(t*PI),.02+.03*sin(t*PI)],t=>.006-.004*t,bone,{nu:5,nv:10,w:4}))}
  return L}
export const RING=[0,1.18,-.32,.88];
function winds(){const L=[],[rx,ry,rz,rr]=RING,R=rnd(31);
  // 金の輪。筆で描いたように太さが変わる
  L.push(face((u,v)=>{const a=u*TAU,b=v*TAU,w=.012+.05*sm(.55,1,cos(a+2.2))**2+.005*sin(a*9)+.003*sin(a*23),r=rr+.012*sin(a*3)+w*cos(b);return[rx+cos(a)*r,ry+sin(a)*r,rz+.016*sin(b)]},(u,v,p)=>tint(gold,.88+.3*noise(p[0]*3,p[1]*3)),{nu:140,nv:8,w:2.4}));
  for(let i=0;i<22;i++){const a=R()*TAU,r=rr*(1.05+.28*R()*R()),s=.005+.014*R()*R();L.push(...ball([rx+cos(a)*r,ry+sin(a)*r,rz],[s,s,s*.5],gold,{nu:8,nv:6,w:4}))}
  L.push(...move(bear(),[.86,0,.3],[0,-.45,0],.7),...move(hare(),[-.84,0,.34],[0,.45,0],.85),...move(goose(),[.56,1.98,-.1],[0,.28,.16],1.05),...move(cicada(),[-.92,1.72,-.12],[-.1,.25,.28],1.0));
  // 風に流れる麦の穂
  const ear=(p,a,s,id)=>{const q=[...tube(t=>[-t*.2,-.02*sin(t*3),0],.0035,gold,{nu:4,nv:8,w:4})];for(let i=0;i<9;i++)for(const k of[-1,1])q.push(...move(ball([0,0,0],[.022,.009,.009],i%2?gold:H('#f0d592'),{nu:8,nv:6,w:3}),[.016*i,k*.011,0],[0,0,k*.5]),...rod([.016*i+.015,k*.016,0],[.016*i+.055,k*.036,0],.0014,gold,{nu:3,w:5}));return set(move(q,p,[0,.2,a],s),{kind:FLOAT,sway:id})};
  [[.98,1.38,.05,-.5,.9],[1.12,1.1,-.1,-.9,.8],[.72,1.2,.1,-.2,.75],[-.05,1.98,-.1,.4,.8],[-1.02,1.02,.05,.7,.8],[.12,.98,-.1,-.35,.85]].forEach(([x,y,z,a,s],i)=>L.push(...ear([x,y,z],a,s,(i+.5)/7)));
  // 風のすじ
  L.push(cloud(.05,(u,v,Q)=>{const j=floor(Q()*7),t=Q(),a=.9*j+t*(1.7+.3*(j%3)),r=.34+.115*j+.06*t+.006*(Q()-.5);return[rx+cos(a)*r*1.15,ry+sin(a)*r*.96,rz+.05-.18*(j%2)+(Q()-.5)*.01]},(u,q)=>to(H('#6f8aa3'),H('#dfe8ee'),q),SWAY,.55,.12),dust(.02,H('#f0d592')));
  // 足もとの草
  for(let i=0;i<70;i++){const a=R()*TAU,r=.35+.85*sqrt(R()),x=cos(a)*r,z=sin(a)*r*.62+.05,h=.05+.1*R(),c=to(H('#5b6637'),H('#9aa45c'),R());L.push(face((u,v)=>[x+.05*v*v+(u-.5)*.012*(1-v),v*h,z],c,{kind:SWAY,sway:(u,v)=>v*.3,nu:1,nv:4,w:1.8}))}
  return L}

const DISC={n:'Record',phone:1.42,c:'#5f7a3a',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#e2f0b8',fl:0};
export const singer={
  name:'The Oh Hellos',label:'#8c3340',vinyl:'#a3c07a',words:[],looks:[room,valley,envelope,winds],
  // 2人の立つ場所。T=Tyler, M=Maggie。share=1人ぶんの粒の割合
  share:.14,cast:[{T:{x:-.34,z:-.02},M:{x:.32,z:0}},{T:{x:-.36,y:.05,z:.42},M:{x:.36,y:.05,z:.44}},{T:{x:-.52,z:.16},M:{x:.50,z:.18}},{T:{x:-.30,z:.06},M:{x:.30,z:.10}}],
  hinge:[.6,TOP], // 便せんが隠れる深さ、ふたの折り目の高さ
  close:2, // この番号の場面は、去るときに紙がたたまれる
  // fx = 次の場面への移り方。0 消印の円と波線, 1 インクのしみ, 2 紙がたわんで起きる, 3 風に巻かれて金の輪を回る
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#7a4a34',cam:[[1.12,4.95,1.45,.1]],key:1,amb:.28,sp:.3,rim:'#ffd6a0'},
   {n:'2012',fx:2,phone:1.36,c:'#8a6238',cam:[[1.0,4.95,1.75,-.12]],key:.95,amb:.3,sp:.03,rim:'#ffe0b0'},
   {n:'2015',fx:3,phone:1.36,c:'#6f8f45',cam:[[1.12,4.95,1.3,.2]],key:1,amb:.3,sp:.15,rim:'#eaf3c0'},
   {n:'2017–2020',fx:0,phone:1.36,c:'#2f4d6b',cam:[[1.14,5.25,1.25,-.06]],key:1,amb:.28,sp:.2,rim:'#ffd98a'},
   {...DISC}]};
