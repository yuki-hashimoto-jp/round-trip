/* 歌手ページの最後の「次の旅先」。最後の盤からさらに下へ送ると、盤の粒が地球になり、
   線が次の国へ伸びて、着いた所に次の人が立つ。進み方はスクロールだけで決まり、止めれば止まる。
   engine.js とのつなぎは window.__rest だけ(盤が隠れている間、元の絵を描くのを休ませる) */
import * as T from '../three.module.min.js';
import {ROUTE} from './route.js';
const SITE=new URL('../',import.meta.url),$=s=>document.querySelector(s),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+(b-a)*k,sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},rad=Math.PI/180;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,root=document.documentElement;
const slug=location.pathname.split('/').at(-2),at=ROUTE.findIndex(r=>r.s===slug),A=ROUTE[at],B=ROUTE[(at+1)%ROUTE.length];
const LONG=2.1; // 何画面ぶん送ると着くか
const JA={'New Zealand':'ニュージーランド','United States':'アメリカ','Brazil':'ブラジル','Ireland':'アイルランド','United Kingdom':'イギリス','Spain':'スペイン','Netherlands':'オランダ','Germany':'ドイツ','South Korea':'韓国','France':'フランス','Poland':'ポーランド','Japan':'日本'};
const vec=([la,lo])=>[Math.cos(la*rad)*Math.sin(lo*rad),Math.sin(la*rad),Math.cos(la*rad)*Math.cos(lo*rad)],va=vec(A.at),vb=vec(B.at),ang=Math.acos(clamp(va[0]*vb[0]+va[1]*vb[1]+va[2]*vb[2],-1,1));
const along=t=>{if(ang<1e-4)return vb;const a=Math.sin((1-t)*ang)/Math.sin(ang),b=Math.sin(t*ang)/Math.sin(ang);return va.map((v,i)=>v*a+vb[i]*b)};
function words(){const km=ang*6371,far=Math.round(km/10)*10,d=(B.at[1]-A.at[1])*rad,y=Math.sin(d)*Math.cos(B.at[0]*rad),x=Math.cos(A.at[0]*rad)*Math.sin(B.at[0]*rad)-Math.sin(A.at[0]*rad)*Math.cos(B.at[0]*rad)*Math.cos(d);
 const w=['北','北東','東','南東','南','南西','西','北西'][Math.round((Math.atan2(y,x)/rad+360)/45)%8],n=far.toLocaleString('en-US'),same=A.co===B.co,end=at===ROUTE.length-1?'これで一周です。':'';
 return km<30?['同じ街にいます。'+end,'会いに行く']:[(same?`${JA[A.co]}の中を${w}へ約${n}km。`:`${JA[A.co]}から${w}へ約${n}km。`)+end,same?'次の街へ向かう':`${JA[B.co]}へ向かう`]}

const [say,cta]=words(),css=document.createElement('style');
css.textContent=`
#nx,#nl{position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;pointer-events:none;display:none}
.trip #nx,.trip #nl{display:block}
.trip #gl{opacity:var(--old)}.trip main article{opacity:var(--old)!important}.trip main article h2{opacity:1!important}.trip.far main article{visibility:hidden!important}
#nt{position:fixed;left:var(--gut);bottom:max(104px,13vh);width:min(37vw,470px);visibility:hidden;opacity:0}
#nt h2{font-size:clamp(40px,7vw,112px);overflow-wrap:normal}#nt.l h2{font-size:clamp(36px,5vw,80px)}#nt p{margin-top:18px}#nt .y{margin:0 0 8px}
#nt div{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;margin-top:26px}
#nt .go{display:inline-flex;align-items:center;gap:10px;min-height:54px;padding:0 26px;border-radius:99px;background:var(--ink);color:#111114;font-weight:500;text-decoration:none}
#nt .back{margin:0;min-height:44px}
@media(max-width:759px){#nt{right:var(--gut);width:auto;bottom:84px}#nt h2{font-size:clamp(44px,15vw,72px)}#nt.l h2{font-size:clamp(36px,10.5vw,52px)}#nt p{margin-top:8px}#nt .y{margin:0 0 4px}#nt div{margin-top:16px}#nt .go{min-height:50px;padding:0 22px}}
.flat #nt{position:static;visibility:visible;opacity:1;width:auto;padding:40px var(--gut)}`;
document.head.append(css);
const tx=document.createElement('section');tx.id='nt';if(B.a.length>12)tx.className='l';tx.setAttribute('aria-label','次の旅先');
tx.innerHTML='<p class="y" lang="en"></p><h2 translate="no"></h2><p></p><div><a class="go"></a><a class="back" href="../../index.html"><span>レコードの棚へ</span></a></div>';
tx.children[0].textContent=`Next stop, ${B.co==='United States'||B.co==='United Kingdom'||B.co==='Netherlands'?'the '+B.co:B.co}`;tx.children[1].textContent=B.a;tx.children[2].textContent=say;
const goB=tx.querySelector('.go');goB.href=`../${B.s}/index.html`;goB.append(cta);goB.insertAdjacentHTML('beforeend','<svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 10h12m-5-5 5 5-5 5"/></svg>');
// 戻る先の名前。集合写真から来たときは集合写真、棚に重ねて開いたときは開いていたレコード
let to='レコードの棚へ';try{if(parent!==self)to=parent.INSITE?'集合写真へ':parent.document.getElementById('door')?'レコードに戻る':to}catch{}
document.querySelectorAll('.back span').forEach(e=>e.textContent=to);tx.querySelector('.back span').textContent=to;
/* 次の人が立ったら(または、ボタンに触れたら)、次のページの大きいデータを先に読んでおく */
let warmed=false;const warm=()=>{if(warmed)return;warmed=true;for(const f of['index.html','engine.js','data.js','data.bin'])fetch(new URL(`singers/${B.s}/${f}`,SITE),{priority:'low'}).catch(()=>{})};goB.addEventListener('pointerenter',warm);goB.addEventListener('focus',warm);
const more=document.createElement('div');more.style.height=LONG*100+'vh';$('#m').after(more,tx);
if(!root.classList.contains('flat'))start();

async function start(){
const cv=document.createElement('canvas'),lc=document.createElement('canvas'),gl=$('#gl');cv.id='nx';lc.id='nl';gl.after(cv,lc);const g2=lc.getContext('2d');
const phone=matchMedia('(pointer:coarse)').matches,N=phone?24000:48000;
let R,ok=false,loading=false,sc,U,grains,fig,dust,sea,W=0,H=0,wide,D=1,q=0,out=0,leaving=0,t=0,last=0,raf=0,art=null,c0=null,figs={};
const begin=()=>$('#m').offsetHeight-innerHeight,goal=()=>clamp((scrollY-begin())/(innerHeight*LONG));

/* 必要になった時(最後の1つ前の場面まで来た時)に読む */
async function load(){if(loading)return;loading=true;
 R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;sc=new T.Scene();
 const land=await(await fetch(new URL('land.json',SITE))).json(),n=land.length/2,M=Math.max(N,n),dir=new Float32Array(M*3),rnd=new Float32Array(M*4);
 for(let i=0;i<M;i++){const j=i%n;dir.set(vec([land[j*2+1]/10,land[j*2]/10]),i*3);for(let k=0;k<3;k++)rnd[i*4+k]=Math.random();rnd[i*4+3]=i<n?1:0}
 U={vp:{value:new T.Vector2()},dpr:{value:1},c:{value:new T.Vector2()},R:{value:1},rot:{value:new T.Matrix3()},g:{value:0},wide:{value:1},ds:{value:3},dot:{value:4},pin:{value:new T.Vector2()},S:{value:1},F:{value:0},yaw:{value:0},tall:{value:B.h},t:{value:0},al:{value:1}};
 const head='uniform vec2 vp,c,pin;uniform float dpr,R,g,wide,S,F,yaw,tall,t,al;',mask='float mask(){vec2 f=gl_FragCoord.xy/dpr;return wide>.5?smoothstep(.33,.52,f.x/vp.x)*smoothstep(70.,200.,f.y):smoothstep(.36,.54,f.y/vp.y);}',
  place='vec4 place(vec2 p,float z){return vec4(p.x/vp.x*2.-1.,1.-p.y/vp.y*2.,z,1.);}';
 const gg=new T.BufferGeometry();gg.setAttribute('position',new T.BufferAttribute(dir,3));gg.setAttribute('r',new T.BufferAttribute(rnd,4));gg.setAttribute('s',new T.BufferAttribute(new Float32Array(M*2),2));gg.setAttribute('k',new T.BufferAttribute(new Uint8Array(M*3),3,true));
 const mk=(o,vs,fs,x)=>{const m=new T.ShaderMaterial({uniforms:U,vertexShader:head+place+vs,fragmentShader:'precision highp float;'+head+mask+fs,transparent:true,depthTest:false,depthWrite:false,...x}),e=new(o.isPts?T.Points:T.Mesh)(o.g,m);e.frustumCulled=false;e.renderOrder=o.z;sc.add(e);return e};
 sea=mk({g:new T.PlaneGeometry(2,2),z:0},'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  `void main(){vec2 p=vec2(gl_FragCoord.x/dpr,vp.y-gl_FragCoord.y/dpr)-c;float d=length(p)/R,a=smoothstep(.45,1.,g);if(d>1.02)discard;vec3 k=mix(vec3(.088,.125,.185),vec3(.060,.085,.130),smoothstep(0.,.85,d));k=mix(k,vec3(.26,.36,.53),smoothstep(.86,1.,d)*.75);
   float e=1.-smoothstep(0.,1.6,abs(d-1.)*R);gl_FragColor=vec4(mix(k,vec3(.73,.81,.94),e*.8),a*mask()*al*(1.-smoothstep(R-.5,R+1.,d*R)));}`);
 grains=mk({g:gg,z:1,isPts:1},`attribute vec4 r;attribute vec2 s;attribute vec3 k;uniform mat3 rot;uniform float ds,dot;varying vec4 C;varying float K;
  void main(){float h=clamp(g*1.7-r.x*.7,0.,1.);h=h*h*(3.-2.*h);vec3 d=rot*position;vec2 b=c+vec2(d.x,-d.y)*R,p=mix(s,b,h);float e=sin(h*3.1416);p+=vec2(cos(r.y*6.283+h*5.),sin(r.y*6.283+h*5.))*e*(14.+110.*r.z*r.z);
   float on=mix(1.,smoothstep(0.,.22,d.z)*(.45+.5*d.z)*r.w,h);K=h;C=vec4(mix(k,vec3(.87,.91,.97),h),on*al);gl_Position=place(p,0.);gl_PointSize=max(1.,mix(ds,dot,h)*(1.+.5*e*r.z))*dpr;if(on<.01)gl_Position=vec4(2.,2.,2.,1.);}`,
  'varying vec4 C;varying float K;void main(){float d=length(gl_PointCoord-.5)*2.,a=mix(1.,1.-smoothstep(.72,1.,d),min(1.,K*6.));gl_FragColor=vec4(C.rgb,C.a*a*mix(1.,mask(),K));}');
 ok=true;figure(mk).catch(e=>console.warn(e))}

/* 次の人の姿。集合写真と同じデータ(artists/app.js の read と同じ詰め方) */
async function figure(mk){const r=await fetch(new URL(`artists/f/${B.s}.bin`,SITE)),buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),h=new DataView(buf),n=h.getUint32(0,true),m=h.getUint32(4,true),o4=[8,12,16,20].map(i=>h.getFloat32(i,true)),b=new Uint8Array(buf);let o=24;
 const P=new Float32Array(n*3),Q=new Int8Array(n*4),C=new Uint8Array(n*4),I=new Uint32Array(m);
 for(let j=0;j<3;j++){let p=0;for(let i=0;i<n;i++){p=(p+(b[o+i]|b[o+n+i]<<8))&65535;P[i*3+j]=o4[j]+p/65535*o4[3]}o+=n*2}
 for(let j=0;j<3;j++){let p=0;for(let i=0;i<n;i++){p=(p+b[o+i])&255;Q[i*4+j]=p}o+=n}for(let j=0;j<4;j++){let p=0;for(let i=0;i<n;i++){p=(p+b[o+i])&255;C[i*4+j]=j===3?p*255:p}o+=n}
 let p=0;for(let i=0;i<m;i++){const z=b[o+i]|b[o+m+i]<<8|b[o+m*2+i]<<16|b[o+m*3+i]<<24;p+=(z>>>1)^-(z&1);I[i]=p}
 const geo=()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('nor',new T.BufferAttribute(Q,4,true));g.setAttribute('col',new T.BufferAttribute(C,4,true));return g},g=geo();g.setIndex(new T.BufferAttribute(I,1));
 const body=`attribute vec3 nor;attribute vec4 col;varying vec3 vC,vN,vR;
  vec3 turn(vec3 p){float a=cos(yaw),s=sin(yaw);return vec3(p.x*a+p.z*s,p.y,p.z*a-p.x*s);}float h1(float x){return fract(sin(x*12.9898)*43758.5453);}
  vec4 stand(vec3 p){vec3 w=turn(p);return place(pin+vec2(w.x,-w.y-w.z*-.06)*S,-w.z*.3);}`;
 const shade=`varying vec3 vC,vN,vR;vec3 lit(vec3 n){vec3 L=normalize(vec3(-.55,.7,.75));float d=max(0.,dot(n,L)),r=pow(1.-max(0.,n.z),2.5),s=pow(max(0.,dot(n,normalize(L+vec3(0.,0.,1.)))),26.);vec3 c=vC*(.30+1.0*d)+vec3(.35,.5,.95)*r*max(0.,n.x+.35)*.55+s*.07;c=c*1.25/(1.+.25*c);return pow(c,vec3(.4545));}`;
 fig=mk({g,z:3},body+'void main(){vR=position;vC=pow(col.rgb,vec3(2.2));vN=turn(nor);gl_Position=stand(position);}',
  shade+`float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  void main(){float r=h3(floor(vR*120.)+100.);if(F*1.85-clamp(vR.y/tall,0.,1.)*.6-r*.25<1.)discard;vec3 n=normalize(vN);if(n.z<0.)n=-n;float b=h3(floor(vR*190.)+50.);gl_FragColor=vec4(lit(n)*(.93+.14*b)*al,al);}`,{depthTest:true,depthWrite:true,side:T.DoubleSide,premultipliedAlpha:true});
 dust=mk({g:geo(),z:4,isPts:1},body+`varying float A;void main(){float id=float(gl_VertexID),r=h1(id),a=h1(id+.37)*6.283,f=h1(id+.71);float k=clamp(F*1.85-clamp(position.y/tall,0.,1.)*.6-r*.25,0.,1.);
   vC=pow(col.rgb,vec3(2.2));vN=turn(nor);vR=position;vec4 e=stand(position),s=place(pin+vec2(cos(a),sin(a)*.5)*S*(.15+1.1*f*f),0.);float h=k*k*(3.-2.*k);gl_Position=mix(s,e,h);gl_Position.y+=sin(h*3.1416)*.10*f;gl_Position.z=-.9;gl_PointSize=max(1.2,S*.011)*dpr;if(k<=0.||k>=1.||r>.55)gl_Position=vec4(2.,2.,2.,1.);}`,
  shade+'void main(){vec2 q=gl_PointCoord-.5;if(dot(q,q)>.25)discard;vec3 n=normalize(vN);if(n.z<0.)n=-n;gl_FragColor=vec4(lit(n)*al,al);}',{premultipliedAlpha:true});
 if(!raf)wake()}

function size(){W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;wide=W>=760;D=Math.min(devicePixelRatio||1,phone?2:1.75);R.setPixelRatio(D);R.setSize(W,H,false);lc.width=W*D;lc.height=H*D;U.vp.value.set(W,H);U.dpr.value=R.getPixelRatio();U.wide.value=wide?1:0;U.dot.value=wide?clamp(H*.0058,3.4,6):2.5}

/* 画面に見えている盤をそのまま写し取り、粒の出発点と色にする。どの歌手の盤でも、つなぎ目が出ない */
function copy(){const s=Math.min(1,900/gl.width),w=Math.round(gl.width*s),h=Math.round(gl.height*s),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(gl,0,0,w,h);const d=x.getImageData(0,0,w,h).data,P=[];
 for(let i=0;i<w*h;i++)if(d[i*4+3]>120)P.push(i);if(P.length<800)return false;
 const a=grains.geometry.attributes,M=a.s.count,z=gl.clientWidth/w;for(let i=0;i<M;i++){const p=P[Math.floor((i*.61803398875%1)*P.length)];a.s.array[i*2]=(p%w+Math.random())*z;a.s.array[i*2+1]=(Math.floor(p/w)+Math.random())*z;for(let k=0;k<3;k++)a.k.array[i*3+k]=d[p*4+k]}
 a.s.needsUpdate=a.k.needsUpdate=true;U.ds.value=Math.sqrt(P.length*z*z/M)*1.25;c0=getComputedStyle(root).getPropertyValue('--c').match(/\d+/g)?.map(Number);return true}
let copied=false;

const hex=B.c.match(/\w\w/g).map(v=>parseInt(v,16)),img=new Image();
const rotM=new T.Matrix4(),rx=new T.Matrix4(),UP=38;
function draw(){
 const g=clamp(q/.34),e=ang<1e-4?clamp((q-.36)/.2):sm(.36,.68,q),F=still?(q>.5?1:0):clamp((q-.60)/.36),L=leaving?clamp(out):0,z=1+2.1*L*L*(3-2*L);
 // 今いる所をいつも上のほうに置き、線が伸びるぶんだけ地球が回る
 const v=along(e),la=Math.asin(clamp(v[1],-1,1)),lo=Math.atan2(v[0],v[2]);
 rotM.makeRotationY(-lo);rx.makeRotationX(la-UP*rad);rotM.premultiply(rx);U.rot.value.setFromMatrix4(rotM);const E=rotM.elements,put=p=>[E[0]*p[0]+E[4]*p[1]+E[8]*p[2],E[1]*p[0]+E[5]*p[1]+E[9]*p[2],E[2]*p[0]+E[6]*p[1]+E[10]*p[2]];
 let Rr=wide?Math.min(.75*H,.44*W):Math.min(.64*W,.33*H),cx=(wide?.754:.55)*W,cy=wide?.868*H:.5*H;const s0=Math.sin(UP*rad);let py=cy-Rr*s0;
 const tall=Math.min((wide?.34:.2)*H,py-58),mx=mix(cx,W*.5,L),my=mix(py,H*.9,L);Rr*=z;cx=mx;cy=my+Rr*s0;
 const S=Math.min(tall/Math.max(1.72,B.h),(wide?.36*W:.86*W)/Math.max(.1,B.w+.2))*z;
 const P=p=>{const d=put(p);return[cx+d[0]*Rr,cy-d[1]*Rr,d[2]]};
 const b=P(vb),a=P(va);U.c.value.set(cx,cy);U.R.value=Rr;U.g.value=g;U.pin.value.set(b[0],b[1]);U.S.value=S;U.F.value=F;U.t.value=t;U.al.value=1-sm(.72,1,L);U.yaw.value=still?0:Math.sin(t*.6)*.22;
 if(fig)fig.visible=dust.visible=F>0;if(dust)dust.visible=F>0&&F<1;
 R.render(sc,CAM);
 // 線、出発点のジャケット、着いた所の印
 const x=g2;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,W,H);const on=sm(.8,1,g)*(1-sm(0,.35,L));if(on>0&&ang>1e-4){
  const len=ang*Rr,bend=Math.min(wide?90:44,len*.42)*clamp(1.5-ang*1.6);x.globalAlpha=on*(P(along(.9))[1]<b[1]-4?1-.7*F:1);x.lineCap='round';x.lineJoin='round';
  const K=72,pt=i=>{const w=i/K*e,s=Math.sin(w*Math.PI),d=put(along(w)),h=1+Math.min(.13,.3*ang*ang)*s,X=d[0]*Rr*h,Y=-d[1]*Rr*h,dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[cx+X+dy/l*bend*s,cy+Y-dx/l*bend*s,d[2]>0||Math.hypot(X,Y)>Rr]};
  const gr=x.createLinearGradient(a[0],a[1],b[0]+.01,b[1]);gr.addColorStop(0,'#7f9cc4');gr.addColorStop(1,'#fff');x.strokeStyle=gr;x.lineWidth=wide?3:2.4;x.beginPath();let pen=false;for(let i=0;i<=K;i++){const[X,Y,s]=pt(i);if(s)pen?x.lineTo(X,Y):x.moveTo(X,Y);pen=s}x.stroke();
  const dot=(p,r)=>{x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill()};x.fillStyle='#f2f1ed';
  const av=clamp(a[2]*5)*(1-(wide?sm(H-190,H-130,a[1]):sm(.44*H,.5*H,a[1])));if(av>0){x.globalAlpha=on*av;const j=wide?clamp(H*.1,58,96):44;if(img.complete&&img.naturalWidth)x.drawImage(img,a[0]-j-(wide?30:16),a[1]-j/2+(wide?30:14)+(B.w>1.1&&a[1]<b[1]+20?j*.75:0),j,j);dot(a,wide?5:4)}
  x.globalAlpha=on;const tip=pt(K);if(e<1)dot(tip,wide?5:4);const ar=sm(.94,1,e);if(ar>0){x.globalAlpha=on*ar;dot(b,wide?7:5);x.strokeStyle='#ffffff80';x.lineWidth=1.5;x.beginPath();x.arc(b[0],b[1],(wide?18:13)+(still?0:Math.sin(t*2)*1.5),0,7);x.stroke()}
  // 文字や年代の上にはかからないよう、下のほうで消えていく
  x.globalAlpha=1;x.globalCompositeOperation='destination-in';const fd=x.createLinearGradient(0,wide?H-190:.44*H,0,wide?H-90:.54*H);fd.addColorStop(0,'#000');fd.addColorStop(1,'#0000');x.fillStyle=fd;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}
 // 文字と背景の色
 const o=sm(.48,.62,q)*(1-sm(0,.4,L));tx.style.opacity=o;tx.style.visibility=o>.01?'visible':'hidden';
 if(c0){const k=sm(.36,1,q)*.55;root.style.setProperty('--c',`rgb(${c0.map((v,i)=>Math.round(mix(v,hex[i],k)))})`)}}
const CAM=new T.Camera();

function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;
 const top=begin(),near=scrollY>top-innerHeight*1.8;if(near&&!loading&&window.__ready)load().catch(()=>root.classList.add('flat'));
 if(!ok){if(near)wake();return}
 const w=goal();if(w>0&&!copied){if(!W||W!==gl.clientWidth||H!==gl.clientHeight)size();const end=[...document.querySelectorAll('main article')].at(-1);if(getComputedStyle(end).opacity<.9||!copy()){wake();return}copied=true;q=0;img.src=img.src||new URL(`img/${A.img}-s.jpg`,SITE).href}
 q=still?w:q+(w-q)*(1-Math.exp(-dt*9));if(Math.abs(w-q)<2e-4)q=w;
 if(w===0&&q===0){if(copied){copied=false;window.__rest=0;root.classList.remove('trip','far');tx.style.visibility='hidden';tx.style.opacity=0}if(near)wake();return}
 t+=still?0:dt;if(leaving){out+=dt/.95;if(out>=1&&leaving===1){leaving=2;depart()}}
 root.classList.add('trip');root.classList.toggle('far',q>.1);root.style.setProperty('--old',1-sm(.012,.09,q));window.__rest=q>.12?1:0;
 if(q>.96)warm();U.al.value=1;draw();if(q<.03)cv.style.opacity=sm(0,.012,q);else cv.style.opacity=1;
 if(leaving<2||out<1.5)wake()}
const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
/* 次の人のページへ。棚や一覧の上に重ねて開いているときは、外側に知らせて入れ替えてもらう */
function depart(){if(parent!==self)parent.postMessage({rt:'next',slug:B.s},'*');else location.href=goB.href}
goB.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();if(leaving)return;if(still||!ok){depart();return}leaving=1;out=0;wake()});
addEventListener('pageshow',e=>{if(e.persisted){leaving=0;out=0;wake()}});
addEventListener('scroll',wake,{passive:true});addEventListener('resize',()=>{if(!ok)return;size();if(copied&&!window.__rest)copied=false;wake()});
/* 矢印キー。最後の盤の先へも進める */
addEventListener('keydown',e=>{const d={ArrowRight:1,ArrowDown:1,PageDown:1,' ':1,ArrowLeft:-1,ArrowUp:-1,PageUp:-1}[e.key];if(!d||e.key===' '&&e.target.closest?.('a,button'))return;const top=begin(),y=scrollY;if(d>0&&y>=top-4||d<0&&y>top+4){e.preventDefault();e.stopImmediatePropagation();scrollTo({top:d>0?top+innerHeight*LONG:top,behavior:still?'auto':'smooth'})}},true);
wake();window.__next={get q(){return q},begin,LONG}}
