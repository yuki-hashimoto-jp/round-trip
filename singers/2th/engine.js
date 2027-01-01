import * as T from '../../three.module.min.js';
import {words} from '../parts.js';import {build} from './stage.js';import {singer} from './singer.js';
const $=s=>document.querySelector(s),mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 場面ごとの設定。bg=[中心, 外側], cam=[見る高さ, 距離, カメラの高さ, 向き], key=光, amb=影の明るさ, sp=つや, rim=ふちの光 */
const S=singer.scenes.map(s=>({key:.95,amb:.26,sp:.12,fl:.6,...s})),L=S.length-1; // 最初と最後は盤
const C=h=>new T.Color().setStyle(h,T.LinearSRGBColorSpace),css=c=>`rgb(${[c.r,c.g,c.b].map(v=>Math.round(v*255))})`;
for(const s of S){s.B=C(s.c);s.R=C(s.rim)}
const arts=[...document.querySelectorAll('article')],main=$('#m'),cv=$('#gl'),nav=$('nav'),HOLD=.24,STEP=1.35;

// way=全体のスクロール量。hc.z=その場面のまん中からのスクロール量
// 動き。粒にも下地の面にも同じものを使う
const common=`
uniform float m,t,vel,uh,flap,still,fx,dr,way;uniform vec3 src;uniform mat4 tilt;uniform vec3 hA,hB;
mat2 R(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
bool is(float k,float v){return abs(k-v)<.5;}
bool onBody(float k){return k<.5||is(k,32.)||is(k,33.)||is(k,8.)||is(k,9.);}
float burnX(){return 1.95-4.1*m;} // 燃える線。右から左へ進む
float burnN(vec2 p){return .10*sin(p.y*7.+sin(p.y*17.)*1.2)+.020*sin(p.y*29.+p.x*9.);}
void pose(inout vec3 p,inout vec3 n,float k,float w,vec3 hc){
  if(is(k,12.)||is(k,28.)||is(k,29.))return;
  if(k>19.5){
    if(is(k,33.)){float b=sin(t*1.35)*.5+.5,y=p.y-1.27;p+=n*b*.0035*exp(-y*y*60.);p.y+=b*.0025*smoothstep(1.1,1.45,p.y);}
    else if(is(k,20.)){ // 輪をえがいて飛ぶ飛行機と、うしろの幕
      float a=t*.22+hc.z*2.4,y=p.y;p.xz-=vec2(.16,.10);p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.xz+=vec2(.16,.10);float g=atan(p.x,p.z);p.y+=-.24*(p.z-.10)+.03*sin(g*2.+t*.6)+.012*w*sin(t*5.+g*9.);}
    else if(is(k,21.)){float q=fract(w+t*(.10+.12*fract(w*7.3)));p.y+=q*(1.1+.7*fract(w*13.));p.x+=.07*sin(q*9.+w*40.)-.22*q*fract(w*5.)+vel*.1*q;p.z+=.05*cos(q*7.+w*30.);} // 舞い上がる火の粉
    else if(is(k,22.)){ // 残像。w=0 が今の体、1 が前の瞬間。止まっていても、わずかにゆれる
      vec2 c=vec2(-.34,1.0);float h=smoothstep(.0,.55,p.y-c.y);p.xy=c+R((.05*sin(t*.9)+hc.z*.55)*w*h)*(p.xy-c);}
    else if(is(k,23.)){p.x+=-hc.z*.7*(.4+w)+.05*sin(t*.16+w*9.);p.y+=.012*sin(t*.3+w*20.);} // 流れる雲
    else if(is(k,24.)){ // 通りすぎる人たち。w は人の番号
      float id=floor(w*10.+.5),d=mod(id,2.)*2.-1.,x=fract(id*.618+.17)*4.2+d*(t*(.10+.05*fract(id*.37))+hc.z*2.2);p.x+=mod(x,4.2)-2.1;p.y+=.012*sin(t*3.+id*2.);}
    else if(is(k,25.)){float b=pow(.5+.5*sin(t*4.2-w*2.),3.);p.z+=.045*b*w;} // ふるえるスピーカー
    else if(is(k,26.)){float q=fract(w+t*.22),r=.10+1.25*q;p.xy=p.xy+(p.xy-vec2(.1,1.05))*0.+n.xy*r;p.z+=.9*q;} // 広がる音の輪
    else if(is(k,27.)){p.z+=w*(.05+.03*sin(t*1.1+p.y*3.))+w*vel*.06;} // 焼けた紙のめくれ
    return;}
  if(k<1.5||is(k,6.)||k>7.5){if(w>0.)p.xz=R(dr*w*1.4)*p.xz;
    // 呼吸と、立っている人の小さな揺れ
    float b=sin(t*1.35)*.5+.5,y=p.y-1.27;p+=n*(is(k,6.)?0.:1.)*b*.0035*exp(-y*y*60.);p.y+=b*.0025*smoothstep(1.1,1.45,p.y);
    p.x+=sin(t*.55)*.006*p.y*p.y*.5;p.z+=sin(t*.43+1.)*.004*p.y*p.y*.5;
    if(w>0.){p.xz=R(-vel*w*.5)*p.xz;p.x+=sin(t*1.2+p.y*4.+p.z*3.)*.024*w;p.z+=cos(t*1.02+p.y*3.+p.x*4.)*.024*w;}}
  else if(k<2.5){float a=t*.16+vel*.5;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.y+=sin(atan(p.x,p.z)*2.+t*.7)*.035;}
  else if(k<3.5){float s=sign(p.x),x=abs(p.x),a=(.42+.42*sin(t*2.6-x*1.3))*flap+abs(vel)*.35;p.x=s*x*cos(a);p.z-=x*sin(a);n=normalize(vec3(n.x+s*sin(a),n.y,n.z));}
  else if(k<4.5){vec2 d=p.xy-hc.xy;float a=t*.05+vel*.25;p.xy=hc.xy+R(a)*d;n.xy=R(a)*n.xy;}
  else if(k<5.5){float a=-t*.9-vel*2.;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p=(tilt*vec4(p,1.)).xyz;n=mat3(tilt)*n;}
}
// 自分で光る強さ em と、燃えている所の色
vec3 paint(vec3 c,float k,vec3 p,vec3 hc,float w,float a,out float em){
  em=step(.985,min(c.r,min(c.g,c.b)));if(is(k,22.)||is(k,26.))em=1.;if(is(k,23.))em=.62;
  if(is(k,21.)){float q=fract(w+t*(.10+.12*fract(w*7.3)));em=1.;c=mix(vec3(1.,.72,.34),vec3(.75,.12,.05),smoothstep(0.,.8,q))*(1.-q*q);}
  if(is(k,26.))c*=pow(1.-fract(w+t*.22),1.5);
  if(is(k,28.)){em=1.;c*=.75+.35*sin(t*3.+p.y*23.)*sin(t*1.7+p.y*9.);} // 紙のふちの火
  return c;}`;
const vs=common+`
bool k_man(float k){return is(k,33.);}
float ch(vec2 q,float a,float b){return cos(a*q.x)*cos(b*q.y)-cos(b*q.x)*cos(a*q.y);}
attribute vec3 pA,pB;attribute vec4 qA,qB,cA,cB;attribute vec3 rnd;attribute vec2 sA,sB;
uniform float size,tap,H7;uniform vec2 ptr,asp;
varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
void main(){
  vec3 a=pA,b=pB,na=qA.xyz/127.,nb=qB.xyz/127.;float ka=qA.w,kb=qB.w;
  if(is(ka,7.))a.y=mod(a.y+t*.035*(.4+rnd.x),2.4);if(is(kb,7.))b.y=mod(b.y+t*.035*(.4+rnd.x),2.4);
  pose(a,na,ka,sA.y,hA);pose(b,nb,kb,sB.y,hB);
  float eA=0.,eB=0.;vec3 colA=paint(cA.rgb,ka,a,hA,sA.y,1.,eA),colB=paint(cB.rgb,kb,b,hB,sB.y,0.,eB);
  float k=smoothstep(0.,1.,m),e=0.,s=0.;vec3 p=mix(a,b,k),n;float hot=0.;bool man=k_man(ka)&&k_man(kb);
  if(still>.5){k=step(.5,m);p=mix(a,b,k);}
  else if(man){ // 人は、粒のまま次の場所へ歩いて着替える。頭から足へ
    k=clamp((m-.36)*2.6-(1.8-a.y)*.18-rnd.x*.12,0.,1.);k=k*k*(3.-2.*k);e=sin(k*3.1416);p=mix(a,b,k);p+=normalize(vec3(p.x-mix(.0,.2,k),.12,p.z)+.001)*e*(.02+.16*rnd.x*rnd.x);p.y+=e*(.10+.08*rnd.y);e*=.5;}
  else if(is(fx,0.)){ // 溝が1本ずつ持ち上がり、回りながら筒になって、部屋へほどける
    float r=length(pA.xz),q=clamp(m*2.3-(1.-r)*.55-rnd.x*.08,0.,1.),q2=clamp((m-.50)*2.3-b.y*.05-rnd.y*.12,0.,1.);q=q*q*(3.-2.*q);q2=q2*q2*(3.-2.*q2);
    float g=atan(pA.z,pA.x)+m*4.5+(1.-r)*2.2*q,z=floor(r*26.)/26.;vec3 c=vec3(.16+cos(g)*(.50+.34*r),.06+(1.-z)*2.5,.1+sin(g)*(.50+.34*r));p=mix(mix(a,c,q),b,q2);k=q2;e=max(sin(q*3.1416)*.6,sin(q2*3.1416));}
  else if(is(fx,1.)){ // 紙が燃えるように、右から左へ。線の所が火になり、灰が舞い上がる
    vec2 c=(a.xy+b.xy)*.5;float d=(c.x+burnN(c))-burnX(),q=clamp(d/.62+rnd.x*.22-.11,0.,1.);if(m<=0.)q=0.;if(m>=1.)q=1.;k=smoothstep(.35,.75,q);p=mix(a,b,k);e=sin(q*3.1416);hot=pow(e,1.4)*(1.-.5*rnd.y);
    p.y+=e*e*(.10+.55*rnd.z*rnd.z);p.x+=e*.10*sin(rnd.y*30.+q*6.);p.z+=e*(.05+.3*rnd.x*rnd.x);}
  else if(is(fx,2.)){ // 長時間露光。横に長い光のすじになってから、次の場面に止まる
    float q=clamp(m*1.5-rnd.z*.5,0.,1.);k=q*q*(3.-2.*q);e=sin(m*3.1416);e*=e;p=mix(a,b,k);float y=floor(p.y*34.+rnd.y)/34.;p.y=mix(p.y,y,e);p.x+=e*((rnd.x-.5)*3.6+1.1*sin(y*19.)*(m-.5));p.z=mix(p.z,p.z*.35,e);e*=.45;}
  else if(is(fx,3.)){ // スピーカーの上の砂。落ちて模様になり、はねて次の形になる
    vec2 s=vec2(fract(pA.x*3.7+rnd.x*5.),fract(pA.z*2.9+rnd.y*7.))*2.-1.;float h=smoothstep(.36,.62,m),A=mix(6.28,9.42,h),B=mix(15.7,12.57,h);
    for(int i=0;i<4;i++){float v=ch(s,A,B);vec2 g=vec2(ch(s+vec2(.01,0.),A,B)-v,ch(s+vec2(0.,.01),A,B)-v)/.01;s-=clamp(v*g/(dot(g,g)+6.),-.09,.09);}
    vec3 f=vec3(.12+s.x*.98,.62-s.y*.42,.1+s.y*.72);float q=clamp(m*3.1-a.y*.16-rnd.x*.45,0.,1.),q2=clamp((m-.60)*3.1-b.y*.14-rnd.y*.22,0.,1.);
    p=mix(a,f,q*q);p.y+=abs(sin(m*38.+rnd.z*3.))*.10*q*(1.-q2)*rnd.x;float z=q2*q2*(3.-2.*q2);p=mix(p,b,z);p.y+=sin(q2*3.1416)*.28*(1.-rnd.y*.6);k=smoothstep(.30,.60,m+(rnd.z-.5)*.16);e=q*(1.-q2)*.55;}
  else{ // 音の輪が正面に広がり、そのまま盤の溝になる
    float r=length(pB.xz),g=atan(-pB.z,pB.x),z=floor(r*9.)/9.,q=clamp(m*2.4-z*.45-rnd.x*.25,0.,1.),q2=clamp((m-.55)*2.5-rnd.y*.10,0.,1.);q=q*q*(3.-2.*q);q2=q2*q2*(3.-2.*q2);
    float rr=.16+z*1.35+.05*sin(z*30.-t*5.-m*12.);p=mix(mix(a,vec3(.0+cos(g)*rr,1.08+sin(g)*rr,.25+.16*sin(z*14.-m*16.)+(rnd.x-.5)*.03),q),b,q2);k=smoothstep(.2,.7,m+(rnd.z-.5)*.2);e=max(sin(q*3.1416),sin(q2*3.1416));}
  n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));float kc=k;
  vec4 w=modelMatrix*vec4(p,1.),v=viewMatrix*w;gl_Position=projectionMatrix*v;
  float bod=mix(onBody(ka)||is(ka,6.)?1.:0.,onBody(kb)||is(kb,6.)?1.:0.,kc);
  vec2 d=(gl_Position.xy/gl_Position.w-ptr)*asp;float l=length(d),f=exp(-l*l*60.)*.06*step(-5.,ptr.x);
  float g=l-tap*1.6;f+=exp(-g*g*90.)*.10*(1.-tap)*step(.001,tap);
  f*=(1.-bod)*smoothstep(.45,1.,rnd.x)*2.2;gl_Position.xy+=d/max(l,.02)*f*gl_Position.w/asp;
  vN=normalize(mat3(modelMatrix)*n);vP=w.xyz;vL=e;
  vec3 V=normalize(cameraPosition-w.xyz);float w0=-dot(vN,V);
  vH=mix(is(ka,6.)?1.:0.,is(kb,6.)?1.:0.,kc);float bo=mix(onBody(ka)?1.:0.,onBody(kb)?1.:0.,kc);vS=mix(cA.a,cB.a,kc);
  if(bo>.99&&w0>.12)gl_Position=vec4(2.,2.,2.,1.);
  if(bo<.99&&vH<.5&&w0>0.)vN=-vN;
  vC=mix(colA,colB,kc);vE=mix(eA,eB,kc);vC=mix(vC,mix(vec3(1.,.34,.08),vec3(1.,.80,.42),hot*hot),min(1.,hot*1.5));vE=max(vE,min(1.,hot*1.6));
  if(is(kc<.5?ka:kb,7.))vN=V;
  if(is(ka,2.)||is(kb,2.)){float q=is(ka,2.)?1.-k:k;vC*=mix(1.,smoothstep(-.35,.3,-w0)*.78+.22,q);}
  float op=mix(is(ka,29.)?step(rnd.y,sA.y*1.05):1.,is(kb,29.)?step(rnd.y,sB.y*1.05):1.,kc);
  if(is(ka,24.))op*=mix(step(rnd.y,smoothstep(-1.5,-.95,a.x)),1.,kc);if(is(kb,24.))op*=mix(1.,step(rnd.y,smoothstep(-1.5,-.95,b.x)),kc);
  float z=size/-v.z*op*mix(is(ka,8.)?0.:sA.x,is(kb,8.)?0.:sB.x,kc)*2.55;
  if(z<.3)gl_Position=vec4(2.,2.,2.,1.);
  vG=smoothstep(.93,1.,sin(t*(.6+rnd.x*1.7)+rnd.y*80.))*step(.8,rnd.z)*(1.-bod)*(1.-vH)*(is(ka,5.)?0.:1.);
  if(is(ka,7.)||is(kb,7.))z=min(z,size*.0+H7*.0042);
  gl_PointSize=max(1.2,z*(1.-.4*vL)*(.9+.25*rnd.z));
}`;
const light=`
uniform vec3 rimC;uniform float key,amb,sp;varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
vec3 lit(vec3 N){
  vec3 V=normalize(cameraPosition-vP),L=normalize(vec3(-.6,.78,.7)+(cameraPosition-vP)*.08),Hv=normalize(L+V);
  float nd=dot(N,L),d=max(0.,nd*.85+.15),r=pow(1.-max(0.,dot(N,V)),2.6)*smoothstep(-.6,.6,dot(N,normalize(vec3(.9,.35,-.5)))),s=pow(max(0.,dot(N,Hv)),26.)*sp;
  float w=max(.12,nd*.64+.36);vec3 dd=mix(vec3(d),vec3(pow(w,1.0),pow(w,1.16),pow(w,1.26)),vS);s+=vS*(pow(max(0.,dot(N,Hv)),18.)*.16);
  if(vH>.5){float a=dot(N,L),b=dot(N,Hv),o=dot(N,V);dd=vec3(sqrt(max(0.,1.-a*a))*.7);s=pow(sqrt(max(0.,1.-b*b)),70.)*.85;r=pow(1.-abs(o),3.)*.18;}
  vec3 c=vC*(amb+key*dd*1.05)+rimC*r*.55+s*.6*(vC*.5+.5)*(vH>.5?.45:1.)+rimC*(vL*.2+vG*.55);c=mix(c,vC*1.18,vE);return c*1.16/(1.+.24*c);
}`;
const fs=`precision highp float;`+light+`
void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(lit(normalize(vN)),1.);}`;
// 下地の面: 粒のすき間から向こうが透けないように、少し暗い同じ色で埋める。着替えの波が来たら粒より先に消える
const uvs=common+`
attribute vec4 c;attribute float k,w;uniform float gone;varying vec3 vO,vQ;varying float vK,vW;varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
void main(){vW=w;vec3 p=position,n=normal;vO=p;pose(p,n,k,w,hA);vQ=p;vK=is(k,33.)?2.:is(k,29.)?1.:is(k,24.)?.3:0.;p-=n*.0016*(1.-c.a);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;float em;vC=paint(c.rgb,k,p,hA,w,1.,em);vE=em;vL=0.;vG=0.;vH=is(k,6.)?1.:0.;vS=c.a;gl_Position=projectionMatrix*viewMatrix*q;}`;
const ufs=`precision highp float;uniform float gone,body,ember;uniform vec3 cut;varying vec3 vO,vQ;varying float vK,vW;`+light+`
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){if(vK>.5&&vK<1.5&&hs(floor(vO*170.))>vW*1.02)discard;if(vK>.2&&vK<.4&&hs(floor(vec3(vO.x*9.,vO.y*150.,vO.z*3.)))>.70*smoothstep(-1.5,-.95,vQ.x))discard;if(vK>1.5){if(hs(floor(vO*230.))<body*1.3-.05)discard;}else if(dot(vQ.xy,cut.xy)+cut.x*(.10*sin(vQ.y*7.+sin(vQ.y*17.)*1.2)+.020*sin(vQ.y*29.+vQ.x*9.))>cut.z)discard;else if(gone>0.&&hs(floor(vO*230.))<gone*1.9-vO.y*.45)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(vH<.5&&dot(N,V)<0.)N=-N;vec3 o=lit(N)*mix(.8,.93,vS);if(ember>0.&&vK<1.5){float d=cut.z-dot(vQ.xy,cut.xy)-cut.x*(.10*sin(vQ.y*7.+sin(vQ.y*17.)*1.2)+.020*sin(vQ.y*29.+vQ.x*9.));o=mix(o,vec3(.05,.02,.02),smoothstep(.34,.10,d));o=mix(o,vec3(1.,.45,.12),smoothstep(.09,.0,d));}gl_FragColor=vec4(o,1.);}`;
let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{document.documentElement.classList.add('flat')}
if(R){
R.outputColorSpace=T.LinearSRGBColorSpace;
await Promise.race([Promise.all([document.fonts.load('900 40px "Zen Kaku Gothic New"','日本語中文Español')]),new Promise(r=>setTimeout(r,1200))]).catch(()=>{});
const small=Math.min(innerWidth,innerHeight)<760&&matchMedia('(pointer:coarse)').matches,N=small?80000:150000;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,30),root=new T.Group();scene.add(root);
const rn=new Float32Array(N*3);for(let i=0;i<rn.length;i++)rn[i]=Math.random();
const ra=new T.BufferAttribute(rn,3);
const u={fx:{value:0},way:{value:0},dr:{value:0},src:{value:new T.Vector3(...singer.from)},m:{value:0},t:{value:0},vel:{value:0},size:{value:1},uh:{value:1},flap:{value:1},tap:{value:0},still:{value:still?1:0},ptr:{value:new T.Vector2(-9,-9)},asp:{value:new T.Vector2(1,1)},tilt:{value:new T.Matrix4()},hA:{value:new T.Vector3()},hB:{value:new T.Vector3()},rimC:{value:new T.Color()},key:{value:1},amb:{value:.3},sp:{value:0},H7:{value:1}};
// 姿は裏で順番に作る。できた所までスクロールで進める
const geo=[],at=[];let first;const ready=new Promise(r=>first=r);
const pair=(i,a,b)=>{const g=new T.BufferGeometry();[['pA',a[0]],['qA',a[1]],['cA',a[2]],['sA',a[3]],['pB',b[0]],['qB',b[1]],['cB',b[2]],['sB',b[3]],['rnd',ra],['position',a[0]]].forEach(([k,v])=>g.setAttribute(k,v));geo[i]=g};
const mesh=[];
const got=({pts:s,mesh:g})=>{at.push([new T.BufferAttribute(s.p,3),new T.BufferAttribute(s.q,4),new T.BufferAttribute(s.c,4,true),new T.BufferAttribute(s.s,2,true)]);const n=at.length;
 if(g){const b=new T.BufferGeometry(),mu={...u,gone:{value:0},ember:{value:0},body:{value:0},cut:{value:new T.Vector3(0,0,1)}};b.setAttribute('position',new T.BufferAttribute(g.p,3));b.setAttribute('normal',new T.BufferAttribute(g.n,3,true));b.setAttribute('c',new T.BufferAttribute(g.c,4,true));b.setAttribute('k',new T.BufferAttribute(g.k,1));b.setAttribute('w',new T.BufferAttribute(g.w,1,true));b.setIndex(new T.BufferAttribute(g.i,1));
  mu.hA={value:new T.Vector3(...g.halo)};mu.fx={value:0};const o=mesh[n-1]=new T.Mesh(b,new T.ShaderMaterial({vertexShader:uvs,fragmentShader:ufs,uniforms:mu,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4}));o.frustumCulled=false;o.visible=false;root.add(o)}
 if(n===1){pair(0,at[0],at[0]);first()}if(n>1)pair(n-2,at[n-2],at[n-1]);if(n===L)pair(L-1,at[L-1],at[0]);};
const job={n:N,words:words(singer.words)};let w,own=false;
const here=()=>{if(own||at.length)return;own=true;w?.terminate();build(N,singer,got)}; // 裏で作れない環境では、その場で作る
try{w=new Worker(new URL('worker.js',import.meta.url),{type:'module'});w.onmessage=e=>{if(!own)got(e.data)};w.onerror=here;setTimeout(here,8000);w.postMessage(job)}catch{here()}
await ready;
const pts=new T.Points(geo[0],new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u}));pts.frustumCulled=false;root.add(pts);
const fu={o:{value:0}},floor=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:fu,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float o;void main(){float d=length(v)*2.;gl_FragColor=vec4(vec3(0.),o*pow(max(0.,1.-d),2.));}'}));floor.rotation.x=-Math.PI/2;floor.renderOrder=-1;scene.add(floor);

nav.innerHTML=S.slice(1,L).map(s=>`<button type="button" lang="en"><i></i>${s.n}</button>`).join('');
const btn=[...nav.children],bars=btn.map(b=>b.firstChild);
let cap=2,slow=0,lag=0;let W,H,vh,wide,p=-1,want=0,yaw=0,yawV=0,drag=null,vel=0,last=0,tapAt=-9,T0=0,born=still?1:0;
const max=()=>vh*STEP*L;
const go=i=>scrollTo({top:i*vh*STEP,behavior:still?'auto':'smooth'});
btn.forEach((b,i)=>b.onclick=()=>go(i+1));
addEventListener('keydown',e=>{if(e.target.closest('a,button')&&e.key===' ')return;const d={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(d){e.preventDefault();go(clamp(Math.round(scrollY/vh/STEP)+d,0,L))}});
function fit(){
  const keep=p<0?0:want;W=cv.clientWidth;H=cv.clientHeight;const nv=innerHeight;
  if(W!==fit.w||Math.abs(nv-vh)>140||!vh){vh=nv;main.style.height=max()+vh+'px';if(fit.w)scrollTo(0,keep*vh*STEP)}fit.w=W;
  wide=W>=760;const dpr=Math.min(devicePixelRatio||1,cap);R.setPixelRatio(dpr);R.setSize(W,H,false);
  cam.aspect=W/H;cam.updateProjectionMatrix();u.asp.value.set(W/H,1);u.dpr=dpr;document.documentElement.style.setProperty('--cx',wide?'67%':'50%');
}
fit();addEventListener('resize',fit);
/* 指やマウス: 横に動かすと回る。押すと波が広がる */
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||drag)u.ptr.value.set(e.clientX/W*2-1,1-e.clientY/H*2);if(drag){const d=e.clientX-drag.x;drag.x=e.clientX;drag.m+=Math.abs(d);yaw+=d*.008;yawV=d*.008}});
const up=e=>{if(drag&&e.type==='pointerup'&&drag.m<8){tapAt=T0;u.ptr.value.set(e.clientX/W*2-1,1-e.clientY/H*2)}drag=null;if(e.pointerType!=='mouse')setTimeout(()=>{if(!drag)u.ptr.value.set(-9,-9)},e.type==='pointerup'?900:0)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',()=>{if(!drag)u.ptr.value.set(-9,-9)});

/* 題名: 文字の画像を細かいタイルに切り、1枚を1粒にする。全部が元の場所にあるときは、つなぎ目なしで元の文字と同じ絵になる。
   だから、粒と文字を入れ替える瞬間がない。動き出した粒から順に、タイルが丸い粒へ少しずつ変わる */
const tu={q:{value:0},fade:{value:1},to:{value:new T.Vector4()},off:{value:new T.Vector2()},dpr:{value:1},vp:{value:new T.Vector2()},sc:{value:1},tx:{value:null},ts:{value:new T.Vector2()}},tm=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:tu,
vertexShader:`attribute vec4 r;uniform float q,dpr,sc;uniform vec4 to;uniform vec2 vp,off,ts;varying float o,g;varying vec2 u;
void main(){float k=clamp(q*2.-position.z*.75-r.x*.25,0.,1.),e=k*k*(3.-2.*k);u=position.xy;
 vec2 a=position.xy+off+sc*.5,b=(to.xy+(r.yz-.5)*to.zw)*dpr,p=mix(a,b,e*e);float s=sin(k*3.1416);s*=s;
 p+=(vec2(sin(r.x*40.+k*7.),cos(r.y*40.+k*6.))*(18.+90.*r.x*r.x)+vec2(0.,-70.*r.z))*s*dpr;
 g=smoothstep(0.,.3,k);o=1.-smoothstep(.72,1.,k);gl_Position=vec4(p.x/vp.x*2.-1.,1.-p.y/vp.y*2.,0.,1.);gl_PointSize=mix(sc,sc*(1.05+.8*r.x*s),g);}`,
fragmentShader:`precision highp float;uniform sampler2D tx;uniform vec2 ts;uniform float sc,fade;varying float o,g;varying vec2 u;
void main(){vec2 c=gl_PointCoord;float a=texture2D(tx,(u+c*sc)/ts).a,d=length(c-.5)*2.,n=1.-smoothstep(.8,1.05,d);gl_FragColor=vec4(.949,.945,.929,mix(a,n*smoothstep(.05,.6,texture2D(tx,(u+.5*sc)/ts).a),g)*o*fade);}`});
const ts=new T.Scene(),tp0=new T.Points(new T.BufferGeometry(),tm);tp0.frustumCulled=false;ts.add(tp0);
let titles=[];
function sample(){titles.forEach(g=>{g.dispose();g.tx.dispose()});const D=u.dpr;
 titles=arts.map(a=>{const h=a.querySelector('h1,h2'),B=h.getBoundingClientRect(),cs=getComputedStyle(h),fs=parseFloat(cs.fontSize),pad=Math.ceil(fs*.25*D),ox=Math.floor(B.left*D)-pad,oy=Math.floor(B.top*D)-pad,st=Math.max(2,Math.round(fs*D/58));
  const c=document.createElement('canvas'),w=c.width=Math.ceil((B.width*D+pad*2)/st)*st,H0=c.height=Math.ceil((B.height*D+pad*2)/st)*st,x=c.getContext('2d',{willReadFrequently:true});
  x.setTransform(D,0,0,D,-ox,-oy);x.fillStyle='#fff';x.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;x.textBaseline='alphabetic';const n=h.firstChild,g=document.createRange(),mt=x.measureText('あ'),as=mt.fontBoundingBoxAscent,ds=mt.fontBoundingBoxDescent;
  for(let i=0;i<n.length;i++){g.setStart(n,i);g.setEnd(n,i+1);const b=g.getBoundingClientRect();x.fillText(n.data[i],b.left,b.top+(b.height-as-ds)/2+as)}
  const d=x.getImageData(0,0,w,H0).data,P=[];let x1=0;
  for(let j=0;j<H0;j+=st)for(let i=0;i<w;i+=st){let on=0;for(let v=0;v<st&&!on;v++)for(let z=0;z<st;z++)if(d[((j+v)*w+i+z)*4+3]){on=1;break}if(on){P.push(i,j,0);x1=Math.max(x1,i)}}
  for(let i=0;i<P.length;i+=3)P[i+2]=1-P[i]/x1;
  const m=P.length/3,R4=new Float32Array(m*4);for(let i=0;i<R4.length;i++)R4[i]=Math.random();
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('r',new T.BufferAttribute(R4,4));G.sc=st;G.tx=new T.CanvasTexture(c);G.tx.flipY=false;G.tx.generateMipmaps=false;G.tx.minFilter=G.tx.magFilter=T.NearestFilter;G.ts=[w,H0];G.at=[ox,oy,B.left,B.top];a.h=h;return G})}
sample();let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(sample,200)});

const col=new T.Color(),st=document.documentElement.style,M=new T.Matrix4(),E=new T.Euler();
function frame(now){
  requestAnimationFrame(frame);if(window.__rest){last=now;return}
  const raw=now-last,dt=Math.min(.05,raw/1000||.016);last=now;
  // 重い端末では、画の細かさを下げてなめらかさを優先する
  if(at.length===L&&raw<200){slow+=((raw>24?1:0)-slow)*.03;if(slow>.6&&cap>1){cap=cap>1.5?1.5:1;slow=0;fit();sample()}}T0+=dt;
  want=Math.min(clamp(scrollY/vh/STEP,0,L),at.length<L?Math.max(0,at.length-2)+.2:L);const old=p;p=p<0||still?want:p+(want-p)*(1-Math.exp(-dt*11));if(Math.abs(want-p)<1e-4)p=want;
  const v=old<0?0:(p-old)/dt;vel+=(clamp(v*.9,-1.3,1.3)-vel)*(1-Math.exp(-dt*5));
  born=Math.min(1,born+dt/1.1);
  const i=Math.min(L-1,Math.floor(p)),f=p-i,m=clamp((f-HOLD)/(1-HOLD*2)),k=sm(0,1,m),A=S[i],B=S[i+1];
  pts.geometry=geo[i];mesh.forEach((o,j)=>{const U=o.material.uniforms,c=U.cut.value.set(0,0,1);U.hA.value.z=still?0:p-j;U.fx.value=j===i?A.fx:-1;let g=1,hot=0;
    if(still)g=j===i?+(m>=.5):j===i+1?+(m<.5):1;
    // cut: この線の向こうは描かない(紙が燃える場面)
    else if(j===i){g=A.fx===2?sm(.02,.34,m):A.fx===3?sm(0,.16,m):sm(0,.42,m);if(A.fx===1){g=m<1?0:1;c.set(1,0,1.95-4.1*m);hot=m>0?1:0}}
    else if(j===i+1){g=1-(A.fx===2?sm(.74,1,m):sm(.62,1,m));if(A.fx===1){g=m>0?0:1;c.set(-1,0,-(1.95-4.1*m+.55))}if(A.fx===3)g=1-sm(.88,1,m)}
    o.visible=j===i||j===i+1;{const f=i===0?(j===1?1-sm(.80,.96,m):0):i===L-1?sm(0,.14,m):j===i?sm(.28,.40,m):1-sm(.84,.98,m);U.body.value=j<i||j>i+1?1:still?g:f}U.gone.value=g>=.95?9:g;U.ember.value=hot;if(j===i)u.hA.value.copy(U.hA.value);if(j===i+1)u.hB.value.copy(U.hA.value)});
  u.way.value=still?0:p;u.m.value=m;u.fx.value=A.fx;lag+=(yaw-lag)*(1-Math.exp(-dt*2.2));u.dr.value=still?0:clamp(lag-yaw,-1.2,1.2);u.uh.value=i===L-1?0:1;u.t.value=still?0:T0;u.vel.value=still?0:vel;
  u.key.value=mix(A.key,B.key,k);u.amb.value=mix(A.amb,B.amb,k);u.sp.value=mix(A.sp,B.sp,k);u.rimC.value.copy(A.R).lerp(B.R,k);fu.o.value=.8*mix(A.fl,B.fl,k);
  const tp=(T0-tapAt)/1.1;u.tap.value=tp>0&&tp<1&&!still?tp:0;
  // カメラ
  const near=1-sm(.04,.34,Math.min(f,1-f)),V=q=>{const z=q.cam[0],w=q.cam[1]||z,n=(q===A)===(f<.5)?near:0;return w.map((a,j)=>mix(a,z[j],n))},va=V(A),vb=V(B),c=va.map((a,j)=>mix(a,vb[j],k)),bump=Math.sin(k*Math.PI);
  if(!drag){yaw+=yawV;yawV*=Math.exp(-dt*4);if(Math.abs(yawV)<.0005)yaw+=(Math.round(yaw/6.28318)*6.28318-yaw)*(1-Math.exp(-dt*1.6))}
  const az=c[3]+Math.sin((still?0:T0)*.25)*.07,narrow=wide?clamp(1.62/(W/H*.98),1,1.6):clamp(.62/(W/H),1,1.35)*mix(1.42,(f<.5?A:B).phone||1.2,near),dist=c[1]*narrow*(1-.04*bump);
  root.rotation.y=yaw;
  cam.position.set(Math.sin(az)*dist,c[2],Math.cos(az)*dist);cam.lookAt(0,c[0],0);
  const sx=wide?-.17*W:0,sy=(wide?.05:.2)*H;cam.setViewOffset(W,H,sx,sy,W,H);
  u.H7.value=H*u.dpr;u.size.value=H*u.dpr/(2*Math.tan(cam.fov*Math.PI/360))*(small?.0092:.0068)*(wide?1:1.12);
  // 盤の傾き。最初は手前から起き上がってくる
  const b=1-Math.pow(1-born,4),far=i===L-1||i===0;E.set(mix(.1,.95,b)+(far?.05*Math.sin(T0*.6):0),0,-.18);M.makeRotationFromEuler(E);const sc=mix(.4,.82,b);u.tilt.value.copy(M).scale(new T.Vector3(sc,sc,sc)).setPosition(0,1.02,0);
  // 色と文字
  st.setProperty('--c',css(col.copy(A.B).lerp(B.B,k)));
  arts.forEach((a,j)=>{const d=p-j,o=1-sm(.2,.36,Math.abs(d)),s=o>0;if(s||a.on){a.style.opacity=o;a.style.visibility=s?'visible':'hidden';a.classList.toggle('on',o>.6);a.on=s}});
  bars.forEach((x,j)=>x.style.transform=`scaleX(${clamp(p-j-.5)})`);
  btn.forEach((x,j)=>Math.round(p)===j+1?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));
  R.autoClear=true;R.render(scene,cam);
  // 文字の上に同じ絵のタイルを重ねてから(.12-.145)、下の文字を消す(.145-.17)。動き出すのはその後
  const j=Math.round(p),dd=Math.abs(p-j),q=clamp((dd-.17)/.33),fade=sm(.12,.145,dd),ho=1-sm(.145,.17,dd);arts.forEach((a,n)=>a.h.style.opacity=n===j?(still?1:ho):0);
  if(fade>0&&!still&&titles[j]){const g=titles[j],b=arts[j].h.getBoundingClientRect(),D=u.dpr;tu.q.value=q;tu.fade.value=fade;tu.vp.value.set(cv.width,cv.height);tu.dpr.value=D;tu.sc.value=g.sc;tu.tx.value=g.tx;tu.ts.value.set(...g.ts);tu.off.value.set(g.at[0]+Math.round((b.left-g.at[2])*D),g.at[1]+Math.round((b.top-g.at[3])*D));wide?tu.to.value.set(W*.67,H*.5,W*.16,H*.6):tu.to.value.set(W*.5,H*.3,W*.3,H*.35);tp0.geometry=g;R.autoClear=false;R.render(ts,cam)}
}
requestAnimationFrame(frame);window.__ready=1;window.__geo=geo;
}
