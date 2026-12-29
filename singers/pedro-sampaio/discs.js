// 8枚の盤。場面が変わっても消えない硬い物として、場面とは別に描く。場所は singer.js の seat と pile で決める
import * as T from '../../three.module.min.js';
import {pile} from './singer.js';
const sm=(a,b,v)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k,IN=.13,TH=.034;
const vs=(pt)=>`attribute float j;uniform mat4 D[8];uniform vec3 DC[8];uniform float DG[8],size;varying vec3 vN,vP,vR,vT,vC;varying float vG,vq;
void main(){int i=int(j+.5);mat4 A=root4(i);vec4 w=modelMatrix*(A*vec4(position,1.));vP=w.xyz;mat3 N=mat3(modelMatrix)*mat3(A);vN=normalize(N*normal);
 vec3 r=vec3(position.x,0.,position.z);vq=length(r);vR=normalize(N*(r/vq));vT=normalize(N*vec3(-r.z,0.,r.x));vC=DC[i];vG=DG[i];vec4 v=viewMatrix*w;gl_Position=projectionMatrix*v;${pt?`if(length(A[0].xyz)<.05||(abs(normal.y)>.5&&dot(vN,cameraPosition-vP)<0.))gl_Position=vec4(2.);gl_PointSize=max(1.2,size/-v.z*1.5);`:''}}`.replace('root4(i)','D[i]');
// 盤の虹色。光の向きと溝の向きから出す
const fs=(pt)=>`precision highp float;uniform vec3 rimC;uniform float key,amb,gild;varying vec3 vN,vP,vR,vT,vC;varying float vG,vq;
void main(){${pt?'vec2 z=gl_PointCoord-.5;if(dot(z,z)>.25)discard;':''}
 vec3 V=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 L=normalize(vec3(-.6,.78,.7)+(cameraPosition-vP)*.08),H=normalize(L+V);
 float h=dot(H,normalize(vT)),r=dot(H,normalize(vR)),f=smoothstep(.33,.36,vq)*smoothstep(1.,.97,vq);
 vec3 b=mix(vC,mix(vec3(.95,.70,.26),vC,.25),gild);
 vec3 sp=.55+.45*cos(6.283*(abs(r)*2.2+vq*.7+vec3(0.,.33,.67)));
 vec3 c=b*(amb+key*max(.1,dot(N,L)*.7+.3));c=mix(c,b*.45+vec3(.22),1.-smoothstep(.33,.35,vq));
 c=mix(c,c*.55+sp*b*.5+sp*.22,f*exp(-h*h*26.)*.8);c+=f*vec3(1.)*exp(-h*h*420.)*.34;
 c+=rimC*pow(1.-max(0.,dot(N,V)),3.)*.35+b*vG*.75+vG*.05;gl_FragColor=vec4(c*1.1/(1.+.2*c)*${pt?'1.':'.8'},1.);}`;
export function makeDiscs(u,colors,small){
  const each=small?2300:5200,P=[],N=[],J=[],p2=[],n2=[],j2=[],ix=[];
  for(let j=0;j<8;j++){
    for(let i=1;i<=each;i++){const a=(i*.7548776662%1+Math.random()*.02)*Math.PI*2;if(i%7===0){const y=(i*.569840291%1-.5)*TH*2;P.push(Math.cos(a),y,Math.sin(a));N.push(Math.cos(a),0,Math.sin(a))}
      else{let r=Math.sqrt(mix(IN*IN,1,i*.569840291%1));r=Math.min(1,Math.round(r*26)/26);const s=i%3?1:-1;P.push(r*Math.cos(a),s*TH,r*Math.sin(a));N.push(0,s,0)}J.push(j)}
    const S=64,add=(r,y,nx,ny,s)=>{const a=s/S*Math.PI*2;p2.push(r*Math.cos(a),y,r*Math.sin(a));n2.push(nx*Math.cos(a),ny,nx*Math.sin(a));j2.push(j)};
    for(const[r0,y0,r1,y1,nx,ny]of[[IN,TH,.99,TH,0,1],[IN,-TH,.99,-TH,0,-1],[.99,TH,.99,-TH,1,0],[IN,TH,IN,-TH,-1,0]]){const b=p2.length/3;for(let s=0;s<=S;s++){add(r0,y0*.94,nx,ny,s);add(r1,y1*.94,nx,ny,s)}for(let s=0;s<S;s++){const q=b+s*2;ix.push(q,q+1,q+2,q+1,q+3,q+2)}}}
  const at=(g,p,n,j)=>{g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('j',new T.Float32BufferAttribute(j,1));return g};
  const U={...u,D:{value:Array.from({length:8},()=>new T.Matrix4())},DC:{value:colors},DG:{value:Array(8).fill(0)},gild:{value:0}};u.D=U.D;u.DC=U.DC;
  const mg=at(new T.BufferGeometry(),p2,n2,j2);mg.setIndex(ix);
  const M=new T.Mesh(mg,new T.ShaderMaterial({vertexShader:vs(0),fragmentShader:fs(0),uniforms:U,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:4})),Q=new T.Points(at(new T.BufferGeometry(),P,N,J),new T.ShaderMaterial({vertexShader:vs(1),fragmentShader:fs(1),uniforms:U}));
  const G=new T.Group();G.add(M,Q);M.frustumCulled=Q.frustumCulled=false;
  const E=new T.Euler(0,0,0,'ZXY'),q=new T.Quaternion(),s=new T.Vector3(),v=new T.Vector3();
  // i=場面, m=次の場面への進み。いったんジャケットと同じ山に集まり、1枚ずつ飛び出す
  G.place=(seat,i,m,f,t,step,tap,still)=>{
    U.gild.value=(i===3?1-sm(.1,.4,m):0)+(i===2?sm(.6,.95,m):0);
    for(let j=0;j<8;j++){
      const A=seat[i](j,Math.min(f,.24),t,step),B=seat[i+1](j,Math.max(f-1,-.24),t,step),C=pile(j);
      const a=still?(m<.5?0:1):sm(.02+.026*j,.24+.026*j,m),b=still?a:sm(.55+.026*(7-j),.78+.026*(7-j),m),X=n=>mix(mix(n(A),n(C),a),n(B),b),arc=Math.sin(a*Math.PI)*(i?1:0)+Math.sin(b*Math.PI)*(i<4?1:0);
      // 山になっている間は、こするように行って戻る
      const sc=still?0:a*(1-b)*Math.sin(m*26+j*.35)*1.5*(j%2?-1:1),hop=tap>0?Math.sin(Math.PI*Math.min(1,Math.max(0,tap*2-j*.12)))*.16:0;
      v.set(X(o=>o.p[0]),X(o=>o.p[1])+hop+arc*.1,X(o=>o.p[2])+arc*.28);E.set(X(o=>o.e[0]),t*.35*(j%2?-1:1)+sc+j,X(o=>o.e[2]));q.setFromEuler(E);
      const r=still&&(i===0&&a===0||i===4&&a===1)?.001:X(o=>o.r);s.set(r,Math.max(r,.001),r);U.D.value[j].compose(v,q,s);U.DG.value[j]=X(o=>o.g)+hop*4;
    }};
  return G}
