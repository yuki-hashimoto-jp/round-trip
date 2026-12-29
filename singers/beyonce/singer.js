// Beyoncéだけの部分: 色、場面の小物、馬と手の動き。姿は figure.js と data.js から作る。顔はまだない
import {hex,tint,mix,clamp,sm,unit,N3,G1,G2,TAU,rnd} from '../parts.js';
import {horse} from './horse.js';import {H} from './data.js';
const {sin,cos,abs,sqrt,floor,hypot,PI}=Math;
const gold=hex('#e8b64a'),silver=hex('#cfd8e2'),paper=hex('#f2f1ed'),soil=hex('#8a6a50'),red=hex('#c4232e'),blue=hex('#2b41a8'),leather=hex('#8a5230');

/* 35枚の金の盤(グラミー賞の数)。5段に7枚ずつ、うしろに並ぶ。場所は glsl で決める */
const medals=(u,v,R,i)=>{const d=i%35,q=sqrt(R()),b=R()*TAU,g=sin(q*42),p=N3([cos(b)*q*.158,sin(b)*q*.158,0],unit([cos(b)*g*.10,sin(b)*g*.10,1]));
  p.col=q<.10?hex('#0b0b0d'):q<.34?hex('#2a2118'):tint(gold,(g>-.7?1:.8)*(q>.965?1.15:1));p.sway=((d%5)*8+floor(d/5))/255;return p};
const flat=(r,y,q=.5)=>(u,v)=>{const a=u*TAU,d=r*Math.pow(v,q);return N3([cos(a)*d,y,sin(a)*d],[0,1,0])};

/* 姿。r は、まっすぐ立ったときの場所(身長1.7) */
const skin=hex('#b87f58'),honey=hex('#a97a45'),brown=hex('#5f3d25'),plat=hex('#fff8ec'),black=hex('#17161a'),white=hex('#ebe8e2');
const line=(q,w)=>abs(((q%1)+1)%1-.5)<w;
const looks={
  about:{hairc:honey,cloth:{bodice:{w:.9,col:(u,v)=>tint(gold,.80+.35*abs(sin(u*170)*sin(v*70)))},skirt:{w:3.2,col:(u,v)=>tint(gold,.72+.40*abs(sin(u*210+v*9)*sin(v*190))),sway:(u,v)=>v*v*.6}},hair:{hair:{w:2.4}},body:()=>({c:skin})},
  fierce:{hairc:brown,cloth:{},hair:{hair:{w:2.2}},body:(r,f)=>{const[x,y]=r,ax=abs(x);
    if(f.head>.35)return{c:skin};if(x>0&&(f.hand>.3||f.arm>.6&&x>.40))return{c:line(x*17+y*6,.44)?tint(silver,1.1):tint(silver,.25),cloth:1,raw:1,kind:27,lift:.004};
    if(y<.055)return{c:black,cloth:1,raw:1,lift:.004};if(f.arm<.5&&y>.80+ax*.95&&y<1.375-x*.55)return{c:black,cloth:1,lift:.004};return{c:y<1?tint(skin,.86):skin}}},
  mirror:{hairc:honey,cloth:{},hair:{hair:{w:3.2,size:.46,sway:.25}},body:(r,f)=>{const[x,y,z]=r,ax=abs(x);
    if(f.head>.35)return{c:skin};if(f.hand>.3)return{c:skin};if(y<.078||y>.115&&y<.128)return{c:silver,cloth:1,raw:1,kind:27,lift:.005};
    if(f.arm>.5)return x*x>.30*.30&&line(ax*14,.12)?{c:silver,cloth:1,raw:1,kind:27,lift:.005}:{c:skin};
    if(y>.79+ax*.50&&y<1.435){const rib=ax<.011||line(y*19-ax*2.6,.17);return{c:rib?tint(silver,1.15):tint(silver,.42),cloth:1,raw:1,kind:27,lift:rib?.008:.003}}
    if(y>.60&&y<.80&&line(y*15+ax*2,.09))return{c:silver,cloth:1,raw:1,kind:27,lift:.005};return{c:skin}}},
  rodeo:{hairc:plat,cloth:{},hair:{hair:{w:3.2,size:.46,sway:.45}},body:(r,f)=>{const[x,y,z]=r,ax=abs(x),L=c=>({c,cloth:1,raw:1,kind:29,lift:.005});
    if(f.head>.35||y>1.49&&f.arm<.3)return{c:skin};if(f.hand>.35)return{c:skin};if(f.arm>.5)return L(ax>.60?red:white);
    // 右肩から左の腰へかけたたすき
    const q=(x*.83+(y-1.23)*.56);if(y>1.0&&y<1.47&&abs(q)<.040)return{...L(abs(q)>.031?(q>0?red:blue):white),lift:.013};
    if(y>1.435)return L(red);if(y>1.03)return L(ax<.095+.02*sin(y*30)?blue:white);if(y>1.0)return L(ax<.028&&z>0?silver:hex('#d8d4cc'));
    if(y<.16)return L(hex('#dcd8cd'));const fl=y+.05*sin(ax*60+z*30)+.03*sin(z*75);return L(x<0?(fl>.52?blue:white):(fl<.50&&fl>.18?red:white))},
    props:s=>{const h=s.head,F=lathe([[0,.150],[.055,.155],[.088,.145],[.106,.065],[.114,.004],[.121,.0],[.215,.004],[.232,.010]],(x,y,z,a,b,c,R)=>{const br=R>.117,l=br?1.0*x*x:0,d=!br&&y>.11?-.045*Math.exp(-x*x*900)*(1-abs(z)*4):0,v=[x*(br?.95:.90),y+l+d+.052,z*1.10-.012],m=unit([a-(br?1.6*x:0),b+.3,c]);
      const p=[0,1,2].map(i=>h.c[i]+h.r[i]*v[0]+h.u[i]*v[1]+h.f[i]*v[2]);p.n=unit([0,1,2].map(i=>h.r[i]*m[0]+h.u[i]*m[1]+h.f[i]*m[2]));p.col=!br&&y<.028?hex('#6f665e'):tint(hex('#d2cdc5'),br&&R>.226?.8:1);return p});
      return[[1.5,F,(u,v,p)=>p.col,1,.95]]}}};
// 馬に座る人の大きさと場所。もも の付け根を馬の背に合わせる
const RS=.80,seat=(k,x,y,z)=>{const J=H.scenes[k].J,m=J['upperleg01.L'].map((v,i)=>(v+J['upperleg01.R'][i])/2);return[x-m[0]*RS,y-m[1]*RS,z-m[2]*RS]};
const S22=seat(2,.03,1.345,.015),S24=seat(3,.02,1.375,.015),wp=(k,j,S)=>H.scenes[k].J[j].map((v,i)=>v*RS+S[i]);
const REIN=wp(3,'finger3-1.R',S24),FLAG=wp(3,'finger3-1.L',S24);
/* 鏡: 馬の粒は RENAISSANCE では小さな鏡、COWBOY CARTER では毛並みになる */
const herd=ctx=>ctx.h||(ctx.h=horse(Math.round(ctx.n*.58)));
const byte=h=>(h.id*32+Math.min(31,Math.round(h.w*31)))/255;
// 光の点: 鏡から出て、まわりの壁をすべる
const spots=(u,v,R)=>{const a=u*TAU,r=1.7+.5*R(),p=N3([cos(a)*r,-.25+v*2.75,sin(a)*r],[0,0,1]);const b=Math.pow(R(),2.2);p.size=.9+1.6*b;p.col=tint(hex('#c7d6e8'),.34+.6*b);return p};

const lathe=(r,o,sq=1)=>{const L=[0];for(let i=1;i<r.length;i++)L.push(L[i-1]+hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1])*(r[i][0]+r[i-1][0]));return(u,v)=>{const s=v*L.at(-1);let i=1;while(i<r.length-1&&L[i]<s)i++;const t=(s-L[i-1])/(L[i]-L[i-1]||1),R=mix(r[i-1][0],r[i][0],t),y=mix(r[i-1][1],r[i][1],t),a=u*TAU,nx=r[i][1]-r[i-1][1],ny=-(r[i][0]-r[i-1][0]);return o(cos(a)*R,y,sin(a)*R*sq,cos(a)*-nx,-ny,sin(a)*-nx,R)}};
const tube=(P,r,c)=>{const n=P.length-1;return(u,v)=>{const k=Math.min(n-1,floor(v*n)),e=v*n-k,a=P[k],b=P[k+1],d=unit(b.map((q,i)=>q-a[i])),s=abs(d[2])>.9?[0,1,0]:[0,0,1],x=unit([d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]]),y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]],h=u*TAU,m=x.map((q,i)=>q*cos(h)+y[i]*sin(h));const p=N3(a.map((q,i)=>mix(q,b[i],e)+m[i]*r),m);if(c)p.col=c;return p}};
// 鞍: 馬の背の形をそのまま少し外へふくらませる。だから必ず背にぴったり合う
const on=(ctx,test)=>{const L=[];for(const h of herd(ctx)){if(h.id>4)continue;const r=test(...h.p,h.n);if(r)L.push(N3(h.p.map((v,i)=>v+h.n[i]*r[0]),h.n));if(r)L.at(-1).col=r[1]}return(u,v,R)=>{const q=L[floor(R()*L.length)],p=q.map(c=>c+(R()-.5)*.006);p.n=q.n;p.col=tint(q.col,.9+.2*R());return p}};
const saddle=(x,y,z)=>{const e=hypot((x-.02)/.235,(y-1.10)/.235);if(abs(x-.02)<.235&&y>.86&&(e<1||y>1.1))return[.030,abs(e-.93)<.03&&y<1.1?hex('#c08a5a'):leather];if(abs(x-.03)<.30&&y>.80)return[.014,y<.815||abs(x-.03)>.285?paper:y<.85||abs(x-.03)>.25?red:blue];if(abs(x+.16)<.024&&y<.88)return[.012,hex('#6a3d22')]};
const bridle=(x,y,z)=>{if(x>-.74||y<1.28)return;const a=(x+.835)*-.656+(y-1.645)*-.755,b=(x+.835)*.755-(y-1.645)*.656;if(abs(a-.235)<.010||abs(a-.055)<.010&&y<1.66||abs(b+(-.012))<.009&&a>.055&&a<.33)return[.007,hex('#6a3d22')]};
// 高く上げた手から、赤、白、青のリボンが後ろへ流れる
const ribbon=(u,v,R,i)=>{const j=i%3,W=.062,p=N3([FLAG[0]+u*1.05,FLAG[1]+.02-j*.045*u+(v-.5)*W*sm(0,.12,u),FLAG[2]+(j-1)*.03*u],[0,.2,1]);p.col=[red,paper,blue][j];p.sway=(j*80+20)/255;return p};
const ground=(u,v,R)=>{const p=N3([(u-.5)*3.4,.0,(v-.5)*2.0],[0,1,0]);p.col=tint(soil,.35+.5*R()*R());return p};
const puff=(u,v,R)=>{const p=N3([(R()-.5)*3.0,Math.pow(R(),2.6)*.5,(R()-.5)*.9],[0,1,0]);p.size=.4+.8*R();p.col=tint(hex('#b08e70'),.5+.5*R());return p};

export const singer={
  name:'Beyoncé',label:'#15171b',vinyl:'#c3ccd8',words:[],
  hair:honey,brow:brown,iris:brown,
  glsl:`
float gQ,gS; // gQ: 2022年の場面からのスクロール量, gS: 粒が持つ番号
vec2 ro(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
void bend(inout vec3 p,inout vec3 n,vec2 j,float a){p.xy=j+ro(p.xy-j,a);n.xy=ro(n.xy,a);}
// 鏡にうつる照明
vec3 room(vec3 r){float s=smoothstep(.70,.86,dot(r,normalize(vec3(-.55,.62,.56))))*1.5+smoothstep(.84,.95,dot(r,normalize(vec3(.75,.30,.6))))*1.15+smoothstep(.86,.96,dot(r,normalize(vec3(-.2,-.28,.93))))*.6+smoothstep(.93,.97,dot(r,normalize(vec3(.05,.98,.1))))+.55*smoothstep(.10,.0,abs(r.y-.18+.12*r.x))+.35*smoothstep(.05,.0,abs(r.x+.15))*step(.0,r.z);
  return mix(vec3(.12,.155,.205),vec3(.93,.975,1.05),clamp(s,0.,1.))*(1.+max(0.,s-1.)*.6)+vec3(.05,.07,.10)*max(0.,r.y);}
vec3 mirror(vec3 p,vec3 n){vec3 w=(modelMatrix*vec4(p,1.)).xyz,V=normalize(cameraPosition-w);return room(reflect(-V,normalize(mat3(modelMatrix)*n)));}
// 馬の骨組み。g=走る強さ, a=足の進み。スクロールが止まれば止まる
void rig(inout vec3 p,inout vec3 n){
  float id=floor(gS/32.),w=(gS-id*32.)/31.,g=smoothstep(.34,.72,gQ),a=(gQ-.34)*22.;vec3 o=p;
  if(id>.5&&id<4.5){bool f=id<2.5;float s=mod(id,2.)<.5?1.:0.,q=a+(f?3.3+s*.75:s*.62),up=pow(max(0.,-cos(q)),1.3)*g;
    if(f){bend(p,n,vec2(-.352,.150),(.95*up-.25*max(0.,cos(q))*g)*smoothstep(.17,.12,o.y));bend(p,n,vec2(-.36,.465),1.55*up*smoothstep(.51,.42,o.y));bend(p,n,vec2(-.33,.96),(-.24+.68*sin(q))*g*w);}
    else{bend(p,n,vec2(.54,.150),(.85*up)*smoothstep(.17,.12,o.y));bend(p,n,vec2(.553,.50),-.62*up*smoothstep(.55,.45,o.y));bend(p,n,vec2(.43,.74),.95*up*smoothstep(.82,.66,o.y));bend(p,n,vec2(.45,1.02),(-.08+.58*sin(q))*g*w);}}
  else if(id>4.5&&id<5.5){float f=sin(t*1.6-w*4.+gQ*20.);p.z+=f*.05*w*w;bend(p,n,vec2(.665,1.15),g*(.80+.14*sin(a-w*2.5))*(.55+.45*smoothstep(0.,.25,w)));p.y+=.035*g*sin(a*1.+w*6.)*w;p.x+=.03*g*w;}
  else if(id>5.5){p.x+=g*(.13+.05*sin(a+w*5.+o.x*9.))*w;p.y+=g*(.13+.04*sin(a*1.+w*4.+o.x*13.))*w;p.z+=sin(t*1.4+w*4.+o.x*11.)*.008*w;}
  float k=smoothstep(-.32,-.64,o.x)*smoothstep(1.0,1.26,o.y);
  bend(p,n,vec2(-.40,1.14),k*(.24+.07*sin(a+.8))*g);
  bend(p,n,vec2(.05,1.0),.055*sin(a+.4)*g);p.y+=(.045+.045*sin(a+1.9))*g;
}
// 姿の動き。md: 1と3=馬に乗る(馬の揺れとそろう), 2=踊る(3人そろって振り向く)
void fmove(inout vec3 p,inout vec3 n,float k,float md,float h){
  if(md<.5||k>9.5&&k<26.5||k>29.5&&!is(k,39.))return;
  if(is(md,2.)){bool d=is(k,28.)||is(k,39.);vec3 o=d?vec3(p.x<0.?-.63:.63,0.,-.42):vec3(0.);float a=mix(3.1416,-.12,smoothstep(-.34,-.03,h))+h*1.3+sin(t*.6)*.04,y=clamp((p.y-.2)/1.2,0.,1.);
    p-=o;a+=.22*sin(h*16.)*y;p.x+=.045*sin(h*16.+1.)*exp(-(p.y-.95)*(p.y-.95)*9.);p.xz=ro(p.xz,a);n.xz=ro(n.xz,a);p+=o;}
  else if(k<9.5||is(k,27.)||is(k,29.)){gQ=is(md,3.)?h+1.:h;gS=0.;float g=smoothstep(.34,.72,gQ),a=(gQ-.34)*22.;vec3 q=p;rig(p,n);p.x+=.03*g*sin(a+.2)*(q.y-1.35);}
}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r,float s,inout float em){
  gS=floor(s*255.+.5);
  if(is(k,23.)||is(k,24.)){gQ=is(k,24.)?h+1.:h;rig(p,n);if(is(k,23.)){c*=mirror(p,n);em=1.;}}
  else if(is(k,25.)){gQ=h+1.;gS=0.;rig(p,n);}
  else if(is(k,6.)&&c.b>.6)em=.45;
  else if(is(k,27.)){c*=mirror(p,n)*1.05+.05;em=.95;}
  else if(is(k,29.)){c=c*.92+.20*mirror(p,n);}
  else if(is(k,28.)||is(k,39.))c*=mix(.42,1.25,smoothstep(.03,.23,h+p.x*.07));
  else if(is(k,33.)){float a=t*.05+h*1.5;p.xz=ro(p.xz,a+sin(p.y*7.)*.12);n=vec3(0.,0.,1.);c*=.75+.25*sin(t*(.4+r.x)+r.y*40.);em=1.;vec3 q=(viewMatrix*modelMatrix*vec4(p,1.)).xyz;if(r.z>smoothstep(-1.25,-.55,q.x)||q.z>-3.6)p.y-=60.;}
  else if(is(k,34.)){float w=floor(gS/8.),q=gS-w*8.,a=3.1416*(1.04+(q+(mod(w,2.)<.5?.0:.5))/6.5*.92)+sin(t*.25+w)*.04+h*.35*(mod(w,2.)<.5?1.:-1.),sp=sin(h*9.+q*.9+w*.7)*1.1+.18*sin(t*.7+q+w);
    p.xz=ro(p.xz,sp);n.xz=ro(n.xz,sp);float X=(q-3.)*.315+(mod(w,2.)<.5?-.08:.08)+h*.12*(mod(w,2.)<.5?1.:-1.);p+=vec3(X,.22+w*.385,-.62+X*X*.30);
    vec3 g=(modelMatrix*vec4(p,1.)).xyz,V=normalize(cameraPosition-g),N=normalize(mat3(modelMatrix)*n);if(dot(N,V)<0.)N=-N;c*=room(reflect(-V,N))*.95+.26;em=1.;}
  else if(is(k,35.)){ // 白い舞台。照明が1回だけ入れ替わる
    float L=smoothstep(.03,.23,h+p.x*.07),d=length(vec2(p.x,(p.y-1.0)*1.05));float o=1.-smoothstep(1.07,1.12,p.y>.01||p.z<-.5?min(d,p.y<.5?length(vec2(p.x*1.05,p.z+.45))*1.05:9.):length(vec2(p.x*1.05,(p.z+.45)*1.7)));c*=mix(1.,.085,L);if(r.x>o*o*1.02)p.y-=60.;em=1.;}
  else if(is(k,36.)){float x=p.x-${FLAG[0].toFixed(3)},j=floor(gS/80.),a=(h+.66)*22.;p.z+=.12*x*sin(x*5.-a*.7-t*1.6+j*1.3);p.y+=.02+.10*x*sin(x*6.-a-t*1.1+j*1.9)-.10*x*x-.03*j*x;p.y+=(.045+.045*sin(a+1.9));n=normalize(vec3(.55*cos(x*5.-a*.7-t*1.6+j*1.3),.45*cos(x*6.-a-t*1.1+j*1.9),1.));}
  else if(is(k,37.)||is(k,38.)){bool g=is(k,38.);p.x=mod(p.x+1.7+(h+1.)*7.*(g?1.:.8+.5*r.x)+(g?0.:t*.06),3.4)-1.7;float d=length(vec2(p.x/1.6,p.z/1.0));if(!g){p.y*=.35+.75*smoothstep(-.7,1.1,p.x);p.y+=.012*sin(t+r.x*30.);}c*=1.-smoothstep(.35,1.,d);n=vec3(0.,1.,0.);em=.75;}
}
// 場面の間: 粒が全部、馬の走る向きと逆の風に流される。馬だけは残り、足もとから毛並みが変わる
#define WIND`,
  looks:[
  { // 概要: 金のドレスと、うしろに35枚の金の盤
    props:c=>({figs:[{f:c.person(Math.round(c.n*.56),0,looks.about)}],jobs:[[6,medals,gold,34,1.55],[.4,flat(.95,.0),hex('#4a3a1c'),38,.7]]})},
  { // 2008: 白い舞台、金属のグローブの本人と、うしろの踊り手2人
    props:c=>{const f=c.person(Math.round(c.n*.42),1,looks.fierce),d={f,step:4,s:.94,kind:k=>k===8?8:k===6?39:28,col:q=>{const l=.3*q[0]+.5*q[1]+.2*q[2];const v=k=>14+Math.pow(l/255,1.15)*k;return[v(330),v(330),v(338)]}};
      return{figs:[{f},{...d,at:[-.63,0,-.42]},{...d,at:[.63,0,-.42]}],jobs:[[1,(u,v)=>{const x=(u-.5)*2.6,L=1.05,s=v*(L+.55+2.0),q=.5;let p;if(s<L)p=N3([x,0,.55-s],[0,1,0]);else if(s<L+q*PI/2){const a=(s-L)/q;p=N3([x,q-q*cos(a),-.5-q*sin(a)],[0,cos(a),sin(a)])}else p=N3([x,q+s-L-q*PI/2,-1.0],[0,0,1]);return p},paper,35,2.55]]}}},
  { // 2022: 鏡の馬
    props:ctx=>({fixed:herd(ctx).map(h=>[h.p,h.t,tint(silver,1.16*h.gap),23,1.4,byte(h)]),figs:[{f:ctx.person(Math.round(ctx.n*.30),2,looks.mirror),s:RS,at:S22}],jobs:[[1,spots,silver,33],[2.2,flat(1.25,0,.6),hex('#39424e'),38,.8]]})},
  { // 2024: 白い馬が走る
    props:ctx=>({fixed:herd(ctx).map(h=>[h.p,h.n,h.id<5&&(saddle(...h.p)||bridle(...h.p))?.[1]||h.col,24,1.6,byte(h)]),figs:[{f:ctx.person(Math.round(ctx.n*.30),3,looks.rodeo),s:RS,at:S24}],jobs:[[2.0,on(ctx,saddle),leather,25,1.5],[.35,on(ctx,bridle),leather,25,.7],
      [.28,tube([[.18,1.265,-.13],[.215,1.33,-.085],[.225,1.355,0],[.215,1.33,.085],[.18,1.265,.13]],.022,leather),leather,25,.9],[.13,tube([[-.15,1.32,0],[-.175,1.40,0]],.018,leather),leather,25,.8],[.07,(u,v)=>{const a=u*TAU,r=.032*sqrt(v);return N3([-.178+cos(a)*r,1.405,sin(a)*r],[0,1,0])},leather,25,.8],
      [.16,(u,v,R)=>{const s=R()<.5?1:-1,p=N3([.0+(u-.5)*.036,mix(.98,.66,v),s*  .262],[0,0,s]);p.col=hex('#6a3d22');return p},leather,25,.8],[.12,(u,v,R)=>{const s=R()<.5?1:-1,a=u*TAU,e=v*TAU;return N3([cos(a)*(.055+.010*cos(e)),.61+sin(a)*(.06+.010*cos(e)),s*(  .262+.012*sin(e))],[cos(a)*cos(e),sin(a)*cos(e),s*abs(sin(e))])},silver,25,.7],
      [.14,(u,v,R)=>{const s=R()<.5?1:-1,k=u,p=[mix(-1.05,REIN[0],k),mix(1.385,REIN[1],k)-.20*sin(k*PI)*.9,s*mix(.045,.0,k)*(1-k)+REIN[2]*k*k+s*.09*sin(k*PI)*(1-k)];p[1]+=(v-.5)*.012;p.n=[0,0,s];p.col=hex('#6a3d22');return p},leather,25,.65],
      [1.9,ribbon,red,36,1.0],[1.7,ground,soil,38,1.0],[.55,puff,soil,37]]})}],
  scenes:[
   {n:'Record',phone:1.42,c:'#6c7a8c',cam:[[1,3.95,1.45,0]],key:1.05,amb:.22,sp:1.1,rim:'#e4efff',fl:0},
   {n:'About',phone:1.72,c:'#93691a',cam:[[1.0,4.0,1.3,.08],[1.0,4.6,1.2,.2]],amb:.34,sp:.35,rim:'#ffe2a0',fl:0},
   {n:'2008',md:2,phone:1.66,c:'#7d8086',cam:[[1.0,4.0,1.15,0],[1.0,4.5,1.1,-.1]],amb:.3,sp:.5,rim:'#ffffff',fl:0},
   {n:'2022',md:1,phone:1.55,c:'#506580',cam:[[1.12,4.75,1.25,-.22],[1.12,5.2,1.2,-.08]],amb:.3,rim:'#dcebff',fl:.5},
   {n:'2024',md:3,phone:1.55,c:'#96322a',cam:[[1.17,5.0,1.05,-.20],[1.17,5.4,1.0,-.06]],key:1.1,amb:.34,sp:.05,rim:'#ffd9b8',fl:.5},
   {n:'Record',phone:1.42,c:'#6c7a8c',cam:[[1,3.95,1.45,0]],key:1.05,amb:.22,sp:1.1,rim:'#e4efff',fl:0}],
};
