// The three buildings of the W, fetched by gate.js, one at a time: `make[i](kit, whole, rest)` in the order of plan.js PLACES.
import { Group } from 'three';
import { groundY } from '../site.js';
import { TREES, westTaken } from './plan.js';
import { fieldShrubs } from './field-shrubs.js';
import { stoneMat } from '../mats.js';
import { faceStoneMat } from '../palace/face-stone-material.js';
import { WestWork } from './masonry.js';
import { outerWalls, smallMasonry, lit, BOUNCE } from './mosque-walls.js';
import { piers, cutStones } from './mosque-piers.js';
import { mosqueGrass } from './grass.js';
import { bath } from './bath.js';
import { fireTemple } from './fire-temple.js';
import { slice, spent } from '../share.js';
export { patch, cut } from './ground.js';

export const kit = (detail) => { const core = stoneMat(detail, '#e9dfcc', { scale: 1.8, amp: 0.85, bump: 0.85, roughness: 0.97, vertexColors: true, bounce: true }); core.side = 2; return { detail, core, stone: faceStoneMat(detail), cut: stoneMat(detail, '#eee3cf', { scale: 1.2, amp: 0.85, bump: 0.5, roughness: 0.94, vertexColors: true, bounce: true }) }; };
async function mosque(k, whole, rest) {
  const G = new Group(), S = new WestWork(401); G.name = 'great-mosque'; const run = async (g) => { for (;;) { const q = g.next(); if (q.done) return q.value; await rest(); } }; await run(smallMasonry(S)); const cut = cutStones(await run(piers(S)), k.cut); await rest(); const M = S.finish('mosque-masonry', k.core, k.stone), H = mosqueGrass(); G.add(M, cut, H); await rest();
  const W = outerWalls(), sky = { position: { x: 0, y: 4000, z: 0 } }; let turn = 0; for (const w of W) { w.visible = false; G.add(w); lit(w); await rest(); }
  // the wall library lays its stones in slices. A wall is shown once its picture for afar is painted, the nearest first; then, each frame, the two nearest walls
  // and one of the others get their turn for the stones close by
  const raw = new Set(W); G.userData = { get busy() { return raw.size > 0; }, near(cam, t = 0, dt = 0) {
    M.userData.near(cam); H.userData.near(cam); const p = cam.position, d = W.map((w) => [Math.max(0, Math.hypot(p.x - w.userData.mid[0], p.z - w.userData.mid[1]) - w.userData.len / 2), w]).sort((a, b) => a[0] - b[0]);
    const ms = raw.size ? slice(7) : 0; if (ms) { const w = d.find((e) => raw.has(e[1]))[1], t0 = performance.now(); do { w.userData.update(0, 0, sky); const q = w.userData.info(); if (q.painted >= q.bays) { raw.delete(w); w.visible = true; G.userData.onready?.(); } } while (raw.has(w) && performance.now() - t0 < ms); spent(t0); }
    const L = new Set([d[0][1], d[1][1], W[turn = (turn + 1) % W.length]]); for (const [q, w] of d) { w.visible = q < 460 && !raw.has(w); if (L.has(w) && w.visible) { w.userData.update(t, dt, cam); lit(w); } } } };
  return G;
}
export { BOUNCE };
// the trees round them and the field's shrubs, by the maker of the field's bushes (plain/shrubs.js); `posts`: x, z, how far one keeps from each on foot
export async function trees(rest) { const { steps } = await import('../plain/shrubs.js'), L = [...TREES.filter(([x, z]) => !westTaken(x, z, false, 0.5)), ...fieldShrubs()], g = steps(L.map(([x, z, r, h]) => ({ x, y: groundY(x, z), z, r, h, kind: 0 }))); for (;;) { const q = g.next(); if (q.done) { q.value.userData.posts = L.map(([x, z, r, h]) => [x, z, h > r * 1.45 + 1.2 ? 0.35 : r * 0.47]); return q.value; } await rest(); } }
export const make = [mosque, async (k) => bath(k), async (k, whole) => fireTemple(k, whole)];
