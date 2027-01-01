// Lordeだけの部分: 小物、色、場面。音の波紋 → 街灯と王冠のいす → 透明な箱の夜 → レントゲンになるジーンズ
import {hex,tint,mix,rnd,clamp,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,DUST,STILL,SWAY,FLOAT} from './stage.js';
import {avatar} from './avatar.js';
const {sin,cos,abs,sqrt,PI}=Math,H=hex;
/* この歌手の動き(engine.js の pose): 13=レントゲンで透ける物, 14=レントゲンで光る金具, 15=光の色に染まる物, 16=音の波紋, 18=読み取りの光 */
export const CLOTH=13,METAL=14,DYE=15,RING=16,BAR=18;
const glow=(h,k=1)=>[...tint(H(h),k),255]; // 4つめの数が255なら、自分で光る
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const chrome=H('#b9c0c8'),brass=H('#d9a94e'),white=H('#eceae4'),black=H('#24252b');
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.5);
const torus=(c,r,w,col,o)=>[face((u,v)=>{const a=u*TAU,b=v*TAU;return[c[0]+cos(a)*(r+w*cos(b)),c[1]+sin(a)*(r+w*cos(b)),c[2]+w*sin(b)]},col,{nu:16,nv:6,...o})];

/* 姿。色は服と髪だけで、顔はまだない。at=立つ場所, k=大きさ, w=粒の割合 */
const skin=H('#e3bda4'),blk=H('#2b2b33'),pink=H('#ea3f8e'),wht=H('#eeece6'),denim=H('#7f9fc0');
const weave=(c,a=.06)=>(u,v,p)=>tint(c,1-a+a*sin(p[1]*300+p[0]*120)),slv=c=>['L','R'].map(q=>'arm'+q).reduce((o,q)=>({...o,[q]:c}),{}),lgs=c=>['L','R'].map(q=>'leg'+q).reduce((o,q)=>({...o,[q]:c}),{});
// 2017: ジャケットの絵の、青い光の中で頬だけ暖かい顔
const blueLight=([x,y,z],c)=>{if(z<-.02)return c;const w=clamp((.5-Math.hypot((x-.034)/.075,(y+.022)/.062))*1.6+.35),b=[[34,62,118],[58,104,168],[24,38,84]],n=.5+.5*noise(x*9,y*9,z*4),q=b[0].map((v,i)=>mix(mix(v,b[1][i],n),b[2][i],clamp(-x*7)));return q.map((v,i)=>mix(v,[226,134,98][i]*(.9+.2*n),w))};
const LOOK=[
 {at:[0,.1,-.25],w:.09,curl:1,hair:H('#3f2920'), // About: 白いブラウスと黒いズボン
  body:(r,f)=>{const y=r[1];if(f.head>.4||f.hand>.45)return{c:skin};if(f.foot>.4||y<.09)return{c:blk,cloth:1,lift:.004};if(f.arm>.4)return{c:abs(r[0])>.56?skin:wht,cloth:1};if(y>1.38)return{c:skin};return{c:y>.98?wht:blk,cloth:1}},
  cloth:{top:{w:.075,col:(u,v,p)=>abs(u-.25)<.012&&v<.9?H('#c9c5bb'):abs(u-.25)<.02&&abs((v*9)%1-.5)<.09?H('#8f8b82'):tint(wht,.97+.03*sin(p[1]*300))},...slv({w:.03,col:(u,v)=>v>.93?tint(wht,.86):wht}),...lgs({w:.04,col:weave(blk)})},
  strands:{hair:{w:.10,sway:.25,rib:.008}}},
 {at:[0,0,.1],w:.08,curl:.5,hair:H('#432c22'), // 2013: 腰を絞った黒いスーツ、白いタンクトップ、大きな巻き毛。背すじを伸ばして座る
  body:(r,f)=>{const y=r[1],z=r[2],x=abs(r[0]);if(f.head>.4||f.hand>.45)return{c:skin};if(f.foot>.4||y<.09)return{c:H('#1a1a20'),cloth:1};if(f.arm>.4)return{c:blk,cloth:1};if(y>1.36&&x<.085||y>1.24&&z>.02&&x<.05)return{c:skin};if(y>1.02&&z>0&&x<.055)return{c:wht,cloth:1};return{c:blk,cloth:1}},
  cloth:{top:{w:.085,col:(u,v,p)=>{const d=abs(u-.25),e=.07*(1-v/.5);if(v<.5&&d<e)return v<.14?skin:wht;if(v<.5&&d<e+.03)return H('#4a4a58');if(d<.005)return H('#101014');return tint(blk,.95+.05*sin(p[1]*300))}},...slv({w:.035,col:weave(blk)}),...lgs({w:.055,col:(u,v,p)=>abs(u-.25)<.012?tint(blk,1.5):tint(blk,.95+.05*sin(p[1]*300))})},
  strands:{hair:{w:.17,sway:.22,rib:.0085,sp:.004}}},
 {at:[0,.2,.02],k:.98,w:.17,curl:.7,hair:H('#4a3026'),paint:blueLight, // 2017: 濃いピンクの短いドレスと白いスニーカー
  body:(r,f)=>{const y=r[1],z=r[2],x=abs(r[0]);if(f.head>.4||f.hand>.4||f.arm>.45)return{c:skin};if(f.foot>.45||y<.075)return{c:y<.022?H('#cfd0da'):wht,cloth:1,lift:.006};if(y<.135)return{c:wht,cloth:1,lift:.004};if(y>1.0&&y<1.235+(z>0?.03*Math.max(0,x-.04)/.1:-.04))return{c:pink,cloth:1};if(y>.74&&y<=1.0)return{c:tint(pink,.92),cloth:1};if(z>0&&y>1.2&&y<1.42&&abs(x-(.045+.02*(1.42-y)/.2))<.012)return{c:pink,cloth:1,lift:.004};return{c:skin}},
  cloth:{top:{w:.06,col:(u,v,p)=>tint(pink,.9+.14*(sin(p[0]*330)*sin(p[1]*330)>0?1:0))},skirt:{w:.09,sway:.25,col:(u,v,p)=>v>.965?tint(pink,1.25):tint(pink,.88+.16*(sin(u*380)*sin(v*150)>0?1:0))}},
  strands:{hair:{w:.10,sway:.35,rib:.008}}},
 {at:[0,.02,0],w:.10,curl:.9,hair:H('#2c2324'), // 2025: 白いシャツと太いジーンズ。腰から下は、レントゲンで透ける布
  body:(r,f)=>{const y=r[1],z=r[2],x=abs(r[0]);if(f.head>.4||f.hand>.45)return{c:skin};if(f.arm>.4)return{c:abs(r[0])>.47?skin:wht,cloth:1};if(y<1.0)return{c:tint(denim,.92),cloth:1,k:CLOTH};if(y>1.38||z>0&&y>1.30&&x<(y-1.30)*.8)return{c:skin};return{c:wht,cloth:1}},
  cloth:{top:{w:.085,col:(u,v,p)=>{const d=abs(u-.25);if(v<.17&&d<.05*(1-v/.17))return skin;if(v<.2&&d<.05*(1-v/.2)+.022)return tint(wht,.8);if(d<.007)return H('#c4c1b8');if(d<.016&&abs((v*8)%1-.5)<.08)return H('#77736b');if(d>.09&&d<.17&&(abs(v-.36)<.008||v>.36&&v<.52&&(d<.095||d>.165)||abs(v-.52)<.008))return tint(wht,.82);return tint(wht,.98+.02*sin(p[1]*300))}},...slv({w:.026,col:(u,v)=>v>.86?tint(wht,.86):wht}),
   hip:{w:.03,ao:.85,kind:CLOTH,col:(u,v,p)=>jean(u,v,p,0)},legL:{w:.085,ao:.6,kind:CLOTH,col:(u,v,p)=>jean(u,v,p,1)},legR:{w:.085,ao:.6,kind:CLOTH,col:(u,v,p)=>jean(u,v,p,1)}},
  strands:{hair:{w:.10,sway:.22,rib:.0085}}}];
// 色の落ちたジーンズ
function jean(u,v,p,leg){const f=abs(((u-.25+1.5)%1)-.5),th=leg?Math.exp(-((f/.13)**2))*(Math.exp(-(((v-.25)/.2)**2))*.8+Math.exp(-(((v-.52)/.05)**2))*.35):.12;if(leg&&(abs(v-.955)<.006))return H('#d99a4a');if(leg&&(abs(u-.0)<.006||abs(u-.5)<.006))return tint(denim,.6);
  return tint(H('#6d95bd').map((q,i)=>mix(q,[205,222,236][i],clamp(th))),(.80+.09*sin((p[0]+p[1])*420)+.1*noise(p[0]*2,p[1]*2))*(leg&&v>.975?1.3:1))}
// 唇の形と色だけを、なめらかな顔の上に置く。[右, 上] は頭の中心から
const lips=(A,c)=>A.onHead([1,-1].map(s=>face((u,v)=>{const x=(u*2-1)*.0265,a=Math.abs(u*2-1),up=(.0095-.0028*Math.exp(-((x/.0045)**2)))*Math.pow(1-a**2.2,.8),lo=.0115*Math.pow(1-a**2,.75),y=-.058+(s>0?up*v:-lo*v)-.0012*a*a;return[x,y,A.skinZ(x,y)+.0022+.004*Math.sin(v*PI)*(1-a)]},(u,v)=>tint(c,s>0?.78+.12*v:1.0+.35*Math.exp(-(((v-.45)/.22)**2)-(((u-.5)/.22)**2))-.3*(v<.08?1:0)),{nu:18,nv:5,w:45,kind:SWAY,sway:0})));
const wine=H('#6b1230');
const add3=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
// 手に持つマイク。口をかくさないよう、あごの下で止める
function lowMic(A){const h=[0,1,2].map(i=>(A.J['wrist.R'][i]+A.J['finger3-1.R'][i])/2+(i===2?.03:0)),e=[.35,.90,.26],s=add3(h,e,-.09),m=add3(h,e,.10);return[...tube(t=>add3(s,e,.19*t),t=>.013+.006*t,H('#1c1d22'),{nv:14,w:3}),...ball(m,[.031,.031,.031],(u,v)=>sin(u*150)*sin(v*70)>.05?H('#f3f3f3'):H('#8b9098'),{nu:30,nv:20,w:5})].map(q=>({...q,kind:SWAY,sway:0}))}
// 先の細い黒い靴
function pump(j){return set(move([...ball([0,0,.085],[.044,.036,.125],(u,v,p)=>tint(H('#26262d'),1+.5*Math.max(0,sin(v*PI*2-1))),{e:.8,nu:26,nv:16,w:2.4}),...ball([0,.012,-.012],[.040,.052,.045],H('#26262d'),{nu:20,nv:12,w:2}),...rod([0,-.01,-.03],[0,-.075,-.035],.011,H('#1a1a20'),{w:2})],[j[0],j[1]-.032,j[2]],[.36,-.22,0]),{kind:SWAY,sway:0})}

// ---- About: マイクから広がる音の波紋。音が色で見える、という話から
function sound(){const L=[],deck=(u,v,p)=>tint(H('#6d5a4c'),.75+.3*(abs(sin(p[0]*26))>.12?1:0)+.08*sin(p[2]*60));
  L.push(...lathe([0,0,0],[[0,.1],[.62,.1],[.64,.09],[.64,0]],deck,{nu:48}));
  L.push(...lathe([0,.1,0],[[0,.03],[.13,.028],[.145,.012],[.145,0]],black),...rod([0,.12,0],[0,1.4,0],.011,chrome,{w:3}),...lathe([0,.86,0],[[.012,0],[.02,.01],[.02,.07],[.012,.08]],black,{w:2}));
  L.push(...move([...lathe([0,-.15,0],[[0,0],[.02,.002],[.03,.13],[.034,.15]],black,{w:2.5}),...lathe([0,0,0],[[.036,0],[.047,.02],[.05,.05],[.04,.085],[.02,.1],[0,.104]],(u,v)=>sin(u*150)*sin(v*50)>.05?H('#f3f3f3'):H('#8b9098'),{w:4,nv:16,nu:36})],[0,1.46,.03],[.6,0,0],1.35));
  L.push(...tube(t=>[.05+.5*t+.1*sin(t*9)*(1-t),.112,.16+.16*sin(t*6)*(1-t)],.007,H('#5a5c66'),{nv:40,nu:5,w:2}));
  // 録音機
  L.push(...move([...box([0,.07,0],[.3,.14,.2],H('#3b3e48')),...[-1,1].flatMap(s=>lathe([s*.07,.141,0],[[0,.008],[.018,.008],[.02,.004],[.056,.004],[.058,0]],(u,v)=>v<.35?white:abs(sin(u*PI*3))<.3?H('#2a2c33'):H('#a8653e'),{w:2.5})),...box([.09,.07,.102],[.08,.05,.004],glow('#ffcf7a')),...[-2,-1,0].map(i=>box([i*.05-.01,.06,.103],[.032,.03,.012],white)).flat()],[.42,.1,.18],[0,-.35,0]));
  // 波紋: 外へ行くほど低く、大きくゆれる
  const n=13;for(let i=0;i<n;i++){const r=.17+i*.088,y=1.4-.5*(i/n)**1.7;L.push(face((u,v)=>{const a=u*TAU;return[cos(a)*r,y+(v-.5)*(.028+.003*i),sin(a)*r]},[200,200,200,170],{kind:RING,sway:i/n,nu:96,nv:2,w:2.2-.05*i}))}
  const A0=avatar(0,LOOK[0]);L.push(...A0.list,...lips(A0,wine),dust(.02,H('#d6e2f0')));return L}

// ---- 2013: 郊外の道。街灯とシャンデリアはツアーの舞台にあったもの。白いいすの上に王冠
function street(){const L=[];
  const house=(x,w,h,c,s)=>{const M=[],z=-.95,bd=(u,v,p)=>tint(H(c),.62+.2*(sin(p[1]*150)>-.6?1:0)),d=.4;
    M.push(...box([x,h/2,z],[w,h,d],bd));const rf=(u,v,p)=>tint(H('#4a4550'),.75+.3*(sin(p[1]*90)>0?1:0));
    for(const k of[-1,1])M.push(face((u,v)=>[x+(u-.5)*(w+.1),h-.03+v*.27,z+k*(d/2+.06)*(1-v)],rf,{nu:4,nv:6,w:.9}));for(const k of[-1,1])M.push(face((u,v)=>[x+k*w/2,h+v*.24,z+(u-.5)*d*(1-v)],bd,{nu:3,nv:4}));
    const win=(X,Y,W,I,on)=>{M.push(...box([X,Y,z+d/2+.004],[W+.03,I+.03,.014],white,{w:1.6}),face((u,v)=>[X+(u-.5)*W,Y+(v-.5)*I,z+d/2+.014],(u,v)=>abs(u-.5)<.05||abs(v-.5)<.05?white:on?glow('#ffc873',.95-.25*v):H('#39455c'),{nu:4,nv:4,w:3}))};
    win(x-w*.27,h*.58,w*.24,h*.27,s!==1);win(x+w*.27,h*.58,w*.24,h*.27,s===1);
    M.push(...box([x,h*.32,z+d/2+.01],[w*.17,h*.62,.02],s?H('#7d3a3e'):H('#3f6a6e'),{w:1.4}),...box([x+w*.3,h+.24,z-.05],[.07,.2,.07],H('#7a4a3e')));return M};
  L.push(...house(-.83,.74,.7,'#a8b4b8',0),...house(.02,.7,.78,'#cbbf9f',1),...house(.86,.74,.68,'#8f9fb0',2));
  for(let i=0;i<31;i++){const x=-1.25+i*.0833;L.push(...box([x,.11,-.62],[.05,.2,.012],tint(white,.72)))}L.push(...box([0,.15,-.63],[2.55,.018,.01],tint(white,.6)));
  // 道と白線
  L.push(cloud(.045,(u,v,R)=>{const a=R()*TAU,r=1.25*sqrt(R());return[cos(a)*r,.002,sin(a)*r*.75+.15]},(u,q)=>tint(H('#5b5a66'),.5+.7*q),STILL,.8));
  for(const z of[.42,.72])for(const x of[-.78,0,.78])L.push(...box([x,.006,z===.42?.46:.46],[.34,.006,.035],white,{w:.7}));
  // 街灯
  const pole=H('#7b8088');for(const s of[-1,1]){L.push(...lathe([s*1.13,0,-.3],[[.05,0],[.045,.12],[.024,.16],[.016,1.75]],pole,{nu:12,w:1.8}),...tube(t=>[s*(1.13-.3*sin(t*PI/2)),1.75+.17*sin(t*PI*.6),-.3+.12*t],.014,pole,{w:2}),...ball([s*.82,1.905,-.18],[.085,.03,.045],pole,{w:1.6}),...ball([s*.82,1.885,-.18],[.07,.022,.036],glow('#ffd691'),{w:4}));
    L.push(cloud(.018,(u,v,R)=>{const q=R(),r=.05+.33*q,a=R()*TAU,b=sqrt(R());return[s*.82+cos(a)*b*r,1.86*(1-q)+.01,-.18+sin(a)*b*r]},glow('#ffc873',.4),STILL,.42))}
  for(const o of[0,.07])L.push(...tube(t=>[-1.13+2.26*t,1.72-o-.16*sin(t*PI),-.34-o*.3],.0045,H('#6a6d78'),{nv:40,nu:4,w:2}));
  // 白いプラスチックのいす
  const pl=(u,v,p)=>tint(H('#f1f0ec'),.92+.06*noise(p[0]*3,p[1]*3)),C=[];
  C.push(face((u,v)=>{const x=(u*2-1),z=(v*2-1);return[x*.225,.43-.018*cos(x*1.4)*cos(z*1.4),z*.21]},pl,{nu:12,nv:10,w:1.3}),face((u,v)=>[(u*2-1)*.225,.405,(v*2-1)*.21],tint(H('#d8d7d3'),.7),{nu:4,nv:4,w:.6}));
  for(let i=0;i<4;i++){const y=v=>v,X=u=>u;C.push(...tube(t=>[[-.235,.235][i%2]*(1+.0*t),i<2?.62*(1-t):.44*(1-t),(i<2?1:-1)*(.2+.05*t)],t=>.024-.004*t,pl,{w:1.5}))}
  for(const s of[-1,1])C.push(...tube(t=>[s*(.235+.035*sin(t*PI)),.62+.03*sin(t*PI)+.02*t,.2-.44*t],.022,pl,{w:1.5}),...tube(t=>[s*(.225-.0*t),.42+.46*t,-.2-.1*t],.022,pl,{w:1.5}));
  for(let i=0;i<6;i++){const x=(i-2.5)*.066;C.push(face((u,v)=>[x*(1+.05*v)+(u-.5)*.044,.44+v*(.46+.05*cos(x*6)),-.205-.1*v+.02*sin(v*PI)],pl,{nu:2,nv:12,w:1.8}))}
  C.push(...tube(t=>{const x=(t*2-1);return[x*.225,.885+.07*cos(x*PI/2),-.31]},.03,pl,{w:1.5}));
  // 王冠
  const cr=C.length;  const g=(u,v,p)=>tint(H('#f0bd4a'),.88+.16*sin(u*60));C.push(...move([face((u,v)=>{const a=u*TAU,q=abs(((u*8)%1)*2-1),r=.125+.022*v*(1-.3);return[cos(a)*r,v*(.075+.1*q**1.3),sin(a)*r]},g,{nu:96,nv:7,w:4}),...torus([0,0,0],.127,.012,g,{nu:32,w:3}).map(q=>({...q,f:(u,v)=>{const[x,y,z]=q.f(u,v);return[x,z+.01,y]}})),...Array.from({length:8},(_,i)=>{const a=i/8*TAU;return[...ball([cos(a)*.145,.186,sin(a)*.145],.0135,glow('#fff0cc',.95),{nu:8,nv:6,w:5}),...ball([cos(a+.39)*.131,.04,sin(a+.39)*.131],.013,i%2?H('#8d1f3c'):H('#2f8f7a'),{nu:8,nv:6,w:5})]}).flat(),face((u,v)=>{const a=u*TAU,q=v*PI/2;return[.115*cos(q)*cos(a),.03+.1*sin(q),.115*cos(q)*sin(a)]},H('#5d1530'),{nu:20,nv:8})],[0,0,0],[0,0,0],1));const crown=C.splice(cr);
  const A=avatar(1,LOOK[1]),hip=A.J['upperleg01.L'],hz=(hip[2]+A.J['upperleg01.R'][2])/2;L.push(...move(C,[(hip[0]+A.J['upperleg01.R'][0])/2,0,hz+.05],[0,0,0],(hip[1]-.075)/.43),...A.list,...A.onHead(move(crown,[0,.108,-.02],[-.12,0,.03],.82)),...lips(A,H('#8a1a3c')),...lowMic(A),...['L','R'].flatMap(q=>pump(A.J['foot.'+q])));
  // シャンデリア
  const D=[];D.push(...lathe([0,0,0],[[0,-.2],[.03,-.18],[.012,-.14],[.05,-.08],[.075,-.03],[.03,.03],[.018,.1],[.045,.15],[.015,.2],[.008,.36]],brass,{w:2.4,nu:18}));
  for(let i=0;i<8;i++){const a=i/8*TAU+.2,c=cos(a),s=sin(a),P=t=>{const r=.04+.38*t;return[c*r,-.03-.1*sin(t*PI)+.06*t*t,s*r]};D.push(...tube(P,.009,brass,{w:2.4,nv:20}));const e=P(1);D.push(...lathe([e[0],e[1],e[2]],[[0,0],[.04,.012],[.042,.018],[.013,.02],[.013,.09],[0,.09]],(u,v)=>v>.55?white:brass,{nu:10,w:2.4}),...lathe([e[0],e[1]+.095,e[2]],[[0,0],[.012,.014],[.008,.035],[0,.055]],glow('#ffe2a0'),{nu:8,w:9}));
    for(let j=1;j<9;j++){const t=j/9,b=a+TAU/8,r=.42;D.push(...ball([mix(c,cos(b),t)*r,e[1]-.075*sin(t*PI),mix(s,sin(b),t)*r],.0085,glow('#dfeaf6',.8),{nu:6,nv:4,w:4}),...ball([mix(c*.42,c*.03,t),mix(e[1]+.02,.17,t)-.05*sin(t*PI),mix(s*.42,s*.03,t)],.0075,glow('#dfeaf6',.75),{nu:6,nv:4,w:4}))}
    D.push(...ball([e[0],e[1]-.045,e[2]],[.011,.028,.011],glow('#ffffff',.85),{nu:6,nv:6,w:5}))}
  L.push(...move(D,[0,2.0,.1],[0,0,0],1.05));
  L.push(cloud(.02,(u,v,R)=>{const r=.6*R(),a=R()*TAU,b=R()*PI;return[r*sin(b)*cos(a),2.05+r*.6*cos(b),.1+r*sin(b)*sin(a)]},glow('#ffd691',.5),STILL,.4),dust(.012,H('#ffe2ae')));return L}

// ---- 2017: 夜。人が入る透明な箱(ツアーの舞台)と、信号の緑
function party(){const L=[],B=[],w=1.86,h=2.12,d=1.0,y0=.17,P=(a,b,c)=>[a*w/2,y0+h/2+b*h/2,c*d/2];
  const nv={nv:10,nu:6,w:3.2};for(const a of[-1,1])for(const b of[-1,1]){B.push(...rod(P(-1,a,b),P(1,a,b),.013,glow('#ffffff'),nv),...rod(P(a,-1,b),P(a,1,b),.013,glow('#ffffff'),nv),...rod(P(a,b,-1),P(a,b,1),.013,glow('#ffffff'),nv))}
  B.push(face((u,v)=>P(u*2-1,-.985,v*2-1),(u,v,p)=>tint(H('#8d879c'),.35+.4*((Math.floor(u*12)+Math.floor(v*6))%2)),{nu:12,nv:6,w:.75}));
  B.push(cloud(.03,(u,v,R)=>{const q=R(),a=R()*2-1,b=R()*2-1;return q<.6?P(a,b,-1):q<.8?P(-1,a,b):P(1,a,b)},(u,q)=>glow('#cfd8ff',.15+.4*q),DYE,.45));
  // ミラーボール
  B.push(...rod([.62,y0+h,-.2],[.62,2.12,-.2],.005,chrome,{w:3}),face((u,v)=>{const t=u*TAU,a=(v-.5)*PI;return[.62+.17*cos(a)*cos(t),1.98+.17*sin(a),-.2+.17*cos(a)*sin(t)]},(u,v)=>{const i=Math.floor(u*28),j=Math.floor(v*16);if((u*28)%1<.1||(v*16)%1<.12)return H('#33343c');const q=abs(sin(i*12.9+j*78.2)*43758)%1;return q>.7?glow('#ffffff'):tint(H('#c6ccda'),.45+.6*q)},{nu:56,nv:32,w:3.4}));
  B.push(cloud(.028,(u,v,R)=>{const k=Math.floor(R()*14),a=k*2.4,b=.9-k%5*.45,r=.2+R()*.75;return[clamp(.62+cos(a)*cos(b)*r*.95,-.9,.9),1.8+sin(b)*r*.5-.3*r,sin(a)*cos(b)*r*.5]},glow('#ffffff',.5),DYE,.4));
  // 立てた蛍光灯
  for(const[x,z,k]of[[-.72,-.3,1.25],[-.45,-.38,.95],[.5,-.38,1.1],[.75,-.25,1.4]])B.push(...rod([x,y0+.02,z],[x+.03,y0+k,z],.017,glow('#ffffff'),{w:4,nv:8,nu:8}));
  // 白いスニーカー。足に合わせる
  const Z=[-.13,-.115,-.06,0,.05,.1,.135,.15],HT=[.075,.125,.128,.118,.09,.066,.056,.03],WD=[.018,.04,.044,.046,.052,.054,.042,.012],at=(A,v)=>{const x=v*7,i=Math.min(6,x|0);return mix(A[i],A[i+1],x-i)};
  const shoe=(x,z,r)=>move([face((u,v)=>{const a=u*PI,h=at(HT,v),q=at(WD,v);return[cos(a)*q*(1-.25*sin(a)*(v<.5?1:0)),.024+(h-.024)*Math.pow(sin(a),.6),at(Z,v)]},(u,v,p)=>{const s=(p[2]+.0)*.8+p[1];return v>.16&&v<.42&&p[1]>.095&&abs(p[0])<.024?H('#2b2b33'):abs(p[0])>.018&&p[1]<.1&&p[1]>.03&&p[2]>-.045&&p[2]<.05&&((s*34)%1+1)%1<.42?H('#26262e'):v<.1?H('#26262e'):white},{nu:26,nv:36,w:3}),
    face((u,v)=>{const a=u*TAU,s=cos(a),q=at(WD,(s+1)/2)+.006;return[Math.sign(sin(a))*Math.pow(abs(sin(a)),.5)*q,.028*v,mix(-.136,.156,(s+1)/2)]},tint(white,.86),{nu:40,nv:2,w:3}),...[0,1,2,3].flatMap(i=>rod([-.022,.118-.0095*i,.004+i*.016],[.022,.118-.0095*i,.008+i*.016],.0035,H('#d8d9e0'),{w:3,nu:5}))],[x,y0+.028,z],[0,r,0],.98);
  const A=avatar(2,LOOK[2]);{const l=A.J['foot.L'],q=A.J['foot.R'];L.push(...set([...shoe(l[0]+.045*sin(.55),l[2]+.045,.55),...shoe(q[0]-.045*sin(.1),q[2]+.045,-.1)],{kind:SWAY,sway:0}))}
  // カップ、ウォークマンとヘッドホン
  const R=rnd(5);for(let i=0;i<9;i++){const x=-.8+1.6*R(),z=.05+.32*R(),c=i%3?H('#e6e2ee'):H('#e8508f');if(abs(x)<.34)continue;B.push(...move(lathe([0,-.05,0],[[0,0],[.026,.002],[.037,.095],[.034,.092]],c,{nu:14,w:1.6}),[x,y0+(i%2?.05:.055),z],i%2?[0,0,0]:[1.5,R()*6,0],1.15))}
  B.push(...move([...box([0,.018,0],[.1,.036,.14],H('#c9ccd6'),{w:2}),...box([0,.037,.02],[.07,.004,.06],black,{w:2}),...tube(t=>[.05+.2*t,.01+.0*t,.04*sin(t*14)],.003,white,{nv:36,nu:4,w:3}),...tube(t=>[.34+.09*cos(t*PI),.01+.0*t,.1*sin(t*PI)-.02],.008,chrome,{nv:18,w:3}),...ball([.43,.02,-.02],[.03,.02,.03],H('#e8508f'),{w:2}),...ball([.25,.02,-.02],[.03,.02,.03],H('#e8508f'),{w:2})],[.32,y0+.02,.3],[0,.3,0],1.1));
  L.push(...move(B,[0,.03,0],[0,0,-.05]),...A.list);
  // 公衆電話。受話器ははずれている
  const ph=[...box([0,1.18,0],[.24,.42,.13],H('#aeb4c6')),...box([.03,1.28,.068],[.13,.06,.008],black),...[0,1,2,3].flatMap(j=>[0,1,2].flatMap(i=>box([.0+i*.034,1.2-j*.032,.07],[.024,.022,.012],white,{w:3}))),...box([.03,1.04,.068],[.1,.03,.01],black),...rod([0,0,-.02],[0,.98,-.02],.028,chrome,{w:1.4}),...lathe([0,0,-.02],[[0,.02],[.13,.018],[.13,0]],chrome),...tube(t=>[-.11-.05*sin(t*PI)+.012*cos(t*70),1.1-.62*t,.08+.012*sin(t*70)],.006,chrome,{nv:110,nu:4,w:2}),...tube(t=>[-.11+.035*sin(t*PI),.48-.2*t,.08],t=>.016+.018*Math.pow(abs(t*2-1),5),black,{nv:18,w:2.4})];
  L.push(...move(ph,[-1.08,0,-.5],[0,.3,0]));
  // 信号
  L.push(...move([...rod([0,0,-.06],[0,1.95,-.06],.026,H('#8b8f9b'),{nv:12,w:1.4}),...lathe([0,0,-.06],[[0,.03],[.1,.028],[.1,0]],chrome),...box([0,1.62,0],[.22,.62,.12],H('#3a3d49')),...[['#5a2430',0],['#5a4a24',0],['#4dff9e',1]].flatMap(([c,on],i)=>[...move(lathe([0,0,0],[[0,.02],[.05,.016],[.077,0]],on?glow(c):H(c),{nu:24,w:on?5:2}),[0,1.81-i*.19,.062],[PI/2,0,0]),face((u,v)=>{const a=PI*(u*1.2-.1);return[cos(a)*.085,1.81-i*.19+sin(a)*.085,.06+v*.09]},H('#4a4d59'),{nu:14,nv:3,w:1.6})])],[1.24,0,.05],[0,-.38,0]));
  L.push(cloud(.02,(u,v,R)=>{const q=R(),a=R()*TAU,r=sqrt(R())*(.07+.3*q);return[1.2-1.7*q,1.43+cos(a)*r-.15*q,.12+.25*q+sin(a)*r]},glow('#4dff9e',.55),STILL,.4));
  // 星の紙ふぶき
  for(let i=0;i<46;i++){const a=R()*TAU,r=.7+.75*R(),x=cos(a)*r,y=.25+2*R(),z=.35+.35*R()-(abs(x)>1?.5*R():0),s=.02+.018*R(),k=[R()*3,R()*3,R()*3];L.push(...set(move([face((u,v)=>{const t=u*TAU,q=s*(1-.55*abs(((u*5)%1)*2-1))*v;return[cos(t)*q,sin(t)*q,0]},i%3?H('#ffffff'):H('#ffd6ea'),{nu:20,nv:1,w:3})],[x,y,z],k),{kind:FLOAT,sway:R()}))}
  return L.map(q=>q.kind===STILL?{...q,kind:DYE}:q)}

// ---- 2025: 読み取りの光が通ると、布が透けて金具だけが写る
function xray(){const L=[],C=o=>({kind:CLOTH,...o}),M=o=>({kind:METAL,w:3.2,...o});
  // 光る板と、服をかけるラック
  L.push(face((u,v)=>[(u-.5)*1.84,.16+v*1.98,-.42],(u,v)=>{const q=Math.hypot((u-.5)*1.5,(v-.52)*1.15),g=(u*11.5)%1<.02||(v*12.4)%1<.02?1.35:1;return[...tint([22,92,142],(1.2-.85*q)*g+.05),205]},{nu:20,nv:20,w:.62}));
  for(const s of[-1,1])L.push(...rod([s*.93,.13,-.42],[s*.93,2.17,-.42],.02,chrome,{nv:8,w:1.4}),...rod([s*.93,0,-.42],[s*.93,.14,-.42],.02,chrome),...box([s*.93,.015,-.3],[.05,.03,.62],chrome));for(const y of[.14,2.16])L.push(...rod([-.93,y,-.42],[.93,y,-.42],.02,chrome,{nv:8,w:1.4}));
  L.push(...rod([-.93,2.16,-.42],[-.93,2.16,.02],.014,chrome),...rod([.93,2.16,-.42],[.93,2.16,.02],.014,chrome),...rod([-.95,2.16,.02],[.95,2.16,.02],.016,chrome,{nv:8,w:1.6}));
  const A=avatar(3,LOOK[3]),J=[];L.push(...A.list);
  // ベルトと通し穴
  J.push(face((u,v)=>A.on('hip',-u,.42-v*.115,.009),(u,v)=>v<.1||v>.9?H('#17161a'):tint(H('#3a2c28'),.9+.15*sin(u*90)),C({nu:72,nv:3,w:2.4})));
  for(const a of[.09,.17,.33,.41,.6,.75,.9])J.push(face((u,v)=>A.on('hip',a+(u-.5)*.018,.29+v*.15,.014),H('#6d95bd'),C({nu:2,nv:6,w:2.4})));
  L.push(...J.splice(0));
  // 金具: バックル、ボタン、ファスナー、びょう。ファスナーは布の内側にある
  const fz=.094,sv=H('#d3d8de'),fr=(cx,cy,z,w,h,r)=>[...rod([cx-w,cy-h,z],[cx+w,cy-h,z],r,sv,M()),...rod([cx-w,cy+h,z],[cx+w,cy+h,z],r,sv,M()),...rod([cx-w,cy-h,z],[cx-w,cy+h,z],r,sv,M()),...rod([cx+w,cy-h,z],[cx+w,cy+h,z],r,sv,M())];
  J.push(...fr(0,1.81,fz+.008,.045,.036,.0085),...rod([-.04,1.81,fz+.013],[.05,1.81,fz+.016],.005,sv,M()),...box([.075,1.81,fz+.002],[.018,.058,.012],sv,M()));
  J.push(...move(lathe([0,0,0],[[0,.01],[.011,.009],[.016,.005],[.016,-.006],[0,-.006]],H('#b78650'),M({nu:16,w:5})),[0,1.753,.083],[PI/2,0,0]));
  for(let i=0;i<20;i++)for(const s of[-1,1])L.push(...box(add3(A.on('hip',.25,.57+i*.0095+(s>0?.0047:0),-.006),[s*.0036,0,0]),[.0062,.0032,.004],sv,M({w:5})));{const z=A.on('hip',.25,.56,-.003);L.push(...box(z,[.012,.018,.006],sv,M()),...rod(z,add3(z,[.003,-.03,.001]),.0032,sv,M()))}
  for(const s of[-1,1])for(const[x,y]of[[.142,1.772],[.245,1.655]])J.push(...ball([s*x,y,.093*sqrt(Math.max(.1,1-(x/.262)**2))+.004],[.0085,.0085,.005],H('#b78650'),M({nu:10,nv:6,w:6})));
  // ポケットの中: 透けたときだけ見える
  const coin=(x,y,r,k)=>move(lathe([0,0,0],[[0,.0025],[r*.75,.0025],[r*.8,.004],[r,.004],[r,-.003],[0,-.003]],sv,M({nu:20,w:4})),[x,y,.03],[PI/2,k,0]);
  const key=(x,y,r)=>move([...torus([0,.03,0],.02,.0055,sv,M()),...box([0,-.022,0],[.008,.07,.005],sv,M()),...box([.009,-.045,0],[.012,.007,.005],sv,M()),...box([.008,-.03,0],[.01,.007,.005],sv,M())],[x,y,.02],[0,0,r],1.05);
  J.push(...coin(-.175,1.60,.021,.2),...coin(-.145,1.575,.017,-.3),...coin(-.2,1.565,.015,.1),...key(.165,1.6,.5));
  // チェーンと、からんだイヤホン
  const ch=t=>[-.215-.075*sin(t*PI),1.785-.5*sin(t*PI)*.62-.17*t,.055+.045*sin(t*PI)];for(let i=0;i<=30;i++){const t=i/30,p=ch(t),q=ch(Math.min(1,t+.03)),a=Math.atan2(q[1]-p[1],q[0]-p[0]);J.push(...move(torus([0,0,0],.0115,.0032,sv,M({nu:12,nv:5,w:5})).map(f=>({...f,f:(u,v)=>{const[x,y,z]=f.f(u,v);return i%2?[x*1.35,y*.8,z]:[x*1.35,z,y*.8]}})),p,[0,0,a]))}
  const low=ch(.52);J.push(...move(key(0,0,0),[low[0]-.01,low[1]-.075,.08],[0,.4,.15],1.05),...move([face((u,v)=>{const t=u*TAU+PI/2,q=.032*(1-.55*abs(((u*5)%1)*2-1))*v;return[cos(t)*q,sin(t)*q,.004]},sv,M({nu:20,nv:1,w:5}))],[low[0]+.05,low[1]-.05,.09],[0,.2,0]));
  J.push(...tube(t=>[low[0]-.02+.055*sin(t*17)*(1-.4*t),low[1]+.04-.2*t+.035*cos(t*13),.095+.015*sin(t*23)],.0035,white,C({nv:90,nu:4,w:3})));
  {const q=A.on('hip',.25,.36,.008);L.push(...move(J,[q[0],q[1]-1.81*.72,q[2]-.1*.72],[0,-.05,0],.72))}
  // ブーツ。片方のつま先にテープ
  const boot=(x,z,r,tape)=>{const b=(u,v,p)=>tint(H('#4a4343'),.85+.12*noise(p[0]*4,p[1]*4,p[2]*4)),N=[];
    N.push(face((u,v)=>{const a=-u*TAU,y=.09+v*.2,k=.060-.012*sin(v*PI*.9)+.006*v;return[cos(a)*k,y,-.055+sin(a)*k*1.12]},b,C({nu:24,nv:12,w:1.9})),...ball([0,.075,.045],[.064,.062,.155],(u,v,p)=>tape&&p[2]>.105&&p[2]<.175?tint(H('#c3c7cc'),.85+.2*abs(sin(p[1]*70+p[2]*30))):b(u,v,p),C({e:.72,nu:30,nv:18,w:2.1})),...box([0,.022,.045],[.125,.028,.3],H('#1f1d20'),C({w:1.4})),...box([0,.02,-.075],[.118,.04,.1],H('#1f1d20'),C({w:1.4})));
    for(let i=0;i<4;i++){const y=.14+i*.036,zz=.004+.012*sin(i)-.004*i;for(const s of[-1,1])N.push(...ball([s*.026,y,zz],[.006,.006,.004],sv,M({nu:8,nv:5,w:7})));N.push(...rod([-.026,y,zz+.004],[.026,y+.03,zz+.002],.0035,H('#d8d4cc'),C({nu:5,w:3})))}
    N.push(...box([0,.036,.02],[.02,.004,.13],sv,M()));for(let i=0;i<9;i++){const a=i/9*TAU;N.push(...rod([cos(a)*.04,.012,-.075+sin(a)*.035],[cos(a)*.04,.05,-.075+sin(a)*.035],.0028,sv,M({nu:5,w:6})))}
    return move(N,[x+.058*sin(r),0,z+.058*cos(r)],[0,r,0],1.06)};
  const fl=A.J['foot.L'],fr2=A.J['foot.R'];L.push(...boot(fr2[0],fr2[2],-.42,true),...boot(fl[0],fl[2],.25,false));
  // 読み取りの光: 高さは画面側で決める
  const fb=[[-.6,.36],[.6,.36],[.6,-.3],[-.6,-.3]];fb.forEach(([x,z],i)=>{const[a,b]=fb[(i+1)%4];L.push(...rod([x,0,z],[a,0,b],.0075,glow('#dff4ff'),{kind:BAR,w:4,nv:10,nu:6}))});
  L.push(cloud(.02,(u,v,R)=>[(R()-.5)*1.2,(R()-.5)*.035*R(),mix(-.3,.36,R())],glow('#8fd4ff',.6),BAR,.4),dust(.012,H('#bfe6ff')));return L}

const DISC={n:'Record',phone:1.42,c:'#1f6fa6',cam:[[1,3.95,1.45,0]],key:1,amb:.24,sp:1.1,rim:'#d6f0ff',fl:0};
export const singer={
  name:'Lorde',label:'#e9f1f5',vinyl:'#5fb0e0',words:[],looks:[sound,street,party,xray],from:[0,1.98,.1],
  // fx = 次の場面への移り方。0 盤が音の波紋になる, 1 シャンデリアに集まって降る, 2 緑の光が横に通る, 3 読み取りの光が下りる, 4 金具を残して盤へ
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.62,c:'#4a4a86',cam:[[1,4.35,2.05,0]],key:.95,amb:.3,sp:.35,rim:'#c9d0ff'},
   {n:'2013',fx:2,phone:1.4,c:'#5a4326',cam:[[1.2,4.95,1.4,.12]],key:.72,amb:.26,sp:.35,rim:'#ffcf86'},
   {n:'2017',fx:3,phone:1.44,c:'#7a2468',cam:[[1.2,5.45,1.35,-.16]],key:.75,amb:.42,sp:.5,rim:'#ff9ed6'},
   {n:'2025',fx:4,phone:1.36,c:'#1f6fa6',cam:[[1.16,4.75,1.35,.1]],key:.95,amb:.3,sp:.5,rim:'#bfe8ff'},
   {...DISC}]};
