// Noah Kahanだけの部分: 1本の木が、夏、色とりどりの秋、葉の落ちたあと、雪の冬を通っていく
import {hex as H,tint,mix,clamp,sm,rnd,unit,cross,add,TAU} from '../parts.js';
import {joint,front} from './figure.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,solid,STILL,LEAF,FALLEN,FLAKE,LAMP,SNOW,POP,BRANCH,GRASS} from './stage.js';
const {sin,cos,abs,sqrt,floor,hypot,PI}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),pick=(L,r)=>L[Math.min(L.length-1,floor(r*L.length))];
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const grain=(c,k=60)=>(u,v,p)=>tint(c,.82+.2*sin((p[0]+p[1]*.7+p[2])*k+3*sin(p[1]*9)));
const cream=H('#efe6d2'),white=H('#f3f6fa');

// ---- 木。まん中(x=0)は人が立つ場所なので、幹は右奥に立ち、枝が頭の上へのびる
const ROOT=[.84,0,-.66],near=p=>p[0]<.60&&p[2]>-.40&&p[1]<2.0||p[0]<.35&&p[1]<1.9; // near=人のまわり。枝を出さない
const wood=(()=>{const R=rnd(12),S=[],LEN=[.66,.44,.37,.29,.21,.15,.10],RAD=[.082,.052,.034,.021,.0125,.0075,.0045];
  const grow=(p,d,k,sc)=>{const l=LEN[k]*sc*(.85+.3*R()),b=[(R()-.5)*.5,.16+.1*R(),(R()-.5)*.4],P=t=>[0,1,2].map(i=>p[i]+d[i]*l*t+b[i]*l*t*t*.5),e=P(1);if(k&&(near(e)||near(P(.5))))return;const D=unit([0,1,2].map(i=>d[i]+b[i]));S.push({P,k,r0:RAD[k],r1:RAD[Math.min(6,k+1)]*(k===6?.5:1)});if(k===6)return;
    const m=k===0?4:k<3?3:R()<.6?3:2,ph=R()*TAU,x=unit(cross(D,abs(D[1])>.9?[1,0,0]:[0,1,0])),y=cross(D,x);
    for(let i=0;i<m;i++){const a=ph+i/m*TAU+(R()-.5)*.6,q=(i===0?.25:.62)+.3*R(),t=i===0||k===0?1:.62+.38*R(),n=unit([0,1,2].map(j=>D[j]*cos(q)+(x[j]*cos(a)+y[j]*sin(a))*sin(q)+(j===0?-.10:j===1?.10:0)));grow(P(t),n,k+1,i===0?1:.93)}};
  grow(ROOT,unit([-.13,1,-.02]),0,1);return S})();
const bark=(u,v,p)=>tint(H('#8d7a68'),.72+.3*sin(u*38+3*sin(p[1]*14))+.12*noise(p[0]*3,p[1]*3));
function stay(){const L=[];for(const{P,k,r0,r1}of wood)L.push(...tube(P,t=>mix(r0,r1,t)*(k===0?1+.55*Math.pow(1-t,6):1),bark,{kind:BRANCH,nu:k<2?14:k<4?8:5,nv:k<2?12:k<4?6:3,size:[1,.95,.8,.62,.5,.42,.36][k],w:[1,1.1,1.4,2,2.8,3.6,4.4][k]}));
  for(let i=0;i<6;i++){const a=i/6*TAU+.4;L.push(...tube(t=>[ROOT[0]+cos(a)*(.05+.2*t),.07*(1-t)*(1-t),ROOT[2]+sin(a)*(.05+.2*t)],t=>.03*(1-t)+.004,bark,{kind:BRANCH,nv:6,nu:7}))}
  return{share:.24,faces:L,tone:(k,c,n)=>k===3?to(c,white,sm(.15,.6,n[1])):k===1?tint(c,.92):c}}

// ---- 葉。同じ粒が、夏の葉 → 色とりどりの葉 → 地面の落ち葉 → 雪になる
const twigs=wood.filter(s=>s.k>=5);
const GREEN=['#4f7a35','#64913f','#7ea84b','#3e662e','#93b659'].map(H),BUSY=['#ffd42e','#e23b26','#f07a2a','#1f8f8a','#6b3a8c','#3f9fc8'].map(H),DULL=['#8a5a30','#a3703a','#6e4a2c','#b58a4a','#7d4a2a','#594233'].map(H);
const Q=5;
function leaves(k,m){const R=rnd(31),out=[];
  for(let i=0;i<m;i+=Q){const s=twigs[floor(R()*twigs.length)],c=add(s.P(R()),unit([R()-.5,R()-.5,R()-.5]),.05*R()+.012),a=unit([R()-.5,R()*.6-.45,R()-.5]),b=unit(cross(a,[R()-.5,1,R()-.5])),n=cross(a,b),id=floor(R()*254)/255,hue=R(),tn=.78+.4*R(),far=R(),an=R()*TAU,L=.021+.010*R(),stick=R()<.022;
    // 色は場所で大きくまとまる。赤い空、黄色い光、青緑の森
    const zone=clamp(.5+.62*noise(c[0]*.22+.3,c[1]*.26,c[2]*.2)+(hue-.5)*.42,0,.999);
    const r=.15+1.42*sqrt(far),g=[.12+cos(an)*r,.010+.02*R(),-.15+sin(an)*r*.85],ga=unit([cos(hue*40),.25*(tn-1),sin(hue*40)]),gb=unit(cross(ga,[.2*(far-.5),1,.3*(tn-1)]));
    for(let j=0;j<Q&&i+j<m;j++){const t=(j/(Q-1)-.5)*2,w=(j%2?1:-1)*(1-t*t)*.55,at=(o,a,b)=>[0,1,2].map(e=>o[e]+a[e]*t*L+b[e]*w*L);
      if(k===0)out.push([at(c,a,b),n,tint(pick(GREEN,hue),tn),LEAF,1.75,id]);
      else if(k===1)out.push([at(c,a,b),n,tint(pick(BUSY,zone),tn),LEAF,1.95,id]);
      else if(k===2)out.push(stick?[at(c,a,b),n,tint(pick(DULL,hue),tn),LEAF,1.6,1]:[at(g,ga,gb),[0,1,0],tint(pick(DULL,hue),tn*1.05),FALLEN,1.55,id]);
      else{const z=(i*.618+j*.21)%1;
        if(z<.42){const s=wood[floor(R()*wood.length)],t=R(),p=s.P(t);out.push([[p[0]+(R()-.5)*s.r0,p[1]+mix(s.r0,s.r1,t)+.004+.008*R(),p[2]+(R()-.5)*s.r0],[0,1,0],white,BRANCH,s.k<4?.8:.5,0])}
        else if(z<.62)out.push([[-.95+R()*2.6,R()*2.6,-1.3+R()*1.9],[0,.6,.8],white,FLAKE,.7+1.0*R()*R(),R()]);
        else{const a=R()*TAU,r=1.45*sqrt(R());const x=.05+cos(a)*r,y=-.2+sin(a)*r*.9;out.push([[x,drift(x,y)+.004,y],[0,1,0],white,SNOW,.8,.5])}}}}
  return out}

const DISC_R=1.55;
const ground=(col,h=()=>0,o)=>face((u,v)=>{const a=u*TAU,r=DISC_R*v*(1+.05*sin(a*5)+.03*sin(a*11)),x=.05+cos(a)*r,z=-.2+sin(a)*r*.9;return[x,h(x,z)*(1-v**6),z]},(u,v,p)=>tint(col(u,v,p),1-.86*sm(.45,1,v)),{nu:56,nv:18,w:.55,size:1.05,...o});
const tufts=(share,c1,c2,ht)=>cloud(share,(u,v,R)=>{const a=R()*TAU,r=1.5*sqrt(R()),h=ht*(.4+R()),p=[.05+cos(a)*r+.02*h,h*v,-.2+sin(a)*r*.9];p.col=tint(to(c1,c2,v),(1-.8*sm(.7,1.5,r))*(.7+.5*R()));p.sway=v;p.n=[0,.8,.6];return p},c1,GRASS,.5);

/* アコースティックギター(hozier/page の部品を、明るい表板にしたもの) */
function guitar(top=H('#dfae66'),side=H('#7a4526')){
  const pts=[[0,.02],[.06,.13],[.2,.195],[.36,.19],[.54,.128],[.62,.122],[.78,.146],[.92,.12],[1,.02]],wd=v=>{for(let i=1;i<pts.length;i++)if(v<=pts[i][0]){const k=(v-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return mix(pts[i-1][1],pts[i][1],k*k*(3-2*k))}return .02},L=.49;
  const col=(u,v)=>{const d=hypot((u*2-1)*wd(v),(v-.63)*L);return d<.047?H('#120c0a'):d<.056?H('#f0dcae'):d<.062?H('#3a2113'):abs(abs(u*2-1)-.97)<.03?H('#2c1810'):tint(top,.9+.12*sin(u*70))};
  const g=[face((u,v)=>[(u*2-1)*wd(v),v*L,.05],col,{nu:22,nv:36,w:2.4,size:.8}),face((u,v)=>[(u*2-1)*wd(v),v*L,-.05],side,{nu:8,nv:24}),...[-1,1].map(s=>face((u,v)=>[s*wd(v),v*L,(u-.5)*.1],side,{nu:2,nv:30}))];
  const neck=(u,v,p)=>abs(((1-(1-(p[1]-.40)/.45)**1.35)*17)%1-.5)>.42?H('#cfc4a8'):H('#3a261b');
  g.push(...set(box([0,.63,.052],[.052,.46,.02],neck),{nv:40,w:2,size:.7}),...box([0,.93,.045],[.075,.15,.018],H('#4a2d22')),...box([0,.115,.056],[.14,.022,.014],H('#24150f')));
  for(let i=0;i<6;i++){const x=(i-2.5)*.0085;g.push(...rod([x,.115,.068],[x*.8,.88,.068],.0011,H('#f4ead2'),{w:5,nu:4,size:.4}),...ball([(i%2?1:-1)*.05,.885+(i>>1)*.04,.045],[.012,.009,.009],H('#d39a45'),{nu:8,nv:6,w:2}))}
  return g}

// 2026年に抱えているエレキギター。胴は中が空洞の形で、f字の穴がある。ロゴは入れない
function electric(){const pts=[[0,.02],[.05,.12],[.18,.185],[.34,.18],[.50,.125],[.60,.118],[.76,.140],[.90,.115],[1,.03]],wd=v=>{for(let i=1;i<pts.length;i++)if(v<=pts[i][0]){const k=(v-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return mix(pts[i-1][1],pts[i][1],k*k*(3-2*k))}return .03},L=.45;
  const top=(u,v)=>{const x=(u*2-1)*wd(v),y=v*L,ed=Math.min(1-abs(u*2-1),v*3.2,(1-v)*3.2);if(ed<.045)return H('#efe2c0');const fx=abs(x)-.092-.012*sin((v-.42)*16);if(abs(fx)<.007&&abs(v-.42)<.17)return H('#120a08');if(abs(x)<.040&&(abs(y-.165)<.014||abs(y-.285)<.014))return H('#d8d3c6');if(abs(x)<.045&&abs(y-.115)<.007)return H('#c9a24e');return to(H('#4a1a10'),H('#e2963a'),sm(.05,.62,ed))};
  const g=[face((u,v)=>[(u*2-1)*wd(v),v*L,.028+.012*cos((u-.5)*3)],top,{nu:24,nv:40,w:3,size:.75}),face((u,v)=>[(u*2-1)*wd(v),v*L,-.028],H('#5a2415'),{nu:8,nv:24,w:1.4}),...[-1,1].map(s=>face((u,v)=>[s*wd(v),v*L,(u-.5)*.06],H('#6a2c18'),{nu:2,nv:30,w:1.6}))];
  g.push(...set(box([0,.62,.036],[.046,.44,.022],(u,v,p)=>abs((p[1]*23)%1-.5)>.42?H('#d8cfb4'):H('#2c1a12')),{nv:40,w:3,size:.65}),...box([0,.895,.030],[.072,.13,.018],H('#2a1712'),{w:2}));
  for(let i=0;i<6;i++){const x=(i-2.5)*.0075;g.push(...rod([x,.115,.052],[x*.8,.85,.052],.001,H('#f4ead2'),{w:5,nu:4,size:.35}),...ball([(i%2?1:-1)*.047,.855+(i>>1)*.036,.03],[.011,.008,.008],H('#d9c48a'),{nu:8,nv:6,w:2}))}
  return g}
function held(k,lift){const R=joint(k,'finger3-1.R'),F=joint(k,'finger3-1.L'),f=front(k),y=unit(add(F,R,-1)),d=y[0]*f[0]+y[1]*f[1]+y[2]*f[2],z=unit(add([f[0]*.4,.05,f[2]*.4+.6],y,-(f[0]*.4*y[0]+.05*y[1]+(f[2]*.4+.6)*y[2]))),x=cross(y,z);
  // 右手が弦の上、左手がネックの先に来る場所
  const o=add(add(add(R,y,-.25),z,-.045),x,0),at=([a,b,c])=>[0,1,2].map(i=>o[i]+x[i]*a+y[i]*b+z[i]*c+(i===1?lift:0));
  const L=electric().map(q=>({...q,f:(u,v)=>at(q.f(u,v))}));
  // 肩ひも
  const A=at([0,.0,-.01]),B=at([.02,.44,-.02]),hd=joint(k,'head'),S1=[hd[0]+.13,hd[1]-.10+lift,hd[2]+.02];L.push(face((u,v)=>{const p=[0,1,2].map(i=>(1-v)*(1-v)*B[i]+2*v*(1-v)*((B[i]+S1[i])/2+(i===2?.10:0))+v*v*S1[i]);return[p[0]+(u-.5)*.045,p[1]+(u-.5)*.02,p[2]+.02]},H('#3a261b'),{nu:3,nv:16,w:2,size:.7}));
  return L}

// ---- 概要: 夏。木を育てる農場。列にならんだ小さな針葉樹と、幹に立てかけたギター
function farm(){const L=[],g1=H('#33532f'),g2=H('#6f9a55');
  L.push(ground((u,v,p)=>to(H('#4c6b34'),H('#7f9a4c'),.5+.5*noise(p[0]*.7,p[2]*.9))),tufts(.05,H('#3c5a2a'),H('#a5bf62'),.055));
  const fir=(x,z,h)=>{const T=7;for(let i=0;i<T;i++){const k=i/T,y=h*(.10+.90*k),r=h*.30*(1-k*.93),dh=h*.24;L.push(face((u,v)=>{const a=u*TAU+i,q=r*v*(1+.13*sin(a*9+i*2)*v);return[x+cos(a)*q,y+dh*(1-v)-.02*sin(a*9+i*2)*v,z+sin(a)*q]},(u,v,p)=>tint(to(g1,g2,v**3),.85+.25*noise(p[0]*6,p[1]*6,p[2]*6)),{nu:22,nv:4,w:1.1}))}L.push(...rod([x,0,z],[x,h*.2,z],.016,H('#5a4030')))};
  const R=rnd(6);for(let r=0;r<3;r++)for(let i=0;i<4+r;i++){const x=-1.05+(i+(r%2)*.45)*(.37+r*.02),z=-.35-r*.42;if(x<.62||z<-1.)fir(x,z,(.36+.15*r)*(.88+.24*R()))}
  L.push(...move(guitar(),[.60,.03,-.28],[-.27,-.12,-.13],1.02));return L}

// ---- 2019: 頭の上に広がる、切り絵の景色。奥の紙から順にせり上がる
function busy(){const L=[],Y=H('#ffd42e'),R1=H('#e23b26'),O=H('#f07a2a'),B=H('#2f86c2'),T1=H('#1f8f8a'),P=H('#6b3a8c'),N=H('#1c3358'),G=H('#1d5f56');
  L.push(ground((u,v,p)=>{const q=noise(p[0]*.35,p[2]*.5)*3;return tint(Y,abs(q-Math.round(q))<.07?.6:.74+.12*Math.round(q))}));
  // 紙1枚: 上の線の形 top(x)、ふちは明るい紙の切り口
  const paper=(z,top,col,id,x0=-1.3,x1=1.3)=>{const tp=x=>top(x)*Math.pow(Math.max(0,1-abs((x-x0)/(x1-x0)*2-1)**5),.5);L.push(face((u,v)=>{const x=mix(x0,x1,u);return[x,tp(x)*v,z+.10*x*x]},(u,v,p)=>{const d=tp(mix(x0,x1,u))*(1-v);return d<.018?tint(to(typeof col==='function'?col(p,d):col,cream,.45),1.05):typeof col==='function'?col(p,d):col},{kind:POP,sway:id,nu:110,nv:16,w:1.15}))};
  const dome=(x,c=0,w=1.35)=>sqrt(Math.max(0,1-((x-c)/w)**2)),tri=(x,f,ph)=>abs(((x*f+ph)%1+1)%1*2-1);
  // 太陽と光のすじ
  L.push(face((u,v)=>{const a=u*TAU,r=.30+v*1.02;return[-.18-cos(a)*r,Math.max(.12,1.0+sin(a)*r),-1.42]},(u,v)=>floor(u*30)%2?tint(R1,1-.35*v):tint(O,1-.35*v),{kind:POP,sway:.05,nu:180,nv:8}),face((u,v)=>{const a=u*TAU,r=.30*v;return[-.18+cos(a)*r,1.0+sin(a)*r,-1.38]},(u,v)=>v>.9?cream:Y,{kind:POP,sway:.12,nu:40,nv:4}));
  paper(-1.27,x=>.30+.98*dome(x,-.1)*(.58+.42*tri(x,1.45,.2)),(p,d)=>d<.13+.03*sin(p[0]*40)?cream:R1,.2);
  paper(-1.13,x=>.24+.78*dome(x)*(.62+.38*tri(x,2.1,.55)),(p,d)=>d<.045?O:P,.32);
  paper(-1.00,x=>{const i=floor((x+2)*9.5);return .22+.66*dome(x,-.2,1.2)*(.55+.45*abs(sin(i*12.9)))},(p,d)=>abs((p[0]*38)%1)>.45&&abs((p[1]*24)%1)>.5&&d>.04&&sin(floor(p[0]*38)*7+floor(p[1]*24)*13)>.1?Y:N,.44);
  paper(-.86,x=>.20+.40*dome(x,.1)+.075*abs(sin(x*5.2+.6)),(p,d)=>d<.035?cream:sin(d*95)>.55?H('#7cc4e0'):B,.56);
  paper(-.72,x=>.14+.30*dome(x,-.3)+.07*abs(sin(x*11))+.03*abs(sin(x*27)),(p,d)=>sin(p[0]*60)*sin(p[1]*50)>.55?H('#58b8a4'):T1,.68);
  paper(-.38,x=>.05+.17*dome(x,-.5,.95)+.02*sin(x*13),G,.8,-1.3,.52);
  // 雲
  for(const[x,y,s,z]of[[-.98,1.52,.16,-1.1],[.42,1.18,.13,-1.18],[-.52,1.86,.12,-1.3]])for(const[a,b,r]of[[-.95,0,.7],[0,.28,1],[.95,.02,.75],[.2,-.12,.8]])L.push(face((u,v)=>{const t=u*TAU,q=s*r*v;return[x+a*s+cos(t)*q,y+b*s+sin(t)*q*.72,z+.004*r]},(u,v)=>v>.88?H('#bcd3da'):cream,{kind:POP,sway:.9,nu:22,nv:3}));
  // つり橋
  const by=.60,bz=-.93;for(const x of[-.62,-.14])L.push(...set(box([x,by+.18,bz],[.035,.62,.03],R1),{kind:POP,sway:.62}));L.push(...set(box([-.38,by+.02,bz],[.98,.022,.03],R1),{kind:POP,sway:.62}));
  for(let i=0;i<23;i++){const x=-.84+i*.042,c=x<-.62?mix(.06,.46,(x+.86)/.24):x>-.14?mix(.46,.06,(x+.14)/.26):.10+.36*((x+.38)/.24)**2;L.push(...set(rod([x,by+.02,bz],[x,by+c,bz],.003,O,{w:3,nu:4,size:.5}),{kind:POP,sway:.62}))}
  // 道
  const rd=t=>[-.30+.42*sin(t*5.2+.4)*(1-.35*t),.016,.92-1.22*t];L.push(face((u,v)=>{const p=rd(v),w=mix(.17,.06,v);return[p[0]+(u-.5)*w*2,p[1],p[2]]},(u,v)=>abs(u-.5)<.05&&(v*13)%1<.55?Y:u<.06||u>.94?cream:H('#27476b'),{nu:10,nv:70,w:1.9}));
  return L}

// ---- 建物。2022年は古い納屋、2026年は同じ場所に灯りのついた家
const BX=-.68,BZ=-1.24,BW=1.12,BH=.74,BG=.56,BD=.78,FZ=BZ+BD/2;
function shell(plank,roof,o={}){const L=[],y=x=>BH+BG*(1-abs(x)*2);
  for(const s of[1,-1])L.push(face((u,v)=>[BX+(u-.5)*BW,v*y(u-.5),BZ+s*BD/2],plank,{nu:24,nv:14}));
  for(const s of[1,-1])L.push(face((u,v)=>[BX+s*BW/2,v*BH,BZ+(u-.5)*BD],plank,{nu:12,nv:8}));
  for(const s of[1,-1])for(const h of[0,.02])L.push(face((u,v)=>{const q=v*1.12;return[BX+s*q*BW/2,BH+BG*(1-q)+.02+h+(o.bump?h*o.bump(u,v):0),BZ+(u-.5)*(BD+.16)]},roof,{nu:26,nv:14,...o.roof}));return L}

// 犬。すわって枝をくわえている
const smin=(a,b,k)=>{const h=Math.max(k-abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
const cone=(p,a,ra,b,rb)=>{const B=b.map((v,i)=>v-a[i]),A=p.map((v,i)=>v-a[i]),t=clamp((A[0]*B[0]+A[1]*B[1]+A[2]*B[2])/(B[0]**2+B[1]**2+B[2]**2));return hypot(A[0]-B[0]*t,A[1]-B[1]*t,A[2]-B[2]*t)-mix(ra,rb,t)};
const egg=(p,c,r)=>{const l=hypot((p[0]-c[0])/r[0],(p[1]-c[1])/r[1],(p[2]-c[2])/r[2]);return(l-1)*Math.min(...r)};
function dog(){const f=(X,y,z)=>{const x=abs(X),p=[x,y,z];let d=cone(p,[0,.17,-.17],.125,[0,.33,-.02],.112);d=smin(d,egg(p,[0,.30,.03],[.098,.125,.09]),.05);d=smin(d,cone(p,[0,.39,.01],.094,[0,.49,.055],.078),.05);d=smin(d,egg(p,[0,.545,.085],[.083,.070,.085]),.03);d=smin(d,cone(p,[0,.522,.14],.046,[0,.500,.250],.030),.03);
    d=smin(d,egg(p,[.115,.125,-.085],[.058,.110,.130]),.05);d=smin(d,cone(p,[.062,.31,.06],.045,[.066,.04,.095],.027),.03);d=smin(d,egg(p,[.066,.024,.122],[.034,.024,.050]),.02);d=smin(d,egg(p,[.145,.024,.04],[.036,.025,.068]),.02);d=smin(d,cone([X,y,z],[0,.05,-.27],.040,[.22,.03,-.30],.022),.04);
    const e=Math.max(cone(p,[.052,.585,.062],.042,[.074,.735,.055],.006),abs(z-.060+(y-.6)*.05)-.014);return smin(d,e,.014)};
  const tan=H('#b98146'),pale=H('#d9b27a'),blk=H('#2a2523');
  const col=([X,y,z],n)=>{const x=abs(X);if(hypot(x-.036,y-.562)<.0125&&z>.13)return H('#0b0807');if(z>.255&&y>.492)return H('#0b0909');if(z>.165&&y>.46)return y>.515?blk:to(blk,tan,.45);if(y>.62)return n[2]>.3&&abs(x-(.052+(y-.585)*.147))<.018?H("#a87c5e"):H("#54433a");if(y>.44)return z>.06&&n[2]>.1?(y>.585||x<.018&&y>.53?to(blk,tan,.25):y<.50||x>.055?pale:tan):blk;
    if(n[2]<-.1&&y>.09&&x<.15||n[1]>.35&&z<.02&&y>.14||x>.085&&y>.24)return blk;if(z>.02&&y>.2&&x<.05)return pale;return y<.05?pale:tan};
  const st=t=>[-.21+.42*t,.474+.010*sin(t*8)+.02*t,.215+.012*cos(t*6)];
  return[...solid(f,[-.22,-.01,-.36],[.27,.76,.30],.0125,col,{w:3.4,size:.62}),...tube(st,t=>.013-.004*t,(u,v)=>v<.03||v>.97?H('#f0d9ae'):tint(H('#b98a56'),.8+.3*sin(v*60)),{w:3,size:.6}),...rod(st(.72),add(st(.72),[.05,.055,.02]),.006,H('#a37848'),{w:3,size:.5})]}

// ---- 2022: 紅葉が散ったあと。枝だけの木、古い納屋、霧の山
function sticks(){const L=[],fogc=H('#a3a9ac');
  L.push(ground((u,v,p)=>to(H('#5f6a3f'),H('#8a8a56'),.5+.5*noise(p[0]*.8,p[2]*.9))),tufts(.045,H('#5a5f38'),H('#a8a06a'),.05));
  const plank=(u,v,p)=>{const q=(p[0]+p[2])*15,i=floor(q);return tint(H('#8a705a'),(q-i<.1?.42:.74+.3*abs(sin(i*7.7)))*(.9+.16*noise(p[1]*2,i)))};
  L.push(...shell(plank,(u,v,p)=>tint(to(H('#8d9494'),H('#8a5a44'),clamp(noise(u*.5,v*.4)*1.2)),.68+.32*(sin(u*95)>0))));
  L.push(face((u,v)=>[BX-.05+(u-.5)*.34,v*.5,FZ+.008],H('#15110f'),{nu:2,nv:2,w:1.6}),face((u,v)=>[BX+(u-.5)*.17,.86+v*.17,FZ+.008],H('#15110f'),{nu:2,nv:2,w:1.6}));
  L.push(...set(box([BX+.24,.26,FZ+.03],[.25,.53,.02],plank),{nu:8,nv:8}));for(const s of[-1,1])L.push(...rod([BX+.24-s*.11,.03,FZ+.046],[BX+.24+s*.11,.5,FZ+.046],.009,H('#b7a690'),{w:2}));
  // 霧の山
  [[-2.0,.98,'#4d5f48',3,.7],[-1.75,.66,'#5f7048',8,1]].forEach(([z,h,c,s,k])=>L.push(cloud(.05,(u,v,R)=>{const x=(R()+R()-1)*1.75,H0=h*(.72+.2*sin(x*1.5+s)+.09*sin(x*3.7+s*2)),y=H0*sqrt(R()),p=[x,y+.02*noise(x*2,y*4),z+.12*R()],f=sm(.25,1,.5+.6*noise(x*.16+s,y*.35))*.75;p.col=tint(to(H(c),fogc,f),.66+.35*R());p.n=[0,.55,.83];return p},fogc,STILL,1.15)));
  L.push(...move(dog(),[-.46,.0,.34],[0,.42,0],1.0));return L}

// ---- 2026: 雪が降り、家の窓に1つずつ灯りがつく
const drift=(x,z)=>.035+.028*sin(x*2.3+1)*cos(z*2.1)+.05*Math.exp(-((x-.84)**2+(z+.66)**2)*16)+.04*sm(.5,.0,abs(z-FZ-.0))*sm(.8,.5,abs(x-BX));
function house(){const L=[],red=H('#6d3529'),trim=H('#d9d2c4'),plank=(u,v,p)=>{const q=p[1]*17,i=floor(q);return tint(red,q-i<.13?.5:.86+.12*sin(i*5))};
  const sn=(u,v,p)=>tint(white,.94+.05*noise(p[0]*4,p[2]*4));
  L.push(ground(sn,drift,{kind:SNOW,w:.8,sway:.5}));
  L.push(...shell(plank,sn,{bump:(u,v)=>1.4+.5*sin(u*9)+.4*sin(v*11+u*4)}));
  // 屋根のへり
  for(const s of[1,-1])L.push(...set(rod([BX,BH+BG+.0,FZ+.085],[BX+s*BW*.56,BH-BG*.12,FZ+.085],.017,trim,{w:1.6}),{nu:5}));
  const win=(x,y,w,h,id)=>{L.push(face((u,v)=>[BX+x+(u-.5)*w,y+(v-.5)*h,FZ+.012],(u,v)=>to(H('#ffe9b0'),H('#f0a23c'),clamp(hypot(u-.5,v-.6)*1.3)),{kind:LAMP,sway:id,nu:6,nv:6,w:3.2,size:.8}));
    for(const s of[-1,1])L.push(...box([BX+x+s*(w/2+.012),y,FZ+.02],[.026,h+.05,.03],trim,{w:1.8,size:.7}),...box([BX+x,y+s*(h/2+.012),FZ+.02],[w+.05,.026,.03],trim,{w:1.8,size:.7}));
    L.push(...box([BX+x,y,FZ+.02],[w,.016,.02],trim,{w:2.4,size:.55}));for(const s of[-.25,0,.25])L.push(...box([BX+x+s*w,y,FZ+.019],[.009,h,.014],trim,{w:2.6,size:.5}));L.push(...box([BX+x,y-h/2-.02,FZ+.045],[w+.06,.018,.05],white,{w:1.6}))};
  win(-.36,.42,.20,.30,.10);win(.36,.42,.20,.30,.36);win(0,.98,.19,.25,.62);
  // 玄関
  L.push(face((u,v)=>[BX+(u-.5)*.22,.05+v*.47,FZ+.012],(u,v)=>v>.55&&v<.92&&u>.18&&u<.82?H('#ffcf78'):H('#2f4a3c'),{nu:12,nv:12,w:2.2,size:.8}));for(const s of[-1,1])L.push(...box([BX+s*.125,.29,FZ+.02],[.026,.5,.03],trim,{w:1.8,size:.7}));L.push(...ball([BX+.08,.27,FZ+.03],.011,H('#d9a441')));
  // 玄関先の屋根と柱
  const PD=.36;L.push(...box([BX,.035,FZ+PD/2],[1.06,.05,PD],H('#7a6552')));for(const h of[0,.022])L.push(face((u,v)=>[BX+(u-.5)*1.14,.70-.09*v+h+(h?.012*sin(u*21):0),FZ+v*(PD+.05)],h?sn:H('#4a3a30'),{nu:24,nv:6}));L.push(...box([BX,.60,FZ+PD+.045],[1.14,.035,.02],trim,{w:1.5}));
  for(const x of[-.52,-.18,.18,.52])L.push(...box([BX+x,.33,FZ+PD],[.030,.56,.030],trim,{w:1.8,size:.8}));for(const s of[-1,1]){L.push(...box([BX+s*.35,.25,FZ+PD],[.33,.018,.018],trim,{w:2,size:.6}));for(let i=0;i<7;i++)L.push(...box([BX+s*(.22+i*.043),.155,FZ+PD],[.009,.19,.009],trim,{w:2.2,size:.45}))}
  L.push(...ball([BX+.0,.585,FZ+.17],[.026,.034,.026],H('#ffe2a0'),{kind:LAMP,sway:.84,w:4,size:.7}),...rod([BX,.61,FZ+.17],[BX,.67,FZ+.17],.004,H('#2a2320'),{w:3}));
  for(let i=0;i<2;i++)L.push(...box([BX,.045-.016*i,FZ+PD+.05+.07*i],[.30,.03,.08],H('#8a7460')));
  // えんとつ
  L.push(...box([BX+.30,1.17,BZ-.05],[.12,.34,.12],(u,v,p)=>abs((p[1]*22)%1)<.18?H('#8f8074'):H('#6a4238')),...box([BX+.30,1.355,BZ-.05],[.15,.035,.15],white));
  L.push(...held(3,.03));
  // 雪から出ている背の高い草
  L.push(cloud(.02,(u,v,R)=>{const j=floor(R()*70),a=(j*2.399)%TAU,g=j%5,x=[-1.12,.98,.36,-.98,1.12][g]+cos(a)*.13*((j*.37)%1),z=[.12,.12,.42,.38,-.1][g]+sin(a)*.13*((j*.61)%1),h=.16+.17*((j*.77)%1),s=(cos(a)*.35),p=[x+s*h*v*v,drift(x,z)+h*v,z+sin(a)*.1*v*v];p.col=v>.72?H('#d8b878'):H('#97794a');p.sway=v;p.n=[0,.4,.9];return p},trim,GRASS,.5));
  return L}

const DISC={n:'Record',phone:1.42,c:'#5f7048',cam:[[1,3.95,1.45,0]],key:1.0,amb:.2,sp:1.0,rim:'#dfe9d2',fl:0};
export const singer={
  name:'Noah Kahan',label:'#c3c9c6',vinyl:'#8c9f74',words:[],looks:[farm,busy,sticks,house],from:[0,1,0],stay,own:{share:.26,at:leaves},man:{share:.18,lift:[.004,.018,.004,.03]},
  glsl:`
vec3 WIND(vec3 p){float a=smoothstep(.5,2.1,p.y);a*=a;return vec3(sin(t*.9+p.x*1.7+p.z)*.014+sin(t*2.1+p.y*5.+p.x*4.)*.004+dr*.12-vel*.07,-abs(dr)*.02,cos(t*.7+p.x*2.)*.010)*a;}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float w,float h,inout float e){
  if(is(k,20.)){p+=WIND(p);float q=t*(1.6+w)+w*70.;p+=vec3(sin(q),cos(q*1.3),sin(q*.8))*.0035;}
  else if(is(k,26.))p+=WIND(p);
  else if(is(k,27.)){p.x+=(sin(t*1.3+p.x*5.+p.z*3.)*.012+dr*.10-vel*.05)*w*w;}
  else if(is(k,22.)){p.y=mod(p.y-t*(.05+.05*w)-h*(1.2+.8*w)+dr*.1,2.6);p.x+=sin(t*.6+w*40.+p.y*3.)*.05+dr*.3*w;}
  else if(is(k,23.)){float o=smoothstep(0.,.045,h+.235-w*.26);c=mix(vec3(.055,.062,.085),c,o);e=max(e,.25+.75*o);}
  else if(is(k,24.)){float o=smoothstep(-.20,.10,h),z=p.z+.49;vec2 a=vec2((p.x+1.04)*3.2,z*2.),b=vec2((p.x+.32)*3.2,z*2.),d=vec2((p.x+.68)*2.2,z*1.6);c=mix(c*vec3(.60,.70,.92),vec3(1.,.70,.34),min(.85,smoothstep(-.12,.1,z)*o*(exp(-dot(a,a))*.8+exp(-dot(b,b))*.8+exp(-dot(d,d))*.6)));}
  else if(is(k,25.)){float o=smoothstep(0.,.16,h+.40-w*.20);p.y*=o;}
}`,
  // fx = 次の場面への移り方。0 盤がほどけて木がのびる, 1 葉の色が左から変わり、紙がさしこまれる, 2 風で葉が落ちる, 3 雪が降って積もる, 4 雪が舞い上がって盤に集まる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#4a6a35',cam:[[1.14,4.85,1.15,-.06]],key:1.05,amb:.3,sp:.08,rim:'#e8f0b0'},
   {n:'2019',fx:2,phone:1.36,c:'#b8861c',cam:[[1.14,4.85,1.20,.08]],key:1.0,amb:.42,sp:.04,rim:'#ffe28a'},
   {n:'2022',fx:3,phone:1.36,c:'#66726f',cam:[[1.13,4.85,1.05,-.10]],key:.92,amb:.34,sp:.05,rim:'#cfd8d8'},
   {n:'2026',fx:4,phone:1.36,c:'#33496e',cam:[[1.13,4.85,1.25,.10]],key:.62,amb:.34,sp:.05,rim:'#a9c4f0'},
   {...DISC}]};
