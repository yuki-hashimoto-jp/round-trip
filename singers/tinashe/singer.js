// Tinasheだけの部分: 色、場面の小物、星の動き。姿(アバター)はまだない
import {hex,tint,mix,clamp,sm,unit,add,cross,N3,dust,G1,G2,TAU} from '../parts.js';
import {K} from './stage.js';
const {sin,cos,abs,sqrt,floor,PI,atan2,hypot}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],clamp(k)));
const white=hex('#f4efe8'),pink=hex('#f0a6c6'),gold=hex('#f5b921'),steel=hex('#c3c6cf'),blk=hex('#2a282f'),sand=hex('#b08a5a'),amber=hex('#ffb35c');

/* 5つの角の星。角度ごとの半径 */
const sr=a=>{const w=TAU/5,f=abs(((a+w/2)%w+w)%w-w/2);return .2469/(.2469*cos(f)+.6602*sin(f))};
// 小さな星の1点。まん中が少し高い
const tiny=(u,v,R)=>{const a=u*TAU,q=sqrt(v),r=q*sr(a)*R;return[sin(a)*r,cos(a)*r,(1-q)*R*.32,a]};

/* 小物の部品。種類(kind)の20番台は裏側を描かない立体、30番台は薄い物 */
const flat=(r,y,q=.5)=>(u,v)=>{const a=u*TAU,d=r*Math.pow(v,q);return N3([cos(a)*d,y,sin(a)*d],[0,1,0])};
const pipe=(a,b,r0,r1=r0)=>{const T=unit(b.map((x,i)=>x-a[i])),U=unit(cross(T,abs(T[1])>.9?[1,0,0]:[0,1,0])),V=cross(T,U);
  return(u,v)=>{const w=u*TAU,r=mix(r0,r1,v),n=U.map((x,i)=>x*cos(w)+V[i]*sin(w));return N3(a.map((x,i)=>mix(x,b[i],v)+n[i]*r),n)}};
const ball=(c,r)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU,n=[cos(a)*q,y,sin(a)*q];return N3(c.map((x,i)=>x+n[i]*r),n)};
const box=(c,s)=>{const A=[s[1]*s[2],s[0]*s[2],s[0]*s[1]],S=A[0]+A[1]+A[2];return(u,v,R)=>{let q=R()*S*2,g=-1,k=0;if(q>=S){q-=S;g=1}while(k<2&&q>A[k])q-=A[k++];
  const p=[0,0,0],n=[0,0,0],i=(k+1)%3,j=(k+2)%3;n[k]=g;p[k]=c[k]+g*s[k]/2;p[i]=c[i]+(u-.5)*s[i];p[j]=c[j]+(v-.5)*s[j];return N3(p,n)}};
// 曲がった管。f(t)=中心
const wire=(f,r)=>(u,v)=>{const p=f(v),q=f(v+.002),T=unit(q.map((x,i)=>x-p[i])),U=unit(cross(T,abs(T[1])>.9?[1,0,0]:[0,1,0])),V=cross(T,U),w=u*TAU,n=U.map((x,i)=>x*cos(w)+V[i]*sin(w));return N3(p.map((x,i)=>x+n[i]*r),n)};
const any=(...fs)=>(u,v,R,d)=>fs[floor(R()*fs.length)](u,v,R,d);

/* 概要: 自分の部屋の録音机。壁に星 */
const WALL=Array.from({length:K},(_,j)=>{const a=mix(-.2,PI+.2,(j+.5)/K);return[cos(a)*(.92+.16*((j*G1)%1)),1.18+sin(a)*(.70+.16*((j*G2)%1)),-.95,.055+.05*((j*.618)%1)]});
const ROW=[pink,hex('#ffd166'),hex('#8fd3c8'),white,hex('#e0637f')];
const SX=1.06,SY=.56,SC=[0,1.17,-.12];
const screen=(u,v)=>N3([SC[0]+(u-.5)*SX,SC[1]+(v-.5)*SY,SC[2]],[0,0,1]);
const track=(u,v)=>{const r=Math.min(4,floor(v*5)),y=abs(v*5-r-.5)*2,x=u*(3+r%3)+r*.37,i=floor(x),f=x-i,on=(i*7+r*3)%4!==1&&f<.95,A=.16+.66*abs(sin(u*37*(1+r*.21)+r)*sin(u*91+r*2)*.7+.3*sin(u*13+r));return on?(y<A?ROW[r]:tint(ROW[r],.24)):hex('#17151c')};
const KW=.076,keyW=(u,v,R)=>{const i=floor(R()*14),x=(i-6.5)*KW,f=R()<.2;return f?N3([x+(u-.5)*KW*.9,.81-.03*v,.46],[0,0,1]):N3([x+(u-.5)*KW*.9,.81,.20+v*.26],[0,1,0])};
const BK=[0,1,3,4,5,7,8,10,11,12],keyB=(u,v,R)=>{const i=BK[floor(R()*10)],x=(i-6)*KW,f=R()<.3;return f?N3([x+(u-.5)*.04,.84-.03*v,.36],[0,0,1]):N3([x+(u-.5)*.04,.84,.20+v*.16],[0,1,0])};

/* 2014: みずがめ座。赤経(時)、赤緯(度)、明るさ。空で見える向きに並べる */
const AQ=[[20.795,-9.5,3.8],[21.526,-5.57,2.9],[22.096,-.32,2.9],[22.361,-1.39,3.8],[22.421,1.38,4.6],[22.481,-.02,3.7],[22.589,-.12,4],[22.28,-7.78,4.2],[22.107,-13.87,4.3],[22.877,-7.58,3.7],[23.238,-6.05,4.2],[23.265,-9.09,4.2],[22.911,-15.82,3.3],[23.157,-21.17,3.7]];
const SKY=AQ.map(([h,d,m])=>[(22.05-h)*15*.0475,1.72+(d+6)*.0475,-.35,.032+.021*(4.7-m)]);
const LN=[[0,1],[1,2],[2,3],[3,5],[4,5],[5,6],[2,7],[7,8],[6,9],[9,10],[10,11],[7,9],[9,12],[12,13]];
const links=(u,v,R)=>{const[a,b]=LN[floor(R()*LN.length)].map(i=>SKY[i]),k=mix(.07,.93,floor(v*60)/60);return N3([mix(a[0],b[0],k)+(R()-.5)*.005,mix(a[1],b[1],k)+(R()-.5)*.005,-.35],[0,0,1])};

/* 2024: 大きな星。角の間で折れた、金属の飾り星の形 */
const BR=.86,BC=[0,1.36,-.62];
const big=(j,u,v,q)=>{const a=(j+u)/K*TAU,w=TAU/5,s=((a+w/2)%w)-w/2,r=sqrt(v)*sr(a),b=q%2?1:-1,ta=a-s,ia=ta+(s<0?-1:1)*w/2,T=[sin(ta),cos(ta),0],I=[sin(ia)*.42,cos(ia)*.42,0],C=[0,0,.34];
  let n=unit(cross(T.map((x,i)=>x-C[i]),I.map((x,i)=>x-C[i])));if(n[2]<0)n=n.map(x=>-x);const e=r/sr(a);
  return[[BC[0]+sin(a)*r*BR,BC[1]+cos(a)*r*BR,BC[2]+b*.34*(1-e)*BR],[n[0],n[1],n[2]*b],tint(e>.965?hex('#fff0b8'):gold,.94+.1*sin(r*90)),2.0]};
const dune=(u,v)=>{const a=u*TAU,d=1.75*sqrt(v),x=cos(a)*d,z=sin(a)*d-.1,f=x*2.1+z*3.2+sin(x*2.3)*1.2,y=.10*sin(f)+.05*sin(x*4.1-z*2.7);return N3([x,y*(.35+.65*sm(0,.8,d))-.02,z],unit([-.21*cos(f)-.25*cos(f*9)*.6,1,-.32*cos(f)-.25*cos(f*9)]))};
// 監視カメラ4台。座標は台を原点にしたまま渡し、向きは act が決める
const CAMS=[[-.98,1.52,.18],[.98,1.72,.05],[-.70,1.92,-.5],[.86,1.02,.52]];
const cams=f=>(u,v,R)=>{const i=floor(R()*4),p=f(u,v,R);p.c=i;p.p0=[...p];return N3([p[0]+i*4,p[1],p[2]],p.n)};
const poles=(u,v,R)=>{const c=CAMS[floor(R()*4)];return pipe([c[0],-.02,c[2]],[c[0],c[1]-.07,c[2]],.012)(u,v)};

/* 2026: 瞳。盤の点をそのまま使う(x,z=盤の上の場所)。色だけが瞳になる */
const h1=x=>{x=sin(x*127.1)*43758.5453;return x-floor(x)},nz=x=>{const i=floor(x),f=x-i,k=f*f*(3-2*f);return mix(h1(i),h1(i+1),k)};
const iris=(u,v,R,d)=>{let r=hypot(d[0],d[2]),k=1,b=0;if(r>.34){const q=R()<.2?(b=1,mix(.455,.572,R())):r+(R()-.5)*.016;k=q/r;r=q}d=[d[0]*k,0,d[2]*k];return N3([d[0],r<.34?-.02:.03*sin((r-.34)/.66*PI)-b*.012,d[2]],unit([-d[0]*.35*(r-.6),1,-d[2]*.35*(r-.6)]))};
const irisC=(u,v,p)=>{const r=hypot(p[0],p[2]),a=atan2(p[2],p[0])/TAU+.5,w=r*3,N=(k,s)=>mix(nz(a*k+s),nz(a*k+s-k),sm(.9,1,a)),f=.55*N(150,w)+.45*N(60,-w*.6);
  if(r<.335)return hypot(p[0],p[2])<.02?blk:hex('#0d0a0c');if(r<.36)return hex('#a8683c');
  const c=to(hex('#c98148'),hex('#6d3b22'),sm(.36,.72,r));return tint(to(c,hex('#1c1013'),sm(.84,.97,r)),.35+1.15*f)};
// 床の布に置いたメガネとヘッドフォン
const tie=(u,v)=>{const x=u*TAU,q=sin(v*8+1.6*sin(x*2)+.8*sin(x*5))*.5+.5;return to(hex('#b9668f'),hex('#7d2450'),q)};
const tie0=(u,v)=>tie(u,v*.6);
const cloth=(u,v)=>{const a=u*TAU,d=.92*sqrt(v),f=sin(d*17+1.6*sin(a*2))*sm(0,.4,d);return N3([cos(a)*d,.24+.006*f,sin(a)*d*.6+.44],unit([cos(a)*f*.12,1,.2+sin(a)*f*.12]))};
const GP=[.36,.37,.78],gl=(x,y)=>{const a=-.22;x*=1.25;y*=1.35;return[GP[0]+x*cos(a),GP[1]+y,GP[2]-x*sin(a)]};
const lens=s=>t=>{const a=t*TAU,c=cos(a),q=sin(a);return gl(s*(.165+.135*Math.sign(c)*Math.pow(abs(c),.7)),(.058*Math.sign(q)*Math.pow(abs(q),.8))+.02*s*c*s)};
const arm=s=>t=>{const p=gl(s*.31,.02);return[p[0]-.2*t*sin(-.22)*-1,p[1]-.10*sm(.6,1,t),p[2]-.36*t]};
const studs=any(...[-1,1].flatMap(s=>[[.285,.045],[.30,.0],[.275,-.045],[.06,.045],[.045,.012]].map(([x,y])=>ball([...gl(s*x,y+.004)].map((q,i)=>q+(i===2?.012:0)),.018))));
const HP=[-.42,.41,.60],hp=(x,y,z)=>{const b=-.5,a=.45,Y=y*cos(b)-z*sin(b),Z=y*sin(b)+z*cos(b);return[HP[0]+x*cos(a)+Z*sin(a),HP[1]+Y,HP[2]-x*sin(a)+Z*cos(a)]};
const hd=n=>{const o=hp(0,0,0);return hp(...n).map((v,i)=>v-o[i])};
const headband=(u,v)=>{const t=mix(-.08,1.08,v)*PI,w=u*TAU,c=cos(w)*.016,s=sin(w)*.045,r=.27+c;return N3(hp(cos(t)*r*.86,.06+sin(t)*r,s),hd(unit([cos(t)*cos(w)*2,sin(t)*cos(w)*2,sin(w)*.6])))};
const cup=(r,x0,x1)=>(u,v,R)=>{const s=R()<.5?-1:1,a=u*TAU;if(R()<.62){const q=sqrt(v)*r;return N3(hp(s*(.24+x1),.02+cos(a)*q,sin(a)*q),hd([s,0,0]))}return N3(hp(s*(.24+mix(x0,x1,v)),.02+cos(a)*r,sin(a)*r),hd([0,cos(a),sin(a)]))};

/* ---- 姿。r=まっすぐ立ったときの場所[横,高さ,前], f=体のどこか。lift=服の厚み。顔は作らない */
const skin=hex('#c48e6c'),lipless=(r,f)=>({c:tint(skin,1-.05*sm(1.50,1.44,r[1]))}),black=hex('#26252c'),soleW=hex('#ece9e4');
// 布のしわ。腕と脚は輪に、胴はななめに寄る
const wr=(r,k=1)=>k*(sin(r[1]*62+r[0]*34+sin(r[2]*30)*2)*.5+sin(r[1]*131-r[0]*50+r[2]*60)*.25);
const armD=r=>hypot(abs(r[0])-.17,r[1]-1.38);
const shoe=(r,c,sole,h)=>r[1]<h?{c:r[1]<.022?sole:c,cloth:1,lift:.007+.006*sm(.05,.0,r[1])}:0;
const knit=(r,c)=>tint(c,.86+.2*sin(r[0]*420)*sin(r[1]*420+r[2]*200));
// 上着の星。升目ごとに1つ、少しずらして置く
const starry=(x,y,q=.088,R=.031)=>{const i=floor(x/q),j=floor(y/q+(i%2)*.5),a=h1(i*7.1+j*3.3),dx=x-(i+.5+(a-.5)*.3)*q,dy=y-(j+.5-(i%2)*.5+(h1(a*9)-.5)*.3)*q,t=atan2(dx,dy)+a*6;return hypot(dx,dy)<R*sr(t)};
const chest=[0,1.285,.086],CS=(x,y)=>hypot(x,y)<sr(atan2(x,y))*chest[2];
const dressed={
  about:(r,f)=>{const[x,y,z]=r,ax=abs(x);
    if(f.head>.5&&y>1.612-(z<0?.045*sm(0,-.08,z):0))return{c:tint(hex('#8b8d97'),.88+.16*sin(atan2(x,z)*46)*(y<1.645?1:.6)),cloth:0,hat:1,lift:.024+(y<1.64?.005:0)};
    if(f.head>.35||y>1.455||f.hand>.5)return lipless(r,f);
    const s=shoe(r,soleW,hex('#c9c6c0'),.085);if(s)return s;
    if(f.arm>.5||y>1.0){const open=z>0&&ax<.052+.03*sm(1.35,1.05,y)&&f.arm<.3;if(open)return{c:hex('#ebe6de'),cloth:1,lift:.006+.002*wr(r)};
      const seam=abs(armD(r)-.02)<.004||y<1.035&&f.arm<.5||(f.arm<.3&&z>0&&abs(y-1.30)<.004);return{c:tint(hex('#6485ad'),(seam?1.35:1)*(.95+.08*sin(r[0]*700)*sin(r[1]*700))),cloth:1,lift:.016+.006*wr(r)}}
    return{c:abs(z+.01)<.012&&ax>.09?soleW:black,cloth:1,lift:.012+.022*sm(.85,.45,y)*sm(.06,.16,y)+.008*wr(r)}},
  aqua:(r,f)=>{const[x,y,z]=r,ax=abs(x);if(f.head>.5||f.hand>.5||y>1.49)return lipless(r,f);
    if(y>1.425&&ax<.085)return{c:knit(r,hex('#a8906c')),cloth:0,lift:.014};
    const s=shoe(r,hex('#1b1a1e'),hex('#3a3840'),.21);if(s)return{...s,lift:s.lift+.010};
    if(f.arm>.5||y>1.03){const w=f.arm>.5||y>1.345,cuff=f.hand>.2||(y<1.065&&f.arm<.5),line=f.arm<.5&&abs(y-1.345)<.005||z>0&&ax<.004;return{c:line?hex('#cfc7b6'):cuff?knit(r,hex('#a8906c')):w?hex('#efe9dd'):hex('#26315a'),cloth:1,lift:cuff?.008:.020+.007*wr(r)}}
    return{c:black,cloth:1,lift:.004+.002*wr(r)}},
  star:(r,f)=>{const[x,y,z]=r,ax=abs(x);if(f.head>.5||f.hand>.5)return lipless(r,f);
    if(y>1.135&&f.arm<.35&&ax<.125-.5*Math.max(0,y-1.33)&&y<1.47){const on=z>0&&CS(x,y-chest[1]);return{c:on?gold:(y<1.147?hex('#24382a'):hex('#31503a')),cloth:1,lift:.004+(on?.002:0)+.0012*wr(r)}}
    if(y>1.035||f.arm>.3)return lipless(r,f);
    if(y>.995){const a=atan2(x,z)*22;return{c:abs(sin(a))>.86&&abs(y-1.015)<.008?hex('#e8e4d8'):hex('#17161a'),cloth:0,lift:.010}}
    const s=shoe(r,hex('#1c1a1c'),hex('#332f30'),.20);if(s)return{...s,lift:s.lift+.006};
    return{c:abs(z)<.006&&ax>.09?hex('#46444a'):black,cloth:1,lift:.010+.016*sm(.85,.5,y)*sm(.18,.3,y)+.007*wr(r)}},
  pop:(r,f)=>{const[x,y,z]=r,ax=abs(x);if(f.head>.5||f.hand>.5||y>1.46)return lipless(r,f);
    const s=shoe(r,soleW,hex('#e0a4bf'),.085);if(s)return s;
    if(f.arm>.5||y>.985){const open=z>0&&ax<.060+.03*sm(1.35,1.0,y)&&f.arm<.3;
      if(open){const q=sin(x*38+4*sin(y*17))*.5+.5;return{c:y>1.44?hex('#8d8fa0'):to(hex('#f3e6ea'),hex('#e58ab5'),q),cloth:1,lift:.006+.002*wr(r)}}
      const edge=y<1.01&&f.arm<.5||f.hand>.2,on=!edge&&(f.arm>.5?starry(x+5,z*1.0+y*.7+3,.082,.032):starry(x*1.1+5,y+(z<0?7:0)));return{c:on?hex('#2c3760'):tint(hex('#d9d2c4'),(edge?.86:1)*(.96+.06*sin(x*600)*sin(y*600))),cloth:1,lift:.017+.006*wr(r)}}
    return{c:tint(hex('#7f9cc0'),(abs(z)<.005&&ax>.09?1.25:1)*(.9+.2*sm(.03,.0,abs(ax-.11))*(z>0?1:0))),cloth:1,lift:.012+.026*sm(.85,.45,y)*sm(.05,.12,y)+.008*wr(r)}}};
// 頭のまわりの向き
const on=(H,x,y,z)=>add(add(add(H.c,H.r,x),H.u,y),H.f,z),dirs=(H,n)=>[0,1,2].map(i=>H.r[i]*n[0]+H.u[i]*n[1]+H.f[i]*n[2]);
const phones=(H)=>{const Y=.0,A=.108,band=(u,v)=>{const t=mix(-.04,1.04,v)*PI,w=u*TAU,r=.007*cos(w);return N3(on(H,cos(t)*(A+.012+r),Y+sin(t)*(.142+r),-.012+sin(w)*.017),dirs(H,unit([cos(t)*cos(w)*2,sin(t)*cos(w)*2,sin(w)*.7])))};
  const cup=(R0,x0,x1)=>(u,v,R)=>{const s=R()<.5?-1:1,a=u*TAU;if(R()<.5){const q=sqrt(v)*R0;return Object.assign(N3(on(H,s*(A+x1),Y-.012+cos(a)*q*1.12,-.012+sin(a)*q),dirs(H,[s,0,0])),{q:sqrt(v)})}return Object.assign(N3(on(H,s*(A+mix(x0,x1,v)),Y-.012+cos(a)*R0*1.12,-.012+sin(a)*R0),dirs(H,[0,cos(a),sin(a)])),{q:1})};
  return[[.9,band,hex('#34323a'),20,.42],[1.1,cup(.050,.004,.030),(u,v,p)=>p.q<.42?hex('#e4e6ec'):p.q<.9?hex('#2c2a31'):hex('#a3a6b0'),20,.42],[.5,cup(.055,-.012,.006),hex('#1a191d'),20,.42]]};
// 縁なしの細いメガネ。金具の粒が並ぶ
const specs=(H,s)=>{const E=[0,1].map(i=>{const d=add(s.eye[i].slice(0,3),H.c,-1);return d[0]*H.u[0]+d[1]*H.u[1]+d[2]*H.u[2]}),y0=(E[0]+E[1])/2-.010,Z=x=>.112-2.6*x*x;
  const at=(x,y)=>on(H,x,y0+y,Z(x)),lensAt=(g,t,k=1)=>{const a=t*TAU,c=cos(a),q=sin(a);return at(g*(.035+k*.029*Math.sign(c)*Math.pow(abs(c),.7)),k*(.0125*Math.sign(q)*Math.pow(abs(q),.8))+.003*g*c*g)};
  const st=[-1,1].flatMap(g=>[[.063,.012],[.066,.002],[.060,-.009],[.016,.010],[.013,.001]].map(([x,y])=>{const c=on(H,g*x,y0+y,Z(x)+.004);return ball(c,.0036)}));
  const arm=g=>t=>on(H,g*mix(.066,.088,sm(0,.35,t)),y0+.006-.004*t,mix(Z(.066),-.01,t));
  return[[.42,any(wire(t=>lensAt(-1,t),.0011),wire(t=>lensAt(1,t),.0011),wire(t=>at(mix(-.010,.010,t),.005+.003*sin(t*PI)),.0016),wire(arm(-1),.0018),wire(arm(1),.0018)),hex('#e6e8ee'),30,.2],[.35,any(...st),hex('#ffffff'),20,.2],
    [.22,(u,v)=>{const g=u<.5?-1:1;return N3(lensAt(g,u*2%1,sqrt(v)*.97),H.f)},hex('#b9a7b4'),30,.09]]};
// 首の鎖
const chain=(s,H,y,rx,rz,c,r=.0026)=>[.22,wire(t=>{const a=t*TAU,q=(s.J['upperarm01.L'].map((v,i)=>(v+s.J['upperarm01.R'][i])/2));const F2=unit([H.f[0],0,H.f[2]]),R2=[F2[2],0,-F2[0]];return[0,1,2].map(i=>q[i]+R2[i]*sin(a)*rx+F2[i]*(cos(a)*rz+.018)+(i===1?y-.045*Math.max(0,cos(a))+.0012*sin(t*400):0))},r),c,20,.3];
const irisP=(i,R)=>{const p=iris(0,0,R,singer.dp(i));p.c=irisC(0,0,p);return p};

// 机のまわりを、姿の後ろへ下げる
const back=(z,a)=>a.map(([w,f,...q])=>[w,(...e)=>{const p=f(...e),n=p.n;return N3([p[0],p[1],p[2]+z],n)},...q]);
export const singer={
  name:'Tinashe',faceless:1,hair:hex('#2a1a14'),brow:hex('#2a1a14'),iris:blk,label:'#1d1820',vinyl:'#eba9c6',words:[],
  glsl:`
#define STARS
float starR(float a){float f=abs(mod(a+.62832,1.25664)-.62832);return .2469/(.2469*cos(f)+.6602*sin(f));}
// 瞳は盤と同じ角度で回るので、最後はそのまま盤になる
void eye(inout vec3 p,inout vec3 n){p.xz=R(sa)*p.xz;n.xz=R(sa)*n.xz;p=vec3(p.x,-p.z,p.y)*.94+vec3(0.,1.45,-.55);n=vec3(n.x,-n.z,n.y);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(k>84.5){eye(p,n);c*=.82+.18*sin(t*1.3+(k-85.)*2.4);}
  else if(k>69.5){float a=t*.22+h*2.4+vel*.5;a=.55*sin(a);p.z+=.62;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.z-=.62;}
  else if(k>54.5){c*=.86+.14*sin(t*1.6+k*2.1);}
  else if(k>39.5){c*=.72+.28*smoothstep(-.2,.05,h+(k-46.)*.012);}
  else if(is(k,36.))eye(p,n);
  else if(is(k,38.)){float x=p.x/1.06+.5,hd=clamp(.5+h*1.5+fract(t*.012),0.,1.);c*=x<hd?1.25:.5;if(abs(x-hd)<.004)c=vec3(1.);}
  else if(is(k,31.)||is(k,32.)){float i=floor(p.x/.076+(is(k,31.)?7.:6.5)),q=pow(.5+.5*sin(i*1.9-t*1.8-h*16.),8.);p.y-=.018*q;c=mix(c,vec3(.95,.55,.72),q*.75);}
  else if(is(k,33.)){ // こぼれる水。流れはスクロールで進む
    float v=fract(p.y+t*.10+h*.7),x=mix(-.42,-.62,v)-.25*sin(v*2.2)*(1.-v);float w=mix(.03,.10,v);p=vec3(x+p.x*w+.018*sin(v*18.+p.x*3.),mix(1.99,.04,v*v*.55+v*.45),-.35+p.z*w);n=normalize(vec3(p.x-x,.2,.6));c*=.7+.5*smoothstep(.3,1.,sin(v*40.+p.x*30.));}
  else if(is(k,37.)){float d=length(p.xz-vec2(-.62,-.35)),w=sin(d*26.-t*3.-h*22.)*exp(-d*1.1);p.y+=w*.022;n=normalize(vec3(-(p.x+.62)*w*1.4,1.,.3+w*.8));c*=.62+.75*smoothstep(.1,.9,w);}
  else if(is(k,21.)||is(k,23.)||is(k,24.)){float i=floor(p.x/4.+.5);p.x-=i*4.;vec3 o=i<.5?vec3(-.98,1.52,.18):i<1.5?vec3(.98,1.72,.05):i<2.5?vec3(-.70,1.92,-.5):vec3(.86,1.02,.52);
    // 星のほうを向いたまま、スクロールで首をふる
    vec3 g=normalize(vec3(0.,1.27,0.)-o+vec3(.9*sin(h*5.+i*1.7+t*.35),.0,.55));float y=atan(g.x,g.z),q=asin(g.y);
    p.yz=R(-q)*p.yz;n.yz=R(-q)*n.yz;float cs=cos(y),sn=sin(y);p.xz=vec2(p.x*cs+p.z*sn,-p.x*sn+p.z*cs);n.xz=vec2(n.x*cs+n.z*sn,-n.x*sn+n.z*cs);p+=o;if(is(k,24.))c*=.75+.35*sin(t*1.6+i*1.3);}
}
// 場面の間: 残りの粒は、画面いっぱいの小さな星空になってから次の場面を組み立てる
#define TRAVEL
#define CS .42
float h1(float x){return fract(sin(x*78.233+1.7)*43758.5453);}
vec3 curtain(vec2 q,vec4 cu,float m,out vec3 n,out vec3 c,out float d){
  float f=q.x*430.,i=floor(f),a=fract(f)*6.28318,z=h1(i+.3),s=.012+.075*pow(h1(i+.7),5.),R0=sqrt(q.y)*starR(a)*s;d=h1(i+.9);
  float w=(h1(i+.5)-.5)*1.2+t*.12;vec2 l=R(w)*(vec2(sin(a),cos(a))*R0);
  vec3 o=vec3(mix(cu.x,cu.y,h1(i)),mix(cu.z,cu.w,fract(h1(i+.1)+(m-.5)*(.10+.25*z))),z*1.1-.7);
  n=vec3(0.,.3,.95);c=mix(vec3(1.,.96,.9),h1(i+.2)<.5?vec3(.97,.62,.78):vec3(1.,.78,.36),step(.55,h1(i+.4)))*(.75+.25*sin(t*2.+i));return o+vec3(l,0.);}`,
  looks:[
  { // 概要: ニット帽とデニムの上着
    body:dressed.about,hatY:.028,cloth:{},hair:{curl:{w:7,size:.42}},hairC:v=>to(hex('#7a4526'),hex('#c98650'),sm(.1,1,v)),
    kind:40,star:(j,u,v)=>{const s=WALL[j],p=tiny(u,v,s[3]);return[[s[0]+p[0],s[1]+p[1],s[2]+p[2]],unit([p[0]*6,p[1]*6,1]),hex('#ffe9a8'),.8]},
    props:()=>back(-.62,[[2.6,screen,track,38,.95],[.34,any(box([0,SC[1]+SY/2+.012,SC[2]],[SX+.05,.024,.03]),box([0,SC[1]-SY/2-.012,SC[2]],[SX+.05,.024,.03]),box([-SX/2-.012,SC[1],SC[2]],[.024,SY,.03]),box([SX/2+.012,SC[1],SC[2]],[.024,SY,.03]),pipe([0,.76,SC[2]-.02],[0,SC[1]-SY/2,SC[2]-.02],.03)),steel,20,.8],
      [1.7,box([0,.735,.12],[1.5,.05,.86]),(u,v,p)=>tint(hex('#8a5f49'),.8+.2*sin(p[2]*70+sin(p[0]*5)*3)),20,1.05],[.5,any(...[[-.68,-.24],[.68,-.24],[-.68,.48],[.68,.48]].map(([x,z])=>pipe([x,0,z],[x,.71,z],.018))),blk,20,.8],
      [1.0,keyW,white,31,.85],[.35,keyB,blk,32,.75],[.3,box([0,.785,.33],[KW*14+.06,.04,.30]),blk,20,.8],
      [.22,any(pipe([.66,.76,.0],[.60,1.08,.04],.008),pipe([.60,1.08,.04],[.50,1.10,.26],.008)),steel,20,.5],[.24,pipe([.50,1.05,.28],[.50,1.18,.28],.034),(u,v)=>sin(u*70)*sin(v*70)>0?hex('#e7e7ee'):hex('#6b6d78'),20,.5],[.018,dust(1.0),pink,7]])},
  { // 2014: みずがめ座から水がこぼれて、床に広がる
    body:dressed.aqua,cloth:{},hair:{curl:{w:9,size:.42}},hairC:v=>to(hex('#5f2f1a'),hex('#c4733a'),sm(.05,.9,v)),
    kind:55,star:(j,u,v)=>{const s=SKY[j],p=tiny(u,v,s[3]*1.5);return[[s[0]+p[0],s[1]+p[1],s[2]+p[2]],unit([p[0]*8,p[1]*8,1]),to(white,amber,(j*.37)%1*.7),.7]},
    props:()=>[[.9,links,hex('#ffd9a8'),30,.6],[2.2,(u,v,R)=>{const a=u*TAU,q=sqrt(R());return N3([cos(a)*q,v,sin(a)*q],[0,0,1])},(u,v)=>to(hex('#ffcf94'),hex('#e8f0ff'),sin(v*44)*.5+.5),33,.7],
      [3.4,flat(1.5,.02),(u,v)=>to(hex('#e59a4c'),hex('#28365e'),sm(.0,.75,v)),37,1.0],[.03,dust(1.1),amber,7]]},
  { // 2024: 砂漠の大きな星と、それを見張るカメラ
    body:dressed.star,cloth:{},hair:{curl:{w:9,size:.42}},hairC:v=>to(hex('#6b4a30'),hex('#dcb277'),sm(.05,.85,v)),
    kind:70,star:big,
    props:()=>[[4.2,dune,(u,v,p)=>tint(sand,.86+.5*p[1]*4),35,1.2],[.9,poles,hex('#6d7a68'),20,1.0],
      [2.0,cams(box([0,0,0],[.13,.11,.27])),hex('#aeb6a6'),21,1.4],[.35,cams(pipe([0,0,.13],[0,0,.185],.05)),hex('#33403a'),23,.6],[.2,cams((u,v)=>{const a=u*TAU,r=.045*sqrt(v);return N3([cos(a)*r,sin(a)*r,.18],[0,0,1])}),(u,v)=>v<.25?hex('#ff5a4a'):hex('#0f1714'),24,.5],[.03,dust(1.3),hex('#e8cf9a'),7]]},
  { // 2026: 14の星が輪に並んだ瞳。その前に立つ姿
    body:dressed.pop,cloth:{},hair:{hair:{w:9,size:.42},tend:{w:1.6,size:.34,spread:.0012,sway:.05,ribbon:.0028}},hairC:v=>hex('#241f26'),
    kind:85,star:(j,u,v)=>{const a=-PI+(j+.5)/K*TAU,r=.52,p=tiny(u,v,.092),x=r+p[1],z=p[0];return[[cos(a)*x-sin(a)*z,.045+p[2],sin(a)*x+cos(a)*z],unit([p[0]*2,1,p[1]*2]),white,.8]},
    props:s=>[[26,()=>N3([0,0,0],[0,1,0]),white,36,1.9,0,irisP],...phones(s.head),...specs(s.head,s),chain(s,s.head,.052,.066,.062,hex('#e8b84a'),.0036),chain(s,s.head,.0,.085,.085,hex('#cfd2da')),
      [4,flat(.95,.0),tie0,35,1.0],[.10,dust(1.1),pink,7]]}],
  scenes:[
   {n:'Record',phone:1.42,c:'#8c4a6d',cam:[[1,3.95,1.45,0]],key:1.0,amb:.26,sp:1.0,rim:'#ffd3e6',fl:0},
   {n:'About',phone:1.5,c:'#6d4a78',cam:[[1.04,3.95,1.4,.22],[1.15,4.7,1.4,.35]],amb:.42,sp:.25,rim:'#ffc6dc'},
   {n:'2014',phone:1.45,c:'#a4601f',cam:[[1.02,4.2,1.1,-.12],[1.1,4.7,1.1,-.25]],key:1.0,amb:.5,sp:.4,rim:'#ffcf8a',fl:.2},
   {n:'2024',phone:1.5,c:'#3f5a33',cam:[[1.04,4.1,1.15,.1],[1.2,4.6,1.1,.3]],key:1.05,amb:.32,sp:.5,rim:'#ffe08a'},
   {n:'2026',phone:1.5,c:'#b0527f',cam:[[1.02,4.1,1.4,0],[1.38,2.3,1.38,0]],key:.9,amb:.5,sp:.5,rim:'#ffd0e6'},
   {n:'Record',phone:1.42,c:'#8c4a6d',cam:[[1,3.95,1.45,0]],key:1.0,amb:.26,sp:1.0,rim:'#ffd3e6',fl:0}],
};
