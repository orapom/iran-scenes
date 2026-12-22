// The Green Palace's built rooms together: loaded by ../interior.js when the visitor comes near the door. Each room is a file of its own, made in short slices (../../slices.js).
import { eye, eyeLow, day } from './materials.js';
import { LOWER_OPEN } from './lower/plan.js';
import { KHATAM_OPEN, BEDROOM_OPEN, DINING_OPEN } from './plan.js';
import { halos as sprites } from '../../white-palace/rooms/furnish.js';
import * as hall from './entrance-hall.js';
import * as mirror from './mirror-hall.js';
import * as reception from './reception.js';
import * as khatam from './khatam-room.js';
import * as small from './small-room.js';
import * as bedroom from './bedroom.js';
import * as dining from './dining-room.js';

import * as flame from './lower/stairs.js';
import * as columns from './lower/columned-hall.js';
import * as red from './lower/red-hall.js';

export const light = { eye, eyeLow, day };
const one = (id, steps, halos) => ({ id, *steps() { const g = yield* steps(); g.add(sprites(halos())); return g; } });
export const ROOMS = [one('hall', hall.steps, hall.halos), ...(LOWER_OPEN ? [one('flame', flame.steps, flame.halos), one('redstair', flame.redSteps, flame.redHalos)] : []), one('mirror', mirror.steps, mirror.halos), one('reception', reception.steps, reception.halos), ...(KHATAM_OPEN ? [one('khatam', khatam.steps, khatam.halos)] : []), ...(BEDROOM_OPEN ? [one('small', small.steps, small.halos), one('bedroom', bedroom.steps, bedroom.halos)] : []), ...(DINING_OPEN ? [one('dining', dining.steps, dining.halos)] : []), ...(LOWER_OPEN ? [one('columns', columns.steps, columns.halos), one('red', red.steps, red.halos)] : [])];
