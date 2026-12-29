import {decode} from './figure.js';import {build} from './stage.js';import {singer} from './singer.js';import {H,B} from './data.js';
onmessage=e=>build(e.data.n,singer,r=>postMessage(r,[...Object.values(r.pts),...Object.values(r.mesh||{})].filter(a=>a.buffer).map(a=>a.buffer)),decode(H,B));
