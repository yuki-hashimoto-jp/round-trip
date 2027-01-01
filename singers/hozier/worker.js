import {decode} from './figure.js';import {build} from './stage.js';import {singer} from './singer.js';
onmessage=e=>build(e.data.n,singer,r=>postMessage(r,[...Object.values(r.pts),...Object.values(r.mesh||{})].filter(a=>a.buffer).map(a=>a.buffer)),async()=>{const m=await import('./data.js');await m.load?.();return decode(m.H,m.B)});
