// The day's visitors before the White Palace, as the photos show them: a few on the stairs and the porch, by the boots,
// crossing the drive, in the garden (white-palace-005, 082, 167, 238, 244). From the shared people library. The complex
// closes in the late afternoon: they are gone after dark.
import { makePeople } from '../../../lib/people.js';
import { toSite, FLOOR_Y, ZC, EAST_STAIR, GARDEN_STAIR, LOG_AXIS, TURN } from '../white-palace/plan.js';
import { localLevel } from '../white-palace/levels.js';

export const meta = {
  id: 'saadabad-palace/visitors', name: { fa: 'بازدیدکنندگان', en: 'Visitors' },
  kind: 'person', place: 'saadabad-palace', made: 'code', size: { w: 60, d: 70, h: 7 },
  sources: ['places/saadabad-palace/refs/white-palace (005, 082, 167, 238, 244)', 'src/lib/people/README.md'], budget: { tris: 60000 },
};
// the height underfoot on a stair at `o` metres out along its axis
const on = (P, o) => { if (o < P.o0) return 0; const r = P.rise, e = P.o0 + P.nU * P.treadU; return o < e ? -(Math.floor((o - P.o0) / P.treadU) + 1) * r : -(P.nU + Math.min(P.nL, Math.floor((o - e) / P.treadL) + 1)) * r; };
const E = EAST_STAIR, G = GARDEN_STAIR;
const SPOTS = [   // [x, z, bearing faced in the building's frame (0 = +x, turning to +z), pose, height or null for the ground]
  [E.o0 + 11.2 * E.treadU, -10.4, 0.3, 'stand', on(E, E.o0 + 11.2 * E.treadU)], [E.o0 + 11.3 * E.treadU, -11.3, 2.7, 'phone', on(E, E.o0 + 11.3 * E.treadU)], [E.o0 + 4.5 * E.treadU, -3.2, 0.1, 'stand', on(E, E.o0 + 4.5 * E.treadU)],
  [19.6, -7.2, 0.2, 'stand', 0], [18.4, -4.9, 1.9, 'stand', 0], [18.7, -4.1, 4.4, 'phone', 0], [20.4, 0.1, 0.0, 'stand', 0],
  [26.8, 12.9, -0.5, 'stand', null], [28.6, 14.4, 3.9, 'phone', null], [39.5, 3.1, 3.1, 'walk', null], [39.9, 2.1, 3.1, 'walk', null], [41.5, -13, 1.8, 'walk', null], [36.8, 21, 4.4, 'walk', null], [37.7, 21.4, 4.4, 'walk', null], [44, -19, 1.5, 'stand', null], [43.2, -18.6, 5.9, 'stand', null],
  [LOG_AXIS - 4, G.o0 + 6 * G.treadU, 1.5, 'stand', on(G, G.o0 + 6 * G.treadU)], [LOG_AXIS + 2.4, 18.5, 1.6, 'stand', 0], [LOG_AXIS + 6, 34.4, 0.3, 'walk', null], [LOG_AXIS + 6.4, 35.4, 0.3, 'walk', null], [LOG_AXIS - 5, 44.8, 4.9, 'phone', null],
];
export function build(ctx = {}) {
  const points = SPOTS.map(([x, z, a, pose, h]) => { const [X, Z] = toSite(x, z); return { x: X, y: FLOOR_Y + (h ?? localLevel(x, z) + 0.02), z: Z, rot: Math.PI / 2 - a + TURN, pose }; });
  const c = makePeople({ points, palette: 'city', seed: 1405, move: false, still: ctx.STILL, camera: ctx.camPos, lod: { near: 14, far: 45 }, mix: { manteau: 0.4, chador: 0.1, shirt: 0.2, jacket: 0.18, coatW: 0.04, girl: 0.04, boy: 0.04 } });
  const g = c.group; g.name = 'visitors'; g.traverse((o) => { o.userData.noCollide = true; }); g.userData.update = (t, dt, cam) => { if (g.visible) c.update(t, dt, cam); };
  g.userData.applyColors = (col, night, sky) => { g.visible = sky?.sunAlt != null ? sky.sunAlt > 2 : night < 0.5; c.applyColors(col, night); }; return g;
}
