// The Green Palace's built rooms together: loaded by ../interior.js when the visitor comes near the door. Each room is a file of its own, made one a frame.
import { eye, day } from './materials.js';
import { KHATAM_OPEN } from './plan.js';
import { halos as sprites } from '../../white-palace/rooms/furnish.js';
import * as hall from './entrance-hall.js';
import * as mirror from './mirror-hall.js';
import * as reception from './reception.js';
import * as khatam from './khatam-room.js';

export const light = { eye, day };
const one = (id, make, halos) => ({ id, make() { const g = make(); g.add(sprites(halos())); return g; } });
export const ROOMS = [one('hall', hall.hall, hall.halos), one('mirror', mirror.hall, mirror.halos), one('reception', reception.reception, reception.halos), ...(KHATAM_OPEN ? [one('khatam', khatam.room, khatam.halos)] : [])];
