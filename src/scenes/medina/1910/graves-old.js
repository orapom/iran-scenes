// The graves between the tombs: which kind lies where (shapes: grave-kinds.js; the marked ones by the great tomb: grave-markers.js). Crowded and
// built in the west, rubble and thorn with few stones in the east, bare earth in between, as the old photographs show; every single
// grave's place is a guess. Bodies lie across, facing the qibla (south), so rows run west to east.
import { InstancedMesh, InstancedBufferAttribute, Group, Matrix4, Quaternion, Vector3, Euler, Color } from 'three';
import { height, inside, wayDist, tombDist, lineDist, WALL } from './plan.js';
import { shared } from './materials.js';
import { KINDS, TONES } from './grave-kinds.js';
import { build as markers } from './grave-markers.js';
import { whole } from '../slices.js';
import { rng } from '../../../tex.js';
export const meta = {
  id: 'baqi/old-graves', name: { fa: 'قبور بقیع در حدود ۱۹۱۰', en: 'The graves about 1910' }, kind: 'prop', place: 'baqi', made: 'code', size: { w: 314, d: 176, h: 7 },
  sources: ['src/scenes/baqi/PLAN.md#35-wall-gate-ground-town', 'places/baqi/NOTES.md#about-1910'], budget: { tris: 400000 },
};
const PHOTO = [[244.5, -9.2], [262, 1], [281, 18]];   // the close photograph's line of sight: kept open, as it is there
const C = 32, wave = (x, z) => 0.5 + 0.25 * (Math.sin(x * 0.17 + 1.3 * Math.sin(z * 0.11)) + Math.sin(z * 0.21 - x * 0.07 + 2));   // where the graves crowd, 0 to 1
export function build(ctx) { return whole(steps(ctx)); }
export function* steps(ctx) {
  const M = shared(ctx), r = rng(77), G = new Group(), T = [], cells = new Map(), m = new Matrix4(), q = new Quaternion(), e = new Euler(), P = new Vector3(), Z = new Vector3(), col = new Color(), j = (k) => (r() - 0.5) * k;
  const add = (k, x, z, ry, s, { sy = s, sx = s, tilt = 0, y = 0 } = {}) => { const c = Math.floor(x / C) + ',' + Math.floor(z / C); if (!cells.has(c)) cells.set(c, {}); const o = cells.get(c)[k] ??= { m: [], c: [] }, t = TONES[KINDS[k][0]]; m.compose(P.set(x, height(x, z) + y, z), q.setFromEuler(e.set(j(tilt), ry, j(tilt))), Z.set(sx, sy, s)); o.m.push(...m.elements); col.set(t[Math.floor(r() * t.length)]).multiplyScalar(0.9 + r() * 0.2); o.c.push(col.r, col.g, col.b); };
  const free = (x, z, d) => inside(x, z) && wayDist(x, z) > d && tombDist(x, z) > d + 0.4 && lineDist(x, z, WALL) > 1 && Math.hypot(x - 325, z - 30) > 4.8;
  for (let z = -100, n = 0; z < 78; z += 2.5) { if (++n % 6 === 0) yield; for (let x = 246; x < 556; x += 2.1) {
    const east = Math.min(1, Math.max(0, (x - 345) / 60)), w = wave(x, z), u = x + j(1.4), v = z + j(1.6); if (!free(u, v, 0.8)) continue;
    const near = Math.hypot(u - 346, v - 19), a = Math.PI / 2 + j(0.4), k = r(), open = lineDist(u, v, PHOTO) < 6; if (near < 3) continue;
    if (r() < 0.62 + 0.25 * east) add(r() < 0.5 ? 'heap' : 'heap2', u, v, a + (r() < 0.5 ? Math.PI : 0), 0.7 + r() * 0.5, { sy: 0.4 + r() * 0.45 }); else if (r() < 0.45) add('plot', u, v, a, 0.8 + r() * 0.3, { sy: 0.7 + r() * 0.5 });
    if (r() < (0.12 + 0.62 * w) * (1 - 0.78 * east) && near > 6.5) { const kind = lineDist(u, v, PHOTO) < 5 || Math.hypot(u - 244.5, v + 9.2) < 24 ? (k < 0.5 ? 'thin' : 'peak') : near < 15 ? (k < 0.45 ? 'thin' : k < 0.7 ? 'peak' : k < 0.88 ? 'broad' : 'grave') : k < 0.40 ? 'thin' : k < 0.58 ? 'peak' : k < 0.70 ? 'broad' : k < 0.84 ? 'post' : k < 0.90 ? 'tall' : 'grave', s = kind === 'grave' ? 0.8 + r() * 0.35 : kind === 'tall' ? 0.75 + r() * 0.4 : kind === 'post' ? 0.6 + r() * 0.35 : 0.6 + r() * r() * 0.75;
      if (kind === 'grave') add(kind, u, v, a, s, { sy: s * (0.7 + r() * 0.5) }); else { add(kind, u + 0.9, v + j(0.2), a + j(0.3), s, { sy: s * (0.8 + r() * 0.45), tilt: kind === 'tall' ? 0.08 : r() < 0.2 ? 0.7 : 0.2 }); if (r() < 0.4 && kind !== 'tall') add(kind, u - 0.9, v + j(0.2), a + j(0.3), s * 0.85, { tilt: 0.3 }); } }
    else if (near > 9 && !open && r() < 0.21 * (1 - 0.8 * east) * (0.4 + 1.2 * (1 - w))) { const c = r(); add(c < 0.42 ? 'cage' : c < 0.66 ? 'cageB' : c < 0.84 ? 'hut' : 'wreck', u, v, a + j(0.5), 0.85 + r() * 0.35, { tilt: c < 0.84 ? 0.16 : 0.3 }); }
    if (near > 6 && !open && r() < 0.018) add('frond', u + 0.6, v + 0.5, r() * 6, 0.6 + r() * 0.6);
    for (let i = 0; i < 2; i++) { const b = u + j(2), c = v + j(2.4); if (r() < 0.62 && free(b, c, 0.35)) add(r() < 0.55 ? 'strew' : 'strew2', b, c, r() * 6, 0.8 + r() * 0.4, { sy: 0.7 + r() * 0.5 }); }
    for (let i = 0; i < 4; i++) { const b = u + j(2.6), c = v + j(2.6); if (r() < 0.6 && free(b, c, 0.15)) add(r() < 0.72 ? 'tuft' : 'thorn', b, c, r() * 6, 0.5 + r() * r() * 1.1, { sy: 0.5 + r() * 0.7 }); }
  } }
  // broken low edges of rubble beside the ways, half sunk (the close photograph's left side and foreground)
  for (const [pts, n] of [[[[249, -7.4], [258, -5.2], [266, -0.4]], 30], [[[252, 3], [260, 8.5], [268, 15]], 16], [[[318, 8.6], [331, 14.6], [339, 21]], 17], [[[329, 29], [337, 26], [342, 24.5]], 7]]) for (let i = 0; i < n; i++) { const t = i / n * (pts.length - 1), k = Math.floor(t), f = t - k, x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f + j(0.5), z = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f + j(0.5); if (tombDist(x, z) > 0.4) add(r() < 0.5 ? 'heap' : 'heap2', x, z, r() * 6, 0.45 + r() * 0.35, { sy: 0.5 + r() * 0.5, y: -0.03 }); }
  for (const [x, z, a, s] of [[255.7, -1.9, 0.9, 1.05], [254.9, -0.5, 1.2, 0.95], [254.3, 0.7, 0.8, 0.9], [256.9, -3.0, 0.7, 0.7]]) add('broken', x, z, a, s);   // three lumps of a fallen wall in the photograph's foreground (C)
  yield;
  let n = 0; for (const [key, o] of cells) { if (++n % 25 === 0) yield; const near = [], far = [], [i, k] = key.split(',').map(Number); for (const [kind, { m: A, c }] of Object.entries(o)) { const [tone, ...g] = KINDS[kind], rib = /cage|hut|wreck/.test(kind), im = new InstancedBufferAttribute(new Float32Array(A), 16), ic = new InstancedBufferAttribute(new Float32Array(c), 3), leaf = tone === 'straw' || tone === 'bush'; g.slice(0, 2).forEach((q, l) => { if (!q) return; const h = new InstancedMesh(q, leaf || (l && rib) ? M.leaf : tone === 'dust' || tone === 'dark' ? M.clod : M.thing, 0); h.count = A.length / 16; h.instanceMatrix = im; h.instanceColor = ic; h.computeBoundingSphere(); h.receiveShadow = true; h.castShadow = g[2] && (!l || !/heap|plot|broken/.test(kind)); h.visible = !!l; h.userData.noCollide = true; h.userData.low = /tuft|thorn|heap2|strew/.test(kind); G.add(h); (l ? far : near).push(h); }); } T.push({ x: (i + 0.5) * C, z: (k + 0.5) * C, near, far, at: 1 }); }
  yield; const K = markers(ctx); G.add(K); G.userData.solid = K;
  // three weights by distance; beyond 70 m the tufts and heaps are left to the ground's own colour
  G.userData.update = (t, dt, cam) => { let ch = false; for (const c of T) { const d = Math.hypot(c.x - cam.position.x, cam.position.y * 0.8, c.z - cam.position.z), at = d < (c.at ? 26 : 31) ? 0 : d < (c.at < 2 ? 54 : 48) ? 1 : 2; if (at === c.at) continue; ch = ch || !at || !c.at; c.at = at; c.near.forEach((o) => { o.visible = !at; }); c.far.forEach((o) => { o.visible = at === 1 || (at === 2 && !o.userData.low); }); } return ch; };
  return G;
}
