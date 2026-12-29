// 盤のあとに、figure.js が作った姿と小物の場面を順に渡す
import {disc,shuffleDisc} from '../parts.js';import {decode,build as figure} from './figure.js';import {H,B} from './data.js';
export function build(n,singer,words,give){give({pts:shuffleDisc(disc(n,singer.label,singer.vinyl),Math.round(n*.36))});figure(n,decode(H,B),singer,words,give)}
