// Madonnaだけの部分: 小物、色、場面、布の形
import {hex,tint,mix,sm,rnd,TAU} from '../parts.js';
import {avatar} from './avatar.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,FLOAT,DUST} from './stage.js';
const {sin,cos,abs,sqrt,PI}=Math,H=hex;
const SPIN=13,TILE=14,TURN=15,BEAT=16; // engine.js の pose に足した動き
const gold=H('#c79a4b'),peach=H('#e3a78f'),black=H('#1b181d'),steel=H('#b9b6c2');
const dust=c=>cloud(.012,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.3;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.5);

// ---- 姿。体に直接ぬる服は、まっすぐ立った姿勢の座標 r=[左右, 高さ, 前後](m) で書く
const satin=H('#ee8f9b'),skin=H('#e0ae94'),to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),stripe=(a,c)=>abs(a-Math.round(a))<.07?H('#8d8896'):c;
// 唇の形と色だけを、なめらかな顔の上に置く。[右, 上] は頭の中心から
const lips=(A,c)=>A.onHead([1,-1].map(s=>face((u,v)=>{const x=(u*2-1)*.0265,a=Math.abs(u*2-1),up=(.0095-.0028*Math.exp(-((x/.0045)**2)))*Math.pow(1-a**2.2,.8),lo=.0115*Math.pow(1-a**2,.75),y=-.058+(s>0?up*v:-lo*v)-.0012*a*a;return[x,y,A.skinZ(x,y)+.0022+.004*Math.sin(v*PI)*(1-a)]},(u,v)=>tint(c,s>0?.78+.12*v:1.0+.35*Math.exp(-(((v-.45)/.22)**2)-(((u-.5)/.22)**2))-.3*(v<.08?1:0)),{nu:18,nv:5,w:9})));
// 口もとのほくろ
const mole=A=>A.onHead(ball([-.0185,-.037,A.skinZ(-.0185,-.037)+.002],[.0032,.0032,.0022],H('#3a211b'),{nu:10,nv:7,w:14}));
const LOOK=[
 {at:[0,.18,.16],w:.24,hair:H('#f6dfa0'), // 1990: 桃色のコルセット、細い縞の太いズボン
  body:(r,f)=>{const[x,y,z]=r;if(f.head>.4||f.hand>.4||f.arm>.5&&!(0))return{c:skin};if(f.foot>.5||y<.06)return{c:black,cloth:1,lift:.004};if(y<1.0)return{c:stripe(x*46,H('#2a2630')),cloth:1,lift:.004};if(y<1.24)return{c:satin,cloth:1};if(abs(abs(x)-.088)<.009&&y>1.2)return{c:tint(satin,.92),cloth:1,lift:.004};return{c:skin}},
  cloth:{corset:{w:.075,col:(u,v)=>{const a=u*16;return v>.965||v<.02?tint(satin,1.12):abs(a-Math.round(a))<.05?H('#a8485e'):abs(u-.25)<.006?gold:tint(satin,.97)}},...Object.fromEntries([0,1].map(i=>['cone'+i,{w:.028,size:.6,col:(u,v)=>{const a=v*13;return abs(a-Math.round(a))<.16?H('#a8485e'):tint(satin,1.08)}}])),
   ...Object.fromEntries(['L','R'].map(q=>['leg'+q,{w:.085,col:u=>stripe(u*26,H('#2a2630'))}]))},
  strands:{slick:{w:.03,sp:.002,rib:.0065},tail:{w:.09,sway:.35,rib:.006,sp:.006}}},
 {at:[.02,.055,.22],w:.30,hair:H('#dda062'), // 2005: ピンクのレオタード、濃いピンクの上着、紫に光るベルト
  body:(r,f)=>{const[x,y,z]=r,ax=abs(x),fu=H('#c22a78'),pk=H('#f08dbb');if(f.head>.4)return{c:skin};if(f.hand>.5)return{c:skin};if(f.arm>.4)return{c:tint(fu,.93+.09*sin(r[0]*120)),cloth:1,lift:.005};
   if(y>1.18){const neck=1.40-.0-(z>0?.12*(1-Math.min(1,ax/.085)):0);if(y>neck&&ax<.12)return{c:skin};return{c:abs(y-neck)<.012&&ax<.1?tint(fu,1.3):tint(fu,.93+.08*sin(y*90+ax*60)),cloth:1,lift:.006}}
   if(abs(y-1.0-.02*sin(x*9))<.026){const q=sin(x*330)*sin(y*330)+sin(z*330);return{c:q>.35?H('#e9c9ff'):q>-.3?H('#9b5bd0'):H('#5b2d8f'),cloth:1,lift:.012}}
   if(y>.80+1.05*Math.max(0,ax-.035))return{c:pk,cloth:1,lift:.003};
   if(f.foot>.45||y<.07)return{c:z>.075||y>.045&&y<.075?tint(H('#8a2440'),1):H('#8a2440'),cloth:1,lift:.005};return{c:y>.47?tint(skin,1.03):skin}},cloth:{},
  strands:{hair:{w:.12,sway:.3,rib:.0085}}},
 {at:[0,.752,-.10],w:.22,hair:H('#dcbd8c'), // 2026: 花のレース、網タイツ、薄紫の靴下
  body:(r,f)=>{const[x,y,z]=r,ax=abs(x),lv=H('#b7a2e0');if(f.head>.4||f.hand>.4||f.arm>.45)return{c:skin};
   if(y>.80+1.0*Math.max(0,ax-.035)&&y<1.27+.02*cos(ax*40)){const a=Math.atan2(x,z)*7,b=y*46,i=Math.floor(a),j=Math.floor(b+(i&1)*.5),u=a-i-.5,v=b+(i&1)*.5-j-.5,d=Math.hypot(u,v)*(1+.28*cos(5*Math.atan2(v,u)+i+j));return{c:d<.12?H('#7a5fb8'):d<.34?H('#eee4ff'):d<.4?H('#7a5fb8'):tint(lv,.86),cloth:1,lift:.004}}
   if(f.foot>.45)return{c:H('#6a34a0'),cloth:1,lift:.006};if(y<.62&&y>0&&f.arm<.2)return{c:y>.57?H('#6b45b0'):H('#a994e2'),cloth:1,lift:.004};
   if(y<.9){const a=(x*60+y*60),b=(z*60-y*60);return{c:abs(a-Math.round(a))<.13||abs(b-Math.round(b))<.13?H('#8a5f86'):skin}}return{c:skin}},cloth:{},
  strands:{hair:{w:.13,sway:.2,rib:.0085}}}];
// 髪どめ、マイク、首飾り。大きさは頭に合わせる([右, 上, 前] m)
const headset=[...tube(t=>{const a=PI*(t*1.1-.05);return[cos(a)*.088,sin(a)*.112-.008,-.012]},.0042,black,{nv:36,w:5}),...[-1,1].flatMap(s=>move(lathe([0,0,0],[[0,.012],[.014,.012],[.024,.006],[.024,-.008],[0,-.010]],(u,v)=>v<.4?gold:H('#3a3440'),{nu:20,w:6}),[s*.090,-.018,-.004],[0,0,-s*PI/2])),...tube(t=>[-.092+.058*t*t,-.022-.062*Math.sin(t*PI*.5),.0+.118*sin(t*PI*.5)],.0024,steel,{nv:24,w:7}),...ball([-.030,-.083,.122],[.012,.009,.009],H('#3a3440'),{w:8})];

// ---- 1978: かばんの中のニューヨークと、35ドル(20、10、5の3枚)
function city(){const L=[],lea=H('#8d4a5c'),R=rnd(7);
  const skin=(u,v,p)=>tint(lea,.88+.1*sin(p[0]*70)*sin(p[1]*80+p[2]*60));
  L.push(...box([0,.07,.05],[1.3,.03,.86],skin));for(const s of[-1,1])L.push(...box([s*.64,.19,.05],[.03,.26,.86],skin),...box([0,.19,.05+s*.42],[1.3,.26,.03],skin));
  L.push(...box([0,.25,.05],[1.24,.02,.8],H('#3a2540')));
  L.push(...move([...box([0,.42,0],[1.3,.84,.03],skin),...box([0,.42,.05],[1.22,.76,.02],H('#5a3d66')),...[-1,1].flatMap(s=>[...box([s*.64,.42,.05],[.03,.84,.12],skin),...box([0,.42+s*.405,.05],[1.3,.03,.12],skin)])],[0,.32,-.42],[-.3,0,0]));
  for(const s of[-1,1])L.push(...box([s*.4,.28,.49],[.09,.08,.02],gold),...box([s*.64,.07,.47],[.07,.07,.07],gold));
  L.push(...tube(t=>[(t-.5)*.34,.16+.0*t,.49+.075*sin(t*PI)],.016,gold));
  const win=(c,lit)=>(u,v,p)=>{const a=(p[0]+p[2])*42,b=p[1]*36,x=a-Math.floor(a),y=b-Math.floor(b);if(x>.25&&x<.8&&y>.25&&y<.75){const h=abs(sin(Math.floor(a)*12.9+Math.floor(b)*78.2)*43758)%1;return h<lit?H(h<.12?'#ff9ed2':'#ffe0a0'):tint(c,.45)}return c};
  const cs=['#8a7aa6','#6d5f8c','#a58ab0','#77668f','#94809a'].map(H);
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){const x=(i-3)*.165+.02*sin(i*7+j*3),z=-.26+j*.17,k=1-abs(i-3.2)/5.5,h=(.2+.62*k*R()+.14*(3-j)*k),w=.105+.025*R(),c=cs[(i*3+j)%5];
    if(i===3&&j===1||i===4&&j===0)continue;L.push(...box([x,.26+h/2,z],[w,h,w],win(c,.45)));
    if(h>.42&&R()<.6)L.push(...box([x,.26+h+.045,z],[w*.6,.09,w*.6],win(c,.5)));
    else if(R()<.6){for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])L.push(...rod([x+a*.016,.26+h,z+b*.016],[x+a*.016,.29+h,z+b*.016],.003,H('#6b4a3a'),{w:3}));L.push(...lathe([x,.29+h,z],[[.026,0],[.026,.045],[0,.07]],H('#8a5a44'),{nu:12,w:2}))}}
  // まん中の高い塔。段々に細くなって、先がとがる
  const ta=H('#b8a3c4');[[.17,.0,.62],[.135,.62,.28],[.1,.9,.2],[.06,1.1,.12]].forEach(([w,y,h])=>L.push(...box([0,.26+y+h/2,-.09],[w,h,w],win(ta,.6))));L.push(...lathe([0,1.48,-.09],[[.03,0],[.018,.08],[.004,.12],[.002,.34]],gold,{nu:10,w:3}));
  [[.15,.0,.7],[.12,.7,.2]].forEach(([w,y,h])=>L.push(...box([.165,.26+y+h/2,-.26],[w,h,w],win(H('#9b86ae'),.5))));L.push(...lathe([.165,1.16,-.26],[[.055,0],[.045,.06],[.022,.13],[.003,.2],[.002,.3]],steel,{nu:14,w:3}));
  // お札。数字や肖像は描かない
  [[-.62,1.18,.3,.2],[.66,1.42,.22,.55],[-.36,1.7,.12,.85]].forEach(([x,y,z,id],i)=>L.push(face((u,v)=>[x+(u-.5)*.3*cos(.4+i)+.0,y+(v-.5)*.12+.03*sin(u*5+i),z+(u-.5)*.3*sin(.4+i)*.6+.03*(v-.5)],(u,v)=>{const e=Math.min(u,1-u,(v)*.45,(1-v)*.45),o=Math.hypot((u-.5)*2.3,v-.5);return e<.022?H('#e6efd8'):e<.045?H('#6f9a78'):o<.33?H('#dfe9d2'):o<.37?H('#5f8a68'):H('#a9c7a4')},{kind:FLOAT,sway:id,nu:12,nv:5,w:3})));
  L.push(dust(H('#ffc9e4')));return L}

// ---- 1990: 丸い舞台、左右の階段、柱、頭につけるマイク
function tour(){const L=[],m=H('#cf9c88'),st=(u,v,p)=>tint(peach,.8+.16*sin(p[0]*26+4*sin(p[1]*9)+p[2]*18));
  L.push(...lathe([0,0,0],[[1.12,0],[1.12,.07],[1.06,.075],[1.06,.17],[1.0,.18],[0,.18]],(u,v)=>v<.38?H('#3b2a34'):v<.62?gold:((u*24)%1<.04)?gold:H('#4a3340'),{nu:60}));
  for(let i=0;i<40;i++){const a=i/40*TAU;L.push(...ball([cos(a)*1.075,.125,sin(a)*1.075],.018,H('#ffe6b0'),{nu:8,nv:6,w:3}))}
  // 階段: うしろから左右に下りてくる
  for(const s of[-1,1])for(let i=0;i<12;i++){const a=PI*1.5+s*(.16+i*.105),h=.92-i*.072,r0=.56,r1=.9;L.push(face((u,v)=>{const t=a+(u-.5)*.112,r=mix(r0,r1,v);return[cos(t)*r,.18+h,sin(t)*r]},st,{nu:2,nv:4}),...[r0,r1].map(r=>face((u,v)=>{const t=a+(u-.5)*.112;return[cos(t)*r,.18+h*v,sin(t)*r]},(u,v)=>v>.95?gold:tint(m,.62),{nu:2,nv:3})),face((u,v)=>{const t=a+s*.056,r=mix(r0,r1,u);return[cos(t)*r,.18+h-.072*v,sin(t)*r]},(u,v)=>v<.25?gold:tint(m,.8),{nu:3,nv:1}));
    if(i%2===0){const c=[cos(a)*r0,.18+h,sin(a)*r0];L.push(...rod(c,[c[0],c[1]+.2,c[2]],.007,gold,{nu:6,w:2}))}}
  for(const s of[-1,1])L.push(...tube(t=>{const i=t*11,a=PI*1.5+s*(.16+i*.105);return[cos(a)*.56,1.3-i*.072,sin(a)*.56]},.014,gold,{nv:26,w:1.6}));
  // 柱。頭に葉の飾り
  for(const[x,z,h]of[[-.93,-.12,1.45],[.93,-.12,1.45],[-.52,-.86,1.75],[.52,-.86,1.75]]){L.push(face((u,v)=>{const a=u*TAU,r=(.078-.012*v)*(1+.06*cos(a*14));return[x+cos(a)*r,.24+v*(h-.24),z+sin(a)*r]},(u,v)=>tint(H('#f0cdb9'),.72+.28*cos(u*TAU*14)),{nu:56,nv:8}),...lathe([x,.18,z],[[.12,0],[.12,.03],[.09,.05],[.082,.07]],gold),...lathe([x,h,z],[[.066,0],[.08,.05],[.1,.12],[.125,.16]],(u,v)=>sin(u*TAU*8)*.5+.5>v?gold:tint(gold,.55),{nu:40,w:2}),...box([x,h+.175,z],[.25,.03,.25],H('#f0cdb9')));
    L.push(...ball([x,h+.25,z],.055,H('#ffe9bd'),{w:2}))}
  const A=avatar(0,LOOK[0]);L.push(...A.list,...lips(A,H('#c2142f')),...mole(A),...A.onHead(headset),...A.onHead(tube(t=>[.024*cos(t*TAU),.096+.012*sin(t*TAU),-.052+.021*sin(t*TAU)],.007,black,{nv:20,w:3})));
  L.push(dust(H('#ffdcae')));return L}

// ---- 2005: ミラーボール、光る床、ラジカセ
function floor(){const L=[],R=rnd(3),pk=['#e0559a','#7b3fa0','#ff8fc6','#5a3fb0','#c9409a'].map(H);
  for(let i=0;i<8;i++)for(let j=0;j<7;j++){const x=(i-3.5)*.27,z=(j-3.2)*.27;L.push(face((u,v)=>[x+(u-.5)*.245,.05,z+(v-.5)*.245],pk[(i*2+j*3)%5],{kind:TILE,sway:R(),nu:3,nv:3}))}
  L.push(...box([0,.015,.04],[2.24,.06,1.96],H('#1c1424'),{w:.4}));
  // ミラーボール: 1枚ずつ少し向きの違う鏡
  const cy=2.2,r=.31,rows=18;for(let j=0;j<rows;j++){const a=(j+.5)/rows*PI,nn=Math.max(4,Math.round(sin(a)*38));for(let i=0;i<nn;i++){const b=i/nn*TAU,h=PI/rows*.47,w=PI/nn*.93,q=R(),dx=(R()-.5)*.012,dy=(R()-.5)*.012;
    L.push(face((u,v)=>{const A=a+(v*2-1)*h,B=b+(u*2-1)*w,rr=r+dx*(u*2-1)*1.5+dy*(v*2-1)*1.5;return[rr*sin(A)*cos(B),cy+rr*cos(A),rr*sin(A)*sin(B)]},q<.1?H('#ffffff'):q<.26?H('#f3a3d2'):q<.4?H('#a98be0'):tint(H('#aeb0c4'),.55+.6*R()),{kind:TURN,sway:0,nu:1,nv:1,w:1.5}))}}
  L.push(...ball([0,cy,0],.298,H('#2a2433'),{w:.05}),...lathe([0,cy+r-.01,0],[[.07,0],[.07,.05],[.02,.07],[.008,.08],[.008,.2]],steel,{nu:16,w:2}));
  const A1=avatar(1,LOOK[1]);L.push(...A1.list,...lips(A1,H('#d23a62')),...mole(A1));
  // ラジカセ
  const B=[],sv=H('#c9c5d2'),dk=H('#2c2634');B.push(...box([0,.17,0],[.66,.34,.17],(u,v,p)=>p[1]>.315?tint(sv,1.1):sv));
  for(const s of[-1,1]){const c=[s*.205,.145,.088];B.push(...move(lathe([0,0,0],[[0,.0],[.035,.012],[.04,.0],[.09,.012],[.1,.022],[.112,.02],[.112,0]],(u,v)=>v>.78?H('#e8e4ee'):v<.2?H('#e0559a'):sin(v*60)>0?dk:tint(dk,1.7),{nu:36,nv:20,w:3,kind:BEAT}),c,[PI/2,0,0]))}
  B.push(...box([0,.13,.088],[.15,.1,.012],dk,{w:2}),...[-1,1].flatMap(s=>move(lathe([0,0,0],[[0,.004],[.024,.004],[.024,0]],H('#efeaf4'),{nu:16,w:4}),[s*.035,.13,.097],[PI/2,0,0])),...box([0,.285,.087],[.56,.045,.01],(u,v,p)=>sin(p[0]*110)>.7?H('#e0559a'):H('#e9d9b0'),{w:3}));
  for(let i=0;i<7;i++)B.push(...box([(i-3)*.04,.21,.09],[.028,.022,.018],i===5?H('#e0559a'):H('#8f8a9a'),{w:3}));
  B.push(...tube(t=>{const a=t*PI;return[-cos(a)*.27,.34+.115*Math.min(1,sin(a)*2.2),0]},.013,sv,{nv:30,w:2}),...rod([.27,.34,-.05],[.42,.72,-.07],.004,sv,{w:4}));
  L.push(...move(B,[.66,.055,.30],[0,-.35,0],1.0));
  L.push(dust(H('#ffb3dc')));return L}

// ---- 2026: スピーカーの台と、布の中で回る盤
function stage26(){const L=[],lv=H('#8f86cf'),dk=H('#17131d'),z0=.5;
  L.push(...box([0,.37,0],[2.0,.74,1.0],(u,v,p)=>tint(lv,.78+.12*p[1]+.03*sin(p[0]*90))));
  L.push(...box([0,.747,0],[2.02,.012,1.02],H('#5a3d8f')));
  for(let i=0;i<8;i++){const x=(i-3.5)*.235;L.push(...box([x,.6,z0],[.165,.165,.012],dk,{w:2}),...move(lathe([0,0,0],[[0,.022],[.024,.016],[.028,.004],[.058,.018],[.066,.026],[.074,.02],[.076,0]],(u,v)=>v<.22?H('#4a4256'):v>.7?H('#6b6078'):H('#2a2433'),{nu:26,nv:14,w:3,kind:BEAT}),[x,.6,z0+.006],[PI/2,0,0]))}
  for(let i=0;i<3;i++){const x=(i-1)*.64;L.push(...box([x,.26,z0],[.56,.42,.014],H('#0f0c14'),{w:1.5}));for(let j=0;j<6;j++)L.push(...box([x,.1+j*.063,z0+.01],[.5,.008,.008],H('#3b3347'),{w:2}));for(const a of[-1,1])for(const b of[-1,1])L.push(...ball([x+a*.255,.26+b*.185,z0+.01],.008,steel,{nu:6,nv:5,w:4}))}
  const A=avatar(2,LOOK[2]);L.push(...A.list);
  // 四角い石の首飾り
  {const n=A.mv(A.J.neck01),fz=A.head.f;for(const[r,k,y]of[[.056,15,.022],[.070,21,-.006]])for(let i=0;i<k;i++){const a=(i/(k-1)-.5)*3.4;L.push(...box([n[0]+sin(a)*r,n[1]+y-.022*cos(a)*(r>.06?1.7:1),n[2]+.012+cos(a)*r*.95],r>.06?[.006,.007,.006]:[.011,.014,.007],i%2?H('#f4e2ff'):H('#c79be8'),{w:7}))}}
L.push(dust(H('#ffc4ea')));return L}

/* 布の形。[幅, 高さ] を頂点からすそへ。中の物がすっかり隠れる大きさにする */
const dome=(w,h,o={})=>({p:[[0,h],[w*.3,h-.015],[w*.6,h-.09],[w*.86,h-.3],[w*.96,h-.62],[w,h*.35],[w*1.03,.1],[w*1.06,.015]],...o});
const D=dome(1,1.86,{z:.82}),DISC={n:'Record',phone:1.42,c:'#7d4fb0',cam:[[1,3.95,1.45,0]],key:1,amb:.22,sp:1.1,rim:'#ffa9dc',fl:0};
export const singer={
  name:'Madonna',label:'#c2489f',vinyl:'#b99be6',words:[],looks:[city,tour,floor,stage26],
  cloth:{colors:['#d0489f','#b089d8','#f3b6e2'],
    env:[D,dome(1.06,2.02,{z:.95}),dome(1.32,2.36,{z:1}),dome(1.3,2.72,{z:1}),dome(1.26,2.0,{z:.92}),D],
    rest:[0,0,0,0,{p:[[0,1.735],[.05,1.73],[.095,1.695],[.125,1.62],[.15,1.52],[.23,1.36],[.36,1.17],[.52,1.0],[.68,.87],[.84,.79],[.96,.74],[1.02,.56]],z:.86},0]},
  scenes:[DISC,
   {n:'About',phone:1.36,c:'#5a3f86',cam:[[1.0,4.7,1.75,.22]],key:1.05,amb:.3,sp:.25,rim:'#ff9ed2'},
   {n:'1990',phone:1.36,c:'#a86a55',cam:[[1.1,4.8,1.6,-.3]],key:1.05,amb:.28,sp:.5,rim:'#ffd9a0'},
   {n:'2005',phone:1.36,c:'#a83a78',cam:[[1.24,5.4,1.5,-.12]],key:1.05,amb:.34,sp:1,rim:'#ffb0de'},
   {n:'2026',phone:1.2,c:'#8f86cf',cam:[[.92,4.7,1.35,.08]],key:1.02,amb:.34,sp:.5,rim:'#ffb0e8'},
   DISC]};
