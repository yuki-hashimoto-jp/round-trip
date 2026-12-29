// Zartmannだけの部分: 小物、色、場面。バイクが走ってきて、街ごと凍り、火でとける
import {hex,tint,mix,sm,rnd,TAU} from '../parts.js';
import {joint} from './figure.js';import {face,ball,box,tube,rod,lathe,move,set,cloud,DUST} from './stage.js';
const {sin,cos,abs,sqrt,hypot,floor,max,PI}=Math,H=hex,to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const BIKE=20,LEAF=21,ICE=22,DRIP=23,FIRE=24,FIRE2=26,BANNER=27,TRAIN=28,BIKE2=29,FIREARM=34,LIT=30,GLINT=31; // 動きは engine.js の pose
const GLOW=[330,330,330]; // まっ白は、影のつかない明かりになる
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.4+sqrt(R())*1.4;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.5);
const plate=(a,b,c,d,col,o)=>face((u,v)=>[0,1,2].map(i=>mix(mix(a[i],b[i],u),mix(c[i],d[i],u),v)),col,{nu:2,nv:2,...o}); // 4つの角でできた板
// 床。まわりは暗く消える
const ground=(rx,z0,z1,col,o)=>face((u,v)=>[(u-.5)*2*rx+.1,0,mix(z1,z0,v)],(u,v,p)=>tint(col(p[0],p[2]),1-sm(.45,1,hypot((u-.5)*2,max(0,(p[2]-z0)/(z1-z0)*1.0)))),{nu:70,nv:34,...o});

// ---- About: 斜めに沈んだ灰色の石の壁(2026年のツアーの舞台から)と、ギター、バスケットボール
function wall(){const L=[],S=[],R=rnd(9),G=H('#8d8c90');
  for(let r=0;r<8;r++){let x=-1.12-(r%2)*.16;while(x<1.75){const w=.3+.3*R(),h=.292,c=tint(to(G,H(R()>.5?'#a59f95':'#74767f'),R()*.8),.72+.4*R());
    S.push(...ball([x+w/2,r*h-.2,-.02+.05*R()],[w/2-.004,h/2-.004,.16],(u,v,p)=>tint(c,.88+.14*sin(p[0]*31+p[1]*17)*sin(p[1]*43-p[0]*9)),{e:.2,nu:20,nv:12,w:.9}));x+=w}}
  S.push(face((u,v)=>[mix(-1.1,1.85,u),mix(-.15,2.08,v),.07],H('#3b3a40'),{nu:8,nv:6,w:.4}));
  L.push(...move(S,[.12,0,-.62],[0,.05,-.085]));
  L.push(ground(1.75,-.7,1.05,(x,z)=>tint(H('#6d6a70'),.8+.2*sin(x*19+z*7)*sin(z*23-x*5)),{w:.5}));
  // ギター
  const W=[[0,0],[.03,.1],[.12,.178],[.28,.2],[.43,.162],[.56,.128],[.7,.139],[.84,.15],[.95,.105],[1,0]],wd=v=>{let i=0;while(i<W.length-2&&W[i+1][0]<v)i++;const k=(v-W[i][0])/(W[i+1][0]-W[i][0]);if(!i)return .1*sqrt(max(0,1-(1-k)**2));if(i===W.length-2)return .105*sqrt(max(0,1-k*k));const P=j=>W[Math.min(W.length-1,max(0,j))],sl=j=>(P(j+1)[1]-P(j-1)[1])/(P(j+1)[0]-P(j-1)[0]),h=P(i+1)[0]-P(i)[0],q=k*k,c=q*k,m0=i===1?1.1:sl(i),m1=i===W.length-3?-1.1:sl(i+1);return(2*c-3*q+1)*P(i)[1]+(c-2*q+k)*h*m0+(3*q-2*c)*P(i+1)[1]+(c-q)*h*m1};
  const g=[],wood=H('#d99a4a'),dark=H('#3a2014'),q=s=>face((u,v)=>[(u-.5)*2*wd(v),v*.52,s*.052],(u,v,p)=>{if(s<0)return H('#6d3a1c');const y=p[1]-.335,d=hypot(p[0],y);if(d<.047)return H('#140c08');if(d<.058)return H('#f2e3c4');if(abs(p[1]-.125)<.011&&abs(p[0])<.075)return dark;if(abs(u-.5)>.475||v<.02||v>.98)return H('#f0dcb4');return tint(to(wood,H('#8a4318'),sm(.24,.5,abs(u-.5))*.7),1+.05*sin(p[0]*260))},{nu:30,nv:44,w:3.4});
  g.push(q(1),q(-1));for(const s of[-1,1])g.push(face((u,v)=>[s*wd(v),v*.52,(u-.5)*.104],H('#7a4120'),{nu:2,nv:44,w:2}));
  g.push(...box([0,.68,.058],[.05,.62,.026],(u,v)=>dark,{nv:20,w:4}),...box([0,1.05,.05],[.078,.15,.022],H('#8a4a22'),{w:4}));
  for(let i=0;i<10;i++)g.push(...box([0,.5+.46*(1-Math.pow(.9,i))/(1-Math.pow(.9,10)),.073],[.05,.004,.004],H('#d8d4cc'),{w:4}));
  for(let i=0;i<6;i++)g.push(...rod([(i-2.5)*.0075,.125,.066],[(i-2.5)*.0072,.99,.078],.0011,H('#fff4dc'),{nu:3,w:9}));
  for(let i=0;i<3;i++)for(const s of[-1,1])g.push(...ball([s*.052,1.005+i*.042,.05],[.013,.009,.009],H('#e9e4da'),{nu:8,nv:6,w:4}));
  L.push(...move(g,[-.62,.0,-.06],[-.24,.16,.10],1.24));
  // ボール
  L.push(...ball([.82,.17,.3],.17,(u,v,p)=>{const x=(p[0]-.82)/.17,y=(p[1]-.17)/.17,z=(p[2]-.3)/.17,a=x*.8+y*.6,b=y*.8-x*.6;return abs(a)<.045||abs(b)<.045||abs(abs(z*.35+a)-.62)<.04?H('#26140c'):tint(H('#d9692a'),.92+.12*sin(u*300)*sin(v*170))},{nu:44,nv:28,w:4}));
  L.push(dust(.02,H('#d9d4cc')));return L}

// ---- 赤いオフロードバイク。左向き。車輪は別に回る
function bike(kind){const g=[],red=H('#dc2f20'),blk=H('#232228'),sil=H('#c9c8cc'),gun=H('#6b6a72'),o={kind,fix:1};
  [-.68,.68].forEach((x,i)=>{const w=[],r=.33;
    w.push(face((u,v)=>{const a=u*TAU,b=v*TAU,k=r-.052+.05*cos(b)+(cos(b)>.35&&floor(u*60)%2?.013:0);return[cos(a)*k,sin(a)*k,.05*sin(b)]},(u,v)=>cos(v*TAU)>.3?(floor(u*60)%2?H('#4a4850'):H('#1a191d')):H('#302e35'),{nu:60,nv:10,w:1.5}));
    w.push(face((u,v)=>{const a=u*TAU,b=v*TAU,k=.262+.014*cos(b);return[cos(a)*k,sin(a)*k,.026*sin(b)]},sil,{nu:48,nv:6,w:2.4}));
    for(let j=0;j<16;j++){const a=j/16*TAU;w.push(...rod([cos(a+.35)*.03,sin(a+.35)*.03,(j%2-.5)*.06],[cos(a)*.26,sin(a)*.26,0],.0028,sil,{nu:3,w:4}))}
    for(const s of[-1,1])w.push(face((u,v)=>{const a=u*TAU,k=mix(.075,i?.1:.12,v);return[cos(a)*k,sin(a)*k,s*.05]},(u,v)=>(u*24)%1<.25&&v>.3&&v<.8?blk:H('#a9a8ae'),{nu:24,nv:3,w:2}));
    w.push(...tube(t=>[0,0,(t-.5)*.15],.034,gun,{nu:12,w:2}));g.push(...set(move(w,[x,r,0]),{...o,sway:i?1:.5}))});
  const b=[],B=(...a)=>b.push(...a),pl=(P,wz,col,x)=>{ // 横から見た輪郭(上下の線)を、厚みのある板にする
    const at=(t,k)=>{const y=t*(P.length-1),i=Math.min(P.length-2,floor(y)),f=y-i,e=f*f*(3-2*f);return mix(P[i][k],P[i+1][k],k?e:f)};for(const s of[-1,1])b.push(face((u,v)=>[at(u,0),mix(at(u,1),at(u,2),v),s*wz*Math.pow(sin(PI*(.12+.76*v)),.6)*(P.w?P.w(u):1)],col,{nu:20,nv:8,w:2.4,...x}));
    for(const k of[1,2])b.push(face((u,v)=>[at(u,0),at(u,k),(v-.5)*2*wz*Math.pow(sin(PI*.12),.6)*(P.w?P.w(u):1)],col,{nu:20,nv:3,w:2,...x}))};
  // フロントフォーク、ハンドル
  for(const z of[-.085,.085]){B(...rod([-.68,.33,z],[-.52,.7,z],.021,H('#d8b25a'),{w:3}),...rod([-.52,.7,z],[-.42,.97,z],.027,sil,{w:3}))}
  B(...tube(t=>{const z=(t-.5)*.78;return[-.36+.1*Math.pow(abs(t-.5)*2,1.5),1.03+.06*sm(.1,.24,abs(z)),z]},.012,H('#3a3940'),{nv:24,w:3}));for(const s of[-1,1])B(...rod([-.29,1.09,s*.27],[-.26,1.09,s*.4],.02,blk,{w:3}),...rod([-.33,1.1,s*.2],[-.36,1.25,s*.27],.006,blk,{w:3}),...ball([-.36,1.28,s*.28],[.012,.035,.055],blk,{w:3}));
  // 前の泥よけ、ライトまわり
  pl([[-1.08,.72,.735],[-.86,.735,.765],[-.62,.75,.79],[-.44,.74,.77]],.075,red);pl([[-.62,.76,.96],[-.55,.76,1.04],[-.45,.8,1.06]],.12,red);
  B(...ball([-.605,.87,0],[.03,.06,.075],GLOW,{nu:16,nv:10,w:6}));
  // タンク、横の板、シート、後ろの泥よけ
  pl([[-.46,.66,.95],[-.3,.56,.99],[-.12,.66,.965],[.05,.76,.88]],.135,(u,v)=>v>.36&&v<.47&&u>.15?H('#f6efe8'):red);pl([[-.1,.84,.9],[.15,.79,.862],[.45,.8,.875],[.62,.83,.9]],.095,blk);pl([[.08,.62,.79],[.3,.66,.8],[.55,.77,.82],[.7,.83,.86]],.1,(u,v)=>u<.35?H('#f3ece4'):red);pl([[.55,.83,.88],[.78,.86,.895],[1.0,.88,.905]],.07,red);
  B(...ball([.98,.86,0],[.02,.025,.045],H('#ff5a3c'),{w:4}));
  // 骨組み、エンジン、マフラー
  const fr=H('#8f2a22');for(const z of[-.07,.07])B(...rod([-.42,.86,z],[-.3,.36,z],.018,blk,{w:2}),...rod([-.3,.36,z],[.12,.34,z],.018,blk,{w:2}),...rod([.12,.34,z],[.12,.74,z],.02,blk,{w:2}),...rod([.1,.4,z],[.68,.33,z*1.1],.024,gun,{w:2.6}),...rod([.12,.62,z],[.62,.82,z],.013,fr,{w:2}));
  B(...ball([-.06,.42,0],[.17,.13,.115],gun,{e:.6,w:2.4}),...tube(t=>[-.02,.42,(t-.5)*.29],.085,H('#9b9aa2'),{nu:18,nv:4,w:2}),...ball([-.02,.42,.145],[.078,.078,.012],H('#b8b7be'),{w:3}));
  for(let i=0;i<7;i++)B(...box([-.12-.012*i,.555+.024*i,0],[.17,.012,.17],i%2?H('#77767e'):sil,{w:3}));
  B(...tube(t=>{const a=[[-.2,.62],[-.33,.56],[-.3,.38],[-.1,.3],[.12,.4],[.35,.6]],y=t*5,i=Math.min(4,floor(y)),f=y-i,e=f*f*(3-2*f);return[mix(a[i][0],a[i+1][0],f),mix(a[i][1],a[i+1][1],e),.09+.05*t]},.017,H('#b98f63'),{nv:40,w:3}),...rod([.33,.59,.14],[.83,.76,.15],.044,sil,{nu:14,w:3}),...rod([.82,.757,.15],[.86,.77,.15],.03,blk,{w:3}));
  B(...rod([.3,.42,0],[.2,.68,0],.034,H('#e9b93a'),{w:2.5}),...rod([-.05,.31,.1],[.04,.31,.2],.012,sil,{w:3}),...rod([.05,.3,-.08],[.16,.01,-.25],.012,gun,{w:3}));
  g.push(...set(b,o));return g}

// ---- 2024: 夕方のベルリン。飾りの多い集合住宅、街路樹、石畳
function street(){const L=[],Z=-1.0,sand=H('#d2b26a'),hi=H('#f3dc9c'),lo=H('#8d6d34'),brick=H('#a8483a'),x0=-1.4,bay=.62,R=rnd(21);
  L.push(face((u,v)=>[mix(x0,x0+bay*5,u),2.85*v,Z],(u,v,p)=>{const y=p[1],b=(p[0]-x0)/bay,q=abs(b%1-.5);if(y<.8)return tint(sand,(y/.1)%1<.13?.42:.72+.08*sin(floor(y/.1)*5+floor(b*3)*3));if((floor(b)===1||floor(b)===3)&&q>.27)return(y/.13)%1<.5?brick:hi;return tint(sand,.92+.05*sin(p[0]*40)*sin(y*37))},{nu:110,nv:84}));
  const B=(c,s,col,o)=>L.push(...box(c,s,col,{w:1.2,...o}));
  for(const[y,d,h]of[[.8,.09,.05],[1.46,.05,.035],[2.12,.05,.035],[2.72,.15,.07]])B([x0+bay*2.5,y,Z+d/2],[bay*5+.06,h,d],hi);
  for(let i=0;i<34;i++)B([x0+.05+i*bay*5/34,2.65,Z+.05],[.035,.06,.09],hi);
  for(let i=0;i<5;i++){const x=x0+bay*(i+.5);for(const[y,h]of[[1.13,.4],[1.78,.4],[2.36,.36]]){
      L.push(plate([x-.11,y-h/2,Z+.012],[x+.11,y-h/2,Z+.012],[x-.11,y+h/2,Z+.012],[x+.11,y+h/2,Z+.012],(u,v)=>to(H('#1c1f22'),H('#f0c878'),sm(.35,1,v*.8+u*.35)*.55),{nv:5,nu:4,w:1.3}));
      for(const s of[-1,1])B([x+s*.125,y,Z+.02],[.032,h+.04,.045],hi);B([x,y,Z+.02],[.012,h,.02],hi);B([x,y+.07,Z+.02],[.22,.012,.02],hi);B([x,y-h/2-.02,Z+.035],[.32,.03,.07],hi);B([x,y+h/2+.035,Z+.035],[.33,.035,.07],hi);
      if(y<1.9)L.push(face((u,v)=>[x+(u-.5)*.32,y+h/2+.052+v*.075*sin(PI*u),Z+.05],to(sand,hi,.5),{nu:12,nv:2}))}
    // 1階: アーチの扉と窓
    if(i===3){L.push(face((u,v)=>{const a=u*PI;return v<.5?[x+cos(a)*.2*v*2,.46+sin(a)*.2*v*2,Z+.02]:[x+(u-.5)*.4,.46*(v-.5)*2,Z+.02]},(u,v)=>abs((v*8)%1-.5)<.06?H('#5a3a20'):H('#20140c'),{nu:14,nv:10}));L.push(face((u,v)=>{const a=u*PI,b=v*TAU;return[x+cos(a)*(.225+.028*cos(b)),.46+sin(a)*(.225+.028*cos(b)),Z+.03+.03*sin(b)]},hi,{nu:20,nv:6,w:1.6}));for(const s of[-1,1])B([x+s*.225,.23,Z+.03],[.05,.46,.06],hi)}
    else{L.push(plate([x-.12,.24,Z+.012],[x+.12,.24,Z+.012],[x-.12,.62,Z+.012],[x+.12,.62,Z+.012],H('#241d16'),{w:1}));for(const s of[-1,1])B([x+s*.135,.43,Z+.02],[.03,.42,.05],to(sand,hi,.4));B([x,.655,Z+.03],[.33,.04,.07],hi)}}
  // バルコニー
  const bx=x0+bay*3.5;B([bx,.84,Z+.15],[bay*1.9,.04,.3],hi);B([bx,1.06,Z+.28],[bay*1.9,.025,.04],hi);for(let i=0;i<22;i++)L.push(...lathe([bx-bay*.93+i*bay*1.86/21,.86,Z+.28],[[.007,0],[.017,.06],[.008,.13],[.011,.19]],hi,{nu:7,w:1.6}));
  L.push(ground(1.9,-1.0,1.1,(x,z)=>{const r=floor(z*13),c=(x*11+(r%2)*.5+40)%1;return(z*13+40)%1<.16||c<.13?H('#4f4128'):tint(H('#b3955a'),.75+.3*abs(sin(r*7.3+floor(x*11+(r%2)*.5)*3.1)))},{w:.9,nu:90,nv:44}));
  // 街灯
  L.push(...tube(t=>[-1.02+.0*t-.38*sm(.75,1,t),2.05*Math.min(1,t*1.12)+.07*sm(.8,1,t),-.62],.016,H('#7f8078'),{nv:26,w:1.4}),...ball([-1.45,2.11,-.62],[.1,.02,.035],H('#e8e4d0'),{w:2}));
  // 街路樹。葉は1枚ずつ
  const tree=(x,z,k)=>{L.push(...tube(t=>[x+.05*sin(t*3)*k,1.5*t,z],t=>.05-.022*t,H('#5b4328'),{w:1.4}))},leaf=(cx,cy,cz,rx,ry,rz,n)=>{for(let i=0;i<n;i++){const a=R()*TAU,b=Math.acos(2*R()-1),q=Math.cbrt(.25+.75*R()),c=[cx+rx*q*sin(b)*cos(a),cy+ry*q*cos(b),cz+rz*q*sin(b)*sin(a)],s=.028+.03*R(),g=R()*TAU,h=R()*2-1,sun=sm(-1,.8,cos(b)-.35*cos(a)),co=to(H('#4d6a22'),H(R()>.6?'#e0d85a':'#a9c23e'),sun*(.55+.45*R())),A=[cos(g)*s,h*s*.6,sin(g)*s],D=[-sin(g)*s*.4,s*.9,cos(g)*s*.6];
    L.push(plate(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>c.map((z,j)=>z+u*A[j]*.62+v*D[j])),co,{nu:1,nv:1,kind:LEAF,sway:R(),w:1.1}))}};
  tree(-1.34,-.45,1);leaf(-1.34,1.75,-.45,.46,.72,.36,420);leaf(-1.4,1.05,-.4,.3,.3,.25,110);
  tree(1.66,-.4,-1);leaf(1.5,2.2,-.35,.72,.5,.4,430);leaf(1.72,1.6,-.35,.3,.36,.3,150);
  L.push(...bike(BIKE),dust(.015,H('#ffe2a0')));return L}

// ---- 2025: 夜の高架下。氷に閉じこめられたバイクが、火でとけていく
function night(){const L=[],Z=-1.15,iron=H('#3d4a48'),ir2=H('#6d7a72'),R=rnd(31),B=(c,s,col,o)=>L.push(...box(c,s,col,{w:.7,...o}));
  B([1.05,1.66,Z],[4.5,.05,.62],iron);B([1.05,1.78,Z+.3],[4.5,.05,.05],ir2);B([1.05,1.55,Z+.3],[4.5,.05,.05],ir2);for(let i=0;i<23;i++){const x=-1.19+i*.19;L.push(...rod([x,1.55,Z+.31],[x+.095,1.78,Z+.31],.009,ir2,{nu:4,w:1}),...rod([x+.19,1.55,Z+.31],[x+.095,1.78,Z+.31],.009,ir2,{nu:4,w:1}))}
  for(const x of[-.68,.88,2.25]){L.push(...tube(t=>[x,1.55*t,Z+.26],t=>.045+.03*(1-sm(0,.08,t))+.03*sm(.9,1,t),iron,{nu:12,nv:26,w:1.2}));for(const s of[-1,1])L.push(...tube(t=>[x+s*(.42*(1-cos(t*PI/2))),1.18+.36*sin(t*PI/2),Z+.28],.02,ir2,{nu:6,w:1.1}))}
  // 奥の建物の窓あかり
  for(let i=0;i<13;i++)for(let j=0;j<4;j++){const x=-1.25+i*.4,y=.3+j*.36;L.push(plate(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>[x+u*.075,y+v*.11,Z-.75]),R()>.62?to(H('#c8662a'),H('#f0b060'),R()):H('#1c151d'),{nu:1,nv:1,w:.6,kind:LIT}))}
  // 黄色い地下鉄
  const T=[];T.push(...box([0,2.02,Z],[3.3,.46,.44],(u,v)=>v<.2?H('#8a6a12'):H('#e8b91e'),{nv:6,w:.7}));T.push(face((u,v)=>[(u-.5)*3.3,2.25+.06*sin(v*PI),Z+(v-.5)*.44],H('#8d8f90'),{nu:4,nv:6,w:.5}));
  for(let i=0;i<11;i++)T.push(plate(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>[-1.5+i*.3+u*.105,2.09+v*.085,Z+.226]),GLOW,{nu:1,nv:1,w:2}));for(const x of[-.55,.55])T.push(plate(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([u,v])=>[x+u*.008,2.02+v*.21,Z+.224]),H('#3a2f10'),{nu:1,nv:1,w:1}));
  L.push(...set(T,{kind:TRAIN}));
  L.push(...bike(BIKE2));
  // 氷の表面。角ばった形に、割れ目の線
  const cr=(a,b)=>abs(sin(a*7.1+3*sin(b*5.3)))<.05||abs(sin(b*8.7+2.4*sin(a*4.1)))<.045;
  L.push(cloud(.22,(u,v,Q)=>{const s=Q(),X=1.22,D=.5,Y=1.42;let p,n;if(s<.74){const f=Q()<.62?1:-1;p=[(u-.5)*2*X,v*Y,f*D];n=[0,.1,f]}else if(s<.88){const f=Q()<.5?1:-1;p=[f*X,v*Y,(u-.5)*2*D];n=[f,.1,0]}else{p=[(u-.5)*2*X,Y,(v-.5)*2*D];n=[0,1,0]}
      if(Q()<.16){const e=floor(Q()*3);if(e===0)p=[(Q()<.5?-1:1)*X,Q()*Y,(Q()<.5?-1:1)*D];else if(e===1)p=[(Q()*2-1)*X,Y,(Q()<.5?-1:1)*D];else p=[(Q()<.5?-1:1)*X,Y,(Q()*2-1)*D]}
      const w=1-.05*sin(p[1]*4+p[0]*3)-.07*p[1]/Y;p[0]*=w;p[2]*=w;p[1]+=.05*sin(p[0]*4)*(p[1]/Y);p.n=n;p.w=Q();return p},(u,r)=>r>.55?H('#7fa6c9'):r>.12?H('#b9d8ee'):H('#f2fbff'),ICE,.8));
  L.push(cloud(.012,(u,v,Q)=>{const f=Q()<.5?1:-1,p=[(Q()-.5)*2.3,.6+.4*Q(),f*.5];p.w=Q();return p},H('#d8f0ff'),DRIP,1.1));
  // 火と、道に映った火。p は炎1つの中の位置、w は炎の番号
  const fl=(n,kind,z)=>cloud(n,(u,v,Q)=>{const i=1+floor(Q()*5),a=Q()*TAU,r=sqrt(Q())*.17,p=[cos(a)*r,Q(),sin(a)*r];p.w=i/10;return p},GLOW,kind,z);L.push(fl(.09,FIRE,1),fl(.04,FIRE2,.9));
  // 右腕(画面の左)の火。肩の下から手首まで
  const A=[joint(2,'upperarm01.R'),joint(2,'lowerarm01.R'),joint(2,'wrist.R')];L.push(cloud(.055,(u,v,Q)=>{const s=.35+1.6*Q(),i=s<1?0:1,k=s-i,a=Q()*TAU,r=.072,p=[0,1,2].map(q=>mix(A[i][q],A[i+1][q],k));p[0]+=cos(a)*r;p[2]+=sin(a)*r;p.w=Q();return p},GLOW,FIREARM,.9));
  // ぬれた道と、灯りの映りこみ
  L.push(cloud(.09,(u,v,Q)=>{const a=Q()*TAU,r=sqrt(Q());return Object.assign([cos(a)*r*2.1+.1,.002*Q(),sin(a)*r*1.15],{n:[.2*(Q()-.5),1,.2*(Q()-.5)]})},(u,r)=>tint(H('#5a4260'),.35+.8*r),12,.7));
  L.push(cloud(.05,(u,v,Q)=>{const i=floor(Q()*9);return[-2.1+i*.53+(Q()-.5)*.1,-.03-1.15*Q()**1.5,-.55]},(u,r)=>tint(to(H('#c8662a'),H('#8a3a5a'),r),.55),GLINT,.7));
  L.push(dust(.012,H('#ffb070')));return L}

// ---- 2026: 建物の壁いっぱいの白い幕と、赤い文字。文字は四角い板を組んだ自作の形
const a=.34,b=.17,r=(x,y,X,Y)=>[x,X,x,X,y,Y],LF=r(0,0,a,1),RT=r(1-a,0,1,1),TP=r(0,1-b,1,1),BT=r(0,0,1,b),MD=r(0,.42,1,.42+b),MID=r(.33,0,.67,1);
const ABC={E:[LF,TP,BT,r(0,.42,.85,.42+b)],I:[MID],S:[TP,BT,MD,r(0,.5,a,1),r(1-a,0,1,.5)],T:[TP,MID],D:[LF,r(0,1-b,.88,1),r(0,0,.88,b),r(1-a,.06,1,.94)],U:[LF,RT,BT],'Ü':[r(0,0,a,.8),r(1-a,0,1,.8),BT,r(.04,.87,.38,1),r(.62,.87,.96,1)],B:[LF,r(0,1-b,.9,1),r(0,0,.9,b),r(0,.42,.9,.42+b),r(1-a,.05,1,.46),r(1-a,.55,1,.95)],R:[LF,TP,MD,r(1-a,.42,1,1),[1-a,1,.42,.76,0,.42]],H:[LF,RT,MD],A:[LF,RT,TP,r(0,.32,1,.32+b)],P:[LF,TP,r(0,.38,1,.38+b),r(1-a,.38,1,1)],N:[LF,RT,[1-a,1,0,a,0,1]],O:[LF,RT,TP,BT],C:[LF,TP,BT,r(1-a,0,1,.33),r(1-a,.67,1,1)],W:[LF,RT,BT,r(.4,0,.6,.72)],'?':[TP,r(1-a,.5,1,1),r(0,.7,a,1),r(.33,.42,1,.42+b),r(.33,.25,.67,.5),r(.33,0,.67,.16)]};
function banner(){const L=[],Z=-1.0,wallC=H('#b9aa8c'),R=rnd(41),B=(c,s,col,o)=>L.push(...box(c,s,col,{w:.9,...o})),red=H('#d8222a');
  L.push(face((u,v)=>[mix(-1.12,1.22,u),2.72*v,Z],(u,v,p)=>{const n=sin(p[0]*5+2*sin(p[1]*3))*sin(p[1]*4.3-p[0]*2);return n>.55?((p[1]/.05)%1<.2?H('#77655a'):H('#9a6350')):tint(wallC,.78+.14*n+.05*sin(p[0]*50)*sin(p[1]*44))},{nu:70,nv:80,w:.8}));
  B([.05,2.75,Z-.04],[2.44,.05,.16],H('#5c5a58'));B([.55,2.86,Z-.15],[.3,.22,.2],H('#8a5a48'));
  // 左へ続く古い正面
  L.push(face((u,v)=>[mix(-1.12,-1.62,u),2.72*v,mix(Z,Z-2.2,u)],(u,v)=>{const c=(u*6)%1,d=(v*4.4)%1;return v>.2&&c>.3&&c<.72&&d>.22&&d<.8?H('#2b2a2c'):(d<.06?H('#efe4c8'):H('#a99a7c'))},{nu:60,nv:60,w:.9}));
  // 幕と文字
  const at=(x,y,z=0)=>[x*cos(.03)-y*sin(.03)+.05,1.62+x*sin(.03)+y*cos(.03),Z+.07+z],hold=(x,y)=>max(0,1-Math.pow(max(abs(x)/.96,abs(y)/1.02),4));
  L.push(face((u,v)=>at((u-.5)*1.92,(v-.5)*2.04),(u,v)=>u<.012||u>.988||v<.01||v>.99?H('#c9c6c2'):tint(H('#efedea'),.9+.07*sin(u*9+v*4)),{nu:44,nv:44,kind:BANNER,sway:(u,v)=>hold((u-.5)*1.92,(v-.5)*2.04),w:1.05}));
  ['WEISST DU','ÜBERHAUPT','NOCH WER','ICH BIN?'].forEach((t,j)=>{const wd=[...t].map(c=>c===' '?.09:c==='I'?.08:c==='W'?.205:.158),x0=-.82+[.0,.04,.12,.3][j];let x=x0;const h=.375,y=.93-(j+1)*h-j*.085;
    [...t].forEach((c,i)=>{const w=wd[i],X=x;for(const[p,q,P,Q,y0,y1]of ABC[c]||[]){const e=c==='I'?v=>(v-.33)/.34:v=>v;L.push(face((u,v)=>at(X+w*mix(mix(e(p),e(q),u),mix(e(P),e(Q),u),v),y+h*mix(y0,y1,v),.008),red,{nu:3,nv:4,kind:BANNER,sway:(u,v)=>hold(X+w*.5,y+h*mix(y0,y1,v)),w:2.6}))}x+=w+.026})});
  // 足場
  const pole=H('#a9adb0');for(const x of[1.34,1.66])for(const z of[Z+.02,Z+.36])L.push(...rod([x,0,z],[x,2.95,z],.013,pole,{nu:6,nv:8,w:1.6}));for(let i=1;i<6;i++){const y=i*.52;B([1.5,y,Z+.19],[.42,.018,.36],H('#8a7250'));for(const z of[Z+.02,Z+.36])L.push(...rod([1.26,y+.24,z],[1.74,y+.24,z],.009,pole,{nu:5,w:1.6}));L.push(...rod([1.34,y-.5,Z+.36],[1.66,y,Z+.36],.008,pole,{nu:5,w:1.6}))}
  // 板の囲いと、深い緑のシート
  for(let i=0;i<30;i++){const x=-1.62+i*.112,h=.36+.05*R();B([x,h/2,-.52],[.1,h,.015],tint(H('#6b5a48'),.6+.6*R()))}
  L.push(face((u,v)=>[mix(.42,1.55,u),.44*v+.02*sin(u*14)*v,-.47+.035*sin(u*23+v*3)*(1-.6*v)],(u,v)=>tint(H('#2c5146'),.75+.45*sin(u*23+v*3)),{nu:40,nv:8,w:1.6}));
  // ぬれた地面。幕の赤がうっすら映る
  L.push(ground(1.8,-.95,1.05,(x,z)=>{const w=sin(x*3+1.5*sin(z*4))*sin(z*5-x);return w>.25?H('#8d9096'):tint(H('#55565c'),.8+.25*sin(x*31+z*11)*sin(z*37))},{w:.55}));
  L.push(cloud(.03,()=>{const x=(R()-.5)*1.5;return[x,-.05-1.1*R()**1.4,-.45]},(u,q)=>tint(red,.35+.25*q),GLINT,.7),dust(.015,H('#dfe3e8')));return L}

const DISC={n:'Record',phone:1.42,c:'#8f7434',cam:[[1,3.95,1.45,0]],key:1,amb:.22,sp:1.1,rim:'#ffe0a0',fl:0};
export const singer={
  name:'Zartmann',label:'#d8301f',vinyl:'#d8bc78',words:[],looks:[wall,street,night,banner],from:[0,0,0],
  // fx = 次の場面への移り方。0 石積み, 1 バイクが走りぬける, 2 凍って割れる, 3 とけて流れる, 4 床で盤になって起き上がる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#55535f',cam:[[1.08,4.5,1.35,.14]],key:1,amb:.24,sp:.2,rim:'#cfd4ea'},
   {n:'2024',fx:2,phone:1.42,c:'#a97a2e',cam:[[1.1,4.75,1.3,-.10]],key:1.02,amb:.34,sp:.25,rim:'#ffd488'},
   {n:'2025',fx:3,phone:1.42,c:'#5a2a3c',cam:[[1.0,4.85,1.4,.10]],key:.62,amb:.2,sp:.8,rim:'#ff9a5a',fl:0},
   {n:'2026',fx:4,phone:1.42,c:'#6f757d',cam:[[1.3,5.15,1.15,-.06]],key:.92,amb:.4,sp:.2,rim:'#e6ecf4'},
   {...DISC}]};
