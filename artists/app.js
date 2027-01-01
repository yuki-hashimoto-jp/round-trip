import * as T from '../three.module.min.js';
const $=i=>document.getElementById(i),P=window.PEOPLE,N=P.length,mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mod=(a,n)=>((a%n)+n)%n;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,SITE='https://yuki-hashimoto-jp.github.io/round-trip/#';
const M=N+1; // 0=全員、1から人数分=前に出ている人
/* ---------- 並び。前の列から。奥ほど高い段。前の列のすき間に、後ろの列の人が立つ ---------- */
const ROWS={d:[['zartmann','tinashe','sophie','addison-rae','lorde','charli-xcx','jennie','beyonce','madonna','ski-aggu'],['joost','dominic-fike','ikkimel','2th','rosalia','sza','hozier','pedro-sampaio','noah-kahan','mr-polska'],['twenty-one-pilots','xg','the-oh-hellos','earth-wind-and-fire']],
 m:[['tinashe','addison-rae','lorde','charli-xcx','jennie'],['sophie','earth-wind-and-fire','madonna'],['zartmann','xg','beyonce'],['2th','the-oh-hellos','rosalia','pedro-sampaio'],['ski-aggu','dominic-fike','hozier','mr-polska','noah-kahan'],['twenty-one-pilots','ikkimel','sza','joost']]};
const R0=9,DEEP=.95;let W=1,H=1,narrow=false,spots=[],box={},RISE=1,ORDER=[];
/* 名前の見せ方。0=頭の上 / 1=引いた写真では説明文、前に出ると舞台の大きな文字 */
let nm=1,turn=-1,LINE=[];
let view='home',s=0,want=0,hover=-1,shown=-2,zoom=0,ready=false;
function seats(){const rows=ROWS[narrow?'m':'d'].map(r=>r.map(k=>P.findIndex(p=>p.s===k)));RISE=narrow?.98:1.02;const wd=i=>Math.max(.66,P[i].w*.94),wide=narrow?4.6:9.6;
 rows.forEach((r,j)=>{const sum=r.reduce((a,i)=>a+wd(i),0),even=!narrow&&j<2,gap=(Math.min(wide,sum+r.length*.55)-sum)/(r.length-1);let x=-(sum+gap*(r.length-1))/2;
  r.forEach((i,k)=>{const c=even?(k-(r.length-1)/2)*.99+(j?.25:-.25):x+wd(i)/2,q=R0-.5-j*DEEP;x+=wd(i)+gap;spots[i]={x:c,y:j*RISE,z:Math.sqrt(q*q-c*c)-R0,ry:clamp(-c*.075+Math.sin(i*2.4)*.13,-.36,.36)*(P[i].w>1.9?.3:1),j}})});
 LINE=rows;ORDER=rows.flatMap((r,j)=>j%2?[...r].reverse():r);box={w:wide+(narrow?.12:.5),h:Math.max(...spots.map((q,i)=>q.y+P[i].h))+.2,n:rows.length}}
const sel=()=>hover>=0?hover:turn;
const who=()=>{const k=mod(Math.round(want),M);return k?ORDER[k-1]:-1};

/* ---------- 描く ---------- */
const R=new T.WebGLRenderer({canvas:$('gl'),alpha:true,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60),U={t:{value:0},px:{value:1},wind:{value:0}};
/* 立体の面。光は3つ(左上の主光、右奥の青い縁、左奥の暖かい縁)と空の明るさ。影は、動かない集合写真用と、前に出た人用の2枚に分ける。
   前へ出る間だけ、粒1つずつが c=0(段の上)から c=1(前の舞台)へ流れる。面は c<=0 か c>=1 の所だけを描くので、粒と面が入れ替わって見える */
const GR={value:+(window.GR??1)};const LDIR=new T.Vector3(-6,9,9).normalize(),PH=matchMedia('(pointer:coarse)').matches;
const pose=`uniform float tall,tw,hip,t,seed,f,side;uniform mat4 mB;
vec3 rest(vec3 p){p.x+=hip*sin(clamp(p.y/tall,0.,1.)*3.1416);float a=tw*smoothstep(.42,.9,p.y/tall),c=cos(a),s=sin(a);p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);return p;}
vec3 turn(vec3 n,float y){float a=tw*smoothstep(.42,.9,y/tall),c=cos(a),s=sin(a);n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);return n;}
vec3 breath(vec3 p,vec3 n){float y=p.y-1.27;return n*(sin(t*1.35+seed)*.5+.5)*.003*exp(-y*y*60.)+vec3(sin(t*.55+seed)*.006,0.,sin(t*.43+seed)*.004)*p.y*p.y*.5;}
float flow(float y,float r){return clamp(f*1.75-r*.4-(1.-clamp(y*.5,0.,1.))*.35,0.,1.);}`;
const light=`float SP=1.;uniform float gr;uniform highp sampler2DShadow sh;uniform mat4 mL;uniform float b,px1,rad;uniform vec3 ld;
float shade(vec3 w,vec3 n){vec4 q=mL*vec4(w+n*.012,1.);vec3 u=q.xyz*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return 1.;u.z-=.0006;float s=0.,a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;for(int i=0;i<TAPS;i++){float k=sqrt((float(i)+.5)/float(TAPS))*rad,h=float(i)*2.39996+a;s+=texture(sh,vec3(u.xy+vec2(cos(h),sin(h))*k,u.z));}return s/float(TAPS);}
float gg(vec3 N,vec3 V,vec3 L,float a){vec3 h=normalize(L+V);float n=max(dot(N,h),0.),l=max(dot(N,L),0.),v=max(dot(N,V),1e-3),d=n*n*(a*a-1.)+1.,D=a*a/(3.1416*d*d);return D*.5/(l*sqrt(v*v*(1.-a*a)+a*a)+v*sqrt(l*l*(1.-a*a)+a*a)+1e-4)*(.04+.96*pow(1.-max(dot(h,V),0.),5.))*l;}
vec3 lit(vec3 C,vec3 N,vec3 V,float s,float a){vec3 r1=vec3(.6051,.5186,-.6051),r2=vec3(-.7428,.3714,-.5571),k=vec3(1.,.877,.752)*3.1*s,m=vec3(.397,.552,1.)*2.2,o=vec3(1.,.645,.392)*.9;
 vec3 e=mix(vec3(.023,.018,.014),vec3(.624,.723,1.),N.y*.5+.5)*2.3;
 vec3 c=C*.3183*(k*max(dot(N,ld),0.)+m*max(dot(N,r1),0.)+o*max(dot(N,r2),0.)+e)+SP*(k*gg(N,V,ld,a)+m*gg(N,V,r1,a)+o*gg(N,V,r2,a));return c;}
vec3 film(vec3 c){c*=1.3/.6;c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;c=clamp(c,0.,1.);return mix(c*12.92,pow(c,vec3(.41666))*1.055-.055,step(.0031308,c));}
vec3 dim(vec3 c){return mix(vec3(.05,.05,.057),c,b);}`;
const hash='float h1(float x){return fract(sin(x*12.9898+seed)*43758.5453);}float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}';
const cut='float c=flow(vR.y,h3(floor(vR*120.)+100.));if(side<.5?c>0.:c<1.)discard;';
const vsM=pose+`attribute vec3 nor;attribute vec4 col;varying vec3 vC,vN,vP,vR,vS;varying float vH;
void main(){vec3 q=rest(position),n=turn(nor,position.y);mat4 M=side<.5?modelMatrix:mB;vR=position;vN=mat3(M)*n;vS=(M*vec4(q,1.)).xyz;vec4 w=M*vec4(q+breath(position,n),1.);vP=w.xyz;vC=pow(col.rgb,vec3(2.2));vH=col.a;gl_Position=projectionMatrix*viewMatrix*w;}`;
const fsM=pose+hash+light+`varying vec3 vC,vN,vP,vR,vS;varying float vH;uniform mat4 modelMatrix;
uniform float px;
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec4 bead(vec3 p,float s,out float id){vec3 q=p/s,b=floor(q-.5),m=vec3(0.);float d=9.;id=0.;for(int i=0;i<8;i++){vec3 g=b+vec3(i&1,(i>>1)&1,i>>2),h=h33(g+50.),v=q-(g+.5+(h-.5)*.7);float e=dot(v,v);if(e<d){d=e;m=v;id=h.x;}}return vec4(m,sqrt(d));}
void beads(inout vec3 C,inout vec3 N,vec3 V,mat3 M,float hair){float pw=length(cameraPosition-vP)/px,l=log2(max(pw*2.5,.0052)/.0052),f=floor(l),k=smoothstep(.3,.7,l-f),i0,i1;
 vec4 a=vec4(0.),b=vec4(0.);i0=i1=0.;if(k<1.)a=bead(vR,.0052*exp2(f),i0);if(k>0.)b=bead(vR,.0052*exp2(f+1.),i1);vec3 v=mix(a.xyz,b.xyz,k);float d=mix(a.w,b.w,k),id=mix(i0,i1,k),A=gr>1.5?.95:.42;A*=1.-.35*hair;
 vec3 t=M*v;t-=N*dot(t,N);N=normalize(N+t*A*.95);C*=1.+A*(.62*(id-.5)-.55*smoothstep(.42,.8,d)+.1);C+=A*.012*step(.93,id);SP=gr>1.5?.22:.38;
 if(gr>1.5){float e=dot(normalize(vN),V);if(hair<.5&&e<.2&&fract(id*7.3)>smoothstep(-.05,.2,e)+.5)discard;}}
void main(){${cut}vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<-.05&&!gl_FrontFacing)N=-N;vec3 C=vC,N0=N;if(gr>.5)beads(C,N,V,side<.5?mat3(modelMatrix):mat3(mB),vH);float sd=dot(N,ld)>0.?shade(vS,N0):1.;gl_FragColor=vec4(dim(film(lit(C,N,V,sd,mix(.34,.26,vH)))),1.);}`;
const vsD=pose+`uniform mat4 mL;varying vec3 vR;void main(){vR=position;gl_Position=mL*(side<.5?modelMatrix:mB)*vec4(rest(position),1.);}`,fsD=pose+hash+`varying vec3 vR;void main(){${cut}gl_FragColor=vec4(1.);}`;
/* 流れている途中の粒 */
const vsP=pose+hash+`uniform float px,wind;attribute vec3 nor;attribute vec4 col;varying vec3 vC,vN,vP;
void main(){float id=float(gl_VertexID),r1=h1(id),r2=h1(id+.37),r3=h1(id+.71),a=r2*6.2832,c=flow(position.y,r1);if(c<=0.||c>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 c=c*c*(3.-2.*c);float v=sin(c*3.1416);vec3 n=turn(nor,position.y),p=rest(position)+breath(position,n);vec3 A=(modelMatrix*vec4(p,1.)).xyz,B=(mB*vec4(p,1.)).xyz,w=mix(A,B,c);
 w.y+=v*(.35+.5*r2);w+=vec3(cos(a+c*5.),sin(a*2.+c*4.)*.6,sin(a+c*5.))*v*(.08+.42*r3*r3);w.x-=wind*r1*r1*r1*r1*c*.9;
 vP=w;vN=normalize(mix(mat3(modelMatrix)*n,mat3(mB)*n,c)+vec3(0.,0.,1e-4));vC=pow(col.rgb,vec3(2.2));vec4 z=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*z;gl_PointSize=max(1.,px*.0125*(.8+.4*r3)*(1.-.35*v)/-z.z);}`;
const fsP=light+`varying vec3 vC,vN,vP;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vP);if(dot(N,V)<0.)N=-N;if(gr>.5)SP=.38;gl_FragColor=vec4(dim(film(lit(vC,N,V,.85,.34))),1.);}`;
/* 段と舞台。レコードの溝を、面の向きのごく細かい波として入れる */
const vsF=`varying vec3 vP,vN;varying float vY;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normal;vY=position.y;gl_Position=projectionMatrix*viewMatrix*w;}`;
const fsF=light+`uniform float o,cz,R1,low;varying vec3 vP,vN;varying float vY;
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);vec2 d=vP.xz-vec2(0.,cz);float r=length(d),k=r/.03,a=1.-smoothstep(.25,.7,fwidth(k)),top=step(.5,N.y);float s=shade(vP,N);
 N=normalize(N+vec3(d.x/r,0.,d.y/r)*sin(k*6.2832)*.16*a*top);vec3 c=lit(vec3(.0086,.0086,.0116),N,V,s,.3);if(gr>.5&&top>.5){float R=floor(r/.022),th=atan(d.x,d.y)*R*.022/.012+R*7.3;vec2 q=vec2(fract(r/.022)-.5,fract(th)-.5);float h=fract(sin(floor(th)*12.9+R*78.2)*43758.5),w2=fwidth(r/.022);c+=vec3(.2,.215,.25)*(gr>1.5?.5:.3)*step(gr>1.5?.72:.84,h)*(1.-smoothstep(.2,.2+w2*1.2+.1,length(q*vec2(1.,.5))))*(.35+.65*s);}
 float e=top>.5?R1-r:.6-vY,w=max(fwidth(e),.004);c=mix(c,vec3(.34,.335,.32),(1.-smoothstep(.004,.004+w,e))*.75*min(1.,.008/w+.25));gl_FragColor=vec4(film(c),o*mix(1.,smoothstep(-.35,.45,vY),low*(1.-top)));}`;
/* 影の絵。色は使わないので、置き場所は一番小さい形(RedFormat)にする。S[0]=集合写真(変わったときだけ描き直す) S[1]=前の人(毎回) */
const shadow=n=>{const d=new T.DepthTexture(n,n,T.UnsignedIntType);d.compareFunction=T.LessEqualCompare;d.minFilter=d.magFilter=T.LinearFilter;return{rt:new T.WebGLRenderTarget(n,n,{depthTexture:d,format:T.RedFormat}),sc:new T.Scene(),n,dirty:true,u:{sh:{value:d},mL:{value:new T.Matrix4()},rad:{value:0}}}};
const S=[shadow(PH?2048:4096),shadow(PH?1024:2048)],LU={ld:{value:LDIR},gr:GR},TAPS=PH?6:10;
const lcam=new T.OrthographicCamera(-1,1,1,-1,.1,40);
function aim(s,x0,x1,y0,y1,z0,z1){const c=new T.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);lcam.position.copy(c).addScaledVector(LDIR,20);lcam.lookAt(c);lcam.updateMatrixWorld();let m=0;for(const x of[x0,x1])for(const y of[y0,y1])for(const z of[z0,z1]){const v=new T.Vector3(x,y,z).applyMatrix4(lcam.matrixWorldInverse);m=Math.max(m,Math.abs(v.x),Math.abs(v.y))}lcam.left=lcam.bottom=-m;lcam.right=lcam.top=m;lcam.near=12;lcam.far=28;lcam.updateProjectionMatrix();s.u.mL.value.multiplyMatrices(lcam.projectionMatrix,lcam.matrixWorldInverse);s.u.rad.value=.009/m/2;s.dirty=true}
const cast=s=>{R.setRenderTarget(s.rt);R.render(s.sc,lcam);R.setRenderTarget(null);s.dirty=false;s.ok=1};
/* 動きが重い端末では、画面の細かさを少し下げる */
let slow=0,fine=1;const dpr=()=>Math.min(devicePixelRatio||1,narrow?2:1.75)*fine;
const pace=dt=>{if(still||!ready)return;slow=mix(slow,dt,.04);if(slow>.03&&fine>.65){fine=Math.max(.65,fine-.17);slow=.016;R.setPixelRatio(dpr())}};
/* ファイルを開く。差分で詰めてあるので、足し戻す */
async function read(k){const r=await fetch(`f/${k}.bin`),B=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),h=new DataView(B),n=h.getUint32(0,true),m=h.getUint32(4,true),q=[8,12,16,20].map(i=>h.getFloat32(i,true)),b=new Uint8Array(B);let o=24;
 const P=new Float32Array(n*3),N=new Int8Array(n*4),C=new Uint8Array(n*4),I=new Uint32Array(m);
 for(let j=0;j<3;j++){let p=0;for(let i=0;i<n;i++){p=(p+(b[o+i]|b[o+n+i]<<8))&65535;P[i*3+j]=q[j]+p/65535*q[3]}o+=n*2}
 for(let j=0;j<3;j++){let p=0;for(let i=0;i<n;i++){p=(p+b[o+i])&255;N[i*4+j]=p}o+=n}for(let j=0;j<4;j++){let p=0;for(let i=0;i<n;i++){p=(p+b[o+i])&255;C[i*4+j]=j===3?p*255:p}o+=n}
 let p=0;for(let i=0;i<m;i++){const z=b[o+i]|b[o+m+i]<<8|b[o+m*2+i]<<16|b[o+m*3+i]<<24;p+=(z>>>1)^-(z&1);I[i]=p}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('nor',new T.BufferAttribute(N,4,true));g.setAttribute('col',new T.BufferAttribute(C,4,true));g.setIndex(new T.BufferAttribute(I,1));return g}
/* 面の上に粒をまく。前に出る人の分だけ、その時に作る */
function sow(g,n){const P=g.attributes.position.array,N=g.attributes.nor.array,C=g.attributes.col.array,I=g.index.array,m=I.length/3,A=new Float32Array(m);let s=0;for(let i=0;i<m;i++){const a=I[i*3]*3,b=I[i*3+1]*3,c=I[i*3+2]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2];A[i]=s+=Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)}
 const p=new Float32Array(n*3),q=new Int8Array(n*4),c=new Uint8Array(n*4);for(let k=0,i=0;k<n;k++){const e=(k+Math.random())/n*s;while(i<m-1&&A[i]<e)i++;let u=Math.random(),v=Math.random();if(u+v>1){u=1-u;v=1-v}const w=1-u-v,a=I[i*3],b=I[i*3+1],d=I[i*3+2];for(let j=0;j<3;j++){p[k*3+j]=P[a*3+j]*w+P[b*3+j]*u+P[d*3+j]*v;q[k*4+j]=N[a*4+j]*w+N[b*4+j]*u+N[d*4+j]*v;c[k*4+j]=C[a*4+j]*w+C[b*4+j]*u+C[d*4+j]*v}}
 // 番号の順が体の順にならないよう混ぜなくてよい: 乱数は番号から作っている
 const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(p,3));G.setAttribute('nor',new T.BufferAttribute(q,4,true));G.setAttribute('col',new T.BufferAttribute(c,4,true));return G}
const F=P.map((p,i)=>({p,g:0,b:0,f:0,o:null,at:0,i}));
/* 段と、前の舞台(1人が立つ小さな盤) */
const FZ=2.5,floor=(g,s,cz,r)=>{const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vsF,fragmentShader:fsF,defines:{TAPS},transparent:true,uniforms:{...LU,...S[s].u,b:{value:1},o:{value:0},cz:{value:cz},R1:{value:r},low:{value:0}}}));m.frustumCulled=false;return m};
const steps=[];for(let j=0;j<7;j++){const r=R0-j*DEEP,m=floor(new T.CylinderGeometry(r,r,1.2,240,1,false,-.6,1.2),0,-R0,r);if(!j)m.material.uniforms.low.value=1;m.position.z=-R0;m.renderOrder=-9;steps.push(m);sc.add(m)}
const stage=floor(new T.CylinderGeometry(1.5,1.5,1.2,120),1,FZ,1.5);stage.position.set(0,-.602,FZ);stage.renderOrder=-8;sc.add(stage);
const air=new T.Points((()=>{const n=900,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*11;a[i*3+1]=Math.random()*5.2;a[i*3+2]=-3.5+Math.random()*7}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));return g})(),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U},vertexShader:'uniform float t,px;varying float a;void main(){float i=float(gl_VertexID);vec3 p=position+vec3(sin(t*.11+i),sin(t*.09+i*1.7),cos(t*.1+i))*.12;vec4 z=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*z;gl_PointSize=clamp(px*.007/-z.z,1.2,5.);a=.25+.6*fract(i*.618);}',fragmentShader:'varying float a;void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;gl_FragColor=vec4(.93,.88,.78,a*.55);}'}));air.visible=GR.value>0;air.geometry.setDrawRange(0,GR.value>1?900:420);air.frustumCulled=false;sc.add(air);
const fade=(m,o)=>{m.visible=o>.01;m.material.uniforms.o.value=o};

let started=false,now=0;
/* 始まり。全員が薄く見えている所から、左から右へごくわずかな差で光がのり、スーッと出てくる */
let from=0,go=false;const START=2.2,ease=x=>x*x*(3-2*x),begin=f=>{f.at=now+.05+(spots[f.i].x/box.w+.5)*.45};
async function load(){if(started)return;started=true;const L=[...F].sort((a,b)=>spots[b.i].j-spots[a.i].j||spots[a.i].x-spots[b.i].x);let q=0;
 const one=async()=>{while(q<N){const f=L[q++],g=await read(f.p.s);f.u={...U,...LU,b:{value:0},f:{value:0},mB:{value:new T.Matrix4()},seed:{value:f.i*1.7},tall:{value:f.p.h},tw:{value:0},hip:{value:f.p.w>1.9||f.p.s==='lorde'?0:(f.i%2?1:-1)*(.03+.012*(f.i%3))}};
  const mesh=(v,fr,s,u,to)=>{const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:v,fragmentShader:fr,side:T.DoubleSide,defines:{TAPS},uniforms:{...f.u,...S[s].u,side:{value:s}}}));m.frustumCulled=false;to.add(m);return m};
  f.m=[0,1].map(s=>mesh(vsM,fsM,s,0,sc));f.d=[0,1].map(s=>mesh(vsD,fsD,s,0,S[s].sc));f.o=f.m[0];f.all=[...f.m,...f.d];loose(f);S[0].dirty=true;if(go)begin(f)}};
 await Promise.all([one(),one(),one(),one()]);refine()}
/* 全員がそろってから、細かい面に1人ずつ入れ替える。前に出ている人を先に。スマホでは前に出た人だけ */
let busy=false;async function refine(){if(busy||F.some(f=>!f.o))return;const i=who(),f=i>=0&&!F[i].fine?F[i]:PH?null:F.find(f=>!f.fine);if(!f)return;busy=true;f.fine=true;try{const g=await read(f.p.s+'-2'),o=f.o.geometry;for(const m of f.all)m.geometry=g;o.dispose();S[0].dirty=true}catch{f.fine=false}busy=false;if(f.fine)setTimeout(refine,60)}
const vsL=pose+hash+`uniform float px,g;attribute vec3 nor;attribute vec4 col;varying vec3 vC,vN,vP;void main(){float id=float(gl_VertexID),r1=h1(id),r2=h1(id+.37),r3=h1(id+.71);vec3 n=turn(nor,position.y),q=rest(position)+n*(.004+.09*r1*r1*r1)+vec3(r2-.5,.6*r3,r3-.5)*.07*r1*r1+vec3(sin(t*.5+r2*20.),sin(t*.37+r3*20.),0.)*.008;mat4 M=side<.5?modelMatrix:mB;vec4 w=M*vec4(q,1.);vP=w.xyz;vN=mat3(M)*n;vC=pow(col.rgb,vec3(2.2))*1.5;vec4 z=viewMatrix*w;gl_Position=projectionMatrix*z;gl_PointSize=max(1.3,px*.0075*(.6+.8*r3)/-z.z);if(side<.5?f>0.:f<1.)gl_Position=vec4(2.,2.,2.,1.);}`;
const loose=f=>{if(GR.value<2||f.ls)return;const g=sow(f.o.geometry,1500);f.ls=[0,1].map(k=>{const m=new T.Points(g,new T.ShaderMaterial({vertexShader:vsL,fragmentShader:fsP,defines:{TAPS:1},uniforms:{...f.u,...S[0].u,side:{value:k}}}));m.frustumCulled=false;sc.add(m);return m})};
const grain=f=>{if(f.g3)return;f.g3=new T.Points(sow(f.o.geometry,PH?26000:46000),new T.ShaderMaterial({vertexShader:vsP,fragmentShader:fsP,defines:{TAPS:1},uniforms:{...f.u,...S[0].u,side:{value:0}}}));f.g3.frustumCulled=false;sc.add(f.g3)};
/* ばらばらに出ないよう、全員の用意を待つ。1.6秒たったら、そろった人から始める */
const release=()=>{if(go||!F.some(f=>f.o)||(now-from<1.6&&F.some(f=>!f.o)))return;go=true;from=now;F.forEach(f=>f.o&&begin(f));$('wait').hidden=true};

/* ---------- カメラ。引いた集合写真と、1人が前に出た所の2つの間を動く ---------- */
const C={};
function camGoal(){const tn=Math.tan(cam.fov*Math.PI/360),a=W/H,i=who(),far=(h,w,u)=>Math.max(h/2/tn/u,w/2/tn/a),top=narrow?84:78,b0=narrow?(nm===1?258:212):204,up=nm?(narrow?.62:.95):0,b1=narrow?232:168;
 const wide={y:box.h*.5+.9,l:box.h*.5+.02,z:far(box.h,box.w,(H-top-b0)/H)-.6,sh:(b0-top)/2};if(i<0)return wide;
 const p=P[i];return{y:1.5,l:Math.max(1,p.h/2+.02)+up*.3,z:FZ+far(p.h+.25+up*.7,Math.max(p.w+.35,1.5),(H-70-b1)/H),sh:(b1-70)/2}}
let last=0,raf=0,shot=0,wind=0;
function size(){const b=$('site').getBoundingClientRect();W=b.width;H=b.height;narrow=W<760;R.setPixelRatio(dpr());R.setSize(W,H,false);cam.aspect=W/H;const i=who();seats();if(i>=0)s=want=ORDER.indexOf(i)+1;Object.assign(C,camGoal());steps.forEach((g,j)=>{g.position.y=j*RISE-.612;fade(g,j<box.n?1:0)});const X=Math.max(...spots.map((q,i)=>Math.abs(q.x)+P[i].w/2));aim(S[0],-X,X,0,box.h,Math.min(...spots.map(q=>q.z))-.4,0);aim(S[1],-1.2,1.2,0,2.7,FZ-.8,FZ+.8);show()}
const gap=k=>Math.abs(mod(s-k+M/2,M)-M/2),mt=new T.Matrix4(),v3=new T.Vector3();
function frame(t){raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;now+=dt;if(view!=='list')return;release();const E=r=>still?1:1-Math.exp(-dt*r),s0=s;
 s+=(want-s)*E(8);if(Math.abs(want-s)<1e-4)s=want;if(want===s&&base===null&&(s<0||s>=M))s=want=mod(s,M);wind+=(clamp((s-s0)/dt*.5,-1.6,1.6)*(still?0:1)-wind)*E(5);
 const G=camGoal();for(const k in G)C[k]=mix(C[k],G[k],E(3.4));zoom=mix(zoom,clamp(gap(0)*1.6),E(5));
 const sw=still?0:Math.sin(now*.22)*.035;const near=still?1:!go?0:1-Math.pow(1-clamp((now-from)/3),3),CZ=C.z*(1.045-.045*near),lift=still?1:go?ease(clamp((now-from)/1.8)):0;steps.forEach((g,j)=>{fade(g,j<box.n?lift*(1-.35*zoom):0)});cam.position.set(Math.sin(sw)*CZ,C.y,Math.cos(sw)*CZ);cam.lookAt(0,C.l,0);cam.setViewOffset(W,H,0,C.sh,W,H);cam.updateProjectionMatrix();
 U.t.value=still?0:now;U.wind.value=wind;U.px.value=H*R.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360));fade(stage,zoom);
 for(const f of F){if(!f.o)continue;const p=spots[f.i],d=gap(ORDER.indexOf(f.i)+1),goal=clamp((.66-d)/.5);
  f.f=still?goal:f.f+clamp(goal-f.f,-dt*1.05,dt*1.05);f.g=!go?0:still?1:clamp((now-f.at)/START);
  const q=sel(),lit=zoom>.5?(hover===f.i?1:.2):q===f.i?1.12:q>=0?(hover>=0?.42:.6):.96;f.l=mix(f.l||0,Math.max(lit,f.f),E(9));f.b=f.l*ease(f.g);const mv=f.f>0&&f.f<1;if(mv)grain(f);if(f.g3)f.g3.visible=mv;if(f.was!==f.f){if(f.was===undefined||f.f===0||f.f===1)S[0].dirty=true;f.was=f.f}
  f.m[0].visible=go&&f.f<1;f.m[1].visible=f.f>0;f.d[0].visible=f.f<1;f.d[1].visible=f.f>0;for(const o of[...f.all,f.g3,...(f.ls||[])])if(o){o.position.set(p.x,p.y,p.z);o.rotation.y=p.ry}
  f.u.mB.value.makeRotationY(p.ry+(still?0:Math.sin(now*.5)*.16));f.u.mB.value.setPosition(0,0,FZ);f.u.tw.value=-p.ry*.85;f.u.f.value=f.f;f.u.b.value=f.b}
 if(!ready&&go&&F.every(f=>f.g>.55)){ready=true;shot=now}
 tour(dt);pace(dt);if(S[0].dirty&&(go||!S[0].ok))cast(S[0]);if(S[1].dirty||F.some(f=>f.f>0))cast(S[1]);R.render(sc,cam);tags();wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
/* 頭の上の名前。撮り終わったら左から順に出る */
const tg=P.map(p=>{const e=document.createElement('span');e.textContent=p.a;$('tags').append(e);return e});
function tags(){P.forEach((p,i)=>{const e=tg[i],q=spots[i],on=nm===0&&ready&&zoom<.35&&now-shot>.25+(q.x/box.w+.5)*.6;e.classList.toggle('in',on);e.classList.toggle('lo',hover>=0&&hover!==i);if(!on&&!e.x)return;e.x=1;v3.set(q.x,q.y+(p.top||p.h)+.05,q.z).project(cam);const w=e.w||(e.w=e.offsetWidth),X=clamp((v3.x+1)/2*W-w/2,6,W-w-6);e.style.transform=`translate(${X}px,${(1-v3.y)/2*H-18}px)`})}

/* 写真の説明文。雑誌の集合写真のように、列ごとに左から。人と名前のどちらに触れても、もう一方が光る */
const ln=$('lines'),LB={d:['Front','Middle','Back'],m:['1','2','3','4','5','6']};let nb=[];
function lines(){const L=LB[narrow?'m':'d'];nb=[];ln.replaceChildren(...LINE.map((r,j)=>{const p=document.createElement('p'),l=document.createElement('i');l.textContent=L[j];p.append(l);r.forEach((i,k)=>{const b=document.createElement('button');b.type='button';b.textContent=P[i].a;b.onclick=()=>pick(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')hover=i};b.onpointerleave=()=>{hover=-1};b.onfocus=()=>{if(b.matches(':focus-visible'))hover=i};b.onblur=()=>{hover=-1};nb[i]=b;p.append(b)});return p}).reverse())}
/* 舞台の奥の大きな文字 */
const scr=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));scr.visible=false;scr.renderOrder=5;sc.add(scr);const words={};let word=-2,so=0;
const paint=i=>words[i]||(words[i]=(()=>{const c=document.createElement('canvas'),x=c.getContext('2d'),f='900 200px "Zen Kaku Gothic New",sans-serif';x.font=f;c.width=Math.ceil(x.measureText(P[i].a).width)+20;c.height=250;x.font=f;x.fillStyle='#f2f1ed';x.textBaseline='middle';x.fillText(P[i].a,10,130);const t=new T.CanvasTexture(c);t.anisotropy=8;return{t,a:c.width/c.height}})());
/* 始まりに1回だけ、名前を呼ぶように光が1人ずつ渡り、説明文の名前が順に出る */
function tour(dt){const i0=who(),all=i0<0&&zoom<.4;if(!ready||still||!all||nm===0)turn=-1;else{const k=Math.floor((now-shot-.2)/.085);turn=k>=0&&k<N?LINE.flat()[k]:-1}
 ln.classList.toggle('on',nm===1&&all&&ready);if(nm===1){const seq=LINE.flat(),k=still?N:(now-shot-.2)/.085,h=hover;seq.forEach((i,j)=>{const b=nb[i];if(b){b.classList.toggle('in',ready&&j<=k);b.classList.toggle('hi',h===i);b.classList.toggle('lo',h>=0&&h!==i)}})}
 const show=nm&&i0>=0?i0:-1;if(show!==word&&so<.03){word=show;if(show>=0){const w=paint(show),p=P[show];scr.material.map=w.t;scr.material.needsUpdate=true;const z=FZ-.9,vis=2*Math.tan(cam.fov*Math.PI/360)*(camGoal().z-z)*W/H,h=Math.min(narrow?.62:.95,vis*.88/w.a);scr.scale.set(h*w.a,h,1);scr.position.set(0,(p.top||p.h)+(narrow?.28:.24),z)}}
 so=clamp(so+(show===word&&word>=0?1:-1)*dt*(show===word?2.2:5));scr.visible=so>0;scr.material.opacity=so*.94}
$('site').dataset.nm=nm;

/* ---------- 選ぶ ---------- */
const hit=(x,y)=>{const i0=who(),K=H/(2*Math.tan(cam.fov*Math.PI/360));let best=-1,bz=1e9;for(const f of F){if(!f.o||f.g<.6)continue;const p=spots[f.i],front=f.i===i0&&f.f>.5;v3.set(front?0:p.x,(front?0:p.y)+f.p.h/2,front?FZ:p.z);const z=v3.distanceTo(cam.position);v3.project(cam);const X=(v3.x+1)/2*W,Y=(1-v3.y)/2*H;if(Math.abs(x-X)<Math.max(22,f.p.w*K/z*.45)&&Math.abs(y-Y)<f.p.h*K/z*.52&&z<bz){bz=z;best=f.i}}return best};
function show(){const i=who();if(i===shown)return;shown=i;if(started)refine();const p=P[i],all=i<0;$('ct').textContent=all?'Artists':p.a;$('ct').style.fontSize=!all&&p.a.length>14?'clamp(26px,4vw,52px)':'';$('cm').textContent=all?`${N} artists · ${new Set(P.map(p=>p.co)).size} countries`:`${p.co} · ${p.t.join(', ')}`;
 $('go').hidden=$('all').hidden=all;$('site').classList.toggle('one',!all);$('hint').hidden=!all;$('names').classList.toggle('off',all);if(!all)$('go').href=SITE+p.s;$('glow').style.setProperty('--c',all?'#3a3a40':p.c);$('ct').parentNode.animate([{opacity:0},{opacity:1}],still?0:350);
 [...$('names').children].forEach((b,j)=>b.classList.toggle('on',ORDER[j]===i));const b=$('names').children[ORDER.indexOf(i)];if(b)$('names').scrollTo({left:b.offsetLeft+b.offsetWidth/2-$('names').clientWidth/2,behavior:still?'auto':'smooth'})}
/* 離れた人へは、間の人を通らずに直接入れ替わる */
function to(k){hover=-1;const d=mod(k-want+M/2,M)-M/2;want+=d;if(Math.abs(d)>1.01)s=want;show();wake()}
const pick=i=>to(ORDER.indexOf(i)+1),step=d=>{hover=-1;want=Math.round(want)+d;show();wake()};
function names(){$('names').replaceChildren(...ORDER.map(i=>{const b=document.createElement('button');b.type='button';b.textContent=P[i].a;b.onclick=()=>pick(i);return b}));shown=-2}
$('pv').onclick=()=>step(-1);$('nx').onclick=()=>step(1);$('all').onclick=()=>to(0);
addEventListener('keydown',e=>{if(view!=='list')return;const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();step(d)}else if(e.key==='Escape')who()<0?open('home'):to(0)});
let drag=null,snap=0;const gl=$('gl');
gl.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,s:want,m:0,v:0,l:0};gl.setPointerCapture(e.pointerId)});
gl.addEventListener('pointermove',e=>{if(drag){const dx=e.clientX-drag.x,dy=e.clientY-drag.y,d=Math.abs(dx)>Math.abs(dy)?dx:dy;drag.m=Math.max(drag.m,Math.abs(d));drag.v=mix(drag.v,d-drag.l,.5);drag.l=d;if(drag.m>8){hover=-1;want=drag.s-clamp(d/(narrow?230:360),-1.4,1.4);show()}}
 else if(e.pointerType==='mouse'){hover=ready?hit(e.offsetX,e.offsetY):-1;gl.style.cursor=hover>=0?'pointer':''}});
gl.addEventListener('pointerleave',()=>{hover=-1});
const up=e=>{const d=drag;drag=null;if(!d)return;if(d.m>8){const g=want-d.s;want=d.s+(Math.abs(g)>.18||Math.abs(d.v)>5?Math.sign(g)*Math.max(1,Math.round(Math.abs(g))):0);show();return}if(e.type!=='pointerup')return;const h=hit(e.offsetX,e.offsetY);if(h<0){if(who()>=0)to(0)}else if(h===who())$('go').click();else pick(h)};
gl.addEventListener('pointerup',up);gl.addEventListener('pointercancel',up);
/* 少し回しただけでも、回した向きへ必ず1人進む */
let base=null;$('list').addEventListener('wheel',e=>{e.preventDefault();const k=e.deltaMode===1?32:1,d=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*k;if(base===null)base=Math.round(want);want=clamp(want+clamp(d,-160,160)/420,s-1.2,s+1.2);hover=-1;show();clearTimeout(snap);snap=setTimeout(()=>{const g=want-base;want=base+(Math.abs(g)<.06?0:Math.sign(g)*Math.max(1,Math.round(Math.abs(g))));base=null;show()},170);wake()},{passive:false});

/* ---------- 画面の切り替え ---------- */
function open(v){if(window.INSITE&&v==='home'&&view!=='home')return say('home');if(v!==view){view=v;if(v==='list'){s=want=0;zoom=0;ready=go=false;from=now;F.forEach(f=>{f.f=f.g=f.l=0});tg.forEach(e=>e.classList.remove('in'));Object.assign(C,camGoal());load();last=performance.now();show()}}
 $('home').classList.toggle('off',v!=='home');$('list').classList.toggle('off',v!=='list');for(const[i,o]of[['toHome',v==='home'],['toList',v==='list']])o?$(i).setAttribute('aria-current','page'):$(i).removeAttribute('aria-current');wake()}
/* サイトの中で開いたときは、歌手ページをこの上に重ね、戻ると同じ集合写真に帰る。外側(artists.js)とは合図でやりとりする */
const IN=window.INSITE,say=(rt,slug)=>parent.postMessage({rt,slug},location.origin);let sg=null;
function singer(slug,quiet){if(sg||!P.some(p=>p.s===slug))return;const d=$('singer'),f=document.createElement('iframe');f.title=`${P.find(p=>p.s===slug).a}の歌手ページ`;f.src=`../singers/${slug}/index.html`;d.prepend(f);d.className='on';sg=f;view='singer';setTimeout(()=>{if(sg===f&&!d.classList.contains('show'))d.classList.add('late')},1200);if(!quiet)say('at',slug);f.onload=()=>f.focus()}
let nx=null;function swapTo(slug){const p=P.find(p=>p.s===slug);if(!sg||nx||!p)return;nx=document.createElement('iframe');nx.title=`${p.a}の歌手ページ`;nx.src=`../singers/${slug}/index.html`;nx.style.opacity=0;nx.dataset.s=slug;sg.after(nx)}
function swapped(){const o=sg,f=nx,g=f.dataset.s;nx=null;sg=f;f.style.opacity='';f.focus();setTimeout(()=>o.remove(),700);s=want=ORDER.indexOf(P.findIndex(p=>p.s===g))+1;F.forEach(f=>{f.f=ORDER.indexOf(f.i)+1===want?1:0});show();say('swap',g)}
function unsing(){const f=sg;if(!f)return;sg=null;nx?.remove();nx=null;$('singer').className='';setTimeout(()=>f.remove(),still?0:450);view='list';last=performance.now();wake();$('go').focus({preventScroll:true})}
if(IN){$('go').onclick=e=>{e.preventDefault();singer(P[who()].s)};$('leave').onclick=()=>say('back');
 addEventListener('message',e=>{const m=e.data?.rt;if(e.source===parent&&e.origin===location.origin){if(m==='show')e.data.slug?singer(e.data.slug,true):unsing()}else if(nx&&e.source===nx.contentWindow){if(m==='ready')swapped()}else if(sg&&e.source===sg.contentWindow){if(m==='next')swapTo(e.data.slug);else if(m==='ready')$('singer').classList.add('show');else if(m==='back')say('back')}})}
$('toHome').onclick=()=>open('home');$('toList').onclick=()=>open('list');
let was=null;const fit=()=>{size();if(was!==narrow){was=narrow;names();lines();show()}};addEventListener('resize',()=>{tg.forEach(e=>e.w=0);fit();wake()});fit();document.fonts?.ready.then(()=>{tg.forEach(e=>e.w=0);for(const k in words)delete words[k]});open(IN||location.hash==='#artists'?'list':'home');if(IN)say('ready');
window.__m={S,R,set hv(v){hover=v},F,cam,spots:()=>spots,FZ,get ready(){return ready},set s(v){s=want=v;show()},get want(){return want},set hold(v){want=s=v}};
