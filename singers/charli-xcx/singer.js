// Charli xcxだけの部分: 色、場面の小物、場面の間の動き。姿は data.js(計算ずみの体、髪、布)と、下の looks の body(服の色とふくらみ)。顔はまだない
import {hex,tint,mix,clamp,sm,unit,cross,add,N3,dust,G1,TAU} from '../parts.js';
const {sin,cos,abs,sqrt,floor,PI}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
const lime=hex('#8ace00'),pale=hex('#e6e1ee'),dark=hex('#4b4c57'),deep=hex('#23242b'),steel=hex('#b9bcc6'),violet=hex('#9a6cf0');

/* 種類(kind): 20番台は裏側を描かない立体、30番台は薄い物。動きは下の glsl の act にある */
const flat=(r,y,q=.5)=>(u,v)=>{const a=u*TAU,d=r*Math.pow(v,q);return N3([cos(a)*d,y,sin(a)*d],[0,1,0])};
// 2点を結ぶ管
const pipe=(a,b,r0,r1=r0)=>{const T=unit(b.map((x,i)=>x-a[i])),U=unit(cross(T,abs(T[1])>.9?[1,0,0]:[0,1,0])),V=cross(T,U);
  return(u,v)=>{const w=u*TAU,r=mix(r0,r1,v),n=U.map((x,i)=>x*cos(w)+V[i]*sin(w));return N3(a.map((x,i)=>mix(x,b[i],v)+n[i]*r),n)}};
const ball=(c,r,k=1)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU;return N3([c[0]+cos(a)*q*r,c[1]+y*r*k,c[2]+sin(a)*q*r],[cos(a)*q,y,sin(a)*q])};
// 箱。c=中心、s=大きさ。面の広さに合わせて点を配る
const box=(c,s)=>{const A=[s[1]*s[2],s[0]*s[2],s[0]*s[1]],sum=A[0]+A[1]+A[2];return(u,v,R)=>{let q=u*sum*2,g=-1,k=0;if(q>=sum){q-=sum;g=1}while(k<2&&q>A[k])q-=A[k++];u=clamp(q/A[k]);
  const p=[0,0,0],n=[0,0,0],i=(k+1)%3,j=(k+2)%3;n[k]=g;p[k]=c[k]+g*s[k]/2;p[i]=c[i]+(u-.5)*s[i];p[j]=c[j]+(v-.5)*s[j];const o=N3(p,n);o.e=Math.min((.5-abs(u-.5))*s[i],(.5-abs(v-.5))*s[j]);return o}};
const pick=L=>{const s=L.reduce((a,l)=>a+l[0],0);return(u,v,R)=>{let q=u*s,i=0;while(i<L.length-1&&q>L[i][0])q-=L[i++][0];return L[i][1](clamp(q/L[i][0]),v,R)}};

// スピーカー。左右に3段ずつ
const SP=[];for(const x of[-.80,.80])for(let i=0;i<3;i++)SP.push([x,.33+i*.65,-.15]);
const cab=pick(SP.map(c=>[1,box(c,[.60,.62,.5])]));
const cone=(u,v,R)=>{const i=floor(u*6),c=SP[i],a=(u*6-i)*TAU,r=sqrt(v)*.25,q=r/.25,cap=q<.34;return Object.assign(N3([c[0]+cos(a)*r,c[1]+sin(a)*r,c[2]+.262-(cap?.035+.3*r*r:.075*(1-q)+.0)],unit(cap?[cos(a)*q*1.6,sin(a)*q*1.6,1]:[-cos(a)*.5,-sin(a)*.5,1])),{q})};
const coneC=(u,v,p)=>p.q>.93?lime:p.q>.84?deep:p.q<.34?steel:tint(dark,.75+.35*abs(sin(p.q*46)));
// 光の線。n.x に何本目かを入れておく
const laser=(u,v)=>{const i=floor(u*11);return N3([0,v*3.1,((u*11)%1-.5)*.012],[(i-5)/5,0,0])};

// 透ける布。らせんに巻いて、まん中を空けておく
const VP=(a,y)=>{const k=a/(TAU*1.45),r=.60+.34*k+.05*sin(a*9+y*1.4)+.03*sin(a*17-y*3);return[cos(a+.9)*r,y+.10*sin(a*2.2),sin(a+.9)*r]};
const veil=(u,v)=>{const a=u*TAU*1.45,y=.1+v*2.05,p=VP(a,y),q=VP(a+.01,y),w=VP(a,y+.01),d=(x)=>x.map((b,i)=>b-p[i]);return Object.assign(N3(p,unit(cross(d(w),d(q)))),{e:Math.min(v,1-v)})};
// 手で持つ形のマイク
const mic=(s,sz=1)=>{const H=s.head,h=add(add(H.c,H.f,.155),H.u,-.072),g=[0,1,2].map(i=>(s.J['finger2-1.R'][i]+s.J['finger5-1.R'][i])/2),d=unit(add(g,h,-1)),q=k=>add(h,d,k*sz);
  return[[.22,pipe(q(.02),q(.20),.021,.014),hex('#2b2c34'),10,.42],[.05,pipe(q(.016),q(.03),.026),steel,10,.4],[.16,ball(h,.030,1.1),(u,v)=>sin(u*90)*sin(v*60)>0?hex('#e4e4ea'):hex('#7c7d8a'),10,.36]]};
/* 服と肌。r=まっすぐ立ったときの場所(肩1.33、腰1.0、ひざ.49)、n=面の向き */
const skin=hex('#d8a88c'),shirt=hex('#c3cbd4'),white=hex('#e9e8e4'),black=hex('#1b1b20'),track=hex('#c9c3d6'),navy=hex('#38344e');
const crease=(x,y,z,k=1)=>k*(.5*sin(y*62+x*23+3*sin(x*17+z*21))+.3*sin(y*117-z*41+x*37)+.35*sin(y*29+z*33));
const HO=[hex('#9a62fa'),hex('#5c9dff'),hex('#ff86da'),hex('#7fe3f2')],holoC=x=>{x=((x%1)+1)%1*4;const i=floor(x);return to(HO[i],HO[(i+1)%4],sm(0,1,x-i))};
const boot=(y,top)=>y<top;

// ベッドと枕
const wr=(x,z)=>.030*sin(x*5+z*7+sin(z*4)*1.5)+.020*sin(x*13-z*6+sin(x*3)*2)+.012*sin(z*23+x*9);
const bed=(u,v)=>{const x=(u-.5)*2.0,z=(v-.5)*1.7-.55,h=(a,b)=>.41+wr(a,b)*.7-.33*sm(.80,1.0,abs(a))-.36*sm(.10,.30,b),y=h(x,z),e=.01;return Object.assign(N3([x,y,z],unit([(y-h(x+e,z))/e,1,(y-h(x,z+e))/e])),{s:wr(x,z)})};
const pillow=(cx,rot)=>(u,v)=>{const y=1-2*v,q=sqrt(1-y*y),a=u*TAU,P=(c,k)=>Math.sign(c)*Math.pow(abs(c),k),X=P(cos(a),.55)*Math.pow(q,.5)*.40,Z=P(sin(a),.55)*Math.pow(q,.5)*.28,Y=y*.13*(1+.12*sin(X*14)),c=cos(.75),s=sin(.75);
  const n=unit([X*1.1,y*.5+.02,Z*1.6]),yy=Z*s*-1+Y*c,zz=Z*c+Y*s,o=[X*cos(rot)-yy*sin(rot),X*sin(rot)+yy*cos(rot)];return N3([cx+o[0],.68+o[1],-1.0+zz],unit([n[0],n[1]*c-n[2]*s,n[2]*c+n[1]*s]))};
// ビデオカメラ。画面は x=0 に正面向きで置く(ここへ寄っていく)
const LC=[0,1.64,.40],LW=.44,LH=.30,PX=26,PY=17,BX=[.375,1.61,.24];
const lcd=(u,v,R)=>{const i=floor(u*PX),j=floor(v*PY),a=u*PX%1,b=v*PY%1,p=N3([LC[0]+((i+.5+(a-.5)*.8)/PX-.5)*LW,LC[1]+((j+.5+(b-.5)*.8)/PY-.5)*LH,LC[2]+.015],[0,0,1]);p.i=i;p.j=j;return p};
const lcdC=(u,v,p)=>{const x=p.i/PX,y=p.j/PY;if(p.i>1&&p.i<4&&p.j>13&&p.j<16)return hex('#ff3b30');
  const w=.5+.28*sin(x*9+y*5+sin(y*7)*1.2)+.16*sin(x*21-y*9);return to(hex('#4a4460'),pale,clamp(w))};
const lens=(u,v)=>{const a=u*TAU,r=sqrt(v)*.078,q=sqrt(v);return Object.assign(N3([BX[0]+cos(a)*r,BX[1]+.02+sin(a)*r,BX[2]+.27-.035*(1-q*q)],unit([cos(a)*q*.8,sin(a)*q*.8,1])),{q})};
const strap=(u,v)=>{const a=-PI/2+u*PI,n=[cos(a)*.7,0,sin(a)];return N3([BX[0]+.10+cos(a)*.06,BX[1]-.02+(v-.5)*.07,BX[2]+sin(a)*.15],unit(n))};

// 緑の板と、自作のドット文字
const BC=[0,1.24,-.42],BW=2.2,GN=55;
const board=(u,v,R)=>{const i=floor(u*GN),j=floor(v*GN);return N3([BC[0]+((i+.5+(u*GN%1-.5)*.94)/GN-.5)*BW,BC[1]+((j+.5+(v*GN%1-.5)*.94)/GN-.5)*BW,BC[2]],[0,0,1])};
const GL=['1000000000000000001000','1000000000000000001000','1011001011001110011110','1100101100000001001000','1000101000001111001000','1000101000010001001000','1100101000010011001001','1011001000001101000110'];
const DOT=[];GL.forEach((r,j)=>[...r].forEach((c,i)=>c==='1'&&DOT.push([i,j])));
const dotB=box([0,0,0],[1,1,1]),PS=.058;
const word=(u,v,R)=>{const k=u*DOT.length,d=DOT[floor(k)],q=dotB(k%1,v,R);return N3([(d[0]-10.5+q[0]*.97)*PS,2.05+(3.5-d[1]+q[1]*.97)*PS,-.36+q[2]*.08],q.n)};
const PI1=[];for(const z of[-.52,-.16]){for(const x of[-1.22,1.22])PI1.push([2.2,pipe([x,0,z],[x,2.52,z],.026)]);for(const y of[.06,2.46])PI1.push([2.2,pipe([-1.32,y,z],[1.32,y,z],.026)])}
for(const x of[-1.22,1.22])for(const y of[.06,.86,1.66,2.46])PI1.push([.4,pipe([x,y,-.52],[x,y,-.16],.02)]);
const pipes=pick(PI1);

// 目を包む形の黒いサングラス
const shades=s=>{const H=s.head,at=(x,y,z)=>add(add(add(H.c,H.r,x),H.u,y),H.f,z);return[[.5,(u,v)=>{const a=(u-.5)*3.0,h=mix(.024,.008,sm(.75,1.5,abs(a)))*(1-.35*Math.exp(-a*a*60)),x=sin(a)*.086,z=.016+cos(a)*.094,y=-.016+(v*2-1)*h;return N3(at(x,y,z),unit(add(add(add([0,0,0],H.r,sin(a)),H.f,cos(a)),H.u,(v-.5)*.9)))},(u,v)=>v>.9?hex('#55555f'):hex('#0c0c10'),10,.42]]};

export const singer={
  name:'Charli xcx',label:'#f2f1ed',vinyl:'#8ace00',words:[],
  glsl:`
float h1(float x){return fract(sin(x*12.9898+4.1)*43758.5453);}
vec3 holo(float x){x=fract(x)*3.;vec3 a=vec3(.60,.38,.98),b=vec3(.36,.62,1.),d=vec3(1.,.50,.86);float f=smoothstep(0.,1.,fract(x));return x<1.?mix(a,b,f):x<2.?mix(b,d,f):mix(d,a,f);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r){
  if(is(k,23.)){p.z+=.022*sin(t*4.4+p.y*2.)*(1.+abs(vel));}
  else if(is(k,34.)){float i=n.x,a=i*(.42+.34*smoothstep(-.4,.4,h))+.16*sin(t*.5+i*3.),q=p.y;p=vec3(sin(a)*q,2.45-cos(a)*q,-.45+q*.22+p.z);n=vec3(0.,0.,1.);if(p.y<.0)p.y=-9.;c*=.75+.4*fract(r.y*9.+t*.12);}
  else if(is(k,32.)){float a=t*.10+h*1.7+vel*.4;p.x+=n.x*.02*sin(p.y*5.-t*1.4);p.z+=n.z*.02*sin(p.y*5.-t*1.4);p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;
    c*=holo(n.x*.55+p.y*.42-h*2.2-t*.06)*1.15;c+=.35*pow(abs(n.z*.6+n.x*.5),8.);}
  else if(is(k,24.)){p.y-=1.;p.xz=R(t*.35+h*2.4)*p.xz;n.xz=R(t*.35+h*2.4)*n.xz;p.y+=1.04+.03*sin(t*.9);c*=mix(vec3(1.),holo(n.x*.5+n.y*.4-h*1.6),.55);}
  else if(is(k,31.)){vec2 g=floor(vec2(p.x/.01692,(p.y-1.64)/.01765)+.5);float id=h1(g.x+g.y*37.),q=smoothstep(0.,.06,h+.02-id*.20);
    c*=.82+.26*sin(t*(1.+id*1.6)+id*40.);c=mix(c,vec3(.54,.81,.0)*(.85+.25*id),q);c*=1.15;p.z+=q*.03*id;}
  else if(is(k,26.)){vec2 g=floor((p.xy-vec2(0.,1.24))/.04);float id=h1(g.x+g.y*37.);c*=.93+.07*sin(t*(.6+id)+id*40.);}
  else if(is(k,25.)){float w=smoothstep(.06,.46,abs(h))*3.2+abs(vel)*.55,row=floor((p.y-2.05)/.058+.5);p.x=p.x*(1.+w)+(h1(row)-.5)*w*.35;}
  else if(is(k,27.)){float q=2.6-p.y;p.x+=sin(t*.8+p.y*1.4)*.02*q+vel*.10*q;float f=fract(p.y*.9+t*.28+h*1.5);c*=.38+.9*smoothstep(.0,.2,f)*smoothstep(.75,.3,f);}
  else if(is(k,28.)){}
}
// 場面の間: 粒が横の細い線に引き伸ばされ、次の形に縮む。2020→2024 だけは、カメラの画面から緑のドットがあふれて画面を埋める
#define TRAVEL
#define ROWS
#define WALL 3.
vec3 curtain(vec2 q,vec4 cu,float m,out vec3 n,out vec3 c,out float d){
  float s=(cu.y-cu.x)/58.;vec2 P=vec2(mix(cu.x,cu.y,q.x),mix(cu.z,cu.w,q.y)),g=floor(P/s),f=fract(P/s);float id=h1(g.x+g.y*61.);
  P=(g+.5+(f-.5)*.86)*s;d=length((P-vec2(0.,1.64))/vec2(cu.y-cu.x,cu.w-cu.z))*1.5;
  n=vec3(0.,0.,1.);c=vec3(.54,.81,.0)*(.70+.20*id+.07*sin(t*(.8+id)+id*40.));return vec3(P,.45+.05*id);}`,
  looks:[
  { // 概要: 倉庫のレイヴ。左右のスピーカーと、光の線。姿は2013年の舞台から
    hairC:hex('#2a1c17'),hair:{hair:{w:3.2,curl:.017,freq:1.25}},cloth:{skirt:{w:1.5,sway:(u,v)=>v*.12,col:(u,v)=>{const a=(u*24)%1,b=(v*3)%1,q=(abs(a-.5)<.16?1:0)+(abs(b-.5)<.16?1:0);return abs(a-.05)<.03||abs(b-.05)<.04?hex('#f1f0ec'):[hex('#26262c'),hex('#7d7e88'),hex('#dcdbd8')][q]}}},
    body:(r,f)=>{const[x,y,z]=r;if(f.head>.35||y>1.40||f.hand>.45)return{c:skin};const w=.004*crease(x,y,z);if(f.arm>.4||y>.93){const col=y>1.365&&f.arm<.4;return{c:abs(x)<.007&&z>0&&f.arm<.4?tint(shirt,.7):col?tint(shirt,1.08):shirt,cloth:1,lift:(f.arm>.4?.015:.008+.010*sm(1.25,.98,y))+w}}return{c:boot(y,.17)?black:hex('#25242b'),cloth:1,lift:y<.17?.010:.002}},
    props:s=>[...shades(s),...mic(s),[3.4,cab,(u,v,p)=>p.e<.012?hex('#8b8d9b'):dark,20,1.35],[2.3,cone,coneC,23,1.2],[1.0,laser,lime,34,.42],[.7,flat(1.15,0),(u,v)=>v>.95?lime:hex('#3c3e45'),35,.85],[.05,dust(1.05),lime,7]]},
  { // 2017: ホログラムの色が流れる布。姿は2018年夏の舞台から
    hairC:hex('#2d1f19'),hair:{hair:{w:2.6,curl:.011,freq:1.3,tip:hex('#ff5aa6'),t0:.30,t1:.72},bang:{w:.6,size:.42}},cloth:{},
    body:(r,f,p,n)=>{const[x,y,z]=r;if(f.head>.35||y>1.425||f.hand>.45||(y>1.035&&y<1.075&&f.arm<.4))return{c:skin};if(y<.098)return{c:y<.026?hex('#3a3948'):y>.09?hex('#b9b7c8'):white,cloth:1,lift:.013};
      const c=crease(x,y,z),cuff=y<.13||abs(y-1.005)<.03||(f.arm>.4&&f.hand>.12)||abs(y-1.09)<.014&&f.arm<.4,l=cuff?.012:f.arm>.4?.030:y>1.05?.026:.012+.028*sm(.13,.30,y)*sm(.92,.62,y);return{c:tint(holoC(n[0]*.5+n[1]*.55+p[1]*.35+c*.10),cuff?.8:.92+.14*c),cloth:1,lift:l+(cuff?0:.009*c)}},
    props:s=>[...mic(s),[3.4,veil,(u,v,p)=>p.e<.012?[255,255,255]:[235,235,235],32,.72],[.3,flat(.95,0),hex('#4b3f70'),35,.8],[.06,dust(1.05),hex('#c9b2ff'),7]]},
  { // 2020: 白いベッドと、ビデオカメラ。画面のドットが緑に変わっていく
    hairC:hex('#241915'),hair:{hair:{w:2.8,curl:.013,freq:1.2,tip:hex('#d9b06c'),t0:.35,t1:.8}},cloth:{},
    body:(r,f)=>{const[x,y,z]=r,ax=abs(x);if(f.head>.35||y>1.435||f.hand>.45)return{c:skin};if(y<.098)return{c:y<.026?hex('#3a3948'):y>.09?hex('#b9b7c8'):white,cloth:1,lift:.013};
      const c=crease(x,y,z),cuff=y<.12||(f.arm>.4&&f.hand>.12)||abs(y-.985)<.02&&f.arm<.4,st=f.arm>.4?abs(z-(.02+.35*Math.max(0,1.2-y)))<.012:y<.95&&abs(z-.02)<.013&&ax>.12;return{c:st?white:ax<.005&&z>0&&y>.98&&f.arm<.4?steel:y>1.385&&f.arm<.4?tint(navy,1.25):navy,cloth:1,lift:(cuff?.010:.018)+(cuff?0:.006*c)}},
    props:()=>[[3.6,bed,(u,v,p)=>tint(pale,clamp(.86+p.s*3.2,.6,1.05)),35,1.55],[1.3,pillow(-.43,.06),pale,20,1.4],[1.3,pillow(.43,-.05),pale,20,1.4],
      [1.6,lcd,lcdC,31,.55],[.7,box(LC,[LW+.05,LH+.05,.024]),(u,v,p)=>p.e<.008?hex('#8b8d9b'):deep,28,.7],
      [1.1,box(BX,[.20,.21,.36]),(u,v,p)=>p.e<.012?hex('#8b8d9b'):dark,28,.8],[.3,pipe([BX[0],BX[1]+.02,BX[2]+.17],[BX[0],BX[1]+.02,BX[2]+.27],.092),hex('#6a6c79'),28,.6],[.08,pipe([BX[0],BX[1]+.02,BX[2]+.265],[BX[0],BX[1]+.02,BX[2]+.272],.093,.076),steel,28,.5],
      [.3,lens,(u,v,p)=>p.q>.9?steel:to(hex('#6b58a8'),hex('#14141c'),clamp(abs(p.q-.55)*2.4)),28,.55],[.2,strap,hex('#5a5b66'),30,.6],[.05,pipe([.24,1.64,.385],[.29,1.64,.36],.018),steel,28,.5],[.04,dust(1.05),pale,7]]},
  { // 2024: 緑の板、横に伸び縮みするドット文字、金属のパイプ、光のロープ
    hairC:hex('#1d1615'),hair:{hair:{w:3.6,curl:.019,freq:1.15}},cloth:{},
    body:(r,f)=>{const[x,y,z]=r,ax=abs(x),neck=mix(1.30,1.36,sm(.03,.085,ax))+(z<0?.03:0);if(f.head>.35||f.arm>.42||f.hand>.3||(y>neck&&ax<.088)||ax>.128&&y>1.2||y>1.395)return{c:skin};
      const c=crease(x,y,z);if(y>1.0)return{c:tint(white,.97+.05*sin(ax*900)*.5),cloth:1,lift:.004+.0015*c};if(y>.775)return{c:abs(y-.985)<.016?hex('#33333b'):black,cloth:1,lift:.010+.003*c};if(y>.44)return{c:hex('#3b3036'),cloth:1,lift:.001};return{c:abs(y-.43)<.012?hex('#44444e'):hex('#17171b'),cloth:1,lift:.012+.004*c*sm(.05,.2,y)}},
    props:s=>[...shades(s),[4.6,board,lime,26,1.4],[5.0,word,hex('#0a0a0c'),25,1.1],[1.5,pipes,steel,20,.65],[.32,pipe([.98,.05,.32],[.98,2.7,.32],.016),[255,255,255],27,.6],[.4,flat(1.1,0),(u,v)=>tint(lime,.45*(1-v)+.08),35,.9],[.04,dust(1.05),lime,7]]}],
  scenes:[
   {n:'Record',phone:1.42,c:'#4d6f0c',cam:[[1,3.95,1.45,0]],key:1.0,amb:.22,sp:1.0,rim:'#e6ffa8',fl:0},
   {n:'About',phone:1.7,c:'#3b4d1c',cam:[[1.12,4.5,1.35,.1],[1.1,4.8,1.1,.3]],amb:.42,sp:.3,rim:'#c9f56a'},
   {n:'2017',phone:1.45,c:'#5d3fa8',cam:[[1.12,4.3,1.3,-.1],[1.1,4.7,1.0,-.3]],amb:.62,sp:.5,rim:'#ff9be6'},
   {n:'2020',phone:1.6,c:'#978fa6',cam:[[1.0,4.3,1.6,-.10],[1.62,1.75,1.66,0]],amb:.42,sp:.25,rim:'#ffffff'},
   {n:'2024',phone:1.6,c:'#6f9f0a',cam:[[1.2,4.9,1.2,.12],[1.24,3.9,1.2,0]],key:.9,amb:.45,sp:.35,rim:'#f4ffd8'},
   {n:'Record',phone:1.42,c:'#4d6f0c',cam:[[1,3.95,1.45,0]],key:1.0,amb:.22,sp:1.0,rim:'#e6ffa8',fl:0}],
};
