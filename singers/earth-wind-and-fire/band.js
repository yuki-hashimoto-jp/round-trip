// 3人の姿(モーリス、フィリップ、ヴァーディン)。体は people.js、色と髪と持ち物はここ。顔は作らない(目、鼻、口なし)
import {hex,tint,mix,clamp,sm,unit,add,cross,TAU} from '../parts.js';
import {surf,lathe,tube,ring,box,quad,place,chain,person,outward,crew} from './shapes.js';import {H,B} from './people.js';
const {sin,cos,abs,PI,atan2,hypot,max,min,sqrt,exp}=Math,S=c=>[...hex(c),255],flat=c=>()=>c;
const SK={M:S('#80502f'),P:S('#8f5d3a'),V:S('#855434')},white=hex('#efece4'),black=hex('#1b1a1e'),silver=hex('#c9ced8'),gold=hex('#e0a42e'),dark=hex('#231a15');
const wob=(x,y,z,k=1)=>sin(x*61*k+sin(y*47*k)*1.7)+sin(y*53*k+sin(z*59*k)*1.9)+sin(z*67*k+sin(x*41*k)*1.5);
const ang=(f,w)=>{const c=H[w].hc,x=f[0]-c[0],y=f[1]-c[1],z=f[2]-c[2];return[atan2(x,z),atan2(y,hypot(x,z))]};
// 光る布。小さな粒ごとに明るさを変える
const glit=(c,f,R,a=.55)=>{const v=R();return tint(c,v>.90?1.5:1-a*.5+a*v)};
const satin=(c,f)=>tint(c,.95+.07*sin(f[1]*58+sin(f[0]*31)*2+f[2]*40));
const stud=(f,sx=.030)=>{const x=((f[0]/sx)%1+1.5)%1-.5,y=(f[1]/sx+(Math.round(f[0]/sx)&1)*.5)%1-.5;return x*x+y*y<.045};
// 前を開けた上着の、開いた幅。y=背に対する高さ
const open=(y,b,w0,w1)=>y<b?0:mix(w0,w1,sm(b,.83,y));
const lapel=(f,y,o,w)=>f[2]>-.01&&f[3]<.5&&abs(f[0])>o&&abs(f[0])<o+w;

/* 色。f=まっすぐ立った姿勢での [x,y,z,腕,手,頭,足,割合] */
const parts=(f,w,waist=.485)=>{const y=f[1]/H[w].H;return{y,x:abs(f[0]),front:f[2]>0&&f[3]<.5,arm:f[3]>.5&&f[4]<=.55,leg:f[3]<.5&&y<waist,foot:f[6]>.5||y<.040,skin:f[4]>.55||f[5]>.35||(y>.862&&f[3]<.4)}};
const head=(f,w)=>{if(w==='M'&&f[5]>.5){const[a,e]=ang(f,w),x=abs(a);if((e<-.50&&x<1.35)||(x>.86&&x<1.45&&e<.18&&e>-.7)||(e<-.34&&x>.60&&x<1.2))return tint(dark,1.25)}return SK[w]};
const wear={
 M1975:(f,p,R)=>{const q=parts(f,'M');if(q.skin)return head(f,'M');if(q.foot)return white;if(q.leg)return satin(q.y>.462&&q.y<.485?hex('#cfc7b4'):white,f);if(q.arm)return f[7]>.90?hex('#d8d0be'):satin(white,f);
   const o=open(q.y,.655,.006,.082);if(q.front&&q.x<o){const n=(q.y-.735)*1.64-q.x*q.x*9;return abs(n)<.006||abs(n+.036)<.005?gold:SK.M}if(q.front&&q.y>.655&&(abs(q.x-o)<.004||abs(q.x-o-.052)<.0035))return hex('#9b9484');return q.front&&q.y<=.655&&(q.x<.0035||(abs(q.x-.016)<.007&&(q.y*26)%1<.22))?hex('#a89f8c'):satin(white,f)},
 M1978:(f,p,R)=>{const q=parts(f,'M',.55);if(q.skin)return head(f,'M');if(q.foot)return hex('#d9b25a');if(q.leg)return abs(f[2])<.012&&q.x>.10?gold:satin(white,f);if(q.arm)return f[7]>.80?gold:satin(white,f);
   const s=((f[0]*1.0+f[1]*1.15)/.105%1+1)%1,o=open(q.y,.735,.004,.060);if(q.front&&q.x<o)return SK.M;if(q.front&&q.y>.735&&q.x<o+.010)return black;if(q.y<.572||(q.y>.83))return black;return s<.13||(s>.33&&s<.42)?black:s<.33?hex('#ffd25e'):satin(hex('#ee8f1c'),f)},
 Mabout:(f,p,R)=>{const q=parts(f,'M',.55);if(q.skin)return head(f,'M');if(q.foot)return silver;if(q.leg)return abs(f[2])<.010&&q.x>.10&&(q.y*90)%1<.5?white:satin(hex('#b7abc6'),f);if(q.arm)return f[7]>.82?white:SK.M;const o=open(q.y,.60,.03,.092);if(q.front&&q.x<o)return SK.M;return glit(gold,f,R)},
 M1981:(f,p,R)=>{const q=parts(f,'M');if(q.skin)return head(f,'M');if(q.foot)return black;if(q.leg)return tint(black,1.25+.2*sin(f[1]*70));if(q.arm)return glit(silver,f,R);const o=open(q.y,.40,.05,.088);if(q.front&&q.x<o)return q.y<.515?hex('#3a3f55'):q.x<.05-(.80-q.y)*.10||q.y>.70?SK.M:hex('#2c2f42');if(lapel(f,q.y,o,.012))return hex('#eef4ff');return glit(silver,f,R)},
 P1975:(f,p,R)=>{const q=parts(f,'P',.565);if(f[3]>.5&&f[4]<.7&&f[7]>.70&&f[7]<.835)return white;if(q.skin||q.arm)return SK.P;if(q.foot)return hex('#d9b25a');if(q.leg)return q.y>.545?hex('#8a5a12'):tint(gold,.93+.13*sin(f[1]*46+f[0]*60)*sin(f[2]*50+1));const nk=(f[2]>0?.725:.775)+sm(.03,.10,q.x)*.09;if(q.y>nk||(q.x>.128&&q.y>.70))return SK.P;if(q.y>nk-.012)return gold;return !R.flat&&stud(f)?hex('#c8962e'):white},
 P1978:(f,p,R)=>{const q=parts(f,'P',.55);if(q.skin)return SK.P;if(q.foot)return white;if(q.leg)return satin(hex('#e9e2c4'),f);const o=open(q.y,.70,.004,.070);if(q.front&&q.x<o)return SK.P;if(q.front&&q.y>.70&&q.x<o+.011)return hex('#2d5a2c');if((q.y<.572&&!q.arm)||(q.arm&&f[7]>.89))return hex('#2d5a2c');const a=abs(((f[0]+.4)/.085%1)-.5)+abs((f[1]/.105%1)-.5);if(R.flat&&q.arm)return hex('#e8c531');return a<.17?hex('#f6e7a0'):a<.33?hex('#3f8a3c'):satin(hex('#e8c531'),f)},
 Pabout:(f,p,R)=>{const q=parts(f,'P',.565);if(f[3]>.5&&f[4]<.7&&f[7]>.70&&f[7]<.835)return white;if(q.skin||q.arm)return SK.P;if(q.foot)return hex('#d9b25a');if(q.leg)return tint(gold,.93+.13*sin(f[1]*46+f[0]*60));const nk=(f[2]>0?.725:.775)+sm(.03,.10,q.x)*.09;if(q.y>nk)return SK.P;return !R.flat&&stud(f)?hex('#c8962e'):white},
 P1981:(f,p,R)=>{const q=parts(f,'P');if(q.skin)return SK.P;if(q.foot)return white;if(q.leg)return satin(hex('#e8e4ee'),f);if(q.arm)return glit(hex('#e2b04a'),f,R);const o=open(q.y,.56,.02,.084);if(q.front&&q.x<o)return SK.P;if(lapel(f,q.y,o,.011))return hex('#fff0c4');return glit(hex('#e2b04a'),f,R)},
 V1975:(f,p,R)=>{const q=parts(f,'V');if(q.skin)return SK.V;if(q.foot)return silver;if(q.leg)return q.y>.462?gold:abs(f[2])<.012&&q.x>.10?gold:satin(hex('#a9b0be'),f);if(q.arm)return f[7]>.88?gold:glit(silver,f,R,.35);const o=open(q.y,.40,.042,.095);if(q.front&&q.x<o)return SK.V;if(lapel(f,q.y,o,.013))return gold;return glit(silver,f,R,.35)},
 V1978:(f,p,R)=>{const q=parts(f,'V');if(q.skin)return SK.V;if(q.foot)return gold;if(q.leg)return satin(hex('#b3271e'),f);if(q.arm)return f[7]>.88?hex('#fff0c4'):glit(gold,f,R,.4);const o=open(q.y,.40,.040,.092);if(q.front&&q.x<o)return SK.V;if(lapel(f,q.y,o,.012))return hex('#fff0c4');return glit(gold,f,R,.4)},
 V1981:(f,p,R)=>{const q=parts(f,'V');if(q.skin)return SK.V;if(q.foot)return black;if(q.leg)return tint(black,1.25+.2*sin(f[1]*70));if(q.arm)return glit(((f[7]*9)%1)<.3?gold:silver,f,R);const o=open(q.y,.40,.040,.092);if(q.front&&q.x<o)return SK.V;return glit(((q.y*22+q.x*8)%1)<.3?gold:silver,f,R)}};
wear.Vabout=wear.V1975;

/* 髪。頭の向きに合わせた、うすい所のある球。line=生えぎわ(前、こめかみ、横、後ろ) */
const line=(a,l)=>{const A=[0,.55,1.0,1.35,1.75,2.2,3.2];for(let i=1;i<7;i++)if(a<=A[i])return mix(l[i-1],l[i],(a-A[i-1])/(A[i]-A[i-1]));return l[6]};
const LN={M:[.86,.62,.62,.16,-.22,-.50,-.62],P:[.60,.56,.42,.06,-.24,-.52,-.64],V:[.62,.58,.46,.10,-.2,-.5,-.6]};
const afro=(T,l,h,top)=>outward(surf((u,v)=>{const a=(u-.5)*TAU,E=line(abs(a),l),el=mix(PI/2,E-.10,v**.9),e=sm(-.10,.34,el-E),n=wob(cos(el)*sin(a),sin(el),cos(el)*cos(a),.16),r=mix(.074,.100+h+top*sm(.2,1.3,el),e**.6)+.0035*n*e,q=cos(el)*r;return[q*sin(a)*.94,sin(el)*r,q*cos(a)-.004]},72,30,T));
const lock=(T,len,fl)=>outward(surf((u,v)=>{const a=mix(.95,TAU-.95,u),b=min(a,TAU-a),d=mix(len*.72,len,sm(.9,1.9,b)),y=mix(.03,-d,v),r=.104+.020*sm(0,.35,v)+fl*v*v,w=.010*sin(a*19+v*7)*v+.005*sin(a*43);return[sin(a)*(r+w)*.96,y-.012*sin(a*13)*v,cos(a)*(r+w)-.010-.02*v]},90,24,T));
const curl=c=>(u,v,p,R)=>tint(c,.62+.8*R()+.22*sin(wob(p[0],p[1],p[2],1.7)*3));

/* 持ち物 */
const mic=(J,s,T)=>{const h=J['finger3-1.'+s],to=add(add(J.hc,J.hz,.125),J.hy,-.052),d=unit(add(to,h,-1)),a=add(to,d,-.155),up=abs(d[1])>.9?[1,0,0]:[0,1,0],x=unit(cross(up,d)),z=cross(x,d),F=([X,Y,Z])=>T(add(add(add(a,x,X),d,Y),z,Z));
  return[{g:outward(lathe([[.001,0],[.012,.004],[.017,.110],[.018,.112]],F,20)),col:flat(hex('#2a2a30')),w:3,size:.4},{g:outward(lathe([[.018,.112],[.029,.128],[.030,.146],[.020,.166],[.001,.172]],F,22)),col:(u,v)=>(v*14)%1<.3||(u*16)%1<.25?hex('#8b8f99'):silver,w:3.4,size:.4}]};
// ベース。胴は輪かくを変えた板、ネックの先は左手のほう
const bassy=(dy,T,c)=>{const a=[-.105,1.015+dy,.215],b=[.70,1.325+dy,.235],X=unit(add(b,a,-1)),Z=unit(cross(X,[0,1,0])),Y=cross(Z,X),F=([x,y,z])=>T(add(add(add(a,X,x),Y,y),Z,z));
  const out=t=>{const h=t*TAU,c=cos(h),s=sin(h);let r=.150+.028*cos(2*h)-.020*cos(4*h)+.03*exp(-((abs(h>PI?h-TAU:h)-.62)**2)*14);return[c*r*1.12-.01,s*r*.92]};
  const face=k=>surf((u,v)=>{const[x,y]=out(u);return[x*v,y*v,k*(.020-.010*v**6)]},60,10,F),side=surf((u,v)=>{const[x,y]=out(u);return[x,y,mix(-.010,.010,v)]},60,2,F),fc=(u,v)=>{const[x,y]=out(u).map(q=>q*v);return v>.955?black:(abs(x-.045)<.012||abs(x+.018)<.012)&&abs(y)<.040?black:abs(x+.088)<.012&&abs(y)<.034?silver:(y<-.020&&x>-.06&&x<.10&&y>-.085)?white:c};
  const slab=(x0,x1,w,z0,d,col,W)=>box(x1-x0,w,d,([x,y,z])=>F([x+(x0+x1)/2,y-w/2,z+z0])).map(g=>({g:outward(g),col,w:W,size:.4}));
  const L=hypot(...add(b,a,-1)),neck=slab(.10,L-.02,.040,.026,.018,(u,v)=>hex('#6b4124'),2.6),hd=slab(L-.02,L+.11,.075,.020,.016,flat(c),2.4);neck[0].col=u=>(u*17)%1<.07?silver:hex('#4a2c1a');
  return[{g:orient(face(1),F,1),col:fc,w:2.2,size:.5},{g:orient(face(-1),F,-1),col:flat(tint(c,.6)),w:.8},{g:outward(side),col:flat(tint(c,.75)),w:2},...neck,...hd,...[-.0105,-.0035,.0035,.0105].map(y=>({g:outward(tube([[-.09,y,.034],[L+.04,y,.038]].map(q=>q),.0013,F,6)),col:flat(hex('#f2f4fa')),w:9,size:.24})),
    ...[0,1,2,3].map(i=>({g:outward(tube([[L+.005+i*.028,.036,.02],[L+.005+i*.028,.062,.02]],.007,F,8)),col:flat(silver),w:3,size:.35}))]};
const orient=(g,F,k)=>{const o=F([0,0,0]),z=add(F([0,0,1]),o,-1);let d=0;for(const n of g.n)d+=n[0]*z[0]+n[1]*z[1]+n[2]*z[2];if(d*k<0)g.n=g.n.map(n=>n.map(v=>-v));return g};
const conga=(x,z,h,r,c)=>{const T=place([x,0,z]);return[{g:outward(lathe([[r*.70,.0],[r*.86,h*.25],[r*1.12,h*.62],[r*1.02,h*.93],[r*1.0,h]],T,36)),col:(u,v)=>v>.90?silver:abs(v-.30)<.015||abs(v-.72)<.015?gold:tint(c,.82+.25*sin(u*TAU*14)),w:1.3},{g:orient(surf((u,v)=>[cos(u*TAU)*r*v,h+.004,-sin(u*TAU)*r*v],36,6,T),q=>[q[0],q[2],q[1]],1),col:(u,v)=>v>.93?silver:tint(hex('#efe0c2'),1.05-.18*v),w:1.5}]};
// 靴: 厚い底
const shoes=(g,T,c,h)=>['L','R'].map((q,i)=>{const a=g.J['foot.'+q],b=g.J['toe3-1.'+q],d=unit(add(b,a,-1)),x=unit(cross([0,1,0],d)),y=cross(d,x),at=(l,u,v)=>T(add(add(add(add(a,[0,-.062,0]),d,l),x,u),y,v-h));
  return{g:outward(surf((u,v)=>{const l=mix(-.080,.190,v),e=sqrt(max(0,1-abs(v*2-1)**4.5)),W=(.040+.012*sm(.35,.75,v))*e,Hh=(mix(.112,.052,sm(.28,.72,v))+h)*e**.6,t=u*TAU,C=cos(t),s=sin(t);return at(l,Math.sign(C)*abs(C)**.75*W,Hh*(.5+.5*Math.sign(s)*abs(s)**.6))},24,24)),col:(u,v)=>sin(u*TAU)<-.55?tint(c,.55):c,w:1.3}});

/* 1人ぶん。look=色、k=体の形の番号、o=足もと、ry=向き、s=大きさ、kind=9 で宙に浮く */
function figure(w,look,k,o,{ry=0,s=1,kind=0,rx=0}={}){
  const g=person(H,B,w,k),T=place(o,{ry,s,rx}),N=place([0,0,0],{ry,rx}),out=[];g.sc=s;const J=g.J,HT=([x,y,z])=>T(add(add(add(J.hc,J.hx,x),J.hy,y),J.hz,z));g.p=g.p.map(T);g.n=g.n.map(N);
  const c=wear[w+look];out.push({g,col:c,size:f=>f[4]>.5?.55:f[5]>.6?.62:.95});
  const boot={M1975:white,M1978:hex('#d9b25a'),Mabout:silver,M1981:black,P1975:hex('#d9b25a'),P1978:white,Pabout:hex('#d9b25a'),P1981:white,V1975:silver,Vabout:silver,V1978:gold,V1981:black}[w+look];out.push(...shoes(g,T,boot,.012));
  if(w==='V'){out.push({g:afro(HT,LN.V,.022,.012),col:curl(dark),w:1.5,size:.42,fuzz:.007},{g:lock(HT,look==='1981'?.25:.31,kind===9?.085:.045),col:(u,v,p,R)=>tint(dark,.55+.75*R()+.5*max(0,sin(u*150+v*9))),w:1.5,size:.42,fuzz:.008},...bassy([-.03,-.03,.0][k],T,{1975:hex('#d9b27c'),about:hex('#d9b27c'),1978:white,1981:hex('#c22a1c')}[look]))}
  else{const M=w==='M',h=M?{1975:.046,1978:.030,about:.034,1981:.024}[look]:{1975:.040,1978:.036,about:.040,1981:.026}[look];out.push({g:afro(HT,LN[w],h,M?.004:.010),col:curl(M?hex('#241b16'):hex('#2b1f18')),w:1.7,size:.46,fuzz:.011});
    if(!M&&look!=='1978')out.push({g:outward(surf((u,v)=>{const a=(u-.5)*TAU,b=v*TAU,r=mix(.103,.112+h*.9,sm(.7,1.5,abs(a)))+.0045*cos(b);return[sin(a)*r*.92,.040+.011*sin(b)-.012*sm(.8,2,abs(a)),cos(a)*r*1.0+.004]},90,8,HT)),col:(u,v,p,R)=>glit(gold,0,R,.4),w:3,size:.4});
    if(!(M&&k===0))out.push(...mic(J,{M1:'R',M2:'L',P0:'R',P1:'L',P2:'R'}[w+k],T))}
  return out.map(q=>({kind,...q}));
}
const cast={
 about:()=>[...figure('M','about',1,[0,.10,.42],{s:.80}),...figure('P','about',1,[-.62,.12,.10],{s:.80,ry:.12}),...figure('V','about',1,[.60,.24,.10],{s:.80,ry:-.18,kind:9})],
 1975:()=>[...figure('M','1975',0,[0,.02,.20],{s:.94}),...figure('P','1975',0,[-.80,.02,-.18],{s:.90,ry:.22}),...figure('V','1975',0,[.70,.30,-.20],{s:.90,ry:-.22,kind:9}),...conga(-.42,.16,.62,.115,hex('#b5371f')),...conga(-.70,.30,.56,.125,hex('#b5371f'))],
 1978:()=>[...figure('M','1978',1,[0,.145,.30],{s:.68}),...figure('P','1978',1,[-.66,.145,.12],{s:.68,ry:.12}),...figure('V','1978',1,[.64,.145,.12],{s:.68,ry:-.15})],
 1981:()=>[...figure('M','1981',2,[.04,.145,.52],{s:.76}),...figure('P','1981',2,[-.70,.145,.12],{s:.76,ry:.14}),...figure('V','1981',2,[.62,.145,.10],{s:.76,ry:-.16})]};
export const band=(look,W)=>crew(cast[look](),W);
