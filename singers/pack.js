// data.bin を開いて元のバイト列に戻す。add-singers.py の enc と対になっている
export const join=a=>{const u=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let o=0;for(const x of a){u.set(x,o);o+=x.length}return u};
export async function unpack(url,parts){let b;
  for(let k=0;;k++)try{const r=await fetch(url);if(!r.ok)throw Error(r.status);b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());break}catch(e){if(k>1)throw e;await new Promise(r=>setTimeout(r,800*(k+1)))} // 回線が切れたときは、あと2回まで試す
  let at=0;return parts.map(([len,w,s])=>{const r=b.subarray(at,at+=len);if(!w)return r.slice();const n=len/w,u=new Uint8Array(len);let k=0;
    for(let c=0;c<s;c++){let p=0;for(let i=c;i<n;i+=s,k++)if(w===2){const z=r[k]|r[n+k]<<8;p=p+((z>>>1)^-(z&1))&65535;u[i*2]=p;u[i*2+1]=p>>8}else u[i]=p=p+r[k]&255}return u})}
