import {decode,build} from './figure.js';import {singer} from './singer.js';
onmessage=e=>build(e.data.n,async()=>{const m=await import('./data.js');await m.load?.();return decode(m.H,m.B)},singer,e.data.words,r=>postMessage(r,[...Object.values(r.pts),...Object.values(r.mesh||{})].filter(a=>a.buffer).map(a=>a.buffer)));
