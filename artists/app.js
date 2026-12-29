import * as T from '../three.module.min.js';
const $=i=>document.getElementById(i),P=window.PEOPLE,N=P.length,mix=(a,b,k)=>a+(b-a)*k,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mod=(a,n)=>((a%n)+n)%n;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,SITE='https://yuki-hashimoto-jp.github.io/round-trip/#';
const M=N+1; // 0=全員、1から19=前に出ている人
/* ---------- 並び。前の列から。奥ほど高い段。前の列のすき間に、後ろの列の人が立つ ---------- */
const ROWS={d:[['zartmann','tinashe','addison-rae','lorde','charli-xcx','jennie','beyonce','madonna'],['joost','dominic-fike','ikkimel','rosalia','sza','hozier','pedro-sampaio','noah-kahan'],['twenty-one-pilots','the-oh-hellos','earth-wind-and-fire']],
 m:[['tinashe','addison-rae','lorde','charli-xcx','jennie'],['madonna','earth-wind-and-fire','beyonce'],['zartmann','the-oh-hellos','rosalia','pedro-sampaio'],['joost','dominic-fike','hozier','noah-kahan'],['twenty-one-pilots','ikkimel','sza']]};
const R0=9,DEEP=.95;let W=1,H=1,narrow=false,spots=[],box={},RISE=1,ORDER=[];
/* 名前の見せ方。0=頭の上 / 1=引いた写真では説明文、前に出ると舞台の大きな文字 */
let nm=1,turn=-1,LINE=[];
let view='home',s=0,want=0,hover=-1,shown=-2,zoom=0,ready=false;
function seats(){const rows=ROWS[narrow?'m':'d'].map(r=>r.map(k=>P.findIndex(p=>p.s===k)));RISE=narrow?.98:1.02;const wd=i=>Math.max(.66,P[i].w*.94),wide=narrow?4.35:8.5;
 rows.forEach((r,j)=>{const sum=r.reduce((a,i)=>a+wd(i),0),even=!narrow&&j<2,gap=(Math.min(wide,sum+r.length*.55)-sum)/(r.length-1);let x=-(sum+gap*(r.length-1))/2;
  r.forEach((i,k)=>{const c=even?(k-3.5)*1.1+(j?.27:-.27):x+wd(i)/2,q=R0-.5-j*DEEP;x+=wd(i)+gap;spots[i]={x:c,y:j*RISE,z:Math.sqrt(q*q-c*c)-R0,ry:clamp(-c*.075+Math.sin(i*2.4)*.13,-.36,.36)*(P[i].w>1.9?.3:1),j}})});
 LINE=rows;ORDER=rows.flatMap((r,j)=>j%2?[...r].reverse():r);box={w:wide+(narrow?.12:.5),h:Math.max(...spots.map((q,i)=>q.y+P[i].h))+.2,n:rows.length}}
const sel=()=>hover>=0?hover:turn;
const who=()=>{const k=mod(Math.round(want),M);return k?ORDER[k-1]:-1};

/* ---------- 描く ---------- */
const R=new T.WebGLRenderer({canvas:$('gl'),alpha:true,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60),U={t:{value:0},px:{value:1},uz:{value:1.95},wind:{value:0}};
const vs=`attribute vec4 pos;attribute vec4 nor,col;uniform float t,px,g,k,b,seed,uz,f,fill,wind,tall,tw,hip;uniform mat4 mB;varying vec3 vC,vN,vP;varying float vS,vH;
float h1(float x){return fract(sin(x*12.9898+seed)*43758.5453);}
void main(){float id=float(gl_VertexID),r1=h1(id),r2=h1(id+.37),r3=h1(id+.71);vec3 p=pos.xyz*4.,n=nor.xyz;float rad=k*pos.w*3.2768*.001*uz;
 float y=p.y-1.27;p+=n*(sin(t*1.35+seed)*.5+.5)*.003*exp(-y*y*60.);p.x+=sin(t*.55+seed)*.006*p.y*p.y*.5;p.z+=sin(t*.43+seed)*.004*p.y*p.y*.5;
 // 立ち方をくずす。腰を少し片側へのせ、体は輪の内側、顔はカメラへ向ける
 p.x+=hip*sin(clamp(p.y/tall,0.,1.)*3.1416);float ta=tw*smoothstep(.42,.9,p.y/tall),cs=cos(ta),sn=sin(ta);p.xz=vec2(p.x*cs+p.z*sn,p.z*cs-p.x*sn);n.xz=vec2(n.x*cs+n.z*sn,n.z*cs-n.x*sn);
 // 始まり: 姿はもうそこにあり、ゆるんだ粒が静かに締まる
 float e=1.-pow(1.-g,3.),a=r2*6.2832;p+=(n*.035+vec3(cos(a),r3-.5,sin(a))*.05*r1)*(1.-e);
 // 段の上から前の舞台へ。頭のほうの粒から順に、流れになって移り、組み直る
 float c=clamp(f*1.75-r1*.4-(1.-clamp(p.y*.5,0.,1.))*.35,0.,1.);c=c*c*(3.-2.*c);float v=sin(c*3.1416);
 vec4 A=modelMatrix*vec4(p,1.),B=mB*vec4(p,1.);vec3 w=mix(A.xyz,B.xyz,c);w.y+=v*(.35+.5*r2);w+=vec3(cos(a+c*5.),sin(a*2.+c*4.)*.6,sin(a+c*5.))*v*(.08+.42*r3*r3);w.x-=wind*r1*r1*r1*r1*c*.9;
 w+=normalize(w-cameraPosition)*rad*fill*2.2;vP=w;vN=normalize(mix(mat3(modelMatrix)*n,mat3(mB)*n,c)+vec3(0.,0.,1e-4));vC=col.rgb*(1.-.22*fill);vS=col.a;vH=nor.w;vec4 z=viewMatrix*vec4(w,1.);
 gl_Position=projectionMatrix*z;gl_PointSize=max(1.,px*rad*mix(1.,.8,fill)*(.9+.25*r2)*(1.-.45*v)/-z.z);
 bool still=v<.03;if(g<.002||(fill>.5&&(!still||pos.w<.29))||(still&&dot(vN,normalize(cameraPosition-w))<-.12))gl_Position=vec4(2.,2.,2.,1.);}`;
const fs=`precision highp float;uniform float b;varying vec3 vC,vN,vP;varying float vS,vH;
void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;vec3 N=normalize(vN),V=normalize(cameraPosition-vP),L=normalize(vec3(-.6,.78,.7)),K=normalize(L+V);if(dot(N,V)<0.)N=-N;
 float nd=dot(N,L),d=max(0.,nd*.85+.15),r=pow(1.-max(0.,dot(N,V)),2.6)*smoothstep(-.6,.6,dot(N,normalize(vec3(.9,.35,-.5)))),s=pow(max(0.,dot(N,K)),26.)*.12,w=max(.12,nd*.64+.36);
 vec3 dd=mix(vec3(d),vec3(w,pow(w,1.16),pow(w,1.26)),vS);s+=vS*pow(max(0.,dot(N,K)),18.)*.16;
 if(vH>.5){float a=dot(N,L),h=dot(N,K);dd=vec3(sqrt(max(0.,1.-a*a))*.7);s=pow(sqrt(max(0.,1.-h*h)),70.)*.4;}
 vec3 c=vC*(.3+1.03*dd)+vec3(.62,.72,.86)*r*.4+s*.6*(vC*.5+.5);c=c*1.16/(1.+.24*c);gl_FragColor=vec4(mix(vec3(.05,.05,.057),c,b),1.);}`;
const F=P.map((p,i)=>({p,g:0,b:0,f:0,o:null,at:0,i}));
/* 盤と段。溝を点で描き、黒い面で向こうを隠す */
const grooves=(r0,r1,n,a0,a1,st=.042)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){const r=r0+Math.round((r1-r0)*Math.sqrt(Math.random())/st)*st,t=mix(a0,a1,Math.random());a[i*3]=Math.sin(t)*r;a[i*3+2]=Math.cos(t)*r}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));return g};
const lin=h=>new T.Color().setStyle(h,T.LinearSRGBColorSpace);const gm=()=>new T.PointsMaterial({color:lin('#5c5f68'),size:.013,transparent:true,depthWrite:false}),solid=()=>new T.MeshBasicMaterial({color:lin('#121216'),transparent:true});
const steps=[];for(let j=0;j<6;j++){const g=new T.Group(),r=R0-j*DEEP,m=new T.Mesh(new T.CylinderGeometry(r,r,1.2,160,1,false,-.6,1.2),solid());m.position.y=-.612;const rim=grooves(r,r,2600,-.6,.6),fl=new T.Points(grooves(r-DEEP,r,9000,-.55,.55),gm()),e=new T.Points(rim,gm());e.material.size=.02;e.material.color.copy(lin('#c9c8c3'));g.add(m,fl,e);g.position.z=-R0;steps.push(g);sc.add(g)}
const fade=(g,o)=>{g.visible=o>.01;g.traverse(m=>{if(m.material)m.material.opacity=o})};

/* 前の舞台: 1人が立つ小さな盤 */
const FZ=2.5,stage=new T.Group();{const m=new T.Mesh(new T.CircleGeometry(1.5,90).rotateX(-Math.PI/2),solid());stage.add(m,new T.Points(grooves(.2,1.5,9000,0,6.2832,.055),gm()));const e=new T.Points(grooves(1.5,1.5,1400,0,6.2832),gm());e.material.size=.02;e.material.color.copy(lin('#c9c8c3'));stage.add(e);stage.position.set(0,-.02,FZ)}sc.add(stage);

let started=false,now=0;
/* 始まり。全員が薄く見えている所から、左から右へごくわずかな差で光がのり、スーッと出てくる */
let from=0,go=false;const START=2.2,ease=x=>x*x*(3-2*x),begin=f=>{f.at=now+.05+(spots[f.i].x/box.w+.5)*.45};
async function load(){if(started)return;started=true;const L=[...F].sort((a,b)=>spots[b.i].j-spots[a.i].j||spots[a.i].x-spots[b.i].x);let q=0;
 const get=async k=>(await fetch(`f/${k}.bin`)).arrayBuffer(),geo=B=>{const I=(A,o)=>new T.InterleavedBufferAttribute(new T.InterleavedBuffer(A,16/A.BYTES_PER_ELEMENT),4,o,true),g=new T.BufferGeometry();g.setAttribute('pos',I(new Int16Array(B),0));g.setAttribute('nor',I(new Int8Array(B),8));g.setAttribute('col',I(new Uint8Array(B),12));g.setDrawRange(0,B.byteLength/16);return g};
 const one=async()=>{while(q<N){const f=L[q++],B=await get(f.p.s),g=geo(B);f.B=B;f.u={...U,g:{value:0},k:{value:f.p.k1},b:{value:0},f:{value:0},mB:{value:new T.Matrix4()},seed:{value:f.i*1.7},tall:{value:f.p.h},tw:{value:0},hip:{value:f.p.w>1.9||f.p.s==='lorde'?0:(f.i%2?1:-1)*(.03+.012*(f.i%3))}};
  f.o=new T.Group();for(const fill of[0,1]){const m=new T.Points(g,new T.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:{...f.u,fill:{value:fill},k:fill?{value:f.p.k1}:f.u.k}}));m.frustumCulled=false;f.o.add(m)}
  sc.add(f.o);if(go)begin(f)}};
 /* 全員がそろってから、細かい粒を1人ずつ足す。前に出ている人を先に */
 const fine=async()=>{const rest=[...L];while(rest.length){const i=who(),n=Math.max(0,rest.findIndex(f=>f.i===i)),f=rest.splice(n,1)[0],B=await get(f.p.s+'-2'),A=new Uint8Array(f.B.byteLength+B.byteLength);A.set(new Uint8Array(f.B));A.set(new Uint8Array(B),f.B.byteLength);while(f.f>0&&f.f<1||f.g<1)await new Promise(r=>setTimeout(r,120));f.o.children[0].geometry=geo(A.buffer);f.u.k.value=f.p.k;f.B=null;f.fine=true}};
 await Promise.all([one(),one(),one(),one()]);fine()}
/* ばらばらに出ないよう、全員の用意を待つ。1.6秒たったら、そろった人から始める */
const release=()=>{if(go||!F.some(f=>f.o)||(now-from<1.6&&F.some(f=>!f.o)))return;go=true;from=now;F.forEach(f=>f.o&&begin(f));$('wait').hidden=true};

/* ---------- カメラ。引いた集合写真と、1人が前に出た所の2つの間を動く ---------- */
const C={};
function camGoal(){const tn=Math.tan(cam.fov*Math.PI/360),a=W/H,i=who(),far=(h,w,u)=>Math.max(h/2/tn/u,w/2/tn/a),top=narrow?84:78,b0=narrow?(nm===1?232:212):204,up=nm?(narrow?.62:.95):0,b1=narrow?232:168;
 const wide={y:box.h*.5+.9,l:box.h*.5+.02,z:far(box.h,box.w,(H-top-b0)/H)-.6,sh:(b0-top)/2};if(i<0)return wide;
 const p=P[i];return{y:1.5,l:Math.max(1,p.h/2+.02)+up*.3,z:FZ+far(p.h+.25+up*.7,Math.max(p.w+.35,1.5),(H-70-b1)/H),sh:(b1-70)/2}}
let last=0,raf=0,shot=0,wind=0;
function size(){const b=$('site').getBoundingClientRect();W=b.width;H=b.height;narrow=W<760;R.setPixelRatio(Math.min(devicePixelRatio||1,narrow?2:1.75));R.setSize(W,H,false);cam.aspect=W/H;const i=who();seats();if(i>=0)s=want=ORDER.indexOf(i)+1;Object.assign(C,camGoal());steps.forEach((g,j)=>{g.position.y=j*RISE;fade(g,j<box.n?1:0)});show()}
const gap=k=>Math.abs(mod(s-k+M/2,M)-M/2),mt=new T.Matrix4(),v3=new T.Vector3();
function frame(t){raf=0;const dt=Math.min(.05,(t-last)/1000||.016);last=t;now+=dt;if(view!=='list')return;release();const E=r=>still?1:1-Math.exp(-dt*r),s0=s;
 s+=(want-s)*E(8);if(Math.abs(want-s)<1e-4)s=want;if(want===s&&base===null&&(s<0||s>=M))s=want=mod(s,M);wind+=(clamp((s-s0)/dt*.5,-1.6,1.6)*(still?0:1)-wind)*E(5);
 const G=camGoal();for(const k in G)C[k]=mix(C[k],G[k],E(3.4));zoom=mix(zoom,clamp(gap(0)*1.6),E(5));
 const sw=still?0:Math.sin(now*.22)*.035;const near=still?1:!go?0:1-Math.pow(1-clamp((now-from)/3),3),CZ=C.z*(1.045-.045*near),lift=still?1:go?ease(clamp((now-from)/1.8)):0;steps.forEach((g,j)=>{fade(g,j<box.n?lift:0);g.children[2].material.opacity*=1-.75*zoom});cam.position.set(Math.sin(sw)*CZ,C.y,Math.cos(sw)*CZ);cam.lookAt(0,C.l,0);cam.setViewOffset(W,H,0,C.sh,W,H);cam.updateProjectionMatrix();
 U.t.value=still?0:now;U.wind.value=wind;U.px.value=H*R.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360));fade(stage,zoom);
 for(const f of F){if(!f.o)continue;const p=spots[f.i],d=gap(ORDER.indexOf(f.i)+1),goal=clamp((.66-d)/.5);
  f.f=still?goal:f.f+clamp(goal-f.f,-dt*1.05,dt*1.05);f.g=!go?0:still?1:clamp((now-f.at)/START);
  const q=sel(),lit=zoom>.5?(hover===f.i?1:.2):q===f.i?1.12:q>=0?(hover>=0?.42:.6):.96;f.l=mix(f.l||0,Math.max(lit,f.f),E(9));f.b=f.l*ease(f.g);f.o.visible=go;
  f.o.position.set(p.x,p.y,p.z);f.o.rotation.y=p.ry;f.u.mB.value.makeRotationY(p.ry+(still?0:Math.sin(now*.5)*.16));f.u.mB.value.setPosition(0,0,FZ);f.u.g.value=f.g;f.u.tw.value=-p.ry*.85;f.u.f.value=f.f;f.u.b.value=f.b}
 if(!ready&&go&&F.every(f=>f.g>.55)){ready=true;shot=now}
 tour(dt);R.render(sc,cam);tags();wake()}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
/* 頭の上の名前。撮り終わったら左から順に出る */
const tg=P.map(p=>{const e=document.createElement('span');e.textContent=p.a;$('tags').append(e);return e});
function tags(){P.forEach((p,i)=>{const e=tg[i],q=spots[i],on=nm===0&&ready&&zoom<.35&&now-shot>.25+(q.x/box.w+.5)*.6;e.classList.toggle('in',on);e.classList.toggle('lo',hover>=0&&hover!==i);if(!on&&!e.x)return;e.x=1;v3.set(q.x,q.y+(p.top||p.h)+.05,q.z).project(cam);const w=e.w||(e.w=e.offsetWidth),X=clamp((v3.x+1)/2*W-w/2,6,W-w-6);e.style.transform=`translate(${X}px,${(1-v3.y)/2*H-18}px)`})}

/* 写真の説明文。雑誌の集合写真のように、列ごとに左から。人と名前のどちらに触れても、もう一方が光る */
const ln=$('lines'),LB={d:['Front','Middle','Back'],m:['1','2','3','4','5']};let nb=[];
function lines(){const L=LB[narrow?'m':'d'];nb=[];ln.replaceChildren(...LINE.map((r,j)=>{const p=document.createElement('p'),l=document.createElement('i');l.textContent=L[j];p.append(l);r.forEach((i,k)=>{const b=document.createElement('button');b.type='button';b.textContent=P[i].a;b.onclick=()=>pick(i);b.onpointerenter=e=>{if(e.pointerType==='mouse')hover=i};b.onpointerleave=()=>{hover=-1};b.onfocus=()=>{if(b.matches(':focus-visible'))hover=i};b.onblur=()=>{hover=-1};nb[i]=b;p.append(b)});return p}).reverse())}
/* 舞台の奥の大きな文字 */
const scr=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));scr.visible=false;scr.renderOrder=5;sc.add(scr);const words={};let word=-2,so=0;
const paint=i=>words[i]||(words[i]=(()=>{const c=document.createElement('canvas'),x=c.getContext('2d'),f='900 200px "Zen Kaku Gothic New",sans-serif';x.font=f;c.width=Math.ceil(x.measureText(P[i].a).width)+20;c.height=250;x.font=f;x.fillStyle='#f2f1ed';x.textBaseline='middle';x.fillText(P[i].a,10,130);const t=new T.CanvasTexture(c);t.anisotropy=8;return{t,a:c.width/c.height}})());
/* 始まりに1回だけ、名前を呼ぶように光が1人ずつ渡り、説明文の名前が順に出る */
function tour(dt){const i0=who(),all=i0<0&&zoom<.4;if(!ready||still||!all||nm===0)turn=-1;else{const k=Math.floor((now-shot-.2)/.085);turn=k>=0&&k<N?LINE.flat()[k]:-1}
 ln.classList.toggle('on',nm===1&&all&&ready);if(nm===1){const seq=LINE.flat(),k=still?N:(now-shot-.2)/.085,h=hover;seq.forEach((i,j)=>{const b=nb[i];if(b){b.classList.toggle('in',ready&&j<=k);b.classList.toggle('hi',h===i);b.classList.toggle('lo',h>=0&&h!==i)}})}
 const show=nm&&i0>=0?i0:-1;if(show!==word&&so<.03){word=show;if(show>=0){const w=paint(show),p=P[show];scr.material.map=w.t;scr.material.needsUpdate=true;const z=FZ-.9,vis=2*Math.tan(cam.fov*Math.PI/360)*(camGoal().z-z)*W/H,h=Math.min(narrow?.62:.95,vis*.88/w.a);scr.scale.set(h*w.a,h,1);scr.position.set(0,(p.top||p.h)+(narrow?.28:.24),z)}}
 so=clamp(so+(show===word&&word>=0?1:-1)*dt*(show===word?2.2:5));scr.visible=so>0;scr.material.opacity=so*.94}
function mode(k){nm=k;$('site').dataset.nm=k;document.querySelectorAll('#bar button').forEach((b,j)=>b.setAttribute('aria-pressed',j===k));shot=now;word=-2;Object.assign(C,camGoal());wake()}
document.querySelectorAll('#bar button').forEach((b,j)=>b.onclick=()=>{mode(j);if(view==='list')to(0)});

/* ---------- 選ぶ ---------- */
const hit=(x,y)=>{const i0=who(),K=H/(2*Math.tan(cam.fov*Math.PI/360));let best=-1,bz=1e9;for(const f of F){if(!f.o||f.g<.6)continue;const p=spots[f.i],front=f.i===i0&&f.f>.5;v3.set(front?0:p.x,(front?0:p.y)+f.p.h/2,front?FZ:p.z);const z=v3.distanceTo(cam.position);v3.project(cam);const X=(v3.x+1)/2*W,Y=(1-v3.y)/2*H;if(Math.abs(x-X)<Math.max(22,f.p.w*K/z*.45)&&Math.abs(y-Y)<f.p.h*K/z*.52&&z<bz){bz=z;best=f.i}}return best};
function show(){const i=who();if(i===shown)return;shown=i;const p=P[i],all=i<0;$('ct').textContent=all?'Artists':p.a;$('ct').style.fontSize=!all&&p.a.length>14?'clamp(26px,4vw,52px)':'';$('cm').textContent=all?'19 artists · 9 countries':`${p.co} · ${p.t.join(', ')}`;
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
function unsing(){const f=sg;if(!f)return;sg=null;$('singer').className='';setTimeout(()=>f.remove(),still?0:450);view='list';last=performance.now();wake();$('go').focus({preventScroll:true})}
if(IN){$('go').onclick=e=>{e.preventDefault();singer(P[who()].s)};$('leave').onclick=()=>say('back');
 addEventListener('message',e=>{const m=e.data?.rt;if(e.source===parent&&e.origin===location.origin){if(m==='show')e.data.slug?singer(e.data.slug,true):unsing()}else if(sg&&e.source===sg.contentWindow){if(m==='ready')$('singer').classList.add('show');else if(m==='back')say('back')}})}
$('toHome').onclick=()=>open('home');$('toList').onclick=()=>open('list');
let was=null;const fit=()=>{size();if(was!==narrow){was=narrow;names();lines();show()}};addEventListener('resize',()=>{tg.forEach(e=>e.w=0);fit();wake()});fit();mode(1);document.fonts?.ready.then(()=>{tg.forEach(e=>e.w=0);for(const k in words)delete words[k]});open(IN||location.hash==='#artists'?'list':'home');if(IN)say('ready');
window.__m={mode,set hv(v){hover=v},F,cam,spots:()=>spots,FZ,get ready(){return ready},set s(v){s=want=v;show()},get want(){return want},set hold(v){want=s=v}};
