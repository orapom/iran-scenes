// Grass and fallen leaves near the eye: long blades standing out of the drawn sward (turf.js) in three sizes, tufts to 8 m, clumps to 17 and broad ones to
// 26, thinning out towards the worn earth; leaves lying under the trees. Kept in a ring round the visitor and laid by a rule from the place itself, so
// they are always the same ones when you come back.
import { DoubleSide, Group, InstancedMesh, MeshLambertMaterial, Vector3 } from 'three';
import { bareAt, shared, dress } from './context.js';
import { Crown } from './leaf.js';
import { rng } from '../../tex.js';
import { BARE, CROSS, dryAt, earthAt, hard, inBed, indoors, inside as within, onStrip, outlineOf } from './layout.js';
import { heightAt, sunk } from './ground.js';
import { fringe, wayAt } from './house-track.js';

export const meta = {
  id: 'bagh-e-nazar/grass', name: { fa: 'چمن و برگ ریخته', en: 'Grass tufts and leaf litter' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 52, d: 52, h: 0.2 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 120000 },
};
const straw = [1.6, 1.02, 1.75];
// a tuft: n blades out of a round e across, leaning outwards; the wider ones stand farther off
function blades(r, n, e, len, wid, shape = 'blade') { const C = new Crown(shape), up = new Vector3(0, 1, 0.01); for (let i = 0; i < n; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * e, q = r() * 6.283, l = 0.35 + r() * 0.9, k = 0.8 + r() * 0.4; C.leaf(new Vector3(Math.cos(a) * d, -0.02, Math.sin(a) * d), new Vector3(Math.cos(q) * l, 1.15, Math.sin(q) * l), up, len * (0.55 + r() * 0.7), wid, [(0.17 + r() * 0.07) * k, 0.31 * k, 0.07 * k], 0.86); } return C.geometry(); }
export function build(ctx) {
  const S = shared(ctx), old = S.era === 'complete', inside = (x, z, o) => within(x, z, o) && !(old && indoors(x, z)), G = new Group(), OUTLINE = outlineOf(S.era), r = rng(5), up = new Vector3(0, 1, 0), RL = S.phone ? 8 : old ? 16 : 12;
  const fall = new Crown('oval'); fall.leaf(new Vector3(-0.05, 0.012, 0), new Vector3(1, 0.12, 0), up, 0.1, 0.05, [1, 1, 1], 0.6);
  const M = (k, map = '') => dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: k + old, leaf: { gloss: 0.03, through: 0.55, under: 0 }, map }), shade = `diffuseColor.rgb *= (0.3 + 0.95 * vUv2.y)${old ? ' * mix(1.0, 0.27, uNight)' : ''};`;
  // the three rings: how many to a square metre, from and to what distance
  const RINGS = [{ n: S.phone ? 20 : 40, r0: 0, r1: S.phone ? 5 : 8, g: blades(r, 13, 0.17, 0.215, 0.0125) }, { n: S.phone ? 5 : 9, r0: 4, r1: S.phone ? 11 : 17, g: blades(r, 17, 0.28, 0.215, 0.025) }, { n: 2.4, r0: 14, r1: S.phone ? 15 : 26, g: blades(r, 20, 0.5, 0.22, 0.043) }];
  // in 1891 thin short grass, 5 to 10 cm, a third as dense, between trodden earth and weeds (the prints)
  if (old) { const L = [[S.phone ? 9 : 14, 11, 0.16, 0.085, 0.0075], [S.phone ? 2.4 : 4, 15, 0.26, 0.09, 0.013], [1.1, 18, 0.45, 0.095, 0.024]]; RINGS.forEach((o, i) => { o.n = L[i][0]; o.g = blades(r, ...L[i].slice(1)); }); }
  const gm = M('tufts', shade); for (const [i, o] of RINGS.entries()) { o.max = Math.ceil(3.3 * o.r1 * o.r1 * o.n * 0.62) + 200; o.m = new InstancedMesh(o.g, gm, o.max); o.m.name = 'grass-' + i; o.cells = new Map(); }
  const F = new InstancedMesh(fall.geometry(), M('litter'), Math.round(RL * RL * 3.1416 * (old ? 11 : 10)));
  // 1891: rosettes and low stalks of broad-leaved weeds among the dry grass (kitlv-81839, -81838)
  // (a clump: leaves lying in a round, others on short stalks up to 0.2 to 0.3 m)
  const weed = new Crown('oval'); for (let i = 0; i < 34; i++) { const a = i * 2.4 + r(), hi = i > 11, u = hi ? 0.25 + 0.7 * r() : 0.1 + 0.25 * r(), y = hi ? 0.02 + 0.11 * r() : 0.01, e = hi ? 0.03 + 0.13 * r() : 0.03 + 0.03 * r(), g = 0.6 + 0.6 * r(); weed.leaf(new Vector3(Math.cos(a) * e, y, Math.sin(a) * e), new Vector3(Math.cos(a + r() - 0.5), u, Math.sin(a + r() - 0.5)), up, 0.045 + 0.04 * r(), 0.03 + 0.018 * r(), [0.105 * g, 0.135 * g, 0.058 * g], 0.75); }
  const D = new InstancedMesh(weed.geometry(), M('weeds'), old ? Math.round(RL * RL * 3.1416 * 3.2) : 1), all = [...RINGS.map((o) => o.m), F, ...(old ? [D] : [])];
  for (const m of all) { m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.userData.noCollide = true; m.setColorAt(0, { toArray() {} }); G.add(m); } F.name = 'litter'; D.name = 'weeds';
  const cells = new Map(), h = (i, j, k) => { let t = Math.imul(i * 374761 + j * 668265 + k * 1274126, 1103515245) ^ 0x5bd1e995; t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t >>> 13; return ((t >>> 0) % 65536) / 65536; };
  const canopy = (x, z, near) => { let s = 0; for (const c of near) { const d = Math.hypot(c.x - x, c.z - z); if (d < c.r * 1.25) s = Math.max(s, 1.1 - d / (c.r * 1.25)); } return s; };
  const lawn = (x, z, p, m) => { if (!inside(x, z, OUTLINE)) return -1; if (old ? wayAt(x, z) < 0.05 + 0.22 * p : (x > BARE.x0 - 1 && x < BARE.x1 && z > BARE.z0 && z < BARE.z1 + 4) || (x > 19 && x < 57 && z < -72.5 && z > -77 && p > 0.08) || (sunk(x, z) > 0.4 && z < -64.5 && p > 0.1) || onStrip(x, z) || p < earthAt(x, z) * 1.3 - 0.2 || p < dryAt(x, z) * 1.15 - 0.1) return -1; const b = bareAt(S, x, z); if (p < (b - 0.18) * 2.2) return -1; return !old && (hard(x, z, m) || inBed(x, z, m)) ? -1 : b; };
  // the grass of one square metre in one of the rings
  const blade = (o, w, i, j) => { const key = i * 4096 + j; let t = o.cells.get(key); if (t) return t; t = []; const n = Math.floor(o.n) + (h(i, j, 77 + w) < o.n % 1 ? 1 : 0), m = [0.02, 0.18, 0.4][w]; for (let k = 0; k < n; k++) { const s = k + 500 + w * 100, x = i + h(i, j, s), z = j + h(i, j, s + 1000), b = lawn(x, z, h(i, j, s + 2000), m); if (b < 0) continue; const dry = Math.min(1, Math.max(0, 0.5 + 0.5 * Math.sin(x * 0.23 + 1.3 * Math.sin(z * 0.19)) * Math.sin(z * 0.27) + b)) + (old ? 0 : 1.1 * Math.min(1, dryAt(x, z))); t.push(x, heightAt(x, z), z, (0.72 + 0.6 * h(i, j, s + 3000)) * (1 - 0.45 * b) * (old ? 1.2 : 1), h(i, j, s + 4000) * 6.283, dry); } if (o.cells.size > 5000) o.cells.clear(); o.cells.set(key, t); return t; };
  const cell = (i, j) => {
    const key = i * 4096 + j; if (cells.has(key)) return cells.get(key); const f = [], g = [], near = S.crowns.filter((c) => Math.hypot(c.x - i, c.z - j) < c.r * 1.3 + 1.5);
    for (let k = 0; k < (old ? 16 : 6); k++) { const x = i + h(i, j, k + 200), z = j + h(i, j, k + 240), c = canopy(x, z, near), paved = !old && hard(x, z, 0); if (!inside(x, z, OUTLINE) || Math.hypot(x, z) < 6.3 || h(i, j, k + 280) > (paved ? 0.05 + c * 0.1 : (old ? 0.22 : 0.05) + c * (old ? 0.6 : 0.9))) continue; f.push(x, paved ? 0.022 : heightAt(x, z) + (bareAt(S, x, z) < 0.3 ? 0.03 : 0), z, 0.7 + 0.6 * h(i, j, k + 320), h(i, j, k + 360) * 6.28, h(i, j, k + 400)); }
    if (old) for (let k = 0; k < (i > 3 && i < 13 && j > 82 && j < 139 ? 20 : 8); k++) { const x = i + h(i, j, k + 900), z = j + h(i, j, k + 940), e = fringe(x, z); if (k > 7 && !e) continue; const n = Math.min(1, Math.max(0.04, 1.7 * e, 0.42 + 0.75 * Math.sin(x * 0.7 + 2 * Math.sin(z * 0.53)) * Math.sin(z * 0.83 + x * 0.3) + 0.2 * Math.sin(x * 2.3) * Math.sin(z * 2.9))); if (!inside(x, z, OUTLINE) || wayAt(x, z) < 0.25 * h(i, j, k + 990) - (e ? 0.12 : 0) || (Math.abs(x - CROSS.x) < 3.75 && Math.abs(z - CROSS.z) < 3.4) || h(i, j, k + 980) > n * n) continue; g.push(x, heightAt(x, z), z, 0.55 + 0.5 * n +  0.55 * h(i, j, k + 1020), h(i, j, k + 1060) * 6.28, h(i, j, k + 1100)); }
    const v = [f, g]; if (cells.size > 6000) cells.clear(); cells.set(key, v); return v;
  };
  const w = (arr, k, x, y, z, s, q) => { const c = Math.cos(q) * s, d = Math.sin(q) * s, o = k * 16; arr[o] = arr[o + 10] = c; arr[o + 2] = -d; arr[o + 8] = d; arr[o + 5] = s; arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1; };
  let ax = 1e9, az = 1e9, dx = 0, dz = 1, lay = -1;
  G.userData.update = (t, dt, camera) => {
    const p = camera.position; if (p.y > 14) { for (const m of all) m.count = 0; ax = 1e9; return; } const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]), fx = -e[8] / (l || 1), fz = -e[10] / (l || 1), flat = l > 0.75 ? 1 : 0; if (Math.hypot(p.x - ax, p.z - az) < 1.2 && fx * dx + fz * dz > 0.93 && flat === lay) return; dx = fx; dz = fz; lay = flat; ax = p.x; az = p.z;
    // seen: before the eye, a little more than the picture is wide
    const seen = (i, j, d) => { const a = (i + 0.5 - ax) * dx + (j + 0.5 - az) * dz; return !lay || d < 2.5 || (a > 0 && a > d * 0.34 - 1.5); };
    RINGS.forEach((o, n) => { let a = 0; const A = o.m.instanceMatrix.array, C = o.m.instanceColor.array, R = o.r1; for (let i = Math.floor(ax - R); i <= ax + R; i++) for (let j = Math.floor(az - R); j <= az + R; j++) { const d = Math.hypot(i + 0.5 - ax, j + 0.5 - az); if (d > R || d < o.r0 || !seen(i, j, d)) continue; const T = blade(o, n, i, j), k = Math.min(1, (R - d) / (R * 0.3), o.r0 ? (d - o.r0) / 3 + 0.2 : 1); for (let q = 0; q < T.length && a < o.max; q += 6) { w(A, a, T[q], T[q + 1], T[q + 2], T[q + 3] * k, T[q + 4]); const y = T[q + 5], s = a * 3, st = old && (T[q + 4] * 7.3) % 1 < 0.42; C[s] = st ? straw[0] * 0.95 + y * 0.45 : 0.78 + y * 0.6; C[s + 1] = st ? straw[1] * 0.92 + y * 0.12 : 0.94 + y * 0.12; C[s + 2] = st ? straw[2] + y * 0.6 : 1 + y * 0.35; a++; } } o.m.count = a; });
    let b = 0, c2 = 0; const E = D.instanceMatrix.array, BB = F.instanceMatrix.array; for (let i = Math.floor(ax - RL); i <= ax + RL; i++) for (let j = Math.floor(az - RL); j <= az + RL; j++) {
      const d = Math.hypot(i + 0.5 - ax, j + 0.5 - az); if (d > RL || !seen(i, j, d)) continue; const [f1, g1] = cell(i, j), k = Math.min(1, (RL - d) / 4);
      for (let q = 0; q < f1.length && b < F.instanceMatrix.count; q += 6) { w(BB, b, f1[q], f1[q + 1], f1[q + 2], f1[q + 3], f1[q + 4]); const y = f1[q + 5]; F.instanceColor.array.set(y < 0.3 ? [0.4, 0.31, 0.07] : y < 0.75 ? [0.3, 0.195, 0.09] : [0.17, 0.2, 0.06], b * 3); b++; }
      if (old) for (let q = 0; q < g1.length && c2 < D.instanceMatrix.count; q += 6) { w(E, c2, g1[q], g1[q + 1], g1[q + 2], g1[q + 3] * k, g1[q + 4]); const y = g1[q + 5]; D.instanceColor.array.set(y < 0.1 ? [1.9, 1.3, 1.2] : [0.85 + 0.4 * y, 0.85 + 0.35 * y, 0.9], c2 * 3); c2++; }
    }
    F.count = b; D.count = c2; for (const m of all) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  };
  return G;
}
