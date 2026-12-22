// The Mas'a: the gallery between Safa and Marwa on the mosque's east side, on its three floors, with the two rocks under their
// domes and the green-lit stretch where men run. A section of the Masjid al-Haram scene (contract: ../sections.js).
// Laid out in the gallery's own frame (survey.js: s from Safa to Marwa, t across), turned once into the site's frame.
// From the start: the floors, the escalators' steps, the outside and the unseen walls that explore mode needs. The inside of
// a floor is made the first time the visitor comes within NEAR metres, and drawn only while they are that close.
import { Group, Vector3 } from 'three';
import { ORIGIN, ANGLE, DIR, NOR, FLOORS, RING_IN, BAY, BAYS, ROWS, PIER, SAFA, MARWA, LIFTS, runs } from './survey.js';
import { colliders } from './geo.js';
import { ceiling, stripCeiling, wallBay, facade, grillePanel } from './ornament.js';
import { masaMaterials } from './materials.js';
import { build as floors } from './floors.js';
import { build as shell } from './shell.js';
import { build as escalators, lids, steps, solids as escalatorSolids } from './escalators.js';
import { build as bays } from './bays.js';
import { build as lamps } from './lamps.js';
import { build as insideWalls, IN } from './inside-walls.js';
import { build as greenLights } from './green-lights.js';
import { build as barriers, solids as barrierSolids } from './barriers.js';
import { build as ends, columnsOf } from './ends.js';
import { build as rock, solids as rockSolids, glassMaterial } from './rock.js';
import { build as lantern } from './lantern.js';
import { build as people } from './people.js';

export const meta = {
  id: 'masjid-al-haram/masa', name: { fa: 'مسعی: صفا و مروه', en: "The Mas'a: Safa and Marwa" }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 429, d: 78, h: 50 }, sources: ['places/masjid-al-haram/notes/masa.md'], budget: { tris: 900000 },
};
export const NEAR = 36;   // the set view's camera stands 43 m away: nothing inside is made for it

// a drawn thing once, on first use
const lazy = (o) => { const c = {}, r = {}; for (const k of Object.keys(o)) Object.defineProperty(r, k, { get: () => (c[k] ||= o[k]()), enumerable: true }); return r; };

function solidsOf(F) {
  const L = [], h = 3;
  for (const r of runs(IN, RING_IN)) { if (r.open || (r.door && F.id === 'g')) continue; L.push([(r.a[0] + r.b[0]) / 2, F.y, (r.a[1] + r.b[1]) / 2, r.len, h, 0.3, -Math.atan2(r.b[1] - r.a[1], r.b[0] - r.a[0])]); }
  for (let i = 0; i <= BAYS; i++) { const s = i * BAY; for (const t of ROWS) L.push([s, F.y, t, PIER.s, h, PIER.t]); if (s <= 207) L.push([s, F.y, 0.9, PIER.s, h, 1.7]); if (!(s > 47 && s < 80) && s < 303) L.push([s, F.y, 43.35, PIER.s, h, 0.9]); }
  for (const W of [SAFA, MARWA]) for (const [s, t] of columnsOf(W)) for (const a of [0, Math.PI / 4]) L.push([s, F.y, t, 1.75, h, 1.75, a]);
  L.push(...barrierSolids(F), ...escalatorSolids(FLOORS.indexOf(F)));
  if (F.id === 'g') L.push(...rockSolids(SAFA.rock), ...rockSolids(MARWA.rock));
  // the arcade over the terrace has a low parapet between its piers but for every third bay
  else if (F.id === 'roof') for (let i = 0; i < 22; i++) if (i % 3) L.push([(i + 0.5) * BAY, F.y, 0.5, BAY - PIER.s, 1.0, 0.3]);
  return L;
}

export function build(env = {}) {
  const group = new Group(); group.name = 'masa'; group.position.set(ORIGIN[0], 0, ORIGIN[1]); group.rotation.y = ANGLE;
  const { M, ctx } = env;
  const tex = lazy({ ceiling, strip: stripCeiling, wallG: () => wallBay('g'), wall1: () => wallBay('1'), facade, grille: grillePanel });
  // the floors and steps are there from the start; the rest of the materials (and their drawings) wait for the inside
  let I = masaMaterials(M, { wallG: {}, wall1: {} }), full = false; const base = { M, I, ctx };
  const FL = floors(base), ST = steps(base), SH = shell(base, tex);
  const COL = FLOORS.map((F) => colliders(solidsOf(F), `masa-solids-${F.id}`));
  group.add(FL, ...ST, SH, ...COL);

  const inside = new Group(); inside.name = 'masa-inside'; inside.visible = false; group.add(inside);
  // made piece by piece, one a frame, so that coming near does not stop the picture
  const made = {}, queue = []; const LID = []; let P = null, e = null, state = [null, 0, 0];
  const start = () => {
    I = { ...masaMaterials(M, tex), floor: base.I.floor, step: base.I.step }; const live = ['uEye', 'uLamp', 'uTime'], U = base.I.U; I.U = U;
    for (const k in I) if (I[k].isMaterial) for (const u of live) I[k].uniforms[u] = U[u];
    const mk = I.make; I.make = (b, o) => { const m = mk(b, o); for (const u of live) m.uniforms[u] = U[u]; return m; };
    e = { M, ctx, I, glass: glassMaterial() };
    const part = (fn) => queue.push(() => inside.add(fn()));
    part(() => rock(e, SAFA, false)); part(() => rock(e, MARWA, true)); part(() => escalators(e)); queue.push(() => { for (const k of [1, 2]) inside.add(LID[k] = lids(e, k)); }); part(() => lantern(e));
    queue.push(() => { P = people(e); inside.add(P); if (state[0]) P.userData.applyColors(...state); });
  };
  const once = (F) => {
    if (made[F.id]) return;
    const g = new Group(); g.name = `masa-floor-${F.id}`; inside.add(g); made[F.id] = g;
    if (!e) start();
    queue.unshift(...[bays, insideWalls, lamps, ends, barriers, greenLights].map((fn) => () => g.add(fn(e, F))));
  };

  const eye = new Vector3();
  return {
    group,
    ground: [FL.userData.by.g, ST[0]], solids: [COL[0]],
    levels: [
      { id: '1', y: FLOORS[1].y, name: { fa: 'طبقهٔ اول', en: 'First floor' }, ground: [FL.userData.by['1'], ST[0], ST[1]], solids: [COL[1]] },
      { id: 'roof', y: FLOORS[2].y, name: { fa: 'بام', en: 'Roof terrace' }, ground: [FL.userData.by.roof, ST[1]], solids: [COL[2]] },
    ],
    update(t, dt, at) {
      const x = at.x - ORIGIN[0], z = at.z - ORIGIN[1]; eye.set(x * DIR[0] + z * DIR[1], at.y, x * NOR[0] + z * NOR[1]);
      const U = base.I.U; U.uEye.value.copy(eye); U.uTime.value = t;
      const ds = Math.max(-50 - eye.x, 0, eye.x - 378), dt2 = Math.max(-eye.z, 0, eye.z - 44), dy = Math.max(0, eye.y - 34);
      const near = Math.hypot(ds, dt2, dy) < NEAR && eye.y < 48; inside.visible = near; SH.userData.fills.visible = !near;
      if (!near) return;
      const F = eye.y > FLOORS[2].y - 0.3 ? FLOORS[2] : eye.y > FLOORS[1].y - 0.3 ? FLOORS[1] : FLOORS[0];
      once(F);
      // the other floors: made and shown only where they are seen: through a well, or on an escalator
      const well = Math.min(Math.hypot(eye.x - SAFA.s, eye.z - SAFA.t), Math.hypot(eye.x - MARWA.s, eye.z - MARWA.t)) < 24, stair = LIFTS.some(({ block: [a, b, c, d] }) => eye.x > a - 5 && eye.x < b + 5 && Math.abs(eye.z - (c + d) / 2) < 15);
      const k = FLOORS.indexOf(F), shown = (f) => f === F || well || (stair && Math.abs(FLOORS.indexOf(f) - k) === 1);
      for (const f of FLOORS) { if (shown(f)) once(f); if (made[f.id]) made[f.id].visible = shown(f); }
      LID.forEach((l, j) => { l.visible = j > k && !shown(FLOORS[j]); });
      const job = queue.shift(); if (job) job();
      P?.userData.update(t, dt, eye, F, shown);
    },
    applyColors(col, night, lamp) { SH.userData.setLamp(lamp); state = [col, night, lamp]; P?.userData.applyColors(col, night, lamp); },
  };
}
