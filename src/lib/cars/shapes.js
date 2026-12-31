// The bodies of the cars and the shape of one of them, its numbers alone. Called on the page (../cars.js) or in a worker (shapes.job.js, src/shapes-ahead.js): the same numbers.
import { Model } from './model.js';
import { plateSize } from './plates.js';
import * as small from './small.js';
import * as s405 from './s405.js';
import * as saloon from './saloon.js';
import * as taxi from './taxi.js';
import * as modern from './modern.js';
import * as taxiModern from './taxi-modern.js';
import * as dena from './dena.js';
import * as tiba from './tiba.js';
import * as saina from './saina.js';
import * as quick from './quick.js';
import * as l90 from './l90.js';
import * as sd206 from './sd206.js';
import * as hatch from './hatch.js';
import * as h207 from './h207.js';
import * as old from './old.js';
import * as pickup from './pickup.js';
import * as pickup151 from './pickup151.js';
import * as oldpickup from './oldpickup.js';
import * as camry from './camry.js';
import * as cruiser from './cruiser.js';
import * as hilux from './hilux.js';
import * as van from './van.js';
import * as minibus from './minibus.js';
import * as moto from './moto.js';
import * as rider from './rider.js';

export const BODIES = { small, s405, saloon, taxi, taxiModern, modern, dena, tiba, saina, quick, l90, sd206, hatch, h207, old, pickup, pickup151, oldpickup, camry, cruiser, hilux, van, minibus, moto, rider };
// q: grade 0 far, 1 middle, 2 full; land: whose number plates it carries. { body, glass (or null) }
export function carShape(k, q, land = 'iran') { const m = new Model(q), s = plateSize(land); m.plate = [s[0] / 2, s[1] / 2]; return BODIES[k].model(m).pack(); }
