// 盤のあとに、figure.js が作った姿と小物の場面を順に渡す
import {disc,shuffleDisc} from '../parts.js';import {decode,build as figure} from './figure.js';import {H,B} from './data.js';
import * as DATA from './data.js';
// 盤はデータなしで作れるので先に渡す。姿は、データ(data.js)が届いてから作る
export function build(n,singer,words,give){const wait=Promise.resolve(DATA.load?.());give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*.36))});wait.then(()=>{figure(n,decode(H,B),singer,words,give)})}
