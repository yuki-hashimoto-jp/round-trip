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
const common=`
uniform float m,t,vel,uh,flap,still,sa,fx,tap;uniform mat4 tilt;uniform vec3 hA,hB;
mat2 R(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
bool is(float k,float v){return abs(k-v)<.5;}
bool onBody(float k){return k<.5||is(k,8.)||is(k,9.);}
void pose(inout vec3 p,inout vec3 n,float k,float w,vec3 hc){
  if(k>19.5)return;
  if(k<1.5||is(k,6.)||k>7.5){
    // 呼吸と、立っている人の小さな揺れ
    float b=sin(t*1.35)*.5+.5,y=p.y-1.27;p+=n*(is(k,6.)?0.:1.)*b*.0035*exp(-y*y*60.);p.y+=b*.0025*smoothstep(1.1,1.45,p.y);
    p.x+=sin(t*.55)*.006*p.y*p.y*.5;p.z+=sin(t*.43+1.)*.004*p.y*p.y*.5;
    if(is(k,9.))p.y+=.05*sin(t*1.2); // 宙に浮く人
    if(w>0.){p.xz=R(-vel*w*.5)*p.xz;p.x+=sin(t*1.2+p.y*4.+p.z*3.)*.024*w;p.z+=cos(t*1.02+p.y*3.+p.x*4.)*.024*w;}}
  else if(k<2.5){float a=t*.16+vel*.5;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p.y+=sin(atan(p.x,p.z)*2.+t*.7)*.035;}
  else if(k<3.5){float s=sign(p.x),x=abs(p.x),a=(.42+.42*sin(t*2.6-x*1.3))*flap+abs(vel)*.35;p.x=s*x*cos(a);p.z-=x*sin(a);n=normalize(vec3(n.x+s*sin(a),n.y,n.z));}
  else if(k<4.5){vec2 d=p.xy-hc.xy;float a=t*.05+vel*.25;p.xy=hc.xy+R(a)*d;n.xy=R(a)*n.xy;}
  else if(k<5.5){float a=sa;p.xz=R(a)*p.xz;n.xz=R(a)*n.xz;p=(tilt*vec4(p,1.)).xyz;n=mat3(tilt)*n;}
}`;
const vs=common+(singer.glsl||'void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r,float s,inout float em){}')+`
attribute vec3 pA,pB;attribute vec4 qA,qB,cA,cB;attribute vec3 rnd;attribute vec2 sA,sB;
uniform float size,H7,hh,cs;uniform vec4 cu;uniform float ca;uniform vec2 ptr,asp;
varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
void main(){
  vec3 a=pA,b=pB,na=qA.xyz/127.,nb=qB.xyz/127.;float ka=qA.w,kb=qB.w;
  if(is(ka,7.))a.y=mod(a.y+t*.035*(.4+rnd.x),2.4);if(is(kb,7.))b.y=mod(b.y+t*.035*(.4+rnd.x),2.4);
  vec3 colA=cA.rgb,colB=cB.rgb;float eA=0.,eB=0.;act(a,na,colA,ka,hh,rnd,sA.y,eA);act(b,nb,colB,kb,hh-1.,rnd,sB.y,eB);
  pose(a,na,ka,sA.y,hA);pose(b,nb,kb,sB.y,hB);
  float h=clamp(mix(a.y,b.y,uh)*.5+(rnd.y-.5)*.12,0.,1.),k=clamp(m*2.15-h*1.15,0.,1.);k=k*k*(3.-2.*k);
  bool bA=is(ka,0.)||is(ka,8.),bB=is(kb,0.)||is(kb,8.);float both=bA&&bB?1.:0.,kc=k;if(bA&&bB)k=smoothstep(.12,.88,m);float e=sin(k*3.14159);e*=e;
  vec3 p=mix(a,b,k),n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));
  float am=(1.-both)*(1.-still);
  // 着替えの渦: ちょうど1回転して元の向きに戻る
  float s=k*6.28318*am;p.xz=R(s)*p.xz;n.xz=R(s)*n.xz;
  p.xz*=1.+e*am*(.18+1.15*rnd.x*rnd.x*rnd.x);p.xz+=vec2(cos(rnd.y*6.28+s),sin(rnd.y*6.28+s))*e*am*.12;p.y+=e*am*((rnd.z-.5)*.5+sin(rnd.y*20.+k*5.)*.1);
  float cw=0.,k1=0.;vec3 cc=vec3(0.);
#ifdef TRAVEL
  if(still<.5){
    // 通し番号からむらなく幕に並べ、いったん全部の粒を幕にする
    vec2 g2=vec2(float(uint(gl_VertexID)*3242174889u),float(uint(gl_VertexID)*2447445414u))/4294967296.;float d;vec3 Nc,C=curtain(g2,cu,m,Nc,cc,d);
    float cs0=cos(ca),sn0=sin(ca);C.xz=vec2(C.x*cs0+C.z*sn0,-C.x*sn0+C.z*cs0);Nc.xz=vec2(Nc.x*cs0+Nc.z*sn0,-Nc.x*sn0+Nc.z*cs0);
    k1=smoothstep(0.,1.,clamp((m-(1.-min(d,1.))*.15-rnd.x*.07)/.25,0.,1.));k=smoothstep(0.,1.,clamp((m-.55-min(d,1.)*.13-rnd.y*.07)/.25,0.,1.));
    e=sin(k1*3.14159)+sin(k*3.14159);e*=e;cw=k1*(1.-k);kc=k;am=1.;
    p=mix(mix(a,C,k1),b,k);n=normalize(mix(mix(na,Nc,k1),nb,k)+vec3(0.,0.,1e-4));
    p+=vec3(sin(rnd.y*40.+p.y*3.),cos(rnd.z*40.+p.x*3.),sin(rnd.x*40.))*e*(.03+.16*rnd.x*rnd.x);}
#endif
#ifdef COIN
  if(still<.5){am=1.;float K=smoothstep(0.,1.,m);
  if(fx<.5){ // 盤が起き上がりながら、その場でメダルの浮き彫りになる
    k=smoothstep(0.,1.,clamp(m*1.5-(1.-length(pA.xz))*.3-rnd.x*.2,0.,1.));e=sin(k*3.14159)*.3;p=mix(a,b,k);n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));}
  else if(fx<1.5){ // コインのように回るメダルのふちから、粒がはがれて次の物になる
    float r0=is(ka,40.)?length(pA.xz):1.;k=smoothstep(0.,1.,clamp((m-.12-(1.-r0)*.34-rnd.x*.10)/.42,0.,1.));e=sin(k*3.14159);p=mix(a,b,k);n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));
    vec2 g=vec2(p.z,-p.x);p.xz+=g*e*.9;p.xz*=1.+e*.25*rnd.y;e*=.4;}
  else if(fx<2.5){ // メダルに集まる → 翼が開く → 4つの面にたたまれてピラミッドになる
    vec2 g2=vec2(float(uint(gl_VertexID)*3242174889u),float(uint(gl_VertexID)*2447445414u))/4294967296.;float r0=sqrt(g2.y),th=g2.x*6.28318;vec2 q=vec2(cos(th),sin(th))*r0;
    k1=smoothstep(0.,1.,clamp((m-rnd.x*.08)/.24,0.,1.));float o=smoothstep(.28,.56,m-r0*.03);k=smoothstep(0.,1.,clamp((m-.58-rnd.y*.10)/.32,0.,1.));
    float sd=q.x<0.?-1.:1.,U=abs(q.x),v1=clamp(q.y/max(.02,sqrt(1.-q.x*q.x)),-1.,1.),spin=6.28318*(1.-smoothstep(0.,.36,m));
    vec3 M1=vec3(q.x*.80*cos(spin),1.12+q.y*.80,-q.x*.80*sin(spin));
    float fe=fract(U*10.+v1*.9),lap=sin(m*16.)*.10;vec3 W1=vec3(sd*(.03+1.22*U),1.02+.62*sin(U*2.2)*(.55+.45*o)+v1*(.36-.20*U)-.10*fe*step(v1,0.)*(-v1)+lap*U,-.30*U*U+.06*fe+lap*U);
    vec3 C=mix(M1,W1,o);vec3 Nc=normalize(mix(vec3(sin(spin),0.,cos(spin)),vec3((fe-.5)*1.4,.2,1.),o));
    float ring=r0>.93?(sin(th*150.)>0.?1.1:.6):abs(r0-.70)<.02?1.2:.86+.1*sin(r0*50.);cc=vec3(.90,.66,.18)*mix(ring,(fe<.12?.35:.75+.35*fe)*(abs(fract(v1*1.5+.5)-.5)<.05?.6:1.),o)*(shine(C,Nc)*.7+.35);
    p=mix(mix(a,C,k1),b,k);n=normalize(mix(mix(na,Nc,k1),nb,k)+vec3(0.,0.,1e-4));cw=k1*(1.-k);kc=k;e=(sin(k1*3.14159)+sin(k*3.14159))*.35;p+=vec3(sin(rnd.y*40.),cos(rnd.z*40.),sin(rnd.x*40.))*e*.12*rnd.x;}
  else if(fx<3.5){ // ピラミッドの粒が左の足もとへ流れ、そこから虹を1本の筆のように描く
    if(is(kb,60.)){float q=clamp((m-.02-rnd.x*.22)/.70,0.,1.),q1=smoothstep(0.,.45,q),q2=smoothstep(.22,1.,q),fi=mix(3.14159,pB.x*.5,q2);k=q1;p=mix(a,rain(fi,pB.y),q1);p.y+=sin(q1*3.14159)*.20*(rnd.y-.3);n=vec3(0.,0.,1.);e=sin(q1*3.14159)*.35;}
    else{k=smoothstep(0.,1.,clamp((m-.25-rnd.x*.2)/.5,0.,1.));e=sin(k*3.14159);p=mix(a,b,k);n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));p.y+=e*(.1+.3*rnd.y);e*=.4;}
    kc=k;}
  else{ // 虹の半円が開いて1周の輪になり、倒れて盤に戻る
    k=K;if(is(ka,60.)){float r1=length(pB.xz),a1=pA.x;p=rain(mix(a1*.5,a1+sa,k),mix(pA.y,r1,k));n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));e=0.;}
    else{k=smoothstep(0.,1.,clamp((m-rnd.x*.25)/.75,0.,1.));e=sin(k*3.14159)*.4;p=mix(a,b,k);n=normalize(mix(na,nb,k)+vec3(0.,0.,1e-4));}
  }
  if(fx<1.9||fx>2.9)kc=k;}
#endif
  vec4 w=modelMatrix*vec4(p,1.),v=viewMatrix*w;gl_Position=projectionMatrix*v;
  float bod=mix(onBody(ka)||is(ka,6.)?1.:0.,onBody(kb)||is(kb,6.)?1.:0.,kc);
  vec2 d=(gl_Position.xy/gl_Position.w-ptr)*asp;float l=length(d),f=exp(-l*l*60.)*.06*step(-5.,ptr.x);
  float g=l-tap*1.6;f+=exp(-g*g*90.)*.10*(1.-tap)*step(.001,tap);
  f*=(1.-bod)*smoothstep(.45,1.,rnd.x)*2.2;gl_Position.xy+=d/max(l,.02)*f*gl_Position.w/asp;
  vN=normalize(mat3(modelMatrix)*n);vP=w.xyz;vL=e*am;
  vec3 V=normalize(cameraPosition-w.xyz);float w0=-dot(vN,V);
  vH=mix(is(ka,6.)?1.:0.,is(kb,6.)?1.:0.,kc);float bo=mix(onBody(ka)?1.:0.,onBody(kb)?1.:0.,kc);vS=mix(cA.a,cB.a,kc);
  float so=k1<.5?(ka>19.5&&ka<29.5?1.:0.):kc>.5?(kb>19.5&&kb<29.5?1.:0.):0.;
  if((bo>.99||so>.5)&&w0>(vL>.3?2.:.12))gl_Position=vec4(2.,2.,2.,1.);
  if(bo<.99&&vH<.5&&w0>0.)vN=-vN;
  vC=mix(mix(colA,cc,k1),colB,kc);vE=mix(mix(eA,1.,cw),eB,kc);
  if(is(kc<.5?ka:kb,7.))vN=V;
  if(is(ka,2.)||is(kb,2.)){float q=is(ka,2.)?1.-k:k;vC*=mix(1.,smoothstep(-.35,.3,-w0)*.78+.22,q);}
  float z=size/-v.z*mix(is(ka,8.)?0.:sA.x,is(kb,8.)?0.:sB.x,kc)*2.55;
  z=mix(z,cs/-v.z,cw);
  if(z<.3)gl_Position=vec4(2.,2.,2.,1.);
  vG=smoothstep(.93,1.,sin(t*(.6+rnd.x*1.7)+rnd.y*80.))*step(.8,rnd.z)*(1.-bod)*(1.-vH)*(is(ka,5.)||is(kb,5.)?0.:1.);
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
  vec3 c=vC*(amb+key*dd*1.05)+rimC*r*.55+s*.6*(vC*.5+.5)*(vH>.5?.45:1.)+rimC*(vL*.2+vG*.55);c=mix(c,vC*1.1+rimC*vL*.12,vE);return c*1.16/(1.+.24*c);
}`;
const fs=`precision highp float;`+light+`
void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(lit(normalize(vN)),1.);}`;
// 下地の面: 粒のすき間から向こうが透けないように、少し暗い同じ色で埋める。着替えの波が来たら粒より先に消える
const uvs=common+`
attribute vec4 c;attribute float k,w;uniform float gone,far;varying vec3 vO;varying vec3 vC,vN,vP;varying float vL,vG,vH,vS,vE;
void main(){vec3 p=position,n=normal;vO=p;pose(p,n,k,w,hA);p-=n*.0016*(1.-c.a);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;vC=c.rgb;vL=0.;vG=0.;vH=is(k,6.)?1.:0.;vS=c.a;vE=0.;gl_Position=projectionMatrix*viewMatrix*q;}`;
const ufs=`precision highp float;uniform float gone;varying vec3 vO;`+light+`
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){if(gone>0.&&hs(floor(vO*230.))<gone*1.9-vO.y*.45)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(vH<.5&&dot(N,V)<0.)N=-N;gl_FragColor=vec4(lit(N)*mix(.8,.93,vS),1.);}`;
let R;
try{R=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,powerPreference:'high-performance'})}catch{document.documentElement.classList.add('flat')}
if(R){
R.outputColorSpace=T.LinearSRGBColorSpace;
await Promise.race([Promise.all([document.fonts.load('900 40px "Zen Kaku Gothic New"','日本語中文Español')]),new Promise(r=>setTimeout(r,1200))]).catch(()=>{});
const small=Math.min(innerWidth,innerHeight)<760&&matchMedia('(pointer:coarse)').matches,N=small?80000:150000;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,30),root=new T.Group();scene.add(root);
const rn=new Float32Array(N*3);for(let i=0;i<rn.length;i++)rn[i]=Math.random();
const ra=new T.BufferAttribute(rn,3);
const u={m:{value:0},t:{value:0},vel:{value:0},size:{value:1},uh:{value:1},flap:{value:1},tap:{value:0},still:{value:still?1:0},ptr:{value:new T.Vector2(-9,-9)},asp:{value:new T.Vector2(1,1)},tilt:{value:new T.Matrix4()},hA:{value:new T.Vector3()},hB:{value:new T.Vector3()},rimC:{value:new T.Color()},key:{value:1},amb:{value:.3},sp:{value:0},H7:{value:1},hh:{value:0},cs:{value:1},cu:{value:new T.Vector4()},ca:{value:0},sa:{value:0},fx:{value:0}};let spin=0;
// 姿は裏で順番に作る。できた所までスクロールで進める
const geo=[],at=[];let first;const ready=new Promise(r=>first=r);
const pair=(i,a,b)=>{const g=new T.BufferGeometry();[['pA',a[0]],['qA',a[1]],['cA',a[2]],['sA',a[3]],['pB',b[0]],['qB',b[1]],['cB',b[2]],['sB',b[3]],['rnd',ra],['position',a[0]]].forEach(([k,v])=>g.setAttribute(k,v));geo[i]=g};
const mesh=[];
const got=({pts:s,mesh:g})=>{at.push([new T.BufferAttribute(s.p,3),new T.BufferAttribute(s.q,4),new T.BufferAttribute(s.c,4,true),new T.BufferAttribute(s.s,2,true)]);const n=at.length;
 if(g){const b=new T.BufferGeometry(),mu={...u,gone:{value:0}};b.setAttribute('position',new T.BufferAttribute(g.p,3));b.setAttribute('normal',new T.BufferAttribute(g.n,3,true));b.setAttribute('c',new T.BufferAttribute(g.c,4,true));b.setAttribute('k',new T.BufferAttribute(g.k,1));b.setAttribute('w',new T.BufferAttribute(g.w,1,true));b.setIndex(new T.BufferAttribute(g.i,1));
  mu.hA={value:new T.Vector3(...g.halo)};const o=mesh[n-1]=new T.Mesh(b,new T.ShaderMaterial({vertexShader:uvs,fragmentShader:ufs,uniforms:mu,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4}));o.frustumCulled=false;o.visible=false;root.add(o)}
 if(n===1){pair(0,at[0],at[0]);first()}if(n>1)pair(n-2,at[n-2],at[n-1]);if(n===L)pair(L-1,at[L-1],at[0]);};
const job={n:N,words:words(singer.words)};let w,own=false;
const here=()=>{if(own||at.length)return;own=true;w?.terminate();build(N,singer,job.words,got)}; // 裏で作れない環境では、その場で作る
try{w=new Worker(new URL('worker.js',import.meta.url),{type:'module'});w.onmessage=e=>{if(!own)got(e.data)};w.onerror=here;setTimeout(here,8000);w.postMessage(job)}catch{here()}
await ready;
const pts=new T.Points(geo[0],new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u}));pts.frustumCulled=false;root.add(pts);
const fu={o:{value:0}},floor=new T.Mesh(new T.PlaneGeometry(3.4,3.4),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:fu,vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform float o;void main(){float d=length(v)*2.;gl_FragColor=vec4(vec3(0.),o*pow(max(0.,1.-d),2.));}'}));floor.rotation.x=-Math.PI/2;floor.renderOrder=-1;scene.add(floor);

nav.innerHTML=S.slice(1,L).map(s=>`<button type="button" lang="en"><i></i>${s.n}</button>`).join('');
const btn=[...nav.children],bars=btn.map(b=>b.firstChild);
let cap=2,slow=0;let W,H,vh,wide,p=-1,want=0,yaw=0,yawV=0,drag=null,vel=0,last=0,tapAt=-9,T0=0,born=still?1:0;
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

const col=new T.Color(),st=document.documentElement.style,M=new T.Matrix4(),M2=new T.Matrix4(),E=new T.Euler();
function frame(now){
  requestAnimationFrame(frame);if(window.__rest){last=now;return}
  const raw=now-last,dt=Math.min(.05,raw/1000||.016);last=now;
  // 重い端末では、画の細かさを下げてなめらかさを優先する
  if(at.length===L&&raw<200){slow+=((raw>24?1:0)-slow)*.03;if(slow>.6&&cap>1){cap=cap>1.5?1.5:1;slow=0;fit();sample()}}T0+=dt;
  want=Math.min(clamp(scrollY/vh/STEP,0,L),at.length<L?Math.max(0,at.length-2)+.2:L);const old=p;p=p<0||still?want:p+(want-p)*(1-Math.exp(-dt*11));if(Math.abs(want-p)<1e-4)p=want;
  const v=old<0?0:(p-old)/dt;vel+=(clamp(v*.9,-1.3,1.3)-vel)*(1-Math.exp(-dt*5));
  born=Math.min(1,born+dt/1.1);
  const i=Math.min(L-1,Math.floor(p)),f=p-i,m=clamp((f-HOLD)/(1-HOLD*2)),k=sm(0,1,m),A=S[i],B=S[i+1];
  pts.geometry=geo[i];mesh.forEach((o,j)=>{const g=j===i?sm(0,.42,m):j===i+1?1-sm(.62,1,m):1;o.visible=g<.95&&(still?(j===i?m<.5:m>=.5):true);o.material.uniforms.gone.value=still?0:g;if(j===i)u.hA.value.copy(o.material.uniforms.hA.value);if(j===i+1)u.hB.value.copy(o.material.uniforms.hA.value)});
  u.m.value=m;u.uh.value=i===0?1:i===L-1?0:.5;u.t.value=still?0:T0;u.vel.value=still?0:vel;u.fx.value=i;
  // 盤の回転。盤にいる間だけ角度を1周の中に戻す(離れるときに一番近い向きへ巻き戻すため)
  {const w=i===0?1-k:i===L-1?k:0;if(!still)spin-=dt*.9*w+vel*dt*1.2*w;if(w===1||w===0){if(spin>Math.PI)spin-=Math.PI*2;if(spin<-Math.PI)spin+=Math.PI*2}u.sa.value=spin*w}
  u.key.value=mix(A.key,B.key,k);u.amb.value=mix(A.amb,B.amb,k);u.sp.value=mix(A.sp,B.sp,k);u.rimC.value.copy(A.R).lerp(B.R,k);fu.o.value=.8*mix(A.fl,B.fl,k);
  const tp=(T0-tapAt)/1.1;u.tap.value=tp>0&&tp<1&&!still?tp:0;
  // カメラ
  const near=1-sm(.04,.34,Math.min(f,1-f)),V=q=>{const z=q.cam[0],w=q.cam[1]||z,n=(q===A)===(f<.5)?near:0;return w.map((a,j)=>mix(a,z[j],n))},va=V(A),vb=V(B),c=va.map((a,j)=>mix(a,vb[j],k)),bump=Math.sin(k*Math.PI);
  if(!drag){yaw+=yawV;yawV*=Math.exp(-dt*4);if(Math.abs(yawV)<.0005)yaw+=(Math.round(yaw/6.28318)*6.28318-yaw)*(1-Math.exp(-dt*1.6))}
  const az=c[3]+Math.sin((still?0:T0)*.25)*.07,narrow=wide?clamp(1.62/(W/H*.98),1,1.6):clamp(.62/(W/H),1,1.35)*mix(1.42,(f<.5?A:B).phone||1.2,near),dist=c[1]*narrow*(1-.04*bump);
  root.rotation.y=yaw+(still?0:Math.PI*2*k*(i>0&&i<L-1&&!singer.glsl?1:0));
  cam.position.set(Math.sin(az)*dist,c[2]-.35*bump,Math.cos(az)*dist);cam.lookAt(0,c[0],0);
  const sx=wide?-.17*W:0,sy=(wide?.05:.2)*H;cam.setViewOffset(W,H,sx,sy,W,H);
  // 幕を画面いっぱいに広げるための範囲(粒の世界の寸法)
  u.hh.value=still?0:f;if(singer.glsl){const hb=dist*Math.tan(cam.fov*Math.PI/360),ha=hb*W/H,x0=sx/W*2*ha,y0=c[0]-sy/H*2*hb;u.cu.value.set(x0-ha*1.12,x0+ha*1.12,y0-hb*1.15,y0+hb*1.15);u.ca.value=az-root.rotation.y;u.cs.value=H*u.dpr/(2*Math.tan(cam.fov*Math.PI/360))*1.75*Math.sqrt(ha*hb*5.15/N)}
  u.H7.value=H*u.dpr;u.size.value=H*u.dpr/(2*Math.tan(cam.fov*Math.PI/360))*(small?.0092:.0068)*(wide?1:1.12);
  // 盤の傾き。最初は手前から起き上がってくる
  const b=1-Math.pow(1-born,4),far=i===L-1||i===0;const bob=still?0:.05*Math.sin(T0*.6),P0=[mix(.1,.95,b)+bob,-.18,1.02,0,mix(.4,.82,b)],{medal,arch}=singer.plates,[pa,pb]=i===0?[P0,medal]:i===1?[medal,medal]:i===L-1?[arch,P0]:[arch,arch],pl=pa.map((a,j)=>mix(a,pb[j],k));
  const turn=still?0:(i===0?k:i===1?1:0)*.16*Math.sin(T0*.5)+(i===1?Math.PI*4*m*m:0);E.set(pl[0],0,pl[1]);M.makeRotationFromEuler(E).premultiply(M2.makeRotationY(turn));u.tilt.value.copy(M).scale(new T.Vector3(pl[4],pl[4],pl[4])).setPosition(0,pl[2],pl[3]);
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
