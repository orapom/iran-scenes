// The parts of the gorge in the order they are built, and the ground a visitor walks on: the rock and the floor from field.js, and on
// it the paved levels, the stepped walk, the bridge, the stair and the coffee house.
import { groundY, onLine, inPoly, twinCave, twinUV, rockAt, westTop } from './field.js';
import { PLAZA, plazaY, ROAD, LAWN, LAWN_Y, TERRACE, TERRACE_Y, RED_PAD, RED_Y, COURT, courtY, POOL, BASIN, WALK, BRIDGE, STAIR, STAIR_W, CAFE_Y, CABIN_GREEN, CABIN_RED, GATE, KIOSK, MAST, POLE, OVEN, onSteps, stepsY } from './site.js';
import { walkY } from './walk.js';
import { stairY, onHead, HEAD } from './stair.js';
import { inTunnel } from './light-tunnel.js';
import { GATE_TURN } from './gate.js';
import { WALLS } from './walls.js';
import { CPOOL } from './cave-pool.js';
import { TABLES, BENCHES } from './cafe-furniture.js';
import { frontStep } from './cafe-front.js';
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
import { build as forecourt, STUMP, GATE_WALLS } from './forecourt.js';
import { build as carPark, WEST_WALLS } from './car-park.js';
import { build as abshar } from './abshar-street.js';
import { build as yardHouse, BLOCKS as YARD_BLOCKS } from './yard-house.js';
import { build as streetHall, HALL_P, LOW_P } from './street-hall.js';
import { build as cars } from './parked.js';
import { build as streetLamps, DOUBLE, POLES, FLOOD } from './street-lamps.js';
import { build as southGarden } from './south-garden.js';
import { build as southSquare, SQUARE_WALLS } from './south-square.js';
import { build as southPath } from './south-path.js';
import { build as playground, PLAY } from './playground.js';
import { build as clearings } from './clearings.js';
import { build as northWays } from './north-ways.js';
import { build as northLawns } from './north-lawns.js';
import { build as picnicPads } from './picnic-pads.js';
import { build as stormDitch } from './storm-ditch.js';
import { build as promenade } from './promenade.js';
import { build as promLamps, PROM_LAMPS, PROM_SEATS, WAY_LANTERNS } from './prom-lamps.js';
import { build as turningPlace } from './turning-place.js';
import { build as works } from './works.js';
import { build as footRocks } from './foot-rocks.js';
import { build as northTrees } from './north-trees.js';
import { northTop } from './north-field.js';
import { salmanTop, inSalman } from './salman-field.js';
import { HUTS as PARK_HUTS, PMASTS, PLAMPS, PBINS, TRUNKS, PLACE_TREE } from './salman-plan.js';
import { build as salmanGround } from './salman-ground.js';
import { build as salmanStair, STREET_WALLS } from './salman-stair.js';
import { build as salmanSeats } from './salman-seats.js';
import { build as salmanBenches } from './salman-benches.js';
import { build as salmanPlay, SPLAY } from './salman-playground.js';
import { build as salmanPromenade, PALMS, BLOCKS_P } from './salman-promenade.js';
import { build as salmanPitch } from './salman-pitch.js';
import { build as salmanCourts } from './salman-courts.js';
import { build as salmanGarden, SGARDEN_WALLS } from './salman-garden.js';
import { build as salmanLamps, PPOLES } from './salman-lamps.js';
import { build as salmanTrees } from './salman-trees.js';
import { HUT } from './north-plan.js';
import { build as furniture, BENCHES as SEATS, BINS, LANTERNS2 } from './furniture.js';
import { CARS, HOUSE, ROUND } from './west-plan.js';
import { Group } from 'three';
import { build as kiosk } from './kiosk.js';
import { build as twin } from './twin-cave.js';
import { build as boulders } from './boulders.js';
import { build as rocks } from './rocks.js';
import { build as gravelPath } from './gravel-path.js';
import { build as slotFloor, STONES } from './slot-floor.js';
import { build as hole } from './halal-haram-hole.js';
import { holeWay } from './hole-field.js';
import { build as slotBay } from './slot-bay.js';
import { build as upBed, bedTop, UP_STONES } from './up-bed.js';
import { build as upScrub } from './up-scrub.js';
import { build as ruin, ruinTop } from './ruin.js';
import { build as grove } from './grove.js';
import { build as grass } from './grass.js';
import { build as lawnNear } from './lawn-near.js';
import { build as herbs } from './herbs.js';
import { build as life } from './life.js';
import { build as night } from './night.js';

// a part that is made when the visitor first comes within d metres of (x, z), and drawn only then; from the opening view it costs nothing
const when = (make, x, z, d) => (ctx) => { const g = new Group(); let o = null; g.userData.update = (t, dt, cam) => { const on = Math.hypot(cam.position.x - x, cam.position.z - z) < d; if (on && !o) { o = make(ctx); g.add(o); } g.visible = on; if (on) o.userData.update?.(t, dt, cam); }; return g; };
// the north-west half: d metres from its middle line, which runs from the car park to the turning place
const north = (make, d) => (ctx) => { const g = new Group(); let o = null; g.userData.update = (t, dt, cam) => { const { x, z } = cam.position, u = Math.min(1, Math.max(0, ((x + 250) * -270 + (z + 20) * -340) / 188500)), on = Math.hypot(x + 250 + 270 * u, z + 20 + 340 * u) < d; if (on && !o) { o = make(ctx); g.add(o); } g.visible = on; if (on) o.userData.update?.(t, dt, cam); }; return g; };
export const PARTS = [['far', far], ['town', town], ['land', land], ['rock', rock], ['hole', hole], ['plaza', plaza], ['walls', walls], ['walk', walk], ['bridge', bridge], ['stair', stair], ['steps', steps], ['cabin-green', cabinGreen], ['cabin-red', cabinRed], ['oven', oven], ['mast', mast], ['lamps', lamps],
  ['discs', discs], ['pool', pool], ['cave-pool', cavePool], ['fall', fallWater], ['statues', statues], ['gate', gate], ['tunnel', tunnel], ['forecourt', forecourt], ['car-park', when(carPark, -185, 70, 240)], ['south-square', when(southSquare, -100, 170, 250)], ['south-garden', when(southGarden, -115, 125, 180)], ['south-path', when(southPath, -50, 90, 150)], ['clearings', when(clearings, -155, 25, 110)], ['playground', when(playground, -182, 8, 130)], ['abshar-street', when(abshar, -225, 260, 230)], ['yard-house', when(yardHouse, -188, 163, 240)], ['street-hall', when(streetHall, -245, 200, 260)], ['cars', when(cars, -170, 80, 190)], ['street-lamps', when(streetLamps, -180, 90, 220)], ['furniture', when(furniture, -110, 90, 150)], ['north-ways', north(northWays, 210)], ['north-lawns', north(northLawns, 210)], ['promenade', north(promenade, 210)], ['storm-ditch', north(stormDitch, 170)], ['picnic-pads', north(picnicPads, 170)], ['turning-place', north(turningPlace, 210)], ['prom-lamps', north(promLamps, 170)], ['north-trees', north(northTrees, 200)], ['works', north(works, 260)], ['foot-rocks', north(footRocks, 170)], ...[['ground', salmanGround], ['stair', salmanStair], ['seats', salmanSeats], ['benches', salmanBenches], ['playground', salmanPlay], ['promenade', salmanPromenade], ['pitch', salmanPitch], ['courts', salmanCourts], ['garden', salmanGarden], ['lamps', salmanLamps], ['trees', salmanTrees]].map(([n, f]) => ['salman-' + n, when(f, -85, 355, 285)]), ['kiosk', kiosk], ['cafe', twin], ['boulders', boulders], ['rocks', rocks], ['slot-floor', slotFloor], ['slot-bay', when(slotBay, 146, -72, 60)], ['up-bed', when(upBed, 330, -30, 185)], ['up-scrub', when(upScrub, 345, 0, 215)], ['ruin', when(ruin, 390, 110, 190)], ['gravel-path', gravelPath], ['grove', grove], ['herbs', herbs], ['grass', grass], ['lawn-near', lawnNear], ['night', night], ['life', life]];

const HOUSE_BLOCKS = YARD_BLOCKS.slice(0, 3).map((b) => b[0]);
const o = {}, local = (b, x, z, t) => { const dx = x - b.x, dz = z - b.z, c = Math.cos(t), s = Math.sin(t); return [dx * c - dz * s, dx * s + dz * c]; };
function stairAt(x, z) { onLine(STAIR, x, z, o); if (Math.abs(o.d) > STAIR_W / 2 + 0.1) return null; let s = 0; const i = Math.floor(Math.min(o.s, STAIR.length - 1.0001)); for (let k = 0; k < i; k++) s += Math.hypot(STAIR[k + 1][0] - STAIR[k][0], STAIR[k + 1][1] - STAIR[k][1]); s += (o.s - i) * Math.hypot(STAIR[i + 1][0] - STAIR[i][0], STAIR[i + 1][1] - STAIR[i][1]); return stairY(s); }
export function groundAt(x, z) {
  { const h = holeWay(x, z); if (h !== undefined) return h; }   // bent low, through the hole in the west jamb
  if (x > 229) { const y = groundY(x, z), b = bedTop(x, z); return Math.max(y, b ?? -1e9) + ruinTop(x, z); }   // the valley upstream: rock, gravel, the ruin's banks
  const st = stairAt(x, z); if (st !== null) return Math.max(st, Math.min(st + 0.3, groundY(x, z)));
  if (x < 38 && x > 35 && z < -40 && z > -43.5 && onHead(x, z)) return Math.max(HEAD.y, groundY(x, z));
  onLine(WALK, x, z, o); const w = walkY(x, z, o); if (w !== null) return w;
  const T = inTunnel(x, z); if (T !== null) return T;
  if (x > 26 && x < 75 && z > -19 && z < 45) { const e = onSteps(x, z); if (e) return stepsY(e[0]); const [a, q] = twinUV(x, z); if (q > -4 && Math.abs(a) < 8 && q < 3) return CAFE_Y + 0.03; const fs = q > -6 && q < -3 ? frontStep(a, q) : null; if (fs !== null) return fs; if (a > -8 && a < -2.2 && q <= -4 && q > -5.5) return q > -4.8 ? CAFE_Y + 0.03 : CAFE_Y - 0.24; if (twinCave(x, CAFE_Y + 1.2, z) > 0) return CAFE_Y + 0.03; if (inPoly(PLAZA, x, z)) return plazaY(x, z); if (inPoly(LAWN, x, z)) return LAWN_Y; if (inPoly(TERRACE, x, z)) return TERRACE_Y; if (inPoly(RED_PAD, x, z)) return Math.max(RED_Y, groundY(x, z)); }
  onLine(ROAD, x, z, o); if (Math.abs(o.d) < 2.7) return o.y;
  if (x < -4 && (x < -122 || z > 32)) { const w = westTop(x, z); if (w !== undefined) return w; }
  if (x < -214) { const w = northTop(x, z); if (w !== undefined) return w; }
  if (Math.hypot(x - POOL.x, z - POOL.z) < POOL.ring) return POOL.y; if (inPoly(COURT, x, z)) return courtY(x, z);
  if (z > 188) { const w = salmanTop(x, z, groundY); if (w !== undefined) return w; }
  return groundY(x, z);
}
const inBox = (b, x, z, m = 0, t = b.turn) => { const q = local(b, x, z, t); return Math.abs(q[0]) < b.w / 2 + m && Math.abs(q[1]) < b.d / 2 + m; };
const outside = (w, x, z) => { const b = w.box ||= [0, 1].flatMap((n) => [Math.min(...w.pts.map((p) => p[n])) - 1, Math.max(...w.pts.map((p) => p[n])) + 1]); return x < b[0] || x > b[1] || z < b[2] || z > b[3]; };
export function blockedAt(x, z, h) {
  if (holeWay(x, z) !== undefined) return false;
  if (x < -150 && z > 130 && z < 235) for (const P of [HALL_P, LOW_P, ...HOUSE_BLOCKS]) if (inPoly(P, x, z)) return true;
  if (inBox(CABIN_GREEN, x, z, 0.15) || inBox(CABIN_RED, x, z, 0.3)) return true;
  if (Math.hypot(x - MAST.x, z - MAST.z) < 0.8 || Math.hypot(x - POLE.x, z - POLE.z) < 0.25 || Math.hypot(x - OVEN.x, z - OVEN.z) < 1 || Math.hypot(x - KIOSK.x, z - KIOSK.z) < 2.2) return true;
  if (Math.hypot(x - POOL.x, z - POOL.z) < POOL.r + 0.5 || (Math.hypot(x - BASIN.x, z - BASIN.z) < BASIN.r + 0.25) || inPoly(CPOOL.area, x, z)) return true;
  for (const q of PLANTERS) if (Math.hypot(x - q[0], z - q[1]) < 0.66) return true;
  const g = local(GATE, x, z, GATE_TURN); if (Math.abs(g[1]) < 0.7 && Math.abs(g[0]) < 4.1) { const a = Math.abs(g[0]); if (a < 0.5 || a > 2.95 || g[0] < -0.4) return true; }
  for (const w of WALLS) { if (outside(w, x, z) || onSteps(x, z)) continue; onLine(w.pts, x, z, o); if (Math.abs(o.d) < w.t / 2 && w.top(o.px, o.pz, o.y) > h + 0.45) return true; }
  if (x < 0) {
    for (const L of [WEST_WALLS, SQUARE_WALLS, GATE_WALLS]) for (const w of L) { if (outside(w, x, z)) continue; onLine(w.pts, x, z, o); if (Math.abs(o.d) < w.t / 2 + 0.02 && w.top(o.px, o.pz) > h + 0.3) return true; }
    if (Math.hypot(x - ROUND.x, z - ROUND.z) < ROUND.r || Math.hypot(x - STUMP[0], z - STUMP[1]) < 0.35 || Math.hypot(x - FLOOD[0], z - FLOOD[1]) < 0.25 || inBox(HOUSE, x, z, 0.15) || inBox(HUT, x, z, 0.15)) return true;
    for (const c of CARS) if (Math.abs(x - c[0]) < 3 && Math.abs(z - c[1]) < 3 && inBox({ x: c[0], z: c[1], w: 1.7, d: 4.3 }, x, z, 0, c[2])) return true;
    for (const [L, r] of [[DOUBLE, 0.2], [POLES, 0.3], [SEATS, 0.6], [PROM_LAMPS, 0.16], [PROM_SEATS, 0.6], [WAY_LANTERNS, 0.12], [BINS, 0.24], [LANTERNS2, 0.12]]) for (const q of L) if (Math.hypot(x - q[0], z - q[1]) < r) return true;
    if (Math.hypot(x - PLAY.tower[0], z - PLAY.tower[1]) < PLAY.r) return true;
  }
  if (z > 188 && inSalman(x, z)) {
    for (const L of [STREET_WALLS, SGARDEN_WALLS]) for (const w of L) { if (outside(w, x, z)) continue; onLine(w.pts, x, z, o); if (Math.abs(o.d) < w.t / 2 + 0.02 && w.top(o.px, o.pz) > h + 0.3) return true; }
    for (const [L, r] of [[PALMS, 0.4], [PMASTS, 0.35], [PLAMPS, 0.12], [PBINS, 0.3], [TRUNKS, 0.3], [PPOLES, 0.25], [BLOCKS_P, 0.7], [[PLACE_TREE], 0.3]]) for (const q of L) if (Math.hypot(x - q[0], z - q[1]) < r) return true;
    for (const b of PARK_HUTS) if (inBox(b, x, z, 0.15)) return true; { const { a, b, r } = SPLAY, l = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, u = Math.min(1, Math.max(0, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l)); if (Math.hypot(x - a[0] - u * (b[0] - a[0]), z - a[1] - u * (b[1] - a[1])) < r) return true; } return false;
  }
  if (z > 20 && x > 40 && x < 70) { const [a, q] = twinUV(x, z); for (const t of TABLES) if (Math.hypot(a - t[0], q - t[1]) < 0.62) return true; for (const t of BENCHES) if (Math.hypot(a - t[0], q - t[1]) < 0.85) return true; }
  if (x > 229) { for (const q of UP_STONES()) if (q[3] > 0.42 && Math.abs(x - q[0]) < 1.6 && Math.hypot(x - q[0], z - q[2]) < q[3] * 0.8) return true; return false; }
  if (x > 82 && z < -10) for (const q of STONES()) if (q[3] > 0.42 && Math.hypot(x - q[0], z - q[2]) < q[3] * 0.85) return true;
  // on the paved levels nothing of the rock is in the way but its real walls
  return rockAt(x, z, h);
}
// the bridge's deck is a floor of its own over the walk
export const DECK = { id: 'bridge', bounds: [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = a * (BRIDGE.w / 2 + 0.1), v = b * (BRIDGE.l / 2 + 0.3), c = Math.cos(BRIDGE.turn), s = Math.sin(BRIDGE.turn); return [BRIDGE.x + u * c + v * s, BRIDGE.z - u * s + v * c]; }), cell: 0.1 };
