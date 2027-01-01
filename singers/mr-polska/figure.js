// 計算ずみの姿(data.js)を、粒と下地の面にする。頭は面の最後(head 番目から)なので、顔ができたらそこだけ差しかえられる
import {put} from '../parts.js';import {FIG} from './data.js';
const raw=s=>typeof s==='string'?Uint8Array.from(atob(s),c=>c.charCodeAt(0)):s.slice(),i16=s=>new Int16Array(raw(s).buffer),i8=s=>new Int8Array(raw(s).buffer);
// ix の番号の粒を、k番目の姿にする
export function stand(o,ix,k,{at,kind}){const g=FIG[k],p=i16(g.p),n=i8(g.n),c=raw(g.c),s=raw(g.s),N=s.length,m=ix.length,z=Math.sqrt(N/m);
  for(let i=0;i<m;i++){const j=Math.floor((i+.5)/m*N),a=j*3,x=p[a]/1e4,y=p[a+1]/1e4;put(o,ix[i],[x+at[0],y+at[1],p[a+2]/1e4+at[2]],[n[a]/127,n[a+1]/127,n[a+2]/127],[c[a],c[a+1],c[a+2]],kind(x,y),s[j]/100*1.12*Math.min(1.3,z),0)}}
// 粒のすき間を埋める、少し暗い面
export function under(k,{at,kind}){const g=FIG[k],p=i16(g.mp),c=raw(g.mc),v=p.length/3,q=new Uint8Array(v*4);for(let i=0;i<v;i++)for(let e=0;e<3;e++)q[i*4+e]=c[i*3+e];
  return{halo:[0,1.4,0],p:Float32Array.from(p,(q,i)=>q/1e4+at[i%3]),n:i8(g.mn),c:q,k:Uint8Array.from({length:v},(_,i)=>kind(p[i*3]/1e4,p[i*3+1]/1e4)),w:new Uint8Array(v),i:Uint32Array.from(new Uint16Array(raw(g.mi).buffer))}}
