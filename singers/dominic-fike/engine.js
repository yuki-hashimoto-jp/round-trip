import * as T from '../../three.module.min.js';
import {words} from '../parts.js';import {build} from './stage.js';import {singer} from './singer.js';
const $=s=>document.querySelector(s),mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* 場面ごとの設定。bg=[中心, 外側], cam=[見る高さ, 距離, カメラの高さ, 向き], key=光, amb=影の明るさ, sp=つや, rim=ふちの光 */
const S=singer.scenes.map(s=>({key:.95,amb:.26,sp:.12,fl:.6,...s})),L=S.length-1; // 最初と最後は盤
const C=h=>new T.Color().setStyle(h,T.LinearSRGBColorSpace),css=c=>`rgb(${[c.r,c.g,c.b].map(v=>Math.round(v*255))})`;
for(const s of S){s.B=C(s.c);s.R=C(s.rim)}
const arts=[...document.querySelectorAll('article')],main=$('#m'),cv=$('#gl'),nav=$('nav'),HOLD=.24,STEP=1.35;

// 動き。粒にも下地の面にも同じものを使う
const v3=p=>`vec3(${p.map(v=>v.toFixed(4))})`;
const common=`
#define SPOUT ${v3(singer.water[0])}
#define FACE ${v3(singer.water[1])}

uniform float m,t,vel,uh,flap,still,fx,dr;uniform mat4 tilt;uniform vec3 hA,hB;
mat2 R(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
bool is(float k,float v){return abs(k-v)<.5;}
// 日焼けの色: 光の前線 F=.5 がいちばん明るく、通ったあとに熱が残る
vec3 heat(float x){return x<.5?mix(vec3(.62,.13,.05),vec3(1.,.42,.08),x*2.):mix(vec3(1.,.42,.08),vec3(1.,.93,.62),x*2.-1.);}
float burnt(float F){return smoothstep(-.12,.3,F)*(1.-smoothstep(.62,1.12,F));}
vec3 burn(vec3 c,float F){float b=burnt(F);return mix(c,heat(clamp(1.-abs(F-.42)*1.9,0.,1.))*(.6+.5*dot(c,vec3(.333))),b*.92);}
bool onBody(float k){return k<.5||is(k,8.)||is(k,9.);}
void pose(inout vec3 p,inout vec3 n,float k,float w,vec3 hc){
  if(is(k,12.))return;
  if(is(k,10.)){float a=p.x*5.+t*1.1,b=p.z*6.5-t*.9+p.x*2.;if(abs(n.y)>.5){p.y+=.022*sin(a)+.018*sin(b);n=normalize(vec3(-.11*cos(a)-.04*cos(b),1.,-.12*cos(b)));}else p.x+=.006*sin(p.y*42.+t*1.6);return;}
  if(is(k,11.)){float q=w*20.;p+=vec3(sin(t*.43+q)*.05,sin(t*.61+q*1.7)*.06,cos(t*.37+q)*.05);p.xz=R(dr*(.6+w)+sin(t*.3+q)*.04)*p.xz;return;}
  // ここから Dominic Fike 用。hc.z = その場面のまん中からのスクロール量(-.5〜.5)
  if(is(k,20.))return;
  if(is(k,22.)){float q=fract(w+t*.55);vec3 j=p,a=SPOUT,b=FACE; // 水差しから顔へ落ち、はねて床へ
    if(q<.32){float s=q/.32;p=mix(a,b,vec3(1.-(1.-s)*(1.-s)*.6-(1.-s)*.4,s*s*.75+s*.25,s))+j*(.012+.022*s);}
    else{float s=(q-.32)/.68,r=j.x*6.28318*2.;vec3 v=vec3(cos(r)*(.10+.32*abs(j.y)),.16+.5*abs(j.z),sin(r)*(.10+.32*abs(j.y))+.12);p=b+j*.05+v*s*1.15;p.y=b.y+v.y*s-2.3*s*s*1.05;p.y=max(p.y,.235);}
    n=vec3(0.,.4,1.);return;}
  if(is(k,13.)||is(k,14.)){float d=hc.z*1.15,g=d*34.; // リクガメ: スクロールした分だけ歩く
    if(is(k,14.)){float q=g+w*6.28318,z=1.-smoothstep(.1,.21,p.y);p.x+=sin(q)*.045*z;p.y+=max(0.,cos(q))*.035*z;}
    else{p.y+=sin(g*2.)*.006+sin(t*1.3)*.002;p.y+=smoothstep(.62,.76,p.x)*sin(t*.7)*.012;}
    p.x+=d;return;}
  if(is(k,15.)){float z=smoothstep(.1,-.7,p.x),y=sin(t*1.5+p.x*3.2-hc.z*14.);p.y+=y*.1*z;n=normalize(n+vec3(-y*.2*z,0.,0.));
    float a=.32+sin(t*.35)*.06-hc.z*.5;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p+=vec3(.02+hc.z*.7,.40+sin(t*.6)*.025,.27);return;}
  if(is(k,16.)||is(k,17.)){if(is(k,17.)){float a=t*9.+hc.z*60.;p.yz=R(a)*p.yz;n.yz=R(a)*n.yz;}
    float ro=-hc.z*1.5+sin(t*.5)*.05+.12,pt=.07+hc.z*.35,ya=-.62-hc.z*.9;p.yz=R(ro)*p.yz;n.yz=R(ro)*n.yz;p.xy=R(-pt)*p.xy;n.xy=R(-pt)*n.xy;p.xz=R(ya)*p.xz;n.xz=R(ya)*n.xz;
    p=p*.66+vec3(.62+hc.z*1.3,1.72+hc.z*.4+sin(t*.8)*.025,-.78);return;}
  if(is(k,18.)){p.x-=hc.z*(.5+w*2.4)+sin(t*.12+w*9.)*.05;return;}
  if(is(k,19.)){float q=w*20.;p.y+=.022*sin(p.x*5.+t*1.1)*.6+.008*sin(t*1.3+q);p.xz+=vec2(sin(t*.4+q),cos(t*.33+q))*.02;return;}
  if(k<1.5||is(k,6.)||k>7.5){if(w>0.)p.xz=R(dr*w*1.4)*p.xz;
    // 呼吸と、立っている人の小さな揺れ
    float b=sin(t*1.35)*.5+.5,y=p.y-1.27;p+=n*(is(k,6.)?0.:1.)*b*.0035*exp(-y*y*60.);p.y+=b*.0025*smoothstep(1.1,1.45,p.y);
    p.x+=sin(t*.55)*.006*p.y*p.y*.5;p.z+=sin(t*.43+1.)*.004*p.y*p.y*.5;
    if(w>0.){p.xz=R(-vel*w*.5)*p.xz;p.x+=sin(t*1.2+p.y*4.+p.z*3.)*.024*w;p.z+=cos(t*1.02+p.y*3.+p.x*4.)*.024*w;}}
  else if(k<2.5){float a=t*.16+vel*.5;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.y+=sin(atan(p.x,p.z)*2.+t*.7)*.035;}
  else if(k<3.5){float s=sign(p.x),x=abs(p.x),a=(.42+.42*sin(t*2.6-x*1.3))*flap+abs(vel)*.35;p.x=s*x*cos(a);p.z-=x*sin(a);n=normalize(vec3(n.x+s*sin(a),n.y,n.z));}
  else if(k<4.5){vec2 d=p.xy-hc.xy;float a=t*.05+vel*.25;p.xy=hc.xy+R(a)*d;n.xy=R(a)*n.xy;}
  else if(k<5.5){float a=-t*.9-vel*2.;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p=(tilt*vec4(p,1.)).xyz;n=mat3(tilt)*n;}
}`;
const vs=common+`
attribute vec3 pA,pB;attribute vec4 qA,qB,cA,cB;attribute vec3 rnd;attribute vec2 sA,sB;
uniform float size,tap,H7;uniform vec2 ptr,asp;
varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vK;
void main(){
  vec3 a=pA,b=pB,na=qA.xyz/127.,nb=qB.xyz/127.;float ka=qA.w,kb=qB.w;
  if(is(ka,7.))a.y=mod(a.y+t*.035*(.4+rnd.x),2.4);if(is(kb,7.))b.y=mod(b.y+t*.035*(.4+rnd.x),2.4);
  pose(a,na,ka,sA.y,hA);pose(b,nb,kb,sB.y,hB);
  float h=clamp(mix(a.y,b.y,uh)*.5+(rnd.y-.5)*.12,0.,1.);if(is(fx,2.))h=clamp(mix(a.x,b.x,step(.5,m))*.34+.5+(rnd.y-.5)*.05,0.,1.);if(is(fx,3.))h=mix(1.-h,rnd.x,.35);if(is(fx,4.))h=mix(h,rnd.x,.4);float k=clamp(m*2.15-h*1.15,0.,1.);k=k*k*(3.-2.*k);
  bool bA=is(ka,0.)||is(ka,8.),bB=is(kb,0.)||is(kb,8.);float both=bA&&bB?1.:0.,kc=k;if(bA&&bB)k=smoothstep(.12,.88,m);float e=sin(k*3.14159);e*=e;
  vec3 p=mix(a,b,k),n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));
  float am=(1.-both)*(1.-still);
  // 場面の移り方(singer.js の fx)
  float ink=0.;vec3 tc=vec3(0.);
  if(is(fx,0.)){ // 溝がほどけて、6本の弦になってふるえる
    float j=floor(rnd.x*6.),x=(rnd.y*2.-1.)*2.6,q=sin(clamp(k*1.,0.,1.)*3.14159),z=pow(q,.7)*am,th=(1.-abs(x)/2.8);
    vec3 st=vec3(x,.62+j*.17+sin(x*(2.4+j*.7)+j)*sin(t*(9.+j*2.3))*.045*th*(1.+abs(vel)*2.),.25+(rnd.z-.5)*.012);p=mix(p,st,z);tc=mix(vec3(.93,.69,.2),vec3(1.,.93,.76),step(.6,rnd.z));}
  else if(is(fx,1.)){ // いちど紙に刷った網点になる。黄色い帯と、ヤシの影
    float q=smoothstep(.0,.34,k)*(1.-smoothstep(.62,1.,k))*am;vec2 g=vec2(floor(rnd.x*92.)+.5,floor(rnd.y*66.)+.5);g.x+=mod(g.y,2.)*.5;vec2 c=vec2((g.x/92.-.5)*2.9,g.y/66.*2.1+.02);
    vec2 d=c-vec2(.35,1.42);float an=atan(d.y,d.x),l=length(d),pa=step(l,.62*(.35+.65*abs(sin(an*3.5+.6)))-.12*step(d.y,-.3))+step(abs(d.x+.1*d.y*d.y),.035)*step(d.y,0.);
    float ba=step(abs(c.y-1.32),.42);vec3 pc=mix(vec3(.68,.61,.57),vec3(.95,.71,.17),ba);pc=mix(pc,vec3(.08,.07,.05),min(1.,pa));
    p=mix(p,vec3(c+(rnd.zx-.5)*.012,.1),q);n=normalize(mix(n,vec3(0.,.25,1.),q));tc=pc;ink=q;}
  else if(is(fx,2.)){ // 日ざしが左から右へ。当たった粒は、その場で焼けてから形を変える
    p+=n*e*am*.05*(rnd.x-.2);p.y+=e*am*.1*sin(p.x*7.+t*2.)*rnd.z;}
  else if(is(fx,3.)){ // 熱い空気。ゆらめきながら上がっていく
    p.y+=e*am*(.35+1.1*rnd.x);p.x+=sin(p.y*7.+t*2.4+rnd.y*2.)*e*am*.13;p.z+=cos(p.y*6.+t*2.)*e*am*.1;p.xz*=1.+e*am*.35*(rnd.z-.3);tc=mix(vec3(1.,.55,.2),vec3(.85,.94,.96),k);}
  else{ // 頭からかぶった水のように落ち、床ではねて、盤になる
    float r=rnd.y*6.28318,fa=smoothstep(.0,.42,k),la=smoothstep(.3,.62,k),up=smoothstep(.6,1.,k);
    vec3 co=vec3((rnd.x-.5)*.34+sin(rnd.z*30.+k*9.)*.03,mix(2.3,.03,fract(rnd.z+k*1.6)),(rnd.y-.5)*.3),sp=vec3(cos(r)*(.2+1.1*rnd.x),.03+.42*rnd.z*rnd.z*sin(la*3.14159),sin(r)*(.2+1.1*rnd.x));
    vec3 q=mix(co,sp,la);p=mix(p,q,am*fa*(1.-up));tc=mix(vec3(.34,.66,.78),vec3(.93,.98,1.),step(.62,rnd.x));}
  vec4 w=modelMatrix*vec4(p,1.),v=viewMatrix*w;gl_Position=projectionMatrix*v;
  float bod=mix(onBody(ka)||is(ka,6.)?1.:0.,onBody(kb)||is(kb,6.)?1.:0.,kc);
  vec2 d=(gl_Position.xy/gl_Position.w-ptr)*asp;float l=length(d),f=exp(-l*l*60.)*.06*step(-5.,ptr.x);
  float g=l-tap*1.6;f+=exp(-g*g*90.)*.10*(1.-tap)*step(.001,tap);
  f*=(1.-bod)*smoothstep(.45,1.,rnd.x)*2.2;gl_Position.xy+=d/max(l,.02)*f*gl_Position.w/asp;
  vN=normalize(mat3(modelMatrix)*n);vP=w.xyz;vL=e*am;
  vec3 V=normalize(cameraPosition-w.xyz);float w0=-dot(vN,V);
  vH=mix(is(ka,6.)?1.:0.,is(kb,6.)?1.:0.,kc);float bo=mix(onBody(ka)?1.:0.,onBody(kb)?1.:0.,kc);vS=mix(cA.a,cB.a,kc);
  if(bo>.99&&w0>.12)gl_Position=vec4(2.,2.,2.,1.);
  if(bo<.99&&vH<.5&&w0>0.)vN=-vN;
  vC=mix(cA.rgb,cB.rgb,kc);vK=mix(is(ka,20.)?1.:0.,is(kb,20.)?1.:0.,kc);
  vC=mix(vC,tc,step(.01,tc.r)*(is(fx,1.)?ink:e*am*.92));vK=max(ink,vK);
  if(is(fx,2.)&&still<.5){float F=m*2.15-h*1.15;vC=burn(vC,F);vK=max(vK,burnt(F));}
  if(is(kc<.5?ka:kb,7.)||is(kc<.5?ka:kb,18.))vN=normalize(V+vec3(0.,.5,0.));
  if(is(ka,2.)||is(kb,2.)){float q=is(ka,2.)?1.-k:k;vC*=mix(1.,smoothstep(-.35,.3,-w0)*.78+.22,q);}
  float z=size/-v.z*mix(is(ka,8.)?0.:sA.x,is(kb,8.)?0.:sB.x,kc)*2.55;
  if(z<.3)gl_Position=vec4(2.,2.,2.,1.);
  vG=smoothstep(.93,1.,sin(t*(.6+rnd.x*1.7)+rnd.y*80.))*step(.8,rnd.z)*(1.-bod)*(1.-vH)*(is(ka,5.)?0.:1.);
  if(is(ka,7.)||is(kb,7.))z=min(z,size*.0+H7*.0042);
  gl_PointSize=max(1.2,z*(1.-.4*vL)*(.9+.25*rnd.z));
}`;
const light=`
uniform vec3 rimC;uniform float key,amb,sp;varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vK;
vec3 lit(vec3 N){
  vec3 V=normalize(cameraPosition-vP),L=normalize(vec3(-.6,.78,.7)+(cameraPosition-vP)*.08),Hv=normalize(L+V);
  float nd=dot(N,L),d=max(0.,nd*.85+.15),r=pow(1.-max(0.,dot(N,V)),2.6)*smoothstep(-.6,.6,dot(N,normalize(vec3(.9,.35,-.5)))),s=pow(max(0.,dot(N,Hv)),26.)*sp;
  float w=max(.12,nd*.64+.36);vec3 dd=mix(vec3(d),vec3(pow(w,1.0),pow(w,1.16),pow(w,1.26)),vS);s+=vS*(pow(max(0.,dot(N,Hv)),18.)*.16);
  if(vH>.5){float a=dot(N,L),b=dot(N,Hv),o=dot(N,V);dd=vec3(sqrt(max(0.,1.-a*a))*.7);s=pow(sqrt(max(0.,1.-b*b)),70.)*.85;r=pow(1.-abs(o),3.)*.18;}
  vec3 c=vC*(amb+key*dd*1.05)+rimC*r*.55+s*.6*(vC*.5+.5)*(vH>.5?.45:1.)+rimC*(vL*.2+vG*.55);return mix(c*1.16/(1.+.24*c),vC,vK);
}`;
const fs=`precision highp float;`+light+`
void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(lit(normalize(vN)),1.);}`;
// 下地の面: 粒のすき間から向こうが透けないように、少し暗い同じ色で埋める。着替えの波が来たら粒より先に消える
const uvs=common+`
attribute vec4 c;attribute float k,w;uniform float gone,far,act;varying float vF;varying vec3 vO;varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vK;
void main(){vec3 p=position,n=normal;vO=p;pose(p,n,k,w,hA);p-=n*.0016*(1.-c.a);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;vC=c.rgb;vL=0.;vG=0.;vH=is(k,6.)?1.:0.;vS=c.a;vK=is(k,20.)?1.:0.;if(is(fx,2.)&&still<.5&&act>.5){float F=m*2.15-clamp(p.x*.34+.5,0.,1.)*1.15;vF=F;vC=burn(vC,F);vK=max(vK,burnt(F)*.9);}else vF=-9.;gl_Position=projectionMatrix*viewMatrix*q;}`;
const ufs=`precision highp float;uniform float gone,inn;varying float vF;varying vec3 vO;`+light+`
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){if(vF>-8.){float z=hs(floor(vO*230.))*.2;if(inn>.5?vF<.62+z:vF>.3+z)discard;}else if(gone>0.&&hs(floor(vO*230.))<gone*1.9-vO.y*.45)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(vH<.5&&dot(N,V)<0.)N=-N;gl_FragColor=vec4(lit(N)*mix(mix(.8,.93,vS),1.4,vK),1.);}`;
let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{document.documentElement.classList.add('flat')}
if(R){
R.outputColorSpace=T.LinearSRGBColorSpace;
await Promise.race([Promise.all([document.fonts.load('900 40px "Zen Kaku Gothic New"','日本語中文Español')]),new Promise(r=>setTimeout(r,1200))]).catch(()=>{});
const small=Math.min(innerWidth,innerHeight)<760&&matchMedia('(pointer:coarse)').matches,N=small?80000:150000;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,30),root=new T.Group();scene.add(root);
const rn=new Float32Array(N*3);for(let i=0;i<rn.length;i++)rn[i]=Math.random();
const ra=new T.BufferAttribute(rn,3);
const u={fx:{value:0},dr:{value:0},m:{value:0},t:{value:0},vel:{value:0},size:{value:1},uh:{value:1},flap:{value:1},tap:{value:0},still:{value:still?1:0},ptr:{value:new T.Vector2(-9,-9)},asp:{value:new T.Vector2(1,1)},tilt:{value:new T.Matrix4()},hA:{value:new T.Vector3()},hB:{value:new T.Vector3()},rimC:{value:new T.Color()},key:{value:1},amb:{value:.3},sp:{value:0},H7:{value:1}};
// 姿は裏で順番に作る。できた所までスクロールで進める
const geo=[],at=[];let first;const ready=new Promise(r=>first=r);
const pair=(i,a,b)=>{const g=new T.BufferGeometry();[['pA',a[0]],['qA',a[1]],['cA',a[2]],['sA',a[3]],['pB',b[0]],['qB',b[1]],['cB',b[2]],['sB',b[3]],['rnd',ra],['position',a[0]]].forEach(([k,v])=>g.setAttribute(k,v));geo[i]=g};
const mesh=[];
const got=({pts:s,mesh:g})=>{at.push([new T.BufferAttribute(s.p,3),new T.BufferAttribute(s.q,4),new T.BufferAttribute(s.c,4,true),new T.BufferAttribute(s.s,2,true)]);const n=at.length;
 if(g){const b=new T.BufferGeometry(),mu={...u,gone:{value:0},inn:{value:0},act:{value:0}};b.setAttribute('position',new T.BufferAttribute(g.p,3));b.setAttribute('normal',new T.BufferAttribute(g.n,3,true));b.setAttribute('c',new T.BufferAttribute(g.c,4,true));b.setAttribute('k',new T.BufferAttribute(g.k,1));b.setAttribute('w',new T.BufferAttribute(g.w,1,true));b.setIndex(new T.BufferAttribute(g.i,1));
  mu.hA={value:new T.Vector3(...g.halo)};const o=mesh[n-1]=new T.Mesh(b,new T.ShaderMaterial({vertexShader:uvs,fragmentShader:ufs,uniforms:mu,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4}));o.frustumCulled=false;o.visible=false;root.add(o)}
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
  pts.geometry=geo[i];mesh.forEach((o,j)=>{const g=j===i?sm(0,.42,m):j===i+1?1-sm(.62,1,m):1;const sw=!still&&A.fx===2&&(j===i||j===i+1),mu=o.material.uniforms;mu.inn.value=j===i?0:1;mu.act.value=sw?1:0;mu.hA.value.z=still?0:p-j;o.visible=(sw||g<.95)&&(still?(j===i?m<.5:m>=.5):true);o.material.uniforms.gone.value=still?0:g;if(j===i)u.hA.value.copy(o.material.uniforms.hA.value);if(j===i+1)u.hB.value.copy(o.material.uniforms.hA.value)});
  u.hA.value.z=still?0:p-i;u.hB.value.z=still?0:p-i-1;u.m.value=m;u.fx.value=A.fx;lag+=(yaw-lag)*(1-Math.exp(-dt*2.2));u.dr.value=still?0:clamp(lag-yaw,-1.2,1.2);u.uh.value=i===L-1?0:1;u.t.value=still?0:T0;u.vel.value=still?0:vel;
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
  st.setProperty('--sh',(1-sm(.2,.36,Math.abs(p-Math.round(p)))).toFixed(3));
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
