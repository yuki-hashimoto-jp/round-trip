import {build} from './shapes.js';import {singer} from './singer.js';
onmessage=e=>build(e.data.n,singer,e.data.words,r=>postMessage(r,[...Object.values(r.pts),...Object.values(r.mesh||{})].filter(a=>a.buffer).map(a=>a.buffer)));
