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
float ride(float h){float v=3.5-4.6*(h+.76)/.52;return .5*(v+sqrt(v*v+.05))*step(h,-.02);}
float cold(){return is(fx,2.)?smoothstep(.02,.4,m):0.;}
float melt(float h){return smoothstep(-.26,.38,h);}
float iceTop(float h){return 1.42*(1.-melt(h));}
vec2 fireAt(float i){float a=2.2+i*.72;return vec2(cos(a)*1.1+.12,sin(a)*.74+.02);}
float fireH(float i){return .42+.62*fract(i*.618+.55);}
void pose(inout vec3 p,inout vec3 n,float k,float w,vec3 hc){
  if(is(k,12.))return;
  if(k>19.5){
    if(k>31.5&&k<33.5){float b=sin(t*1.35)*.5+.5,y=p.y-1.27;if(is(k,33.)){p+=n*b*.0035*exp(-y*y*60.);p.y+=b*.0025*smoothstep(1.1,1.45,p.y);}else p.x+=ride(hc.z);}
    else if(is(k,34.)){ // 腕の火
      float y=fract(w+t*.75),g=1.-.75*y;p.y+=y*(.16+.22*fract(p.x*61.+p.z*47.));p.x+=sin(y*6.-t*5.+p.y*9.)*.030*y+dr*.10*y-vel*.08*y;p.z+=.02*g;}
    else if(is(k,20.)){ // 赤いバイク。右から走ってきて、まん中で止まる。w は車輪の番号
      float o=ride(hc.z);
      if(w>.25){vec2 c=vec2(w<.75?-.68:.68,.33);p.xy=c+R(o/.33)*(p.xy-c);n.xy=R(o/.33)*n.xy;}p.x+=o;}
    else if(is(k,21.)){float q=1.-cold();p+=vec3(sin(t*1.3+p.x*5.+w*20.),cos(t*1.1+p.y*6.+w*9.),sin(t*.9+w*30.))*.02*q+vec3(vel*.05*q,0.,0.);} // 葉
    else if(is(k,22.)){ // 氷。上からとけて、足もとの水になる
      float q=smoothstep(0.,.4,p.y-iceTop(hc.z)),y=p.y;p.y=mix(y,w<.6?.012:iceTop(hc.z)*fract(y*5.7),q);p.xz*=1.+q*(w<.6?.1+1.1*w:-.12)+.03*sin(y*9.+p.x*4.)*melt(hc.z);}
    else if(is(k,23.)){float c=fract(w*7.+t*.45+way*2.);p.y=mix(.1+p.y*iceTop(hc.z),0.,c*c)*step(.02,melt(hc.z));} // しずく
    else if(is(k,24.)||is(k,26.)){ // 火と、道に映った火
      float id=floor(w*10.+.5);vec2 c=fireAt(id);float h=fireH(id)*smoothstep(-.62,-.2,hc.z),y=fract(p.y+t*(.55+.3*fract(p.x*37.)))
        ,g=sin(3.1416*pow(y,.55))*(1.-.55*y)+.12;vec2 d=p.xz*g*(.35+.65*smoothstep(-.62,-.2,hc.z));p=vec3(c.x+d.x+sin(y*5.-t*4.6+id*3.)*.075*y+dr*.2*y-vel*.12*y,y*h,c.y+d.y);
      if(is(k,26.)){p.y*=-.85;p.x+=.03*sin(p.y*46.+t*3.);}}
    else if(is(k,27.)){p.z+=.035*w*sin(p.x*3.2+p.y*2.3+t*1.3)+.03*w*vel;} // 風をはらむ幕
    else if(is(k,28.)){p.x-=hc.z*5.5;} // 高架の電車
    else if(is(k,31.)){p.x+=.025*sin(p.y*34.+t*2.2);} // 水に映った灯り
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
// 凍る色と、火の色。em=自分で光る強さ。a=移り変わりの前の場面かどうか
vec3 paint(vec3 c,float k,vec3 p,vec3 hc,float w,float a,out float em){
  em=step(.985,min(c.r,min(c.g,c.b)));float f=0.;
  if(is(fx,2.)&&a>.5)f=smoothstep(0.,.22,m*6.6-.17-p.y*.86-.14*sin(p.x*6.+sin(p.z*5.)*2.));
  if(is(k,29.))f=smoothstep(-.10,.12,iceTop(hc.z)-p.y);
  if(is(k,34.)){float y=fract(w+t*.75);c=mix(mix(vec3(1.,.93,.80),vec3(1.,.58,.20),smoothstep(0.,.45,y)),vec3(.80,.16,.08),smoothstep(.45,1.,y));em=1.;}
  if(is(k,30.)||is(k,31.))em=1.;if(is(k,22.)||is(k,23.)){em=.75;c*=mix(1.15,.8,smoothstep(.0,.25,abs(p.y-iceTop(hc.z))));}
  if(is(k,24.)||is(k,26.)){float id=floor(w*10.+.5),u=abs(p.y)/max(.05,fireH(id));c=mix(mix(vec3(1.,.90,.70),vec3(1.,.52,.14),smoothstep(0.,.42,u)),vec3(.78,.13,.07),smoothstep(.4,1.,u));em=1.;if(is(k,26.))c*=.42*(1.-.6*u);}
  if(f>0.){float l=dot(c,vec3(.33,.5,.17));c=mix(c,vec3(.42,.60,.80)*(.28+1.15*l)+.05,f*.94);em*=1.-f*.7;}
  return c;}`;
const vs=common+`
bool k_man(float k){return is(k,32.)||is(k,33.);}
attribute vec3 pA,pB;attribute vec4 qA,qB,cA,cB;attribute vec3 rnd;attribute vec2 sA,sB;
uniform float size,tap,H7;uniform vec2 ptr,asp;
varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
void main(){
  vec3 a=pA,b=pB,na=qA.xyz/127.,nb=qB.xyz/127.;float ka=qA.w,kb=qB.w;
  if(is(ka,7.))a.y=mod(a.y+t*.035*(.4+rnd.x),2.4);if(is(kb,7.))b.y=mod(b.y+t*.035*(.4+rnd.x),2.4);
  pose(a,na,ka,sA.y,hA);pose(b,nb,kb,sB.y,hB);
  float eA=0.,eB=0.;vec3 colA=paint(cA.rgb,ka,a,hA,sA.y,1.,eA),colB=paint(cB.rgb,kb,b,hB,sB.y,0.,eB);
  float k=smoothstep(0.,1.,m),e=0.,s=0.;vec3 p=mix(a,b,k),n;bool keep=is(ka,20.)&&is(kb,29.),man=k_man(ka)&&k_man(kb);
  if(still>.5){k=step(.5,m);p=mix(a,b,k);}
  else if(man){ // 人は、粒のまま次の場所へ歩いて着替える。頭から足へ
    k=clamp((m-.36)*2.6-(1.8-a.y)*.18-rnd.x*.12,0.,1.);k=k*k*(3.-2.*k);e=sin(k*3.1416);p=mix(a,b,k);p+=normalize(vec3(p.x-mix(.0,.2,k),.12,p.z)+.001)*e*(.02+.16*rnd.x*rnd.x);p.y+=e*(.10+.08*rnd.y);e*=.5;}
  else if(is(fx,0.)){ // 石積み。盤の粒が石1つ分ずつ持ち上がり、下の段から順に落ちて積まれる
    vec2 id=floor(vec2(b.x*3.2,b.y*3.4));float g=fract(sin(dot(id,vec2(12.7,78.2)))*437.5),q=clamp(m*2.1-b.y*.30-g*.26-rnd.x*.05,0.,1.);
    float q1=smoothstep(0.,.62,q),q2=clamp((q-.62)/.38,0.,1.);q2*=q2;k=q1;p.xz=mix(a.xz,b.xz,q1);p.y=mix(mix(a.y,b.y+.85+.4*g,q1),b.y,q2);e=sin(q*3.1416);p+=(rnd-.5)*.22*e*(1.-q1*.8);}
  else if(is(fx,1.)){ // バイクが左へ走りぬけ、通ったあとが街に変わる
    float X=2.4-4.9*m,q=clamp(((a.x+b.x)*.5-X)/.95+(rnd.x-.5)*.25,0.,1.);if(m<=0.)q=0.;if(m>=1.||is(kb,20.))q=1.;k=smoothstep(0.,1.,q);e=sin(q*3.1416);e*=e;p=mix(a,b,k);p.x-=e*(.12+1.1*rnd.y*rnd.y);p.y+=(rnd.z-.5)*.10*e;}
  else if(is(fx,2.)){ // 凍りついた街が、かけらに割れて夜になる。バイクだけはその場に残る
    if(keep){k=smoothstep(.45,.55,m);p=mix(a,b,k);}
    else{vec3 c=floor(a*vec3(3.4,3.,3.4))+.5;float g=fract(sin(dot(c,vec3(12.98,78.23,37.7)))*4375.5),q=clamp((m-.46-g*.16)/.38,0.,1.);k=smoothstep(.25,1.,q);e=sin(q*3.1416);
      vec3 o=c/vec3(3.4,3.,3.4),d=a-o;float r=q*(2.5+3.*g);d.xy=R(r)*d.xy;d.yz=R(r*.7)*d.yz;vec3 u=o+d+vec3(o.x*.55,.12-1.5*q*q,.25+.9*g)*q;p=mix(u,b,k);}}
  else if(is(fx,3.)){ // とけて流れ落ち、水たまりになってから、次の建物が建ち上がる
    float q=clamp(m*3.1-a.y*.28-rnd.x*.45,0.,1.),y=a.y*(1.-q*q),r=clamp((m-.38)/.56,0.,1.),z=clamp(r*1.7-rnd.y*.35,0.,1.);k=smoothstep(.40,.62,m+(rnd.z-.5)*.1);
    vec2 pool=mix(a.xz,b.xz,smoothstep(.2,.62,m));pool*=1.+.25*sin(m*3.1416)*rnd.z;p=vec3(pool.x,mix(y,min(b.y,b.y*z*z*(3.-2.*z)),step(.38,m)),pool.y);p.y+=.012*sin(length(p.xz)*22.-t*5.)*smoothstep(.2,0.,p.y)*sin(m*3.1416);e=smoothstep(.0,.2,m)*(1.-smoothstep(.75,1.,m))*.7;}
  else{ // いったん床で大きな盤になって回り、起き上がる
    float q=smoothstep(0.,1.,clamp(m*2.1-rnd.x*.25-a.y*.12,0.,1.)),q2=smoothstep(.48,.98,m),g=(1.-q2)*(1.-m)*-5.;vec3 f=vec3(pB.x*1.35,.02+.02*rnd.z,pB.z*1.35);f.xz=R(g)*f.xz;
    p=mix(a,f,q);p.y+=sin(q*3.1416)*.25*rnd.y;p=mix(p,b,q2);k=q;e=sin(q*3.1416);}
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
  vC=mix(colA,colB,kc);vE=mix(eA,eB,kc);
  if(is(kc<.5?ka:kb,7.))vN=V;
  if(is(ka,2.)||is(kb,2.)){float q=is(ka,2.)?1.-k:k;vC*=mix(1.,smoothstep(-.35,.3,-w0)*.78+.22,q);}
  float z=size/-v.z*mix(is(ka,8.)?0.:sA.x,is(kb,8.)?0.:sB.x,kc)*2.55;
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
attribute vec4 c;attribute float k,w;uniform float gone;varying vec3 vO,vQ;varying float vK;varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
void main(){vec3 p=position,n=normal;vO=p;pose(p,n,k,w,hA);vQ=p;vK=is(k,20.)||is(k,29.)?1.:k>31.5&&k<33.5?2.:0.;p-=n*.0016*(1.-c.a);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;float em;vC=paint(c.rgb,k,p,hA,w,1.,em);vE=em;vL=0.;vG=0.;vH=is(k,6.)?1.:0.;vS=c.a;gl_Position=projectionMatrix*viewMatrix*q;}`;
const ufs=`precision highp float;uniform float gone,hold,body;uniform vec3 cut;varying vec3 vO,vQ;varying float vK;`+light+`
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){if(vK>1.5){if(hs(floor(vO*230.))<body*1.3-.05)discard;}else if(vK>.5&&hold>0.){if(hold>1.5)discard;}else if(dot(vQ.xy,cut.xy)>cut.z+.05*(hs(floor(vO*60.))-.5))discard;else if(gone>0.&&hs(floor(vO*230.))<gone*1.9-vO.y*.45)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(vH<.5&&dot(N,V)<0.)N=-N;gl_FragColor=vec4(lit(N)*mix(.8,.93,vS),1.);}`;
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
 if(g){const b=new T.BufferGeometry(),mu={...u,gone:{value:0},hold:{value:0},body:{value:0},cut:{value:new T.Vector3(0,0,1)}};b.setAttribute('position',new T.BufferAttribute(g.p,3));b.setAttribute('normal',new T.BufferAttribute(g.n,3,true));b.setAttribute('c',new T.BufferAttribute(g.c,4,true));b.setAttribute('k',new T.BufferAttribute(g.k,1));b.setAttribute('w',new T.BufferAttribute(g.w,1,true));b.setIndex(new T.BufferAttribute(g.i,1));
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
  pts.geometry=geo[i];mesh.forEach((o,j)=>{const U=o.material.uniforms,c=U.cut.value.set(0,0,1);U.hA.value.z=still?0:p-j;U.fx.value=j===i?A.fx:-1;let g=1,hold=0;
    if(still)g=j===i?+(m>=.5):j===i+1?+(m<.5):1;
    // hold: 1=バイクの面を残す, 2=消す。cut: この線の向こうは描かない
    else if(j===i){g=A.fx===2?sm(.44,.58,m):A.fx===3?sm(0,.12,m):sm(0,.42,m);if(A.fx===1){g=m<1?0:1;c.set(1,0,2.45-4.9*m)}if(A.fx===2)hold=m<.5?1:2}
    else if(j===i+1){g=1-sm(.62,1,m);if(A.fx===1){g=m>0?0:1;c.set(-1,0,-(2.4-4.9*m+1.05))}if(A.fx===2){hold=m<.5?2:1;g=1-sm(.84,1,m)}if(A.fx===3)g=1-sm(.9,1,m)}
    o.visible=j===i||j===i+1;{const f=i===0?(j===1?1-sm(.80,.96,m):0):i===L-1?sm(0,.14,m):j===i?sm(.28,.40,m):1-sm(.84,.98,m);U.body.value=j<i||j>i+1?1:still?g:f}U.gone.value=g>=.95?9:g;U.hold.value=hold;if(j===i)u.hA.value.copy(U.hA.value);if(j===i+1)u.hB.value.copy(U.hA.value)});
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
