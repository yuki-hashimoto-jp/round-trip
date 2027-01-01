// XGの7人の姿。体とポーズは people.js(7人で共通)、服の厚みと色、髪、持ち物はここ。顔は作らない(目、鼻、口なし)
import {hex,tint,mix,clamp,sm,unit,add,cross,TAU} from '../parts.js';
import {surf,lathe,ring,place,person,outward,crew} from './shapes.js';import {H,B} from './people.js';
const {sin,cos,abs,PI,atan2,hypot,max,min,sqrt,floor}=Math,S=c=>[...hex(c),255],flat=c=>()=>c,C=Object.fromEntries(Object.entries({white:'#f1f2f4',black:'#1a1a20',ink:'#26262e',silver:'#c6ccd8',gold:'#e0a42e',denim:'#3f6fa8',navy:'#1e3764',blue:'#1583cf',pink:'#ee9ec0',red:'#c5202c',grey:'#6b7079',mustard:'#b8901e',olive:'#6f7340',cream:'#e9e0cf',fur:'#b98a5a',brown:'#5a3322',hair:'#241b1c'}).map(([k,v])=>[k,hex(v)]));
const SK=S('#dfb093'),HT0=H.X.H,fin=(c,f,R)=>typeof c==='function'?c(f,R):c,hsh=x=>{x=sin(x*78.233+1.7)*43758.5453;return x-floor(x)};
/* 布の模様。cl を付けた模様は、場所(f)から色を決める */
const cl=f=>(...a)=>Object.assign(f(...a),{cloth:1});
const glit=cl(c=>(f,R)=>{const v=R();return tint(c,v>.9?1.5:.72+.5*v)}),satin=cl(c=>f=>tint(c,.95+.07*sin(f[1]*58+sin(f[0]*31)*2+f[2]*40))),jean=cl(c=>(f,R)=>tint(c,.82+.3*R()+.14*sin(f[1]*40+f[0]*30))),
 plaid=(a,b,c)=>f=>{const x=abs(((f[0]+f[2]*.6+2)/.055)%1-.5),y=abs((f[1]/.055)%1-.5);return x<.09||y<.09?c:x>.32&&y>.32?b:a},furry=cl(c=>(f,R)=>tint(c,.5+.95*R())),lace=(a,b)=>f=>sin(f[0]*150)*sin(f[1]*150)+sin(f[2]*130)*.5>.2?a:b,puff=(c,n=18)=>f=>tint(c,.72+.4*abs(sin(f[1]*n*PI))),blot=(a,b,k=1)=>f=>sin(f[0]*40*k+sin(f[1]*33*k)*2)+sin(f[1]*37*k+f[2]*30)>.5?b:a;
/* 服の仕様 o から、色と厚みを決める。f=まっすぐ立った姿勢での [x,y,z,腕,手,頭,足,手足の先までの割合] */
const part=f=>{const y=f[1]/HT0,arm=f[3]>.5;return{y,x:abs(f[0]),front:f[2]>0,arm,hand:f[4]>.5,head:f[5]>.35||y>.865,leg:!arm&&y<.505,foot:f[6]>.5||y<.045,t:f[7]}};
const inOpen=(o,q)=>o.jacket&&q.front&&!q.arm&&q.x<mix(o.jacket.open??.05,(o.jacket.open??.05)*1.15,sm(.5,.8,q.y));
const zone=(o,f)=>{const q=part(f),J=o.jacket;if(q.head)return q.y<.875&&o.collar?'collar':'skin';if(q.hand)return o.glove&&f[4]<2?'glove':'skin';
  if(q.arm){if(J&&q.t<(J.to??.97))return'sleeveJ';if(o.glove&&q.t>o.glove.from)return'glove';if(o.sleeve&&q.t<o.sleeve.to)return'sleeve';return'skin'}
  if(q.y<.505||q.foot){if(o.boot&&(q.foot||q.t>o.boot.from))return'boot';if(o.pant&&(q.t<o.pant.to))return'pant';return q.foot?'boot0':o.leg?'leg':'skin'}
  if(J&&q.y>(J.hem??.52)&&!inOpen(o,q)&&q.y<.845)return'jacket';
  if(o.top&&q.y>o.top.lo&&q.y<(q.front?o.top.hi:(o.top.back??o.top.hi))+(o.top.strap&&abs(q.x-.085)<.014?.2:0)+(o.top.slant?f[0]*o.top.slant:0))return'top';
  if(o.belt&&q.y<.600&&q.y>.572)return'belt';if(q.y<.600)return o.skirt?'skirt':'pant';return'skin'};
const fold=f=>.5+.5*sin(f[1]*52+sin(f[0]*38)*1.6+f[2]*40);
const thick=(o,f)=>{const q=part(f),z=zone(o,f);switch(z){
  case'sleeveJ':return(o.jacket.arm??.03)*((o.jacket.puff?.72:.88)+(o.jacket.puff?.45:.2)*fold(f))*sm(-.05,.25,q.t)*mix(1,.72,sm(.85,1,q.t))+.004;
  case'jacket':return(o.jacket.pad??.022)*(.8+.35*fold(f))+.004;
  case'pant':if(f[7]===0&&q.y<.512)return .010-.040*sm(.512,.467,q.y);return o.pant?o.pant.pad===undefined?.002:(q.y<.505&&q.t>.05?mix(.018,o.pant.pad,sm(.05,.75,q.t))*(.9+.16*fold(f)):.010):.002;
  case'skirt':return .006+max(0,.600-q.y)*(o.skirt.flare??.5);case'boot':return o.boot.pad??.008;case'glove':return o.glove.pad??.002;case'sleeve':return o.sleeve.pad??.003;case'top':return o.top.pad??.003;case'belt':return .010;default:return 0}};
const tone=(o,f,R)=>{const z=zone(o,f);switch(z){case'skin':return o.ink&&f[5]<.35&&f[4]<.5?fin(o.ink,f,R):o.skin||SK;case'sleeveJ':return fin(o.jacket.sleeve||o.jacket.col,f,R);case'jacket':return fin(o.jacket.col,f,R);case'pant':return fin(o.pant?o.pant.col:C.black,f,R);case'boot0':return o.shoe||C.black;case'leg':return fin(o.leg,f,R);case'belt':return fin(o.belt,f,R);case'collar':return fin(o.collar,f,R);default:return fin(o[z].col,f,R)}};
const norm=g=>{const n=g.p.map(()=>[0,0,0]);for(const[x,y,z]of g.t){const q=cross(add(g.p[y],g.p[x],-1),add(g.p[z],g.p[x],-1));for(const i of[x,y,z]){n[i][0]+=q[0];n[i][1]+=q[1];n[i][2]+=q[2]}}g.n=n.map(unit);return g};
const flip=v=>[-v[0],v[1],v[2]];
/* 体: ポーズ k を服の厚みだけふくらませる。mir で左右を入れかえる */
const body=(o,k,mir)=>{const g=person(H,B,'X',k);g.p=g.p.map((p,i)=>{const d=thick(o,g.at[i]);return d?add(p,g.n[i],d):p});
  if(mir){g.p=g.p.map(flip);g.t=g.t.map(([a,b,c])=>[a,c,b]);g.rest=g.rest.map(flip);g.at=g.at.map(f=>{const q=f.slice();q[0]=-q[0];return q});const J={};for(const[a,v]of Object.entries(g.J))J[a.endsWith('.L')?a.slice(0,-1)+'R':a.endsWith('.R')?a.slice(0,-1)+'L':a]=flip(v);J.hx=J.hx.map(v=>-v);g.J=J}return norm(g)};

/* 髪。座標は頭の中心から [横, 上, 前]。a=顔の正面からの角度 */
const strand=(c,c2=null,n=70)=>(u,v,p,R)=>{const q=hsh(floor(u*n));return tint(c2?fin(c2,v,u):c,.62+.5*q+.22*R())};
// 頭のてっぺんから落ちる髪の幕。len=あごより下の長さの目安
const curtain=(T,a0,a1,len,{vol=.012,el=.0,wave=0,flare=0,top=1}={})=>outward(surf((u,v)=>{const a=mix(a0,a1,u),b=min(abs(a),TAU-abs(a)),q=v/.42,r0=.101+vol;
  if(v<.42){const e=mix(PI/2*top,el,q),r=r0*(1+.0*e);return[cos(e)*sin(a)*r*.90,sin(e)*r+.012,cos(e)*cos(a)*r]}
  const w=(v-.42)/.58,y=sin(el)*r0+.012-w*len,d=sm(.06,.22,-y),f=b<1.42,X=sin(a)*(r0*.90+flare*w)*(1+.10*d),Z=cos(a)*(r0+flare*w),wv=wave*sin(y*60+a*9)*w;
  return[X+wv,y,mix(Z,f?max(Z,.085+.03*w):min(Z,-.085),d)+wv*.6]},64,26,T));
const bangs=(T,w=.86,el=.10,vol=.017)=>outward(surf((u,v)=>{const a=mix(-w,w,u),e=mix(PI/2,el,v),r=.101+vol+.004*sin(u*60);return[cos(e)*sin(a)*r*.92,sin(e)*r+.012,cos(e)*cos(a)*r]},40,14,T));
const cap=(T,vol=.006,line=.55)=>outward(surf((u,v)=>{const a=(u-.5)*TAU,b=abs(a),E=b<1?mix(line,line-.15,b):b<1.5?mix(line-.15,.05,(b-1)/.5):mix(.05,-.55,sm(1.5,2.6,b)),e=mix(PI/2,E,v),r=.101+vol*sm(0,.25,1-v)+.001;return[cos(e)*sin(a)*r*.90,sin(e)*r+.010,cos(e)*cos(a)*r]},56,16,T));
// 曲線にそって太さの変わる管
const sweep=(path,rad,T,nu=10,nv=60)=>outward(surf((u,v)=>{const p=path(v),d=unit(add(path(min(1,v+.01)),path(max(0,v-.01)),-1)),x=unit(cross(abs(d[1])>.95?[1,0,0]:[0,1,0],d)),y=cross(d,x),h=u*TAU,r=rad(v,h);return add(add(p,x,cos(h)*r),y,sin(h)*r)},nu,nv,T));
const line=(...q)=>v=>{const n=q.length-1,k=min(n-1,floor(v*n)),t=v*n-k,P=i=>q[clamp(i,0,n)],a=P(k-1),b=P(k),c=P(k+1),d=P(k+2);return b.map((_,i)=>.5*(2*b[i]+(c[i]-a[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(3*b[i]-a[i]-3*c[i]+d[i])*t*t*t))};
const braid=(path,r,n,c,c2,T)=>({g:sweep(path,v=>r*(.62+.5*abs(sin(v*n*PI)))*mix(1,.55,v),T,10,n*6),col:(u,v,p,R)=>tint(floor(v*n+u*2)%3===0&&c2?c2:c,.65+.5*R()),w:2,size:.45});
const curls=(s,c,T,{n=7,len=.26,r=.05}={})=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,x=s*(.105+.02*cos(a)),z=-.01+.035*sin(a),q=hsh(i*3+s);return{g:sweep(v=>[x+s*(.035*sm(0,.2,v))+cos(v*17+a*2)*r*.42*sm(0,.15,v),.085-v*len*(.75+.5*q),z+sin(v*17+a*2)*r*.42],v=>.017*mix(1,.6,v),T,7,44),col:(u,v,p,R)=>tint(c,.6+.6*R()),w:1.5,size:.45}});
const ball=(c,r,T,k=[1,1,1])=>outward(surf((u,v)=>{const a=u*TAU,e=(v-.5)*PI;return[c[0]+cos(e)*cos(a)*r*k[0],c[1]+sin(e)*r*k[1],c[2]+cos(e)*sin(a)*r*k[2]]},18,12,T));
const spike=(c,d,r,l,T)=>{d=unit(d);const x=unit(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),y=cross(d,x);return outward(surf((u,v)=>{const h=u*TAU,q=r*(1-v);return add(add(add(c,d,l*v),x,cos(h)*q),y,sin(h)*q)},10,6,T))};
const on=(el,a,r)=>[cos(el)*sin(a)*r*.9,sin(el)*r+.01,cos(el)*cos(a)*r];
const tip=(T,rx,rz=0,o=[0,0,0])=>{const P=place(o,{rx,rz});return p=>T(P(p))};
const M=(g,c,w=2,size=.5,x={})=>({g,col:typeof c!=='function'?flat(c):c.cloth?(u,v,p,R)=>c(p,R):c,w,size,...x});
const hr=(c,c2)=>({col:strand(c,c2),w:1.5,size:.5});
const long=(T,c,len,{b=1,c2,...q}={})=>[{g:curtain(T,.78,TAU-.78,len,q),...hr(c,c2)},...(b?[{g:bangs(T),...hr(c)}]:[{g:curtain(T,.02,.80,.0,{...q,el:.28}),...hr(c)},{g:curtain(T,-.80,-.02,.0,{...q,el:.28}),...hr(c)}])];
const choker=(T,c,y=-.155,r=.056)=>M(ring(r,.007,p=>T([p[0],p[1]+y,p[2]*1.05-.022])),c,3,.4);
// 靴: 厚い底
const shoes=(J,T,c,h)=>['L','R'].map(q=>{const a=J['foot.'+q],b=J['toe3-1.'+q],d=unit(add([b[0],0,b[2]],[a[0],0,a[2]],-1)),x=unit(cross([0,1,0],d)),y=[0,1,0],o=[a[0],a[1]-.062,a[2]];
  return{g:outward(surf((u,v)=>{const l=mix(-.075,.175,v),e=sqrt(max(0,1-abs(v*2-1)**4.5)),W=(.038+.011*sm(.35,.75,v))*e,Hh=(mix(.120,.058,sm(.28,.72,v))+h)*e**.6,t=u*TAU,A=cos(t),Q=sin(t);return T(add(add(add(o,d,l),x,Math.sign(A)*abs(A)**.75*W),y,Hh*(.5+.5*Math.sign(Q)*abs(Q)**.6)-h))},22,20)),col:(u,v)=>sin(u*TAU)<-.5?tint(c,.6):c,w:1.2,size:.6}});
// 腰から下がるスカート
const cone=(J,T,{top=.0,len=.3,r0=.15,r1=.24,ply=0,col})=>{const c=J['upperleg01.L'].map((v,i)=>(v+J['upperleg01.R'][i])/2);return M(outward(surf((u,v)=>{const a=u*TAU,r=mix(r0,r1,v)*(1+ply*sin(a*16)*v);return T([c[0]+cos(a)*r,c[1]+.13+top-v*(len+.03),c[2]-.008+sin(a)*r*.86])},72,10)),col,1.2,.75)};

/* 1人ぶん */
function figure(o,k,at,{ry=0,s=1,mir=false}={}){
  const g=body(o,k,mir),T=place(at,{ry,s}),N=place([0,0,0],{ry}),J=g.J,HT=([x,y,z])=>T(add(add(add(J.hc,J.hx,x),J.hy,y),J.hz,z));g.sc=s;g.p=g.p.map(T);g.n=g.n.map(N);
  return[{g,col:(f,p,R)=>tone(o,f,R),size:f=>f[4]>.5?.45:f[5]>.6?.55:.72},...shoes(J,T,o.shoe||fin(o.boot?.col||C.black,[0,0,0,0,0,0,0,0],()=>.5),o.sole??.02),...(o.extra?o.extra(HT,J,T):[])].map(q=>({kind:0,...q}));
}

const BL=C.blue,BL2=hex('#0d5ea6');
/* 2023年1月「SHOOTING STAR」: 7人とも青い髪 */
const star=[
 {jacket:{col:jean(C.grey),open:.045,pad:.03,arm:.042},top:{lo:.60,hi:.80,col:C.ink},pant:{to:1,col:C.black,pad:.02},shoe:C.ink,extra:T=>long(T,BL,.42)},
 {top:{lo:.59,hi:.775,col:satin(C.olive)},skirt:{col:satin(C.olive),flare:.35},boot:{from:.55,col:C.olive,pad:.014},extra:T=>[M(cap(T,.008),strand(C.pink),1.5),...[-1,1].map(s=>({g:sweep(line([s*.06,.09,-.01],[s*.13,.12,-.01],[s*.155,-.02,.03],[s*.15,-.22,.085],[s*.14,-.46,.10]),v=>.030*mix(.8,1,v)*(1-.6*sm(.8,1,v)),T,12,50),...hr(BL)})),...[-1,1].map(s=>M(ball([s*.085,.105,-.01],.022,T),C.gold,3,.4))]},
 {jacket:{col:puff(C.mustard),open:.05,pad:.045,arm:.055,hem:.56,puff:1},top:{lo:.60,hi:.80,col:C.black},pant:{to:1,col:jean(C.ink),pad:.035},shoe:C.white,extra:T=>long(T,BL2,.44,{b:0})},
 {sleeve:{to:1,col:C.black},top:{lo:.66,hi:.79,col:C.black},jacket:{col:furry(hex('#a59a90')),open:.06,pad:.03,to:0,hem:.56},skirt:{col:C.black,flare:.4},boot:{from:.45,col:C.black},extra:T=>long(T,BL,.40)},
 {jacket:{col:furry(C.ink),open:.085,pad:.02,arm:.045,hem:.66},top:{lo:.665,hi:.775,strap:1,col:jean(C.denim)},pant:{to:1,col:C.black,pad:.03},shoe:C.white,extra:T=>[...long(T,BL,.46),choker(T,C.silver)]},
 {jacket:{col:jean(C.navy),open:.07,pad:.035,arm:.055,hem:.55},top:{lo:.64,hi:.80,col:C.white},pant:{to:1,col:jean(C.navy),pad:.05},belt:C.silver,shoe:C.ink,extra:(T)=>[...long(T,BL2,.22),choker(T,C.silver),M(ball([0,-.215,.085],.020,T),C.silver,4,.4)]},
 {glove:{from:.35,col:C.navy},top:{lo:.60,hi:.80,strap:1,col:C.navy},pant:{to:1,col:jean(hex('#3b4048')),pad:.055},shoe:C.ink,extra:(T,J,W)=>{const h=J['finger3-1.L'],a=add(add(J.hc,J.hy,.11),J.hz,-.03),P=line(a,add(a,[.07,.06,0]),add(add(a,h).map(v=>v/2),[.02,.02,.03]),h,add(h,[.10,-.05,.02]),add(h,[.13,-.17,.02]));return[M(cap(T,.006),strand(BL2),1.5),M(ball([0,.115,-.03],.030,T),strand(BL2),2),braid(P,.021,26,BL,BL2,W),M(ring(.022,.007,tip(T,.3,0,[.01,.118,-.03])),C.silver,4,.4)]}}];

/* 2023年9月「PUPPET SHOW」: 雪の上の、白とデニム */
const ribbon=(s,T,c,c2,len=.42)=>braid(line([s*.085,.03,.035],[s*.118,-.05,.055],[s*.125,-.20,.095],[s*.12,-len,.105]),.019,20,c,c2,T);
const veil=(T,len,{a=1.15,col=C.white,vol=.035,top=1}={})=>M(curtain(T,a,TAU-a,len,{vol,flare:.05,top}),(u,v,p,R)=>tint(col,.72+.35*abs(sin(u*40))),.9,.45);
const dna=[
 {top:{lo:.57,hi:.795,strap:1,col:f=>f[1]/HT0<.70-abs(f[0])*.25?hex('#3a2622'):C.white},pant:{to:1,col:blot(C.navy,hex('#b9a8c4'),1.4),pad:.055},belt:C.silver,shoe:C.white,extra:T=>[M(cap(T,.016,.34),jean(hex('#aebfd6')),1.4),M(outward(surf((u,v)=>{const a=mix(-.95,.95,u),r=mix(.112,.185,v*cos(a*1.3));return[sin(a)*r*.86,.050+.02*cos(a*1.6)-.018*v,cos(a)*r]},24,8,T)),hex('#aebfd6'),1.6),ribbon(-1,T,C.hair,C.blue),ribbon(1,T,C.hair,C.blue),choker(T,C.black)]},
 {top:{lo:.63,hi:.765,slant:.22,strap:1,col:jean(hex('#5f93c9'))},pant:{to:1,col:jean(hex('#5f86b4')),pad:.065},belt:C.pink,shoe:C.silver,extra:T=>[...long(T,hex('#1d2030'),.085),...[-1,1].flatMap(d=>[0,1,2,3,4,5,6].map(i=>M(sweep(v=>on(mix(.62,-.50,v),clamp((i-3)*.30+d*(v-.5)*1.1,-1.05,1.05),.124),()=>.0016,T,5,20),C.silver,3,.26)))]},
 {jacket:{col:lace(C.white,hex('#d9dce6')),open:.045,pad:.014,arm:.022,hem:.62},top:{lo:.62,hi:.79,col:C.white},pant:{to:1,col:C.black,pad:.03},shoe:C.black,extra:T=>[M(cap(T,.010),strand(hex('#f0dfae')),1.5),M(ball([0,.095,-.06],.055,T),strand(hex('#f0dfae')),1.5),...[-1,1].map(s=>({g:sweep(line([s*.07,.05,.05],[s*.093,-.02,.055],[s*.085,-.12,.06]),v=>.009*(1-v*.6),T,7,20),...hr(hex('#f0dfae'))})),choker(T,C.silver)]},
 {sleeve:{to:.14,col:lace(C.white,hex('#dfe2ea')),pad:.03},top:{lo:.655,hi:.80,col:f=>f[2]>0&&abs(f[0])<.036&&abs(f[1]/HT0-.765)<.003+.25*abs(f[0])?C.black:lace(C.white,hex('#e3e6ee'))(f)},skirt:{col:C.white,flare:.1},pant:{to:.4,col:C.white},belt:C.pink,leg:C.white,boot:{from:.5,col:C.white,pad:.014},extra:(T,J,W)=>[...long(T,C.hair,.02,{b:0}),ribbon(-1,T,C.red,hex('#3e5aa8'),.50),ribbon(1,T,C.red,hex('#3e5aa8'),.50),veil(T,.50),cone(J,W,{len:.22,r0:.168,r1:.235,ply:.07,col:C.white})]},
 {top:{lo:.56,hi:.785,strap:1,col:satin(C.white)},skirt:{col:lace(C.white,hex('#cfd8ea')),flare:.55},boot:{from:.35,col:furry(C.white),pad:.03},extra:T=>[M(cap(T,.012),strand(C.brown),1.5),...curls(-1,C.brown,T),...curls(1,C.brown,T),choker(T,C.white),choker(T,C.silver,-.17,.062)]},
 {glove:{from:.30,col:jean(hex('#7fa9d6')),pad:.016},top:{lo:.645,hi:.80,col:lace(C.white,hex('#c9d6ee'))},skirt:{col:C.white,flare:.1},pant:{to:.4,col:C.white},leg:C.white,boot:{from:.4,col:C.white,pad:.016},extra:(T,J,W)=>[{g:curtain(T,.80,TAU-.80,.36),...hr(hex('#48b9e0'),v=>v<.5?hex('#2c9fce'):hex('#8fdcf0'))},M(cap(T,.024,.24),(u,v)=>tint(C.white,sin(u*190)>0?1:.84),1.4),...[-1,1].map(s=>M(sweep(line([s*.10,.02,.03],[s*.125,-.07,.05],[s*.12,-.2,.10]),v=>.014+.014*v,T,8,16),C.white,1.4)),cone(J,W,{len:.52,r0:.162,r1:.20,col:C.white}),choker(T,C.silver)]},
 {top:{lo:.60,hi:.785,strap:1,col:blot(C.ink,hex('#8b2b3c'),.8)},pant:{to:1,col:jean(C.ink),pad:.06},belt:C.red,shoe:C.white,extra:T=>[M(cap(T,.012),strand(hex('#b3673a')),1.5),...curls(-1,hex('#b3673a'),T,{len:.24}),...curls(1,hex('#b3673a'),T,{len:.24}),...[-1,1].flatMap(s=>[-1,1].map(q=>M(ball([s*.10+q*.028,.118+q*s*.012,.0],.027,T,[1,.75,.5]),C.black,2.4,.45)))]}];

/* 2024年5月「WOKE UP」: 狼、毛皮、銀、かりあげ */
const ear=(T,c,h=.11,x=.055)=>[-1,1].map(s=>M(spike([s*x,.085,.0],[s*.38,1,-.05],.040,h,T),c,2,.5));
const wolf=[
 {jacket:{col:blot(jean(C.denim)([0,1,0],()=>.5),hex('#1d2742'),1.2),open:.05,pad:.035,arm:.05,hem:.54},top:{lo:.57,hi:.82,col:C.ink},pant:{to:.42,col:jean(C.denim),pad:.045},collar:C.silver,boot:{from:.70,col:C.white,pad:.012},extra:T=>[{g:curtain(T,.80,TAU-.80,.14,{vol:.014}),...hr(C.red)},M(cap(T,.022,.30),hex('#3a2a34'),1.4),...ear(T,hex('#3a2a34'),.09)]},
 {top:{lo:.555,hi:.80,col:hex('#e8ecf2')},sleeve:{to:1,col:f=>sin(f[1]*120+f[0]*90)>0?C.black:C.silver},jacket:{col:C.white,open:.045,pad:.012,to:0,hem:.555},pant:{to:1,col:satin(C.white),pad:.05},shoe:C.silver,extra:T=>[{g:curtain(T,.80,TAU-.80,.34,{wave:.006}),...hr(hex('#9ba0ad'))},{g:bangs(T,.86,.12),...hr(hex('#9ba0ad'))},choker(T,C.silver),...[-1,1].flatMap(s=>[{g:sweep(line([s*.04,.10,.04],[s*.085,.16,.07],[s*.17,.17,.11]),v=>.0045,T,6,22),col:flat(C.silver),w:3,size:.35},M(ball([s*.17,.175,.11],.013,T),C.red,5,.4)])]},
 {ink:f=>sin(f[0]*70+sin(f[1]*60)*2.2)*sin(f[1]*64)>.45?hex('#4a1a16'):SK,top:{lo:.69,hi:.765,col:C.black},skirt:{col:satin(hex('#5b5f6b')),flare:.1},pant:{to:.4,col:hex('#5b5f6b')},boot:{from:.3,col:C.black,pad:.01},extra:(T,J,W)=>[...long(T,hex('#d86a86'),.30),M(lathe([[.001,.19],[.075,.19],[.085,.10],[.088,.06],[.165,.055],[.168,.048]],T,40),hex('#2a2028'),1.4),...[-1,1].map(s=>M(ball([s*.045,.27,0],.1,T,[.26,1,.16]),hex('#2a2028'),1.5)),cone(J,W,{len:.55,r0:.162,r1:.21,col:satin(hex('#5b5f6b'))})]},
 {jacket:{col:satin(C.ink),open:.045,pad:.020,arm:.026,hem:.50},top:{lo:.55,hi:.845,col:f=>f[2]>0&&abs(f[0])<.014?C.red:C.white},skirt:{col:C.ink,flare:.3},leg:f=>tint(C.ink,1.3),boot:{from:.35,col:C.black,pad:.016},sole:.045,extra:T=>[...long(T,C.hair,.10,{b:0,flare:.03}),M(outward(surf((u,v)=>{const a=mix(-1.15,1.15,u),r=.112;return[sin(a)*r*.9,.020-v*.030+.006*cos(a*3),cos(a)*r]},30,5,T)),(u,v)=>v<.15||v>.85?C.silver:C.black,3,.4)]},
 {top:{lo:.62,hi:.79,col:f=>sin(f[0]*60+f[1]*50)>.3?C.red:hex('#e7d9cf')},sleeve:{to:1,col:f=>sin(f[7]*50)>0?C.red:hex('#e7d9cf')},pant:{to:.25,col:C.black},leg:f=>tint(C.ink,1.2),boot:{from:.45,col:hex('#5a1016'),pad:.012},extra:(T,J,W)=>[M(cap(T,.012),strand(hex('#e27a35')),1.5),...curls(-1,hex('#e27a35'),T,{len:.34,n:8}),...curls(1,hex('#e27a35'),T,{len:.34,n:8}),...[0,1,2,3].map(i=>{const c=J['upperleg01.L'].map((v,q)=>(v+J['upperleg01.R'][q])/2);return M(ring(.17+i*.022,.006,p=>W([p[0]+c[0],p[1]+c[1]+.07-i*.075,p[2]*.85+c[2]])),C.silver,3.4,.45)})]},
 // まん中: 狼の耳のついたヘルメット、毛皮と肩あて、格子のスカート
 {jacket:{col:furry(C.fur),open:.035,pad:.055,arm:.045,to:.62,hem:.60},top:{lo:.55,hi:.845,col:f=>f[2]>0&&abs(f[0])<.014?plaid(C.ink,C.grey,C.white)(f):C.white},glove:{from:.72,col:C.black},skirt:{col:plaid(hex('#8d1f26'),C.ink,C.cream),flare:.1},boot:{from:.42,col:C.black,pad:.018},sole:.04,extra:(T,J,W)=>[{g:curtain(T,.72,TAU-.72,.16,{vol:.006}),...hr(C.red)},{g:bangs(T,.8,.12,.006),...hr(C.red)},
   M(outward(surf((u,v)=>{const a=(u-.5)*TAU,b=abs(a),E=b<.95?.33:mix(.33,-.62,sm(.95,1.35,b)),e=mix(PI/2,E,v),r=.137;return[cos(e)*sin(a)*r*.94,sin(e)*r+.012,cos(e)*cos(a)*r]},60,18,T)),(u,v)=>abs(u-.5)<.03?C.ink:hex('#e9e3d2'),2,.55),...ear(T,hex('#e9e3d2'),.13,.07),...[0,1,2].map(i=>M(sweep(v=>{const a=mix(-1.15,1.15,v);return[sin(a)*.145,-.030-i*.040,cos(a)*.160]},()=>.0055,T,7,30),C.silver,4,.4)),...[-.45,.45].map(a=>M(sweep(v=>[sin(a)*.145,.045-v*.155,cos(a)*.160],()=>.0055,T,7,12),C.silver,4,.4)),
   ...['L','R'].map(q=>M(ball(add(J['upperarm01.'+q],[q==='L'?.03:-.03,.035,0]),.095,W,[1,.62,.95]),hex('#e6dcc4'),1.6,.6)),cone(J,W,{len:.20,r0:.174,r1:.23,ply:.06,col:(u,v)=>{const x=u*22%1,y=v*3%1;return x<.16||y<.18?C.cream:x>.6&&y>.55?C.ink:hex('#8d1f26')}})]},
 // かりあげの1人: 白い上下と、銀の厚底
 {top:{lo:.50,hi:.80,col:satin(C.white)},pant:{to:1,col:satin(C.white),pad:.06},belt:C.white,shoe:C.silver,sole:.05,extra:T=>[M(cap(T,.0035,.62),(u,v,p,R)=>tint(hex('#e8dfc8'),.55+.6*R()),2,.38),choker(T,C.silver,-.165,.060)]}];

/* 2025〜26年「GALA」と『THE CORE』: 宇宙の服 */
const chrome=c=>f=>tint(c,.84+.30*abs(sin(f[1]*17+sin(f[0]*20)*1.2+f[2]*18))),plate=(a,b)=>f=>abs(((f[1]*9+abs(f[0])*4)%1)-.5)<.045?b:chrome(a)(f);
const core=[
 {jacket:{col:satin(C.white),open:.02,pad:.016,arm:.028,hem:.50},top:{lo:.5,hi:.82,col:C.silver},skirt:{col:satin(C.white),flare:.3},boot:{from:.2,col:C.white,pad:.014},extra:(T,J,W)=>{const Q=tip(T,-.20,.42,[-.03,.085,0]);return[{g:curtain(T,.80,TAU-.80,.34),...hr(C.white,v=>floor(v*15)%2?hex('#22222c'):hex('#dfe3ee'))},{g:bangs(T,.8,.10),...hr(hex('#dfe3ee'))},M(lathe([[.001,.075],[.07,.070],[.095,.030],[.13,.012],[.29,.050],[.292,.044],[.13,.002],[.09,.0]],Q,60),(u,v,p,R)=>tint(hex('#dfe8fb'),.9+.2*sin(u*TAU*44)+.3*R()),1.5,.6)]}},
 {top:{lo:.5,hi:.845,col:plate(hex('#2a2b33'),hex('#7d8496'))},sleeve:{to:1,col:plate(hex('#2a2b33'),hex('#7d8496')),pad:.012},glove:{from:.8,col:C.black},pant:{to:1,col:chrome(hex('#2c2d36')),pad:.03},boot:{from:.6,col:C.silver,pad:.016},shoe:C.silver,sole:.04,extra:(T,J,W)=>[...[[1.45,0],[1.1,.7],[1.1,-.7],[1.0,2.4],[1.0,-2.4],[.75,1.5],[.75,-1.5],[.72,.25],[.72,-.35],[.5,2.0],[.5,-2.0],[.55,3.1]].map(([e,a])=>{const p=on(e,a,.103);return M(spike(p,[p[0],p[1],p[2]],.0085,.062,T),C.silver,5,.35)}),...['L','R'].flatMap(q=>[0,1,2].map(i=>{const s=q==='L'?1:-1,p=add(J['upperarm01.'+q],[s*(.02+i*.02),.045-i*.01,0]);return M(spike(p,[s*(.3+i*.35),1,0],.016,.10,W),C.silver,3,.45)}))]},
 {skin:[...hex('#e2a11f'),0],top:{lo:.5,hi:.80,col:glit(C.gold)},pant:{to:1,col:glit(hex('#c9851a'))},boot:{from:.5,col:chrome(C.gold),pad:.012},extra:(T,J,W)=>[{g:curtain(T,.70,TAU-.70,.075,{vol:.012,wave:.01}),...hr(hex('#b87a14'))},{g:bangs(T,.78,.26,.015),...hr(hex('#d99a26'))},...['L','R'].flatMap(q=>[0,1,2].map(i=>{const s=q==='L'?1:-1;return M(spike(add(J['upperarm01.'+q],[s*.02,.03-i*.03,0]),[s,1-i*.55,-.1],.022,.16-i*.02,W),chromeU(C.gold),2.4,.5)})),cone(J,W,{len:.62,r0:.162,r1:.25,ply:.05,col:(u,v,p,R)=>tint(mix3(C.gold,C.red,v*.8),.6+.6*R())})]},
 {top:{lo:.5,hi:.82,col:satin(hex('#3a2f8f'))},sleeve:{to:1,col:satin(hex('#3a2f8f')),pad:.006},pant:{to:1,col:satin(hex('#2c2572')),pad:.045},shoe:hex('#2c2572'),extra:T=>{const Q=tip(T,-.12,-.50,[.03,.085,0]);return[{g:curtain(T,.80,TAU-.80,.13),...hr(hex('#efd980'))},{g:bangs(T),...hr(hex('#efd980'))},M(outward(surf((u,v)=>{const a=u*TAU,r=mix(.085,.30,v)*(1+.16*cos(a));return Q([cos(a)*r,.035+.05*sin(v*PI)+.05*v*cos(a),sin(a)*r])},64,10)),(u,v,p,R)=>R()>.94?C.silver:tint(hex('#3b2fa0'),.8+.25*v),1.6,.6),M(cap(T,.020,.55),hex('#3b2fa0'),1.2)]}},
 // 王冠と長い赤い髪
 {top:{lo:.57,hi:.79,col:f=>hypot(f[0],(f[1]/HT0-.70)*1.6)<.032?hex('#f08a1e'):plate(C.silver,C.white)(f),pad:.010},sleeve:{to:1,col:lace(C.white,C.silver),pad:.022},skirt:{col:C.white,flare:.1},pant:{to:.4,col:C.white},boot:{from:.1,col:C.white,pad:.012},extra:(T,J,W)=>[...long(T,hex('#d3414e'),.66),...Array.from({length:9},(_,i)=>{const a=(i-4)*.36,p=on(.50,a,.120);return[M(spike(p,[p[0]*.5,.13,p[2]*.5],.020,i%2?.07:.11,T),chromeU(C.silver),3,.45),M(ball(on(.42,a,.126),.015,T),hex('#f08a1e'),4,.4)]}).flat(),M(outward(surf((u,v)=>{const a=mix(-1.6,1.6,u),p=on(mix(.28,.56,v),a,.121);return p},40,6,T)),chromeU(C.silver),2.4,.5),cone(J,W,{len:.60,r0:.168,r1:.27,ply:.07,col:lace2(C.white,C.silver)})]},
 // 大きな丸い飾りと、うすい桃色のベール
 {jacket:{col:satin(hex('#f4dfe4')),open:.0,pad:.012,to:0,hem:.50},top:{lo:.5,hi:.84,col:hex('#f4dfe4')},glove:{from:.2,col:C.white,pad:.006},skirt:{col:satin(hex('#f4dfe4')),flare:.1},pant:{to:.9,col:hex('#f4dfe4')},leg:C.white,boot:{from:.3,col:C.white},extra:(T,J,W)=>[...long(T,hex('#17151c'),.10),veil(T,.60,{a:.95,col:hex('#f3d9e0'),vol:.028}),M(outward(surf((u,v)=>{const a=u*TAU,r=.185*sqrt(v);return tip(T,-.16,0,[0,.135,-.075])([cos(a)*r,sin(a)*r,.045*(1-v)])},48,12)),(u,v)=>tint(hex('#fbeef1'),.86+.14*sin(u*TAU*30)*v),2.4,.6),M(outward(surf((u,v)=>{const a=u*TAU,r=.185*sqrt(v);return tip(T,-.16,0,[0,.135,-.080])([cos(a)*r,sin(a)*r,0])},40,4)),hex('#e7c6cf'),.6),cone(J,W,{len:.62,r0:.168,r1:.21,col:satin(hex('#f4dfe4'))})]},
 // 銀のロボット
 {top:{lo:.5,hi:.845,col:plate(C.silver,hex('#5f6678')),pad:.008},sleeve:{to:1,col:plate(C.silver,hex('#5f6678')),pad:.014},glove:{from:.8,col:C.silver,pad:.004},pant:{to:1,col:plate(C.silver,hex('#5f6678')),pad:.010},boot:{from:.55,col:chrome(C.silver),pad:.022},sole:.03,extra:(T,J,W)=>[...long(T,hex('#b7a6c6'),.10),...[-1,1].flatMap(s=>[M(ball([s*.108,.0,.0],.036,T,[.5,1,1]),chromeU(C.silver),3,.45),M(ball([s*.124,.0,.0],.018,T,[.5,1,1]),hex('#2b6fe0'),5,.4),...[0,1,2,3].map(i=>({g:sweep(line([s*.10,.03,-.02],[s*(.15+.02*i),.10+.03*i,-.05],[s*(.19+.03*i),.02+.05*i,-.09],[s*(.20+.04*i),-.12-.03*i,-.10]),v=>.0045*(1-.5*v),T,6,26),col:flat(i%2?hex('#3f7fe8'):C.silver),w:3,size:.35}))]),...['L','R'].flatMap(q=>{const s=q==='L'?1:-1,c=add(J['upperarm01.'+q],[s*.03,.03,0]);return[M(ball(c,.085,W,[1,.85,1]),chromeU(C.silver),1.8,.6),M(ball(add(c,[s*.03,.0,.065]),.030,W),hex('#2b6fe0'),4,.45)]}),choker(T,hex('#8fc8ff'),-.165,.066)]}];
function chromeU(c){return(u,v)=>tint(c,.65+.6*abs(sin(u*9+v*5)))}function mix3(a,b,k){return a.map((v,i)=>mix(v,b[i],clamp(k)))}function lace2(a,b){return(u,v)=>sin(u*240)*sin(v*60)>.2?b:a}

// 立つ場所。後ろに4人、前に3人。[ポーズ, 左右, 場所x, 奥行き, 向き]
const RISE=.27,back=[[-.72,.26],[-.245,.06],[.245,-.06],[.72,-.26]],front=[[-.49,.14],[0,0],[.49,-.14]];
const spot=(list,k,s=.79)=>list.flatMap((o,i)=>{const b=i<4,[x,ry]=b?back[i]:front[i-4],[p,mir]=k[i];return figure(o,p,[x,(b?RISE:0)+.035,b?-.14:.34-.04*abs(i-5)],{ry,s,mir})});
const cast={
 star:()=>spot([star[0],star[1],star[2],star[3],star[4],star[5],star[6]],[[2,0],[2,1],[3,1],[2,1],[1,1],[0,0],[6,0]]),
 dna:()=>spot([dna[0],dna[4],dna[6],dna[2],dna[1],dna[3],dna[5]],[[4,0],[4,1],[1,0],[4,1],[1,1],[4,0],[2,0]]),
 wolf:()=>spot([wolf[0],wolf[3],wolf[2],wolf[4],wolf[1],wolf[5],wolf[6]],[[1,1],[4,0],[3,0],[2,1],[7,0],[7,1],[5,0]]),
 core:()=>spot([core[0],core[1],core[2],core[3],core[4],core[5],core[6]],[[1,1],[7,0],[3,0],[1,0],[2,0],[0,0],[7,1]])};
export const group=(k,W)=>crew(cast[k](),W);
