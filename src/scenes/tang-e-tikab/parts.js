// The parts of the gorge in the order they are built, and the ground a visitor walks on: the rock and the floor from field.js, and on
// it the paved levels, the stepped walk, the bridge, the stair and the coffee house.
import { groundY, onLine, inPoly, twinCave, twinUV, rockAt, caveAt } from './field.js';
import { PLAZA, plazaY, ROAD, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y, COURT, courtY, POOL, BASIN, WALK, BRIDGE, STAIR, STAIR_W, CAFE_Y, CABIN_GREEN, CABIN_RED, GATE, KIOSK, MAST, POLE, OVEN, onSteps, stepsY } from './site.js';
import { walkY } from './walk.js';
import { stairY } from './stair.js';
import { inTunnel } from './light-tunnel.js';
import { GATE_TURN } from './gate.js';
import { WALLS } from './walls.js';
import { CPOOL } from './cave-pool.js';
import { TABLES, BENCHES } from './twin-cave.js';
import { build as rock } from './rock.js';
import { build as land } from './land.js';
import { build as far } from './far.js';
import { build as town } from './town.js';
import { build as plaza } from './plaza.js';
import { build as walls } from './walls.js';
import { build as walk } from './walk.js';
import { build as bridge } from './bridge.js';
import { build as stair } from './stair.js';
import { build as steps, PLANTERS } from './steps.js';
import { build as cabinGreen } from './cabin-green.js';
import { build as cabinRed } from './cabin-red.js';
import { build as oven } from './oven.js';
import { build as mast } from './mast.js';
import { build as lamps } from './lamps.js';
import { build as discs } from './discs.js';
import { build as pool } from './pool.js';
import { build as cavePool } from './cave-pool.js';
import { build as fallWater } from './fall-water.js';
import { build as statues } from './statues.js';
import { build as gate } from './gate.js';
import { build as tunnel } from './light-tunnel.js';
import { build as forecourt } from './forecourt.js';
import { build as kiosk } from './kiosk.js';
import { build as twin } from './twin-cave.js';
import { build as boulders } from './boulders.js';
import { build as rocks } from './rocks.js';
import { build as gravelPath } from './gravel-path.js';
import { build as slotFloor, STONES } from './slot-floor.js';
import { build as grove } from './grove.js';
import { build as grass } from './grass.js';
import { build as herbs } from './herbs.js';
import { build as life } from './life.js';
import { build as night } from './night.js';

export const PARTS = [['far', far], ['town', town], ['land', land], ['rock', rock], ['plaza', plaza], ['walls', walls], ['walk', walk], ['bridge', bridge], ['stair', stair], ['steps', steps], ['cabin-green', cabinGreen], ['cabin-red', cabinRed], ['oven', oven], ['mast', mast], ['lamps', lamps],
  ['discs', discs], ['pool', pool], ['cave-pool', cavePool], ['fall', fallWater], ['statues', statues], ['gate', gate], ['tunnel', tunnel], ['forecourt', forecourt], ['kiosk', kiosk], ['cafe', twin], ['boulders', boulders], ['rocks', rocks], ['slot-floor', slotFloor], ['gravel-path', gravelPath], ['grove', grove], ['herbs', herbs], ['grass', grass], ['night', night], ['life', life]];

const o = {}, local = (b, x, z, t) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(t), s = Math.sin(t); return [dx * c - dz * s, dx * s + dz * c]; };
function stairAt(x, z) { onLine(STAIR, x, z, o); if (Math.abs(o.d) > STAIR_W / 2 + 0.1) return null; let s = 0; const i = Math.floor(Math.min(o.s, STAIR.length - 1.0001)); for (let k = 0; k < i; k++) s += Math.hypot(STAIR[k + 1][0] - STAIR[k][0], STAIR[k + 1][1] - STAIR[k][1]); s += (o.s - i) * Math.hypot(STAIR[i + 1][0] - STAIR[i][0], STAIR[i + 1][1] - STAIR[i][1]); return stairY(s); }
export function groundAt(x, z) {
  const st = stairAt(x, z); if (st !== null) return Math.max(st, Math.min(st + 0.3, groundY(x, z)));
  onLine(WALK, x, z, o); const w = walkY(x, z, o); if (w !== null) return w;
  const T = inTunnel(x, z); if (T !== null) return T;
  if (x > 26 && x < 75 && z > -19 && z < 45) { const e = onSteps(x, z); if (e) return stepsY(e[0]); const [a, q] = twinUV(x, z); if (q > -4.6 && Math.abs(a) < 8 && q < 3) return CAFE_Y + 0.03; if (a > -8 && a < -2.2 && q <= -4.6 && q > -6.1) return q > -5.4 ? CAFE_Y + 0.03 : CAFE_Y - 0.24; if (twinCave(x, CAFE_Y + 1.2, z) > 0) return CAFE_Y + 0.03; if (inPoly(PLAZA, x, z)) return plazaY(x, z); if (inPoly(LAWN, x, z)) return LAWN_Y; if (inPoly(TERRACE, x, z)) return TERRACE_Y; if (inPoly(RED_PAD, x, z)) return Math.max(RED_Y, groundY(x, z)); }
  onLine(ROAD, x, z, o); if (Math.abs(o.d) < 2.7) return o.y;
  if (Math.hypot(x - POOL.x, z - POOL.z) < POOL.ring) return POOL.y; if (inPoly(COURT, x, z)) return courtY(x, z);
  return groundY(x, z);
}
const inBox = (b, x, z, m = 0) => { const q = local(b, x, z, b.turn); return Math.abs(q[0]) < b.w / 2 + m && Math.abs(q[1]) < b.d / 2 + m; };
export function blockedAt(x, z, h) {
  if (inBox(CABIN_GREEN, x, z, 0.15) || inBox(CABIN_RED, x, z, 0.3)) return true;
  if (Math.hypot(x - MAST.x, z - MAST.z) < 0.8 || Math.hypot(x - POLE.x, z - POLE.z) < 0.25 || Math.hypot(x - OVEN.x, z - OVEN.z) < 1 || Math.hypot(x - KIOSK.x, z - KIOSK.z) < 2.2) return true;
  if (Math.hypot(x - POOL.x, z - POOL.z) < POOL.r + 0.5 || (Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 0.25) || inPoly(CPOOL.area, x, z)) return true;
  for (const q of PLANTERS) if (Math.hypot(x - q[0], z - q[1]) < 0.66) return true;
  const g = local(GATE, x, z, GATE_TURN); if (Math.abs(g[1]) < 0.7 && Math.abs(g[0]) < 4.1) { const a = Math.abs(g[0]); if (a < 0.5 || a > 2.95 || g[0] < -0.4) return true; }
  for (const w of WALLS) { if (onSteps(x, z)) continue; onLine(w.pts, x, z, o); if (Math.abs(o.d) < w.t / 2 && w.top(o.px, o.pz, o.y) > h + 0.45) return true; }
  if (z > 20 && x > 40 && x < 70) { const [a, q] = twinUV(x, z); for (const t of TABLES) if (Math.hypot(a - t[0], q - t[1]) < 0.62) return true; for (const t of BENCHES) if (Math.hypot(a - t[0], q - t[1]) < 0.85) return true; }
  if (x > 82 && z < -10) for (const q of STONES()) if (q[3] > 0.42 && Math.hypot(x - q[0], z - q[2]) < q[3] * 0.85) return true;
  // on the paved levels nothing of the rock is in the way but its real walls
  return rockAt(x, z, h);
}
// the bridge's deck is a floor of its own over the walk
export const DECK = { id: 'bridge', bounds: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = a * (BRIDGE.w / 2 + 0.1), v = b * (BRIDGE.l / 2 + 0.3), c = Math.cos(BRIDGE.turn), s = Math.sin(BRIDGE.turn); return [BRIDGE.x + u * c + v * s, BRIDGE.z - u * s + v * c]; }), cell: 0.1 };
