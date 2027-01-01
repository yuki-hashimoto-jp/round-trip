/* レコードプレイヤーと盤。天板が+z、1単位は約31.5cm（ジャケットの1辺） */
import ROOM from './room.js';
export const PX=-.2,DZ=.071;                 // 盤の中心と、マットの上の高さ
const AX=.4,AY=.33,AZ=.128;                  // アームの支点
const W=1.52,HG=1.16,PI=Math.PI;

/* 盤の色。b=光を通さない色、s=煙のような模様の色、t=透け具合 */
export const PRESS={
  virgin:['#9fc6da','#e6f3f8',.8],'dear-wormwood':['#2c4a22','#0c160a',.5],addison:['#c8571a','#f09a4a',.6],'confessions-2':['#4a1b78','#1a0830',.55],
  sos:['#0f3a6e','#5f9bc8',.5],'wasteland-baby':['#0f4a45','#04201e',.5],brat:['#7fc400','#8ace00',.35],lux:['#dcd8cd','#f6f3ea',.2],ruby:['#8a0a12','#2c0206',.5],poppstar:['#b98412','#e6b944',.5],blurryface:['#7c120c','#1a0403',.5],
  'new-dna':['#3fa586','#bdeedd',.7],'oil-of-every-pearls-un-insides':['#6b4a86','#d8c3e6',.6],'espoir-vol-1':['#8c1220','#1c0a3a',.5],'ski-aggu-musik':['#d9c81e','#f4ec7a',.4],'polska-jumpstyle':['#c8203a','#f3efe9',.35]};

export function makePlayer(T,r,tex,cv){
  const sc=new T.Scene(),pl=new T.Group(),disc=new T.Group(),rot=new T.Group(),plat=new T.Group(),arm=new T.Group();sc.add(pl,disc);disc.add(rot);
  const V2=(x,y)=>new T.Vector2(x,y),V3=(x,y,z)=>new T.Vector3(x,y,z);
  let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

  /* 照明 */
  const rb=Uint8Array.from(atob(ROOM),c=>c.charCodeAt(0)),hf=new Uint16Array(rb.length);
  for(let i=0;i<rb.length;i+=4){const e=2**(rb[i+3]-136);for(let k=0;k<3;k++)hf[i+k]=T.DataUtils.toHalfFloat(rb[i+k]*e);hf[i+3]=15360}
  const room=new T.DataTexture(hf,256,128,T.RGBAFormat,T.HalfFloatType);room.mapping=T.EquirectangularReflectionMapping;room.wrapS=T.RepeatWrapping;room.minFilter=T.LinearMipmapLinearFilter;room.magFilter=T.LinearFilter;room.generateMipmaps=true;room.needsUpdate=true;
  sc.environment=new T.PMREMGenerator(r).fromEquirectangular(room).texture;
  const sun=new T.SpotLight(0xfff1e0,5.2,0,.4,1,0);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.radius=4;sun.shadow.bias=-.0006;sun.shadow.normalBias=.004;sc.add(sun,sun.target);

  /* 質感の素 */
  const noise=(n,f)=>{const[c,x]=cv(n),d=x.createImageData(n,n);for(let i=0;i<n*n;i++){const v=f(i%n,i/n|0);d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);const t=tex(c,false);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
  const grain=noise(256,()=>110+rnd()*70);grain.repeat.set(5,5);
  const row=Array.from({length:256},()=>90+rnd()*120),turned=noise(256,(x,y)=>row[y]+rnd()*14);
  const std=o=>new T.MeshStandardMaterial(o),
    top=std({metalness:1,roughness:.42,bumpMap:grain,bumpScale:.35}),
    base=std({color:0x131315,roughness:.72,bumpMap:grain,bumpScale:.6}),
    chrome=std({color:0xe4e5e8,metalness:1,roughness:.13}),satin=std({color:0xc9cbd0,metalness:1,roughness:.32}),
    lathed=std({color:0xd4d5d9,metalness:1,roughness:.3,roughnessMap:turned}),
    black=std({color:0x1a1a1c,metalness:.6,roughness:.42}),rubber=std({color:0x17171a,roughness:.88}),
    accent=std({roughness:.35});
  const add=(g,m,x=0,y=0,z=0,o=pl)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;o.add(q);return q},
    cyl=(a,b,h,s=64)=>new T.CylinderGeometry(a,b,h,s).rotateX(PI/2),along=(a,b,h,s=40)=>new T.CylinderGeometry(a,b,h,s);
  /* ろくろ。角は少しだけ丸めて光を拾わせる */
  const lathe=(P,seg=96,e=.0012)=>{const q=[];P.forEach((p,i)=>{const a=P[i-1],b=P[i+1];if(!a||!b)return q.push(V2(...p));for(const n of[a,b]){const l=Math.hypot(n[0]-p[0],n[1]-p[1]),k=Math.min(e/l,.45);q.push(V2(p[0]+(n[0]-p[0])*k,p[1]+(n[1]-p[1])*k))}});return new T.LatheGeometry(q,seg).rotateX(PI/2)};
  const knurl=(R,h,n)=>{const g=new T.CylinderGeometry(R,R,h,n*2),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.round(Math.atan2(p.getX(i),p.getZ(i))/(PI/n)),k=a&1?.955:1;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}const f=g.toNonIndexed();f.computeVertexNormals();return f};
  const rr=(w,h,q)=>{const s=new T.Shape(),x=w/2,y=h/2;s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.absarc(x-q,-y+q,q,-PI/2,0);s.lineTo(x,y-q);s.absarc(x-q,y-q,q,0,PI/2);s.lineTo(-x+q,y);s.absarc(-x+q,y-q,q,PI/2,PI);s.lineTo(-x,-y+q);s.absarc(-x+q,-y+q,q,PI,PI*1.5);return s};
  const slab=(w,h,q,d,v)=>new T.ExtrudeGeometry(rr(w-2*v,h-2*v,Math.max(.001,q-v)),{depth:d-2*v,bevelSize:v,bevelThickness:v,bevelSegments:4,curveSegments:14}).translate(0,0,v);
  const tube=(P,R,n=60)=>new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>V3(...p))),n,R,16);

  /* 本体 */
  add(slab(W,HG,.045,.042,.007),top,0,0,-.042);add(slab(W-.012,HG-.012,.04,.095,.008),base,0,0,-.139);
  for(const[x,y]of[[-.64,-.46],[.64,-.46],[-.64,.46],[.64,.46]])add(cyl(.075,.068,.05),rubber,x,y,-.16);
  /* 印刷 */
  {const[c,x]=cv(1536,1172),X=v=>(v/W+.5)*1536,Y=v=>(.5-v/HG)*1172;x.fillStyle=x.strokeStyle='rgba(12,12,14,.82)';x.lineWidth=2;x.textAlign='center';x.font='500 17px Arial,sans-serif';
   for(let i=-8;i<=8;i++){const y=Y(-.31+i*.0225),l=i%4?9:20;x.fillRect(X(.7),y-1,l,2);if(!(i%4))x.fillText(i?(i>0?'−':'+')+Math.abs(i):'0',X(.7)+36,y+6)}
   x.fillText('pitch adj.',X(.665),Y(-.535));x.fillText('start · stop',X(-.672),Y(-.565)+4);x.fillText('33',X(-.565),Y(-.545)-0);x.fillText('45',X(-.505),Y(-.545));x.font='500 19px Arial,sans-serif';x.fillText('DIRECT DRIVE  33⅓ · 45',X(.42),Y(-.535));
   const m=add(new T.PlaneGeometry(W,HG),new T.MeshStandardMaterial({map:tex(c),transparent:true,roughness:.6,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),0,0,.0006);m.castShadow=false}
  /* 左の操作まわり */
  add(slab(.115,.075,.008,.014,.003),black,-.672,-.505,-.002);add(slab(.098,.058,.006,.012,.003),satin,-.672,-.505,.008);
  for(const x of[-.565,-.505])add(slab(.036,.026,.004,.012,.002),satin,x,-.512,-.002);
  add(cyl(.047,.047,.012),black,-.706,-.3,.004);add(knurl(.041,.034,36).rotateX(PI/2),satin,-.706,-.3,.02);
  const glow=add(new T.CircleGeometry(.012,24),new T.MeshBasicMaterial({color:0xff4a2a}),-.706,-.3,.0375);glow.castShadow=false;
  /* 左奥のアダプター */
  add(new T.TorusGeometry(.066,.004,12,60),satin,-.665,.485,.001);add(cyl(.062,.062,.002),black,-.665,.485,.001);add(lathe([[0,0],[.057,0],[.057,.013],[.05,.018],[.012,.018],[.012,.006],[0,.006]],64),lathed,-.665,.485,.002);
  /* 速さのつまみ */
  add(slab(.05,.44,.006,.004,.0015),black,.655,-.31,-.001);add(slab(.01,.4,.004,.003,.001),std({color:0x020203,roughness:1}),.655,-.31,.0015);
  add(slab(.044,.062,.005,.026,.004),black,.655,-.31,.004);add(new T.BoxGeometry(.044,.004,.001),satin,.655,-.31,.0305);
  /* ねじ */
  for(const[x,y]of[[.72,.54],[.72,-.545],[-.735,.38]]){add(cyl(.009,.009,.003,24),satin,x,y,.0015);add(new T.BoxGeometry(.014,.0022,.0006),black,x,y,.0032).rotation.z=x*9}

  /* 皿: ふちの点々も本物と同じく4段 */
  plat.position.set(PX,0,0);pl.add(plat);
  add(cyl(.531,.531,.004,128),std({color:0x050506,roughness:.9}),PX,0,.001);
  add(lathe([[0,.006],[.5,.006],[.519,.006],[.519,.012],[.524,.014],[.524,.018],[.514,.05],[.514,.054],[.508,.058],[.494,.058],[.494,.05],[0,.05]],160),lathed,0,0,0,plat);
  {const[c,x]=cv(1024,96);x.fillStyle='#0c0c0e';x.fillRect(0,0,1024,96);[[16,6.4],[40,7.4],[64,6.4],[84,5]].forEach(([y,q],k)=>{const n=[32,32,32,32][k];for(let i=0;i<n;i++){const X=(i+(k&1)*.5)*1024/n,G=x.createRadialGradient(X-1.5,y-2,0,X,y,q);G.addColorStop(0,'#fff');G.addColorStop(.7,'#d8d8dc');G.addColorStop(1,'#66666a');x.fillStyle=G;x.beginPath();x.arc(X,y,q,0,7);x.fill()}});
   const m=tex(c),n=tex(c,false);for(const t of[m,n]){t.wrapS=T.RepeatWrapping;t.repeat.x=6}
   const g=new T.CylinderGeometry(.5146,.5242,.0315,160,1,true).rotateX(PI/2);const q=add(g,std({map:m,metalnessMap:n,metalness:1,roughness:.26,bumpMap:n,bumpScale:1.2}),0,0,.034,plat);q.castShadow=false}
  /* ゴムのマット */
  {const P=[[.492,.05],[.492,.0665],[.489,.068],[.474,.068]];for(let R=.468;R>.19;R-=.0145)P.push([R,.068],[R-.0022,.0652],[R-.0062,.0652],[R-.0084,.068]);P.push([.176,.068],[.172,.064],[0,.064]);add(lathe(P,128,.0006),rubber,0,0,0,plat)}
  add(lathe([[.0108,.05],[.0108,.092],[.0085,.099],[.004,.1025],[0,.103]],32),chrome,0,0,0,plat);

  /* アームの台 */
  add(cyl(.152,.152,.003,96),black,AX,AY,.0015);add(lathe([[.15,0],[.15,.007],[.146,.01],[.128,.01],[.126,.004]],96),satin,AX,AY,0);
  add(lathe([[.112,0],[.112,.022],[.106,.028],[.07,.028],[.07,.05],[.064,.055],[.05,.055]],80),lathed,AX,AY,0);
  add(knurl(.104,.012,70).rotateX(PI/2),black,AX,AY,.03);add(cyl(.046,.05,.05),black,AX,AY,.072);
  add(cyl(.03,.034,.05),satin,AX+.135,AY-.02,.027);add(knurl(.027,.02,26).rotateX(PI/2),black,AX+.135,AY-.02,.062);
  add(cyl(.011,.013,.07,24),satin,AX+.11,AY-.115,.035);add(tube([[AX+.11,AY-.115,.068],[AX+.135,AY-.16,.074],[AX+.15,AY-.24,.066]],.0052,20),chrome);add(new T.SphereGeometry(.0085,20,14),black,AX+.15,AY-.24,.066);
  /* アーム受け */
  const RX=.494,RY=-.05;add(cyl(.013,.015,.1,24),satin,RX,RY,.05);add(slab(.05,.02,.004,.012,.002),black,RX,RY,.098);for(const s of[-1,1])add(slab(.007,.02,.002,.026,.001),black,RX+s*.0215,RY,.106);

  /* アーム本体。針先が(0,-.73) */
  arm.position.set(AX,AY,AZ);arm.rotation.order='ZXY';pl.add(arm);
  const HA=.384,ex=.176*Math.sin(HA),ey=-.73+.176*Math.cos(HA);
  add(tube([[0,.06,0],[0,-.04,0],[.018,-.14,0],[.062,-.27,0],[.094,-.385,0],[.095,-.48,0],[ex,ey,0]],.0128,90),chrome,0,0,0,arm);
  add(slab(.118,.034,.008,.03,.003),satin,0,0,-.015,arm);for(const s of[-1,1]){const y=add(slab(.014,.075,.006,.062,.003),satin,s*.056,0,-.045,arm);const b=add(along(.012,.012,.006,24).rotateZ(PI/2),black,s*.066,0,0,arm);b.castShadow=false}
  add(along(.018,.018,.05),satin,0,-.04,0,arm);add(along(.0105,.0105,.2),satin,0,.14,0,arm);
  add(knurl(.0465,.017,44),black,0,.1,0,arm);
  const cw=lathe([[.0,-.042],[.04,-.042],[.0455,-.037],[.0455,.02],[.041,.024],[.041,.03],[.0455,.034],[.0455,.044],[.04,.05],[.0,.05]],72).rotateX(-PI/2);add(cw,satin,0,.165,0,arm);
  {const[c,x]=cv(512,32);x.fillStyle='#e8e8ea';x.fillRect(0,0,512,32);x.fillStyle='#111';x.font='700 15px Arial';x.textAlign='center';for(let i=0;i<40;i++)x.fillRect(i*12.8,18,1.6,i%5?7:13);for(let i=0;i<8;i++)x.fillText(i%4,i*64,14);add(new T.CylinderGeometry(.0461,.0461,.014,72,1,true),std({map:tex(c),roughness:.4,metalness:.3}),0,.1175,0,arm)}
  const hd=new T.Group();hd.position.set(0,-.73,0);hd.rotation.z=-HA;arm.add(hd);
  add(knurl(.0172,.03,24),satin,0,.158,0,hd);add(along(.0145,.0145,.02),black,0,.135,0,hd);
  {const s=new T.Shape();s.moveTo(-.014,.13);s.lineTo(.014,.13);s.lineTo(.0275,.085);s.lineTo(.0275,-.03);s.quadraticCurveTo(.0275,-.036,.0215,-.036);s.lineTo(-.0215,-.036);s.quadraticCurveTo(-.0275,-.036,-.0275,-.03);s.lineTo(-.0275,.085);s.closePath();
   for(const[y,q]of[[.098,.007],[.074,.009],[.049,.009]]){const o=new T.Path();o.absarc(0,y,q,0,PI*2,true);s.holes.push(o)}
   add(new T.ExtrudeGeometry(s,{depth:.007,bevelSize:.0018,bevelThickness:.0018,bevelSegments:2,curveSegments:16}),black,0,0,-.007,hd)}
  for(const x of[-.016,.016]){add(cyl(.0052,.0052,.005,20),chrome,x,.014,.004,hd)}
  add(slab(.043,.062,.004,.021,.002),accent,0,.012,-.031,hd);add(slab(.036,.034,.004,.012,.002),black,0,-.006,-.041,hd);
  const cl=add(along(.0012,.0012,.026,10),chrome,0,-.004,-.0465,hd);cl.rotation.x=.2;add(new T.ConeGeometry(.0018,.007,10).rotateX(-PI/2),chrome,0,0,-.0497,hd);
  add(tube([[.026,-.018,-.003],[.05,-.024,-.004],[.072,-.032,.004],[.082,-.036,.014]],.0026,20),chrome,0,0,0,hd);

  /* 下に落ちる影 */
  {const[c,x]=cv(512,400);x.filter='blur(26px)';x.fillStyle='#000';x.fillRect(75,75,362,250);x.filter='blur(9px)';x.fillRect(82,84,348,232);
   const m=add(new T.PlaneGeometry(2.15,1.72),new T.MeshBasicMaterial({map:tex(c),transparent:true,opacity:.8,depthWrite:false}),.02,-.05,-.186);m.castShadow=m.receiveShadow=false;m.renderOrder=-1;m.raycast=()=>{};pl.u=m.material}

  /* 机に落ちる影（机そのものは見せない） */
  const desk=new T.Mesh(new T.PlaneGeometry(9,7),new T.ShadowMaterial({opacity:.34}));desk.position.z=-.188;desk.receiveShadow=true;desk.raycast=()=>{};pl.add(desk);

  /* 飾り台: 本体と同じ金属の台に、溝を切って立てる。原点は机の面 */
  const stand=new T.Group();sc.add(stand);
  add(slab(.62,.2,.02,.016,.004),base,0,0,0,stand);add(slab(.64,.215,.026,.058,.007),top,0,0,.014,stand);
  add(slab(.6,.062,.006,.002,.0008),std({color:0x030304,roughness:1}),0,.022,.0712,stand);
  {const[c,x]=cv(768,64);x.fillStyle='rgba(8,8,10,.8)';x.font='600 34px Arial,sans-serif';x.textAlign='center';x.letterSpacing='9px';x.fillText('NOW PLAYING',384,44);
   const m=add(new T.PlaneGeometry(.42,.035).rotateX(PI/2),new T.MeshStandardMaterial({map:tex(c),transparent:true,roughness:.6,depthWrite:false}),0,-.1082,.043,stand);m.castShadow=false}
  /* 立体のジャケット: 厚紙の箱、背表紙、少しふくらんだ表紙、右からのぞく内袋 */
  const jk=new T.Group(),TH=.036,lit={value:0};sc.add(jk);
  const card=std({roughness:.6}),paper=std({color:0xe9e5da,roughness:.85,bumpMap:grain,bumpScale:.3});
  add(slab(1,1,.007,TH,.006),card,0,0,-TH/2,jk);const inner=add(slab(.965,.965,.006,.009,.002),paper,.055,0,-.0045,jk);
  const fg=new T.PlaneGeometry(.99,.99,20,20),fp=fg.attributes.position;for(let i=0;i<fp.count;i++){const x=fp.getX(i)*2,y=fp.getY(i)*2;fp.setZ(i,.006*(1-x*x)*(1-y*y))}fg.computeVertexNormals();
  const fm=new T.MeshPhysicalMaterial({roughness:.7,specularIntensity:.35,clearcoat:.22,clearcoatRoughness:.2,envMapIntensity:.55,bumpMap:grain,bumpScale:.05});
  /* 棚から続く平らな見え方(0)から、照明の当たった見え方(1)へ */
  fm.onBeforeCompile=o=>{o.uniforms.lit=lit;o.fragmentShader=o.fragmentShader.replace('void main() {','uniform float lit;void main() {').replace('#include <opaque_fragment>','outgoingLight=mix(diffuseColor.rgb*.97,outgoingLight*.5+diffuseColor.rgb*.2,lit);\n#include <opaque_fragment>')};
  const front=add(fg,fm,0,0,TH/2+.0006,jk);front.castShadow=false;
  const sm=std({roughness:.55}),spine=add(new T.PlaneGeometry(.98,TH*.72).rotateZ(PI/2).rotateY(-PI/2),sm,-.5006,0,0,jk);spine.castShadow=false;jk.visible=stand.visible=false;

  /* 盤 */
  const nz=(()=>{const w=128,h=512,d=new Uint8Array(w*h);for(let y=0;y<h;y++){const n=[6,11,17][y%3],c=Array.from({length:n},rnd),b=rnd();for(let x=0;x<w;x++){const f=x/w*n,i=f|0,k=f-i,s=k*k*(3-2*k);d[y*w+x]=255*(.45*b+.55*(c[i]*(1-s)+c[(i+1)%n]*s))}}const t=new T.DataTexture(d,w,h,T.RedFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t})();
  const uni={room:{value:room},nz:{value:nz},trk:{value:null},cb:{value:new T.Color()},cs:{value:new T.Color()},tr:{value:0},ry:{value:0},ex:{value:1}};
  const vinyl=new T.ShaderMaterial({uniforms:uni,vertexShader:`varying vec3 vP,vN,vW,vL;void main(){vP=position;vL=normal;vN=mat3(modelMatrix)*normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 vP,vN,vW,vL;uniform sampler2D room,nz,trk;uniform vec3 cb,cs;uniform float tr,ry,ex;uniform mat4 modelMatrix;
  vec3 env(vec3 d,float l){float c=cos(ry),s=sin(ry);d=vec3(c*d.x+s*d.z,d.y,c*d.z-s*d.x);return textureLod(room,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5),l).rgb;}
  float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
  void main(){
    float r=length(vP.xy),a=atan(vP.y,vP.x)*.15915494;vec3 V=normalize(cameraPosition-vW),N=normalize(vN);
    vec3 R=normalize(mat3(modelMatrix)*vec3(vP.xy/r,0.));float flatA=smoothstep(.9,.99,abs(vL.z));
    vec2 k=texture2D(trk,vec2((r-.158)/.312,.5)).rg;float area=flatA*smoothstep(.193,.196,r)*(1.-smoothstep(.4615,.464,r)),g=area*(1.-k.g*.85);
    float n1=texture2D(nz,vec2(a,r*7.)).r,n2=texture2D(nz,vec2(a*2.+.3,r*31.)).r;
    float f=r*620.,ln=mix(.5+.5*sin(f*6.2831853),.5,smoothstep(.2,.55,fwidth(f)));
    float loud=clamp(k.r+(n1-.5)*.5+(n2-.5)*.3,0.,1.),sp=mix(5.5,1.7,loud);
    vec3 st=vec3(0.);float ws=0.;
    for(int i=0;i<13;i++){float q=(float(i)-6.)/6.*1.02,w=exp(-q*q*sp);vec3 n=N*cos(q)+R*sin(q);float nv=max(dot(n,V),0.);w*=smoothstep(0.,.15,nv);st+=max(env(reflect(-V,n),3.2)-.32,0.)*w*(.045+.5*pow(1.-nv,5.));ws+=w;}
    st/=max(ws,.001);st=st/(1.+dot(st,vec3(.33))*1.1);st*=mix(.62,1.25,loud)*mix(.7,1.3,ln);
    float nv=max(dot(N,V),0.),F=.042+.958*pow(1.-nv,5.);vec3 gl=env(reflect(-V,N),.6+k.g)*F;
    vec2 sq=vP.xy+.09*vec2(vn(vP.xy*5.),vn(vP.yx*5.+9.));float sm=vn(sq*6.)*.5+vn(sq*13.+3.)*.3+vn(sq*29.)*.2;
    vec3 c=mix(cb,cs,smoothstep(.38,.68,sm)*min(1.,tr*1.4));
    vec3 irr=env(N,6.)*.8+env(normalize(N+R*.8),5.)*.3;float lit=mix(1.,mix(.72,1.,ln)*mix(.86,1.08,loud),g);
    vec3 o=c*irr*lit*.5;
    o+=mix(gl,gl*.34+st,g);
    vec2 cp=vP.xy*150.,id=floor(cp);float h=hs(id),du=step(.9935,h)*(1.-smoothstep(.04,.13+.1*hs(id+3.),length(fract(cp)-.3-.4*vec2(hs(id+1.),hs(id+2.)))));o+=du*.07*flatA;
    gl_FragColor=vec4(o*ex,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
  const q0=.0036,body=new T.Mesh(lathe([[.0113,-q0],[.158,-q0],[.166,-q0+.0008],[.466,-q0+.0008],[.472,-q0],[.476,-.0012],[.476,.0012],[.472,q0],[.466,q0-.0008],[.166,q0-.0008],[.158,q0],[.0113,q0],[.0113,-q0]],224,.0008),vinyl);body.castShadow=true;rot.add(body);
  const lm=std({color:0xd2d0cc,roughness:.62,bumpMap:grain,bumpScale:.12}),lab=new T.Mesh(new T.RingGeometry(.0113,.1575,96,1),lm);lab.position.z=q0+.0004;lab.receiveShadow=true;rot.add(lab);
  {const m=std({roughness:.6});for(const R of[.047,.108]){const g=new T.Mesh(new T.TorusGeometry(R,.0011,8,90),lm.clone());g.scale.z=.5;g.position.z=q0+.0001;g.material.color.setScalar(.6);g.material.bumpMap=null;g.u=1;rot.add(g)}}
  const sh=new T.Mesh(new T.RingGeometry(.158,.4755,128,1),new T.ShadowMaterial({opacity:.62}));sh.position.z=q0+.0006;sh.receiveShadow=true;disc.add(sh);
  const rings=rot.children.filter(m=>m.u);

  /* ラベル。会社のロゴは作らず、作品の名前だけ */
  const L=new Map(),lum=c=>c.r*.3+c.g*.59+c.b*.11;
  function label(a,i){if(L.has(a))return L.get(a);
    const[c,x]=cv(640),col=new T.Color(a.c),F='"Zen Kaku Gothic New",Arial,sans-serif',st=i%3,paper=st===1?'#ece6d6':a.c,ink=st===1?'#17161a':lum(col)>.2?'#111113':'#f4f1e8';
    x.fillStyle=paper;x.fillRect(0,0,640,640);x.fillStyle=ink;x.strokeStyle=ink;x.textAlign='center';
    if(st===1){x.save();x.beginPath();x.rect(0,0,640,236);x.clip();x.drawImage(a.im,0,-150,640,640);x.restore();x.fillRect(0,236,640,3)}
    if(st===2){x.lineWidth=3;for(const R of[300,290]){x.beginPath();x.arc(320,320,R,0,7);x.stroke()}}
    if(st===0){x.lineWidth=2;x.fillRect(60,262,520,2)}
    const fit=(s,y,w,z,b)=>{x.font=`${b} ${z}px ${F}`;const m=x.measureText(s).width;if(m>w)x.font=`${b} ${z*w/m}px ${F}`;x.fillText(s,320,y)};
    if(st!==1){fit(a.t,196,400,64,900);fit(a.a,242,400,38,500)}else{fit(a.t,452,470,58,900);fit(a.a,498,420,36,500)}
    x.font=`900 44px ${F}`;x.fillText('A',118,336);x.font=`500 28px ${F}`;x.fillText('SIDE',118,294);x.fillText('33⅓',518,312);x.fillText('STEREO',518,346);
    fit(st===1?`${a.ci}`:a.ci,st===1?536:470,400,28,500);fit(`${a.y}`,st===1?568:502,300,28,500);
    /* 紙のむらと縁の影 */
    const G=x.createRadialGradient(320,320,250,320,320,320);G.addColorStop(0,'#0000');G.addColorStop(1,'#0004');x.fillStyle=G;x.fillRect(0,0,640,640);
    /* 曲の切れ目と音の大きさ */
    let s=i*977+13;const R=()=>(s=(s*16807)%2147483647)/2147483647,n=Math.max(3,Math.min(7,Math.round(a.n/2))),d=new Uint8Array(1024*4),cut=[0];for(let j=1;j<n;j++)cut.push(j/n+(R()-.5)*.35/n);cut.push(1);
    const lv=cut.map(()=>.25+R()*.6);let w=.5;for(let j=0;j<1024;j++){const f=(j/1023*.312+.158-.195)/(.462-.195);let q=0;while(q<n-1&&f>cut[q+1])q++;const e=Math.min(...cut.slice(1,-1).map(v=>Math.abs(f-v)));w+=(R()-.5)*.22;w=Math.min(1,Math.max(0,w+(.5-w)*.05));d[j*4]=255*Math.min(1,Math.max(0,lv[q]+(w-.5)*.55));d[j*4+1]=e<.0055?255:0;d[j*4+3]=255}
    const k=new T.DataTexture(d,1024,1);k.minFilter=k.magFilter=T.LinearFilter;k.needsUpdate=true;const o={map:tex(c),trk:k,ring:new T.Color(paper)};{const[c,x]=cv(1024,28);x.fillStyle=a.c;x.fillRect(0,0,1024,28);x.fillStyle=ink===paper?'#111':lum(col)>.2?'#111113':'#f4f1e8';x.font=`700 19px ${F}`;x.textAlign='left';x.fillText(a.a,28,21);x.textAlign='right';x.fillText(a.t,996,21);o.spine=tex(c)}
    r.initTexture(o.map);L.set(a,o);return o}

  let now=null;const K=new T.Color();
  return{sc,pl,disc,arm,top,stand,jk,
    /* ジャケットの絵、照明の当たり具合、厚みの出かた */
    cover(map,k){if(fm.map!==map){const first=!fm.map;fm.map=map;if(first)fm.needsUpdate=true}lit.value=k;jk.scale.z=jk.scale.x*(.6+.4*k);inner.position.x=.017+.0155*k},
    set(a,i){if(now===a)return;now=a;const o=label(a,i),p=PRESS[a.k]||['#050506','#050506',0];lm.map=o.map;lm.needsUpdate=true;sm.map=o.spine;sm.needsUpdate=true;card.color.set(a.c).multiplyScalar(.9);rings.forEach(g=>g.material.color.copy(o.ring).multiplyScalar(.75));uni.trk.value=o.trk;uni.cb.value.set(p[0]);uni.cs.value.set(p[1]);uni.tr.value=p[2];
      top.color.set(a.c);const l=lum(top.color);top.color.lerp(K.setScalar(l),.34).lerp(K.set(0xb4b5b9),.3).multiplyScalar(.8);accent.color.set(a.c)},
    /* spin: 回った角度、lift: 針の高さ 0-1、yaw: アームの向き */
    pose(spin,lift,yaw,on){rot.rotation.z=-spin;plat.rotation.z=-spin;disc.rotateX(on*Math.sin(spin)*.0016);disc.rotateY(on*Math.cos(spin)*.0011);arm.rotation.set(-.062*lift+.0012*on*Math.sin(spin),0,yaw)},
    light(k){pl.updateMatrixWorld();sun.target.position.copy(pl.position).add(V3(-.22,.1,0).multiplyScalar(k));sun.position.copy(pl.position).add(V3(-1.5,3.1,1.9).multiplyScalar(k*1.3));sun.shadow.camera.near=2.5*k;sun.shadow.camera.far=8*k},
    turn(a){sc.environmentRotation.set(0,a,0);uni.ry.value=a}}
}
