// Addison Raeだけの部分: 小物、色、場面。色のない2024年から、足もとから色が満ちて2025年になる
import {headOf} from './avatar.js';
import {hex,tint,mix,sm,rnd,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,SWAY,FLOAT,DUST} from './stage.js';
const {sin,cos,abs,sqrt,PI}=Math,H=hex,to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const LACE=16,FAN=17,ROAD=13,GLOW=[330,330,330]; // GLOW(まっ白)は、影のつかない明かりになる
const PAL=['#f0708a','#f5c242','#a9d85a','#6fcbe6','#ef8a3a','#ff9ec4','#3f8fe0'].map(H);
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.4+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.55);
const disk=(r,y,col,o)=>face((u,v)=>[cos(u*TAU)*r*v,y,-sin(u*TAU)*r*v],col,{nu:48,nv:10,...o});

// ---- 2019: 踊る動画を撮る部屋。丸いライトとスマホ、練習用のバー
function room(){const L=[],metal=H('#8f8a94');
  L.push(disk(1.25,0,(u,v,p)=>{const i=Math.floor((p[0]+3)/.17),s=abs(((p[0]+3)/.17)%1-.5);return s>.46?H('#3a2218'):tint(H('#b9764a'),.78+.12*sin(i*12.9)+.08*sin(p[2]*22+i*5+2*sin(p[2]*7)))},{w:.8}));
  for(const[x,z]of[[-.62,.62],[.62,.62]])for(const s of[-1,1])L.push(face((u,v)=>[x+(u-.5)*.2+s*(v-.5)*.035,.006,z+s*(u-.5)*.2-(v-.5)*.035],H('#6fcbe6'),{nu:2,nv:1,w:3}));
  // 三脚と丸いライト
  const cy=1.52;for(let i=0;i<3;i++){const a=i/3*TAU+PI/2;L.push(...rod([0,.5,0],[cos(a)*.42,.02,sin(a)*.42],.013,metal,{w:2}),...ball([cos(a)*.42,.02,sin(a)*.42],.022,H('#33303a')))}
  L.push(...rod([0,.3,0],[0,cy-.5,0],.016,metal,{w:2}),...ball([0,.5,0],[.035,.05,.035],H('#33303a')),...ball([0,.92,0],[.028,.04,.028],H('#33303a')));
  const ring=(R,r,z,col,o)=>face((u,v)=>{const a=u*TAU,b=v*TAU;return[cos(a)*(R+r*cos(b)),cy+sin(a)*(R+r*cos(b)),z+r*.6*sin(b)]},col,{nu:60,nv:10,...o});
  L.push(ring(.47,.062,0,(u,v)=>sin(v*TAU)>.05?GLOW:H('#4a4650'),{w:2.2}));
  // スマホ。画面には、上がっていくハート
  const heart=(x,y)=>{y=y*1.1+.1;return(x*x+y*y-.3)**3-x*x*y*y*y<0};
  L.push(...set(box([0,cy,.0],[.265,.5,.022],H('#26242c')),{w:1.5}),face((u,v)=>[(u-.5)*.245,cy+(v-.5)*.475,.013],(u,v)=>{const x=(u-.5)*2.1,y=(v-.52)*4;return heart(x*.8,y*.8)?H('#fff3f6'):to(to(H('#3f8fe0'),H('#6fcbe6'),sm(0,.35,v)),to(H('#f0708a'),H('#f5c242'),sm(.7,1,v)),sm(.25,.7,v))},{nu:10,nv:18,w:7}));
  L.push(...rod([0,cy-.44,0],[0,cy-.25,0],.01,metal,{w:2}));
  // バー
  for(const x of[-1.05,1.05])L.push(...rod([x,0,-.55],[x,1.06,-.55],.02,H('#d9d3dc')),...rod([x,.02,-.8],[x,.02,-.3],.02,H('#d9d3dc')));
  for(const y of[.78,1.04])L.push(...tube(t=>[mix(-1.2,1.2,t),y,-.55],.025,H('#d99a63'),{nv:20}));
  // ハート。1つずつふくらみのある形
  const R=rnd(4);for(let i=0;i<15;i++){const a=mix(-.78,1.25,(i*.618)%1),y=.45+1.75*((i*.381)%1),s=.045+.05*R(),z=-.3+.75*R(),x=a+(abs(a)<.62&&abs(y-cy)<.7?Math.sign(a||1)*.62:0),c=PAL[i%6];
    for(const k of[1,-1])L.push(...set(move([face((u,v)=>{const t=u*TAU,q=v;return[.0625*16*sin(t)**3*q,.0625*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))*q,k*.36*sqrt(Math.max(0,1-q*q))]},c,{nu:30,nv:6,w:1.8})],[x,y,z],[0,(R()-.5)*.3,(i%5-2)*.14],s),{kind:FLOAT,sway:(i+.5)/15}))}
  L.push(dust(.02,H('#ffd9c4')));return L}

// ---- 2021: 踊りの舞台。白いコルセットのひもを、大きな舞台の飾りにした。スクロールで締まる
function lace(){const L=[],out=v=>.78+.17*cos(v*TAU+.25),Y=v=>.14+1.92*v,Z=x=>-.42+.3*x*x,inn=.3,o={kind:LACE};
  L.push(disk(1.25,0,(u,v,p)=>{const a=Math.floor((p[0]+4)/.25),b=Math.floor((p[2]+4)/.25);return(a+b)%2?H('#d8d6d8'):H('#34323a')},{nu:56,nv:12,w:1}));
  for(const s of[-1,1]){
    L.push(face((u,v)=>{const x=mix(inn,out(v),u);return[s*x,Y(v),Z(x)+.012*cos(u*TAU*5)]},(u,v)=>{const q=(u*5)%1;return u<.05||u>.955||v<.02||v>.98?H('#ffffff'):q<.1||q>.9?H('#8f8c96'):tint(H('#fffdfd'),1+.12*sin(v*150)*sin(u*90))},{nu:26,nv:34,w:1.35,...o}));
    for(let i=0;i<11;i++){const v=.05+.9*i/10,x=out(v)+.055;L.push(...ball([s*x,Y(v),Z(x)+.03],.034,GLOW,{nu:10,nv:8,w:2.5,...o}),...ball([s*(x-.004),Y(v),Z(x)-.012],[.03,.03,.02],H('#5d5a64'),{nu:8,nv:6,...o}))}
  }
  const n=9,y=i=>Y(.06+.88*i/(n-1)),ex=inn+.045,ez=Z(ex)+.02;
  for(let i=0;i<n;i++)for(const s of[-1,1])L.push(face((u,v)=>{const a=u*TAU,b=v*TAU;return[s*ex+cos(a)*(.02+.007*cos(b)),y(i)+sin(a)*(.02+.007*cos(b)),ez+.007*sin(b)]},H('#c9c6cf'),{nu:14,nv:6,w:3,...o}));
  const rib=(P,w,k=1)=>face((u,v)=>{const p=P(v),q=P(Math.min(1,v+.02)),r=P(Math.max(0,v-.02)),dx=q[0]-r[0],dy=q[1]-r[1],l=Math.hypot(dx,dy)||1,a=(u-.5)*w;return[p[0]-dy/l*a,p[1]+dx/l*a,p[2]+.004*sin(u*PI)]},(u,v)=>tint(H('#ffffff'),(.82+.15*sin(u*PI))*k),{nu:3,nv:22,w:2.6,...o});
  for(let i=0;i<n-1;i++)for(const s of[-1,1])L.push(rib(t=>[s*ex*(1-2*t),mix(y(i),y(i+1),t),ez+.03+(s>0?.02:0)*sin(t*PI)+.03*sin(t*PI)],.036,s>0?1:.86));
  // ちょう結び
  const by=y(0)+.02,bz=ez+.1;for(const s of[-1,1]){L.push(rib(t=>[s*(.3*sin(t*PI)+.02),by+.15*sin(t*TAU)*(1-.2*t),bz+.05*sin(t*PI)],.05),rib(t=>[s*(.02+.2*t+.05*sin(t*5)),by-.02-.17*t,bz+.03+.4*t*t],.045));L.push(rib(t=>[s*ex*(1-t),mix(y(0),by,t),ez+.03+.06*t],.036))}
  L.push(...ball([0,by,bz+.02],[.035,.03,.025],H('#ffffff'),{nu:10,nv:8,w:3,...o}),dust(.02,H('#e6e4ea')));return L}

// ---- 2024: 夜の道と、白黒の大きな車。くもったガラスに指で書いた「XO」。大きさは本物と同じくらい
function car(){const L=[],B=H('#d6d6d8'),D=H('#3c3c40'),CH=H('#f4f4f6'),K=H('#1c1c1f'),G=[],len=5.5,W=.97;
  const arch=z=>{let y=.3;for(const c of[-.98,-4.36]){const d=abs(z-c);if(d<.46)y=Math.max(y,.32+.42*sqrt(1-(d/.46)**2)*1.02)}return y};
  const top=z=>z>-1.8?.97+.02*sin(z*2):z>-4.5?.985:.985-.03*(-z-4.5);
  const side=(z,y)=>W-.05*Math.max(0,(y-.72)/.27)**2-.07*Math.max(0,(.5-y)/.2)-(z>-.25?.05*((z+.25)/.25)**2:0);
  for(const s of[-1,1]){
    G.push(face((u,v)=>{const z=-len*u,y=mix(arch(z),top(z),v);return[s*side(z,y),y,z]},(u,v,p)=>{const z=-p[2],y=p[1];return abs(y-.66)<.012||y<.35?CH:[1.92,2.95,3.95].some(q=>abs(z-q)<.012)?K:[2.75,3.75].some(q=>abs(z-q)<.075)&&abs(y-.83)<.014?CH:B},{nu:90,nv:12,w:1}));
    // 横の窓と柱
    G.push(face((u,v)=>{const y=mix(.985,1.4,v),z=mix(mix(-1.85,-4.55,u),mix(-2.5,-4.2,u),v);return[s*mix(.9,.7,v),y,z]},(u,v)=>v<.05||v>.94||u<.04||u>.9||abs(u-.47)<.018?(u>.9?D:CH):tint(H('#777a80'),.7+.4*v),{nu:24,nv:8}));
    for(const z of[-.98,-4.36])G.push(...move([...lathe([0,0,0],[[0,.1],[.09,.1],[.11,.07],[.2,.085],[.215,.1],[.28,.1],[.285,.09],[.355,.07],[.36,0],[.355,-.1]],(u,v)=>v<.45?CH:v<.57?H('#ededee'):H('#2b2b2f'),{nu:36,w:1.6})],[s*.86,.36,z],[0,0,-s*PI/2]));
    G.push(...ball([s*1.06,1.06,-1.95],[.08,.055,.03],CH,{e:.6,w:2}),...rod([s*.93,.99,-1.95],[s*1.02,1.04,-1.95],.012,CH));
  }
  // ボンネット、屋根、トランク
  const lid=(z0,z1,y0,y1,w,c,o)=>face((u,v)=>{const x=(u*2-1),z=mix(z0,z1,v);return[x*w,mix(y0,y1,v)+.035*(1-x*x)+.022*Math.exp(-x*x*160),z]},c,{nu:26,nv:20,...o});
  G.push(lid(.02,-1.82,.95,.985,.925,(u,v)=>abs(abs(u*2-1)-.82)<.008||v>.985?K:v<.02?CH:B,{w:1.25}),lid(-4.55,-len,.985,.95,.925,B));
  G.push(face((u,v)=>{const x=u*2-1,z=mix(-2.5,-4.2,v);return[x*.71,1.4+.05*(1-x*x)*(1-.4*(2*v-1)**2),z]},(u,v,p)=>tint(D,.95+.12*sin(u*500)),{nu:18,nv:10}));
  // くもったフロントガラス
  const st=(x,y)=>{const X=x+.27,Y=y;if(abs(X)<.21&&abs(Y)<.26&&Math.min(abs(X*1.2-Y),abs(X*1.2+Y))<.055)return 1;const r=Math.hypot((x-.27)/.2,Y/.235);if(abs(r-1)<.17)return 1;for(const[a,b,l]of[[-.44,-.22,.13],[.33,-.2,.16],[-.1,-.22,.09]])if(abs(x-a)<.012&&y<b&&y>b-l)return 1;return 0};
  G.push(face((u,v)=>{const x=u*2-1;return[x*mix(.86,.68,v),mix(1.0,1.41,v),mix(-1.8,-2.5,v)+.09*(1-x*x)]},(u,v)=>{const x=(u*2-1)*.78,y=(v-.5)*.8;return u<.022||u>.978||v<.05||v>.95?CH:st(x,y)?H('#17181b'):tint(H('#c3c7cc'),.86+.1*sin(x*31+y*17)*sin(y*41-x*9))},{nu:30,nv:16,w:5}));
  // 顔: 格子、4つのライト、バンパー
  G.push(face((u,v)=>{const x=u*2-1;return[x*.9,mix(.5,.955+.035*(1-x*x)+.022*Math.exp(-x*x*160),v),.02+.03*(1-x*x)]},(u,v)=>{const x=(u*2-1)*.9,y=mix(.5,.95,v);if(abs(x)<.47&&y>.56&&y<.88)return abs((x*22+99)%1-.5)>.34||abs((y*22)%1-.5)>.36?CH:K;return abs(abs(x)-.485)<.02||y>.925||y<.52?CH:tint(B,.85)},{nu:26,nv:8,w:2.4}));
  for(const x of[-.79,-.6,.6,.79])G.push(...move([...lathe([0,0,0],[[0,.03],[.06,.022],[.072,.005]],GLOW,{nu:22,w:4}),...lathe([0,0,0],[[.072,.005],[.09,.03],[.096,0]],CH,{nu:22,w:3})],[x,.73,.05],[PI/2,0,0]));
  G.push(face((u,v)=>{const x=u*2-1,a=(v-.5)*PI;return[x*1.0,.44+.095*sin(a),.13+.065*cos(a)-.16*x**8]},(u,v)=>abs(v-.45)<.06?D:CH,{nu:34,nv:8,w:1.8}));
  for(const x of[-.42,.42])G.push(...ball([x,.45,.19],[.045,.12,.05],CH,{e:.5,w:2}));
  // 無地の缶
  G.push(...lathe([.45,.975,-.3],[[0,.0],[.032,0],[.037,.012],[.037,.125],[.029,.142],[.026,.139],[0,.139]],(u,v)=>v>.8?CH:abs(u-.4)<.09?H('#8d8d92'):H('#f2f2f4'),{nu:20,w:6}));
  L.push(...move(G,[-.12,0,.35],[0,-.36,0]));
  // 前へ伸びる光と、流れる道
  const bm=(x0)=>(u,v,R)=>{const d=R()**.7*1.5,a=R()*TAU,r=(.07+d*.17)*sqrt(R()),x=x0+cos(a)*r,y=.73-d*.22+sin(a)*r,z=.1+d,c=cos(-.36),s=sin(-.36);return[x*c+z*s-.12,Math.max(.01,y),-x*s+z*c+.35]};
  L.push(cloud(.018,bm(-.7),H('#d9d9dc'),12,.42),cloud(.018,bm(.7),H('#d9d9dc'),12,.42));
  L.push(cloud(.03,(u,v,R)=>[1.75+(R()-.5)*.1,.004,R()*6],H('#e9e9ea'),ROAD,.9),cloud(.05,(u,v,R)=>[(R()-.5)*3.6,0,R()*6],()=>tint(H('#77777c'),.5+Math.random()*.6),ROAD,.6));return L}

// ---- 2025: ジャケットの羽根と石の飾り。羽根はスクロールで開く
function plume(){const L=[],R=rnd(12);
  // 羽根1本 = 細い毛を、軸の左右にたくさん並べたもの。毛先は外へたれる
  const feather=(a,l,z,c,c2,lean,wd)=>{const N=Math.round(15+l*17),b=.12,bend=.12*sin(a*9+l*20),at=(s,t,dz)=>{const y=.1+l*t;const x=s+bend*t*t*l;return[sin(a)*y+cos(a)*x,b+cos(a)*y-sin(a)*x,z+lean*t+.24*sm(.6,1,t)*t+dz]};
    L.push(face((u,v)=>at((u-.5)*.014*(1-.6*v),v*.97,.012),to(H('#fff3df'),c,.35),{nu:1,nv:14,kind:FAN,sway:(u,v)=>v*.5,w:1.4}));
    for(let i=0;i<N;i++)for(const s of[-1,1]){const t=.1+.87*(i+R()*.8)/N,w=wd*1.25*Math.pow(sin(PI*Math.min(1,.1+t*.86)),.6)*(.8+.35*R()),up=.09+.05*R(),dr=.1+.09*R(),f=(R()-.35)*.09,sh=.8+.4*R(),k0=sm(.3,1,t)*.6;
      L.push(face((u,v)=>at(s*w*sin(v*1.45),Math.min(1.05,t+(up*v-dr*v*v*v+(u-.5)*.036*(1-.55*v))/l),f*v*v),(u,v)=>tint(to(c,c2,k0+.35*v),sh*(.82+.3*v)),{nu:1,nv:5,kind:FAN,sway:t*.5,w:1}))}};
  const tier=(n,sp,l,z,lean,wd,o)=>{for(let i=0;i<n;i++){const k=n>1?i/(n-1)*2-1:0,c=PAL[(i*o+n)%5],e=PAL[(i*o+n+2)%6];feather(k*sp+.03*sin(i*7),l*(1-.13*k*k)+.05*sin(i*4.7),z+.02*(i%2),c,e,lean,wd)}};
  tier(13,1.2,1.7,-.38,-.2,.2,1);tier(11,1.2,1.28,-.2,0,.18,2);tier(9,1.2,.9,.0,.16,.16,3);tier(7,1.2,.55,.16,.24,.13,1);
  L.push(dust(.03,H('#ffe6a8')));return L}

const DISC={n:'Record',phone:1.42,c:'#b06a2c',cam:[[1,3.95,1.45,0]],key:1,amb:.22,sp:1.1,rim:'#ffc684',fl:0};
// 白いヘッドホン。帯は頭の上を通り、耳のところに丸い当て物
function phones(){const h=headOf(0,[.36,0,.2]),L=[],W=H('#f4f2f4'),P=H('#ff5fb0');
  L.push(...tube(t=>{const a=(t*2-1)*1.62;return h.on(Math.sin(a)*.108,-.012+Math.cos(a)*.128,-.004)},.0085,W,{nv:34,nu:8,w:5}));
  for(const s of[-1,1])for(const[x0,r,c]of[[.092,.036,H('#d9d5dc')],[.108,.040,W],[.122,.031,P]])L.push(face((u,v)=>{const a=u*TAU,q=v*PI/2;return h.on(s*(x0+.014*Math.cos(q)),-.014+Math.cos(a)*r*Math.sin(q),-.004+Math.sin(a)*r*Math.sin(q))},c,{nu:22,nv:7,w:5}));return L}
export const singer={dye:[[255,74,160]],
  name:'Addison Rae',label:'#1f9ad6',vinyl:'#ef9a4a',words:[],looks:[()=>[...move(room(),[-.40,0,-.42]),...phones()],lace,()=>move(car(),[.42,0,-.25]),()=>move(plume(),[0,0,-.55])],at:[[.36,0,.2],[0,0,.3],[-.5,0,.75],[.06,0,.32]],from:[0,0,0],
  // fx = 次の場面への移り方。0 盤が立ち上がってほどける, 1 4つのカウントで踊る, 2 車で走り出す, 3 足もとから色が満ちる, 4 羽根のように舞い落ちる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#9a4a68',cam:[[1.14,4.5,1.35,.12]],key:.98,amb:.3,sp:.25,rim:'#ffc2d2'},
   {n:'2021',fx:2,phone:1.36,c:'#5d5a70',cam:[[1.14,4.5,1.25,-.1]],key:1.05,amb:.32,sp:.3,rim:'#d8d4f0'},
   {n:'2024',fx:3,phone:1.42,c:'#5e5e60',cam:[[.86,5.0,1.55,-.05]],key:1.02,amb:.3,sp:.4,rim:'#ffffff'},
   {n:'2025',fx:4,phone:1.42,c:'#c08a2e',cam:[[1.08,5.05,1.35,.06]],key:1,amb:.36,sp:.3,rim:'#ffe08a'},
   {...DISC}]};
