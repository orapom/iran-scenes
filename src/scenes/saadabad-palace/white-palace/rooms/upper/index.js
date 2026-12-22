// The White Palace's first floor: its rooms, each made when its turn comes, all lifted to the floor of the stair's gallery. Loaded by ../../interior.js once the visitor
// is on the way up. Built so far: see UPPER.
import { Group } from 'three';
import { GAL_Y } from '../plan.js';
import { halos } from '../furnish.js';
import * as hall from './hall.js';
import * as family from './family.js';
import * as ceremonies from './ceremonies.js';
import * as dining from './dining.js';
import * as passage from './passage.js';
import * as resting from './resting.js';
import * as passageN from './passage-north.js';
import * as queen from './queen.js';

const one = (id, m) => ({ id, *steps() { const g = yield* m.steps(); g.add(halos(m.halos())); g.position.y = GAL_Y; const o = new Group(); o.name = g.name; o.add(g); return o; } });
export const UPPER = [one('hall', hall), one('family', family), one('ceremonies', ceremonies), one('dining', dining), one('passage', passage), one('resting', resting), one('passageN', passageN), one('queen', queen)];
