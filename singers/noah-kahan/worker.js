import {build} from './stage.js';import {singer} from './singer.js';
onmessage=e=>build(e.data.n,singer,r=>postMessage(r,[r.pts,r.mesh,r.stay].flatMap(o=>Object.values(o||{})).filter(a=>a.buffer).map(a=>a.buffer)));
