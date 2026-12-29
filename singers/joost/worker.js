import {build} from './stage.js';import {singer} from './singer.js';
onmessage=e=>build(e.data.n,singer,e.data.words,r=>postMessage(r,Object.values(r.pts).filter(a=>a.buffer).map(a=>a.buffer)));
