import {decode,build} from './figure.js';import {singer} from './singer.js';import {H,B} from './data.js';
onmessage=e=>build(e.data.n,decode(H,B),singer,e.data.words,r=>postMessage(r,[...Object.values(r.pts),...Object.values(r.mesh||{})].filter(a=>a.buffer).map(a=>a.buffer)));
