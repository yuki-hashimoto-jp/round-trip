// 共通の部品: 点の入れ物、盤、星、輪、ちり
export const G1=.7548776662,G2=.569840291,TAU=Math.PI*2;const sin=Math.sin,cos=Math.cos,hyp=(a,b,c=0)=>Math.sqrt(a*a+b*b+c*c);
export const mix=(a,b,k)=>a+(b-a)*k,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
export const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
export const tint=(c,k)=>c.map(v=>clamp(v*k,0,255));
export const unit=a=>{const l=hyp(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
// p=位置, q=向きと種類, c=色, s=[大きさ, 揺れやすさ]
export const make=n=>({n,p:new Float32Array(n*3),q:new Int8Array(n*4),c:new Uint8Array(n*4),s:new Uint8Array(n*2)});
export function put(o,i,p,n,col,kind,size=1,sway=0){o.p[i*3]=p[0];o.p[i*3+1]=p[1];o.p[i*3+2]=p[2];o.q[i*4]=n[0]*127;o.q[i*4+1]=n[1]*127;o.q[i*4+2]=n[2]*127;o.q[i*4+3]=kind;o.c[i*4]=col[0];o.c[i*4+1]=col[1];o.c[i*4+2]=col[2];o.c[i*4+3]=col[3]??0;o.s[i*2]=size*100;o.s[i*2+1]=clamp(sway)*255}
export const N3=(p,n)=>(p.n=n,p);
export const dust=(r=1.7,h=2.3)=>(u,v,R)=>{const t=R()*TAU,q=.35+Math.sqrt(R())*r;return N3([cos(t)*q,R()*h,sin(t)*q],[0,1,0])};
export const band=(c,r,w)=>(u,v)=>{const t=u*TAU,a=v*TAU;return N3([c[0]+cos(t)*(r+w*cos(a)),c[1]+sin(t)*(r+w*cos(a)),c[2]+w*sin(a)],[cos(t)*cos(a),sin(t)*cos(a),sin(a)])};
// 盤。溝の1本1本に点を並べる
export function disc(n,labelColor='#7f9cc4',vinyl='#e9eef5'){
  const o=make(n),R=rnd(3),A=[];const pearl=hex(vinyl),lab=hex(labelColor),ink=hex('#22303f');
  for(let i=1;i<=n;i++){let r=Math.sqrt(mix(.0025,1,(i*G2)%1)),t=(i*G1)%1*TAU,c=pearl,nx=0,ny=1;
    const label=r<.34;
    if(!label){const g=Math.round(r*64)/64;r=g+(R()-.5)*.004;const s=Math.round(r*64)%2?1:-1;nx=s*.42;ny=.9;const gap=[.52,.68,.83].some(q=>Math.abs(r-q)<.009);c=gap?tint(pearl,.55):pearl;if(r>.985)c=tint(pearl,1.1)}
    else{const x=r*cos(t),z=r*sin(t);c=(Math.abs(r-.31)<.006||(Math.abs(z+.12)<.012&&Math.abs(x)<.16))?ink:lab}
    A.push([r,t,nx,ny,c])}
  A.sort((a,b)=>b[0]-a[0]); // 外側の溝がすそに、中心が頭になる
  A.forEach(([r,t,nx,ny,c],i)=>put(o,i,[r*cos(t),0,r*sin(t)],[nx*cos(t),ny,nx*sin(t)],c,5));return o;
}
export function shuffleDisc(o,nb){const B=make(o.n),R=rnd(8),ix=[...Array(o.n).keys()],pick=new Set();
  const step=o.n/nb;for(let i=0;i<nb;i++)pick.add(Math.floor(i*step));const a=[],b=[];ix.forEach(i=>(pick.has(i)?a:b).push(i));
  for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  a.concat(b).forEach((s,i)=>{for(let k=0;k<3;k++)B.p[i*3+k]=o.p[s*3+k];B.s[i*2]=o.s[s*2];for(let k=0;k<4;k++){B.q[i*4+k]=o.q[s*4+k];B.c[i*4+k]=o.c[s*4+k]}});return B}
// 輪に並べる言葉を点にする(画面側で使う)
export function words(NAMES=[]){if(!NAMES.length)return[];const c=document.createElement('canvas');c.width=5200;c.height=96;const x=c.getContext('2d',{willReadFrequently:true});let s=74;const font=z=>x.font=`900 ${z}px "Zen Kaku Gothic New","Hiragino Sans","Noto Sans JP",sans-serif`;font(s);
  let W=NAMES.map(t=>x.measureText(t).width),sum=W.reduce((a,b)=>a+b,0),gap=(5200-sum)/NAMES.length;if(gap<50){s*=(5200-50*NAMES.length)/sum;font(s);W=NAMES.map(t=>x.measureText(t).width);sum=W.reduce((a,b)=>a+b,0);gap=(5200-sum)/NAMES.length}
  x.textBaseline='middle';x.textAlign='left';let at=gap/2;NAMES.forEach((t,i)=>{x.fillText(t,at,50);at+=W[i]+gap});
  const d=x.getImageData(0,0,5200,96).data,P=[];for(let j=0;j<96;j+=2)for(let i=j%4/2;i<5200;i+=2)if(d[(j*5200+i)*4+3]>110)P.push([i/5200,1-j/96]);return P}
