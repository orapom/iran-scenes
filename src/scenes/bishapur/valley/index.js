// The valley between Tang-e Chogan and the cave, put together out of its parts: the look of its ground, the escarpment, the villages, orchards, shrubs and stones, each where the
// satellite picture has it. Built in slices once the cave's land is there, whichever address one came from; what is small is set out only round the visitor.
import { Color, Group, MeshLambertMaterial, Vector3 } from 'three';
import { LEAFLIT, WIND } from '../landscape.js';
import { steps as brokenRock } from '../gorge/rock-tex.js';
import { done } from '../gorge/impostor.js';
import { PATH } from '../../shapur-cave/osm.js';
import { ROAD, TRACK } from '../../shapur-cave/valley-road.js';
import { E0, S0, caveGroup, toCave } from '../world/frame.js';
import { cover } from './ground-cover.js';
import { band, steps as cliffs } from './cliffs.js';
import { steps as orchard } from './orchard.js';
import { broom, steps as scrub } from './scrub.js';
import { steps as scree, stoneMatOf } from './scree.js';
import { steps as houses } from './houses.js';
import { make as stairHead } from './stair-head.js';
import { make as makeLamps, places as lampPlaces } from './lamps.js';
import { build as mouthShade } from './mouth-shade.js';
import { toWorld } from '../world/frame.js';
import { slice, spent } from '../share.js';
import { LANES, STREETS, WATER, farm, lineAt, use } from './plan.js';
const CLIMB = PATH.map(([e, s]) => [e + E0, s + S0]), TILE = 32, NEAR = [0xebe2d6, 0xb6b3aa, 0xe4d6c0, 0x9a9186]; let broken = null;      // (the cave's own slope and cliff: their tint near by, and from the valley, where they must be one rock with the rest)
// land(x, z): the ground as it is drawn; cave: the cave's side
export function* steps({ whole, land, cave, far }) {
  const G = new Group(), era = whole ? 'complete' : 'today', F = farm(era); G.name = 'valley-parts'; if (!broken) { const b = yield* brokenRock(1024); broken = b; }
  const mat = cave.land.mat[0]; cover(mat, broken, era); cave.land.mesh.receiveShadow = true; const old = cave.cave.getObjectByName('villages'); yield;
  G.add(yield* cliffs(land, mat)); yield; const H = whole ? null : yield* houses({ land }); if (H) { G.add(H); if (old) old.visible = false; } yield;
  // which places are free: B, the houses with their yards, by squares of 32 m
  const B = new Map(); for (const q of H?.userData.blocks || []) { const i = Math.floor(q[0] / TILE), j = Math.floor(q[1] / TILE); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = (i + a) + ',' + (j + b); (B.get(k) || B.set(k, []).get(k)).push(q); } }
  const built = (x, z, r) => (B.get(Math.floor(x / TILE) + ',' + Math.floor(z / TILE)) || []).some(([p, q, w, d]) => Math.hypot(x - p, z - q) < Math.max(w, d) * 0.5 + 8 + r);
  const ways = whole ? [] : [...STREETS, TRACK], clear = (x, z, r) => { if (lineAt(ROAD, x, z, 7 + r) < 6.2 + r || lineAt(CLIMB, x, z, 1.3 + r) < 1.2 + r || built(x, z, r)) return false; for (const P of ways) if (lineAt(P, x, z, 3.2 + r) < 3.1 + r) return false; const [a, b] = toCave(x, z); return !(b < 66 && a > -72 && a < 96); };
  const lanes = whole ? [] : LANES, treeFree = (x, z) => clear(x, z, 2.6) && lineAt(WATER, x, z, 9) >= 9 && !lanes.some(([a, b, u, v]) => Math.min(a, u) - 4 < x && Math.max(a, u) + 4 > x && Math.min(b, v) - 4 < z && Math.max(b, v) + 4 > z && lineAt([[a, b], [u, v]], x, z, 3.6) < 3.6);
  const rock = stoneMatOf(broken), O = yield* orchard({ far, era, land, free: treeFree, yards: H?.userData.yards }), S = yield* scrub({ far, land, free: (x, z, r) => { const [a, b] = toCave(x, z); return !(a > -130 && a < 150 && b > -130 && b < 100) && !band(x, z) && clear(x, z, r * 0.6); } }); done();
  const C = yield* scree({ far, land, mat: rock, lanes, free: (x, z, r) => clear(x, z, r) && !band(x, z) && lineAt(WATER, x, z, 6 + r) >= 6 + r, wild: (x, z) => (use(F, x, z) ? 0 : lineAt(WATER, x, z, 40) < 40 ? 0.5 : 1) }); G.add(O.group, S.group, C.group);
  if (!whole) { const A = caveGroup(); A.name = 'stair-landings'; A.add(stairHead({ mat: stoneMatOf(broken, 2.6), slope: cave.slopeY })); G.add(A); const plain = cave.cave.getObjectByName('stair')?.children[1]; if (plain) plain.material = Object.assign(plain.material.clone(), { visible: false }); }
  // (their materials, held once: while a mesh is drawn from its far level (../far/mesh-cells.js) its `material` is a list, and asking that for its colour threw in every picture from the valley, "reading 'copy'", so that
  // nothing after it in the world's update was done: found 29 Dec 2026, mended the 30th)
  const matOf = (name) => { const m = cave.cave.getObjectByName(name)?.material; return Array.isArray(m) ? m[0] : m; }, near = matOf('slope'), face = matOf('face'); near?.color.set(NEAR[0]); matOf('ramp')?.color.set(0xd9dadb); const brooms = cave.cave.getObjectByName('plants')?.children[0]; if (brooms?.isInstancedMesh) { brooms.geometry = broom(5); brooms.material = new MeshLambertMaterial({ vertexColors: true, side: 2 }); } const shadeG = caveGroup(), shade = mouthShade(), M = new Vector3(...toWorld(9, 0)); M.z = M.y; M.y = 520; shadeG.add(shade); shadeG.name = 'mouth-shade'; G.add(shadeG);
  const lamps = whole ? null : makeLamps(lampPlaces().filter(([x, z]) => !built(x, z, -7)), land); if (lamps) G.add(lamps);      // (buff to orange, as stairs-up shows the slope beside the stair)
  const tone = new Color();
  let at = '', work = null; const p = new Vector3();
  return { group: G, whole, blocks: H?.userData.blocks || [], walls: H?.userData.walls || [], band,
    get busy() { return !!work; },
    update(t, cam, now, alone) { p.copy(cam.position); { const d = p.distanceTo(M), f = Math.min(1, Math.max(0, (d - 130) / 330)); shade.visible = d > 260; near?.color.copy(tone.set(NEAR[0])).lerp(tone.set(NEAR[1]), f); face?.color.copy(tone.set(NEAR[2])).lerp(tone.set(NEAR[3]), f); } if (alone) WIND.value = t; const k = Math.floor(p.x / TILE) + ',' + Math.floor(p.z / TILE); if (k !== at && !work) { at = k; const x = p.x, z = p.z; work = (function* () { yield* C.set(x, z); yield* O.set(x, z); yield* S.set(x, z); })(); }
      const ms = !work ? 0 : now ? Infinity : slice(3); if (ms) { const t0 = performance.now(); do { if (work.next().done) { work = null; break; } } while (now || performance.now() - t0 < ms); spent(t0); } },
    applyColors(night, alone) { lamps?.userData.applyColors(night); shade.material.color.set(0x1c1713).multiplyScalar(1 - 0.94 * night); if (H) H.userData.glow.value = 2.6 * Math.max(0, (night - 0.35) / 0.65); if (alone) LEAFLIT.value.setRGB(0.3 - 0.288 * night, 0.25 - 0.234 * night, 0.2 - 0.166 * night); },
  };
}
