// 馬。頭が -x、ひづめが y=0。粒ごとに、足の番号と曲がりやすさを持たせる(動きは singer.js の rig)
import {mix,clamp,sm,unit,rnd,hex,tint} from '../parts.js';import {smin,cone,egg,skin} from './form.js';
const {abs,sin,cos,hypot,floor,PI}=Math;
const foot=(x,y,z,fx)=>{let d=cone(x,y,z,[fx,.145,.11],.034,[fx-.035,.075,.11],.027);d=smin(d,cone(x,y,z,[fx-.037,.066,.11],.037,[fx-.05,.012,.11],.052),.012);return d};
const fore=(x,y,z)=>{let d=cone(x,y,z,[-.35,.92,.105],.095,[-.345,.70,.12],.066);d=smin(d,cone(x,y,z,[-.345,.70,.12],.066,[-.355,.49,.112],.039),.03);d=smin(d,egg(x,y,z,[-.36,.462,.11],[.042,.055,.04]),.025);
  d=smin(d,cone(x,y,z,[-.352,.44,.11],.030,[-.35,.17,.11],.025),.025);return smin(d,foot(x,y,z,-.35),.02)};
const hind=(x,y,z)=>{let d=egg(x,y,z,[.47,.98,.085],[.20,.25,.105]);d=smin(d,cone(x,y,z,[.42,.86,.10],.115,[.42,.72,.118],.085),.06);d=smin(d,cone(x,y,z,[.43,.72,.125],.08,[.545,.52,.11],.040),.04);d=smin(d,cone(x,y,z,[.56,.53,.11],.034,[.55,.46,.11],.040),.03);
  d=smin(d,cone(x,y,z,[.572,.55,.11],.022,[.50,.70,.12],.03),.03);d=smin(d,cone(x,y,z,[.55,.46,.11],.033,[.54,.17,.11],.027),.025);return smin(d,foot(x,y,z,.54),.02)};
const body=(x,y,z)=>{let d=egg(x,y,z,[-.25,1.03,0],[.25,.265,.185]);d=smin(d,egg(x,y,z,[.05,1.015,0],[.40,.235,.205]),.10);d=smin(d,egg(x,y,z,[.42,1.09,0],[.26,.20,.185]),.10);d=smin(d,cone(x,y,z,[-.22,1.25,0],.075,[.12,1.19,0],.07),.10);
  d=smin(d,egg(x,y,z,[-.42,1.0,.06],[.10,.14,.09]),.07);
  d=smin(d,cone(x,y,z,[-.36,1.14,0],.185,[-.60,1.42,0],.125,.62),.10);d=smin(d,cone(x,y,z,[-.60,1.42,0],.122,[-.77,1.62,0],.088,.6),.05);
  // 頭: ほお、鼻すじ、鼻先、あご
  let q=egg(x,y,z,[-.845,1.575,0],[.098,.098,.066]);q=smin(q,cone(x,y,z,[-.835,1.645,0],.066,[-1.075,1.375,0],.047,.80),.05);q=smin(q,egg(x,y,z,[-1.098,1.338,0],[.052,.056,.043]),.035);q=smin(q,cone(x,y,z,[-.86,1.52,0],.04,[-1.05,1.33,0],.03,.8),.04);
  q=smin(q,egg(x,y,z,[-.905,1.605,.047],[.034,.026,.020]),.02);d=smin(d,q,.05);
  return smin(d,cone(x,y,z,[-.795,1.70,.038],.026,[-.80,1.80,.050],.006),.02)};
export const HEAD=[[-.835,1.645],[-1.10,1.34]];
export function horse(n){
  const nh=Math.round(n*.13),nb=n-nh,f=(x,y,z)=>{const a=abs(z);let d=body(x,y,a);if(y<1.3){d=smin(d,fore(x,y,a),.06);d=smin(d,hind(x,y,a),.07)}return Math.max(d,-y)};
  const P=skin(f,[-1.2,-.03,-.03],[.80,1.86,.36],.0165,Math.ceil(nb*.56),11),R=rnd(21),out=[],cell=new Map(),S=.021;for(let i=P.length-1;i>0;i--){const j=floor(R()*(i+1));[P[i],P[j]]=[P[j],P[i]]}
  for(const [p,g] of P){if(p[2]<0||p[2]===0)continue;if(out.length<nb)out.push([p,g]);if(out.length<nb)out.push([[p[0],p[1],-p[2]],[g[0],g[1],-g[2]]])}
  while(out.length<nb)out.push(out[floor(R()*out.length)]);
  const H=out.map(([p,g])=>{const [x,y,z]=p,a=abs(z),fr=x<.06,d=(fr?fore:hind)(x,y,a),w=clamp((fr?sm(1.12,.72,y):sm(1.24,.76,y))*(1-sm(.0,.19,d))),id=w>.0?(fr?1:3)+(z<0?1:0):0;
    // 鏡のタイル: 向きが同じ粒を小さな四角にまとめる
    const ax=abs(g[2])>.62?2:abs(g[1])>abs(g[0])?1:0,o=ax===2?[0,1]:ax===1?[0,2]:[2,1],u=p[o[0]]/S,v=p[o[1]]/S,key=ax+'|'+(g[ax]>0)+'|'+floor(u)+'|'+floor(v)+'|'+floor(p[ax]*9);
    let c=cell.get(key);if(!c)cell.set(key,c=[0,0,0,R(),R(),R()]);c[0]+=g[0];c[1]+=g[1];c[2]+=g[2];
    const eg=Math.min(u-floor(u),1-u+floor(u),v-floor(v),1-v+floor(v)),hx=(x-HEAD[0][0])*(HEAD[1][0]-HEAD[0][0])+(y-HEAD[0][1])*(HEAD[1][1]-HEAD[0][1]),mz=clamp(hx/(.265**2+.305**2)),hd=x<-.76&&y<1.72&&y>1.2;
    // 白い毛並み: 灰色のまだら、鼻先とひづめと関節は暗く
    let k=.93+.05*sin(x*31+sin(y*23)*2)*sin(y*29+sin(x*19)*2)-.10*sm(.62,.2,y)-.09*sm(.10,.0,abs(y-.47))*(id?1:0);let col=tint(hex('#dcd7d0'),k);
    if(y<.068)col=hex('#4a4340');if(hd)col=col.map((q,i)=>mix(q,hex('#6d625e')[i],sm(.80,1,mz)*.85));
    if(hypot(x+.915,y-1.603)<.019&&a>.045)col=hex('#0b0a0a');if(hypot(x+1.128,y-1.352)<.012&&a>.018)col=hex('#1d1817');
    return{p,n:g,c,gap:eg<.085?.12:1,col,id,w}});
  for(const h of H){const c=h.c,l=hypot(c[0],c[1],c[2])||1;h.t=unit([c[0]/l+(c[3]-.5)*.17,c[1]/l+(c[4]-.5)*.17,c[2]/l+(c[5]-.5)*.17])}
  // たてがみと尾。1本ずつの毛の束
  for(let i=0;i<nh;i++){const m=i%5<2,j=floor(R()*(m?150:190)),r=k=>((j+1)*[.7548776662,.569840291,.3819660113,.236068][k])%1,t=Math.pow(R(),.85),s=r(2)<.62?1:-1;let p,nn;
    if(m){const q=r(0),cx=mix(-.24,-.80,q),cy=mix(1.325,1.72,Math.pow(q,.88)),L=.13+.09*r(1),w=s*(.018+.075*Math.min(1,t*1.7)*mix(1,.72,q));p=[cx+t*L*(.42+.35*r(3))+.012*sin(t*9+j),cy-t*L*(.72+.3*r(1))+.012*(1-t),w+.008*sin(t*11+j*2)]}
    else{const a=r(0)*2*PI,q=Math.sqrt(r(1)),W=(.026+.075*sin(Math.min(1,t*1.25)*PI*.62))*(1-.45*t*t),L=.60+.16*r(3);p=[.655+.17*sin(Math.min(1,t*2.1)*PI*.5)-.05*t+cos(a)*q*W+.01*sin(t*10+j),1.17-t*t*.12*(t<.3?t/.3:1)-t*L+.03*sin(t*PI),sin(a)*q*W*.9]}
    nn=unit([.25*cos(j*2.4),.25,(R()<.5?1:-1)]);const k=.80+.28*r(3);H.push({p,n:nn,t:unit([sin(j*3.1+floor(t*22)*1.7)*.5,cos(j*1.7+floor(t*22)*2.3)*.5,nn[2]]),gap:(t*22%1)<.16?.3:1,col:tint(hex('#e6e2db'),k),id:m?6:5,w:t})}
  // 下から上へ、同じ粒がどの時代でも同じ場所になるよう、並びは1回だけ混ぜる
  for(let i=H.length-1;i>0;i--){const j=floor(R()*(i+1));[H[i],H[j]]=[H[j],H[i]]}
  return H}
