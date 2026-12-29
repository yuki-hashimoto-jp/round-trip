// Hozierだけの部分: 小物、色、場面。下へ潜っていく流れ: 屋根裏 → 部屋 → 水の底 → 土の中
import {hex,tint,mix,clamp,sm,rnd,TAU} from '../parts.js';
import {face,ball,box,tube,rod,lathe,move,set,cloud,SWAY,WAVE,FLOAT,DUST,STILL} from './stage.js';
const {sin,cos,abs,sqrt,PI}=Math;
const to=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),H=hex;
const wood=H('#7a4a2b'),dark=H('#3a2a22'),iron=H('#5c4a44'),cream=H('#e8dcc0'),brass=H('#d39a45');
const grain=(c,k=60)=>(u,v,p)=>tint(c,.82+.2*sin((p[0]+p[1]*.7+p[2])*k+3*sin(p[1]*9)));
const noise=(x,y,z=0)=>(sin(x*17+y*9)+sin(y*23-z*15+x*5)+sin(z*31+x*11-y*13))/3;
const dust=(share,c)=>cloud(share,(u,v,R)=>{const t=R()*TAU,q=.3+sqrt(R())*1.2;return[cos(t)*q,R()*2.4,sin(t)*q]},c,DUST,.55);

/* アコースティックギター。下が原点、上へ約1m */
function guitar(top=H('#c98a45'),side=H('#6b3a20')){
  const pts=[[0,.02],[.06,.13],[.2,.195],[.36,.19],[.54,.128],[.62,.122],[.78,.146],[.92,.12],[1,.02]];
  const wd=v=>{for(let i=1;i<pts.length;i++)if(v<=pts[i][0]){const k=(v-pts[i-1][0])/(pts[i][0]-pts[i-1][0]);return mix(pts[i-1][1],pts[i][1],k*k*(3-2*k))}return .02},L=.49;
  const col=(u,v,p)=>{const d=Math.hypot((u*2-1)*wd(v),(v-.63)*L);return d<.047?H('#120c0a'):d<.056?H('#f0dcae'):d<.062?H('#3a2113'):abs(abs(u*2-1)-.97)<.03?H('#2c1810'):tint(top,.9+.12*sin(u*70))};
  const g=[face((u,v)=>[(u*2-1)*wd(v),v*L,.05],col,{nu:22,nv:36,w:1.6}),face((u,v)=>[(u*2-1)*wd(v),v*L,-.05],side,{nu:8,nv:24}),...[-1,1].map(s=>face((u,v)=>[s*wd(v),v*L,(u-.5)*.1],side,{nu:2,nv:30}))];
  const neck=(u,v,p)=>abs(((1-(1-(p[1]-.40)/.45)**1.35)*17)%1-.5)>.42?H('#cfc4a8'):H('#2b1b14');
  g.push(...set(box([0,.63,.052],[.052,.46,.02],neck),{nv:40}),...box([0,.93,.045],[.075,.15,.018],H('#33201a')),...box([0,.115,.056],[.14,.022,.014],H('#24150f')));
  for(let i=0;i<6;i++){const x=(i-2.5)*.0085;g.push(...rod([x,.115,.068],[x*.8,.88,.068],.0011,H('#f4ead2'),{w:5,nu:4}));g.push(...ball([(i%2?1:-1)*.05,.885+(i>>1)*.04,.045],[.012,.009,.009],brass,{nu:8,nv:6,w:2}))}
  return g}
/* 閉じた本 */
const book=(c,s,col,ry=0)=>move([...box([0,0,0],[s[0]*.96,s[1]*.78,s[2]*.96],(u,v,p)=>tint(cream,.8+.2*sin(p[1]*900))),...box([0,s[1]*.45,0],[s[0],s[1]*.1,s[2]],col),...box([0,-s[1]*.45,0],[s[0],s[1]*.1,s[2]],col),...box([-s[0]*.49,0,0],[s[0]*.03,s[1],s[2]],col)],c,[0,ry,0]);
/* 開いて漂う本。ページが何枚もめくれている */
const open=(c,r,k,id,col)=>{const L=[],lines=(u,v)=>v>.12&&v<.88&&u>.14&&u<.86&&sin(v*88)>.45?H('#8d7c62'):tint(cream,.72+.38*u);for(const s of[-1,1]){const arc=(u,h)=>[s*u*.19,h*sin(Math.min(1,u*1.25)*PI*.62)-.02*u];
  L.push(face((u,v)=>{const[x,y]=arc(u,.055);return[x,y,(v-.5)*.27]},lines,{nu:9,nv:12,w:2}),face((u,v)=>[s*.19*(1+.0*v),.036-.05*v,(u-.5)*.27],(u,v)=>tint(cream,.65+.3*sin(v*40)),{nu:2,nv:4,w:2}),face((u,v)=>[s*u*.205,-.022-.006*sin(u*3),(v-.5)*.295],col,{nu:5,nv:3,w:1.6}));
  for(const e of[0,1])L.push(face((u,v)=>[s*u*.19,mix(-.02,arc(u,.055)[1],v),(e-.5)*.27],(u,v)=>tint(cream,.65+.3*sin(v*40)),{nu:8,nv:3,w:2}))}
  for(const a of[.35,-.5])L.push(face((u,v)=>{const b=a+.5*u*Math.sign(a);return[sin(b)*u*.18,.02+cos(b)*u*.18,(v-.5)*.265]},lines,{nu:8,nv:12,w:2}));return set(move(L,c,r,k),{kind:FLOAT,sway:id})};

// ---- 屋根裏: 声を録った場所。マイク、ギター、お父さんのレコード
function attic(P){const L=[],W=H('#8a6243');
  for(const z of[-.85,-.25])for(const s of[-1,1])L.push(...rod([s*1.3,1.25,z],[0,2.68,z],.045,grain(W),{nu:4,nv:24}));
  for(let i=0;i<9;i++)for(const s of[-1,1]){const k=i/9,x=s*1.3*(1-k),y=1.25+1.43*k;L.push(face((u,v)=>[x-s*.13*u,y+.137*u,-.95+.75*v],grain(tint(W,.42+.08*(i%3)),40),{w:.45}))}
  L.push(...rod([-.55,2.08,-.25],[.55,2.08,-.25],.03,grain(W),{nu:4,nv:16}));
  // マイク
  const mx=.44,mz=.26;L.push(...lathe([mx,0,mz],[[0,.03],[.15,.025],[.16,.01],[.16,0]],iron),...rod([mx,.02,mz],[mx,1.62,mz],.011,H('#a9a4a0'),{w:3}),...rod([mx+.16,1.52,mz-.04],[.27,1.75,.38],.009,H('#a9a4a0'),{w:3}),...ball([mx+.17,1.515,mz-.045],.028,iron));
  L.push(...move([...lathe([0,-.13,0],[[0,0],[.034,.005],[.036,.13],[.037,.14]],(u,v)=>v>.9?brass:H('#4a4644'),{w:2.5}),...lathe([0,.01,0],[[.037,0],[.039,.05],[.033,.08],[.015,.095],[0,.097]],(u,v)=>(sin(u*150)*sin(v*60)>.1?H('#f1e8d8'):H('#8a837a')),{w:4,nv:16,nu:36})],[.25,1.70,.40],[.25,0,PI-.35],1.3));
  L.push(...tube(t=>[mx+.10*sin(t*9)*(1-t)+t*.5,.012,mz+.2*sin(t*5)*t+.1*t],.007,H('#6f6a66'),{nv:44,nu:5,w:2}));
  // ギター
  L.push(...move(guitar(),[.92,.05,-.15],[-.2,-.45,-.06],1.12));
  // レコードの箱とカセット
  const cs=['#bb6d31','#769fba','#d9c9a0','#325561','#7b3324','#c9a34f','#28354f','#cfceaa'].map(H);
  L.push(...box([-.62,.05,.02],[.42,.03,.52],grain(wood)));for(const s of[-1,1]){L.push(...box([-.62+s*.2,.17,.02],[.018,.22,.52],grain(wood)));for(const y of[.1,.2])L.push(...box([-.62,y,.02+s*.25],[.4,.055,.018],grain(tint(wood,1.2))))}
  for(let i=0;i<17;i++){const z=-.2+i*.026,t=-.12-.012*(i%4);L.push(...move(box([0,.155,0],[.31,.31,.006],(u,v,p)=>abs(Math.hypot(p[0],p[1]-.155)-.09)<.012&&i%3===0?cream:cs[(i*5)%8]),[-.62+.008*sin(i*4),.075,z],[t,.02*sin(i*3),0]))}
  L.push(...move([...lathe([0,0,0],[[0,0],[.15,0]],(u,v)=>v<.3?H('#bb6d31'):tint(H('#3a3b40'),.7+.7*(sin(v*150)>0)),{nu:40,nv:10,w:2})],[-.36,.17,.36],[1.25,.25,0]));
  for(let i=0;i<5;i++)L.push(...move(box([0,0,0],[.11,.017,.07],(u,v,p)=>abs(abs(p[0])-.025)<.008?H('#1d1a19'):cs[(i*3+1)%8]),[-.95+.01*sin(i*5),.01+i*.018,.36],[0,.3*sin(i*7),0]));
  // 電球
  L.push(...rod([-.42,2.6,-.1],[-.42,2.1,-.1],.004,H('#8a837a'),{w:4}),...lathe([-.42,1.96,-.1],[[0,0],[.035,.01],[.05,.045],[.045,.08],[.02,.12],[.02,.15]],(u,v)=>v>.8?brass:H('#fff0c0'),{w:3}));
  L.push(cloud(.02,(u,v,R)=>{const r=.35*sqrt(R())*R(),a=R()*TAU,b=Math.acos(2*R()-1);return[-.42+r*sin(b)*cos(a),2.0+r*cos(b),-.1+r*sin(b)*sin(a)]},H('#ffd98a'),SWAY,.5,.1),dust(.02,H('#ffe2ae')));const h=P.s.head,e=(x,y,z)=>h.c.map((v,i)=>v+h.r[i]*x+h.u[i]*y+h.f[i]*z),ph=H('#26262b');
  for(const g of[-1,1]){const d=t=>e(g*(.082+.034*t),-.015,.0);L.push(...tube(d,t=>.041*sm(1.05,.75,t),(u,v)=>v<.4?H('#4a3a34'):v>.6&&v<.7?brass:ph,{kind:SWAY,w:4,nu:18,nv:12}))}
  L.push(...tube(t=>{const a=mix(-1.72,1.72,t);return e(sin(a)*.112,-.0+cos(a)*.142,-.005)},.010,ph,{kind:SWAY,w:4,nv:34}));return L}

// ---- 2014: オレンジの部屋。窓の中は海で、次の場面でここから水があふれる
const WIN=[-.62,1.5,-.55];
function room(P){const L=[],[wx,wy,wz]=WIN,fr=H('#54717c'),fc=grain(fr);
  L.push(cloud(.13,(u,v,R)=>{for(;;){const a=R()*2-1,b=R()*2-1,d=Math.hypot(a,b*.95)+.16*noise(a*.5,b*.6);if(R()<sm(1.02,.35,d)){const p=[.12+a*1.25,1.42+b*1.05,wz-.1];return p}}},(u,q)=>tint(to(H('#a8582a'),H('#e0983e'),q),.62),STILL,1.1)); // 壁
  const yard=(u,v)=>{const b=abs(sin(u*7+3*sin(v*4))+.6*sin(v*9+u*5))<.16;return v>.5?(b?H('#1c2a2c'):to(H('#5f8a94'),H('#cfe0e4'),.5+.5*noise(u*.6,v*.5))):(u*16%1<.2||v*22%1<.2)?H('#93a89c'):to(H('#173a34'),H('#4f7f5a'),.5+.5*noise(u*.7,v*.9))};
  L.push(face((u,v)=>[wx+(u-.5)*.56,wy+(v-.5)*.74,wz-.02],yard,{nu:20,nv:24,w:2.2}));
  for(const s of[-1,1])L.push(...box([wx+s*.3,wy,wz],[.05,.84,.07],fc),...box([wx,wy+s*.4,wz],[.64,.05,.07],fc));
  L.push(...box([wx,wy,wz+.01],[.56,.035,.05],fc));for(const s of[-1,1])L.push(...box([wx+s*.093,wy,wz],[.014,.74,.03],fc));
  L.push(...box([wx,wy-.44,wz+.05],[.74,.035,.17],grain(H('#a08a4c'))));
  // ツタ
  const R=rnd(4);for(let i=0;i<9;i++){const a=R(),b=R(),c=R(),len=.7+.75*c,P=t=>[wx-.31-.09*a+.07*sin(t*6+i)+.03*sin(t*17+i),2.05-.12*b-t*len,wz+.06+.13*b+.05*sin(t*8+i*2)];L.push(...tube(P,.004,H('#6e7d4e'),{kind:SWAY,sway:(u,v)=>v*.45,nu:5,nv:24,w:2}));
    for(let j=1;j<11;j++){const p=P(j/11),an=R()*TAU,s=.032+.03*R(),g=to(H('#7f9c62'),H('#d8dfc0'),R()*.8);L.push(face((u,v)=>{const w=sin(v*PI)*(1-v*.35)*s*.62*(u*2-1);return[p[0]+cos(an)*v*s-sin(an)*w,p[1]-v*s*.5+abs(u-.5)*.012,p[2]+.012+sin(an)*v*s*.4+cos(an)*w*.6]},g,{kind:SWAY,sway:j/11*.45,nu:3,nv:4,w:1.6}))}}
  const D=[]; // 机、タイプライター、本、果物、びん
  D.push(...box([-.62,.735,-.1],[.78,.03,.42],grain(H('#8f8490'))),...box([-.35,.6,-.1],[.2,.22,.36],grain(dark)));for(const[x,z]of[[-.98,-.28],[-.98,.08],[-.27,-.28],[-.27,.08]])D.push(...box([x,.36,z],[.03,.72,.03],grain(dark)));for(const y of[.55,.64])D.push(...box([-.35,y,.085],[.04,.01,.012],brass));
  const ty=H('#34373d');D.push(...move([...box([0,.075,-.05],[.3,.12,.16],ty),...box([0,.03,.08],[.3,.05,.14],ty),...rod([-.19,.155,-.06],[.19,.155,-.06],.024,H('#6c6f75'),{nu:12}),...ball([.2,.155,-.06],[.012,.03,.03],H('#a9a4a0')),...ball([-.2,.155,-.06],[.012,.03,.03],H('#a9a4a0')),...box([0,.11,.033],[.12,.018,.004],brass),face((u,v)=>[(u-.5)*.2,.16+v*.2,-.065-.05*v*v],(u,v)=>v>.12&&v<.8&&u>.12&&u<.55+.35*abs(sin(Math.floor(v*11)*7))&&sin(v*69)>.35?H('#6d655c'):H('#f1ead9'),{nu:4,nv:10,w:3})],[-.66,.75,-.08],[0,.18,0],1.05));
  for(let r=0;r<4;r++)for(let i=0;i<10;i++)D.push(...move(lathe([(i-4.5)*.026+r*.006,.062-r*.002,.035+r*.028],[[0,.012],[.009,.012],[.009,0]],(u,v)=>v<.45?H('#efe6d2'):H('#8c8680'),{nu:8,nv:3,w:3}),[-.66,.75,-.08],[0,.18,0],1.05));
  [['#7b3324',.028],['#28354f',.034],['#8a7a4a',.025]].forEach(([c,h],i)=>D.push(...book([-.93,.765+i*.032,.02],[.13,h,.18],H(c),.15*sin(i*4))));
  D.push(...lathe([-.38,.75,.03],[[.035,0],[.04,.01],[.085,.05],[.095,.075],[.09,.073]],H('#dfe5e6'),{w:1.5}));[['#c9a53a',-.03,0],['#b5522e',.03,.02],['#8fa04a',0,-.035],['#cf8a3a',.01,.035]].forEach(([c,x,z])=>D.push(...ball([-.38+x,.835,.03+z],.032,H(c),{nu:12,nv:8})));
  for(const[x,c]of[[-.5,'#6b2a1c'],[-.44,'#7d3a22']])D.push(...lathe([x,.75,-.2],[[0,0],[.03,.002],[.031,.12],[.012,.17],[.012,.225],[0,.226]],(u,v)=>v>.3&&v<.48?cream:H(c),{nu:14}));
  L.push(...move(D,[.08,0,0]));
  // らせん階段
  const sx=.86,sz=-.3,n=14,st=.168,A=i=>-1.1+i*.44,ir=H('#6a4a3c');L.push(...rod([sx,0,sz],[sx,2.55,sz],.028,(u,v)=>sin(v*95)>.93?brass:tint(ir,.95),{nu:12,nv:60,w:1.4}));
  for(let i=0;i<n;i++){const y=.12+i*st,a=A(i),r=.44;for(const h of[0,-.022])L.push(face((u,v)=>{const t=a+(v-.5)*.52,q=.03+u*(r-.03);return[sx+cos(t)*q,y+h,sz+sin(t)*q]},(u,v)=>v<.06||v>.94||u>.95?brass:grain(H('#8a4a32'),30)(u,v,[u,v,i]),{nu:5,nv:5,w:1.3}));L.push(face((u,v)=>{const t=a+(u-.5)*.52;return[sx+cos(t)*r,y-.022*v,sz+sin(t)*r]},brass,{nu:5,nv:1}));if(i<n-1){const t=a+.1;L.push(...rod([sx+cos(t)*.42,y,sz+sin(t)*.42],[sx+cos(t)*.42,y+.62,sz+sin(t)*.42],.0065,ir,{nu:5,w:2}))}}
  L.push(...tube(t=>{const i=t*(n-1),a=A(i)+.1;return[sx+cos(a)*.42,.74+i*st,sz+sin(a)*.42]},.016,H('#8f5b42'),{nv:90,w:1.6}));
  // 懐中時計
  const ck=[...lathe([0,0,0],[[0,.02],[.15,.02],[.17,.03],[.18,.01],[.17,-.02],[0,-.03]],(u,v)=>v>.22?brass:cream,{nu:40,nv:12,w:1.6})];
  for(let i=0;i<12;i++){const a=i/12*TAU;ck.push(...move(box([0,.024,.122],[i%3?.007:.013,.003,.03],H('#2a201c'),{w:4}),[0,0,0],[0,a,0]))}
  ck.push(...move(box([0,.027,.045],[.011,.003,.1],H('#1d1513'),{w:4}),[0,0,0],[0,-2.3,0]),...move(box([0,.029,.06],[.007,.003,.13],H('#1d1513'),{w:4}),[0,0,0],[0,2.2,0]),...tube(t=>[.032*cos(t*TAU),0,-.215+.032*sin(t*TAU)],.006,brass,{nv:20,w:2}));
  L.push(...move(ck,[.30,2.12,-.5],[PI/2,0,.08],.85));
  L.push(dust(.02,H('#ffcf8a')));return L}

// ---- 2019: 水の底。椅子は、あとで人が座る場所
function water(P){const L=[],red=H('#b8322a'),vel=(u,v,p)=>tint(red,.8+.22*noise(p[0]*1.5,p[1]*1.5,p[2])),wd=H('#6a3a24');
  const ch=[...ball([0,.43,.02],[.33,.085,.3],vel,{e:.45,nu:28,nv:16,w:1.3}),face((u,v)=>{const x=u*2-1;return[x*(.31-.03*v),.44+v*(.62+.07*cos(x*1.6)),-.27-.12*v+.07*x*x]},(u,v,p)=>{const a=(u*6)%1-.5,b=(v*6+(Math.floor(u*6)%2)*.5)%1-.5;return tint(red,Math.hypot(a,b)<.1?.45:.78+.5*Math.hypot(a,b))},{nu:26,nv:22,w:1.3}),face((u,v)=>{const x=u*2-1;return[x*(.31-.03*v),.44+v*(.62+.07*cos(x*1.6)),-.34-.12*v+.07*x*x]},tint(red,.6),{nu:14,nv:8,w:.6}),
    ...tube(t=>{const x=t*2-1;return[x*.3,1.06+.07*cos(x*1.6),-.42+.07*x*x]},.022,wd,{nv:20}),...[-1,1].flatMap(s=>[...tube(t=>[s*.31-.0*t,.42+t*.66,-.30-.12*t+.07],.022,wd),...tube(t=>[s*(.34+.02*sin(t*PI)),.68+.02*cos(t*7),-.28+t*.5],.026,vel),...tube(t=>[s*.345,.68-.26*t,.2-.05*sin(t*PI)],.017,wd),...tube(t=>[s*(.29+.03*t),.38*(1-t),.24+.04*sin(t*4)],t=>.026-.012*t,wd),...tube(t=>[s*.27,.38*(1-t),-.26-.08*t],.018,wd)]),...box([0,.36,.02],[.6,.06,.54],grain(wd))];
  L.push(...move(ch,[.22,0,-.08],[0,-.32,0],1.12));
  // 丸テーブル、本、コップ
  L.push(...move([...lathe([0,0,0],[[0,.66],[.26,.66],[.275,.65],[.26,.635],[.03,.63],[.028,.5],[.055,.42],[.03,.34],[.045,.25],[.05,.2],[0,.19]],grain(wd),{nu:34}),...[0,1,2].flatMap(i=>tube(t=>{const a=i/3*TAU+.5,r=.03+.25*t;return[cos(a)*r,.24-.23*Math.pow(t,.7)+.05*sin(t*PI),sin(a)*r]},t=>.026-.008*t,wd)),...book([-.06,.685,-.03],[.2,.045,.15],H('#7d6a45'),.2),...book([-.05,.728,-.03],[.18,.035,.14],H('#4f3a2c'),-.15),...lathe([.09,.66,-.15],[[.0,.004],[.03,.004],[.036,.09],[.032,.088]],(u,v)=>sin(u*37)*sin(v*18)>.2?H('#d8b45a'):H('#5f8f8a'),{w:2.5})],[-.52,0,.1],[0,0,0],1.05));
  L.push(...open([.98,1.72,.0],[.75,.5,.25],.85,.15,H('#8a6a45')),...open([-.7,1.3,-.1],[.7,-.5,-.35],.9,.45,H('#6e3a2a')),...open([.86,.22,.42],[.7,.9,.3],.72,.75,H('#4f5f55')),...open([-.34,1.72,-.5],[.9,-.3,.5],.75,.95,H('#8a6a45')));
  // 赤い花と長い葉
  const R=rnd(9);for(let i=0;i<13;i++){const a=mix(-.95,.95,i/12),h=.55+.45*R(),b=(R()-.5)*.5,Q=t=>[.86+sin(a)*h*.75*t*t+.05*t,.85+h*t*cos(a*.75),-.5+b*t];const fl=i%2===0;L.push(...tube(Q,t=>.005*(1.2-t),H('#8fae72'),{kind:SWAY,sway:(u,v)=>v*.7,nu:5,nv:18,w:2}));
    if(fl)for(let j=0;j<9;j++){const p=Q(1-.035*j),q=R()*TAU,s=.034+.02*R();for(let k=0;k<5;k++){const an=k/5*TAU+q;L.push(face((u,v)=>[p[0]+cos(an)*v*s-sin(an)*(u-.5)*s*sin(v*PI)+.04*sin(j*5),p[1]+sin(an)*v*s+cos(an)*(u-.5)*s*sin(v*PI),p[2]+.03*cos(j*3)+.02*v],tint(H('#e2452f'),.75+.4*R()),{kind:SWAY,sway:.7,nu:2,nv:3,w:2}))}}
    else for(let j=2;j<13;j++)for(const s of[-1,1]){const p=Q(j/13),l=.13*(1-j/17);L.push(face((u,v)=>[p[0]+s*v*l,p[1]+v*l*.55+(u-.5)*.011*sin(v*PI),p[2]+v*.03],H('#b3c98a'),{kind:SWAY,sway:.2+j/26,nu:1,nv:4,w:2}))}}
  // 水面と、差しこむ光
  L.push(face((u,v)=>[-1.5+3*u,2.22,-1.3+2*v],(u,v,p)=>{const q=abs(sin(p[0]*7+2*sin(p[2]*5))+sin(p[2]*9+2*sin(p[0]*4)))/2,e=1-sm(.25,1.45,Math.hypot(p[0]-.25,p[2]+.3));return to(H('#0f3a40'),H('#e6fff6'),(q<.16?1:q<.3?.45:.1)*e)},{kind:WAVE,nu:36,nv:26,w:1.15}));
  L.push(cloud(.05,(u,v,R)=>{const k=Math.floor(R()*6),y=2.2*R(),w=.03+.05*(2.2-y);return[-.5+k*.27+(2.2-y)*(-.12+k*.03)+(R()-.5)*w*2,y,-.55+.12*k%.4+(R()-.5)*w]},H('#9fd8cc'),SWAY,.42,.25),dust(.035,H('#c9f3ea')));return L}

// ---- 2023: 土の中。9つの段は、地獄の9つの輪。まん中に白い花
function soil(P){const L=[],br=H('#5a3a2a'),dk=H('#33211a'),sc=(u,v,p)=>{const q=noise(p[0]*2.3,p[1]*3,p[2]*2.3)*.5+noise(p[0]*7,p[2]*8,p[1]*5)*.5;return q>.42?H('#a98a5c'):to(dk,br,.55+.8*q)};
  for(let i=0;i<9;i++){const r1=.96-i*.097,r0=r1-.097,y=.42-i*.048,b=(x,z)=>.012*noise(x*3,z*3,i);
    L.push(face((u,v)=>{const a=u*TAU,r=mix(r0,r1,v)+.012*sin(a*7+i*2);return[cos(a)*r,y+b(cos(a)*r,sin(a)*r),sin(a)*r]},(u,v,p)=>v<.13?H('#c9a06a'):tint(sc(u,v,p),1.25),{nu:72,nv:4}));
    L.push(face((u,v)=>{const a=u*TAU,r=r0+.012*sin(a*7+i*2);return[cos(a)*r,y+b(cos(a)*r,sin(a)*r)-v*.048,sin(a)*r]},(u,v,p)=>tint(sc(u,v,p),.8),{nu:72,nv:2}))}
  L.push(face((u,v)=>{const a=u*TAU,r=.96+.012*sin(a*7),q=r+.05*v;return[cos(a)*q,.42-.42*v+.02*noise(cos(a)*4,sin(a)*4),sin(a)*q]},(u,v,p)=>tint(sc(u,v,p),mix(1,.25,v)),{nu:72,nv:5}));
  const R=rnd(21);for(let i=0;i<60;i++){const a=R()*TAU,k=Math.floor(R()*8),r=.96-k*.097-.02-R()*.045,s=.008+.017*R();L.push(...ball([cos(a)*r,.425-k*.048+s*.4,sin(a)*r],[s*1.4,s,s],tint(H('#8d7258'),.7+.6*R()),{nu:8,nv:6}))}
  // 花: 花びらは一枚ずつ反っている
  const F=[],stem=t=>[.05*sin(t*3.4),.02+1.3*t,.05*sin(t*2.4)];F.push(...tube(stem,t=>.017-.005*t,H('#6f8a4a'),{nv:30,w:2,kind:SWAY,sway:(u,v)=>v*.18}));
  for(const[y,a,l]of[[.42,.3,.36],[.56,3.5,.3],[.74,1.1,.22],[.3,2.6,.3]])F.push(face((u,v)=>{const x=(u*2-1)*.05*sin(v*PI)*(1+.35*sin(v*26)),p=stem((y-.02)/1.3),r=v*l;return[p[0]+cos(a)*r-sin(a)*x,y+l*.55*v-l*.6*v*v+abs(x)*.3,p[2]+sin(a)*r*.6+cos(a)*x*.8]},(u,v)=>abs(u-.5)<.05?H('#a9bd72'):H('#67854a'),{nu:6,nv:18,kind:SWAY,sway:(u,v)=>y*.14+.1*v,w:2}));
  const fl=[];for(let i=0;i<17;i++){const a=i/17*TAU+.05*sin(i*5),l=.255+.03*sin(i*7.3),dz=(i%2)*.012;fl.push(face((u,v)=>{const x=(u*2-1),w=.043*Math.pow(sin(Math.min(1,.12+v*.88)*PI*.86+.18),.6)*(v>.93?1-.35*((v-.93)/.07)*(1+cos(x*9)*.5):1),r=.055+v*l,z=dz+.05*sin(v*2.6)-.075*v*v*(1+.4*sin(i*3))-.012*x*x;return[cos(a)*r-sin(a)*x*w,sin(a)*r+cos(a)*x*w,z]},(u,v)=>tint(to(H('#e9dfb2'),H('#fbf8ea'),sm(0,.4,v)),.93+.07*cos(u*28)),{nu:7,nv:14,w:3.2}))}
  fl.push(face((u,v)=>{const a=u*TAU,q=v*1.35;return[.078*sin(q)*cos(a),.078*sin(q)*sin(a),.012+.045*cos(q)]},(u,v)=>sin(u*TAU*13+v*20)*sin(u*TAU*13-v*20)>.05?H('#d9772f'):H('#8f3d22'),{nu:36,nv:12,w:5}));
  F.push(...set(move(fl,stem(1).map((v,k)=>v+(k===2?.03:0)),[-.42,.12,0],1.12),{kind:SWAY,sway:.18}));
  L.push(...move(F,[-.70,.24,.34],[0,.25,.06],.62));
  // 耳もとの小さな花
  {const h=P.s.head;L.push(...set(move(fl,h.c.map((v,i)=>v+h.r[i]*.112+h.u[i]*.035+h.f[i]*.045),[-.05,.55,.3],.24),{kind:SWAY,sway:0,w:6}))}
  // ギターとストラップ
  L.push(...set(move(guitar(H('#b9783c'),H('#5a2f1b')),[-.415,1.005,.232],[-.06,0,-1.222]),{kind:SWAY,sway:0}));
  const K=[[-.40,1.02,.2],[-.30,1.10,-.02],[-.16,1.28,-.15],[.03,1.52,-.15],[.115,1.66,-.05],[.135,1.655,.06],[.125,1.55,.155],[.10,1.38,.20],[.07,1.21,.225]],cr=t=>{const x=clamp(t)*(K.length-1),i=Math.min(K.length-2,x|0),e=x-i,q=[K[Math.max(0,i-1)],K[i],K[i+1],K[Math.min(K.length-1,i+2)]];return[0,1,2].map(j=>.5*(2*q[1][j]+(q[2][j]-q[0][j])*e+(2*q[0][j]-5*q[1][j]+4*q[2][j]-q[3][j])*e*e+(3*q[1][j]-q[0][j]-3*q[2][j]+q[3][j])*e*e*e))};
  L.push(face((u,v)=>{const p=cr(v);return[p[0]+(u-.5)*.05,p[1]+(u-.5)*.012,p[2]+.006*(1-(u*2-1)**2)]},(u,v)=>abs(u-.5)>.42?H('#c9a878'):H('#4a2f20'),{nu:4,nv:50,w:2.5,kind:SWAY}));
  // 上から垂れる根
  for(let i=0;i<20;i++){const a=i/20*TAU+R()*.3,r=.6+.5*R(),l=.3+.55*R(),s=R()*9,P=t=>[cos(a)*r*(1-.18*t)+.06*sin(t*5+s)*t,2.6-l*t,sin(a)*r*.8-.1+.05*sin(t*6+s*2)*t];L.push(...tube(P,t=>.019*(1-t)**.8+.0018,(u,v)=>to(H('#7a5636'),H('#c9a878'),v),{nu:6,nv:26,w:1.3,kind:SWAY,sway:(u,v)=>v*.3}));
    for(let j=0;j<4;j++){const t0=.25+.17*j,q=P(t0),d=R()*TAU,m=.1+.16*R();L.push(...tube(t=>[q[0]+cos(d)*m*t+.02*sin(t*7+s),q[1]-m*1.1*t,q[2]+sin(d)*m*t],t=>.0065*(1-t)+.001,H('#b59468'),{nu:4,nv:10,w:1.6,kind:SWAY,sway:t0*.3}))}}
  L.push(cloud(.05,(u,v,R)=>{const a=R()*TAU,r=.35+1*sqrt(R());return[cos(a)*r,.6+1.9*R(),sin(a)*r]},()=>tint(H('#8a6242'),.6+Math.random()*.7),SWAY,.6,.3),dust(.02,H('#e8cf9a')));return L}

// ---- 姿。r は、まっすぐ立ったときの体の場所(m)。al は腕の付け根0から手首1まで
const skin=H('#d8a988'),hairC='#5d4432',lin=(d,w)=>sm(w,w*.4,abs(d));
const flesh=(r,g)=>{const c=to(skin,H(hairC).map(v=>v*.8),sm(.42,.6,g.scalp));// 口ひげとあごひげ
  const h=g.H.hc,ax=abs(r[0]),y=r[1]-h[1],top=-.034-.012*sm(.0,.02,ax)+.040*sm(.034,.072,ax),bd=r[2]>h[2]-.03&&r[1]>g.H.k.neck+.02?sm(top+.007,top-.007,y+.004*sin(r[0]*700)*sin(r[1]*620)):0,lip=Math.hypot(r[0]/.019,(y+.061)/.0055)<1;
  const q=lip?to(c,H('#a8645a'),.75):to(c,tint(H('#4a3222'),.85+.35*abs(sin(r[0]*520+sin(r[1]*300)*2))),.93*bd);return[...q,255*(1-sm(.42,.6,g.scalp))*(1-bd)]};
const weave=(c,p,k=.05)=>tint(c,1+1.6*k*noise(p[0]*9,p[1]*9,p[2]*9));
const jean=(c,st)=>(r,g)=>{const x=abs(r[0]),k=g.H.k,out=lin(r[2]-.02,.006)*(x>.10?1:0),fly=r[2]>0&&r[1]>k.crotch+.02&&abs(r[0]-.018)<.0035,pk=r[2]>0&&abs((r[1]-1.0)+(x-.10)*1.0)<.005&&x>.06&&r[1]>.93;let q=weave(to(c,tint(c,1.55),.55*sm(.13,.0,abs(x-.10))*sm(.62,.75,r[1])*(r[2]>0)*sm(.95,.8,r[1])),r,.09);if(r[1]>1.012)q=r[1]>1.018&&r[1]<1.022?st:H('#4a2f20');return fly||pk||out>.5?st:q};
const boot=c=>(r,g)=>r[1]<.018?H('#17120f'):r[2]>.045&&r[1]>.05&&abs(r[1]*60%1-.5)<.18&&abs(abs(r[0])-.11)<.028?tint(c,1.9):c;
const planks=(r)=>tint(H('#a8946c'),(r[1]*42%1<.12?.4:.9)+.2*noise(r[0]*60,r[1]*4));
// 2014: 顔のかわりに、ジャケットと同じく景色が見える。空、岩、海、夜の街、桟橋
const view=(r,g)=>{const s=g.scalp;if(s>.52||Math.abs(r[0])>.22)return flesh(r,g);const h=g.H.hc,x=r[0]/.075,y=(r[1]-h[1])/.115;if(r[2]<h[2]-.02&&r[1]>g.H.k.neck+.05)return flesh(r,g);
  if(y>.42)return to(H('#cdbfe0'),H('#ece4f2'),sm(.42,.9,y));if(y>.30&&x>.05&&y<.32+.13*sm(.05,.4,x))return H('#c98f3c');if(y>.26&&y<.33&&x<-.1)return H('#2c3a44');
  if(y>-.22){const f=sin(y*46+3*sin(x*3+y*9));return f>.72?H('#f2f8f8'):to(H('#1d6480'),H('#64a9bd'),(y+.22)*1.4+.2*f)}
  const b=Math.floor((x+2)*5.5),t=-.95+.52*abs(sin(b*4.7))+(b===11?.22:0);if(y>-1.12){if(x>.35+.25*sin(y*7))return to(H('#7fae8c'),H('#dfeed8'),.5+.5*noise(r[0]*30,r[1]*26));if(y<t)return sin(r[0]*900)>.2&&sin(r[1]*700)>.2?H('#ffdf8a'):H('#1a2a34');return to(H('#17454a'),H('#2f7f78'),(y+1.1))}
  return planks(r)};
const denim=(r,g)=>{const[x,y,z]=r,ax=abs(x),b=H('#7fa6c0');let c=weave(to(b,H('#a9c6d6'),.35+.35*noise(x*5,y*5,z*5)),r,.05);const st=H('#d9e4e6'),dk=H('#55788f');
  if(g.al>0){if(g.al>.845&&g.al<.852||g.al>.915)return dk;return g.al>.85?tint(c,.86):c}
  if(z>.02){if(ax<.019)return y<1.5&&Math.hypot(x,((y-.93)%.092)-.046)<.0065?H('#6f5f63'):ax>.0165?dk:c;const u=(ax-.058)/.092,v=(y-1.285)/.125;if(u>0&&u<1&&v>0&&v<1){const e=Math.min(u*.092,(1-u)*.092,v*.125,(1-v)*.125),fl=.66-.10*(1-abs(u*2-1));if(e<.003||abs(v-fl)<.022)return dk;if(Math.hypot((u-.5)*.092,(v-fl-.12)*.125)<.006)return H('#6f5f63');if(e<.007)return st;return tint(c,v>fl?1.05:.96)}}
  const yo=y-(1.515-.25*(z>0?sm(.04,.15,ax)*.12:-.25*0));if(abs(yo)<.0035)return dk;return c};
const henley=(r,g)=>{const c=H('#4b5a63'),[x,y,z]=r;if(z>.02&&y>1.45&&abs(x)<.016)return Math.hypot(x,((y-1.45)%.045)-.022)<.006?H('#e8dcc0'):tint(c,.7);if(y>1.615-.25*sm(.07,.17,abs(x))*.5||g.al>.63)return tint(c,.72);return tint(c,.92+.12*sin(x*620)*(.5+.5*noise(x*8,y*8))+.06*noise(x*4,y*4))};
const seaTee=(r)=>{const[x,y,z]=r,w=H('#dfe6e2');if(z<0||y>1.38||y<1.10)return w;const v=(y-1.10)/.28;if(v>.6)return to(w,H('#eef4f4'),.5);const hill=.40+.45*sm(.05,-.09,x);if(v>.40&&v<hill+.02*sin(x*90))return to(H('#26352c'),H('#6a6a44'),.5+.5*noise(x*22,y*22));if(v<.42)return sin(v*70+3*sin(x*40))>.6?H('#cfe2e6'):H('#5f8796');return w};
const linen=(r,g)=>{const c=H('#e9ece2'),[x,y]=r;if(g.al>.66)return tint(c,.9);if(g.al>.64)return H('#b9c4bc');return weave(c,r,.03)};
const tweed=(c)=>(r,g)=>{const n=sin(r[0]*430+r[1]*260)*sin(r[0]*260-r[1]*430);return tint(c,.97+.04*n+.05*noise(r[0]*6,r[1]*6))};
const G=H('#8b8e93'),jk=tweed(G),vs=tweed(H('#7b7e84'));
const jacket=(r,g)=>{const[x,y,z]=r,ax=abs(x),c=jk(r,g);if(g.al>0)return g.al>.955?tint(c,.6):g.al>.87&&abs((g.al*46)%1-.5)<.2&&z<0?H('#3a3a3e'):c;
  if(z>.02){if(y>1.12){const e=.006+.095*Math.pow(clamp((y-1.12)/.36),.9),w=.068*sm(1.12,1.32,y)*sm(1.62,1.52,y)+.008;if(ax-e<w)return ax-e>w-.004?tint(c,.45):abs(y-1.47+ax*.25)<.003?tint(c,.45):tint(c,1.10)}if(ax>.075&&ax<.155&&abs(y-1.03)<.012)return abs(y-1.03)>.009?tint(c,.5):tint(c,.95);if(x>.075&&x<.145&&abs(y-1.375-.1*(x-.11))<.006)return tint(c,.6);if(Math.hypot(x+.028,y-1.10)<.009)return H('#33333a')}else if(ax<.0025&&y<1.55)return tint(c,.6);return c};
const vest=(r,g)=>{const[x,y,z]=r;if(z>0&&y<1.33&&Math.hypot(x,((y-.96)%.062)-.031)<.007)return H('#2f3036');if(z>0&&abs(x)<.003)return tint(G,.5);return vs(r,g)};
const plain=c=>(u,v)=>tint(c,.9+.12*v);
const people=[
 {hair:hairC,hsway:0,wear:{body:flesh,trousers:jean(H('#34445a'),H('#b8874a')),shoes:boot(H('#5a3a28')),top:henley},sheets:{hem:(u,v)=>tint(H('#4b5a63'),v>.8?.75:.95)}},
 {hair:'#6b4f39',hsway:.7,wear:{body:view,trousers:jean(H('#28354f'),H('#4a5f86')),shoes:boot(H('#4a3022')),denim},sheets:{collar:(u,v)=>u<.012||u>.988||v>.96?H('#55788f'):v<.4?H('#6f93ab'):H('#8fb2c8'),hem:(u,v)=>v>.93?H('#55788f'):v>.87&&v<.9?H('#d9e4e6'):to(H('#7fa6c0'),H('#a9c6d6'),.35+.3*sin(u*56))}},
 {hair:hairC,hsway:2,wear:{body:flesh,trousers:jean(H('#2e3a42'),H('#3d4a52')),shoes:boot(H('#33241d')),tee:seaTee,white:linen},sheets:{collar:plain(H('#e4e8de')),hem:plain(H('#e0e4da'))}},
 {hair:hairC,hsway:.7,wear:{body:flesh,trousers:tweed(H('#80838a')),shoes:boot(H('#3a2519')),shirt:(r)=>r[2]>0&&abs(r[0])<.012?H('#cfd0cc'):H('#e6e5df'),vest,jacket},sheets:{collar:plain(H('#e6e5df')),lapel:plain(H('#8d9096')),hem:(u,v)=>tint(G,abs(u-.5)<.004?.6:v>.97?.7:.98)}}];

const DISC={n:'Record',phone:1.42,c:'#a05a28',cam:[[1,3.95,1.45,0]],key:1,amb:.2,sp:1.1,rim:'#ffc684',fl:0};
export const singer={
  name:'Hozier',label:'#7aa0b2',vinyl:'#c9742f',words:[],looks:[attic,room,water,soil],people,from:[0,1.77,.12],
  // fx = 次の場面への移り方。0 盤がほどける, 1 ちりになって床から組み上がる, 2 窓から水があふれて満ちる, 3 水が渦を巻いて抜ける, 4 土から光のほうへ上がる
  scenes:[{...DISC,fx:0},
   {n:'About',fx:1,phone:1.36,c:'#3f5f78',cam:[[1.22,5.1,1.4,.1]],key:1,amb:.26,sp:.25,rim:'#ffd08a'},
   {n:'2014',fx:2,phone:1.36,c:'#a05a28',cam:[[1.16,4.7,1.45,-.04]],key:1.02,amb:.3,sp:.2,rim:'#ffb86a'},
   {n:'2019',fx:3,phone:1.36,c:'#2f8279',cam:[[1.02,4.45,1.1,.1]],key:.95,amb:.3,sp:.35,rim:'#a5f0de'},
   {n:'2023',fx:4,phone:1.36,c:'#6b3a26',cam:[[1.12,4.5,1.95,0]],key:1.05,amb:.3,sp:.1,rim:'#ffd9a0'},
   {...DISC}]};
