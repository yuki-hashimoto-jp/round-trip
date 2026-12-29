// PEDRO SAMPAIOだけの部分: 小物、色、場面、8枚の盤の置き場所
import {hex,tint,mix,sm,clamp,rnd,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,SWAY,WAVE,DUST,STILL} from './stage.js';
const {sin,cos,abs,sqrt,PI}=Math,H=hex,to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
/* このページだけの動き(engine.js の pose): 13=拍に合わせてはずむ, 14=落ちる水(sway<.5は上の滝), 15=ロープウェイ, 16=鏡, 18=光る升目(swayが列) */
const BEAT=13,FALL=14,CAR=15,MIRROR=16,PAD=18;
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const steel=H('#8d929a'),black=H('#2b2c33');
export const COLORS=['#ec1f9e','#2fd2c6','#d2a046','#2a45dc','#f57f1f','#ea2733','#9a30c8','#f8d626']; // ジャケットの山の、上からの順

// ---- リオ: 波もようの歩道、海、ポン・ヂ・アスカルとロープウェイ
export const WIRE=[[-.62,.86,-.95],[.52,1.62,-1.15]];
function rio(){const L=[];
  // 白と黒の波もようの歩道
  L.push(face((u,v)=>[(u-.5)*2.5,0,.02+v*.98],(u,v,p)=>{const q=sin((p[2]+.075*sin(p[0]*8.2))*25);return abs(u-.5)*2>.96||v>.97?H('#3a3a40'):q>0?H('#efe9da'):H('#23242b')},{nu:20,nv:8,w:1.7}));
  L.push(...box([0,.02,.0],[2.5,.05,.05],H('#b9b0a0')));
  // 海
  L.push(face((u,v)=>[(u-.5)*2.7,-.03,-1.75+v*1.72],(u,v,p)=>{const q=abs(sin(p[0]*9+2*sin(p[2]*7)))*abs(sin(p[2]*13+sin(p[0]*4)));const g=Math.exp(-((p[0]-.05)**2)*7);return to(H('#0e4257'),q>.62?H('#ffd9a0'):H('#2a8ca0'),clamp(q*.75+g*.35))},{kind:WAVE,nu:36,nv:20,w:1}));
  // 岩山。左右の傾きを変えて、片側が切り立った形にする
  const hill=(x,z,r,h,lean,pw,s)=>face((u,v)=>{const a=u*TAU,k=Math.pow(Math.max(0,1-v**pw),.62),n=1+.09*noise(cos(a)*1.3+s,v*1.2,sin(a)*1.3)*(1-v*.5),R=r*k*n;return[x+cos(a)*R+lean*v*v,-.03+h*v,z+sin(a)*R*.72]},(u,v,p)=>{const q=noise(p[0]*2.2,p[1]*.8,p[2]*2.2),st=sin(p[0]*36+5*sin(p[1]*3)+q*3);const rock=to(H('#5b4a48'),H('#c79a78'),clamp(.45+.35*st+.3*q));const g=H('#3f6b46');return v<.3+.12*q||(v>.9&&q>-.3)?tint(g,.8+.5*abs(q)):rock},{nu:44,nv:34,w:1.15});
  L.push(hill(.5,-1.18,.5,1.62,.04,2.6,1),hill(-.7,-.98,.52,.84,.05,2.2,4),hill(1.1,-1.45,.4,.5,0,2,7),hill(-1.16,-1.4,.34,.42,0,2,9));
  // 駅とロープ
  const[A,B]=WIRE;L.push(...box([A[0]-.03,A[1]-.02,A[2]],[.17,.08,.13],H('#e6dccb')),...box([B[0]+.02,B[1]-.0,B[2]],[.15,.07,.12],H('#e6dccb')));
  for(const s of[-.02,.02])L.push(...tube(t=>[mix(A[0],B[0],t),mix(A[1],B[1],t)+.07-.13*sin(t*PI),mix(A[2],B[2],t)+s],.0035,H('#d9d4cc'),{nv:26,nu:4,w:6}),...tube(t=>[mix(-1.3,A[0],t),mix(.1,A[1],t)+.07-.1*sin(t*PI),A[2]+s],.0035,H('#d9d4cc'),{nv:20,nu:4,w:6}));
  L.push(...set([...ball([0,-.055,0],[.085,.052,.05],(u,v)=>v>.42&&v<.78&&sin(u*TAU*7)>-.75?H('#bfeaf2'):H('#f07a2a'),{e:.6,w:5}),...rod([0,0,0],[0,.06,0],.006,steel,{w:6})],{kind:CAR}));
  // 岸の明かり
  L.push(cloud(.035,(u,v,R)=>{const x=(R()-.5)*2.5,h=R();return[x,.0+.1*h*h*h+.02,-.62-.5*R()-.12*abs(x)]},(u,q)=>q>.7?H('#ffffff'):H('#ffc46a'),STILL,.75));
  // やし
  const R=rnd(6);for(const[x,z,h,l]of[[-.9,.3,1.42,.08],[1.04,.12,1.62,-.1]]){const P=t=>[x+l*t*t,h*t,z];
    L.push(...tube(P,t=>.034-.014*t,(u,v)=>tint(H('#8a6544'),.75+.35*(sin(v*110)>0)),{nv:26,w:1.6}));const[tx,ty,tz]=P(1);
    for(let i=0;i<11;i++){const a=i/11*TAU+R()*.3,m=.42+.12*R(),up=.16+.14*R();L.push(face((u,v)=>{const s=u*2-1,w=.075*sin(Math.min(1,v+.06)*PI)*s,r=v*m,y=up*sin(v*2)-.34*v*v*v-abs(s)*.05*sin(v*PI);return[tx+cos(a)*r-sin(a)*w,ty+y,tz+sin(a)*r+cos(a)*w]},(u,v)=>abs(u-.5)<.07?H('#c5d27a'):sin(v*75+abs(u-.5)*16)>-.2?H('#4f9a58'):H('#245438'),{kind:SWAY,sway:(u,v)=>.05+v*.22,nu:4,nv:9,w:2}))}
    for(let i=0;i<3;i++)L.push(...ball([tx+.035*cos(i*2.1),ty-.04,tz+.035*sin(i*2.1)],.026,H('#8a5a30'),{w:2}))}
  L.push(cloud(.018,(u,v,R)=>[(R()-.5)*3,R()*2.4,-1.2+R()*2],H('#ffd9a8'),DUST,.5));return L}

// ---- 2022: 滝のある小さな島。パイナップルと、オレンジのふくらんだキノコ
const G0=.6;
function island(){const L=[],R=rnd(12);
  const ed=a=>1.02+.07*sin(a*3+1)+.05*sin(a*7);
  L.push(face((u,v)=>{const a=u*TAU,r=v*ed(a);return[cos(a)*r,G0+.018*noise(cos(a)*r*1.5,sin(a)*r*1.5)*sm(1,.7,v),sin(a)*r*.8]},(u,v,p)=>{const q=noise(p[0]*2,p[2]*2.4);return v>.95?H('#cda868'):tint(to(H('#2f7a4a'),H('#8fc65a'),clamp(.5+.6*q)),1)},{nu:60,nv:14,w:1.25}));
  L.push(face((u,v)=>{const a=u*TAU,k=Math.pow(1-v,.75)*(1+.16*noise(cos(a)*2,v*2,sin(a)*2)),r=ed(a)*k;return[cos(a)*r,G0-.72*v-.03*sin(a*9)*v,sin(a)*r*.8]},(u,v,p)=>{const q=noise(p[0]*3,p[1]*5,p[2]*3);return v<.07?H('#a97c4a'):to(H('#4b2c22'),H('#b0683c'),clamp(.42+.5*q+.15*sin(p[1]*60)))},{nu:60,nv:18,w:.95}));
  // 岩と滝
  for(const[x,y,z,r,h]of[[-.5,0,-.5,.34,.9],[-.82,0,-.36,.24,.58],[-.16,0,-.58,.25,.56],[-.6,0,-.24,.16,.22]])L.push(face((u,v)=>{const a=u*TAU,k=Math.pow(1-v**3,.5)*(1+.16*noise(cos(a)*1.4+x*3,v*1.6,sin(a)*1.4));return[x+cos(a)*r*k,G0-.02+h*v,z+sin(a)*r*k*.8]},(u,v,p)=>{const q=noise(p[0]*4,p[1]*4,p[2]*4);return v>.86?H('#6fae55'):to(H('#5a4238'),H('#b88a68'),clamp(.45+.6*q))},{nu:26,nv:16,w:1.1}));
  const wc=(u,q)=>q>.55?H('#ffffff'):q>.25?H('#a9e6f2'):H('#4db4d0');
  L.push(cloud(.045,(u,v,R)=>[-.47+(R()-.5)*.2,G0+.9*R(),-.215+.02*R()],wc,FALL,.75,.1),cloud(.04,(u,v,R)=>[-.28+(R()-.5)*.24,G0*R(),.79+.03*R()],wc,FALL,.75,.9));
  // 池から手前へ流れる川
  L.push(face((u,v)=>{const x=mix(-.47,-.28,v)+.07*sin(v*5),w=.13-.02*sin(v*PI);return[x+(u-.5)*2*w,G0+.026,mix(-.24,.81,v)]},(u,v)=>{const q=sin(v*46+4*sin(u*7));return q>.7?H('#ffffff'):to(H('#2c93b4'),H('#8adbe8'),.5+.5*q)},{nu:6,nv:24,w:2.2}));
  // パイナップル。うろこを一つずつ盛り上げる
  const px=.6,pz=-.22,ph=.78,pr=.27,cell=(u,v)=>{const a=u*13,b=v*9,s=a+b,d=a-b,x=abs((s%1+1)%1-.5)*2,y=abs((d%1+1)%1-.5)*2;return 1-Math.max(x,y)};
  L.push(face((u,v)=>{const a=u*TAU,q=v*PI,k=Math.pow(sin(clamp(q,.02,PI-.02)),.55),c=cell(u,v),r=pr*k*(1+.12*Math.sqrt(c))*(1.06-.16*v);return[px+cos(a)*r,G0+ph*(.5-.5*cos(q))*.98,pz+sin(a)*r]},(u,v)=>{const c=cell(u,v);return c>.72?H('#7a3c14'):c<.16?H('#8a5316'):to(H('#ee9a1e'),H('#ffd84e'),c)},{nu:104,nv:60,kind:BEAT,sway:.2,w:1.5}));
  for(let k=0;k<4;k++)for(let i=0;i<11-k*2;i++){const a=i/(11-k*2)*TAU+k*.5,l=.3+.09*k,o=.75-.2*k;L.push(face((u,v)=>{const w=(u-.5)*.075*(1-v)*(1+v),r=.05+l*o*sin(v*1.4),y=l*(1.15-o*.5)*v-.12*o*v*v;return[px+cos(a)*r-sin(a)*w,G0+ph*.96+y+abs(u-.5)*.03,pz+sin(a)*r+cos(a)*w]},(u,v)=>abs(u-.5)<.1?H('#b9da7c'):to(H('#2f7d4d'),H('#7cc06a'),v),{nu:3,nv:8,kind:BEAT,sway:.2,w:2}))}
  // キノコ。かさは上着のキルトのようにふくらむ
  for(const[x,z,h,r,s]of[[-.82,.08,.62,.27,.45],[-.9,.36,.3,.17,.62],[-.42,.45,.22,.13,.8],[.86,.3,.26,.15,.7],[.42,.5,.17,.1,.35]]){
    L.push(...set(lathe([x,G0,z],[[r*.36,0],[r*.27,h*.35],[r*.25,h*.8],[r*.3,h]],(u,v)=>tint(H('#ffe6c4'),.82+.18*sin(u*TAU*9)),{nv:10}),{kind:BEAT,sway:s,w:1.5}));
    L.push(face((u,v)=>{const a=u*TAU,q=v*PI*.5,pf=abs(sin(q*6.0))**.45,k=1+.07*pf;return[x+cos(a)*r*cos(q)*k,G0+h*.93+r*.82*sin(q)*k,z+sin(a)*r*cos(q)*k]},(u,v)=>{const pf=abs(sin(v*PI*3))**.45;return tint(to(H('#d4440c'),H('#ff9a2e'),pf),.7+.4*pf)},{nu:34,nv:26,kind:BEAT,sway:s,w:2}));
    L.push(face((u,v)=>{const a=u*TAU,k=mix(r,r*.28,v);return[x+cos(a)*k,G0+h*.93-.02*sin(v*PI),z+sin(a)*k]},(u,v)=>sin(u*TAU*26)>0?H('#ffd9a8'):H('#c98a52'),{nu:34,nv:3,kind:BEAT,sway:s}))}
  // 草と花
  for(let i=0;i<70;i++){const a=R()*TAU,q=.35+.62*sqrt(R()),x=cos(a)*q,z=sin(a)*q*.8,l=.05+.07*R(),b=(R()-.5)*.08;if(abs(x+.38)<.18)continue;L.push(face((u,v)=>[x+(u-.5)*.016*(1-v)+b*v*v,G0+l*v,z],to(H('#3f9a50'),H('#c0e070'),R()),{kind:SWAY,sway:(u,v)=>v*.12,nu:1,nv:3,w:2}));if(i%5===0)L.push(...ball([x+b,G0+l,z],.014,H(['#ff5fa8','#ffffff','#ffd23a'][i%3]),{nu:8,nv:6,w:3}))}
  L.push(cloud(.02,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},H('#ffc27a'),DUST,.55));return L}

// ---- 2024: 星空の街灯と鏡。街灯の上は、あとで人が立つ場所
export const LAMP=.62;
function astro(){const L=[],R=rnd(31),g=H('#e0a83c'),br=H('#6d4a22'),gold=(u,v,p)=>tint(g,.75+.35*sin(p[1]*30));
  L.push(...lathe([0,0,0],[[.2,0],[.2,.05],[.15,.07],[.13,.16],[.075,.2],[.06,.3],[.045,.33]],gold,{nu:32,w:1.6}),face((u,v)=>{const a=u*TAU,r=(.04-.012*v)*(1+.1*cos(a*10));return[cos(a)*r,.33+(LAMP-.4)*v,sin(a)*r]},gold,{nu:40,nv:16,w:1.8}));
  L.push(...lathe([0,LAMP-.09,0],[[.03,0],[.06,.02],[.05,.04],[.19,.065],[.2,.09],[0,.092]],gold,{nu:36,w:1.6}));
  for(let i=0;i<4;i++){const a=i/4*TAU+.4,cx=cos(a),cz=sin(a),P=t=>[cx*(.04+.52*t),LAMP-.15+.1*sin(t*PI*1.0)-.05*t,cz*(.04+.52*t)];L.push(...tube(P,.013,gold,{nv:20,w:2}),...tube(t=>{const q=t*TAU*.85;return[cx*(.17+.055*cos(q)),LAMP-.19+.055*sin(q),cz*(.17+.055*cos(q))]},.007,gold,{nv:20,nu:5,w:2}));
    const e=P(1);L.push(...ball([e[0],e[1]-.09,e[2]],.068,H('#fff2c8'),{w:3}),...lathe([e[0],e[1]-.03,e[2]],[[.05,0],[.03,.03],[0,.045]],gold,{w:2}));
    L.push(cloud(.012,(u,v,R)=>{const r=.24*R()*R(),t=R()*TAU,b=Math.acos(2*R()-1);return[e[0]+r*sin(b)*cos(t),e[1]-.09+r*cos(b),e[2]+r*sin(b)*sin(t)]},H('#ffc869'),STILL,.5))}
  // 街。窓に明かり
  for(let i=0;i<46;i++){const a=R()*TAU,q=.45+.68*sqrt(R()),x=cos(a)*q,z=sin(a)*q-.15,h=(.08+.26*R()*R())*(z>.3?.45:1),w=.09+.07*R(),s=R()*50;L.push(...box([x,h/2,z],[w,h,w],(u,v,p)=>{const i=Math.floor(u*4),j=Math.floor(v*h*34),f=(u*4)%1,k=(v*h*34)%1;return f>.25&&f<.8&&k>.2&&k<.75&&abs(sin(i*7.3+j*3.1+s)*43)%1>.42?H('#ffc45e'):H('#2c2a3c')},{w:1.1}))}
  L.push(face((u,v)=>{const a=u*TAU,r=.05+v*1.18;return[cos(a)*r,0,sin(a)*r*.9-.1]},(u,v,p)=>abs(sin(p[0]*11))<.05||abs(sin(p[2]*11))<.05?H('#c98a3a'):H('#1b1a28'),{nu:30,nv:6,w:.55}));
  // 宙に浮く鏡
  for(let i=0;i<58;i++){const k=i/58,a=-PI*1.22+k*PI*1.44+.05*sin(i*9),row=i%4,r=1.0+.16*sin(i*2.7),x=cos(a)*r*1.05,z=-abs(sin(a))*r*.62-.1,y=.62+row*.43+.12*sin(i*5.1),s=.045+.055*R();
    L.push(...move([face((u,v)=>[(u-.5)*s*2,(v-.5)*s*2.5,0],(u,v)=>Math.min(u,v,1-u,1-v)<.05?H('#fff0c4'):H('#c9cfe0'),{kind:MIRROR,nu:3,nv:3,w:2})],[x,y,z],[.5*sin(i*3.3),-Math.atan2(x,-z)*-.55+.5*sin(i*1.9),.35*sin(i*4.4)]))}
  L.push(cloud(.03,(u,v,R)=>{const x=(R()-.5)*3.4,y=.7+1.9*R();return[x,y,-1.1-.5*R()]},(u,q)=>q>.75?H('#ffe0a0'):H('#ffffff'),STILL,.8));
  L.push(cloud(.02,(u,v,R)=>{const t=R()*TAU,q=.2+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},H('#ffd27a'),DUST,.55));return L}

// ---- 2025: DJの机と、8列の升目(ステップシーケンサー)。人は机と壁の間に立つ
export const WALL=[-.95,.27,-.62]; // 左端の列の中心, 列の間, 奥行き
function booth(){const L=[],R=rnd(44),[X,D,Z]=WALL,dark=H('#241a1e');
  // 升目
  const on=[0b10010010,0b00100100,0b01001001,0b10010100,0b00101010,0b01010001,0b10100100,0b01001010];
  L.push(...box([0,1.02,Z-.07],[D*8+.12,D*7*.92+.1,.05],H('#3a1c20'),{w:.6}));
  for(let j=0;j<8;j++)for(let r=0;r<7;r++){const c=H(COLORS[j]),l=(on[r]>>j)&1,x=X+j*D,y=1.02+(r-3)*D*.92;L.push(...set(box([x,y,Z],[D*.8,D*.72,.06],(u,v)=>tint(c,(l?.9:.2)*(1-.35*Math.max(abs(u-.5),abs(v-.5))*2)),{w:l?1.5:.8}),{kind:PAD,sway:(j+.5)/8}))}
  // 机
  L.push(...box([0,.8,.34],[1.62,.05,.56],H('#4a3238')),...box([0,.4,.6],[1.62,.76,.03],(u,v,p)=>abs(sin(p[0]*16))<.12?H('#a02a2a'):tint(dark,.8+.5*v)));
  for(const s of[-1,1])L.push(...box([s*.8,.4,.34],[.03,.78,.54],dark));
  // 2台のプレイヤーとミキサー
  for(const s of[-1,1]){const x=s*.5;L.push(...box([x,.86,.34],[.46,.07,.5],black));
    L.push(...lathe([x,.895,.4],[[0,.03],[.12,.03],[.13,.02],[.165,.02],[.17,.0]],(u,v,p)=>{const q=Math.hypot(p[0]-x,p[2]-.4);return q<.045?H(COLORS[s<0?0:1]):q>.125&&sin(u*TAU*30)>0?H('#d9dce2'):q>.12?H('#f0432e'):H('#6a6e78')},{nu:56,nv:14,w:2.6}));
    L.push(...box([x,.905,.16],[.3,.02,.1],(u,v,p)=>{const k=abs(p[2]-.16)*20;return k<.15+.8*abs(sin((p[0]-x)*70)*sin((p[0]-x)*23))?H('#ffb14a'):H('#101820')},{w:3}));
    for(let i=0;i<4;i++)L.push(...ball([x-s*.0-.2,.9,.24+i*.09],[.016,.01,.016],H(i<2?'#5cf07a':'#ffb14a'),{nu:8,nv:6,w:4}));
    L.push(...box([x+.2,.9,.4],[.012,.006,.22],steel),...box([x+.2,.91,.42],[.034,.02,.03],H('#f2f2f2'),{w:3}))}
  L.push(...box([0,.865,.34],[.3,.08,.5],H('#33343c')));
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)L.push(...lathe([-.105+i*.07,.905,.16+j*.065],[[.017,0],[.014,.022],[0,.023]],(u,v)=>abs(u-.25)<.06?H('#ffffff'):H('#8a8e98'),{nu:12,nv:4,w:3}));
  for(let i=0;i<4;i++)L.push(...box([-.105+i*.07,.906,.47],[.006,.004,.12],steel),...box([-.105+i*.07,.915,.44+.05*sin(i*3)],[.032,.016,.018],H('#f2f2f2'),{w:3}));
  // 机から床へたれるケーブル
  for(let i=0;i<13;i++){const x=-.72+i*.12,s=R()*9,e=(R()-.5)*.9;L.push(...tube(t=>[x+e*t*t+.07*sin(t*6+s)*t,.8-.8*Math.min(1,t*1.5)**1.4+.012,.62+.12*sin(Math.min(1,t*1.5)*PI)+.34*Math.max(0,t-.6)+.04*sin(t*11+s)*t],.0095,to(H('#59434a'),H('#8a5a58'),R()),{nv:34,nu:6,w:1.6}))}
  // 床と赤い光の筋
  L.push(face((u,v)=>{const a=u*TAU,r=v*1.5;return[cos(a)*r,0,sin(a)*r*.8+.05]},(u,v)=>tint(H('#6b2420'),.95-.7*v),{nu:30,nv:6,w:.5}));
  for(let k=0;k<5;k++){const x0=-1.0+k*.5;L.push(cloud(.012,(u,v,R)=>{const q=R(),w=.02+.13*q;return[x0*(1+.35*q)+(R()-.5)*w*2,2.45-2.35*q,Z+.18+.7*q+(R()-.5)*w]},H('#ff6a3c'),STILL,.4))}
  L.push(cloud(.02,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},H('#ff9a6a'),DUST,.55));return L}

/* 8枚の盤の置き場所。j=何枚目, q=場面のまん中からのスクロール量(-.24〜.24), t=時間, s=いま鳴っている列。
   p=中心, e=傾き(x,y,z), r=半径, g=明るさ */
export const pile=j=>({p:[0,1.38-j*.098,0],e:[.42,0,-.1],r:.66,g:0});
const seat=[
  j=>({...pile(j),r:.0004}),
  (j,q,t)=>{const a=PI*(.93-.86*j/7)-q*.7;return{p:[cos(a)*1.16,.84+sin(a)*1.24,-1.0],e:[1.32,0,-.35*cos(a)],r:.165,g:.12}},
  (j,q,t)=>{const a=j*.92+q*5+.5,k=j/7;return{p:[cos(a)*(.74-.1*k),.86+k*1.16+.02*sin(t*1.3+j),sin(a)*.6],e:[.22+.12*sin(a),0,-.14*cos(a)],r:.2,g:.08}},
  (j,q,t)=>{const a=j/8*TAU+q*2.4;return{p:[cos(a)*.6,LAMP+1.36+sin(a)*.47,-.2],e:[1.42,0,-.22*cos(a)],r:.17,g:.22}},
  (j,q,t,s)=>{const d=((s-j)%8+8)%8,b=Math.exp(-d*1.5);return{p:[WALL[0]+j*WALL[1],1.95+.12*b,WALL[2]+.1],e:[1.25-.5*b,0,0],r:.15+.025*b,g:.9*b}},
  j=>({...pile(j),r:.0004})];
const DISC={n:'Record',phone:1.42,c:'#a01a78',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#ff9ad8',fl:0};
export const singer={name:'PEDRO SAMPAIO',label:'#f8d626',vinyl:'#dd2fa2',words:[],looks:[rio,island,astro,booth],seat,man:{share:.21,at:[[0,0,.46],[0,G0+.01,.2],[0,LAMP+.002,0],[0,.05,-.2]]},wire:WIRE,colors:COLORS,
  scenes:[DISC,
   {n:'About',phone:1.62,c:'#2b6d86',cam:[[1.08,4.9,1.3,.06]],key:1.02,amb:.32,sp:.2,rim:'#ffc98a'},
   {n:'2022',phone:1.36,c:'#b9541a',cam:[[1.2,5.3,1.75,.05]],key:1.05,amb:.32,sp:.3,rim:'#ffb060'},
   {n:'2024',phone:1.36,c:'#3b4a86',cam:[[1.36,5.65,1.35,-.05]],key:.95,amb:.34,sp:.5,rim:'#ffd27a'},
   {n:'2025',phone:1.42,c:'#a8301f',cam:[[1.17,4.75,1.6,.08]],key:.95,amb:.32,sp:.35,rim:'#ff8a5a'},
   DISC]};
