// The two states of the garden: which parts each is made of, what is walked on, what stops the walker.
import { build as paving } from './paving.js';
import { build as pool } from './pool.js';
import { build as beds } from './beds.js';
import { build as lamps } from './lamps.js';
import { build as furniture } from './furniture.js';
import { build as building } from './building.js';
import { build as playground } from './playground.js';
import { build as statuePool } from './statue-pool.js';
import { build as mural } from './mural.js';
import { build as walls } from './walls.js';
import { build as town } from './town.js';
import { build as flats } from './blocks-behind.js';
import { build as planter } from './planter.js';
import { build as cat } from './cat.js';
import { build as bank } from './bank.js';
import { build as fronts } from './street-fronts.js';
import { build as neighbours } from './neighbours.js';
import { build as poles } from './poles.js';
import { build as mansion } from './mansion.js';
import { build as beasts } from './beasts.js';
import { build as oldGarden } from './old-garden.js';
import { build as entrance } from './entrance-house.js';
import { build as oldLand } from './old-land.js';
import { build as oldFields } from './old-fields.js';

const gather = (parts) => ({ parts, floors: parts.flatMap((p) => p.userData.floors || []), solids: parts.flatMap((p) => p.userData.solids || []), posts: parts.flatMap((p) => p.userData.posts || []), levels: parts.flatMap((p) => p.userData.levels || []) });
function* each(makers, ctx) { const parts = []; for (const b of makers) { parts.push(b(ctx)); yield; } return parts; }   // one part a step
export function* today(ctx) { const t = gather(yield* each([paving, pool, beds, lamps, furniture, building, playground, statuePool, mural, walls, town, flats, planter, cat, bank, fronts, neighbours, poles], ctx)); t.benches = t.parts[4].userData.benches; return t; }
export function* complete(ctx) { return gather(yield* each([oldGarden, mansion, (c) => entrance(c, true), beasts, oldLand, oldFields], ctx)); }
