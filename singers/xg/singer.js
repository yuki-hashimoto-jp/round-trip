// XGだけの部分: 色、場面の小物、動き。7人の姿は group.js
import {G1,G2,hex,tint,mix,clamp,sm,unit,N3,TAU} from '../parts.js';import {group} from './group.js';
const {sin,cos,abs,sqrt,floor,hypot,PI,atan2,max,min}=Math;
const mint=hex('#63c9a8'),white=hex('#eef4f6'),silver=hex('#c6ccd8');
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],clamp(k)));
// らせんの段は7色のくり返し。7人の数
const SEVEN=['#1583cf','#3fd0b4','#f2d23c','#f08a2c','#e0405a','#b46be0','#eef4f6'].map(hex);
/* 輪になった二重らせん。盤の輪をそのまま起こした形。p=[輪の角度, 中心からのずれ -1〜1, 太さ] */
const RUNG=70;
const strands=(u,v,R,i,[x,z])=>{const s=i%2?1:-1,p=N3([atan2(z,x),s,R()],[0,0,1]);p.col=tint(s>0?hex('#1a86d6'):hex('#56dcc0'),.75+.5*R());p.size=.8+.5*R();return p};
const rungs=(u,v,R,i)=>{const j=i%RUNG,p=N3([j/RUNG*TAU,(R()*2-1)*.94,R()*.5],[0,0,1]);p.col=tint(SEVEN[j%7],.8+.35*R());p.size=.75;return p};

const flat=(r,y,col,q=.5,c=[0,0])=>(u,v,R)=>{const a=u*TAU,d=r*v**q,p=N3([c[0]+cos(a)*d,y,c[1]+sin(a)*d],[0,1,0]);if(col)p.col=col(d/r,a,R);return p};
// 後ろの4人が立つ段
const step=(c0,c1)=>[[.9,(u,v,R)=>{const p=N3([(u*2-1)*1.05,.27,mix(-.40,.06,v)],[0,1,0]);p.col=tint(c0,.8+.3*R());return p},white,20,1.1],[.7,(u,v,R)=>{const p=N3([(u*2-1)*1.05,v*.27,.06],[0,0,1]);p.col=tint(c1,.55+.5*v+.2*R());return p},white,20,1.05]];

/* 2023: 培養皿。ガラスのふち、中でゆれる丸い粒。p=[球の上の点], sway=番号 */
const NB=22,blob=(u,v,R,i)=>{const j=i%NB,m=floor(i/NB)+1,z=1-2*((m*G2)%1),a=(m*G1)%1*TAU,q=sqrt(1-z*z),p=N3([cos(a)*q,sin(a)*q,z],[cos(a)*q,sin(a)*q,z]);p.sway=j/255;p.col=tint(j%5?hex('#4fc7a0'):hex('#c9fff0'),.8+.3*max(0,z));p.size=1.15;return p};
const glass=(u,v,R,i)=>{const a=u*TAU,k=i%5,b=v*TAU,r=[1.18,1.18,1.18,1.10,1.245][k],w=k<3?.035:.006,p=N3([cos(a)*(r+w*cos(b)),1.18+sin(a)*(r+w*cos(b)),-.62+w*sin(b)*1.6],[cos(a)*cos(b),sin(a)*cos(b),sin(b)]);p.col=tint(k<3?hex('#bfe9df'):white,.55+.6*abs(sin(a*2+.6)));p.size=.85;return p};
const snow=(u,v,R)=>{const p=N3([(R()*2-1)*2.3,R()*2.7,mix(-1.4,.9,R())],[0,0,1]);p.col=tint(white,.7+.4*R());p.size=.35+.5*R()*R();return p};
const drift=(u,v,R)=>{const a=u*TAU,d=1.55*sqrt(v),x=cos(a)*d,z=sin(a)*d,y=.018*sin(x*5+z*3)+.014*sin(z*9-x*4);const p=N3([x,y,z],unit([-.09*cos(x*5+z*3),1,-.08*cos(z*9-x*4)]));p.col=tint(to(hex('#eef4ff'),hex('#9fb9dc'),d/1.55),.75+.3*R());return p};

/* 2024: 大きな月と、足もとの火 */
const CR=[[-.34,.36,.20],[.30,.48,.13],[.46,-.10,.22],[-.10,-.06,.12],[-.55,-.22,.15],[.05,.72,.10],[-.16,.62,.07],[.62,.30,.08]];
const moon=(u,v,R)=>{const a=u*TAU,r=sqrt(v),x=cos(a)*r,y=sin(a)*r,z=sqrt(max(0,1-r*r));let k=.95-.25*r*r+.10*sin(x*6+sin(y*5)*2);for(const[cx,cy,cr]of CR){const d=hypot(x-cx,y-cy)/cr;if(d<1.15)k*=d<.85?.68+.08*(y-cy)/cr:1.18}
  const p=N3([x,y,z*.12],[x*.4,y*.4,1]);p.col=tint(to(hex('#ffe2b0'),hex('#ff8a4a'),r*r*.9),k*(.9+.2*R()));return p};
const fire=(u,v,R)=>{const a=u*TAU,f=R()<.75,r=f?1.02+.16*R():1.2*sqrt(R()),p=N3([cos(a)*r,sin(a)*r*.62,f?.25+.6*R():.06+.12*R()],[0,0,1]);p.col=white;p.size=.8+.8*R();return p};

/* 2026: 核。7つの玉と、そのまわりの軌道 */
const core=(u,v,R,i)=>{const j=i%7,m=floor(i/7)+1,z=1-2*((m*G2)%1),a=(m*G1)%1*TAU,q=sqrt(1-z*z),n=[cos(a)*q,sin(a)*q,z],p=N3(n,n);p.sway=j/255;p.col=tint(SEVEN[j],1);return p};
const orbit=(u,v,R,i)=>{const j=i%4,e=R()<.10,p=N3([e?-1-R():u*TAU,j,R()],[0,0,1]);p.col=e?white:tint([hex('#8f7bff'),hex('#c6ccd8'),hex('#ff7aa8'),hex('#63c9e8')][j],.8+.4*R());p.size=e?.8:.55;return p};
const stars=(u,v,R)=>{const a=R()*TAU,r=1.2+1.6*R(),p=N3([cos(a)*r,1.25+sin(a)*r*.9,-1.2-R()],[0,0,1]);p.col=tint(R()<.3?hex('#b9a8ff'):white,.5+.6*R());p.size=.3+.7*R()**3;return p};

export const singer={
  name:'XG',label:'#d9fff3',vinyl:'#56bd9c',words:[],
  glsl:`
vec2 ro(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(v.x*c-v.y*s,v.x*s+v.y*c);}
float hsh(float x){return fract(sin(x*78.233+1.7)*43758.5453);}
vec3 shine(vec3 p,vec3 n){vec3 q=(modelMatrix*vec4(p,1.)).xyz,V=normalize(cameraPosition-q),N=normalize(mat3(modelMatrix)*n);vec3 r=reflect(-V,N);
  float s=smoothstep(.72,.94,dot(r,normalize(vec3(-.5,.7,.6))))*1.2+smoothstep(.85,.97,dot(r,normalize(vec3(.7,-.1,.65))))*.6;float f=pow(1.-abs(dot(N,V)),2.);return vec3(.42+.75*f)+vec3(s);}
// 輪のらせん(盤と同じ傾き)
vec3 ringHelix(float th,float s,float w,vec3 r,float h){float a=th*9.+t*.7+h*5.,R0=.92+cos(a)*.135*s,y=sin(a)*.135*s;float g=th+t*.05+sa;vec3 o=vec3(cos(g)*R0,y,sin(g)*R0)+(r-.5)*.030*w;return (tilt*vec4(o,1.)).xyz;}
// まっすぐ立ったらせん。着替えのときに、全部の粒が通る。gap=ほどけ具合
vec3 tallHelix(float s,float side,float gap,vec3 r,out float a){a=s*11.5+t*1.1+m*9.;float R0=mix(.50,.62,sin(s*3.14159));vec3 o=vec3(cos(a)*side*R0,mix(-.15,2.55,s),sin(a)*side*R0);o.x+=sign(side)*gap*(.75+.35*sin(s*5.+m*6.));return o+(r-.5)*.035;}
vec3 seven(float j){j=mod(j,7.);return j<.5?vec3(.08,.51,.81):j<1.5?vec3(.25,.82,.71):j<2.5?vec3(.95,.82,.24):j<3.5?vec3(.94,.54,.17):j<4.5?vec3(.88,.25,.35):j<5.5?vec3(.71,.42,.88):vec3(.93,.96,.97);}
void act(inout vec3 p,inout vec3 n,inout vec3 c,float k,float h,vec3 r,float s,inout float em){
  float id=floor(s*255.+.5);
  if(is(k,41.)){float a=p.x*9.+t*.7+h*5.;vec3 q=ringHelix(p.x,p.y,p.z*1.3,r,h);c*=.72+.45*(.5+.5*sin(a)*p.y);p=q;em=1.;}
  else if(is(k,42.)){float R0=.07+.13*hsh(id+3.),f=t*(.10+.10*hsh(id+9.))+h*(1.+hsh(id))+id*2.399,g=.92*sqrt(hsh(id+20.));
    float wb=1.+.10*sin(p.x*3.+t*1.7+id)+.08*sin(p.y*4.-t*1.3+id*2.);vec3 b=vec3(cos(f)*g,1.18+sin(f)*g+.03*sin(t+id),-.66+.12*sin(f*2.+id));p=b+p*R0*wb;c*=shine(p,n);em=.85;}
  else if(is(k,43.)){p.y=mod(p.y-t*(.05+.07*r.x)-h*.5*(.5+r.y),2.7)-.05;p.x+=.06*sin(t*.6+r.z*30.);em=1.;}
  else if(is(k,44.)){p*=1.10;p+=vec3(0.,1.32+h*.22,-1.05);em=.95;}
  else if(is(k,45.)){float f=fract(r.x+t*(.45+.3*r.y)+h*1.5),w=p.z*(1.+abs(vel)*.8);vec2 o=p.xy;o*=1.-.14*f*f;o+=vec2(sin(t*3.+r.z*40.+f*5.),cos(t*2.6+r.y*40.+f*4.))*.035*f;p=vec3(o.x,f*w+.01,o.y);c=mix(mix(vec3(1.,.86,.45),vec3(1.,.42,.08),smoothstep(0.,.45,f)),vec3(.45,.04,.02),smoothstep(.45,1.,f));em=1.;if(r.z<f*f*.8)p.y-=60.;}
  else if(is(k,27.)){float sp=1.+h*1.1+.05*sin(t*1.6);vec3 d=id<.5?vec3(0.):normalize(vec3(cos(id*2.399),1.-2.*(id-.5)/6.,sin(id*2.399)));d.xz=ro(d.xz,t*.5+h*2.);d.xy=ro(d.xy,t*.3);vec3 q=vec3(0.,1.98,-.62)+d*.125*sp+p*.098;c*=.35+shine(q,n)*.75;p=q;em=.9;}
  else if(is(k,46.)){float j=p.y,el=p.x<-.5?1.:0.,sz=j<.5?.98:j<1.5?.92:j<2.5?1.12:.80;float a=el>.5?t*(.7+.15*j)*(mod(j,2.)<.5?1.:-1.)+j*2.+h*5.-(p.x<-1.?(-1.-p.x)*.5:0.)*(mod(j,2.)<.5?1.:-1.):p.x;
    vec3 o=vec3(cos(a)*sz,0.,sin(a)*sz*.42);if(el>.5)o+=(r-.5)*.05*(2.+p.x*.9);else o+=(r-.5)*.008;o.xy=ro(o.xy,j<.5?.50:j<1.5?-.50:j<2.5?.04:-.14);p=o*(1.+h*.12)+vec3(0.,1.98,-.62);em=1.;}
  else if(is(k,48.)){c*=.65+.45*sin(t*(1.+r.x*2.)+r.y*50.);em=1.;}
}
#define HELIX`,
  looks:[
  {props:()=>[...group('star',9.4),[2.1,strands,white,41],[1.3,rungs,white,41],[1.3,flat(1.35,.01,(r,a,R)=>tint(to(hex('#8fb8e8'),hex('#274a86'),r),(1.05-r)*(.5+.6*R()))),white,20,1.1],...step(hex('#5f8fd0'),hex('#2f5fa8'))]},
  {props:()=>[...group('dna',9.4),[1.9,blob,mint,42],[1.1,glass,white,20],[.5,snow,white,43],[1.5,drift,white,20,1.1],...step(hex('#eef4ff'),hex('#b7cbe8'))]},
  {props:()=>[...group('wolf',9.4),[3.0,moon,white,44,1.25],[1.1,fire,white,45],[1.1,flat(1.35,.01,(r,a,R)=>tint(to(hex('#8a3a1c'),hex('#2a0c0c'),r),(.5+.6*R()))),white,20,1.1],...step(hex('#6a2a1a'),hex('#4a1712'))]},
  {props:()=>[...group('core',9.4),[1.5,core,white,27,1.05],[1.0,orbit,white,46],[.35,stars,white,48],[1.3,flat(1.35,.01,(r,a,R)=>abs(r*6%1-.5)<.06?hex('#b7a8ff'):tint(to(hex('#4a4470'),hex('#15131f'),r),.6+.6*R())),white,20,1.1],...step(hex('#6a6488'),hex('#3a3654'))]}],
  // 盤と輪のらせんの置き方: [傾き, ひねり, 中心y, 中心z, 大きさ]
  plates:{medal:[PI/2-.02,0,1.22,-.66,1.24],arch:[PI/2-.5,0,1.5,-.62,1.1]},
  scenes:[
   {n:'Record',phone:1.42,c:'#2f8a70',cam:[[1,3.95,1.45,0]],key:1.05,amb:.24,sp:1.0,rim:'#d8fff2',fl:0},
   {n:'About',phone:1.6,c:'#2553a0',cam:[[1.10,4.7,1.25,.06],[1.10,5.1,1.2,.16]],amb:.36,sp:.35,rim:'#bfe0ff',fl:.3},
   {n:'2023',phone:1.6,c:'#2c7f70',cam:[[1.08,4.7,1.25,0],[1.08,5.1,1.15,-.14]],key:1.0,amb:.40,sp:.25,rim:'#dffcff',fl:.3},
   {n:'2024',phone:1.6,c:'#8a2412',cam:[[1.10,4.7,1.1,0],[1.12,5.1,.95,.14]],key:1.05,amb:.32,sp:.35,rim:'#ffb070',fl:.3},
   {n:'2026',phone:1.6,c:'#43308a',cam:[[1.16,4.8,1.2,0],[1.18,5.2,1.1,-.14]],key:1.0,amb:.38,sp:.6,rim:'#d9ccff',fl:.3},
   {n:'Record',phone:1.42,c:'#2f8a70',cam:[[1,3.95,1.45,0]],key:1.05,amb:.24,sp:1.0,rim:'#d8fff2',fl:0}],
};
