// JENNIEだけの部分: 色、髪、衣装、場面の小物、幕の動き。顔はまだ作っていない(faceless)
import {hex,tint,mix,clamp,sm,unit,add,cross,N3,dust,G1,G2,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const red=hex('#c3151f'),pale=hex('#f3ece4'),pink=hex('#f2a3b4'),blk=hex('#24222a'),steel=hex('#b9bcc6');

/* 種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。動きは下の glsl の act にある */
// 左右に分かれた幕。x は中央からの距離
const drape=(h,z)=>(u,v)=>{const s=u<.5?-1:1,x=(u*2%1)*1.5;return N3([s*Math.max(x,.001),v*h,z],[0,0,1])};
// 横に置いた円(床)
const flat=(r,y,q=.5)=>(u,v)=>{const a=u*TAU,d=r*Math.pow(v,q);return N3([cos(a)*d,y,sin(a)*d],[0,1,0])};
// 縦の筒
const tube=(x,z,r,y0,y1)=>(u,v)=>{const a=u*TAU;return N3([x+cos(a)*r,mix(y0,y1,v),z+sin(a)*r],[cos(a),0,sin(a)])};
const ball=(c,r,k=1)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU;return N3([c[0]+cos(a)*q*r,c[1]+y*r*k,c[2]+sin(a)*q*r],[cos(a)*q,y,sin(a)*q])};

// 4本の光。n.x に元の場所を入れておき、スクロールで中央の1か所に集める
const beam=(u,v)=>{const i=floor(u*4),a=(u*4-i)*TAU,x=[-.9,-.3,.3,.9][i],r=mix(.24,.035,v)*(.75+.25*sin(v*900));return N3([x+cos(a)*r,v*2.35,sin(a)*r-.1],[x,0,0])};

// 羽。1枚ずつ、軸と細かい筋を持たせる
const FE=[];for(const [row,m,l0,l1,w,z] of [[0,12,.62,.92,.062,-.03],[1,11,.42,.55,.058,.0],[2,10,.24,.30,.05,.025],[3,8,.13,.17,.042,.045]])for(let i=0;i<m;i++){
  const k=i/(m-1),ax=mix(.07,.60,k),ay=mix(1.12,1.52,Math.pow(k,.75))-.05*sin(k*PI); // 羽の腕の線
  const an=mix(-1.75,.62,Math.pow(k,1.25)); // 先の向き
  FE.push({x:ax,y:ay,a:an,l:mix(l0,l1,sin(k*2.3+.35)),w,z:z+.004*(i%2),row})}
const cum=[0];FE.forEach(f=>cum.push(cum.at(-1)+f.l*f.w));
const wing=(u,v,R)=>{const s=R()<.5?-1:1,q=R()*cum.at(-1);let i=0;while(i<FE.length-1&&cum[i+1]<q)i++;const f=FE[i],t=v,c=u*2-1,
  wd=f.w*(t<.12?.35+t*5.4:1)*sqrt(1-Math.pow(t,5)),bend=-.10*t*t*f.l,ca=cos(f.a),sa=sin(f.a),L=t*f.l,W=c*wd+bend;
  const p=N3([s*(f.x+ca*L-sa*W),f.y+sa*L+ca*W,-.24+f.z+.03*(1-c*c)-.12*t*t*f.l],unit([s*(-sa)*c*.75,ca*c*.75,.8]));p.t=t;p.c=c;p.row=f.row;return p};
const wingC=(u,v,p)=>{const b=abs(p.c),bar=.86+.14*sin((p.t*3-b*.8)*46);return tint(pale,1.18*(b<.07?.74:bar)*(b>.9?.72:1)*(.80+.2*p.t)*(p.row===3?1.04:1))};
// 舞い落ちる羽
const loose=(u,v,R)=>{const i=floor(R()*16),x=((i*G1)%1-.5)*2.5,y=(i*G2)%1*2.4,z=((i*.37)%1-.5)*1.1+.1,a=i*2.4,c=u*2-1,t=v,L=(t-.5)*.17,W=c*.022*sqrt(1-Math.pow(abs(t*2-1),3));
  return N3([x+cos(a)*L-sin(a)*W,y+sin(a)*L+cos(a)*W,z+.03*sin(t*3)],unit([c*.6,.3,.8]))};

// 月。海とクレーター
const CR=Array.from({length:44},(_,i)=>{const y=1-2*((i*G1+.13)%1),a=(i*G2+.4)%1*TAU,q=sqrt(1-y*y);return[cos(a)*q,y,sin(a)*q,.045+.15*Math.pow((i*.4142)%1,3)]});
const SEA=[[-.35,.45,.82,.36],[.18,.52,.83,.27],[-.52,.02,.85,.33],[.42,.2,.88,.25],[.5,-.12,.85,.2],[-.2,-.32,.92,.24],[.1,.1,-.99,.4],[-.8,.3,-.5,.4]].map(a=>[...unit(a),a[3]]);
const MC=[0,1.16,-1.3],MR=.98;
const moon=(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU,d=[cos(a)*q,y,sin(a)*q];let n=[...d],k=1;
  const e=.05*sin(d[0]*9+d[1]*7)+.04*sin(d[2]*13-d[1]*11);for(const s of SEA){const l=Math.hypot(d[0]-s[0],d[1]-s[1],d[2]-s[2])+e;k-=.40*sm(s[3],s[3]*.62,l)}
  k=Math.max(k,.52);for(const c of CR){const x=d[0]-c[0],yy=d[1]-c[1],z=d[2]-c[2],l=Math.hypot(x,yy,z)/c[3];if(l<1.35){const g=l<1?l*l*.75:-(1.35-l)*1.6;n=[n[0]-x/c[3]*g,n[1]-yy/c[3]*g,n[2]-z/c[3]*g];k*=l<.8?.9:l<1.1?1.12:1}}
  const p=N3([MC[0]+d[0]*MR,MC[1]+d[1]*MR,MC[2]+d[2]*MR],unit(n));p.k=k*(.94+.06*sin(d[0]*60+d[1]*83));return p};
// 2本のリボン。月のまわりで、近づいたり離れたりする
const RB=(s,a)=>{const w=a+s*PI,r=1.16+.08*sin(a*2+s*2);return[cos(w)*r,1.12+.5*sin(a*1.5+s*2.1)+.13*sin(a*4+s),sin(w)*r*.92-1.3]};
const ribbon=(u,v)=>{const s=u<.5?0:1,a=(u*2%1)*3.7,p=RB(s,a),q=RB(s,a+.01),T=unit(q.map((x,i)=>x-p[i])),tw=a*2.2+s,B=unit([sin(tw)*.45*cos(a+s*PI),1,sin(tw)*.45*sin(a+s*PI)]),t=(u*2%1),W=(v-.5)*.13*sm(0,.06,t)*sm(1,.9,t);
  return N3(p.map((x,i)=>x+B[i]*W),unit(cross(T,B)))};
const sea=(u,v)=>{const a=u*TAU,d=.15+1.75*sqrt(v);return N3([cos(a)*d,.0,sin(a)*d-.1],[0,1,0])};
const seaC=(u,v,p)=>to(hex('#1b1e2c'),pale,clamp(Math.exp(-(p[0]*p[0])/.11)*(.55+.45*sin(p[2]*70+p[0]*9))*.9));

// 宝石。7角形のカット(人生の7つの段階)。面ごとに平らな向きを持つ
const GC=[-.50,1.95,.28],GS=.52,GF=(()=>{const F=[],P=(r,y,k)=>[cos(k/7*TAU)*r,y,sin(k/7*TAU)*r],add=(a,b,c,t)=>{let n=unit(cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i])));const m=a.map((v,i)=>(v+b[i]+c[i])/3);if(n[0]*m[0]+n[1]*m[1]+n[2]*m[2]<0)n=n.map(v=>-v);const e=cross(b.map((v,i)=>v-a[i]),c.map((v,i)=>v-a[i]));F.push({a,b,c,n,t,A:Math.hypot(...e)})};
  const T=.25,M=.35,G=.43,yt=.2,ym=.125,yg=.03,yl=-.02;for(let k=0;k<7;k++){add([0,yt,0],P(T,yt,k),P(T,yt,k+1),1.15);
    add(P(T,yt,k),P(T,yt,k+1),P(M,ym,k+.5),1.0);add(P(T,yt,k),P(M,ym,k-.5),P(G,yg,k),.85);add(P(T,yt,k),P(M,ym,k+.5),P(G,yg,k),.95);
    add(P(M,ym,k+.5),P(G,yg,k),P(G,yg,k+.5),1.2);add(P(M,ym,k+.5),P(G,yg,k+1),P(G,yg,k+.5),.8);
    for(const j of[0,.5]){add(P(G,yg,k+j),P(G,yg,k+j+.5),P(G,yl,k+j),1.3);add(P(G,yl,k+j),P(G,yl,k+j+.5),P(G,yg,k+j+.5),1.3)}
    add(P(G,yl,k),P(G,yl,k+.5),P(.2,-.26,k+.25),.72);add(P(G,yl,k+.5),P(G,yl,k+1),P(.2,-.26,k+.75),1.05);add(P(G,yl,k+.5),P(.2,-.26,k+.25),P(.2,-.26,k+.75),.6);add(P(G,yl,k),P(.2,-.26,k-.25),P(.2,-.26,k+.25),.9);
    add([0,-.47,0],P(.2,-.26,k+.25),P(.2,-.26,k+.75),1.1);add([0,-.47,0],P(.2,-.26,k-.25),P(.2,-.26,k+.25),.7)}
  let s=0;F.forEach(f=>f.s=s+=f.A);return F})();
const gem=(u,v,R)=>{const q=R()*GF.at(-1).s,f=GF.find(f=>f.s>=q);if(u+v>1){u=1-u;v=1-v}const w=1-u-v,p=N3([0,1,2].map(i=>GC[i]+(f.a[i]*w+f.b[i]*u+f.c[i]*v)*GS),f.n);p.e=Math.min(u,v,w)*sqrt(f.A)*.75;p.t=f.t;p.w=w;return p};
const gemC=(u,v,p)=>p.e<.0035?hex('#ff9a9a'):tint(to(hex('#7d0613'),hex('#f0243a'),clamp(p.t-.45+.35*p.w)),1.05);
// 赤い布をかけた丸い台
const cloth=(u,v)=>{const a=u*TAU,R0=.66,k=v<.42?0:(v-.42)/.58,f=cos(a*21+sin(a*3)*1.4),r=k?R0+.02+k*(.045+.035*f):R0*sqrt(v/.42),y=.36-(k?k*.36:0);return N3([cos(a)*r,y,sin(a)*r],k?unit([cos(a)+sin(a)*.75*sin(a*21+sin(a*3)*1.4)*k,.1,sin(a)-cos(a)*.75*sin(a*21+sin(a*3)*1.4)*k]):[0,1,0])};

// ---- 髪と衣装。r は「まっすぐ立った姿勢」での場所(手首 x=.45, ひざ y=.50, 腰 y=1.0, 首 y=1.43)
const skin=hex('#e2b79e'),ink=hex('#17161b'),grey=hex('#cfd0d4'),sand=hex('#c8b795'),chrome=hex('#e8ebf2'),shirt=hex('#f1eee8'),dress=hex('#cf1722'),deep=hex('#8f0d18');
const S=c=>({c}),W=(c,lift=.004)=>({c,cloth:1,lift}),plain=(c,k=.05)=>(u,v)=>tint(c,1-k+k*sin(u*260)),dk=(c,f)=>(u,v)=>tint(c,f(u,v));
// 布のバラ
const rose=(a,z)=>{const n=unit(a.slice(3)),X=unit(cross([0,1,0],n)),Y=cross(n,X);return(u,v)=>{const k=floor(u*6),t=(u*6-k)*TAU,q=z*(.14+k*.16)*(1+.13*sin(t*5+k*2))*(.72+.42*v),l=z*((1-k/6)*.7+v*.32);return add(add(add(a.slice(0,3),X,cos(t+k)*q),Y,sin(t+k)*q),n,l)}},roseC=u=>tint(dress,.5+.65*u);
const heel=(J,s)=>{const f=J['foot.'+s];return(u,v)=>{const a=u*TAU,h=f[1]-.055,q=.005+.012*v*v;return N3([f[0]+cos(a)*q,v*h,f[2]-.035+sin(a)*q],[cos(a),0,sin(a)])}};
const heelUp=(J,s)=>{const g=heel({['foot.'+s]:add(J['foot.'+s],[0,-.36,0])},s);return(u,v)=>{const p=g(u,v),n=p.n;return N3(add(p,[0,.36,0]),n)}};
const rod=(a,b,q)=>{const d=unit(add(b,a,-1)),X=unit(cross([.3,1,.2],d)),Y=cross(d,X);return(u,v)=>{const t=u*TAU,n=add(X.map(x=>x*cos(t)),Y,sin(t));return N3(add(a.map((x,i)=>mix(x,b[i],v)),n,q),n)}};
const cargo=(u,v)=>tint(sand,(.92+.08*sin(u*300))*(abs(v-.47)<.012||abs(v-.62)<.006?.62:1)),braid={w:.9,free:1,spread:.0006,size:.34,ribbon:.0022,sway:.12};

export const singer={
  faceless:1,hair:hex('#1a1416'),brow:hex('#1a1416'),iris:ink,
  name:'JENNIE',label:'#141216',vinyl:'#c8202c',words:[],
  glsl:`
float fold(float x,float y){return .055*sin(x*21.+.5*sin(y*2.1))+.018*sin(x*53.+y);}
vec3 foldN(float x,float y,float g){return normalize(vec3(-(1.15*cos(x*21.+.5*sin(y*2.1))+.95*cos(x*53.+y))*g,.05,1.));}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(is(k,21.)){float a=t*.05+h*.7;p.z+=1.3;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.z-=1.3;
    float q=smoothstep(-.05,.3,h+(p.y-1.12)*.09);c*=mix(vec3(1.),vec3(.98,.13,.12),q);p.y+=(h-.0)*.10;}
  else if(is(k,22.)){float a=t*.3+h*2.6+vel*.6;p-=vec3(-.50,1.95,.28);p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;float b=.38;p.yz=R(b)*p.yz;n.yz=R(b)*n.yz;p+=vec3(-.50,1.95+.018*sin(t*.9),.28);
    c*=.75+1.1*pow(max(0.,dot(n,normalize(vec3(-.35,.5,.8)))),5.)+.5*pow(max(0.,dot(n,normalize(vec3(.8,-.1,.6)))),7.);}
  else if(is(k,30.)||is(k,37.)){float s=p.x<0.?-1.:1.,x=abs(p.x)/1.5,o=is(k,37.)?.62:smoothstep(-.42,.10,h),g=is(k,37.)?.80:mix(.10,.90,o)*(1.-.10*smoothstep(1.4,.2,p.y)*sin(p.y*2.));
    float X=x*2.1,w=is(k,37.)?.40:mix(1.5,.22,o);p.x=s*(g+x*w);float sw=sin(t*.7+x*5.+s)*.012;p.z+=fold(X,p.y)*(1.+o)+sw;n=foldN(X,p.y,.9+.7*o);n.x*=s;c*=.62+.38*smoothstep(-.06,.06,fold(X,p.y));}
  else if(is(k,31.)){float s=p.x<0.?-1.:1.,x=abs(p.x),o=smoothstep(-.45,.05,h),a=(1.-o)*.85*smoothstep(.0,.5,x);vec2 d=vec2(x-.07,p.y-1.2);d=R(a)*d;x=d.x+.07;p.y=d.y+1.2;
    float f=(.16+.13*sin(t*1.5-x*1.8))+abs(vel)*.3;p.x=s*x*cos(f);p.z-=x*sin(f)*.9;n=normalize(vec3(n.x+s*sin(f),n.yz));
    float q=smoothstep(.0,.28,h+.16*x-.10+.03*r.x);c*=mix(vec3(1.),vec3(.86,.09,.11),q);}
  else if(is(k,33.)){float y=mod(p.y-t*.07-h*.5,2.4);p.x+=sin(y*4.+p.z*9.)*.09;p.y=y;c*=mix(vec3(1.),vec3(.86,.09,.11),smoothstep(.0,.25,h));}
  else if(is(k,32.)){float a=t*.22+h*2.2+vel*.5;p.z+=1.3;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.z-=1.3;p.y+=.035*sin(t*1.1+p.x*5.);c*=mix(vec3(1.),vec3(.10,.05,.07),smoothstep(-.02,.28,h));}
  else if(is(k,34.)){float o=smoothstep(-.35,.22,h);p.x-=n.x*(1.-p.y/2.35)*o;n=vec3(0.,0.,1.);c*=.5+.5*fract(r.y*7.+t*.1);}
  else if(is(k,36.)){float w=sin(p.x*7.+t*1.1)+sin(p.z*11.-t*1.5);p.y+=w*.011;n=normalize(vec3(cos(p.x*7.+t*1.1)*.18,1.,.35));c*=mix(vec3(1.),vec3(.95,.14,.13),smoothstep(-.02,.28,h));}
}
// 場面の間: 粒がいちど赤い幕になり、中央から開いて次の場面になる。cu=[左,右,下,上] は画面いっぱいの範囲
#define TRAVEL
vec3 curtain(vec2 q,vec4 cu,float m,out vec3 n,out vec3 c,out float d){
  float X=mix(cu.x,cu.y,q.x),Y=mix(cu.z,cu.w,q.y),s=X<0.?-1.:1.,w=X<0.?-cu.x:cu.y;d=abs(X)/w;
  float o=smoothstep(.54,.98,m)*(1.-.25*sin(q.y*3.1416)),x=s*w*mix(d,.86+.3*d,o),z=fold(X,Y)*(1.+.8*o)+.05*sin(Y*2.+t*.9+X*2.)*(1.-q.y);
  n=foldN(X,Y,1.);c=vec3(.78,.075,.10)*(.45+.55*smoothstep(-.06,.055,fold(X,Y)))*(.72+.28*q.y);
  c+=vec3(.42,.27,.12)*smoothstep(.012,.0,abs(q.y-.085))*1.2;return vec3(x,Y,z+.15);}`,
  looks:[
  { // 概要: 開いた幕、マイク、4本の光(BLACKPINKの4人)が1か所に集まる
    // like JENNIE の姿: 2本の三つ編み、短い上着、砂色のカーゴパンツ
    body:(p,f)=>{const[x,y,z]=p,ax=abs(x);if(f.head>.35||f.hand>.5)return S(skin);if(y>1.40&&f.arm<.5)return y<1.422?W(chrome,.007):S(skin);if(f.arm>.5)return S(skin);
      if(y>.78)return abs(ax-.062)<.008||(abs(y-1.235)<.008&&ax<.14)||(abs(y-1.035)<.018)?W(ink,.007):W(grey,.0045);return y<.13?W(ink,.005):W(sand,.002)},
    cloth:{pants:{w:.8,col:plain(sand)},cargoL:{w:1.6,col:cargo},cargoR:{w:1.6,col:cargo},warmL:{w:.35,col:plain(grey)},warmR:{w:.35,col:plain(grey)},slvL:{w:.25,col:plain(grey)},slvR:{w:.25,col:plain(grey)}},
    hair:{slick:{w:1.2,size:.4},braidL:braid,braidR:braid},
    props:({J})=>{const h=J['finger2-1.L'],X=h[0]+.005,Z=h[2]+.012,K=[X-.10,1.475,Z-.02];return[[5.5,drape(2.5,-.45),red,37,1.05],[2.6,beam,pink,34,.42],[.5,flat(.62,.0),(u,v)=>v>.93?pink:hex('#5a4146'),35,.9],
      [.3,tube(X,Z,.008,.03,1.36),steel,20,.5],[.10,(u,v)=>{const a=u*TAU,q=.13*sqrt(v);return N3([X+cos(a)*q,.03,Z+sin(a)*q],[0,1,0])},steel,35,.5],
      [.05,rod([X,1.36,Z],[K[0]+.02,K[1]-.05,K[2]],.007),steel,20,.4],[.20,ball(K,.040,1.1),(u,v)=>sin(u*90)*sin(v*60)>0?hex('#d9dbe2'):hex('#6b6d78'),20,.4],[.05,dust(1.05),pink,7]]}},
  { // 2018: 白い羽が開いて、赤くなる
    // 赤いドレス。前は短いひだ、後ろは長い布。肩にバラ
    body:(p,f)=>{const[x,y]=p;if(f.arm>.4||f.hand>.4||f.head>.35)return S(skin);if(y>1.452&&y<1.474)return W(dress,.004);if(y>.76&&y<1.30)return W(dress,.003);return y<.62?W(ink,.003):S(skin)},hairc:hex('#2a1a18'),
    cloth:{bodice:{w:.9,col:plain(dress)},under:{w:.4,col:plain(deep)},pep:{w:1.3,col:dk(dress,(u,v)=>.86+.2*v),sway:(u,v)=>v*.3},pep2:{w:.9,col:dk(dress,(u,v)=>.92+.14*v),sway:(u,v)=>v*.3},train:{w:2.1,col:dk(dress,(u,v)=>.88+.1*sin(u*90)),sway:(u,v)=>v*v*.7},bootL:{w:.7,col:plain(ink)},bootR:{w:.7,col:plain(ink)}},
    hair:{hair:{w:2.4}},
    props:({J})=>[[.40,rose(J.rose,.075),roseC,35,.5],[.04,heel(J,'L'),ink,20,.4],[.04,heel(J,'R'),ink,20,.4],[9,wing,wingC,31,1.05],[.9,loose,pale,33,.6],[.3,flat(.8,0),hex('#4a4548'),35,.8],[.06,dust(1.05),pale,7]]},
  { // 2023: 大きな月と、2本のリボン。月は赤くなり、リボンは影になる
    // 赤いホルターネック、チュールのスカート、二つ結び
    body:(p,f)=>{const[x,y,z]=p,ax=abs(x);if(f.hand>.4||f.head>.35)return S(skin);if(f.arm>.4)return x<0&&ax>.40&&ax<.445?W(dress,.005):S(skin);if(y>1.30&&y<1.435&&ax<.095+.35*(1.40-y))return W(dress,.004);if(y>.76&&y<=1.30)return W(dress,.003);return y<.085?W(deep,.004):S(skin)},
    cloth:{bodice:{w:.8,col:plain(dress)},under:{w:.4,col:plain(deep)},...Object.fromEntries([0,1,2].map(i=>['tul'+i,{w:.95,size:.8,col:dk(dress,(u,v)=>.74+.42*v),sway:(u,v)=>v*.5}])),legL:{w:.7,col:dk(dress,(u,v)=>.9)},legR:{w:.7,col:dk(dress,(u,v)=>.9)}},
    hair:{slick:{w:1.2,size:.4},tailL:{w:1.1,free:1,ribbon:.005},tailR:{w:1.1,free:1,ribbon:.005}},
    props:({J})=>[...[0,1,2,3,4].map(i=>[.13,rose(J['n'+i],i<3?.036:.03),roseC,35,.45]),[.05,rose(J.tieL,.02),roseC,35,.4],[.05,rose(J.tieR,.02),roseC,35,.4],[13,moon,(u,v,p)=>tint(pale,p.k*1.1),21,2.1],[2.2,ribbon,(u,v)=>abs(v-.5)>.44?hex('#ff7f80'):hex('#d8182a'),32,.85],[2,sea,seaC,36,.8],[.06,dust(1.05),pale,7]]},
  { // 2025: 黒い幕のすき間、赤い布の台、7角形のルビー
    // ジャケットの姿: 前髪をそろえた赤い直毛、白いえり、黒いネクタイと黒い服、柄のタイツ、白いレッグウォーマー
    lift:.36,hairc:hex('#c4131d'),
    body:(p,f)=>{const[x,y,z]=p;if(f.arm>.4||f.hand>.4||f.head>.35)return S(skin);if(y>1.425)return S(skin);if(y>.74)return W(ink,.004);if(y<.10)return W(ink,.004);const a=Math.atan2(z-.03,abs(x)-.13),q=abs(((a*3.2+y*22)%1+1)%1-.5)<.09||abs(((a*3.2-y*22)%1+1)%1-.5)<.09;return{c:q?hex('#3a2624'):hex('#b98a78')}},
    cloth:{bodice:{w:.9,col:plain(ink)},short:{w:.6,col:plain(ink)},shlL:{w:.3,col:plain(ink)},shlR:{w:.3,col:plain(ink)},slvL:{w:.35,col:plain(ink)},slvR:{w:.35,col:plain(ink)},warmL:{w:.8,col:plain(hex('#efdcd4'))},warmR:{w:.8,col:plain(hex('#efdcd4'))},collar:{w:.4,size:.8,col:plain(shirt)}},
    hair:{hair:{w:2.8},bang:{w:.9,free:1,spread:.0014,ribbon:.006,sway:0,size:.42}},
    props:({J})=>[[.16,(u,v)=>{const T=J.tie,w=(v<.12?.013-.03*v:.009+.017*(v-.12)*sm(1.02,.93,v)),y=-v*.30;return N3([T[0]+(u-.5)*2*w,T[1]+y,T[2]+.022+.016*sin(v*2.2)+.004*(1-abs(u-.5)*2)],unit([(u-.5)*.6,0,1]))},hex('#4a4756'),35,.5],[.04,heelUp(J,'L'),ink,20,.4],[.04,heelUp(J,'R'),ink,20,.4],[6,drape(2.6,-.32),blk,30,1.05],[2,gem,gemC,22,.72],[3.6,cloth,(u,v)=>tint(hex('#c9141f'),v<.42?.9:.72+.3*(.5+.5*cos(u*TAU*21+sin(u*TAU*3)*1.4))),35,1.25],[.05,dust(.9),hex('#ff5a63'),7]]}],
  scenes:[
   {n:'Record',phone:1.42,c:'#8f1219',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ff9aa0',fl:0},
   {n:'About',phone:1.45,c:'#a13a4c',cam:[[1.0,3.7,1.25,.06],[1.02,4.5,1.15,.25]],amb:.34,sp:.35,rim:'#ffc0cb'},
   {n:'2018',phone:1.8,c:'#8d8286',cam:[[1.0,4.0,1.2,-.08],[1.04,4.7,1.1,-.3]],amb:.36,rim:'#ffffff'},
   {n:'2023',phone:1.42,c:'#4a5374',cam:[[1.0,4.2,1.05,0],[1.04,5.0,.95,.15]],key:1.15,amb:.5,sp:.1,rim:'#ff8f86',fl:.2},
   {n:'2025',c:'#b3161c',cam:[[1.24,4.3,1.35,.05],[1.12,5.1,1.2,-.2]],phone:1.35,key:1.1,amb:.26,sp:.9,rim:'#ff4a55'},
   {n:'Record',phone:1.42,c:'#8f1219',cam:[[1,3.95,1.45,0]],key:1.05,amb:.2,sp:1.1,rim:'#ff9aa0',fl:0}],
};
