// The lights that the parts keep module-wide and place anew for each era: every view of the site gets its own copy
// (src/shared-state.js). A part that adds such an object adds it here.
import { lampU } from './stone.js';
import { apaLampU } from './apadana-stone.js';
import { gateLampU } from './gate-stone.js';
import { torchU } from './complete-light.js';
import { taU } from './tachara-stone.js';
import { hdU } from './hadish-stone.js';
import { tpU } from './tripylon-stone.js';
import { trU } from './treasury-stone.js';
import { HALL, ROAD } from './hundred-stone.js';
import { ROCK } from './tomb-stone.js';
export const LAMPS = [lampU, apaLampU, gateLampU, torchU, taU, hdU, tpU, trU, HALL.u, ROAD.u, ...Object.values(ROCK).map((r) => r.u)];
