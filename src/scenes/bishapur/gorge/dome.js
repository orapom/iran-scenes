// The N mountain's face over the wall of Tang-e Chogan, from the wall's top to the brow and on to the sheet's edge: the bedded, cleft and broken rock
// of face-map.js on the land's own height (plan.js domeY). The face is steeper than 60 degrees, so the sheet does not lie on a grid of the map, which
// drew every bed out into a slope: lines climb it from the foot, a point every 1.1 m of the way up, each moved straight out of the rock.
// The normals stay the mean face's: the shader takes every slope from the relief's own picture.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group } from 'three';
import { groundY } from '../site.js';
import { build as rockMat } from './cliff-material.js';
import { covers } from './ground.js';
import { FACE, faceMap } from './face-map.js';
import { FOOT_N, FACE_D, rockN, sm, mix } from './plan.js';

export const meta = {
  id: 'bishapur/gorge-north-face', name: { fa: 'رخ لایه‌لایهٔ کوه شمالی تنگ چوگان', en: 'Bedded face of the N mountain' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 770, d: 280, h: 190 },
  sources: ['places/bishapur/NOTES.md#tang-e-chogan', 'b097', 'f148', 'f308', 'f138'], budget: { tris: 260000 },
};
const low = () => 7;   // where the sheet begins behind the foot, under the wall's own upper edge
const GAP = 1.25;
export function* steps(ctx = {}) {
  const relief = ctx.relief || faceMap(); let time = performance.now(); const late = () => performance.now() - time > 7;
  // the foot line, evenly walked; each line's way into the rock from a long stretch of it, so that neighbours do not cross
  const L = [], ways = []; let e = 0; for (let i = 0; i < FOOT_N.length - 1; i++) { const [ax, az] = FOOT_N[i], [bx, bz] = FOOT_N[i + 1], l = Math.hypot(bx - ax, bz - az); for (; e < l; e += GAP) L.push([mix(ax, bx, e / l), mix(az, bz, e / l)]); e -= l; }
  const R = Math.round(51 / GAP), F = L.filter((_, i) => i > R && i < L.length - R); F.forEach((p, k) => { const i = k + R + 1, a = L[i - R], b = L[i + R], l = Math.hypot(b[0] - a[0], b[1] - a[1]); ways.push([(b[1] - a[1]) / l, -(b[0] - a[0]) / l]); });
  // how far behind the foot each row lies: 1.1 m of climb a row on the steep face, wider over the brow
  const D = [0]; while (D[D.length - 1] < 330) { const d = D[D.length - 1], k = 1 - Math.min(1, d / FACE_D), slope = d < FACE_D ? 1.75 * 95 / FACE_D * Math.pow(k, 0.75) + 0.42 : 0.42; D.push(d + Math.max(0.42, Math.min(5, 1.1 / Math.hypot(1, slope) * (1 + Math.max(0, d - 60) / 26)))); }
  const nc = F.length, nr = D.length, n = nc * nr, base = new Float32Array(n * 3).fill(NaN), pos = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1), aS = new Float32Array(n), aB = new Float32Array(n), aO = new Float32Array(n).fill(1), aK = new Float32Array(n), dist = new Float32Array(n), nor = new Float32Array(n * 3).fill(0.577);
  for (let i = 0; i < nc; i++) { for (let j = 0; j < nr; j++) { const o = i * nr + j, x = F[i][0] + ways[i][0] * (D[j] + 2), z = F[i][1] + ways[i][1] * (D[j] + 2); if (!covers(x, z, -6)) continue; const d = dist[o] = rockN(x, z).d; if (d > low(x) - 8) base.set([x, groundY(x, z), z], o * 3); } if (late()) { yield; time = performance.now(); } }
  const pt = (i, j, o) => { const k = (Math.min(nc - 1, Math.max(0, i)) * nr + Math.min(nr - 1, Math.max(0, j))) * 3; return base[k] === base[k] ? k : o; };
  for (let i = 0; i < nc; i++) { for (let j = 0; j < nr; j++) {
    const o = i * nr + j, k = o * 3, x = base[k], y = base[k + 1], z = base[k + 2]; if (x !== x) continue;
    // the smooth face's own normal, over some 6 m each way
    const a = pt(i - 4, j, k), b = pt(i + 4, j, k), c = pt(i, j - 5, k), d = pt(i, j + 5, k), ux = base[b] - base[a], uy = base[b + 1] - base[a + 1], uz = base[b + 2] - base[a + 2], vx = base[d] - base[c], vy = base[d + 1] - base[c + 1], vz = base[d + 2] - base[c + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, s = ny < 0 ? -1 : 1; nx *= s / l; ny *= s / l; nz *= s / l;
    const S = (i + R + 1) * GAP, inMap = sm(FACE.s0 + 4, FACE.s0 + 40, S) * sm(FACE.s0 + FACE.w - 4, FACE.s0 + FACE.w - 30, S), dm = low(x), q = dist[o], on = sm(dm - 7, dm - 1, q) * (covers(x, z, 9) ? 1 : covers(x, z, 3) ? 0.4 : 0) * inMap, hide = 2.4 * sm(dm + 5, dm, q);
    const out = on * relief.height(S, y, 0.6) * mix(0.3, 1, sm(0.12, 0.5, 1 - ny)) - hide;
    pos[k] = x + nx * out; pos[k + 1] = y + ny * out - (covers(x, z, 2) ? 0 : 1); pos[k + 2] = z + nz * out; nor.set([nx, ny, nz], k);
    { const g = sm(3, 70, Math.min(z + 690, 1420 - x)); col.set([mix(0.66, 1, g), mix(0.6, 1, g), mix(0.62, 1, g)], k); }   // towards the sheet's edge it takes on the far land's tone
    aS[o] = S; aB[o] = y; aK[o] = 0.35 * (1 - on);
  } if (late()) { yield; time = performance.now(); } }
  const I = []; for (let i = 0; i < nc - 1; i++) for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = a + nr; if ([a, a + 1, b, b + 1].some((q) => base[q * 3] !== base[q * 3])) continue; const x = (base[a * 3] + base[b * 3 + 3]) / 2, z = (base[a * 3 + 2] + base[b * 3 + 5]) / 2; if (Math.min(dist[a], dist[a + 1], dist[b], dist[b + 1]) < low(x) || !covers(x, z)) continue; I.push(a, b, a + 1, a + 1, b, b + 1); }
  yield; const g = new BufferGeometry(); for (const [k, v, m] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['aS', aS, 1], ['aB', aB, 1], ['aK', aK, 1], ['aO', aO, 1]]) g.setAttribute(k, new Float32BufferAttribute(v, m)); g.setIndex(new Uint32BufferAttribute(I, 1)); yield; g.computeVertexNormals(); g.setAttribute('aG', g.attributes.normal); g.setAttribute('normal', new Float32BufferAttribute(nor, 3)); yield; 
  const G = new Group(), m = new Mesh(g, ctx.faceRock || ctx.rock || rockMat()); G.name = 'gorge-north-face'; m.castShadow = m.receiveShadow = true; m.name = 'gorge-north-face'; G.userData.tris = I.length / 3; g.computeBoundingSphere(); if (!(g.boundingSphere.radius > 0)) m.frustumCulled = false; G.add(m); return G;
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }
