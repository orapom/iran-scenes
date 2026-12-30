// Which parts' walls are made beside the page (shapes.js): called in a worker (shape.job.js), or on the page when a worker fails. Their files bring the scene's drawn sheets with them, of which none is drawn here.
import { names, pack } from './shapes.js';
import { TREES, packKinds } from './grown.js';
import * as broadleaf from '../../lib/plants/broadleaf.js';
import * as orange from '../../lib/plants/orange.js';
import * as pine from '../../lib/plants/pine.js';
import { shape as buildings } from './buildings.js';
import { shape as city } from './city.js';
import { shape as dome } from './dome.js';
import { shape as front } from './front.js';
import { shape as hall } from './hall.js';
import { shape as nave } from './nave.js';
import { shape as pierHall } from './pier-hall.js';
import { shape as porticos } from './porticos.js';
import { shape as sideIwans } from './side-iwan.js';
import { shape as sides } from './sides.js';

const LIST = { hall, front, sides, dome, buildings, porticos, nave, 'side-iwans': sideIwans, 'pier-hall': pierHall, city }, KINDS = { broadleaf, pine, orange };
export const SHAPES = [...Object.keys(LIST), ...TREES];   // in the order they are asked for: what the opening view shows first
export const make = (id, outside) => (id.startsWith('trees ') ? { out: packKinds(KINDS[id.slice(6)].kinds()) } : { out: LIST[id](names(outside), names({}, 'I'), names({}, 'L')).map(pack) });
