import {ALBUMS as A} from './albums.js';
import {makeSound,mountSound} from './sound.js';
const AM='https://music.apple.com/us/album/',W='https://en.wikipedia.org/wiki/';
const N=A.length,H=7,$=i=>document.getElementById(i),stage=$('stage');
const mod=(a,n)=>((a%n)+n)%n,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=x=>(x=clamp(x,0,1),x*x*(3-2*x)),win=(u,a,b)=>ss((u-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t;
import {DOORS} from './doors.js';import {START,DOOR} from './config.js';
const rm=matchMedia('(prefers-reduced-motion: reduce)');
A.forEach(a=>{const[y,m,d]=a.d.split('-').map(Number);a.y=y;a.on=`${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m-1]} ${d}, ${y}`});

/* 棚は国でめぐる。配列の順に東へ世界一周 */
const alb=i=>A[mod(i,N)];
/* 地球儀の経度は東回りに足し続ける */
const LON=[];A.forEach((a,i)=>{let l=a.at[1];if(i)while(l<LON[i-1]-8)l+=360;LON.push(l)});const TURN=360*Math.ceil((LON[N-1]-LON[0])/360);

const SHOW=5,HIDE=3.7,LIGHT=0,LEAN=.4; // 開く秒数、しまう秒数、照明の向き、ジャケットの傾き
let vw=1,vh=1,J=1,P=1,narrow=false,op={},p=0,t=0,u=0,O=0,spin=0,px=0,V=null,last=0,cur=null,raf=0,held=null,snap=0;

const sz=innerWidth<760?'s':'m',three=import('./three.module.min.js'),land0=fetch('land.json').then(r=>r.json());let live=false;

/* 曲。claude.aiの中では外の音が止められるので、代わりにApple Musicへのリンクだけ出す */
const mute=/claude/.test(location.hostname);let sndDraw=()=>{},dropped=true,rest=0,up1=0,so=0,si=0,dir=1;
const sound=makeSound({onState:()=>{sndDraw();wake()}});sndDraw=mountSound($('snd'),sound);sndDraw();$('ia').hidden=!mute;

/* 棚での位置。単位はジャケットの1辺 */
function place(d){
  const f=ss(1-Math.abs(d)),s=Math.tanh(d*1.7);
  return{x:d*(narrow?.27:.37)+s*(narrow?.3:.44),y:-d*(narrow?.4:d>0?.125:.18)-s*(narrow?.2:.06)+.05*Math.sin(d*1.1)+(narrow?.12:.16),z:f*.5-d*.13,ry:mix(clamp(.9-d*.06,.55,1.1),.22,f),rz:mix(-.09,-.03,f),dark:clamp(Math.abs(d)*.075,0,.7)};
}
/* 始まりの「しまった棚」での位置。どのジャケットも、見ている人に対して同じだけ背を向ける */
function shut(d){const x=d*(narrow?.25:.3);return{x,y:-d*(narrow?.33:.125)+(narrow?.12:.1),z:-Math.abs(d)*.02,ry:1.33-Math.atan(x*J/P),rz:-.07,dark:clamp(Math.abs(d)*.05,0,.4)}}
function size(){
  vw=innerWidth;vh=innerHeight;narrow=vw<760;
  J=Math.min(vh*(narrow?.33:.44),vw*(narrow?.58:.3));P=vh/(2*Math.tan(Math.PI/12));
  const k=narrow?Math.min(vh*.235,vw*.5):Math.min(vh*.42,vw*.265),top=70;
  op={k:k/J,x:narrow?0:(-.5+.27)*vw/J,y:narrow?(vh/2-top-.86*k)/J:.048*vh/J,js:narrow?.9:.95,py:narrow?.5:.53};
  const st=document.documentElement.style;st.setProperty('--tx','54vw');st.setProperty('--ty',narrow?(top+1.95*k)+'px':'56px');
  V?.size();tape();
}

/* ---------- 3D ---------- */
async function glView(){
  const[T,land]=await Promise.all([three,land0]);
  const r=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  r.setClearColor(0,0);r.toneMapping=T.NeutralToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.autoClear=false;$('gl').append(r.domElement);
  r.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();V=null;fallback()});
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,80),C=h=>new T.Color(h);
  const cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]};
  const an=Math.min(8,r.capabilities.getMaxAnisotropy()),tex=(im,srgb=true)=>{const m=im instanceof HTMLCanvasElement?new T.CanvasTexture(im):new T.Texture(im);if(srgb)m.colorSpace=T.SRGBColorSpace;m.anisotropy=an;m.needsUpdate=true;return m};
  /* 映り込み用の照明。スクロールで回すとフィルムの光が走る */
  const[ec,q]=cv(1024,512);q.fillStyle='#08080a';q.fillRect(0,0,1024,512);
  for(const[x,y,w,h,c]of[[40,70,60,250,'#fff'],[190,150,16,230,'#dfe6ff'],[330,40,250,34,'#fff'],[640,90,46,260,'#fff'],[800,160,14,200,'#ffeeda'],[900,60,70,120,'#eef2ff']]){q.filter='blur(6px)';q.fillStyle=c;q.fillRect(x,y,w,h)}
  const et=tex(ec);et.mapping=T.EquirectangularReflectionMapping;sc.environment=new T.PMREMGenerator(r).fromEquirectangular(et).texture;
  sc.add(new T.AmbientLight(0xffffff,2.35));const key=new T.DirectionalLight(0xffffff,1.1);key.position.set(-2,3,5);sc.add(key);

  /* ジャケット */
  /* 絵が届くまでは、アルバムの色の板で代用する */
  const tx=new Map(),plain=a=>{const[c,x]=cv(4);x.fillStyle=a.c;x.fillRect(0,0,4,4);return tex(c)},art=a=>{if(!tx.has(a))tx.set(a,a.ok?tex(a.im):plain(a));return tx.get(a)};
  const big=new Map(),box=new T.BoxGeometry(1,1,.022),cs=[];
  /* フィルムのしわ: 高さの絵を描いて法線マップにする */
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const S=512,[hc,g]=cv(S);g.fillStyle='#808080';g.fillRect(0,0,S,S);g.lineCap='round';
  const crease=(x,y,an,l,w,a)=>{const cx=x+Math.cos(an+.12)*l*.5,cy=y+Math.sin(an+.12)*l*.5,ex=x+Math.cos(an)*l,ey=y+Math.sin(an)*l;for(const[o,c]of[[0,255],[w*.9,0]]){g.strokeStyle=`rgba(${c},${c},${c},${a})`;g.lineWidth=w;g.beginPath();g.moveTo(x+o,y+o);g.quadraticCurveTo(cx+o,cy+o,ex+o,ey+o);g.stroke()}};
  g.filter='blur(5px)';for(let i=0;i<16;i++)crease(rnd()*S,rnd()*S,rnd()*6.28,120+rnd()*260,10+rnd()*16,.16);
  g.filter='blur(2.4px)';for(const[x,y,a]of[[0,0,.78],[S,0,2.36],[0,S,-.78],[S,S,-2.36]])for(let i=0;i<13;i++)crease(x+(rnd()-.5)*50,y+(rnd()-.5)*50,a+(rnd()-.5)*1.35,60+rnd()*170,2+rnd()*4,.34);
  for(let i=0;i<20;i++){const e=i%4,v=rnd()*S;crease(e<2?v:e===2?0:S,e===0?0:e===1?S:v,[1.57,-1.57,0,3.14][e]+(rnd()-.5)*.7,26+rnd()*70,2+rnd()*3,.3)}
  g.filter='none';
  const hd=g.getImageData(0,0,S,S).data,nm=g.createImageData(S,S),hh=(x,y)=>hd[(clamp(y,0,S-1)*S+clamp(x,0,S-1))*4]/255;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(hh(x-1,y)-hh(x+1,y))*4,dy=(hh(x,y+1)-hh(x,y-1))*4,l=Math.hypot(dx,dy,1),i=(y*S+x)*4;nm.data[i]=(dx/l*.5+.5)*255;nm.data[i+1]=(dy/l*.5+.5)*255;nm.data[i+2]=(1/l*.5+.5)*255;nm.data[i+3]=255}
  g.putImageData(nm,0,0);const nt=tex(hc,false);
  const flat=[0,1,2,3].map(k=>{const b=new T.PlaneGeometry(1.035,1.035),uv=b.attributes.uv;for(let i=0;i<uv.count;i++){let x=uv.getX(i),y=uv.getY(i);if(k&1)[x,y]=[y,x];if(k&2)x=1-x;uv.setXY(i,x,y)}return b});
  /* 光を足すだけの膜。canvasの何もない所でも消えないよう、明るさのぶんだけ不透明度も書く */
  const film=()=>{const m=new T.MeshStandardMaterial({color:0x8d9096,metalness:1,roughness:.23,normalMap:nt,normalScale:new T.Vector2(.9,.9),transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,depthWrite:false,side:T.DoubleSide});m.onBeforeCompile=o=>{o.fragmentShader=o.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor=clamp(gl_FragColor,0.,1.);gl_FragColor.a=max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b));')};return m};
  /* 値札のようなシール */
  const stick=a=>{const[c,x]=cv(256);x.fillStyle='#f2f1ed';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.fillStyle='#0b0b0d';x.textAlign='center';x.font='900 66px "Zen Kaku Gothic New",sans-serif';x.fillText(a.y,128,150);const s=a.co;x.font=`500 ${s.length>12?26:30}px "Zen Kaku Gothic New",sans-serif`;x.fillText(s,128,88);x.font='500 27px "Zen Kaku Gothic New",sans-serif';x.fillText(a.n+(a.n>1?' tracks':' track'),128,192);return tex(c)};
  const st=new Map(),seal=a=>{if(!st.has(a))st.set(a,stick(a));return st.get(a)},sg=new T.CircleGeometry(.105,48);
  for(let i=0;i<2*H+1;i++){
    const face=new T.MeshPhysicalMaterial({roughness:.62,clearcoat:.3,clearcoatRoughness:.3}),side=new T.MeshStandardMaterial({roughness:.8});
    const m=new T.Mesh(box,[side,side,side,side,face,side]),fl=new T.Mesh(flat[0],film()),sk=new T.Mesh(sg,new T.MeshBasicMaterial({transparent:true}));
    fl.position.z=.019;sk.position.set(-.35,-.35,.021);fl.renderOrder=2;sk.renderOrder=1;m.add(fl,sk);for(const q of[face,side,fl.material,sk.material])q.toneMapped=false;m.u={face,side,fl,sk};cs.push(m);sc.add(m)}

  /* はがれるフィルム: 右上から巻き上がる */
  const pg=new T.PlaneGeometry(1.035,1.035,34,34),pp=pg.attributes.position,p0=pp.array.slice(),peel=new T.Mesh(pg,film());peel.material.normalScale.set(1.1,1.1);peel.renderOrder=3;peel.visible=false;peel.material.toneMapped=false;sc.add(peel);
  const nx=Math.cos(.62),ny=Math.sin(.62),SM=.518*(nx+ny);
  function curl(k){const L=mix(SM+.02,-SM-.36,k),R=.085+.05*k;for(let i=0;i<pp.count;i++){const x=p0[i*3],y=p0[i*3+1],s=x*nx+y*ny;let n=s,z=0;if(s>L){const a=(s-L)/R;if(a<Math.PI){n=L+R*Math.sin(a);z=R*(1-Math.cos(a))}else{n=L-(s-L-Math.PI*R);z=2*R}}pp.setXYZ(i,x+(n-s)*nx,y+(n-s)*ny,z)}pp.needsUpdate=true;pg.computeVertexNormals()}

  /* プレイヤーと盤は別の部屋で照らす。奥行きだけ共有する */
  let PL=null,pl={visible:false},disc={visible:false},pm,PX,DZ;
  function build(){PL=pm.makePlayer(T,r,tex,cv);({pl,disc}=PL);({PX,DZ}=pm)}

  /* 地球儀 */
  const GR=2.6,gw=new T.Group(),globe=new T.Group(),v3=(la,lo,R)=>{la*=Math.PI/180;lo*=Math.PI/180;return new T.Vector3(Math.cos(la)*Math.sin(lo)*R,Math.sin(la)*R,Math.cos(la)*Math.cos(lo)*R)};
  gw.position.z=-4.2;gw.add(globe);sc.add(gw);
  const gb=new T.MeshBasicMaterial({color:0x111115,transparent:true}),dots=new T.PointsMaterial({color:0xa4a4b0,size:.046,transparent:true}),ln=new T.LineBasicMaterial({color:0xf2f1ed,transparent:true}),pt=new T.MeshBasicMaterial({color:0xf2f1ed,transparent:true});
  globe.add(new T.Mesh(new T.SphereGeometry(GR*.992,64,48),gb));
  const lp=[];for(let i=0;i<land.length;i+=2){const v=v3(land[i+1]/10,land[i]/10,GR);lp.push(v.x,v.y,v.z)}
  globe.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lp,3)),dots));
  A.forEach((a,i)=>{const b=A[(i+1)%N],p1=v3(...a.at,1),p2=v3(...b.at,1),ang=p1.angleTo(p2);const m=new T.Mesh(new T.SphereGeometry(.028,12,10),pt);m.position.copy(p1).multiplyScalar(GR*1.004);globe.add(m);if(ang<.01)return;
    const lo2=LON[(i+1)%N]+((i+1)%N?0:TURN),L=[];for(let j=0;j<=48;j++){const f=j/48,s=Math.sin(ang);const v=lo2-LON[i]>150?v3(mix(a.at[0],b.at[0],f)+Math.sin(f*Math.PI)*14,mix(LON[i],lo2,f),1):p1.clone().multiplyScalar(Math.sin((1-f)*ang)/s).add(p2.clone().multiplyScalar(Math.sin(f*ang)/s));L.push(v.multiplyScalar(GR*(1.004+Math.sin(f*Math.PI)*Math.min(.16,ang*.13))))}
    globe.add(new T.Line(new T.BufferGeometry().setFromPoints(L),ln))});
  for(const q of[gb,dots,ln,pt])q.toneMapped=false;
  const now=new T.Mesh(new T.SphereGeometry(.055,20,16),pt);globe.add(now);

  const ray=new T.Raycaster(),qa=new T.Quaternion(),qb=new T.Quaternion(),va=new T.Vector3(),vb=new T.Vector3(),eu=new T.Euler();let ready=false,busy=false,gr=null;
  return{size(){r.setPixelRatio(Math.min(devicePixelRatio||1,narrow?2:1.75));r.setSize(vw,vh,false);cam.aspect=vw/vh;cam.position.z=P/J;cam.updateProjectionMatrix();gw.position.x=narrow?.1:.3;gw.position.y=narrow?.2:.05},
  draw(dt){
    /* 開く流れ（uは0から1、SHOW秒）: 手前へ → フィルム → 右から盤 → 運ぶ → のせる → 針 */
    const b=Math.round(p),K=op.k,go=win(u,0,.1),pz=win(u,.07,.3),fly=clamp((u-.21)/.27,0,1)**1.5,fit=win(u,.27,.38),out=win(u,.32,.5),seat=win(u,.69,.77),solid=win(u,.36,.56),rise=win(u,.55,.71),slide=narrow?rise:win(u,.49,.65),back=win(u,.48,.64),set=win(u,.58,.77),down=win(u,.76,.835),on=win(u,.825,.87),lift=win(u,.83,.865)*(1-win(u,.95,.997)),sw=win(u,.86,.955);
    sc.environmentRotation.set(0,p*.42+px*.5+u*1.4,0);
    disc.visible=pl.visible=peel.visible=false;if(PL){PL.jk.visible=PL.stand.visible=false;PL.turn(LIGHT+px*.25)}let more=false;
    /* 順番待ちの列。絵が遅れている1枚は少しだけ待ち、来なければ後から入れる */
    while(queue.length&&born>=turn){const a=alb(queue[0]);if(!a.ok&&patience>0){patience-=dt;break}if(a.ok)a.r=0;queue.shift();turn=Math.max(turn,born-.03)+GAP}
    /* 出そろった瞬間に、まん中が前を向く。待たずに触られたら、すぐ開く */
    if(START==='shelf'&&faceAt==null&&born>0){if(O||p!==t||rm.matches||at0>=0)queue=[];if(!queue.length){faceAt=O||p!==t||rm.matches||at0>=0?born:born+HOLD;setTimeout(()=>document.body.classList.add('live'),Math.max(0,faceAt-born)*1000)}}
    if(START==='shelf'&&(faceAt==null||born<faceAt+FACE+.4)&&!rm.matches)more=true;
    cs.forEach((m,j)=>{const i=b+mod(j-b+H,2*H+1)-H,d=i-p,a=alb(i),c=pose(d,a),{face,side,fl,sk}=m.u,me=i===b;
      let s=1,dk=c.dark;
      if(u>0&&!me){c.x+=Math.sign(d)*go*(vw/J*.75+.8);dk=mix(dk,1,go)}
      if(u>0&&me){const wide=narrow?.8:.86,sx=mix(K*1.12,K*wide,fit),ox=mix(narrow?op.x:-.165*vw/J,narrow?-.24*vw/J:-.355*vw/J,fit);c.x=mix(c.x,ox,go);c.y=mix(c.y,op.y,go);c.z=mix(c.z,.25,go);c.ry=mix(mix(c.ry,-.1,go),-.3,fit);c.rz=mix(c.rz,0,go);s=mix(1,sx,go);dk*=1-go;const sl=(si**3-so*so)*dir;if(narrow)c.x+=sl*(vw/J*.5+K*1.2);else c.y-=sl*(vh/J*.5+K*1.3)}
      /* 始まり: 'ease'は手前から順に暗がりから現れる。'shelf'はしまった棚が左から次々に並ぶ */
      if(START==='shelf'&&!rm.matches){if(a.r==null&&a.ok&&!queue.includes(i)){a.r=a.seen?0:1}if(a.r==null||a.r<1)more=true}else
      if(a.r==null&&a.ok){if(rm.matches||born>2.6||born>=.14*Math.abs(i-t0))a.r=rm.matches||born>2.6&&a.early?1:0;else more=true}
      if(a.r<1){a.r=Math.min(1,a.r+dt/(START==='shelf'?TAP:1.1));more=true}
      if(START==='shelf'){if((!me||u<=0)&&a.r!==1)dk=mix(1,dk,ss(a.r||0))}
      else if(!me||u<=0){const q=a.r==null?0:a.r*a.r*(3-2*a.r);dk=mix(1,dk,q);c.z-=(1-q)*.22}
      m.i=i;m.visible=dk<.995;m.position.set(c.x,c.y,c.z);m.rotation.set(0,c.ry,c.rz);m.scale.setScalar(s);if(!m.visible)return;
      if(me&&u>.36){ /* 台へ: 少し上まで運んでから、溝に下ろす */
        const sd=PL.stand,S=K*op.js,Y=narrow?1.04:1.02;sd.visible=true;sd.scale.setScalar(K);sd.rotation.set(-.86,0,0);sd.rotateZ(.1);va.set(-.22,Y,-.186).applyQuaternion(sd.quaternion).multiplyScalar(K);
        sd.position.set(op.x+va.x,op.y-op.py*K+va.y,va.z);sd.rotateZ(.09);sd.updateMatrixWorld();
        vb.set(0,.022+Math.sin(LEAN)*op.js*.5,.05+Math.cos(LEAN)*op.js*.5+(1-seat)*(narrow?.09:.2));sd.localToWorld(vb);qa.setFromEuler(eu.set(Math.PI/2-LEAN,0,0));qb.copy(sd.quaternion).multiply(qa);
        m.position.lerp(vb,back);m.quaternion.slerp(qb,back);s=mix(s,S,back);m.scale.setScalar(s);sd.position.x-=(1-slide)*(narrow?2.6*K:vw/J*.5+op.x+K);sd.visible=slide>0}
      if(m.a!==a){m.a=a;fl.geometry=flat[A.indexOf(a)%4];sk.material.map=seal(a);sk.material.needsUpdate=true}
      const map=me&&u&&big.get(a)||art(a);if(face.map!==map){const first=!face.map;face.map=map;if(first)face.needsUpdate=true}
      if(me&&u>.36){m.visible=false;PL.jk.visible=true;PL.jk.position.copy(m.position);PL.jk.quaternion.copy(m.quaternion);PL.jk.scale.setScalar(s);PL.cover(map,solid)}
      const l=1-dk,e=me?1-go:1;face.color.setScalar(l);face.envMapIntensity=.2*l*(.2+.8*e);face.clearcoat=.3*l*e;face.specularIntensity=.15+.85*e;side.color.set(a.c).lerp(C(0xffffff),.1).multiplyScalar(l*.6);side.envMapIntensity=.3*l;
      fl.material.envMapIntensity=.4*l*(a.r<1?l*l:1);fl.visible=!(me&&pz>0);sk.material.color.setScalar(l);const k=me?1-win(pz,.62,.8):1;sk.visible=k>0;sk.scale.setScalar(Math.max(k,.001));
      if(!me||u<=0)return;
      /* はがれきったら、引いた勢いのまま画面の左端の外まで流れていく */
      if(pz>0&&fly<1){curl(pz*.82);peel.visible=true;peel.position.set(0,0,.02).multiplyScalar(s).applyQuaternion(m.quaternion).add(m.position);peel.position.x-=fly*(vw/J*.5+m.position.x+K*.95);peel.position.y+=Math.sin(fly*2.6)*K*.34;peel.position.z+=fly*.3;peel.quaternion.copy(m.quaternion);peel.rotateZ(-fly*.75);peel.rotateY(fly*.45);peel.scale.setScalar(s);peel.material.envMapIntensity=.95}
      if(!PL)return;PL.set(a,A.indexOf(a));
      if(rise<=0&&PL.jk.visible){pl.position.set(op.x,op.y-op.py*K,0);PL.light(K)}
      if(rise>0){pl.visible=true;pl.position.set(op.x-(narrow?(1-rise)*2.6*K:0),op.y-op.py*K-(narrow?0:(1-rise)*2.4*K),0);pl.rotation.set(-.86,0,0);pl.rotateZ(.1);pl.scale.setScalar(K);pl.updateMatrixWorld();pl.u.opacity=.8*rise;PL.light(K)}
      if(out>0){disc.visible=true;va.set(out*1.03*s,0,0).applyQuaternion(m.quaternion).add(m.position);
        if(set>0){vb.set(PX,0,DZ+.0036+(1-down)*.34);pl.localToWorld(vb);const li=Math.sin(set*Math.PI);va.lerp(vb,set);va.y+=li*.12*K;va.z+=li*.35*K}
        disc.position.copy(va);qa.copy(m.quaternion);qb.copy(pl.quaternion);disc.quaternion.slerpQuaternions(qa,qb,set);disc.scale.setScalar(mix(s,K,set))}
      const yaw=mix(.025,-.415,sw)-Math.min(.38,Math.max(0,spin-2)*.0011)*sw;PL.pose(spin,Math.max(lift,up1*sw),mix(yaw,.025,rest),on)});
    if(gw0>.05&&gr&&u>.99)disc.visible=false;
    /* 地球儀 */
    const fade=rm.matches?1:(START==='shelf'?faceAt==null?0:win(born,faceAt+.25,faceAt+1.9):win(born,.5,2.4)),ga=(1-go)*fade;if(fade<1)more=true;
    gw.visible=ga>.01;gb.opacity=ga;gb.depthWrite=ga>.5;dots.opacity=ga*.9;ln.opacity=ga*.5;pt.opacity=ga;
    const pin=$('pin');
    if(gw.visible){const i=Math.floor(p),f=ss(p-i),m=mod(i,N),m2=(m+1)%N,la=mix(A[m].at[0],A[m2].at[0],f),lo=mix(LON[m],LON[m2]+(m2?0:TURN),f),Y=narrow?.16:.62,X=narrow?.62:.34;
      globe.rotation.set(clamp(la*Math.PI/180-X,-1.15,.9),Y-lo*Math.PI/180,0,'XYZ');now.position.copy(v3(la,lo,GR*1.01));
      const ob=clamp(1-Math.abs(p-Math.round(p))*5,0,1)*ga;pin.style.opacity=ob;
      if(ob>0){gw.updateMatrixWorld(true);now.getWorldPosition(va);va.project(cam);const X2=(va.x+1)/2*vw,Y2=(1-va.y)/2*vh;pin.style.transform=`translate(${X2}px,${Y2}px)`}}
    else pin.style.opacity=0;
    r.clear();r.render(sc,cam);if(pl.visible||disc.visible||PL?.jk.visible)r.render(PL.sc,cam);
    if(gw0>0&&gr&&u>.99)gr.draw(gw0,win(gw0,.06,.5),cam,disc,spin,spin+gs0);return more},
  /* 歌手ページへ移る粒の用意 */
  async grains(a){if(!gr){const{makeGrains}=await import('./grains.js');gr=makeGrains(T,r,narrow)}gr.dress(a.im,pm.PRESS[a.k]?.[0]||'#141416',DOORS[a.k].ink)},
  get ready(){return ready},
  /* 棚が見えてから、手の空いたときにプレイヤーを組み立てる。開いたときに止まらないよう、一度だけ描いておく */
  async prepare(pause){if(ready||busy)return;busy=true;pm=await import('./player.js');await pause();build();await pause();const a=alb(Math.round(p));PL.set(a,A.indexOf(a));await pause();
    PL.cover(art(a),1);pl.visible=disc.visible=PL.jk.visible=PL.stand.visible=true;pl.position.z=-3;pl.updateMatrixWorld();PL.light(1);
    await r.compileAsync(PL.sc,cam);const rt=new T.WebGLRenderTarget(8,8);r.setRenderTarget(rt);r.render(PL.sc,cam);peel.visible=true;r.render(peel,cam);r.setRenderTarget(null);rt.dispose();
    pl.visible=disc.visible=PL.jk.visible=PL.stand.visible=peel.visible=false;ready=true;wake()},
  /* 絵が届いた、文字の形が届いた */
  got(a){tx.get(a)?.dispose();tx.delete(a);wake()},
  retype(){for(const x of st.values())x.dispose();st.clear();for(const m of cs)m.a=null;wake()},
  /* 確認用: 画面上の輪郭 */
  outline(){const P=(o,L)=>L.map(v=>{va.set(...v);o.localToWorld(va);va.project(cam);return[(va.x+1)/2*vw,(1-va.y)/2*vh]}),B=(a,b)=>[0,1,2,3,4,5,6,7].map(i=>[i&1?a[0]:b[0],i&2?a[1]:b[1],i&4?a[2]:b[2]]),m=cs.find(m=>m.i===Math.round(p));m.updateMatrixWorld();pl.updateMatrixWorld();peel.updateMatrixWorld();disc.updateMatrixWorld();
    const n=new T.Vector3(0,0,1).applyQuaternion(m.quaternion),d=[];if(disc.visible)for(let i=0;i<48;i++){va.set(Math.cos(i*.131)*.476,Math.sin(i*.131)*.476,0);disc.localToWorld(va);vb.copy(va);m.worldToLocal(vb);if(Math.abs(vb.x)<.5&&Math.abs(vb.y)<.5)d.push(+(vb.z).toFixed(3))}
    return{u,st:PL.stand.visible?P(PL.stand,B([.32,.108,.072],[-.32,-.108,0])):null,j:P(m,B([.5,.5,.011],[-.5,-.5,-.011])),pl:pl.visible?[P(pl,B([.76,.58,.0],[-.76,-.58,-.19])),P(pl,B([.5,.555,.178],[.3,.3,.08]))]:null,f:peel.visible?P(peel,B([.52,.52,0],[-.52,-.52,0])):null,d:d.length?[Math.min(...d),Math.max(...d)]:null}},
  hit(x,y){ray.setFromCamera(new T.Vector2(x/vw*2-1,1-y/vh*2),cam);if(u>0&&pl.visible&&ray.intersectObject(pl,true)[0])return'pl';if(PL?.jk.visible)return ray.intersectObject(PL.jk,true)[0]?Math.round(p):null;const h=ray.intersectObjects(cs.filter(m=>m.visible),false)[0];return h?h.object.i:null},
  async sharp(a){if(big.has(a))return;const im=new Image();im.src=`img/${a.k}-l.jpg`;try{await im.decode()}catch{return}for(const[k,v]of big)if(big.size>3){v.dispose();big.delete(k)}big.set(a,tex(im));wake()}}
}

/* ---------- 国の目盛り ---------- */
const U=128,tp=$('tape').firstChild;
function tape(){tp.textContent='';const tick=(x,c)=>{const i=document.createElement('i');i.style.left=x*U+'px';if(c)i.className=c;tp.append(i)},lbl=(x,s,j)=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.style.left=x*U+'px';b.onclick=()=>{if(O)return;const q=mod(j-Math.round(t)+N/2,N)-N/2;t=Math.round(t)+q;wake()};tp.append(b)};
  for(let r=-1;r<2;r++){let i=0;while(i<N){let e=i;while(e+1<N&&A[e+1].co===A[i].co)e++;for(let j=i;j<=e;j++)tick(j+r*N,'a');lbl((i+e)/2+r*N,A[i].co,i);i=e+1}}
  for(let x=-N;x<2*N;x++)for(let k=1;k<4;k++)tick(x+k/4);deco()}
function deco(){tp.style.transform=`translateX(${-(mod(p+.5,N)-.5)*U}px)`;const on=alb(Math.round(p)).co;for(const b of tp.children)if(b.tagName==='BUTTON')b.classList.toggle('on',b.textContent===on)}

/* ---------- 文字 ---------- */
function caption(){const a=alb(Math.round(p));if(a===cur)return;cur=a;$('ct').textContent=a.t;$('ct').style.fontSize=a.t.length>18?'clamp(24px,3.4vw,46px)':'';$('cm').textContent=`${a.a} · ${a.co} · ${a.y}`;$('pin').firstChild.textContent=a.ci}
/* 開く画面の中身を差し替え、そのタップの中で次の曲を用意する（iPhoneで鳴らすため） */
function fill(a){dropped=mute;if(!mute)sound.prime(a.k);
  $('it').textContent=a.t;$('it').style.fontSize=a.t.length>18?'clamp(26px,3.4vw,46px)':'';$('im').replaceChildren(who(a),`\n${a.ci}, ${a.co}\n${a.on} · ${a.n} track${a.n>1?'s':''}`);$('ix').textContent=a.x;$('ia').href=AM+a.am;$('iw').href=a.src||W+a.w;$('info').scrollTop=0;
  $('bg').firstChild.style.setProperty('--c',a.c);V?.sharp(a)}
function open(){if(O||door)return;t=Math.round(t);if(!V)p=t;O=1;spin=rest=up1=so=si=0;fill(alb(t));ui();$('it').focus({preventScroll:true});wake()}
/* 開いたまま隣へ: 盤をしまい、ジャケットを入れ替えて、また開ける */
function nav(d){if(door)return;t=Math.round(t)+d;if(O){dir=d;fill(alb(t));if(!V)p=t;if(!rm.matches)$('info').firstElementChild.animate([{opacity:0},{opacity:1}],350)}wake()}
function land(v){p=t;u=v;so=spin=rest=up1=0}
function close(){if(door)return leaveDoor();if(!O)return;O=0;sound.lift();if(u>.995)u=.995;ui();$('open').focus({preventScroll:true});wake()}
function ui(){for(const i of['info','back','nv'])$(i).classList.toggle('gone',!O||!!door);for(const i of['cap','tape'])$(i).classList.toggle('gone',!!O);$('pin').classList.toggle('gone',!!O);$('pin').classList.toggle('l',narrow);document.querySelector('.name').classList.toggle('gone',!!O&&!door)}

/* 動いている間だけ描く */
const TAP=.32,GAP=.07,HOLD=.3,FACE=1.35; // 秒: 1枚が現れる / 次の1枚まで / 出そろってからの間 / 前を向く
/* 始まりの位置。しまった棚から、いつもの並びへ。まん中が先に動き、離れるほどわずかに遅れる */
function pose(d,a){const c=place(d);if(START!=='shelf'||rm.matches)return c;const k=faceAt==null?0:clamp((born-faceAt-Math.min(5,Math.abs(d))*.035)/FACE,0,1);if(k===1)return c;
  const e=1-(1-ss(k**.8))**2.2,o=shut(d),q=(1-(a.r??0))**3;o.x+=q*.1;o.y-=q*.05;for(const n in c)c[n]=mix(o[n],c[n],e);return c}
let queue=[],turn=0,patience=.8,faceAt=null,born=0,t0=0,gw0=0,gs0=0,door=null; // gw0: 盤が歌手ページ側へ移った割合
function wake(){if(door?.away)return;if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}}
function tick(now){raf=0;const dt=clamp((now-last)/1000,0,.05);last=now;
  if(!O)si=so=0;
  const cap=V&&!V.ready?.3:1; // プレイヤーの用意ができるまでは、フィルムをはがす所で待つ
  if(V&&live)born+=dt;
  if(rm.matches){if(p!==t)land(O);u=Math.min(O,cap)}else{
    /* しまい終わる前に次を選んだら、急いでしまってから進む */
    if(O&&u>.1&&p!==t&&Math.abs(t-p)>.12){if(u>.34)u=Math.max(.34,u-dt*.75);else if((so+=dt/.28)>=1){land(.1);si=1}}
    else if(si>0&&O){si=Math.max(0,si-dt/.45)}
    else if(u>0&&Math.abs(t-p)>.12)u=Math.max(0,u-dt/.7);
    else{p+=(t-p)*(1-Math.exp(-dt*11));if(Math.abs(t-p)<.0004)p=t;if(!O||Math.abs(t-p)<.12)u=clamp(u+(O?dt/SHOW:-dt/HIDE),0,O?Math.max(cap,0):1)}
if(u>.825)spin+=dt*3.49*ss((u-.825)/.06)}
  /* 針が盤に触れたら鳴らす。止めている間は針を上げ、曲が終わったら元の場所へ戻す */
  if(O&&!door&&p===t&&!dropped&&u>=.99){dropped=true;sound.drop()}
  if(O&&p===t&&!si){const st=sound.state,e=1-Math.exp(-dt*5),end=st==='ended'?1:0;up1+=((end&&rest>.97?0:end||st==='paused'||rest>.03?1:0)-up1)*e;if(up1>.6||!end)rest+=(end-rest)*(1-Math.exp(-dt*2.4))}
  if(door?.go){gs0+=dt*.9*win(gw0,.3,1);gw0=clamp(gw0+(door.go>0?dt/1.75:-dt/1.35),0,1);if(door.go<0&&gw0===0)leftDoor()}
  caption();deco();$('bg').firstChild.style.opacity=win(u,.05,.5);const more=V?.draw(dt);if(O&&cap<1)V.prepare(async()=>{});
  if(door?.away)return;
  if(more||p!==t||(u!==O&&!(rm.matches&&cap<1))||held||(u>0&&!rm.matches))raf=requestAnimationFrame(tick)}

/* ---------- 操作 ---------- */
const settle=ms=>{clearTimeout(snap);snap=setTimeout(()=>{t=Math.round(t);wake()},ms)};
stage.addEventListener('wheel',e=>{e.preventDefault();if(O)return;const k=e.deltaMode===1?32:e.deltaMode===2?vh:1,d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;t=clamp(t+clamp(d*k,-240,240)/210,p-3,p+3);wake();settle(130)},{passive:false});
let wx=0,wl=0,wt=0,wn=0,lockW=false;
addEventListener('wheel',e=>{if(!O||e.ctrlKey)return;const k=e.deltaMode===1?32:e.deltaMode===2?vw:1,d=(e.shiftKey&&!e.deltaX?e.deltaY:e.deltaX)*k,a=Math.abs(d);
  if(!e.shiftKey&&a<=Math.abs(e.deltaY*k))return;e.preventDefault();
  const gp=e.timeStamp-wt;if(gp>400||(gp>160&&(!lockW||a>wl))||(lockW&&e.timeStamp-wn>380&&a>wl*1.7+10)){wx=0;lockW=false}wt=e.timeStamp;wl=a;if(lockW)return;
  wx+=d;if(Math.abs(wx)>45){lockW=true;wn=e.timeStamp;nav(wx>0?1:-1)}},{passive:false});
stage.addEventListener('pointerdown',e=>{if(held||e.button||door)return;held={id:e.pointerId,x:e.clientX,y:e.clientY,t,m:0,v:0,lx:e.clientX,ly:e.clientY,lt:e.timeStamp};clearTimeout(snap);stage.setPointerCapture(e.pointerId);wake()});
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){px=e.clientX/vw-.5;wake();stage.style.cursor=O&&u===1&&typeof V?.hit(e.clientX,e.clientY)==='number'?'pointer':''}if(!held||held.id!==e.pointerId)return;const dx=e.clientX-held.x,dy=e.clientY-held.y;held.m=Math.max(held.m,Math.hypot(dx,dy));if(held.m<8||O)return;stage.classList.add('drag');
  const k=J*.62,mv=(e.clientX-held.lx+e.clientY-held.ly)/k,ms=Math.max(1,e.timeStamp-held.lt);held.v=mix(held.v,mv/ms,.5);held.lx=e.clientX;held.ly=e.clientY;held.lt=e.timeStamp;t=held.t-(dx+dy)/k;wake()});
const up=e=>{if(!held||held.id!==e.pointerId)return;const h=held;held=null;stage.classList.remove('drag');
  if(O&&h.m>=8&&e.type==='pointerup'){const dx=e.clientX-h.x;if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(e.clientY-h.y))nav(dx<0?1:-1);return}
  if(h.m<8&&e.type==='pointerup'){if(O&&(u<1||p!==t)){if(V&&!V.ready)return;land(1);si=0;wake();return}const i=V?.hit(e.clientX,e.clientY);if(O){if(i!=='pl')close();else if(!mute)sound.toggle()}else if(i!=null){if(i===Math.round(p)){if(u<=0)open()}else{t=i;wake()}}else{t=Math.round(t);wake()}return}
  if(!O){if(e.timeStamp-h.lt<80)t-=clamp(h.v*170,-2.4,2.4);t=Math.round(t);wake()}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
$('prev').onclick=$('p2').onclick=()=>nav(-1);$('next').onclick=$('n2').onclick=()=>nav(1);$('open').onclick=open;$('back').onclick=close;
addEventListener('keydown',e=>{if(door&&e.key!=='Escape')return;const d={ArrowRight:1,ArrowLeft:-1,...(O?{}:{ArrowDown:1,ArrowUp:-1})}[e.key];if(e.key==='Escape')close();else if(d){e.preventDefault();nav(d)}});
function fallback(){if($('fb'))return;const f=document.createElement('div');f.id='fb';A.forEach((a,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',a.t);const m=new Image();m.src=`img/${a.k}-${sz}.jpg`;m.alt='';b.append(m);b.onclick=()=>{t=p=i;open()};f.append(b)});stage.append(f)}
addEventListener('resize',()=>{size();ui();wake()});rm.addEventListener('change',wake);

/* ---------- 歌手ページ ----------
   棚の上に重ねて開く。棚はそのまま下に残るので、戻るとすぐ同じ場所から続く。移り方は config.js の DOOR で変える */
const dr=$('door');
function who(a){const d=DOORS[a.k];if(!d)return a.a;const b=document.createElement('button');b.type='button';b.id='who';b.translate=false;b.setAttribute('aria-label',`${a.a}の歌手ページへ`);b.append(a.a);b.insertAdjacentHTML('beforeend','<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5"/></svg>');b.onclick=()=>enterDoor(a);
  /* 読むのは押した歌手の分だけ。マウスを名前に重ねたときは、少し先に読み始める */
  const warm=()=>{if(warm.x)return;warm.x=1;for(const f of['../parts.js',...d.files]){const l=document.createElement('link');l.rel='prefetch';l.href=`singers/${d.slug}/${f}`.replace(`${d.slug}/../`,'');document.head.append(l)}if(V?.ready&&DOOR==='grain'&&!rm.matches)V.grains(a)};b.onpointerenter=e=>{if(e.pointerType==='mouse')warm()};return b}
function enterDoor(a,quick){const d=DOORS[a.k];if(door||!d)return;dropped=true;sound.lift();
  const f=document.createElement('iframe');f.title=`${a.a}の歌手ページ`;f.src=`singers/${d.slug}/index.html`;door={a,f,at:performance.now(),go:0,wait:1};dr.prepend(f);dr.className='on';ui();
  const grain=!quick&&DOOR==='grain'&&!rm.matches&&V?.ready&&u>.99;gs0=0;
  if(grain)V.grains(a).then(()=>{if(door?.f===f&&!door.out){door.go=1;wake()}});else dr.classList.add('plain');
  try{if(location.hash!=='#'+d.slug){history.pushState(null,'','#'+d.slug);door.push=1}}catch{}
  door.late=setTimeout(()=>dr.classList.add('late'),3200);door.max=setTimeout(showDoor,20000);wake()}
/* 向こうの盤が立ち上がり、こちらの粒が着いたら入れ替える */
function showDoor(){const d=door;if(!d||!d.wait||d.out)return;d.wait=0;clearTimeout(d.max);clearTimeout(d.late);dr.classList.remove('late');
  setTimeout(()=>{if(door!==d||d.out)return;dr.classList.add('show');d.f.focus();setTimeout(()=>{if(door===d&&!d.out)d.away=1},700)},d.go?Math.max(1150,1800-(performance.now()-d.at)):rm.matches?0:300)}
function leaveDoor(fromHist){const d=door;if(!d||d.out)return;d.out=1;if(O&&!mute)sound.prime(d.a.k); // 戻ったら、針がもう一度下りて曲が始まる
  d.away=0;clearTimeout(d.late);clearTimeout(d.max);
  try{if(!fromHist&&d.push)history.back();else if(!fromHist)history.replaceState(null,'',location.pathname+location.search)}catch{}
  dr.classList.remove('show','late');
  if(d.go||gw0>0){d.go=-1;wake()}else setTimeout(leftDoor,rm.matches?0:450)}
function leftDoor(){const d=door;if(!d)return;d.f.remove();d.next?.f.remove();dr.className='';try{if(location.hash==='#'+DOORS[d.a.k].slug)history.replaceState(null,'',location.pathname+location.search)}catch{} // 戻る処理が届かなかったときの備え
  door=null;gw0=0;dropped=mute;ui();setTimeout(()=>{if(!door)(O?$('who'):$('open'))?.focus({preventScroll:true})},rm.matches?0:450);wake()}
/* 「次の旅先」。今のページの上で次のページを用意し、できたら入れ替える */
function nextDoor(slug){const d=door,i=A.findIndex(a=>DOORS[a.k]?.slug===slug);if(!d||d.out||d.wait||d.next||i<0)return;const f=document.createElement('iframe');f.title=`${A[i].a}の歌手ページ`;f.src=`singers/${slug}/index.html`;f.style.opacity=0;d.next={f,i,slug};d.f.after(f)}
function showNext(){const d=door,{f,i,slug}=d.next,o=d.f,n=A.length,k=Math.round(t);d.next=null;d.f=f;d.a=A[i];d.go=gw0=0;f.style.opacity='';f.focus();setTimeout(()=>o.remove(),700);
  O=1;t=k+i-((k%n)+n)%n;land(1);fill(alb(t));ui();try{history.replaceState(null,'','#'+slug)}catch{}}
$('leave').onclick=()=>leaveDoor();
addEventListener('message',e=>{if(!door)return;if(door.next&&e.source===door.next.f.contentWindow){if(e.data?.rt==='ready'&&!door.out)showNext();return}if(e.source!==door.f.contentWindow)return;if(e.data?.rt==='ready')showDoor();else if(e.data?.rt==='next')nextDoor(e.data.slug);else if(e.data?.rt==='back')leaveDoor()});
addEventListener('popstate',()=>{const a=A.find(a=>DOORS[a.k]?.slug===location.hash.slice(1));if(!a)leaveDoor(true);else if(!door&&live)enterDoor(a,true)});

/* ---------- 読み込み: 最初に見える絵から順に。待つのは3Dと手前の1枚だけ ---------- */
const L=$('load'),at0=A.findIndex(a=>DOORS[a.k]?.slug===location.hash.slice(1)),first=at0>=0?at0:A.findIndex(a=>a.k==='lux'),spinning=START==='spin'&&!rm.matches&&at0<0;t=p=t0=first;size();
/* 画面に見える並びを、左上から順に */
function row(){const D=P/J,o=[];for(let d=-7;d<=7;d++){const c=shut(d),k=J*D/(D-c.z);if(Math.abs(c.x*k)<vw/2+k*.45&&Math.abs(c.y*k)<vh/2+k*.45)o.push(d)}return o}
if(START==='shelf'&&!rm.matches&&at0<0){queue=row().map(d=>first+d);for(const i of queue)alb(i).seen=true}
const lead=queue.map(alb),near=lead.concat(A.map((a,i)=>[Math.abs(mod(i-first+N/2,N)-N/2),a]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]).filter(a=>!lead.includes(a)));
const pull=(a,hi)=>{a.im=new Image();a.im.fetchPriority=hi?'high':'low';a.im.src=`img/${a.k}-${sz}.jpg`;return a.im.decode().then(()=>{a.ok=true;a.early=born<2.6;V?.got(a)},()=>{a.ok=true})};
const head=near.slice(0,lead.length||5).map(a=>pull(a,true));
const tail=Promise.all(head.slice(0,3)).then(()=>Promise.all(near.slice(head.length).map(a=>pull(a,false))));
const type=new Promise(r=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Zen+Kaku+Gothic+New:wght@400;500;900&display=swap';l.onload=()=>Promise.all([900,500].map(w=>document.fonts.load(w+' 40px "Zen Kaku Gothic New"','あ1A'))).then(r,r);l.onerror=r;document.head.append(l)});
try{const[v]=await Promise.all([glView(),head[0]]);V=v}catch(e){console.warn('3D unavailable',e);fallback()}
const idle=()=>new Promise(r=>(window.requestIdleCallback||(f=>setTimeout(f,60)))(()=>r(),{timeout:400}));
if(spinning){await Promise.all([tail,Promise.race([type,new Promise(r=>setTimeout(r,2500))])]);await V?.prepare(async()=>{});p=t-2.2;born=9;for(const a of A)a.r=1}
window.__o=()=>({...(V?.ready&&born?V.outline():{}),ready:!!(V?.ready),s:sound.state,born});size();L.remove();live=true;if(START!=='shelf'||!V)document.body.classList.add('live');ui();if(!door)wake();
type.then(()=>V?.retype());
/* 始まりの動きが終わり、絵もそろってから、残りの準備 */
if(at0>=0)enterDoor(A[at0],true);
await Promise.all([tail,new Promise(r=>setTimeout(r,rm.matches?0:2500))]);await Promise.race([type,new Promise(r=>setTimeout(r,1500))]);V?.prepare(idle);
