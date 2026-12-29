// SZAだけの部分: 小物、色、場面。足もとの面が「海 → 草原 → 海 → 背の高い草」と入れ替わっていく流れ
import {hex as H,tint,mix,sm,rnd,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,SWAY,WAVE,FLOAT,DUST,STILL} from './stage.js';
const {sin,cos,abs,sqrt,PI,floor}=Math;
export const FLAP=3,GRASS=13,BEAM=14,SCREEN=15,BOARD=16;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),sg=(v,e)=>Math.sign(v)*abs(v)**e;
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const grain=(c,k=60)=>(u,v,p)=>tint(c,.82+.2*sin((p[0]+p[1]*.7+p[2])*k+3*sin(p[1]*9)));
const white=H('#eef0ee'),black=H('#17181c');
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.6;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.55);

/* 足もとの丸い面。まん中ほど細かく、ふちは engine.js がちりにして消す */
const ground=(h,col,o)=>face((u,v)=>{const a=u*TAU,r=.02+(o.R??3.5)*v**.8,x=cos(a)*r-.15,z=sin(a)*r-.35;return[x,h(x,z),z]},col,{nu:96,nv:44,...o});
const sea=(deep,mid,foam,w=1)=>ground(()=>0,(u,v,p)=>{const[x,,z]=p,q=sin(z*13+3*sin(x*2.1+z)+1.5*sin(x*5.3))*.5+sin(z*29+x*7+4*sin(x*3.7))*.3+noise(x*.7,z*1.3)*.5;return q>.72?to(mid,foam,sm(.72,1.15,q)):to(deep,mid,sm(-.9,.72,q))},{kind:WAVE,w,R:5.2,nv:60});
const bump=(x,z)=>.035*noise(x*.13,z*.17)+.02*sin(x*3+z*2);
/* 草の葉1枚。根もとから先へ細くなり、少し倒れる */
const blade=(x,z,h,w,an,lean,c1,c2,nv=3)=>face((u,v)=>{const q=(u-.5)*w*(1-v**1.6),b=lean*v*v;return[x+cos(an)*q+sin(an)*b,bump(x,z)+h*(v-.25*lean*v*v),z-sin(an)*q+cos(an)*b]},(u,v)=>to(c1,c2,v),{kind:GRASS,sway:(u,v)=>v*v*Math.min(1,h*.75),nu:1,nv,w:1.5});

// ---- 紹介: 夜の海。灯台がモールス信号の SOS で光る
export const LIGHT=[.62,1.86,-.55];
function lighthouse(){const L=[],[lx,ly,lz]=LIGHT,R=rnd(3);
  L.push(sea(H('#0d1c38'),H('#27497c'),H('#a9c4e6')));
  const st=H('#e9e6da'),bl=H('#2f62a8'),iron=H('#3c4456');
  L.push(...lathe([lx,.18,lz],[[.27,0],[.235,.35],[.205,.75],[.18,1.1],[.165,1.42]],(u,v,p)=>{const y=p[1]-.18,c=floor(y/.355)%2?bl:st;return(u*TAU%.42<.05&&sin(y*60)>.9)?tint(c,.8):c},{nu:40,nv:30,w:1.3}));
  for(const[a,y]of[[1.75,.62],[1.35,1.2]])L.push(...move(box([0,0,0],[.055,.1,.02],(u,v)=>abs(u-.5)>.36||abs(v-.5)>.4?iron:H('#ffd27a'),{w:3}),[lx+cos(a)*(.29-.075*y),y+.05,lz+sin(a)*(.29-.075*y)],[0,PI/2-a,0]));
  L.push(...move(box([0,0,0],[.11,.22,.03],(u,v)=>abs(u-.5)>.4?st:H('#6a3f2a'),{w:2}),[lx-.06,.3,lz+.255]));
  L.push(...lathe([lx,1.6,lz],[[0,0],[.23,0],[.235,.03],[0,.035]],iron,{w:1.6}),...lathe([lx,1.635,lz],[[.06,0],[.1,.02],[.105,.36],[.06,.38]],(u,v)=>(u*8%1)<.12?iron:H('#fff0b4'),{nu:40,w:2}),...lathe([lx,2.0,lz],[[.15,0],[.145,.03],[.08,.12],[.02,.17],[.018,.2],[0,.2]],bl,{w:1.6}),...ball([lx,2.23,lz],.022,st));
  for(let i=0;i<14;i++){const a=i/14*TAU;L.push(...rod([lx+cos(a)*.22,1.63,lz+sin(a)*.22],[lx+cos(a)*.22,1.75,lz+sin(a)*.22],.005,st,{nu:4,w:2}))}
  for(const y of[1.69,1.755])L.push(...tube(t=>[lx+cos(t*TAU)*.22,y,lz+sin(t*TAU)*.22],.006,st,{nu:5,nv:36,w:2}));
  // 岩
  for(let i=0;i<30;i++){const a=R()*TAU,r=.12+.42*sqrt(R()),s=.09+.12*R(),id=i*3.1;L.push(face((u,v)=>{const t=u*TAU,b=(v-.5)*PI,k=s*(1+.22*noise(cos(t)*.13+id,sin(b)*.16,sin(t)*.13));return[lx+cos(a)*r+cos(b)*cos(t)*k*1.25,.06+(.45-r)*.25+sin(b)*k*.75,lz+sin(a)*r*.85+cos(b)*sin(t)*k]},(u,v,p)=>p[1]<.05?H('#1b2436'):tint(H('#5b6274'),.65+.5*noise(p[0]*1.3,p[1]*2,p[2])),{nu:12,nv:9}))}
  // 桟橋。あとで人が立つ場所
  const wd=H('#8d745c');for(let i=0;i<17;i++){const z=1.02-i*.088;L.push(...move(box([0,0,0],[.56,.022,.078],grain(tint(wd,.8+.3*R()),30)),[-.16+i*.004,.25,z],[0,(R()-.5)*.05,(R()-.5)*.012]))}
  for(const s of[-1,1]){L.push(...rod([-.16+s*.25,.225,1.05],[-.1+s*.25,.225,-.42],.02,grain(tint(wd,.7))));for(const z of[.98,.5,.02,-.4])L.push(...rod([-.14+s*.29,-.15,z],[-.14+s*.29,.36+.05*R(),z],.026,grain(tint(wd,.62)),{nu:8}))}
  L.push(...tube(t=>{const z=mix(.98,-.4,t);return[.15,.37-.07*abs(sin(t*PI*3)),z]},.008,H('#d8c9a4'),{nv:40,nu:5,w:2}));
  // 浮き輪
  L.push(face((u,v)=>{const a=u*TAU,b=v*TAU;return[.13+cos(a)*(.105+.03*cos(b)),.31+sin(a)*(.105+.03*cos(b)),1.03+.022*sin(b)]},u=>abs(((u*4)%1)-.5)<.17?H('#d9482f'):white,{nu:36,nv:10,w:2.4}));
  // 帆の舟
  const hull=(u,v)=>{const x=u*2-1,k=sqrt(Math.max(0,1-x*x*x*x)),a=(v-.5)*PI;return[x*.3,.1*(-cos(a)*k)+.05*x*x+.05,sin(a)*.085*k]};
  L.push(...set(move([face(hull,(u,v)=>abs(v-.5)>.38?white:H('#a8432f'),{nu:20,nv:10,w:1.6}),...rod([.02,0,0],[.02,.78,0],.008,wd,{w:2}),face((u,v)=>[.04+u*.26*(1-v),.1+v*.64,.05*sin(u*PI)*(1-v)],(u,v)=>sin(v*50)>.93?H('#b9c4d4'):white,{nu:8,nv:12,w:1.4}),face((u,v)=>[-.01-u*.22*(1-v),.08+v*.52,.05*sin(u*PI)*(1-v)],H('#dfe6ef'),{nu:8,nv:10,w:1.4})],[-.98,.02,-.75],[0,.35,.05],1.05),{kind:FLOAT,sway:.35}));
  // 灯台の光。強さは engine.js がモールス信号に合わせて変える
  L.push(cloud(.13,(u,v,R)=>{const s=R()<.5?1:-1,t=.12+2.5*R()**.8,w=(.05+.13*t)*sqrt(R()),a=R()*TAU;return[lx+s*t,ly-.02+sin(a)*w-t*.03,lz+cos(a)*w]},(u,q)=>to(H('#ffd97e'),H('#7f7a5a'),q),BEAM,.6));
  L.push(cloud(.02,(u,v,R)=>{const r=.32*R()*R(),a=R()*TAU,b=Math.acos(2*R()-1);return[lx+r*sin(b)*cos(a),ly+r*cos(b),lz+r*sin(b)*sin(a)]},H('#fff0b8'),BEAM,.7));
  L.push(cloud(.012,(u,v,R)=>[-2.6+4.6*R(),1.3+1.4*R(),-2.2-.5*R()],(u,q)=>tint(H('#cfdcf4'),.5+.6*q),STILL,.75));
  return L}

// ---- 2017: 草原に、古いパソコンが散らばっている
const SCR=[
  (u,v)=>{const x=sin(floor(u*40)*12.9+floor(v*30)*78.2)*43758.5,k=x-floor(x);return[70+170*k,76+170*k,84+170*k]}, // 砂嵐
  (u,v)=>{const q=sin(v*30+2.5*sin(u*7))*.5+.5;return v>.68?H('#f0a66a'):q>.8?H('#dff4ff'):to(H('#0f4f96'),H('#4fa3e0'),q)}, // 海
  (u,v)=>['#e8e8e0','#e6d94a','#4ad0d8','#4ecb5a','#d857c4','#e04a3a','#3a55dc'].map(H)[Math.min(6,floor(u*7))], // 調整の色
  (u,v)=>{const a=abs(u-.42)<.26&&abs(v-.56)<.26,b=abs(u-.66)<.22&&abs(v-.36)<.2;return b?(v>.51?H('#3d56c8'):H('#f3f0e6')):a?(v>.77?H('#c84a78'):sin(v*90)>.4?H('#9aa0a8'):H('#e8e6dc')):H('#2f8f8c')}, // 窓
  (u,v)=>abs(v-.5-.26*sin(u*15)*sin(u*PI))<.035?H('#d6ffb8'):(u*10%1<.06||v*8%1<.07)?H('#2c6a3a'):H('#123a1e'), // 波形
  (u,v)=>{const x=(u-.5)*2.6,y=(v-.5)*2.4,d=(x*x+y*y-.6)**3-x*x*y*y*y;return d<0?H('#ff7aa0'):H('#3a1c4a')}, // ハート
  (u,v)=>tint(H('#2c3a3c'),.7+.9*sm(.25,0,abs(u-v*.5-.3)))]; // 消えた画面
function crt(k,c=H('#cfc6ac'),base=1){const L=[],rr=(a,w,h,e=.22)=>[sg(cos(a),e)*w,sg(sin(a),e)*h];
  const P=[[.1,.2,.17],[.1,.215,.185],[.02,.215,.185],[-.04,.205,.175],[-.2,.15,.13],[-.27,.14,.12],[-.27,0,0]];
  L.push(face((u,v)=>{const a=u*TAU,x=v*(P.length-1),i=Math.min(P.length-2,x|0),q=x-i,[x0,y0]=rr(a,mix(P[i][1],P[i+1][1],q),mix(P[i][2],P[i+1][2],q));return[x0,y0,mix(P[i][0],P[i+1][0],q)]},(u,v,p)=>p[2]<-.05&&p[2]>-.18&&sin(p[2]*190)>.5?tint(c,.45):tint(c,.95+.06*noise(p[0]*2,p[1]*2)),{nu:36,nv:18,w:1.2}));
  L.push(face((u,v)=>{const[x,y]=rr(u*TAU,mix(.2,.162,v),mix(.17,.122,v));return[x,y+.012*v,.1-.022*v]},tint(c,.9),{nu:36,nv:2,w:1.3}));
  L.push(face((u,v)=>{const x=u*2-1,y=v*2-1;return[x*.163,.012+y*.123,.1-.022*(x*x+y*y)*.8]},SCR[k],{nu:12,nv:10,w:3.4,kind:k===6?STILL:SCREEN}));
  L.push(...box([.13,-.151,.103],[.03,.012,.008],tint(c,.6),{w:3}),...box([.17,-.151,.103],[.012,.01,.008],k===6?H('#5a5a50'):H('#7dff8a'),{w:3}));
  if(base)L.push(...lathe([0,-.235,-.06],[[.12,0],[.115,.02],[.06,.03],[.06,.06]],tint(c,.8)));
  return L}
const pc=(c=H('#cfc6ac'))=>box([0,0,0],[.44,.12,.4],(u,v,p)=>p[2]<.199?tint(c,.93):p[0]>.02&&p[0]<.19&&abs(abs(p[1])-.026)<.02?(abs(abs(p[1])-.026)<.005?H('#2a2a2a'):tint(c,1.1)):p[0]<-.12&&sin(p[1]*260)>.2?tint(c,.5):c,{nu:2,nv:2});
const keys=(c=H('#d8d0b8'))=>[...box([0,0,0],[.44,.025,.16],tint(c,.8)),face((u,v)=>[(u-.5)*.42,.014,(v-.5)*.14],(u,v)=>(u*17%1)<.16||(v*5%1)<.2?H('#5d584c'):v>.8&&u>.25&&u<.65?H('#efe9d8'):(floor(u*17)+floor(v*5)*3)%7===0?H('#a49c88'):H('#e6dfca'),{nu:2,nv:2,w:3})];
const floppy=c=>[...box([0,0,0],[.13,.008,.13],c,{w:2}),...box([0,.002,-.045],[.07,.009,.036],H('#c4c9ce'),{w:2}),...box([0,.002,.03],[.1,.009,.06],white,{w:2})];
function field(){const L=[],R=rnd(12),g1=H('#2f4f22'),g2=H('#8fb552'),g3=H('#c9cf7a');
  L.push(ground(bump,(u,v,p)=>tint(to(H('#24391b'),H('#4c7030'),.5+.5*noise(p[0]*.5,p[2]*.6)),.9),{kind:GRASS,w:.55}));
  for(let i=0;i<1750;i++){const a=R()*TAU,r=2.75*sqrt(R()),x=cos(a)*r-.15,z=sin(a)*r-.35,mid=Math.hypot(x,(z-.35)*1.1)<.45?.6:1;L.push(blade(x,z,(.09+.2*R())*mid,.014+.014*R(),R()*TAU,.03+.1*R(),g1,R()<.18?g3:to(g2,H('#5f9440'),R())))}
  const A=H('#d2c8ab'),B=H('#b9b6a8'),C=H('#ded9c8'),put=(o,x,y,z,ry,rx=0,rz=0,k=1)=>L.push(...move(o,[x,y+bump(x,z),z],[rx,ry,rz],k));
  put(pc(A),-.02,.1,-.78,.08);put(crt(1,A),-.02,.41,-.78,.05,0,0,1.12);
  put(crt(0,B),-.66,.25,-.62,.42);put(crt(3,C),-.6,.66,-.68,.2,0,.04);
  put(pc(C),.66,.1,-.66,-.3);put(crt(2,C),.68,.38,-.66,-.34,0,0,1.06);put(crt(5,B),.62,.77,-.7,-.12,0,-.05,.88);
  put(crt(4,A,0),1.12,.2,-.12,-.75,-.12,.1);put(crt(6,B,0),-1.12,.17,-.02,.9,.15,-.2);
  put(crt(1,C,0),.36,.17,-1.35,.15);put(crt(6,A),-.35,.24,-1.45,-.3);put(crt(0,A),1.35,.24,-1.15,-.5);put(crt(4,C),-1.42,.24,-1.1,.5);
  put(keys(),-.52,.12,.12,.35,.12,.05);put(keys(H('#c6c1ae')),.62,.12,.16,-.45,.1,-.06);
  for(const[x,z,c,r]of[[-.1,.82,'#3a62b8',.6],[.72,.66,'#d9593f',-.4],[.98,.42,'#33363c',1.1],[-.26,.5,'#e0b53a',2]])put(floppy(H(c)),x,.13,z,r,.5,.15);
  for(const[a,b,s]of[[[-.6,.12,-.4],[-.52,.1,.06],1],[[.66,.1,-.42],[.62,.1,.1],2],[[-.02,.08,-.55],[1.02,.1,-.1],3],[[-.66,.1,-.5],[-1.08,.08,-.05],4]])L.push(...tube(t=>[mix(a[0],b[0],t)+.09*sin(t*9+s)*sin(t*PI),mix(a[1],b[1],t)-.03*sin(t*PI)+.02,mix(a[2],b[2],t)+.09*cos(t*7+s)*sin(t*PI)],.009,H('#4a473f'),{nv:30,nu:5,w:2}));
  L.push(dust(.018,H('#f2edb0')));return L}

// ---- 2022: 海に突き出た飛び込み台（棚の作品）
const X0=-.32,bend=x=>.62+.16*(1-(1-Math.min(1,Math.max(0,x-X0)/2.9))**2); // 先が少し下がる
function board(){const L=[];
  L.push(sea(H('#0a1c3c'),H('#1f5590'),H('#b5d4ee'),1.15));
  const W=.2,top=(u,v)=>[X0-.06+3.4*u,bend(X0-.06+3.4*u),(v-.5)*W*2];
  L.push(face(top,(u,v)=>v<.05||v>.95?white:sin(u*430)*sin(v*60)>.45?H('#c3c9ce'):H('#eceeec'),{nu:48,nv:6,kind:BOARD,w:2}),face((u,v)=>{const p=top(u,v);p[1]-=.045;return p},H('#8b9cb4'),{nu:48,nv:2,kind:BOARD}));
  for(const s of[0,1])L.push(face((u,v)=>{const p=top(u,s);p[1]-=.045*v;return p},H('#f6f7f5'),{nu:48,nv:1,kind:BOARD,w:2}));L.push(face((u,v)=>{const p=top(0,u);p[1]-=.045*v;return p},white,{nu:3,nv:1,kind:BOARD,w:2}));
  // 海に浮かぶ青い盤
  L.push(...set(move([...lathe([0,0,0],[[0,.012],[.13,.012],[.44,.012],[.45,0],[.44,-.012],[0,-.012]],(u,v,p)=>{const r=Math.hypot(p[0],p[2]);return r<.02?black:r<.13?(abs(r-.1)<.006?H('#1f5a96'):H('#e7edf2')):tint(H('#2f7fd0'),(sin(r*420)>.2?1.05:.6)+.5*sm(.35,0,abs(((u*2+.1)%1)-.5)))},{nu:72,nv:20,w:2})],[-.12,.085,1.02],[.1,0,-.07],.86),{kind:FLOAT,sway:.05}));
  L.push(cloud(.03,(u,v,R)=>{const a=R()*TAU,k=.46+.15*floor(R()*3)+.02*R();return[-.12+cos(a)*k,.045,1.02+sin(a)*k]},H('#cfe6f8'),WAVE,.7));
  L.push(dust(.012,H('#d9ecff')));return L}

// ---- 2024: 背の高い草の中に、黄色い迷彩の羽
const YE=H('#e8c531'),KH=H('#8a7a2a'),OL=H('#4d5222');
function wing(kind,s){const fore=kind===0,a0=fore?-.12:-1.5,a1=fore?1.32:.02;
  const rad=t=>fore?.34+.62*sin(Math.min(1,.18+t*.86)*PI*.62)**2.2+.012*sin(t*46):.3+.3*sin(t*PI*.9+.25)+.03*abs(sin(t*17))+(t<.22?.17*sm(.22,.08,t):0);
  return face((u,v)=>{const a=mix(a0,a1,u),r=.03+rad(u)*v;return[s*cos(a)*r+s*.012,1.33+(fore?.03:-.03)+sin(a)*r,-.3+(fore?0:-.02)-.05*v*v]},(u,v,p)=>{const x=p[0],y=p[1],vein=abs(((u*(fore?7:6)+.12*sin(v*5))%1)-.5)<.045+.03*(1-v);if(v>.86)return(v<.95&&abs(((u*13)%1)-.5)<.24)?H('#f6ecc0'):black;if(vein||(fore&&abs(v-.5-.08*sin(u*9))<.014))return black;const q=noise(abs(x)*.42,y*.5,.3)+.55*noise(abs(x)*1.1+2,y*1.2);return q>.5?OL:q>.05?KH:q<-.62?H('#f7e58a'):YE},{nu:46,nv:26,kind:FLAP,w:2})}
// 羽だけ。まん中に人が立つと、背中の羽に見える
const wings=()=>[-1,1].flatMap(s=>[wing(0,s),wing(1,s)]);
/* 大きなアリ。前が +x */
function ant(){const c=H('#6b5242'),sh=(u,v)=>tint(c,.8+.9*sm(.55,.95,v)),L=[...ball([-.3,.2,0],[.17,.115,.11],(u,v,p)=>sin(p[0]*70)>.86?H('#8a6a2a'):sh(u,v),{nu:26,nv:16,w:1.6}),...ball([-.1,.17,0],[.035,.05,.035],c),...ball([.05,.2,0],[.13,.066,.06],sh,{w:1.6}),...ball([.25,.24,0],[.095,.08,.085],sh,{w:1.6})];
  for(const s of[-1,1]){L.push(...ball([.29,.275,s*.068],[.022,.026,.018],H('#e9d25a'),{w:3}),...tube(t=>[.31+.05*t,.21-.03*t,s*(.035-.03*t+.03*sin(t*PI))],t=>.012*(1.2-t),H('#6a4022'),{w:2,nu:6}));L.push(...tube(t=>t<.45?[.32+.12*t,.3+.42*t,s*(.03+.2*t)]:[.374+.36*(t-.45),.489-.25*(t-.45),s*(.12+.12*(t-.45))],.007,c,{nv:18,nu:5,w:2}));
    [[.12,.24],[.04,.02],[-.03,-.26]].forEach(([x,d])=>L.push(...tube(t=>{const k=t<.4?t/.4:1,q=t<.4?0:(t-.4)/.6;return[x+d*.5*k+d*.9*q,.18+.15*k-.33*q**.9,s*(.04+.13*k+.15*q)]},t=>.013-.007*t,c,{nv:18,nu:6,w:2})))}return L}
const dragonfly=(c,r,k,id,col)=>{const L=[...ball([0,0,.05],[.022,.024,.04],col,{w:3}),...ball([.014,.008,.1],[.017,.018,.016],H('#e4d86a'),{w:3}),...ball([-.014,.008,.1],[.017,.018,.016],H('#e4d86a'),{w:3}),...rod([0,0,.02],[0,.01,-.3],.009,(u,v)=>sin(v*50)>.4?black:col,{nv:16,w:3})];
  for(const s of[-1,1])for(const[z,b]of[[.06,.22],[.03,-.16]])L.push(face((u,v)=>[s*(.015+.25*v),.02+.03*v,z+b*v*.35+(u-.5)*.062*sin(PI*Math.min(1,.12+v*.86))**.6],(u,v)=>(u*4%1)<.16||(v*11%1)<.12?H('#6f7f6a'):v>.86&&v<.93?black:H('#dfeee0'),{nu:4,nv:12,w:2.4}));return set(move(L,c,r,k),{kind:FLOAT,sway:id})};
function tall(){const L=[],R=rnd(31),g1=H('#27401c'),G=['#7fa23c','#a9b84a','#5c8a38','#c8c25a'].map(H);
  L.push(ground(bump,(u,v,p)=>tint(to(H('#1c2c14'),H('#3f5a24'),.5+.5*noise(p[0]*.5,p[2]*.6)),.85),{kind:GRASS,w:.4}));
  for(let i=0;i<900;i++){const a=R()*TAU,r=2.6*sqrt(R());L.push(blade(cos(a)*r-.15,sin(a)*r-.35,.12+.24*R(),.018+.014*R(),R()*TAU,.05+.12*R(),g1,G[floor(R()*4)]))}
  // 奥と両わきの高い草。まん中は、あとで人が立つので空ける
  for(let i=0;i<430;i++){const x=-2.3+4.2*R(),z=-2.2+3.1*R();if(z>-.62&&abs(x)<.78+.35*Math.max(0,z))continue;if(z>.35&&R()<.6)continue;L.push(blade(x,z,(z<-.6?1.1:.75)+.85*R(),.026+.022*R(),R()*TAU,.12+.4*R(),g1,G[floor(R()*4)],9))}
  for(let i=0;i<26;i++){const x=-2+3.6*R(),z=-1.9+1.1*R(),h=1.5+.5*R(),l=.1*(R()-.5);L.push(...tube(t=>[x+l*t*t,h*t,z],t=>.007-.003*t+(t>.84?.013*sin((t-.84)/.16*PI):0),(u,v)=>v>.84?H('#d9c98a'):H('#8c9a48'),{nv:24,nu:5,w:1.8,kind:GRASS,sway:(u,v)=>v*v*.9}))}
  L.push(...wings(),...move(ant(),[.72,.02,.28],[0,-2.62,0],.95));
  L.push(...dragonfly([-.86,1.42,.1],[.2,.9,.12],1.05,.2,H('#3f9a8a')),...dragonfly([1.06,1.72,-.3],[.15,-.7,-.1],.9,.6,H('#c0572e')),...dragonfly([-.5,.62,.5],[.1,2.2,.1],.75,.9,H('#4f7fd0')));
  L.push(cloud(.012,(u,v,R)=>{const k=floor(R()*26),a=k*2.4,r=.5+1.1*((k*.618)%1),q=.03*R();return[cos(a)*r+q*(R()-.5),.3+1.7*((k*.37)%1)+q*(R()-.5),sin(a)*r-.2+q*(R()-.5)]},H('#fff2a0'),FLOAT,1,.5),dust(.02,H('#f0e6a0')));return L}

const DISC={n:'Record',phone:1.42,c:'#1f5a96',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#a9d4ff',fl:0};
export const singer={
  name:'SZA',label:'#e7edf2',vinyl:'#2f7fd0',words:[],looks:[lighthouse,field,board,tall],
  at:[[-.14,.262,.38],[-.12,-.01,-.1],[.06,.20,.12],[0,0,.02]],ride:[0,0,1,0], // 姿の立つ場所と、台と一緒に揺れるか
  from:[-.45,0,0],lamp:LIGHT, // しぶきが上がる場所、灯台の灯
  sort:p=>floor((p[0]+4)/.16)*20+p[2], // 粒を横の位置の順に並べる。波の粒が、同じ場所の草になる
  // fx = 次の場面への移り方。0 盤が水に落ちて輪になる, 1 引き波のあとに草が生える, 2 大波が草原をのむ, 3 飛び込みのしぶきが草になる, 4 虫の群れになって盤に集まる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#24406e',cam:[[1.08,5.05,1.5,-.08]],key:1.05,amb:.36,sp:.5,rim:'#9fc0ff',fl:0},
   {n:'2017',fx:2,phone:1.36,c:'#54803f',cam:[[.47,3.35,1.25,.04]],key:1.05,amb:.32,sp:.12,rim:'#e9f0b0',fl:0},
   {n:'2022',fx:3,phone:1.3,c:'#173f70',cam:[[.62,4.35,2.35,-.1]],key:1.1,amb:.3,sp:.8,rim:'#bfe0ff',fl:0},
   {n:'2024',fx:4,phone:1.36,c:'#23605a',cam:[[1.16,4.4,1.25,.05]],key:1.05,amb:.32,sp:.2,rim:'#ffc46a',fl:0},
   {...DISC}]};
