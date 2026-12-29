// twenty one pilots だけの部分: 色、ドラム、小物、場面
// 2人の場所: ジョシュ = ドラムの奥のいす SEAT、タイラー = マイクの後ろ MIC。アバターはここに入れる
import {hex,tint,mix,clamp,sm,unit,add,TAU} from '../parts.js';
import {place,chain,surf,lathe,tube,ring,quad,box,person} from './shapes.js';import {H,B} from './people.js';
const {sin,cos,abs,PI,floor:fl}=Math;
export const SEAT=[.42,.62,-.86],MIC=[-.54,0,.64];
const K=[.42,.1,-.22],HIT=[K[0]+.47,K[1]+.625,K[2]-.05]; // ドラムの中心と、スティックが当たる所(スネアの面)
const red=hex('#d8402f'),white=hex('#ece7dc'),blk=hex('#26262b'),yel=hex('#fce300'),olive=hex('#59613a'),steel=hex('#9b9da6'),brass=hex('#c9a45a');
const flat=c=>()=>c,k3=(x,y,z)=>[K[0]+x,K[1]+y,K[2]+z];
const cap=(r,y,n=5)=>Array.from({length:n+1},(_,i)=>[r*(1-i/n)+1e-4,y]);

// 太鼓1つ: 胴、上下の面、ふち
const drum=(r,h,T,C,tag)=>[
  {g:lathe([[r,0],[r,h*.2],[r,h*.4],[r,h*.6],[r,h*.8],[r,h]],T,110),col:(u,v)=>C.shell(u,v,tag),kind:14},
  {g:lathe(cap(r,h,tag==='bass'?18:8),T,tag==='bass'?110:40),col:(u,v)=>C.head(v,u,tag),kind:14},{g:lathe(cap(r,0),T),col:flat(tint(C.shell(.1,.1,tag),.6)),kind:14,w:.4},
  {g:ring(r+.006,.011,chain(T,p=>[p[0],p[1]+h,p[2]])),col:flat(C.hoop),kind:14,w:1.8},{g:ring(r+.006,.011,T),col:flat(C.hoop),kind:14,w:1.8}];
const cymbal=(r,T,C)=>({g:lathe([[.004,.035],[.03,.03],[.045,.012],[r*.5,.004],[r,-.012]],T,56),col:(u,v)=>tint(C.cym,.82+.25*abs(sin(v*46))),kind:14,w:1.5});
const pole=(x,z,y,C)=>[{g:tube([k3(x,.02,z),k3(x,y,z)],.009),col:flat(C.metal),kind:14,w:2},...[0,1,2].map(i=>{const a=i/3*TAU+.4;return{g:tube([k3(x,.24,z),k3(x+cos(a)*.19,.012,z+sin(a)*.19)],.007),col:flat(C.metal),kind:14,w:2}})];
function kit(L){const C=L.kit,x90={rx:PI/2};return[L.drummer(),...shoes('J',singer.looks.indexOf(L),14),
  ...drum(.29,.40,place(k3(0,.30,-.12),x90),C,'bass'),
  ...drum(.125,.18,place(k3(-.17,.68,.02),{rx:-.38}),C,'tom'),...drum(.14,.19,place(k3(.16,.68,.02),{rx:-.38}),C,'tom'),
  ...drum(.20,.36,place(k3(-.52,.20,-.18)),C,'floor'),...drum(.175,.125,place(k3(.47,.50,-.05)),C,'snare'),
  {g:tube([k3(0,.58,.02),k3(0,.74,.02)],.016),col:flat(C.metal),kind:14},{g:tube([k3(-.17,.74,.04),k3(.16,.74,.04)],.011),col:flat(C.metal),kind:14},
  ...[0,1,2].map(i=>{const a=i/3*TAU+.5;return{g:tube([k3(-.52+cos(a)*.205,.34,-.18+sin(a)*.205),k3(-.52+cos(a)*.215,.0,-.18+sin(a)*.215)],.009),col:flat(C.metal),kind:14}}),
  ...pole(.47,-.05,.5,C),...pole(.80,-.20,.94,C),cymbal(.175,place(k3(.80,.88,-.20)),C),cymbal(.175,place(k3(.80,.915,-.20),{rz:PI}),C),
  ...pole(-.52,.12,1.22,C),cymbal(.25,place(k3(-.52,1.2,.12),{rx:.3,rz:-.16}),C),...pole(.40,.14,1.28,C),cymbal(.235,place(k3(.40,1.26,.14),{rx:.32,rz:.14}),C),
  // いすと台
  {g:lathe([[.001,.06],[.15,.06],[.165,.035],[.15,0],[.02,0]],place(k3(0,.44,-.70))),col:flat(C.seat),kind:14},...pole(0,-.70,.45,C),
  {g:lathe(cap(1.02,.1),place([K[0],0,K[2]-.12]),72),col:(u,v)=>C.riser(u,1-v),kind:14,w:.42},{g:lathe([[1.02,0],[1.02,.1]],place([K[0],0,K[2]-.12]),72),col:flat(C.edge),kind:14,w:1.2},
  // スティック2本。15 は場面の変わり目にスネアを打つ
  stick([HIT[0]+.03,HIT[1]+.10,HIT[2]-.42],[HIT[0],HIT[1]+.012,HIT[2]],15,C),stick([HIT[0]-.66,HIT[1]+.20,HIT[2]-.34],[HIT[0]-.60,HIT[1]+.21,HIT[2]+.07],16,C),
  // マイクとスタンド
  {g:lathe([[.001,.03],[.13,.022],[.14,0]],place(MIC)),col:flat(C.metal),kind:14},{g:tube([add(MIC,[0,.02,0]),add(MIC,[0,1.36,0])],.010),col:flat(C.metal),kind:14,w:2},
  {g:lathe([[.012,-.16],[.021,-.01],[.034,.0],[.038,.03],[.030,.058],[.001,.068]],place(add(MIC,[0,1.42,-.05]),{rx:-.75}),20),col:(u,v)=>v>.38?tint(steel,.75+.5*(fl(u*20)+fl(v*24))%2*.5):blk,kind:14,w:2.4}]}
const stick=(a,b,kind,C)=>({g:tube([a,add(a,add(b,a,-1),.8),b],.0085),col:(u,v)=>v>.93?tint(C.stick,1.2):C.stick,kind,w:3});
// 床: 盤の溝のような同心円。打つと波が走る
const floor=(L,n)=>{let i=0;return R=>{const q=Math.sqrt((++i*.618034)%1*.985+.015),g=Math.round(q*26)/26,r=g*2.25,t=R()*TAU,c=L.ground(g,t);return[[.1+cos(t)*r,.004,-.2+sin(t)*r],[0,1,0],c,.5+.25*R()]}};
const dust=c=>({pt:R=>{const t=R()*TAU,q=.6+Math.sqrt(R())*1.4;return[[cos(t)*q,R()*2.4,sin(t)*q],[0,1,0],c,1]},share:.012,kind:7});
const stripes=(u,n,w)=>abs((u*n)%1-.5)<w;

/* 2015まで: アップライトピアノ */
function piano(){const T=place([-.98,0,-.62],{ry:.42}),W=hex('#7b4a32'),D=hex('#5b3423'),all=(b,c,w)=>b.map(g=>({g,col:typeof c==='function'?c:flat(c),w})),at=(x,y,z)=>chain(T,p=>[p[0]+x,p[1]+y,p[2]+z]);
  return[...all(box(1.12,1.12,.26,at(0,.03,-.12)),(u,v,p)=>p[1]>1.10?tint(W,1.15):v>.62&&v<.93&&u>.05&&u<.95&&(v<.64||v>.91||u<.06||u>.94)?D:W),
    ...all(box(1.18,.03,.32,at(0,1.15,-.10)),tint(W,1.1)),...all(box(1.12,.09,.26,at(0,.60,.13)),D),
    {g:quad([-.5,.696,.12],[.5,.696,.12],[.5,.696,.255],[-.5,.696,.255],T,1),col:(u,v)=>{const k=u*35,i=fl(k)%7,e=k%1;return v<.62&&((e>.7&&[0,1,3,4,5].includes(i))||(e<.3&&[1,2,4,5,6].includes(i)))?hex('#17161a'):e<.06||e>.94?hex('#77736b'):white},w:3,size:.45},
    ...all([-1,1].flatMap(s=>box(.07,.6,.07,at(s*.51,0,.21))),D),...all(box(.42,.02,.17,at(0,1.18,-.02)),D),...all(box(.62,.05,.28,at(0,.44,.56)),hex('#2b2a2f')),...all([-1,1].flatMap(s=>[-1,1].flatMap(z=>box(.035,.44,.035,at(s*.27,0,.56+z*.1)))),D)]}
/* 2015: 三輪車(「Stressed Out」の映像)と、赤いニット帽 */
function trike(){const T=place([-.95,0,.02],{ry:-1.0,s:1.0}),wheel=(x,z,r,w)=>{const Q=chain(T,place([x,r,z],{rx:PI/2}));return[{g:ring(r-w,w,Q),col:flat(hex('#3a3a41')),w:1.5},{g:lathe([[.02,.012],[r-w*1.6,.004]],Q),col:u=>stripes(u,10,.11)?white:hex('#131317'),w:1.6},{g:lathe([[.001,.03],[.028,.02],[.028,-.02],[.001,-.03]],Q,14),col:flat(white)}]},t=(p,r,c=red)=>({g:tube(p,r,T),col:flat(c),w:1.6});
  return[...wheel(.30,0,.205,.024),...wheel(-.30,.17,.125,.02),...wheel(-.30,-.17,.125,.02),t([[-.30,.125,-.17],[-.30,.125,.17]],.012,steel),t([[-.30,.14,0],[-.16,.30,0],[.08,.34,0],[.20,.52,0]],.021),t([[.30,.205,.045],[.24,.42,.04],[.19,.60,0]],.013),t([[.30,.205,-.045],[.24,.42,-.04],[.19,.60,0]],.013),t([[.19,.60,0],[.17,.66,0]],.012,steel),t([[.08,.70,.21],[.16,.67,.12],[.17,.66,0],[.16,.67,-.12],[.08,.70,-.21]],.011,steel),t([[.04,.715,.23],[.12,.69,.17]],.018,white),t([[.04,.715,-.23],[.12,.69,-.17]],.018,white),
    {g:lathe([[.001,.03],[.09,.028],[.115,.0],[.09,-.02],[.001,-.022]],chain(T,p=>[p[0]*1.15-.13,p[1]+.37,p[2]*.95])),col:flat(blk)},t([[.30,.205,.06],[.30,.13,.06],[.30,.13,.13]],.010,steel),t([[.30,.205,-.06],[.30,.28,-.06],[.30,.28,-.13]],.010,steel)]}
/* 2018: 燃える車。特定の車種には似せない */
function car(){const T=place([-.62,0,-1.22],{ry:PI+.42}),L=1.12,body=hex('#34343a'),line=(P,x)=>{for(let i=1;i<P.length;i++)if(x<=P[i][0])return mix(P[i-1][1],P[i][1],sm(P[i-1][0],P[i][0],x));return P[P.length-1][1]};
  const top=[[-1,.40],[-.93,.50],[-.45,.545],[.35,.56],[.92,.50],[1,.40]],half=x=>.40*(1-.22*Math.pow(abs(x),7));
  const shell=surf((u,v)=>{const x=v*2-1,a=(u-.25)*TAU,c=cos(a),s=sin(a),h=line(top,x),b=.17,q=.28,w=half(x);return[x*L,(h+b)/2+(h-b)/2*Math.sign(s)*abs(s)**q,w*Math.sign(c)*abs(c)**q]},56,48,T);
  const ends=[-1,1].map(x=>quad([x*L,.20,-.31],[x*L,.20,.31],[x*L,.40,.31],[x*L,.40,-.31],T,8));
  const cab=surf((u,v)=>{const a=(u-.25)*TAU,c=cos(a),s=sin(a),q=.3,X=Math.sign(c)*abs(c)**q,Z=Math.sign(s)*abs(s)**q,e=1-(1-v)**1;return[(X>0?mix(.40,.20,e):mix(.60,.40,e))*X-.04,.53+.23*v,mix(.36,.27,v)*Z]},64,10,T),roof=quad([-.44,.763,.27],[.16,.763,.27],[.16,.763,-.27],[-.44,.763,-.27],T,8);
  const wheel=(x,z)=>{const Q=chain(T,place([x,.165,z],{rx:PI/2}));return[{g:lathe([[.10,.055],[.155,.05],[.165,.02],[.165,-.02],[.155,-.05],[.10,-.055]],Q),col:flat(hex('#1b1b1f')),w:1.2},{g:lathe([[.001,.05],[.10,.055]],Q),col:u=>stripes(u,8,.16)?steel:hex('#3b3b41')},{g:lathe([[.10,-.055],[.001,-.05]],Q),col:flat(steel)}]};
  const glow=p=>clamp(sm(.40,.8,p[1])*(.5+.5*sin(p[0]*17)*sin(p[2]*13+p[0]*7)));
  const burnt=(u,v,p)=>body.map((c,i)=>mix(c,[255,96,20][i],glow(p)*.55)),F=place([-.62,0,-1.22],{ry:PI+.42});
  return[{g:shell,col:(u,v,p)=>abs((v*2-1)-.52)<.004||abs((v*2-1)+.08)<.004?hex('#0d0d10'):burnt(u,v,p)},{g:ends[0],col:(u,v)=>v>.45&&v<.8&&(u<.2||u>.8)?hex('#b51f16'):v<.25?steel:body},{g:ends[1],col:(u,v)=>v>.4&&v<.85&&(u<.22||u>.78)?hex('#ffe9b0'):v<.25?steel:stripes(v,9,.3)?hex('#141418'):steel},
    {g:cab,col:(u,v,p)=>v>.12&&v<.9&&!stripes(u+.0625,8,.07)?hex('#ff7a22'):burnt(u,v,p)},{g:roof,col:burnt},...wheel(.70,.38),...wheel(.70,-.38),...wheel(-.70,.38),...wheel(-.70,-.38),
    {share:.30,kind:11,pt:R=>{const e=R(),x=e<.62?mix(-.5,.3,R()):mix(.35,1.0,R()),y=e<.62?.62+.14*R():.5,z=(R()+R()-1)*.33,f=R();return[F([x,y,z]),[0,1,0],f<.3?yel:f<.75?hex('#ff8a1e'):hex('#e8371a'),e<.62?2.1:1.4]}}]}
const torch=()=>{const a=[1.22,.0,.80],b=[1.17,1.16,.76],tip=add(b,[0,.05,0]);return[{g:tube([a,b],.017),col:flat(hex('#7a5a3c')),w:2.4},{g:lathe([[.020,-.10],[.038,-.02],[.042,.05],[.001,.08]],place(b),18),col:(u,v)=>stripes(v,4,.3)?yel:hex('#3a2c22'),w:2.4},{share:.035,kind:11,pt:R=>{const t=R()*TAU,r=.035*Math.sqrt(R()),f=R();return[[tip[0]+cos(t)*r,tip[1],tip[2]+sin(t)*r],[0,.35,0],f<.45?yel:f<.8?hex('#ff9a2a'):hex('#ff5a1e'),1.25]}}]};
const petals={share:.011,kind:12,pt:R=>{const t=R()*TAU,q=.3+Math.sqrt(R())*1.6;return[[cos(t)*q,R()*2.4,sin(t)*q],unit([R()-.5,R()-.5,1]),yel,1.8]}};
/* 2025: 赤いテープの上着。ハンガーにかけて宙に吊る。袖はまっすぐ垂れる */
function coat(){const T=place([-.98,.0,-.12],{ry:.34}),c0=hex('#2f2f36'),tape=hex('#e0261c'),fold=(x,y)=>.018*sin(x*34+y*3)*sm(1.35,.7,y)+.01*sin(x*13+y*9);
  const half=y=>mix(.30,.235,sm(.55,1.2,y))+.0*y,body=sg=>surf((u,v)=>{const y=mix(.52,1.42,v),x=(u*2-1)*(y>1.33?mix(.235,.10,sm(1.33,1.42,y)):half(y)),d=.085*Math.sqrt(Math.max(0,1-(u*2-1)**2))+.012;return[x,y-.06*abs(x)/.25*sm(1.2,1.42,y),sg*(d+fold(x,y))]},40,36,T);
  const front=(u,v)=>{const x=u*2-1,y=v;return abs(x)<.012?hex('#0c0c0f'):abs(y-.60)<.022||abs(y-.50+x*.0)<.0?tape:(x>.0&&abs(x-.42-(y-.6)*.35)<.05&&y>.6)||(x<0&&abs(x+.42+(y-.6)*.35)<.05&&y>.6)?tape:y>.90&&abs(x)<.30-(1-y)*1.2?hex('#17171b'):c0};
  const sleeve=s=>surf((u,v)=>{const a=u*TAU,r=mix(.092,.062,sm(0,.7,v))*Math.min(1,.12+v*9),y=mix(1.385,.66,v);return[s*(mix(.165,.325,sm(0,.45,v))+.02*v)+cos(a)*r,y,sin(a)*r*.85+.02*v+.006*sin(v*40)]},20,28,T),sc=(u,v)=>abs(v-.42)<.028||abs(v-.80)<.028?tape:v>.97?hex('#101013'):c0;
  return[{g:body(1),col:front,w:1.6},{g:body(-1),col:flat(c0),w:.5},{g:sleeve(1),col:sc,w:1.4},{g:sleeve(-1),col:sc,w:1.4},{g:tube([[-.2,1.385,0],[0,1.46,0],[.2,1.385,0]],.010,T),col:flat(steel),w:2},{g:tube([[0,1.46,0],[0,1.53,0],[.035,1.565,0],[.0,1.60,0],[-.035,1.575,0]],.007,T),col:flat(steel),w:3}]}

/* 2人。色は「まっすぐ立った姿勢」の場所で決める。f=[x,y,z,腕,手,頭,足,割合]。右腕は x<0 */
const skin=c=>[...c,255],SK=skin(hex('#d6a081')),SJ=skin(hex('#d9a688')),wh=hex('#e9e6dd'),coal=hex('#2b2b31'),jean=hex('#24252c'),boot=hex('#1a1a1e');
const T=v=>v/1.63; // 身長に対する高さ
const wob=(x,y,z,k=1)=>sin(x*61*k+sin(y*47*k)*1.7)+sin(y*53*k+sin(z*59*k)*1.9)+sin(z*67*k+sin(x*41*k)*1.5);
const line=(a,A=[0,.5,.95,1.25,1.6,2.0,3.2],E=[.50,.47,.34,.0,.08,-.38,-.66])=>{for(let i=1;i<A.length;i++)if(a<=A[i])return mix(E[i-1],E[i],(a-A[i-1])/(A[i]-A[i-1]));return E[6]};
// 頭の中での向き(左右の角度と高さ)。hy は頭の中心の高さ
const HY={T:1.63-.103,J:1.62-.103},ang=(f,w)=>{const y=f[1]-HY[w],z=f[2]-HZ[w];return[Math.atan2(f[0],z),Math.atan2(y,Math.hypot(f[0],z))]},HZ={T:0,J:0};
const hairy=(f,w)=>{if(f[5]<.6)return 0;const[a,e]=ang(f,w);return e>line(abs(a))+.03};
const tint2=(c,f,k=.22)=>tint(c,1+k*sin(wob(f[0],f[1],f[2],2.2)*2.4)),strand=(c,f,R)=>tint(c,.62+.75*R()+.25*sin(wob(f[0],f[1],f[2],1.6)*3));
const ink=(f,w)=>{const s=w==='J'?SJ:SK;if(!(f[0]<0&&(f[3]>.5)))return s;const v=wob(f[0],f[1],f[2],1.5);return v>.5?[70,96,92,255]:v<-1.1?[150,84,72,255]:v>-.2?[96,104,98,255]:s};
const camo=f=>{const a=wob(f[0]*.9,f[1]*.55,f[2]*.9,.62),b=wob(f[0]+3,f[1]*.6+1,f[2],.75);return a>.9?hex('#23251c'):b>.8?hex('#6d6a45'):a<-1?hex('#4a3d2a'):hex('#4b5434')};
const shade=(c,f)=>tint(c,.93+.10*sin(f[1]*210+f[0]*90)*.5);
const wear={
 T0:(f,p,R)=>{const y=T(f[1]);if(hairy(f,'T'))return strand(hex('#4a3324'),f,R);if(f[4]>.55||f[5]>.35||(y>.845&&f[3]<.4))return SK;if(y<.055||f[6]>.5)return boot;return y<.465&&f[3]<.5?jean:shade(hex('#8d8f98'),f)},
 T1:(f,p,R)=>{const y=T(f[1]),x=abs(f[0]);if(f[4]>.55)return hex('#141417');if(f[5]>.72)return SK;if(f[5]>.2)return hex('#141417');if(y<.055||f[6]>.5)return boot;if(y<.475&&f[3]<.5)return jean;
   if(f[3]>.5){const t=f[7];return f[2]>-.02&&abs(((t*1.0)%.5)-.27)<.17&&abs(f[1]-(1.335-(x-.17)*.62))<.016?wh:coal} // 腕の骨の模様
   if(f[2]>.02){const q=(y-.60)/.19;if(x<.010&&y>.62&&y<.80)return wh;if(q>0&&q<1&&x<.13-.02*(1-q)&&abs(((y-.10*x*x*8+.02*x)*42)%1-.5)<.20&&x>.022)return wh;if(x<.016&&y>.50&&y<.6&&(y*60)%1<.55)return wh}return coal},
 T2:(f,p,R)=>{const y=T(f[1]),x=abs(f[0]);if(hairy(f,'T'))return tint(hex('#4b3a2d'),.8+.5*R());if(f[4]>.55||f[5]>.35)return SK;if(y<.06||f[6]>.5)return boot;if(f[3]>.5&&abs(f[7]-.42)<.045)return yel;if(f[3]<.5&&y>.70&&abs(x-.105)<.020)return yel;if(f[3]<.5&&f[2]>0&&abs(y-.70)<.011&&x<.125)return yel;if(y<.45&&abs(y-.31)<.012&&f[0]>0)return yel;return camo(f)},
 T3:(f,p,R)=>{const y=T(f[1]),x=abs(f[0]);if(f[5]>.6){const[a,e]=ang(f,'T');return e<-.02||abs(a)>1.25?hex('#1c1c20'):SK}if(f[4]>.55)return hex('#1c1c20');if(f[6]>.5||y<.19)return boot;if(f[3]<.5&&y>.79&&abs(x-.105)<.013)return(y*150)%1<.5?wh:coal;if(y<.55&&y>.19&&f[3]<.5&&abs(f[2]+.01)<.014&&x>.12)return(y*70)%1<.6?wh:hex('#e0261c');if(y>.58&&x<.005&&f[2]>0&&f[3]<.5)return hex('#55555f');return y<.575&&f[3]<.5?(abs(y-.235)<.006||abs(y-.262)<.004||abs(y-.40)<.005?wh:y>.557?hex('#17171a'):shade(hex('#4b4b57'),f)):hex('#2d2d35')},
 J0:(f,p,R)=>{const y=T(f[1]);if(hairy(f,'J'))return strand(hex('#3a2a20'),f,R);if(f[5]>.35||(y>.845&&f[3]<.4))return SJ;if(f[3]+f[4]>.5&&f[7]>.41)return ink(f,'J');if(y<.055||f[6]>.5)return boot;return y<.505&&f[3]<.5?jean:shade(wh,f)},
 J1:(f,p,R)=>{const y=T(f[1]),x=abs(f[0]);if(hairy(f,'J'))return strand(red,f,R);if(f[5]>.35)return SJ;if(f[3]+f[4]>.45)return ink(f,'J');if(y<.055||f[6]>.5)return boot;if(y<.505)return jean;const neckl=f[2]>0?.765+Math.pow(clamp(x/.085),3)*.09:.80+Math.pow(clamp(x/.085),3)*.05;return y>neckl||x>.135&&y>.72?SJ:coal},
 J2:(f,p,R)=>{const y=T(f[1]),x=f[0];if(f[5]>.3||y>.842&&f[3]<.4){const[a,e]=ang(f,'J');return f[5]<.55||e<-.04&&abs(a)<1.65?tint(yel,.86+.16*sin(wob(f[0],f[1],f[2],1)*3)):hairy(f,'J')?hex('#2a221d'):SJ}if(f[3]+f[4]>.5&&f[7]>.41)return ink(f,'J');if(y<.055||f[6]>.5)return boot;if(y<.505&&f[3]<.5)return jean;if(f[3]<.55&&y>.60&&(abs((y-.735)*1.62-x*1.05)<.027||abs((y-.735)*1.62+x*1.05)<.027))return yel;return y>.80&&f[2]>0&&abs(x)<(y-.775)*1.2&&f[3]<.4?yel:coal},
 J3:(f,p,R)=>{const y=T(f[1]),x=abs(f[0]);if(hairy(f,'J'))return strand(hex('#2b201b'),f,R);if(f[5]>.45)return SJ;if(f[4]>.55)return SJ;if(y<.06||f[6]>.5)return boot;if(f[3]>.5)return f[7]<.03?hex('#24242a'):tint(hex('#3b4056'),.8+.35*sin(f[7]*60+sin(f[2]*70)));if(y<.49)return y>.30&&y<.40&&x>.15?hex('#cfcbc0'):hex('#222228');if(f[2]>0&&x<.006&&y<.86)return wh;if(f[2]>0&&y>.70&&abs(x-.085-(y-.70)*.12)<.005&&y<.83)return wh;if(f[2]>0&&abs(y-.60-x*.12)<.005&&x>.06&&x<.13)return wh;return hex('#26262c')}};
const fuzz={T0:.010,T2:.003,J0:.020,J1:.020,J3:.022},figure=(w,k)=>{const c=wear[w+k],n=w+k,wt=w==='J'?f=>f[3]+f[4]>.4?sm(.44,.56,f[7]):0:()=>0,g=person(H,B,w,k,wt);
  return{g,col:c,kind:w==='J'?17:0,share:w==='J'?.44:1,size:f=>f[4]>.5?.40:f[5]>.6?.46:.62,fuzz:fuzz[n]?f=>hairy(f,w)?fuzz[n]:0:null}};
// 靴: 足首とつま先の向きから、甲とソールのある形を作る
const shoes=(w,k,kind)=>['L','R'].flatMap((q,i)=>{const{J,sole}=H[w].looks[k],a=J['foot.'+q],b=J['toe3-1.'+q],d=unit([b[0]-a[0],0,b[2]-a[2]]),x=[d[2],0,-d[0]],at=(l,u,v)=>add(add([a[0],sole[i]-.004,a[2]],d,l),x,u).map((c,n)=>n===1?c+v:c);
  const f=(u,v)=>{const l=mix(-.075,.185,v),e=Math.pow(Math.max(0,1-Math.pow(abs(v*2-1),4.5)),.5),W=(.036+.013*sm(.35,.75,v))*e,Hh=mix(.112,.052,sm(.28,.72,v))*Math.pow(e,.6),t=u*TAU,c=cos(t),s=sin(t),S=Math.sign(s)*abs(s)**.6;return at(l,Math.sign(c)*abs(c)**.75*W,Hh*(.5+.5*S))};
  return[{g:surf(f,28,30),col:(u,v,p)=>p[1]-sole[i]<.014?hex('#4a4a50'):v>.42&&v<.66&&abs(u-.25)<.09&&stripes(v,34,.2)?hex('#8d8d94'):boot,kind,w:1.5}]});
// 頭にのせる物。頭の向きに合わせる
const onHead=(w,k,s=1,dy=0)=>{const J=H[w].looks[k].J;return([x,y,z])=>add(add(add(J.hc,J.hx,x*s),J.hy,y*s+dy),J.hz,z*s)};
const knit=(w,k,c)=>{const T=onHead(w,k,.83,.0),rib=u=>1+.016*sin(u*TAU*34);return[
  {g:surf((u,v)=>{const a=v*PI/2,r=.128*cos(a)**.7*rib(u),y=.055+.125*sin(a);return[cos(u*TAU)*r*.93,y-.01*sin(u*TAU),-sin(u*TAU)*r*1.10-.045*v*v]},136,16,T),col:u=>tint(c,.86+.2*sin(u*TAU*34)),w:2.6,size:.42},
  {g:surf((u,v)=>{const b=v*TAU,r=(.132+.011*cos(b))*rib(u);return[cos(u*TAU)*r*.93,.045+.036*sin(b)-.018*sin(u*TAU)*-1,-sin(u*TAU)*r*1.10]},136,10,T),col:u=>tint(c,.95+.25*sin(u*TAU*34)),w:2.6,size:.42}]};
// 2025: 角ばった編み帽子。上の角が小さく立つ
const boxhat=()=>{const T=onHead('T',3,.86,.0);return[{g:surf((u,v)=>{const a=u*TAU,q=.55,c=cos(a),s=sin(a),X=Math.sign(c)*abs(c)**q,Z=-Math.sign(s)*abs(s)**q,k=Math.min(1,v/.75),t=clamp((v-.75)/.25),e=abs(X)**5*abs(Z)**.0,r=(1-t);return[X*.112*(1+.05*k)*r,.025+.135*k+.022*e*k*(1-t*2.2>0?1-t*2.2:0)-.012*t,Z*.128*r-.004]},120,28,T),col:(u,v,p)=>v>.72?hex('#54545c'):v<.10?hex('#1d1d21'):stripes(u,6,.10)?hex('#b9b6ad'):tint(hex('#5a5a63'),.8+.3*sin(u*TAU*40)),w:2.4,size:.44}]};

const base={metal:steel,cym:brass,stick:hex('#d9b27c'),seat:hex('#3a3a41')};
export const singer={
  elbow:H.elbow,
  label:'#d8402f',vinyl:'#46464f',words:[],hit:HIT,kit,floor,
  looks:[
  { // About: 生成りのドラムとピアノ
    lead:()=>[figure('T',0)],drummer:()=>figure('J',0),
    kit:{...base,shell:(u,v)=>v<.03||v>.97?steel:white,head:v=>tint(white,v>.93?.8:1.05),hoop:steel,riser:(u,v)=>stripes(v,9,.06)?hex('#6d6d76'):hex('#3b3b42'),edge:hex('#8a8a93')},
    ground:g=>tint(hex('#8b8c96'),g*26%4<1?1.1:.55),props:()=>[...shoes('T',0),...piano(),dust(hex('#c9c9d2'))]},
  { // 2015 Blurryface: 赤、黒、白
    lead:()=>[figure('T',1)],drummer:()=>figure('J',1),
    kit:{...base,cym:hex('#cfcfd6'),shell:(u,v,t)=>t==='tom'||t==='snare'?white:red,head:(v,u,t)=>t==='bass'?(v>.62?blk:v>.54?white:red):v>.9?blk:white,hoop:hex('#3a3a41'),riser:(u,v)=>stripes(v,7,.12)?red:hex('#1c1c20'),edge:red},
    ground:g=>g*26%5<1?red:hex('#5b2824'),props:()=>[...shoes('T',1),...trike(),...knit('T',1,red),dust(red)]},
  { // 2018 Trench: くすんだ緑に黄色いテープ
    lead:()=>[figure('T',2)],drummer:()=>figure('J',2),
    kit:{...base,cym:hex('#a89a55'),shell:(u,v,t)=>t==='bass'?olive:abs(((u*3+v*.55)%1)-.5)<.075?yel:olive,head:(v,u,t)=>{if(t!=='bass')return v>.9?olive:hex('#c9c5a8');const r=1-v,x=cos(u*TAU)*r,y=sin(u*TAU)*r;return abs(x*.8+y*.6)<.085||abs(x*.9-y*.44+.25)<.07?yel:hex('#454a30')},hoop:hex('#3f4429'),riser:(u,v)=>stripes(v,7,.05)?olive:hex('#22251a'),edge:yel},
    ground:(g,t)=>g*26%6<1&&sin(t*9+g*40)>-.3?yel:hex('#4b4c27'),props:()=>[...shoes('T',2),...car(),...torch(),...knit('J',2,hex('#26262a')),petals]},
  { // 2025 Breach: ほぼ黒に、細い赤
    lead:()=>[figure('T',3)],drummer:()=>figure('J',3),
    kit:{...base,metal:hex('#5a5a63'),cym:hex('#5d5b63'),stick:hex('#c9c4bb'),seat:blk,shell:(u,v,t)=>abs(((u*2+v*.4)%1)-.5)<.035?hex('#e0261c'):hex('#2c2c33'),head:(v,u,t)=>{if(t!=='bass')return v>.9?blk:hex('#4a4a52');const y=sin(u*TAU)*(1-v),x=cos(u*TAU)*(1-v);return abs(y+x*.22+.1)<.05||abs(y+x*.05-.32)<.035?hex('#e0261c'):hex('#232329')},hoop:hex('#4a4a52'),riser:()=>hex('#1b1b20'),edge:hex('#e0261c')},
    ground:g=>g*26%9<1?hex('#e0261c'):hex('#35353c'),props:()=>[...shoes('T',3),...coat(),...torch(),...boxhat(),dust(hex('#e0261c'))]}],
  // 場面。cam=[近いとき, 引いたとき] の [見る高さ, 距離, カメラの高さ, 向き]
  scenes:[
   {n:'Record',phone:1.42,c:'#d8402f',cam:[[1,3.95,1.45,0]],key:1,amb:.24,sp:1.1,rim:'#ff9c8a',fl:0,hit:[0,1.02,0]},
   {n:'About',phone:1.52,c:'#7d7f8c',cam:[[.70,4.7,1.55,.22],[.62,5.6,2.3,.05]],rim:'#c9cbd8'},
   {n:'2015',phone:1.52,c:'#d8402f',cam:[[.74,4.6,1.2,-.12],[.62,5.6,2.3,-.1]],key:1.05,rim:'#ff7a63'},
   {n:'2018',phone:1.52,c:'#b5a200',cam:[[.72,4.9,1.35,.12],[.62,5.8,2.1,.1]],amb:.3,rim:'#ff9a3a'},
   {n:'2025',phone:1.52,c:'#7c1610',cam:[[.76,4.7,1.35,.08],[.62,5.6,2.3,-.1]],amb:.34,sp:.5,rim:'#ff4a38'},
   {n:'Record',phone:1.42,c:'#d8402f',cam:[[1,3.95,1.45,0]],key:1,amb:.24,sp:1.1,rim:'#ff9c8a',fl:0,hit:[0,1.02,0]}],
};
