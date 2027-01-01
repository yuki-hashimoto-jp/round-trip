// 2THだけの部分: 小物、色、場面。赤い部屋、燃える紙と残像、空と人ごみ、スピーカーの壁
import {hex,tint,mix,sm,rnd,TAU} from '../parts.js';
import {grains,grade,PLACE} from './figure.js';import {face,ball,box,tube,rod,lathe,move,set,cloud,DUST} from './stage.js';
const {sin,cos,abs,sqrt,hypot,floor,max,min,PI}=Math,H=hex,to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const PLANE=20,EMBER=21,GHOST=22,CLOUD=23,CROWD=24,CONE=25,RING=26,PAPER=27,EDGE=28,BACK=29; // 動きは engine.js の pose
const GLOW=[330,330,330]; // まっ白は、影のつかない明かりになる
// 背景。sway が濃さで、はしは粒になって消える
const back=(f,col,al,o)=>face(f,col,{kind:BACK,sway:(u,v)=>al(u,v,f(u,v)),...o});
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.4+sqrt(R())*1.4;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.5);
const ground=(rx,z0,z1,col,o)=>back((u,v)=>[(u-.5)*2*rx+.1,0,mix(z1,z0,v)],(u,v,p)=>col(p[0],p[2]),(u,v)=>1-sm(.50,1,hypot((u-.5)*2,1-v)),{nu:70,nv:34,...o});
// 四角い板を組んだ自作の文字。[左下x, 右下x, 左上x, 右上x, 下, 上]
const a=.34,b=.17,r=(x,y,X,Y)=>[x,X,x,X,y,Y],LF=r(0,0,a,1),RT=r(1-a,0,1,1),TP=r(0,1-b,1,1),BT=r(0,0,1,b),MD=r(0,.42,1,.42+b),MID=r(.33,0,.67,1);
const ABC={E:[LF,TP,BT,r(0,.42,.85,.42+b)],S:[TP,BT,MD,r(0,.5,a,1),r(1-a,0,1,.5)],P:[LF,TP,r(0,.38,1,.38+b),r(1-a,.38,1,1)],O:[LF,RT,TP,BT],I:[MID],R:[LF,TP,MD,r(1-a,.42,1,1),[1-a,1,.42,.76,0,.42]]};
// 語を1つ並べる。at(横 0..幅, 縦 0..1) が置き場所を返す
const word=(t,w,gap,at,col,o)=>{const L=[];let x=0;for(const c of t){const W=c==='I'?w*.42:w,X=x,e=c==='I'?v=>(v-.33)/.34:v=>v;for(const[p,q,P,Q,y0,y1]of ABC[c])L.push(face((u,v)=>at(X+W*mix(mix(e(p),e(q),u),mix(e(P),e(Q),u),v),mix(y0,y1,v)),col,{nu:3,nv:4,...o}));x+=W+gap}return[L,x-gap]};

// ---- About: 赤い部屋。まわりを、ESPOIR の幕を引いた小さな飛行機が飛ぶ
function room(){const L=[],red=H('#c4213a'),deep=H('#5c0d22');
  // 壁から床へ、角のない1枚の紙
  L.push(back((u,v)=>{const x=mix(-1.55,1.87,u),s=v*4.7;if(s<1.35)return[x,0,1.0-s];if(s<2.0){const q=(s-1.35)/.65*PI/2;return[x,.41*(1-cos(q)),-.35-.41*sin(q)]}return[x,.41+(s-2.0)*1.12,-.76]},
    (u,v,p)=>{const d=hypot((p[0]-.16)/1.25,(p[1]-1.35)/1.35);return to(red,deep,sm(.15,1.25,d))},(u,v)=>sm(0,.30,u)*sm(1,.72,u)*sm(0,.15,v)*sm(1,.80,v),{nu:60,nv:60,w:.62}));
  // 飛行機。輪の上を進む向きは -角度
  const C=[PLACE[0][0],0,PLACE[0][2]],Rr=.92,Y=1.56,arc=(g,y,d=0)=>[C[0]+sin(g)*(Rr+d),Y+y,C[2]+cos(g)*(Rr+d)],g=[],W=H('#f3eee8'),o={kind:PLANE,sway:0,w:3},q=[];
  q.push(face((u,v)=>{const t=u*TAU,R0=.040*Math.pow(sin(PI*min(1,.10+v*.86)),.7)*(1-.45*v);return[mix(-.17,.17,v),sin(t)*R0*1.1,cos(t)*R0]},(u,v)=>v<.12?H('#26242c'):abs(v-.46)<.08&&sin(u*TAU)>.3?H('#33405e'):abs(v-.7)<.03?H('#3d46c8'):W,{nu:20,nv:20}),
    ...box([-.045,.030,0],[.075,.010,.44],(u,v)=>W),...box([.145,.012,0],[.045,.008,.16],W),...box([.150,.050,0],[.045,.075,.008],H('#3d46c8')),...rod([-.05,-.02,-.05],[-.05,-.075,-.06],.004,W),...rod([-.05,-.02,.05],[-.05,-.075,.06],.004,W),...ball([-.05,-.08,-.06],[.016,.016,.008],H('#26242c'),{nu:10,nv:8}),...ball([-.05,-.08,.06],[.016,.016,.008],H('#26242c'),{nu:10,nv:8}),
    face((u,v)=>{const t=u*TAU;return[-.178,sin(t)*.075*v,cos(t)*.075*v]},(u,v)=>v>.9?H('#f5d9a8'):H('#a9a3a8'),{nu:22,nv:2,w:.5}));
  const G0=-.55;L.push(...move(q,arc(G0,0),[0,-G0+PI,0]).map(z=>({...z,...o})));
  L.push(face((u,v)=>{const G=mix(G0+.17,G0+.42,v),t=u*TAU;return arc(G,-.012*sin(v*PI)+.0015*sin(t),.0015*cos(t))},W,{...o,nu:4,nv:10,w:8}));
  const g1=G0+.42,sp=1.42,h=.20,hold=u=>.25+.75*u;L.push(face((u,v)=>arc(g1+u*sp,(v-.5)*h),(u,v)=>v<.06||v>.94||u<.01||u>.99?H('#d9d2ca'):W,{...o,sway:hold,nu:46,nv:5,w:1.6}));
  for(const s of[1,-1]){const w=.165,gp=.042,tot=w*5+w*.42+gp*5,k0=sp*(.5-tot/2/1.0*.98/1.42*1.02);const[l]=word('ESPOIR',w,gp,(x,y)=>{const t=x/tot,u=.06+.88*(s>0?t:1-t);return arc(g1+u*sp,(y-.5)*h*.66,s*.006)},H('#d31f38'),{...o,sway:.6,w:3});L.push(...l)}
  L.push(dust(.02,H('#ff9a8a')));return L}

// ---- 2020: 赤と青むらさきの光。体を倒した残像と、燃えたふちの黒い紙
function espoir(){const L=[],P=PLACE[1],Z=-.95;
  L.push(back((u,v)=>[mix(-1.55,1.95,u),mix(-.0,3.5,v),Z],(u,v,p)=>{const t=sm(-.55,.55,p[0]+.10*sin(p[1]*2.1)),c=to(to(H('#7c0a20'),H('#8a1450'),sm(0,.5,t)),H('#2a22c4'),sm(.35,1,t));return tint(c,(.62+.5*Math.exp(-(((p[0]+.1)/.9)**2+((p[1]-1.45)/.8)**2))))},(u,v)=>sm(0,.30,u)*sm(1,.76,v),{nu:60,nv:44,w:.6}));
  L.push(ground(1.75,Z,1.05,(x,z)=>to(H('#5a0c22'),H('#241c88'),sm(-.6,.5,x)),{w:.5}));
  // 残像1: 倒れた頭と肩が起き上がるまで。w が時間(0=今)
  const A=grains(1).filter(g=>g.p[1]>1.08),B=grains(0).filter(g=>g.p[1]>1.2),red=H('#ff3f5e'),blu=H('#5a48ff'),R=rnd(51);let col=[0,0,0];
  L.push(cloud(.17,()=>{const g=A[floor(R()*A.length)],s=Math.pow(R(),.8),p=g.p.map((v,i)=>v+P[i]),c=[-.34,1.0],h=sm(0,.55,p[1]-c[1]),q=-.80*s*h,x=p[0]-c[0],y=p[1]-c[1];const o=[c[0]+x*cos(q)-y*sin(q),c[1]+x*sin(q)+y*cos(q)+.05*s*h,p[2]-.10-.16*s];o.w=s;
      const l=(g.c[0]+g.c[1]+g.c[2])/765;col=tint(to(to(blu,H('#b02cc8'),sm(0,.5,s)),red,sm(.4,1,s)),(.42+.75*l)*(1-.25*s));return o},()=>col,GHOST,.75));
  // 残像2: 起き上がって右を向いた、前の瞬間の姿
  L.push(cloud(.17,()=>{let g;do g=B[floor(R()*B.length)];while(R()>sm(1.22,1.50,g.p[1]));const y=1.15,c=cos(y),s=sin(y),[px,py,pz]=g.p,[nx,ny,nz]=g.n,o=[px*c*1.04+pz*s+.05,py-.09,-px*s+pz*c-.26];o.w=1;const k=nx*c+nz*s,z=-nx*s+nz*c,l=(g.c[0]*.4+g.c[1]*.4+g.c[2]*.2)/255;
      const hair=py>1.58&&g.c[0]<125,base=py<1.5?.85:hair?.40:1.05;col=tint(to(H('#7a4cff'),H('#ff5a78'),sm(-.1,.8,-k*.2+z*.55+.35)),base*(.42+.70*max(0,z*.75+k*.45))*1.1);return o},()=>col,GHOST,.85));
  // 黒い紙。左のふちが焼けている
  const ed=y=>.60+.075*sin(y*4.3+.6)+.045*sin(y*11.3+1.9*sin(y*3.1))+.022*sin(y*31+2*sin(y*13))+.010*sin(y*83),X1=1.60,Y0=-.02,Y1=2.42,pz=(x,y)=>.02+.10*Math.pow(max(0,1-(x-ed(y))/.5),2),hold=(x,y)=>Math.pow(max(0,1-(x-ed(y))/.55),2);
  L.push(face((u,v)=>{const y=mix(Y0,Y1,v),x=mix(ed(y),X1,Math.pow(u,1.5));return[x,y,pz(x,y)]},(u,v,p)=>{const d=p[0]-ed(p[1]),n=.5+.5*sin(p[0]*61+p[1]*37)*sin(p[1]*53-p[0]*29);return d<.012?H('#ff9a3c'):d<.035?to(H('#7a2c10'),H('#2a130c'),n):to(H('#17151b'),H('#57120e'),.55*Math.exp(-(((d-.16)/.14)**2+((p[1]-1.35)/.55)**2)))},{kind:PAPER,nu:44,nv:90,sway:(u,v)=>{const y=mix(Y0,Y1,v);return hold(mix(ed(y),X1,Math.pow(u,1.5)),y)},w:.9}));
  // 白い枠と、上から下へ読む ESPOIR
  const X=1.05,wd=.30,top=2.06,K=1.06,on=(x,y)=>[x,y,pz(x,y)+.010],sw=(x,y)=>hold(x,y),box2=(x,y,w,h)=>L.push(face((u,v)=>on(x+(u-.5)*w,y+(v-.5)*h),GLOW,{nu:6,nv:24,w:1.6,kind:PAPER,sway:(u,v)=>sw(x+(u-.5)*w,y+(v-.5)*h)}));
  const[l,T]=word('ESPOIR',.262,.066,(x,y)=>on(X+(y-.5)*wd,top-.09-x*K),GLOW,{kind:PAPER,w:2.2,nu:8,nv:8});L.push(...l.map(q=>({...q,sway:(u,v)=>{const p=q.f(u,v);return sw(p[0],p[1])}})));const len=T*K+.18,cy=top-len/2;
  for(const s of[-1,1]){box2(X+s*.215,cy,.018,len);box2(X,cy+s*(len/2-.009),.43,.018)}
  // ふちに残る火と、火の粉
  L.push(cloud(.03,()=>{const y=mix(Y0,Y1,R()),x=ed(y)+R()**2*.02;return[x,y,pz(x,y)+.008]},(u,q)=>to(H('#ff7a22'),H('#ffd890'),q*q),EDGE,.8));
  L.push(cloud(.022,()=>{const y=mix(0,2.0,R()),o=[ed(y),y,.10];o.w=R();return o},H('#ffb060'),EMBER,.75));
  L.push(dust(.01,H('#b08cff')));return L}

// ---- 2023: 青空と大きな雲。動かない1人のうしろを、人ごみが流れていく
function union(){const L=[],R=rnd(61),sky=H('#2f74c4'),low=H('#a9cdea');
  L.push(back((u,v)=>[mix(-1.9,2.5,u),mix(-.05,3.9,v),-1.9],(u,v,p)=>to(low,sky,sm(.5,2.3,p[1])),(u,v)=>sm(0,.30,u)*sm(0,.05,v)*sm(1,.76,v),{nu:40,nv:30,w:.42}));
  const puff=(cx,cy,cz,sx,sy,n,id)=>{for(let i=0;i<n;i++){const t=R()*TAU,q=sqrt(R()),x=cos(t)*q*sx,e=R(),s=(.05+.11*R())*(1.25-.7*q)*(sy/.2);L.push(...ball([cx+x,cy+e*sy*(1-q*q)*1.1-.04,cz+(R()-.5)*.25],[s*1.25,s*.9,s],(u,v,p)=>tint(to(H('#9fb4cc'),H('#fbfcff'),sm(cy-.12,cy+sy*.55,p[1])),.97),{kind:CLOUD,sway:id/12,nu:12,nv:8,w:.9}))}};
  puff(-.55,2.10,-1.5,.72,.28,64,1);puff(.95,2.28,-1.55,.62,.24,52,3);puff(.35,1.62,-1.7,.85,.17,56,5);puff(1.5,1.72,-1.6,.5,.20,40,7);puff(-1.05,1.60,-1.65,.5,.16,34,9);
  // 人ごみ。姿の粒を借りて、服の色だけ変え、流れる向きにぶらす
  const A=[grains(0),grains(2)],coat=['#9a7450','#6a4c38','#34333c','#b8987a','#48566a','#8a4438','#c9b8a4','#3c4c44','#857264'],hair=['#2c2220','#b8905c','#46302a','#201c1e','#7a5236','#9a6440'],skin=['#e8c0a0','#c08a64','#7a4e36','#eac4a4','#a87450'],M=9;let col;
  const zz=id=>-.44-.075*id,kk=id=>.93+.02*((id*7)%6),look=(id,py,isH)=>py<.10?H('#2a282c'):py<.86?tint(H(coat[(id*4+2)%9]),.55):py<1.53?H(coat[(id*5)%9]):isH?H(hair[id%6]):H(skin[id%5]);
  for(let id=1;id<=M;id++){const k=kk(id),z=zz(id),d=id%2*2-1,o={kind:CROWD,sway:id/10,w:.55,nu:16,nv:12},q=[],W=.15+.02*(id%3);
    q.push(face((u,v)=>{const t=u*TAU,y=mix(.72,1.53,v),R0=mix(W*1.02,W,v)*Math.pow(max(0,1-Math.pow(max(0,(v-.72)/.28),2.4)),.5)+.045*sm(.9,1,v)*(v<1?1:0);return[cos(t)*R0*.72,y,sin(t)*R0*1.25]},(u,v,p)=>tint(look(id,1.2),.85+.15*sin(u*40+v*6)),o));
    for(const g of[-1,1]){q.push(...tube(v=>[g*d*.13*(1-v)*(1-v),.03+.80*v,g*.085],v=>.055+.03*v,look(id,.5),{...o,nu:8}));q.push(...tube(v=>[g*d*.05*(1-v),.82+.60*v,g*W*1.18],v=>.045+.012*v,tint(look(id,1.2),.86),{...o,nu:8}))}
    q.push(...tube(v=>[0,1.46+.12*v,0],.05,look(id,1.6),{...o,nu:8}),...ball([.012*d,1.645,0],[.098,.125,.078],look(id,1.6),o),...ball([-.018*d,1.685,0],[.108,id%3?.108:.125,.096],(u,v,p)=>tint(look(id,1.6,1),.8+.3*abs(sin(u*50))),o));
    if(id%3===0)q.push(...ball([-.045*d,1.56,0],[.075,.17,.09],look(id,1.6,1),o));
    L.push(...move(q,[0,0,z],[0,0,0],k))}
  L.push(cloud(.30,()=>{const id=1+floor(R()*M),g=A[id%2][floor(R()*A[0].length)],d=id%2*2-1,y=d*1.35,c=cos(y),s=sin(y),[px,py,pz]=g.p,k=kk(id),sm_=Math.pow(R(),1.5)*.50*-d;
      const o=[(px*c+pz*s)*k+sm_,py*k,(-px*s+pz*c)*k+zz(id)];o.w=id/10;o.n=[g.n[0]*c+g.n[2]*s,g.n[1],-g.n[0]*s+g.n[2]*c];
      col=tint(look(id,py,py>1.58&&g.c[0]<135),(.75+.4*R()));return o},()=>col,CROWD,1.05));
  L.push(ground(1.85,-1.85,1.05,(x,z)=>tint(H('#6a6c74'),.75+.25*abs(sin(floor(x*3.2)*5.1+floor(z*3.2)*3.7))*((x*3.2+40)%1<.04||(z*3.2+40)%1<.04?.3:1)),{w:.5}));
  L.push(dust(.01,H('#ffffff')));return L}

// ---- 2025: スピーカーの壁と、茶色の革のソファ
function system(){const L=[],Z=-.95,R=rnd(71),blk=H('#1d1c22'),blk2=H('#2c2b33'),gr=H('#8d929c'),lt=H('#c9ccd2'),B=(c,s,col,o)=>L.push(...box(c,s,col,{w:1,...o}));
  // 四角いラッパ: 外のふちから、奥の細い口へ
  const horn=(x,y,w,h,col,id,d=.20,iw=.34,ih=.16)=>{const z=Z+.262,rc=(u,W,Hh)=>{const q=u*4,i=floor(q)%4,f=q-floor(q);return[[-W+2*W*f,-Hh],[W,-Hh+2*Hh*f],[W-2*W*f,Hh],[-W,Hh-2*Hh*f]][i]};
    L.push(face((u,v)=>{const e=Math.pow(v,.6),[X,Y]=rc(u,mix(w/2,w*iw/2,e),mix(h/2,h*ih/2,e));return[x+X,y+Y,z-d*v]},(u,v)=>tint(col,(1.08-.62*v)*([.62,.9,1.12,.84][floor(u*4)%4])),{nu:16,nv:8,w:1.5}));
    L.push(face((u,v)=>[x+(u-.5)*w*iw,y+(v-.5)*h*ih,z-d+.004],H('#0c0b0e'),{nu:3,nv:3,w:1,kind:CONE,sway:id}));
    L.push(...box([x,y,z-d*.35],[.014,h*.94,.010],tint(col,.8),{w:1.4}))};
  const cone=(x,y,q,id,c=H('#3a3942'))=>{const z=Z+.262;L.push(face((u,v)=>{const t=u*TAU,k=q*(.25+.75*v);return[x+cos(t)*k,y+sin(t)*k,z-.075*(1-v)]},(u,v)=>v>.9?H('#6a6974'):v>.78?H('#17161b'):tint(c,.7+.5*v),{kind:CONE,sway:id,nu:34,nv:8,w:1.5}),...ball([x,y,z-.055],[q*.30,q*.30,.035],H('#55545f'),{kind:CONE,sway:id,nu:16,nv:10,w:2}));
    L.push(face((u,v)=>{const t=u*TAU,k=q*(1+.10*v);return[x+cos(t)*k,y+sin(t)*k,z+.004]},H('#8b8a94'),{nu:34,nv:2,w:1.6}))};
  const cab=(x,y,w,h,col,op)=>{if(op){B([x,y,Z-.12],[w-.012,h-.012,.30],tint(col,.35),{nu:2,nv:2,w:.3});for(const s of[-1,1]){B([x+s*(w/2-.012),y,Z+.13],[.020,h-.012,.25],col,{w:1});B([x,y+s*(h/2-.012),Z+.13],[w-.012,.020,.25],col,{w:1})}}else B([x,y,Z],[w-.012,h-.012,.50],col,{nu:4,nv:4,w:.7});for(const s of[-1,1]){B([x+s*(w/2-.014),y,Z+.256],[.014,h-.02,.012],tint(col,1.5),{w:1.5});B([x,y+s*(h/2-.014),Z+.256],[w-.02,.014,.012],tint(col,1.5),{w:1.5})}};
  // 上の段: 灰色のラッパ4つ / 中の段: 低い音の箱 / 下の段と左右
  [-.72,-.20,.32,.84].forEach((x,i)=>{cab(x,2.10,.52,.52,tint(gr,.75),1);horn(x,2.17,.46,.28,gr,.1+i*.2);horn(x-.10,1.925,.16,.10,tint(gr,.8),.2,.10);horn(x+.10,1.925,.16,.10,tint(gr,.8),.2,.10)});
  [-.46,.58].forEach((x,i)=>{cab(x,1.60,1.04,.46,tint(gr,.6),1);for(const s of[-1,1])horn(x+s*.25,1.60,.47,.37,tint(gr,.72),.3+i*.3,.30,.55,.62);});
  [-.72,-.20,.32,.84].forEach((x,i)=>{for(const y of[1.10,.58]){cab(x,y,.52,.51,blk2);cone(x,y,.205,.15+i*.17+(y<1?.35:0))}});
  for(const s of[-1,1]){const x=.06+s*1.27;cab(x,1.62,.42,.44,lt,1);horn(x,1.66,.36,.22,lt,.5);horn(x,1.46,.14,.06,tint(lt,.7),.5,.08);cab(x,1.13,.42,.52,blk2);cone(x,1.13,.17,.6);cab(x,.43,.50,.86,tint(lt,.9),1);horn(x,.60,.43,.42,lt,.8,.24,.45,.2);horn(x,.19,.43,.28,tint(lt,.85),.4,.18)}
  // ソファ。角をまるめた箱を重ねる
  const le=H('#a5643c'),ld=H('#6a3a22'),S=(c,q,k=1)=>L.push(...ball(c,q.map(v=>v/2*1.06),(u,v,p)=>tint(to(ld,le,sm(c[1]-q[1]*.55,c[1]+q[1]*.45,p[1])),k*(.90+.10*sin(p[0]*23+3*sin(p[1]*17))*sin(p[1]*29+p[2]*19))),{e:.28,nu:36,nv:22,w:1.5})),x0=PLACE[3][0];
  S([x0,.20,-.08],[1.42,.30,.74],.8);for(const s of[-1,1]){S([x0+s*.315,.375,.02],[.63,.17,.62]);S([x0+s*.315,.66,-.31],[.62,.46,.22]);S([x0+s*.735,.37,-.03],[.21,.58,.80],.94)}S([x0,.58,-.42],[1.50,.66,.18],.85);
  // じゅうたん
  L.push(ground(1.8,-.72,1.1,(x,z)=>{const q=abs(sin(x*9+2*sin(z*5)))*abs(sin(z*11+2*sin(x*4)));return to(H('#b6a486'),H('#6a5a48'),sm(.35,.7,q))},{w:.6,nu:90,nv:40}));
  // 音の輪
  L.push(cloud(.028,()=>{const t=R()*TAU,i=floor(R()*4),o=[.06+(R()-.5)*.01,1.28+(R()-.5)*.01,Z+.30];o.n=[cos(t),sin(t),0];o.w=i/4+R()*.012;return o},(u,q)=>to(H('#ffb26a'),H('#ffe6c4'),q),RING,.55));
  L.push(dust(.012,H('#ffd0a0')));return L}

const DISC={n:'Record',phone:1.42,c:'#45309a',cam:[[1,3.95,1.45,0]],key:1,amb:.22,sp:1.1,rim:'#ff6a7a',fl:0};
export const singer={
  name:'2TH',label:'#d8243c',vinyl:'#7a5cf0',words:[],looks:[room,espoir,union,system],from:[0,0,0],
  // fx = 次の場面への移り方。0 溝が筒になる, 1 紙が燃える, 2 長時間露光, 3 スピーカーの上の砂, 4 音の輪が溝になる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#8a1228',cam:[[1.14,4.7,1.25,.06]],key:1.02,amb:.34,sp:.15,rim:'#ff7a80'},
   {n:'2020',fx:2,phone:1.36,c:'#3a1a86',cam:[[1.14,4.7,1.25,-.05]],key:.98,amb:.40,sp:.2,rim:'#ff4a6a'},
   {n:'2023',fx:3,phone:1.42,c:'#3a6ea8',cam:[[1.22,4.9,1.05,.05]],key:1,amb:.42,sp:.12,rim:'#dcecff'},
   {n:'2025',fx:4,phone:1.42,c:'#6a4028',cam:[[1.10,4.85,1.25,-.06]],key:.96,amb:.26,sp:.4,rim:'#ffc890'},
   {...DISC}]};
