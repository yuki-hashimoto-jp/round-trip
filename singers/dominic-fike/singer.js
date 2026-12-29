// Dominic Fikeだけの部分: 小物、色、場面。ギターの部屋 → 箱とリクガメ → プールと太陽 → 海の上の水上飛行機
import {hex as H,tint,mix,sm,rnd,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,SWAY,WAVE,DUST,HELD,FALL} from './stage.js';import {joint} from './figure.js';
const {sin,cos,abs,sqrt,PI,hypot,floor}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),lerpAt=(P,v)=>{for(let i=1;i<P.length;i++)if(v<=P[i][0]){const k=(v-P[i-1][0])/(P[i][0]-P[i-1][0]);return mix(P[i-1][1],P[i][1],k*k*(3-2*k))}return P[P.length-1][1]};
// 動きの種類(engine.js の pose): 13=リクガメの体, 14=リクガメの足, 15=マナティー, 16=飛行機, 17=プロペラ, 18=流れる雲, 19=浮かぶオレンジ
const TORT=13,LEG=14,MANA=15,PLANE=16,PROP=17,SKY=18,BOB=19;
// 人の足もとの位置: ギターの部屋, 箱とリクガメ, プール, 桟橋
const AT=[[0,.004,.05],[-.02,.092,-.1],[-.04,.012,-.22],[-.02,.225,.12]],on=(k,p)=>p.map((v,i)=>v+AT[k][i]);
const lamp=[255,255,255]; // まっ白は影のつかない明かりになる
const yel=H('#e8b02e'),ink=H('#15120e'),taupe=H('#ae9c91'),cream=H('#efe3cc'),steel=H('#c9c6c0'),wood=H('#9a6a3e');
const grain=(c,k=60)=>(u,v,p)=>tint(c,.84+.18*sin((p[0]+p[1]*.7+p[2])*k+3*sin(p[1]*9)));
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const dust=(share,c,h=2.4)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.3;return[cos(t)*q,R()*h,sin(t)*q]},c,DUST,.5);

/* ヤシの木。根もとが c、高さ h、かたむき lean */
function palm(c,h,lean,s,seed,leaf=H('#7fb08a'),bark=H('#b08d72')){
  const R=rnd(seed),P=t=>[c[0]+lean*t*t,c[1]+h*t,c[2]+.05*sin(t*4)],L=tube(P,t=>(.042-.018*t+.004*sin(t*90))*s,(u,v)=>tint(bark,.8+.25*(sin(v*h*70)>0)),{nv:46,nu:8,kind:SWAY,sway:(u,v)=>v*v*.35}),top=P(1);
  for(let i=0;i<11;i++){const a=i/11*TAU+R()*.3,l=(.52+.16*R())*s,up=.3+.5*R(),D=t=>[top[0]+cos(a)*l*t*(1-.12*t),top[1]+l*(up*t*1.7-1.15*t*t*(.6+up*.6)),top[2]+sin(a)*l*t*(1-.12*t)];
    L.push(...tube(D,t=>.006*s*(1.1-t),tint(leaf,.8),{nu:4,nv:10,kind:SWAY,sway:(u,v)=>.35+.45*v,w:1.5}));
    for(const g of[-1,1])L.push(face((u,v)=>{const t=.06+.94*u,p=D(t),comb=.5+.5*abs(sin(u*44)),w=l*.21*sin(PI*Math.min(1,t*.86+.12))*v*comb;return[p[0]-sin(a)*g*w+cos(a)*w*.45,p[1]-w*.62,p[2]+cos(a)*g*w+sin(a)*w*.45]},(u,v)=>tint(leaf,(sin(u*120)>-.2?1:.55)*(.72+.4*v)),{nu:40,nv:3,kind:SWAY,sway:u=>.35+.45*u,w:1.4}))}
  for(let i=0;i<4;i++)L.push(...ball([top[0]+.05*s*cos(i*1.7),top[1]-.05*s,top[2]+.05*s*sin(i*1.7)],.032*s,H('#8d6a43'),{nu:8,nv:6,kind:SWAY,sway:.35}));return L}

// ---- About: エレキギターとアンプ。窓からの日ざし
function guitar(body=H('#e0a92c')){
  const out=[[0,.02],[.05,.115],[.16,.182],[.3,.19],[.46,.148],[.58,.142],[.74,.172],[.88,.168],[.97,.13],[1,.095]],inn=[[0,0],[.76,0],[.82,.045],[.9,.06],[1,.085]],G=[],Lh=.46,h=s=>s<0?1:.93;
  for(const s of[-1,1]){const y=v=>v*Lh*h(s)-.012*s,x=(u,v)=>s*mix(lerpAt(inn,v),lerpAt(out,v),u);
    const col=(u,v,p)=>{const e=u>.94?.62:1;if(s>0&&v>.12&&v<.8&&u<.74-.25*abs(v-.45))return H('#f3ead6');if(s<0&&v>.42&&v<.84&&u<.42)return H('#f3ead6');return tint(body,e*(.92+.1*v))};
    const fl=u=>s<0?1-u:u;G.push(face((u,v)=>[x(fl(u),v),y(v),.026-.012*fl(u)**6],(u,v,p)=>col(fl(u),v,p),{nu:12,nv:40,w:1.7}),face((u,v)=>[x(u,v),y(v),-.024],tint(body,.6),{nu:5,nv:20}),face((u,v)=>[x(1,v),y(v),(u-.5)*.044],tint(body,.8),{nu:2,nv:40}),face((u,v)=>[x(0,.76+.24*v),y(.76+.24*v),(u-.5)*.044],tint(body,.7),{nu:2,nv:10}))}
  for(const[y,t]of[[.15,.12],[.225,0],[.3,0]])G.push(...move(box([0,0,.034],[.088,.026,.014],(u,v,p)=>abs(((p[0]+.044)/.0147)%1-.5)<.16&&abs(p[1])<.006?steel:ink,{w:3}),[0,y,0],[0,0,t]));
  G.push(...box([0,.09,.034],[.085,.034,.012],steel,{w:3}));for(const[x,y]of[[.085,.15],[.105,.105],[.12,.06]])G.push(...move(lathe([0,0,0],[[0,.018],[.013,.018],[.016,0]],cream,{nu:14,w:3}),[x,y,.026],[PI/2,0,0]));
  const fret=(u,v,p)=>{const q=(p[1]-.3)/.5,f=(1-(1-q)**1.35)*20;return f%1<.13?steel:abs(p[0])<.006&&[3,5,7,9,12,15].includes(floor(f))&&f%1>.4&&f%1<.75?H('#f7efdc'):H('#6b4026')};
  G.push(...set(box([0,.55,.034],[.046,.5,.018],fret),{nv:48,w:1.8}),...box([0,.8,.036],[.044,.006,.02],H('#f7efdc'),{w:3}));
  G.push(face((u,v)=>[mix(-.024-.018*sin(v*PI),.03+.03*sin(v*PI*.9),u),.8+v*.17,.034],(u,v)=>tint(H('#d9a765'),.95+.08*sin(u*30)),{nu:6,nv:12,w:2}),face((u,v)=>[mix(-.024-.018*sin(v*PI),.03+.03*sin(v*PI*.9),u),.8+v*.17,.02],H('#8f6536'),{nu:4,nv:8}));
  for(let i=0;i<6;i++){const x=(i-2.5)*.0074;G.push(...rod([x*1.25,.1,.047],[x*.9,.8,.049],.0011,H('#fff6df'),{nu:4,w:6}),...ball([-.052,.822+i*.0235,.028],[.012,.008,.008],steel,{nu:8,nv:6,w:2.5}))}
  return G}
function amp(){const w=.62,h=.52,d=.27,tolex=(u,v,p)=>tint(H('#3a332c'),.85+.35*(sin(p[0]*190)*sin(p[1]*190+p[2]*150)>.2));
  const L=[...box([0,h/2+.03,0],[w,h,d],tolex),face((u,v)=>[(u-.5)*w*.92,.065+v*.33,d/2+.004],(u,v)=>{const x=u-.5,y=v-.5,r=hypot(x*1.7,y*.98);return tint(to(H('#a58c62'),H('#6f5c40'),sm(.4,.3,r)*.8),(sin(u*230)*sin(v*130)>0?1.08:.74)+(abs(r-.4)<.012?.4:0))},{nu:10,nv:8,w:1.9}),
   face((u,v)=>[(u-.5)*w*.92,.415+v*.1,d/2+.005],(u,v)=>v<.1||v>.9?tint(yel,.8):H('#1c1916'),{nu:6,nv:3,w:2})];
  for(let i=0;i<7;i++){const x=-.2+i*.067;L.push(...move(lathe([0,0,0],[[0,.026],[.015,.026],[.019,0]],(u,v)=>abs(u-.3*i%1)<.07?lamp:cream,{nu:16,w:3}),[x,.465,d/2+.005],[PI/2,0,0]))}
  L.push(...ball([.245,.465,d/2+.01],.013,H('#ff5a30'),{nu:10,nv:8,w:5}),...tube(t=>[(t-.5)*.24,h+.035+.035*sin(t*PI),0],.011,H('#5a4a38'),{nv:16,w:1.6}));
  for(const s of[-1,1])for(const y of[.045,h+.015])for(const z of[-1,1])L.push(...ball([s*w*.49,y,z*d*.48],.024,steel,{nu:10,nv:8,w:1.5}));return L}
function about(){const L=[];
  L.push(...move(amp(),[-.62,0,-.32],[0,.34,0],1.05));
  // ギターは肩からさげて弾く。位置は avatar-tools/singer.py の G0 と同じ
  const G=[-.10,-.06,-1.18],O=on(0,[-.235,.965,.205]);L.push(...set(move(guitar(),O,G,1),{kind:HELD}));
  const sp=[[0.13,1.035,0.2],[0.147,1.097,0.193],[0.157,1.16,0.179],[0.161,1.224,0.162],[0.166,1.286,0.158],[0.17,1.348,0.158],[0.169,1.409,0.146],[0.166,1.46,0.111],[0.156,1.48,0.059],[0.14,1.473,0.011],[0.119,1.446,-0.024],[0.094,1.406,-0.046],[0.062,1.357,-0.059],[0.025,1.302,-0.068],[-0.016,1.242,-0.076],[-0.057,1.181,-0.081],[-0.094,1.122,-0.078],[-0.127,1.068,-0.063],[-0.156,1.024,-0.038],[-0.187,0.993,-0.007],[-0.23,0.976,0.026],[-0.26,0.969,0.064],[-0.269,0.966,0.106],[-0.261,0.965,0.148],[-0.245,0.965,0.19]].map(p=>on(0,p)),cr=t=>{const x=Math.min(.9999,Math.max(0,t))*(sp.length-1),i=floor(x),f=x-i,q=j=>sp[Math.min(sp.length-1,Math.max(0,j))],[a,b,c,d]=[q(i-1),q(i),q(i+1),q(i+2)];return b.map((_,z)=>.5*(2*b[z]+(c[z]-a[z])*f+(2*a[z]-5*b[z]+4*c[z]-d[z])*f*f+(3*b[z]-a[z]-3*c[z]+d[z])*f**3))};
  for(const e of[-1,1])L.push(face((u,v)=>{const p=cr(v);return[p[0]+(u-.5)*.042,p[1]+(u-.5)*.022,p[2]+e*.004]},(u,v)=>abs(u-.5)>.4?H('#d9a765'):H('#4a2f1f'),{nu:4,nv:48,w:2,kind:HELD}));
  // シールド(ぐるぐるのコード)
  L.push(...tube(t=>[mix(-.16,.42,t)+.035*cos(t*150)*sin(t*PI)+.12*sin(t*9)*sin(t*PI),.04+.035*abs(sin(t*150))*sin(t*PI),.34+.16*sin(t*7)*(.3+t*.7)+.035*sin(t*150)*sin(t*PI)],.0085,yel,{nv:260,nu:5,w:1.5}));
  // デモのカセット
  const tape=(c,a,k)=>move([...box([0,0,0],[.105,.017,.067],k),...box([0,.0095,-.006],[.088,.002,.036],(u,v,p)=>abs(p[2]+.018)<.004?ink:cream,{w:3}),...[-1,1].flatMap(s=>lathe([s*.022,.011,-.002],[[0,.001],[.009,.001],[.009,0]],ink,{nu:10,w:5}))],c,[0,a,0],1.35);
  L.push(...tape([-.78,.02,.4],.4,yel),...tape([-.74,.045,.41],-.15,taupe),...tape([-.55,.02,.55],-.6,H('#c8643a')));
  // 床の日ざし。ヤシの影が落ちる
  L.push(face((u,v)=>[-1.08+2.3*u+.42*v,.004,-.75+1.6*v],(u,v)=>{const a=(u*3)%1,b=(v*2)%1,fr=a>.07&&a<.93&&b>.07&&b<.93,x=u-.72,y=v-.4,an=Math.atan2(y,x),sh=hypot(x,y)<.3*(.6+.4*abs(sin(an*4.5)))&&abs(sin(an*4.5))>.35;return fr&&!sh?H('#e9b552'):H('#4b3a27')},{nu:30,nv:20,w:1.15}));
  L.push(cloud(.075,(u,v,R)=>{const k=floor(R()*3),y=R(),a=R();return[-1.08+.77*(k+.07+.86*a)+.55*.6+1.0*(1-0)*y*.55,2.3*y,-.1-1.0*y+.5*(R()-.5)]},H('#8a6a34'),SWAY,.36,.1),dust(.025,H('#f0cf8a')));return L}

// ---- 2018: テープを貼った箱を左わきに抱える。足もとをリクガメが歩く。うしろはコピー機で刷ったような黄色い帯
function tortoise(){const L=[],sk=H('#a9905e'),dome=(u,v)=>{const a=u*TAU,b=v*PI/2,r=cos(b)**.8;return[.235*r*cos(a)*(1+.04*cos(a*8)*(1-v)),.075+.17*sin(b)**.92,.175*r*sin(a)*(1+.04*cos(a*8)*(1-v))]};
  const scute=(u,v)=>{const row=v<.2?0:v<.62?1:2,n=[22,9,1][row],a=(u*n+row*.5)%1-.5,b=row===0?(v/.2-.5):row===1?((v-.2)/.42-.5):(v-.62)/.38-.55,d=Math.max(abs(a)*(row===2?0:1),abs(b)*.98);return row===2?(abs(v-.63)<.02?ink:to(H('#d5a94a'),H('#5a3f22'),sm(.75,1,v)*.0+.35+.35*sin(v*90))):d>.44?ink:to(H('#e0b352'),H('#6a4a27'),.5+.5*sin(d*48))};
  L.push(face(dome,scute,{kind:TORT,nu:44,nv:18,w:2.3}),face((u,v)=>{const p=dome(u,0);return[p[0]*(1-v),.075-.03*sin(v*PI/2),p[2]*(1-v)]},H('#b99a55'),{kind:TORT,nu:28,nv:4}));
  L.push(...set(tube(t=>[.19+.17*t,.085+.055*t*t+.03*t,0],t=>.034-.006*t,(u,v)=>tint(sk,.8+.2*sin(v*60)),{nv:12,w:2}),{kind:TORT}),...set(ball([.385,.178,0],[.052,.04,.037],(u,v)=>v>.33&&v<.38&&(u<.25||u>.75)?ink:tint(sk,.9+.15*sin(u*50)*sin(v*30)),{w:3}),{kind:TORT}));
  for(const s of[-1,1])L.push(...ball([.4,.19,s*.03],.0085,ink,{kind:TORT,w:9,nu:8,nv:6}));
  L.push(...tube(t=>[-.2-.08*t,.07-.03*t,0],t=>.016*(1.1-t),sk,{kind:TORT,nv:6}));
  for(const[x,z,ph]of[[.13,1,.0],[.13,-1,.5],[-.14,1,.55],[-.14,-1,.05]])L.push(...tube(t=>[x+Math.sign(x)*.05*t,.095*(1-t)+.005,z*(.1+.055*sin(t*PI*.7))],t=>.036+.006*t,(u,v)=>v>.88?H('#5d4c30'):tint(sk,.75+.3*(sin(v*40)*sin(u*30)>0)),{kind:LEG,sway:ph,nv:8,w:1.8}));
  return L}
function boxed(){const L=[],kr=H('#c39a68'),k2=(u,v,p)=>tint(kr,.88+.1*sin(p[0]*140+p[2]*140)),tp=H('#e9dcc2'),B=[];
  // 箱: 左わきに抱える大きさ。ふたは少し開いている
  const w=.38,h=.30,d=.165;
  B.push(...box([0,.012,0],[w,.02,d],k2),...box([-w/2,h/2,0],[.016,h,d],k2),...[-1,1].flatMap(s=>box([0,h/2,s*d/2],[w,h,.016],(u,v,p)=>abs(p[1]-h*.55)<.022?tint(tp,.95+.05*sin(p[0]*80)):s>0&&abs(p[0]+.05)<.09&&abs(p[1]-.08)<.032&&(abs(p[1]-.08)>.026||abs(p[0]+.05)>.083)?ink:k2(u,v,p),{w:1.3})));
  const flap=(o,a,b,c)=>face((u,v)=>[o[0]+a[0]*u+b[0]*v,o[1]+a[1]*u+b[1]*v-c*v*v,o[2]+a[2]*u+b[2]*v],k2,{nu:4,nv:6,w:1.2});
  B.push(flap([-w/2,h,-d/2],[w,0,0],[0,.02,.08],.0),flap([-w/2,h,d/2],[w,0,0],[0,.05,.05],.03),flap([w/2,.0,-d/2],[0,h,0],[.015,0,d],0),flap([w/2,h,-d/2],[0,0,d],[.09,.07,0],.02));
  for(const x of[-.13,.1])B.push(face((u,v)=>[x+(u-.5)*.055,mix(h+.012,h*.5,v),d/2+.013],tp,{nu:2,nv:3,w:2}));
  L.push(...set(move(B,on(1,[.292,.86,.10]),[.0,-1.5,.0],1),{kind:HELD}));
  L.push(...move(tortoise(),[.1,.1,.5],[0,0,0],1.12));
  // ベッドカバー
  const q=(x,z)=>.1-.028*(1-abs(sin(x*7))**.35*abs(sin(z*7))**.35)-.012*noise(x*.6,z*.6);
  L.push(face((u,v)=>{const x=-1.02+2.27*u,z=-.75+1.55*v;return[x,q(x,z)-.004,z]},(u,v,p)=>{const f=abs(sin(p[0]*7))*abs(sin(p[2]*7));return f<.13?H('#b98a86'):to(H('#e2b9ae'),H('#efd6c6'),f)},{nu:70,nv:44,w:.82}),face((u,v)=>{const x=-1.02+2.27*u;return[x,q(x,.8)-v*.2,.8+.03*sin(x*22)*v+.02*v]},(u,v)=>tint(H('#d3a299'),.75+.25*sin(u*55)),{nu:60,nv:4,w:.8}));
  // 刷り物の帯: 端が黒くかすれる
  const R=rnd(12),bx=-.78,ex=1.02;
  L.push(face((u,v)=>[mix(bx,ex,u),1.17+v*.52,-.72],(u,v)=>{const g=noise(u*31,v*27,3)+.7*noise(u*77,v*63,1),e=Math.max(sm(.36,.02,u)*1.9,sm(.8,1,u)*.9);return g*.34+.5<e?ink:tint(yel,.98)},{nu:20,nv:8,w:1.6,kind:12}));
  L.push(cloud(.03,()=>[mix(-1.2,1.25,R()),mix(.75,2.2,R()),-.74],taupe,12,.34));
  L.push(...palm([.98,.0,-.55],1.62,.16,1.05,3,H('#9cc3a8'),H('#caa79a')),...palm([-.86,.0,-.66],1.95,-.06,.95,8,H('#a8c9b4'),H('#c9a49c')));
  L.push(dust(.015,H('#f1d9b0')));return L}

// ---- 2023: 太陽とプール。水の中をマナティーが泳ぐ
const SURF=.86;
function manatee(){const c=H('#8f9696'),k=(u,v,p)=>tint(to(c,H('#b9b5a6'),sm(.02,-.16,p[1])),.86+.14*noise(p[0]*1.4,p[1]*2,p[2]*2)-(sin(p[0]*46)>.9&&abs(p[0])<.3?.12:0)),r=t=>.205*sin(Math.min(1,t*1.04+.05)*PI)**.72*(1-.32*t)+.012,L=[];
  L.push(face((u,v)=>{const a=u*TAU,q=r(v),x=.56-1.02*v;return[x,q*sin(a)*(sin(a)<0?1.02:.92)+.02*sin(v*PI),q*cos(a)*1.05]},k,{nu:32,nv:34,w:1.8}));
  L.push(...ball([.55,-.045,0],[.085,.075,.085],(u,v,p)=>p[0]>.6&&abs(p[1]+.05)<.007?H('#3f4242'):(p[0]>.6&&sin(u*160)*sin(v*70)>.55)?H('#5f6462'):k(u,v,p),{nu:18,nv:14,w:2.4}));
  for(const s of[-1,1]){L.push(...ball([.45,.055,s*.108],.0115,ink,{w:9,nu:8,nv:6}),...ball([.625,-.005,s*.028],.008,ink,{w:6,nu:6,nv:5}));
    L.push(face((u,v)=>{const w=.062*sin(Math.min(1,v*.8+.22)*PI)**.6;return[.24-.17*v+(u-.5)*2*w,-.09-.17*v,s*(.165+.09*sin(v*2))]},k,{nu:6,nv:12,w:2.2}))}
  L.push(face((u,v)=>{const a=(v-.5)*PI*1.12,q=.225*u;return[-.44-q*cos(a)*1.06,.0+.012*cos(u*6)*(1-u),q*sin(a)]},(u,v)=>tint(c,.78+.2*sin(v*60)*(u>.6)+.1*u),{nu:10,nv:24,w:2.4}));
  return set(L,{kind:MANA})}
function pool(){const L=[],aqua=H('#2fa9b0'),caus=(x,y,z)=>{const q=abs(sin(x*6+2*sin(y*5+z*3))+sin(y*8+z*6+2*sin(x*4)))/2;return q<.13?1:q<.26?.45:0},tile=(a,b)=>abs((a*9)%1)<.09||abs((b*9)%1)<.09,X=1.02,Z=.62;
  const tl=(a,b)=>(u,v,p)=>{const m=caus(...p),e=p[1]>SURF-.13&&p[1]<SURF-.02;return m?to(H('#8fe6df'),H('#effff6'),m):tile(p[a]+3,p[b]+3)?H('#1f7c88'):e?((floor((p[a]+3)*9)+floor((p[b]+3)*9))%2?H('#e08a2c'):H('#f2dfb4')):tint(aqua,.72+.35*(p[1]/SURF))};
  L.push(face((u,v)=>[(u*2-1)*X,.01,(v*2-1)*Z],tl(0,2),{nu:12,nv:8,w:.95}),face((u,v)=>[(u*2-1)*X,v*SURF,-Z],tl(0,1),{nu:12,nv:8,w:.95}),...[-1,1].map(s=>face((u,v)=>[s*X,v*SURF,(u*2-1)*Z],tl(2,1),{nu:8,nv:8,w:.9})));
  const deck=(u,v,p)=>tint(H('#e6c9a0'),(p[0]*3.3+9)%1<.03||(p[2]*3.3+9)%1<.03?.6:.95+.06*noise(p[0]*3,p[2]*3));
  L.push(...box([0,SURF+.05,-Z-.19],[X*2+.5,.07,.38],deck),...[-1,1].flatMap(s=>box([s*(X+.13),SURF+.05,0],[.24,.07,Z*2],deck)));
  // 水面。太陽の光の道
  L.push(face((u,v)=>[(u*2-1)*X,SURF,(v*2-1)*Z],(u,v,p)=>{const g=1-sm(.1,.42,abs(p[0]-.45)+.1*sin(p[2]*30)),q=sin(p[0]*23+3*sin(p[2]*13))*sin(p[2]*31+p[0]*7);return q>.45-.6*g?to(H('#dff7ee'),H('#ffd68a'),g):to(H('#178a98'),H('#e88a3a'),g*.6)},{kind:WAVE,nu:52,nv:26,w:1.05}));
  // はしご
  for(const s of[-1,1])L.push(...tube(t=>{const a=t*3;return a<1?[.86,.2+a*.92,-Z+.12+s*0,]:a<2?[.86+0,1.12+.09*sin((a-1)*PI),-Z+.12-.26*(a-1)]:[.86,1.12-(a-2)*.24,-Z-.14]},.014,steel,{nv:40,w:1.8}).map(q=>({...q,f:(u,v)=>{const p=q.f(u,v);return[p[0]+s*.13,p[1],p[2]]}})));
  for(const y of[.32,.52,.72])L.push(...box([.86,y,-Z+.12],[.26,.02,.06],steel));
  // 太陽: 影のつかない明かり。まわりに光の輪
  const sun=[.5,1.8,-.95];
  L.push(face((u,v)=>[sun[0]+cos(u*TAU)*.4*v,sun[1]+sin(u*TAU)*.4*v,sun[2]],(u,v)=>{const y=sin(u*TAU)*v;return[255,mix(120,226,sm(-1,1,y)),mix(38,122,sm(-.6,1,y))]},{nu:48,nv:8,w:2.1,kind:20}));
  L.push(cloud(.075,(u,v,R)=>{const a=floor(R()*44)/44*TAU+.012*(R()-.5),r=.46+.5*R()**1.5;return[sun[0]+cos(a)*r,sun[1]+sin(a)*r,sun[2]-.02]},(u,q)=>[255,mix(110,190,q),50],20,.42));
  L.push(...move(manatee(),[0,0,0],[0,0,0],1.12));
  const R=rnd(5);for(const[x,z,s]of[[-.72,.3,1],[-.5,.44,.9],[.52,.38,1.05],[.68,.12,.9],[-.86,-.12,.95],[.33,-.3,.85],[-.3,-.36,.9]]){const r=.062*s,id=R();
    L.push(...ball([x,SURF+.02,z],[r,r*.95,r],(u,v)=>v>.96?H('#6f8f3c'):tint(H('#f08a1e'),.86+.2*(sin(u*190)*sin(v*100)>.1)),{kind:BOB,sway:id,w:2.4,nu:18,nv:12}));
    for(const a of[.4,2.6])L.push(face((u,v)=>[x+cos(a)*(.01+v*.075*s)-sin(a)*(u-.5)*.05*s*sin(v*PI),SURF+.02+r*.93+.03*sin(v*2.4)*s,z+sin(a)*(.01+v*.075*s)+cos(a)*(u-.5)*.05*s*sin(v*PI)],(u,v)=>abs(u-.5)<.08?H('#a9c26a'):H('#5f8a3a'),{kind:BOB,sway:id,nu:4,nv:6,w:2.4}))}
  L.push(...palm([-1.0,SURF+.08,-.86],1.12,.2,1.02,5,H('#4f8a4c'),H('#a8764a')),...palm([1.16,SURF+.08,-.9],.92,-.12,.9,11,H('#4a8250'),H('#9d6c44')));
  L.push(dust(.012,H('#ffd79a')));return L}

// ---- 2026: 海の上の水上飛行機。形は印象から作ったもので、実在の機種ではない
function plane(){const L=[],wh=H('#eee7d8'),st=H('#e2672c'),gl=H('#2b4350');
  const cs=[[0,.03],[.05,.095],[.14,.128],[.34,.142],[.5,.13],[.72,.082],[1,.026]],cy=v=>.05*sm(.45,1,v);
  L.push(face((u,v)=>{const a=u*TAU,r=lerpAt(cs,v),x=.62-1.32*v,e=.72;return[x,cy(v)+r*1.08*Math.sign(sin(a))*abs(sin(a))**e,r*.86*Math.sign(cos(a))*abs(cos(a))**e]},(u,v,p)=>{const y=p[1]-cy(v),side=abs(p[2])>.07;if(v>.17&&v<.24&&y>.045)return gl;if(side&&y>.02&&y<.085&&v>.27&&v<.58&&(v*13)%1>.22)return gl;if(v<.06)return H('#4a4a4a');return abs(y+.02)<.018+.03*v?st:tint(wh,.96)},{nu:40,nv:60,w:1.7}));
  // 主翼(上につく)、支え、尾翼
  const wing=(x0,ch,sp,y,th,tip)=>[1,-1].map(k=>face((u,v)=>{const z=(v-.5)*2*sp,c=ch*(1-.18*abs(v*2-1)**3),q=u;return[x0-c*(q-.3),y+k*th*sin(PI*q**.6)+.025*abs(v*2-1),z]},(u,v)=>abs(v*2-1)>.86?st:abs(u-.72)<.012?tint(wh,.6):tint(wh,k>0?1:.72),{nu:12,nv:26,w:1.5}));
  L.push(...wing(.2,.27,.98,.165,.02),...wing(-.6,.17,.34,.075,.01));
  L.push(face((u,v)=>[-.5-.2*u-.1*v+.0,.06+.3*v*(1-.1*u),.006*(1-u)],(u,v)=>v>.62?st:wh,{nu:6,nv:8,w:2}),face((u,v)=>[-.5-.2*u-.1*v,.06+.3*v*(1-.1*u),-.006*(1-u)],(u,v)=>v>.62?st:wh,{nu:6,nv:8,w:2}));
  for(const s of[-1,1]){L.push(...rod([.2,-.06,s*.1],[.16,.165,s*.52],.009,wh,{w:1.6}));
    // フロート
    L.push(face((u,v)=>{const a=u*TAU,r=.062*sin(Math.min(1,.1+v*.98)*PI)**.45*(1-.25*v)+.004,x=.66-1.2*v;return[x,-.325+r*(sin(a)>0?.75:1.05)*sin(a)+.06*sm(.16,0,v)+.045*sm(.6,1,v),s*.25+r*.85*cos(a)]},(u,v)=>sin(u*TAU)>.3?tint(st,.95):tint(wh,.95),{nu:20,nv:30,w:1.8}));
    for(const x of[.33,-.08])L.push(...rod([x,-.1,s*.08],[x+.02,-.285,s*.24],.009,steel,{w:1.6}))}
  for(const x of[.33,-.08])L.push(...rod([x+.02,-.29,-.24],[x+.02,-.29,.24],.007,steel));
  const P=[...ball([.65,0,0],[.045,.034,.034],st,{w:2,nu:14,nv:10})];for(let i=0;i<3;i++){const a=i/3*TAU;P.push(face((u,v)=>{const w=.026*sin(Math.min(1,v*.86+.14)*PI)**.6*(u-.5)*2,r=.02+.235*v;return[.645+.012*(u-.5),cos(a)*r-sin(a)*w,sin(a)*r+cos(a)*w]},(u,v)=>v>.86?yel:H('#4b4640'),{nu:3,nv:12,w:3}))}
  return[...set(L,{kind:PLANE}),...set(P,{kind:PROP})]}
// 右手に持つ水差し。口が顔の上に来るようにかたむける
function JUG(){const a=joint(3,'finger2-1.R'),b=joint(3,'finger5-1.R'),h=on(3,a.map((v,i)=>(v+b[i])/2)),gl=(u,v,p)=>v<.46?tint(H('#6fb4c6'),.85+.3*v):tint(H('#cfe3e4'),abs(sin(u*TAU*6))>.94?1.1:.86);
  const B=[...lathe([0,-.13,0],[[0,0],[.052,.002],[.062,.03],[.066,.09],[.058,.15],[.044,.19],[.047,.225],[.054,.24]],gl,{nu:26,w:3}),...tube(t=>[-.05-.062*sin(t*PI),-.075+.15*t,0],.0095,H('#e4efee'),{nv:14,w:3}),face((u,v)=>[.045+.035*v,.105+.012*v,(u-.5)*.036*(1-v*.7)],H('#e4efee'),{nu:3,nv:3,w:3})];
  return set(move(move(B,[.105,0,0]),h,[0,.35,-1.75]),{kind:HELD})}
function sky(){const L=[],deep=H('#1d5872');
  L.push(face((u,v)=>[-1.4+3.2*u,.1,-1.25+2.3*v],(u,v,p)=>{const q=sin(p[0]*17+3*sin(p[2]*9))*sin(p[2]*25+p[0]*5),n=sm(1.6,.9,hypot(p[0]-.15,p[2]*1.35));return tint(q>.62?H('#d9eef0'):q>.3?H('#5aa3b4'):to(deep,H('#2f7d92'),.5+.5*sin(p[2]*4)),.35+.65*n)},{kind:WAVE,nu:64,nv:40,w:1.0}));
  // 木の桟橋と、うしろの手すり
  const wd=(u,v,p)=>tint(wood,(((p[0]+3)*7.5)%1<.07?.45:.82+.12*floor((p[0]+3)*7.5)%3*.1+.1*sin(p[2]*60+floor((p[0]+3)*7.5)*9)));
  L.push(...set(box([-.02,.195,.02],[1.36,.05,1.0],wd),{nu:10,nv:8,w:1.2}));for(const x of[-.64,.6])for(const z of[-.10,.46])L.push(...rod([x,-.1,z],[x,z<0?1.25:.3,z],.036,(u,v,p)=>tint(wood,.7+.2*sin(p[1]*50+u*20)),{w:1.3}));
  for(const y of[1.19,.72])L.push(...rod([-.72,y,-.10],[.68,y,-.10],y>1?.03:.02,grain(wood,40),{nv:14,w:1.5}));
  // 水差しと、顔にかかる水。水の道すじは engine.js の動き 22
  const j=JUG();L.push(...j);L.push(cloud(.05,(u,v,R)=>[R()-.5,R()-.5,R()-.5],(u,q)=>to(H('#8fd0e0'),H('#ffffff'),q*q),FALL,.75,u=>u));
  // 遠くの山と針葉樹
  const ridge=x=>.26+.36*abs(sin(x*1.9+.6))**1.3+.13*abs(sin(x*4.7))+.03*sin(x*19);
  L.push(face((u,v)=>{const x=-1.4+3.2*u,h=ridge(x)*sm(0,.18,u)*sm(1,.82,u);return[x,.08+h*v,-1.28-.0*v+.25*(1-v)+.05*noise(x,v)]},(u,v,p)=>{const s=v+.18*noise(p[0]*1.4,v*2);return s>.72?H('#eef1ee'):s>.38?H('#5d7484'):tint(H('#2f5148'),.8+.4*(sin(p[0]*150)>.2))},{nu:90,nv:16,w:1.25}));
  // 雲: 手前ほど速く流れる
  const R=rnd(31);for(const[x,y,z,s,k]of[[-1.05,1.98,-.75,.34,.2],[.95,2.12,-.8,.4,.12],[.1,.62,-.95,.3,.05],[1.35,.95,-.3,.26,.5],[-.95,.98,-.1,.2,.62]]){const B=[...Array(7)].map((_,i)=>[(i-3)*.29+.1*R(),.13*R()+.2*cos((i-3)*.5),.25*(R()-.5),.24+.16*cos((i-3)*.45)]);
    L.push(cloud(.017,(u,v,Q)=>{const b=B[floor(Q()*7)],a=Q()*TAU,q=Math.acos(2*Q()-1),r=b[3]*Q()**.25;return[x+s*(b[0]+r*sin(q)*cos(a)),y+s*Math.max(-.06,b[1]+r*cos(q)*.8),z+s*(b[2]+r*sin(q)*sin(a))]},(u,q)=>to(H('#a9bcc6'),H('#fff3e2'),q),SKY,.85,k))}
  L.push(...plane());L.push(dust(.01,H('#dff0f2')));return L}

const DISC={n:'Record',phone:1.42,c:'#8d6a1e',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#ffdc8a',fl:0};
export const singer={
  name:'Dominic Fike',label:'#ae9c91',vinyl:'#e8b02e',words:[],looks:[about,boxed,pool,sky],at:AT,water:[[-.12,1.99,.03],[-.09,1.885,-.07]],
  // fx = 次の場面への移り方。0 溝が6本の弦になる, 1 紙に刷った網点になる, 2 日ざしが横切り、当たった粒から日焼けする, 3 熱い空気にのって上がる, 4 水のように落ちて、床で盤になる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.3,c:'#7d5a2c',cam:[[.84,4.1,1.25,.08]],key:1.02,amb:.26,sp:.35,rim:'#ffd08a'},
   {n:'2018',fx:2,phone:1.36,c:'#8c7568',cam:[[.98,4.35,1.42,-.06]],key:1.02,amb:.32,sp:.15,rim:'#ffd9a0'},
   {n:'2023',fx:3,phone:1.36,c:'#b9552a',cam:[[1.12,4.5,1.5,.05]],key:1,amb:.32,sp:.4,rim:'#ffb060'},
   {n:'2026',fx:4,phone:1.36,c:'#3f7f9c',cam:[[1.16,4.5,1.3,-.05]],key:1.05,amb:.32,sp:.35,rim:'#ffe6c0'},
   {...DISC}]};
