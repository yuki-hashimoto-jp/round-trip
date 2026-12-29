// 1枚の布。前の物にかぶさり、中身が替わったあと、引かれて去る。粒と、その下の薄い面の2つでできている
import * as T from '../../three.module.min.js';
import {rnd,sm,mix,hex} from '../parts.js';
const K=24;
// [中心からの幅, 高さ] を並べた形を、布の長さが均等になるように並べ直す
const even=P=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const o=[];let j=1;
  for(let i=0;i<K;i++){const d=L[L.length-1]*i/(K-1);while(j<P.length-1&&L[j]<d)j++;const k=(d-L[j-1])/(L[j]-L[j-1]);o.push([mix(P[j-1][0],P[j][0],k),mix(P[j-1][1],P[j][1],k)])}
  for(let n=0;n<5;n++){const c=o.map(q=>[...q]);for(let i=1;i<K-1;i++)for(const a of[0,1])o[i][a]=(c[i-1][a]+2*c[i][a]+c[i+1][a])/4}return o}; // 角をなめらかに
const shape=`
uniform vec4 pa[${K}],pb[${K}];uniform float mo,cov,lv,t,ruf,puff;
vec4 prof(float s){float x=s*${K-1}.;int i=int(min(floor(x),${K-2}.));float f=x-float(i);return mix(mix(pa[i],pa[i+1],f),mix(pb[i],pb[i+1],f),mo);}
float ss(float a){a=clamp(a,0.,1.);return a*a*(3.-2.*a);}
vec3 at(float s,float a){
  vec4 q=prof(s);float g=smoothstep(.2,.95,s),c=cos(a),d=sin(a);
  // ひだ。すそに近いほど深い
  float f=sin(a*9.+1.7*sin(a*2.))*.55+sin(a*15.+2.+s*2.)*.3+sin(a*4.+1.)*.3;
  float r=q.x*(1.+g*ruf*(f+.55)*.15+.09*s*s*cos(a*4.+.6));
  vec3 p=vec3(c*r*q.z,q.y+.014*g*f,d*r*q.w);
  p+=vec3(sin(t*.9+a*2.+s*5.),.35*sin(t*1.2+a*3.),cos(t*.8+a*2.+s*4.))*.018*g*(1.+4.*puff);
  p.y+=puff*.09*sin(s*16.-puff*9.)*g;
  float top=q.y;vec4 q0=prof(0.);
  if(cov<1.){ // 左から広がって飛んできて、中心から先に触れ、すそが後から落ちる
    float e=ss(cov*1.5),k=ss(cov*2.1-.75-s*.42);
    vec3 fl=vec3(mix(-5.4,0.,e)+c*s*1.55,mix(2.1,q0.y+.1,e)+.2*sin(s*6.+c*2.-cov*9.)*(1.-k)+.5*sin(e*3.14)*(1.-s*.6)-.35*(1.-e)*c*s,d*s*1.15+.12*sin(c*s*5.+cov*8.));
    p=mix(fl,p,k);}
  if(lv>0.){ // 頂点から右上へ引かれ、すそが遅れてついていく
    float o=s*.62+.38*(.5-.5*c)*s,k=clamp(lv*1.75-o*.75,0.,1.);k=k*k*(1.6-.6*k);
    vec3 ex=vec3(3.9+c*s*.7,4.1+.25*sin(s*7.+lv*6.),d*s*.7-.2);
    p=mix(p,ex,k);p.x+=.14*sin(s*8.-lv*11.)*sin(k*3.14);p.xz*=1.-.45*sin(k*3.14)*(1.-s*.7)*step(.0,1.-k);}
  return p;}
void both(float s,float a,out vec3 p,out vec3 n){s=clamp(s,.012,.988);p=at(s,a);n=normalize(cross(at(s+.01,a)-p,at(s,a+.02)-p)+vec3(0.,1e-6,0.));}`;
const paint=`
uniform vec3 c0,c1,c2;vec3 silk(float s,float a){float q=.5+.5*sin(a*2.+s*4.+1.);return mix(mix(c0,c1,smoothstep(.15,.9,s*.75+q*.35)),c2,smoothstep(.93,.99,s)*.6);}`;
export function cloth({root,u,light,small,colors,env,rest}){
  const pr=P=>{const v=even(P.p).map(q=>new T.Vector4(q[0],q[1],P.x??1,P.z??1));return v},E=env.map(pr),Q=rest.map(r=>r&&pr(r));
  const col=c=>new T.Vector3(...hex(c).map(v=>v/255)),w={...u,pa:{value:E[0]},pb:{value:E[0]},mo:{value:0},cov:{value:0},lv:{value:0},ruf:{value:1},puff:{value:0},op:{value:1},c0:{value:col(colors[0])},c1:{value:col(colors[1])},c2:{value:col(colors[2])}};
  const vary='varying vec3 vC,vN,vP;varying float vL,vG,vH,vS;';
  // 下の面
  const U=small?120:170,V=small?60:84,g=new T.BufferGeometry(),P=[],I=[];
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)P.push(j/V,i/U*Math.PI*2,0);
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i;I.push(a,a+1,a+U+1,a+1,a+U+2,a+U+1)}
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);
  const mm=new T.ShaderMaterial({uniforms:w,side:T.DoubleSide,transparent:true,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4,
    vertexShader:shape+paint+vary+`void main(){vec3 p,n;both(position.x,position.y,p,n);vec4 q=modelMatrix*vec4(p,1.);vP=q.xyz;vN=mat3(modelMatrix)*n;vC=silk(position.x,position.y);vL=0.;vG=0.;vH=0.;vS=0.;gl_Position=projectionMatrix*viewMatrix*q;}`,
    fragmentShader:`precision highp float;uniform float op;`+light+`void main(){vec3 N=normalize(vN),W=normalize(cameraPosition-vP);if(dot(N,W)<0.)N=-N;float e=pow(1.-abs(dot(N,W)),1.7);gl_FragColor=vec4(lit(N)*.8,mix(op*(.5+.5*op)+e*.42*(1.-op),1.,step(.98,op)));}`});
  const me=new T.Mesh(g,mm);
  // 粒
  const n=small?26000:52000,R=rnd(12),A=new Float32Array(n*3),B=new Float32Array(n*3);
  for(let i=0;i<n;i++){A[i*3]=Math.sqrt((i+.5)/n);A[i*3+1]=(i*.61803398875%1)*Math.PI*2;for(let k=0;k<3;k++)B[i*3+k]=R()}
  const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(A,3));h.setAttribute('r',new T.BufferAttribute(B,3));
  const pm=new T.ShaderMaterial({uniforms:w,vertexShader:shape+paint+vary+`attribute vec3 r;uniform float op,size;
   void main(){vec3 p,n;both(position.x,position.y,p,n);
    // すそから粒がこぼれる
    float z=step(.94,r.x)*(sin(clamp(lv,0.,1.)*3.14)+sin(clamp(cov,0.,1.)*3.14)*step(cov,.999));p+=z*(vec3(r.y-.5,-r.z*1.1,r.z-.5)*(.25+.55*position.x));
    vec4 q=modelMatrix*vec4(p,1.),v=viewMatrix*q;vP=q.xyz;vN=mat3(modelMatrix)*n;vec3 W=normalize(cameraPosition-q.xyz);if(dot(vN,W)<0.)vN=-vN;
    vC=silk(position.x,position.y)*(.94+.14*r.y);vL=0.;vG=smoothstep(.95,1.,sin(t*(.6+r.x*1.6)+r.y*80.))*step(.85,r.z);vH=0.;vS=0.;
    gl_Position=projectionMatrix*v;gl_PointSize=max(1.2,size/-v.z*mix(1.05,2.5,op)*(.85+.3*r.z));if(r.y>mix(.3,1.,op))gl_Position=vec4(2.,2.,2.,1.);}`,
   fragmentShader:`precision highp float;`+light+`void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(lit(normalize(vN)),1.);}`});
  const po=new T.Points(h,pm);for(const o of[me,po]){o.frustumCulled=false;o.visible=false;root.add(o)}po.renderOrder=2;me.renderOrder=1;
  // i 番目の場面から次へ、m=0〜1
  return(i,m,still,puff)=>{const a=Q[i],b=Q[i+1];let on=m>0&&m<1,op=1,cov=1,lv=0,X=E[i],Y=E[i+1],k=sm(.42,.6,m);
    if(still){on=m<.5?!!a:!!b;X=Y=m<.5?a:b;k=0;op=.1}
    else{ if(a){on=m<1;if(m<.36){X=a;Y=E[i];k=sm(0,.36,m);op=mix(.1,1,sm(.05,.3,m))}}else cov=Math.min(1,m/.42);
      if(b){on=m>0;if(m>.62){X=E[i+1];Y=b;k=sm(.62,1,m);op=mix(1,.1,sm(.7,1,m))}}else lv=Math.max(0,(m-.58)/.42)}
    me.visible=po.visible=on;if(!on)return;w.pa.value=X;w.pb.value=Y;w.mo.value=k;w.cov.value=cov;w.lv.value=lv;w.op.value=op;w.puff.value=puff;mm.depthWrite=op>.97}}
