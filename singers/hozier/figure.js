// tools/avatar.py が計算した体、服、髪(data.js)を、点と下地の面に変える。体の同じ場所の点は、どの場面でも同じ番号
import {unit,cross,add,tint,clamp,sm,rnd,hex,G1,G2} from '../parts.js';
import {face} from './stage.js';
const sub=(a,b)=>add(a,b,-1),at3=(a,i)=>[a[i*3],a[i*3+1],a[i*3+2]];
export function decode(H,B){const s=atob(B),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const get=([o,n,t])=>t==='u'?u.subarray(o,o+n):t==='i'?new Uint16Array(u.buffer,o,n):t==='b'?Float32Array.from(u.subarray(o,o+n),v=>v/255):Float32Array.from(new Int16Array(u.buffer,o,n),v=>v/10000);
  const tri=get(H.tri),rest=get(H.rest),al=get(H.al).map(v=>v*1.3),scalp=get(H.scalp),nt=tri.length/3,A=new Float32Array(nt+1);
  // 点の置き場所を決めるための広さ。頭と手は細かく
  for(let t=0;t<nt;t++){const[a,b,c]=[tri[t*3],tri[t*3+1],tri[t*3+2]],q=cross(sub(at3(rest,b),at3(rest,a)),sub(at3(rest,c),at3(rest,a)));A[t+1]=A[t]+Math.hypot(...q)*(rest[a*3+1]>H.k.neck+.02?2.4:al[a]>1.0?2.2:1)}
  return{H,get,tri,rest,al,scalp,nt,A}}
const bit=(b,t)=>b[t>>3]>>(t&7)&1;
// 1場面ぶんの体と服。look.wear[層の名前] = (静止姿勢での場所, 情報) => 色。色の4つめが 255 なら肌の光り方
export function person(D,k,look,n,M,hair){
  const{H,tri,rest,al,scalp,nt,A}=D,s=H.scenes[k],out=[],nv=H.nv,top=new Int8Array(nt).fill(-1),sec=new Int8Array(nt).fill(-1),R=rnd(11),Ls=[];
  s.layers.forEach((l,li)=>{const f=D.get(l.f),id=new Int32Array(nv).fill(-1),T=[];for(let t=0;t<nt;t++)if(bit(f,t)){if(top[t]>0)sec[t]=top[t];top[t]=li;T.push(t);id[tri[t*3]]=id[tri[t*3+1]]=id[tri[t*3+2]]=1}
    let c=0;for(let i=0;i<nv;i++)if(id[i]>0)id[i]=c++;const p=D.get(l.p),ao=D.get(l.ao),N=new Float32Array(c*3);
    for(const t of T){const q=[0,1,2].map(j=>id[tri[t*3+j]]),x=cross(sub(at3(p,q[1]),at3(p,q[0])),sub(at3(p,q[2]),at3(p,q[0])));for(const i of q)for(let j=0;j<3;j++)N[i*3+j]+=x[j]}
    for(let i=0;i<c;i++){const x=unit(at3(N,i));N[i*3]=x[0];N[i*3+1]=x[1];N[i*3+2]=x[2]}
    // 顔はなめらかな卵形なので、光の向きも式で決める(細かい面のむらを出さない)
    const fw=i=>l.name==='body'?sm(-.105,-.075,rest[i*3+1]-H.hc[1])*sm(.0,.03,rest[i*3+2]-H.hc[2])*sm(.075,.062,Math.abs(rest[i*3])):0,h=s.head;
    for(let i=0;i<nv;i++)if(id[i]>=0){const w=fw(i),x=id[i];if(w>0){const a=(rest[i*3]-H.hc[0])/.0060,b=(rest[i*3+1]-H.hc[1])/.0140,c=(rest[i*3+2]-H.hc[2])/.0096,e=unit([0,1,2].map(j=>h.r[j]*a+h.u[j]*b+h.f[j]*c)),q=unit(at3(N,x).map((v,j)=>v*(1-w)+e[j]*w));for(let j=0;j<3;j++)N[x*3+j]=q[j];ao[x]+=(Math.max(ao[x],.9)-ao[x])*w}}
    const col=(r,g,o)=>{const q=look.wear[l.name](r,g),z=tint(q,.34+.66*o**1.15);z[3]=q[3]??0;return z};
    Ls.push({l,id,p,ao,N,col});
    const b=M.p.length/3;for(let i=0;i<nv;i++)if(id[i]>=0){const x=id[i],nn=at3(N,x),q=add(at3(p,x),nn,-.001),z=col(at3(rest,i),{al:al[i],scalp:scalp[i],H},ao[x]);M.p.push(...q);M.n.push(...nn);const zz=tint(z,.98);M.c.push(zz[0],zz[1],zz[2],z[3]);M.k.push(0);M.w.push(0)}
    for(const t of T)M.i.push(b+id[tri[t*3]],b+id[tri[t*3+1]],b+id[tri[t*3+2]])});
  let t=0;for(let x=0;x<n;x++){const y=(x+.5)/n*A[nt];while(A[t+1]<y)t++;let u=((x+1)*G1)%1,v=((x+1)*G2)%1;if(u+v>1){u=1-u;v=1-v}const w=1-u-v,I=[tri[t*3],tri[t*3+1],tri[t*3+2]],li=x%4===1&&sec[t]>0?sec[t]:top[t],mx=(a,q)=>[0,1,2].map(j=>a[q[0]*3+j]*w+a[q[1]*3+j]*u+a[q[2]*3+j]*v),m1=a=>a[I[0]]*w+a[I[1]]*u+a[I[2]]*v,r=mx(rest,I);
    if(li<0){out.push([mx(rest,I).map((v,j)=>j===1?v:v*.6+s.head.c[j]*.4),[0,0,1],[60,50,45],8,.5,0]);continue}
    const L=Ls[li],q=I.map(i=>L.id[i]),nn=unit(mx(L.N,q)),c=L.col(r,{al:m1(al),scalp:m1(scalp),H},L.ao[q[0]]*w+L.ao[q[1]]*u+L.ao[q[2]]*v),z=tint(c,.95+.1*R());z[3]=c[3];out.push([mx(L.p,q),nn,z,0,r[1]>H.k.neck||m1(al)>1?.62:.86,0])}
  // 髪: 細い線の点と、すき間をふさぐ細い帯
  const h=s.hair,hp=D.get(h.p),hc=hex(look.hair||'#5d4632'),hd=s.head,sway=look.hsway??1,tone=a=>.62+.62*((a*13*G1)%1);
  for(let x=0;x<hair;x++){const a=x%h.n,v=((x+1)*G1)%1,g=v*(h.m-1),i=Math.min(h.m-2,g|0),e=g-i,P=(a*h.m+i),p=add(at3(hp,P),sub(at3(hp,P+1),at3(hp,P)),e),d=unit(sub(at3(hp,P+1),at3(hp,P))),j=x%13;out.push([add(p,[Math.sin(j*2.4+a),Math.sin(j*1.7+a*2),Math.sin(j*3.1+a*3)],.0045*(.4+v)),d,tint(hc,tone(a+j*.3)),6,.52,v*v*sway])}
  for(let a=0;a<h.n;a++)for(let i=0;i<h.m;i++){const P=a*h.m+i,p=at3(hp,P),d=unit(sub(at3(hp,a*h.m+Math.min(h.m-1,i+1)),at3(hp,a*h.m+Math.max(0,i-1)))),o=sub(p,hd.c),sd=unit(cross(d,o)),v=i/(h.m-1),wd=.014*(1-.7*v*v)*Math.min(1,(i+.4)/3),I=add(p,unit(o),-.002),b=M.p.length/3,c=tint(hc,.8*tone(a));for(const g of[1,-1]){M.p.push(...add(I,sd,wd*g));M.n.push(...d);M.c.push(c[0],c[1],c[2],0);M.k.push(6);M.w.push(v*v*sway)}if(i)M.i.push(b-2,b-1,b,b-1,b+1,b)}
  // 襟などの帯
  const sheets=Object.entries(s.sheets).map(([name,q])=>{const p=D.get(q.p);return face((u,v)=>{const x=clamp(u)*(q.nu-1),y=clamp(v)*(q.nv-1),i=Math.min(q.nu-2,x|0),j=Math.min(q.nv-2,y|0),a=x-i,b=y-j,g=(I,J)=>at3(p,J*q.nu+I);return[0,1,2].map(c=>(g(i,j)[c]*(1-a)+g(i+1,j)[c]*a)*(1-b)+(g(i,j+1)[c]*(1-a)+g(i+1,j+1)[c]*a)*b)},look.sheets[name],{nu:q.nu-1,nv:q.nv-1,w:2.2,kind:1})});
  // 服の上に物を置く場所を探す: 静止姿勢での [x,y] に近い、前側の点
  const spot=(name,x,y)=>{const L=Ls.find(q=>q.l.name===name);let b=9,o;for(let i=0;i<nv;i++)if(L.id[i]>=0&&rest[i*3+2]>.03){const d=Math.hypot(rest[i*3]-x,rest[i*3+1]-y);if(d<b){b=d;o=L.id[i]}}return{p:at3(L.p,o),n:at3(L.N,o)}};
  return{out,sheets,s,spot}}
