// ロザリアだけの部分: 色、時代ごとの見た目、小物、場面。ほかの歌手はこのファイルと data.js を差し替える
import {hex,tint,mix,clamp,sm,unit,add,cross,N3,band,dust,TAU} from '../parts.js';
// 漂う粒が顔の前に来ると、ほくろのように見えるので、体の前の分は後ろへ回す
const air=r=>{const d=dust(r);return(u,v,R)=>{const q=d(u,v,R),p=q.p||q;if(p[2]>0&&Math.abs(p[0])<.32)p[2]=-p[2];return q}};
const sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=(a,b)=>Math.sqrt(a*a+b*b);
const skin=hex('#d9a283'),lipc=hex('#a8504c'),gold=hex('#eab244'),pale=hex('#ffdf9a');
const fair=hex('#dfab8f'),fair22=hex('#d39c7c');
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
// 肌: ほお、唇、目のきわ
const face=(f,lip=lipc,eye=.75)=>{return skin;let c=to(skin,hex('#cf7f6c'),f.cheek*.32);c=to(c,hex('#7a4636'),f.lid*eye*.22);c=to(c,lip,sm(.16,.34,Math.max(f.lipu,f.lipl))*.92);return to(c,[22,13,12],sm(.35,.9,f.lash)*eye)};
const bare=(r,f)=>({c:face(f)});
const smooth=c=>(u,v)=>tint(c,.97+.03*sin(u*300));
const hang=(u,v)=>v*v*.8;
/* 頭のまわりに物を置くときの向き */
const on=(H,x,y,z)=>add(add(add(H.c,H.r,x),H.u,y),H.f,z);

const red=hex('#c3122b'),cream=hex('#efd9b8'),ivory=hex('#ead9b6'),white=hex('#e6e2da'),blk=hex('#1d1c21'),wred=hex('#e01830'),wht=hex('#e9e6e0');
const rose=(H,x,y,z,s)=>{const c=on(H,x,y,z),O=unit(add(add(H.r,H.f,.55),H.u,.35)),X=unit(cross(H.u,O)),Y=cross(O,X);return(u,v)=>{const k=Math.floor(u*6),f=u*6-k,t=f*TAU,q=s*(.16+k*.15)*(1+.13*sin(t*5+k*2)),l=s*((1-k/6)*.75+v*.32);return add(add(add(c,X,cos(t+k)*q*(.75+.4*v)),Y,sin(t+k)*q*(.75+.4*v)),O,l)}};
const hoop=(p,r)=>(u,v)=>{const t=u*TAU,a=v*TAU,w=.0024;return N3([p[0]+w*sin(a),p[1]-r+cos(t)*(r+w*cos(a)),p[2]+sin(t)*(r+w*cos(a))],[sin(a),cos(t)*cos(a),sin(t)*cos(a)])};
// 唇。顔は作らず、色と形だけを丸い面に置く
const lips=(H,g,c)=>[1,-1].map(s=>[.16,(u,v)=>{const x=(u*2-1)*.0255,a=abs(u*2-1),up=(.0092-.0030*Math.exp(-((x/.0045)**2)))*Math.pow(1-a**2.2,.8),lo=.0112*Math.pow(1-a**2,.75),y=-.058+(s>0?up*v:-lo*v)-.0010*a*a;return on(H,x,y,g.skinZ(x,y)+.0022+.004*sin(v*Math.PI)*(1-a))},(u,v)=>tint(c,s>0?.8+.12*v:1+.4*Math.exp(-(((v-.45)/.22)**2)-(((u-.5)/.22)**2))),10,.3,0,[18,5]]);
// 白いベール: 額の生えぎわから、うしろへまっすぐ落ちる厚い布(LUXのジャケット)
const VK=[[.132,.0,.0,-.012],[.05,.103,.118,-.018],[-.05,.128,.118,-.024],[-.15,.178,.130,-.030],[-.24,.236,.150,-.036],[-.40,.270,.165,-.050]];
const veil=H=>(u,v)=>{const y=v<.3?.03+.106*cos(v/.3*Math.PI/2):mix(.03,-.42,(v-.3)/.7);let rx,rz,zc;if(y>.03){const q=Math.sqrt(Math.max(0,1-((y-.03)/.106)**2));rx=.106*q;rz=.120*q;zc=-.018}else{let i=2;while(i<VK.length-1&&y<VK[i][0])i++;const A=VK[i-1],B=VK[i],k=sm(0,1,clamp((A[0]-y)/(A[0]-B[0])));[rx,rz,zc]=[1,2,3].map(j=>mix(A[j],B[j],k))}
  const o=mix(1.02,.62,sm(-.05,-.30,y))*Math.pow(sm(.108,.045,y),.6),t=o+u*(TAU-2*o),w=1+.05*sm(-.05,-.3,y)*sin(t*9);return on(H,sin(t)*rx*w,y,zc+cos(t)*rz*w)};
const NAMES=['Español','Català','العربية','English','Français','Deutsch','עברית','Italiano','日本語','Latina','中文','Português','Sicilianu','Українська'];

export const singer={
  name:'ROSALÍA',faceless:1,label:'#7f9cc4',vinyl:'#e9eef5',hair:hex('#1f1411'),brow:hex('#2a1913'),iris:hex('#3b2115'),words:NAMES,
  looks:[
  { // 概要: 白いドレス、真ん中で分けた長い髪。金色に抜いた輪(2025年のヘイローヘア)と金の唇
    ring:[hex('#ffd98c'),.62],
    body:bare,cloth:{bodice:{w:1,col:smooth(white)},skirt:{w:3.4,col:smooth(white),sway:hang}},hair:{hair:{w:3}},
    props:(s,g)=>[...lips(s.head,g,hex('#cf9a34')),[.06,air(1.05),hex('#dfe7f0'),7]]},
  { slick:0, // 2017: フラメンコ。低い位置でまとめた髪、バラ、金の耳飾り、大きなショール
    body:(r,f)=>({c:face(f,hex('#b3202c'),.95)}),gaze:[.1,-.05],
    cloth:{bodice:{w:.9,col:smooth(red)},skirt:{w:1.6,col:smooth(red)},...Object.fromEntries([0,1,2,3,4].map(i=>['ruf'+i,{w:.75+i*.2,col:(u,v)=>v>.94?hex('#ff9c86'):tint(red,.8+.3*v),sway:(u,v)=>.12+.1*i+.2*v}])),
      shawl:{w:3.1,sway:(u,v)=>v*.55*sin(u*Math.PI)+v*.15,col:(u,v)=>{let q=9;for(let k=0;k<17;k++){const cu=.07+(k*.7549)%1*.86,cv=.1+(k*.5698)%1*.78;const x=(u-cu)*1.6,y=v-cv,a=Math.atan2(y,x);q=Math.min(q,hyp(x,y)*(1+.22*sin(a*5+k)))}return q<.022?hex('#8d1226'):q<.055?hex('#d42a42'):q<.066?hex('#6f8a4a'):v>.975||u<.012||u>.988?hex('#d8a34a'):cream}}},
    hair:{slick:{w:1.7},bun:{w:.6}},
    props:(s,g)=>{const H=s.head,[a,b]=s.lob;return[...lips(H,g,hex('#c01328')),[.42,rose(H,.075,.045,.0,.042),(u)=>tint(hex('#e01c38'),.5+.6*u),0,.5],[.2,rose(H,.083,-.002,-.03,.03),(u)=>tint(hex('#e01c38'),.45+.6*u),0,.45],[.1,hoop(a,.026),gold,10,.45,.12],[.1,hoop(b,.026),gold,10,.45,.12],[.06,air(1.05),hex('#ff6a4d'),7]]}},
  { slick:1,halo:[0,.02,0], // 2018: 高く結んだ髪と、金の光輪。11の星は11の章
    body:(r,f)=>({c:face(f,hex('#a34a48'),.95)}),cloth:{bodice:{w:.9,col:(u,v)=>v<.035||(abs(u-.25)<.007)?gold:ivory},skirt:{w:3.2,col:(u,v)=>v>.985||(v>.955&&v<.968)?gold:ivory,sway:hang},sleeveL:{w:.9,col:(u,v)=>v>.965?gold:ivory,sway:(u,v)=>v*.5},sleeveR:{w:.9,col:(u,v)=>v>.965?gold:ivory,sway:(u,v)=>v*.5}},
    hair:{slick:{w:1.6},tail:{w:1.2}},
    props:s=>{const c=add(s.head.c,[0,.02,-.17]);const ray=(m,a,b,w)=>(u,v)=>{const k=Math.floor(u*m),f=(u*m-k)*2-1,t=(k+.5)/m*TAU,r=mix(a,b,v),h=f*w*(1-v*.92);return N3([c[0]+cos(t)*r-sin(t)*h,c[1]+sin(t)*r+cos(t)*h,c[2]+(1-abs(f))*.012],unit([-sin(t)*f*1.1,cos(t)*f*1.1,.8]))};
      const star=(u,v)=>{const k=Math.floor(u*11),f=u*11-k,T=k/11*TAU+Math.PI/2,t=f*TAU,r=.05*Math.sqrt(v)*(.3+.7*Math.pow(abs(cos(t*2)),6)),q=.9;return N3([c[0]+cos(T)*q+cos(t)*r*1.35,c[1]+sin(T)*q+sin(t)*r*1.35,c[2]+.02],unit([cos(t)*.5,sin(t)*.5,1]))};
      const [a,b]=s.lob;return[[1.5,ray(22,.25,.78,.028),gold,4],[1,ray(44,.25,.5,.011),pale,4],[.45,band(c,.245,.010),gold,4],[.35,band(c,.53,.005),pale,4],[.7,star,hex('#fff3cf'),4],[.07,hoop(a,.018),gold,10,.45,.12],[.07,hoop(b,.018),gold,10,.45,.12],[.06,air(1.05),hex('#ffd27a'),7]]}},
  { // 2022: ライダースーツ、手に持ったヘルメット、赤い羽
    slick:1,gaze:[0,-.05],fine:2.4,
    hairc:hex('#17110f'),makeup:{lip:hex('#97524a'),brow:hex('#2f1d17'),blush:hex('#c4705c'),shadow:hex('#3a211d'),liner:hex('#120b0b'),fold:1,line:.9},
    body:(r,f)=>{const[x,y,z]=r,ax=abs(x);if(f.head>.35||y>1.475)return{c:fair22};if(f.hand>.55)return{c:blk};
      const w=.006+.0022*sin(y*95+x*20+sin(z*40)*2)*(f.arm>.4||y<1.1?1:.35);let c;
      if(f.arm>.5)c=(y>1.24&&y<1.275)||(y>1.285&&y<1.3)?wred:wht;else if(y>1.13)c=ax<.006&&z>0?blk:(y>1.27&&y<1.32)||y>1.455?wred:(ax<.05&&z>0?tint(wht,.93):wht);else if(y>1.105)c=wred;else if(y>.41)c=abs(z+.005)<.014&&ax>.09?wred:blk;else c=y<.025?blk:wred;
      return{c,cloth:1,lift:y>1.105?w+.004:y<.41?w+.003:w*.5}},cloth:{},hair:{slick:{w:2,size:.16},tail:{off:1,w:4.5,sway:1,size:.42},tend:{off:1,w:.3,size:.075,spread:.0002,sway:.04},brow:{w:.35}},
    props:s=>{const C=on(s.head,0,.012,-.004),vis=(x,y,z)=>z>.05&&y>-.050&&y<.052,loc=(u,v)=>{const t=u*TAU,c=v*2-1,q=Math.sqrt(Math.max(0,1-c*c));return[.122*q*sin(t),.142*c,.142*q*cos(t)]};
      const helm=(u,v)=>{let[x,y,z]=loc(u,v),k=vis(x,y,z)?.94:1;if(y<-.045&&z>.02)z*=1.13;return on({...s.head,c:C},x*k,Math.max(y,-.118),z*k)};
      const hcol=(u,v)=>{const[x,y,z]=loc(u,v);return vis(x,y,z)?(abs(x+.045+y*.6)<.010||abs(x+.066+y*.6)<.004?hex('#c6d6e2'):hex('#0b0b10')):abs(abs(x)-.024)<.007&&y>.05?wht:abs(y+.070)<.006?wht:wred};
      const pig=sg=>(u,v)=>{const a=u*TAU,b=v*34,q=Math.min(1,v*9)*(.021+.0055*abs(sin(b)))*(1-.45*v**3),px=.118+.050*sin(Math.min(1,v*2.2)*1.57)+.012*sin(v*5),py=-.005+.035*sin(Math.min(1,v*5)*3.14)-.62*v,pz=-.030+.085*v;return on({...s.head,c:C},sg*(px+cos(a)*q),py,pz+sin(a)*q+.006*sin(b*.5))};
      const pcol=(u,v)=>v<.045||v>.93&&v<.955?wred:tint(hex('#2a1d19'),.7+.9*abs(sin(v*34+(u<.5?0:1.57)+u*6)));
      const wing=(sg,up)=>{const a0=up?-.12:-1.4,a1=up?1.2:-.1,len=a=>{const k=(a-a0)/(a1-a0);return up?.62+.6*Math.pow(sin(k*2.35+.35),2)+.025*sin(k*26):.4+.38*sin(k*2.7+.2)+.03*sin(k*22)};
        const f=(u,v)=>{const a=mix(a0,a1,u),r=Math.sqrt(v)*len(a);return N3([sg*(.05+cos(a)*r),1.24+sin(a)*r,-.15-.1*r*r],unit([sg*.22*sin(u*44),.12*sin(r*9),1]))};
        const col=(u,v)=>{const r=Math.sqrt(v),e=r>.93+.02*sin(u*60),q=(u*7+.14*sin(r*5)+.05*sin(r*17+u*20))%1,vein=abs(q-.5)>.47-.012*r||(r>.55&&abs(((u*21+r)%1)-.5)>.475),spot=r>.945&&r<.975&&sin(u*44)>.45;return spot?hex('#fff'+'fff'):e?hex('#2a070d'):vein?hex('#38060f'):tint(wred,.5+.62*r+.08*sin(u*90+r*30))};return[up?3:1.9,f,col,3]};
      return[[3.2,helm,hcol,0,.7,0,[56,40]],[1,pig(1),pcol,6,.5,(u,v)=>v*v*.3,[12,60]],[1,pig(-1),pcol,6,.5,(u,v)=>v*v*.3,[12,60]],wing(-1,1),wing(1,1),wing(-1,0),wing(1,0),[.06,air(1.05),wred,7]]}},
  { // 2025: 白いベールと、14の言語の輪。目は閉じ、唇は金
    closed:1,halo:[0,.05,0],body:(r,f)=>{const[x,y]=r;if(f.head>.35||y>1.44||f.hand>.75)return{c:face(f,hex('#b98a2e'),.8)};return{c:white,cloth:1,lift:.004+.0016*sin(y*70+x*30)}},
    cloth:{bodice:{w:.8,col:smooth(white)},skirt:{w:3,col:smooth(white),sway:hang},veil:{off:1,w:2.6,col:(u,v)=>v<.012||v>.985||u<.012||u>.988?gold:hex('#f2efe9'),sway:(u,v)=>v*v*.6}},hair:{hair:{w:1.6}},
    props:(s,g)=>{const c=add(s.head.c,[0,.05,-.13]),W=g.words;let i=0;const st=Math.max(1,Math.floor(W.length*.618)),ring=()=>{i=(i+st)%W.length;const[a,b]=W[i],t=a*TAU;return N3([sin(t)*.8,.98+(b-.5)*.125,cos(t)*.8],[sin(t),0,cos(t)])},r2=(u,v)=>{const k=Math.floor(u*36),t=(k+.5)/36*TAU,r=mix(.325,k%2?.4:.47,v);return N3([c[0]+cos(t)*r,c[1]+sin(t)*r,c[2]],[0,0,1])};
      return[...lips(s.head,g,hex('#cf9a34')),[3.2,veil(s.head),hex('#f4f1ec'),1,.8,(u,v)=>v*v*.3,[56,44]],[2.4,ring,hex('#e6ab35'),2],[.4,band(c,.3,.005),gold,4],[.4,r2,gold,4],[.06,air(1.05),hex('#ffffff'),7]]}}],
  // 場面。cam=[近いとき, 引いたとき] の [見る高さ, 距離, カメラの高さ, 向き]
  scenes:[
   {n:'Record',phone:1.42,c:'#7f9cc4',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#9fc0e8',fl:0},
   {n:'About',c:'#7f9cc4',cam:[[1.5,1.55,1.52,.12],[.93,4.0,1.2,.3]],rim:'#a9c6ea'},
   {n:'2017',c:'#c3122b',cam:[[1.4,2.2,1.36,-.1],[.98,4.2,.9,-.3]],key:1.05,rim:'#ff6a4a'},
   {n:'2018',phone:1.42,c:'#c58a2b',cam:[[1.46,3.05,1.45,0],[1.24,5.2,1.05,0]],sp:.35,rim:'#ffd27a'},
   {n:'2022',c:'#a7a9b2',cam:[[1.44,2.05,1.45,.22],[1.1,4.9,1.25,.3]],sp:.5,rim:'#b9a39a'},
   {n:'2025',c:'#7f9cc4',cam:[[1.36,2.6,1.46,-.12],[1.06,4.3,1.5,-.35]],key:.9,amb:.32,rim:'#fff3cf'},
   {n:'Record',phone:1.42,c:'#7f9cc4',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#9fc0e8',fl:0}],
};
