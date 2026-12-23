// Al-Baqi about 1910: a world of its own beside today's, loaded only when the state `complete` is asked for. Nothing of the
// present stands in it. Numbers: plan.js; evidence, grades and what is guessed: ../PLAN-1910.md.
import { MathUtils } from 'three';
import { view } from './views.js';
import { light } from './light.js';
import { build as ground } from './ground.js';
import { steps as imams } from './imams-tomb.js';
import { steps as small } from './tombs-small.js';
import { build as uthman } from './tomb-uthman.js';
import { build as wall } from './wall-old.js';
import { steps as graves } from './graves-old.js';
import { build as mosque } from './mosque-old.js';
import { build as domes } from './mosque-domes.js';
import { build as north } from './minaret-north.js';
import { build as rahma } from './minaret-rahma.js';
import { build as townWall } from './town-wall.js';
import { build as gate } from './friday-gate.js';
import { steps as houses, suburbs } from './houses.js';
import { steps as palms } from './palms.js';
import { build as ridge } from '../ridge.js';
import { build as gateHall } from './gate-hall.js';
import { build as lamps } from './lamps.js';
import { slices } from '../slices.js';

// where one walks: the cemetery, the lane to the town wall, the roads and the fields beside it (so far as today's cemetery reaches east)
const AROUND = [[218, -120], [330, -120], [560, -175], [800, -160], [816, -100], [800, 40], [690, 170], [360, 150], [222, 130]];
const one = (f) => function* (ctx) { return f(ctx); };
const LATER = ['uthman', 'mosque', 'suburbs'];   // not in the opening view: made after its first frame
const LAST = ['graves', 'townWall', 'houses', 'suburbs', 'palms', 'land', 'ridge'];   // drawn after what may hide them, so that hidden pixels cost nothing
const PARTS = { land: one(ground), imams, small, uthman: one(uthman), wall: one(wall), gateHall: one(gateHall), graves, domes: one(domes), north: one(north), rahma: one(rahma), mosque: one(mosque), townWall: one(townWall), gate: one(gate), houses, suburbs, palms, lamps: one(lamps), ridge: one(ridge) };
// a generator: it pauses between small pieces, so that the state shown meanwhile goes on (src/scenes/README.md)
export function* steps(ctx) {
  const V = view(), { scene, renderer } = ctx, ms = {}, O = {}; ctx.camera.far = 3000; const S = light(ctx, V.camera.pos, V.camera.look);
  const late = slices([]), live = [], dyed = [], put = (k, o) => { scene.add(O[k] = o); const last = LAST.indexOf(k); if (last >= 0) o.traverse((m) => { m.renderOrder = 1 + last; }); if (o.userData.update) live.push(o); if (o.userData.applyColors) dyed.push(o); renderer.shadowMap.needsUpdate = true; };
  for (const [k, f] of Object.entries(PARTS)) { if (V.id === 'open' && !ctx.STILL && LATER.includes(k)) { late.push([() => f(ctx), (o) => put(k, o)]); continue; } const it = f(ctx); ms[k] = []; for (;;) { const t = performance.now(), r = it.next(); ms[k].push(Math.round(performance.now() - t)); if (r.done) { put(k, r.value); break; } yield; } yield; }
  let frames = 0;
  if (/[?&]debug=1/.test(location.search)) { window.__old = { scene, O, S, ms }; console.log('medina 1910 build ms', Object.values(ms).flat().reduce((a, b) => a + b, 0), JSON.stringify(ms)); }
  return {
    camera: V.camera, sky: V.sky, flock: V.flock,
    update(t, dt, camera) { if (late.left && ++frames > 6) late.run(8); S.update(camera); let ch = false; for (const o of live) ch = o.userData.update(t, dt, camera) || ch; if (ch) renderer.shadowMap.needsUpdate = true; if (camera.aspect < 0.8 && camera.position.distanceTo(V.camera.pos) < 12) V.phone(camera); },
    applyColors(col, night, sky) { const n = MathUtils.clamp(night, 0, 1); S.applyColors(n, sky); for (const o of dyed) o.userData.applyColors(col, n, S.dir); },
    explore: { levelId: 'baqi', bounds: AROUND, ground: () => [O.land], solids: () => (late.finish(), [O.imams, O.small, O.uthman, O.wall, O.gateHall, O.graves.userData.solid, O.townWall, O.gate]), cell: 0.25, fly: { maxY: 140, up: 30 } },
  };
}
