// Grass and fallen leaves near the eye: tufts of blades standing out of the lawn and leaves lying under the trees, kept in a ring
// round the visitor and laid by a rule from the place itself, so they are always the same ones when you come back.
import { DoubleSide, Group, InstancedMesh, MeshLambertMaterial, Vector3 } from 'three';
import { shared, dress } from './context.js';
import { Crown } from './leaf.js';
import { rng } from '../../tex.js';
import { BARE, OUTLINE, hard, inBed, inside, oldPath } from './layout.js';
import { heightAt } from './ground.js';

export const meta = {
  id: 'bagh-e-nazar/grass', name: { fa: 'چمن و برگ ریخته', en: 'Grass tufts and leaf litter' }, kind: 'plant', place: 'bagh-e-nazar', made: 'code',
  size: { w: 30, d: 30, h: 0.2 }, sources: ['places/bagh-e-nazar/NOTES.md#plants'], budget: { tris: 120000 },
};
export function build(ctx) {
  const S = shared(ctx), old = S.era === 'complete', G = new Group(), R = S.phone ? 8 : 12, r = rng(5), up = new Vector3(0, 1, 0);
  const tuft = new Crown('blade'); for (let i = 0; i < 15; i++) { const a = r() * 6.28, e = Math.sqrt(r()) * 0.17; tuft.leaf(new Vector3(Math.cos(a) * e, -0.02, Math.sin(a) * e), new Vector3(Math.cos(a) * 0.6 + r() - 0.5, 1.3, Math.sin(a) * 0.6 + r() - 0.5), new Vector3(0, 1, 0.01), 0.06 + r() * 0.1, 0.0115, [0.13 + r() * 0.07, 0.215 + r() * 0.07, 0.04], 0.85); }
  const fall = new Crown('oval'); fall.leaf(new Vector3(-0.05, 0.012, 0), new Vector3(1, 0.12, 0), up, 0.1, 0.05, [1, 1, 1], 0.6);
  const M = (k, sway) => dress(S, new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), { key: k, leaf: { gloss: 0.02, through: 0.4, under: 0 }, sway, flutter: 0, map: k === 'tufts' ? 'diffuseColor.rgb *= 0.45 + 0.75 * vUv2.y;' : '' });
  const N = S.phone ? 18 : 38, near8 = R * 0.67, n = Math.round(R * R * 3.1416 * N * 0.4), T = new InstancedMesh(tuft.geometry(), M('tufts', 0), n), F = new InstancedMesh(fall.geometry(), M('litter', 0), Math.round(R * R * 3.1416 * 10));
  for (const m of [T, F]) { m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.userData.noCollide = true; G.add(m); } T.name = 'tufts'; F.name = 'litter';
  const cells = new Map(), h = (i, j, k) => { let t = Math.imul(i * 374761 + j * 668265 + k * 1274126, 1103515245) ^ 0x5bd1e995; t = Math.imul(t ^ (t >>> 15), 1 | t); t ^= t >>> 13; return ((t >>> 0) % 65536) / 65536; };
  const canopy = (x, z) => { let s = 0; for (const c of near) { const d = Math.hypot(c.x - x, c.z - z); if (d < c.r * 1.25) s = Math.max(s, 1.1 - d / (c.r * 1.25)); } return s; }; let near = [];
  // what lies in one square metre: up to N tufts (the first 15 of them alone beyond eight metres), 6 leaves
  const cell = (i, j) => {
    const key = i * 4096 + j; if (cells.has(key)) return cells.get(key); const t = [], f = []; near = S.crowns.filter((c) => Math.hypot(c.x - i, c.z - j) < c.r * 1.3 + 1.5);
    for (let k = 0; k < N; k++) { const x = i + h(i, j, k + 500), z = j + h(i, j, k + 560), bare = (x > 19 && x < 57 && z < -72.5 && z > -77 && h(i, j, k + 620) > 0.12) || x > BARE.x0 - 1 && x < BARE.x1 && z > BARE.z0 && z < BARE.z1 + 4; if (!inside(x, z, OUTLINE) || (old ? oldPath(x, z) < 0.3 : hard(x, z, 0.1) || bare) || inBed(x, z, 0)) continue; const c = canopy(x, z), dry = 0.5 + 0.5 * Math.sin(x * 0.23 + 1.3 * Math.sin(z * 0.19)) * Math.sin(z * 0.27); if (h(i, j, k + 620) < c * 0.62 + 0.3 * dry * dry) continue; t.push(x, heightAt(x, z), z, (0.62 + 0.85 * h(i, j, k + 680)) * (1 - 0.35 * dry) * (old ? 1.3 : 1), h(i, j, k + 740) * 6.28, dry, k < 15 ? 1 : 0); }
    for (let k = 0; k < 6; k++) { const x = i + h(i, j, k + 200), z = j + h(i, j, k + 240), c = canopy(x, z), paved = !old && hard(x, z, 0); if (!inside(x, z, OUTLINE) || Math.hypot(x, z) < 6.3 || h(i, j, k + 280) > (paved ? 0.05 + c * 0.1 : 0.05 + c * 0.9)) continue; f.push(x, paved ? 0.022 : heightAt(x, z), z, 0.7 + 0.6 * h(i, j, k + 320), h(i, j, k + 360) * 6.28, h(i, j, k + 400)); }
    const v = [t, f]; if (cells.size > 6000) cells.clear(); cells.set(key, v); return v;
  };
  let ax = 1e9, az = 1e9, dx = 0, dz = 1, lay = -1, col = null;
  G.userData.update = (t, dt, camera) => {
    const p = camera.position; if (p.y > 14) { T.count = F.count = 0; ax = 1e9; return; } const e = camera.matrixWorld.elements, l = Math.hypot(e[8], e[10]), fx = -e[8] / (l || 1), fz = -e[10] / (l || 1), flat = l > 0.75 ? 1 : 0; if (Math.hypot(p.x - ax, p.z - az) < 1.2 && fx * dx + fz * dz > 0.93 && flat === lay) return; dx = fx; dz = fz; lay = flat; ax = p.x; az = p.z; let a = 0, b = 0; const A = T.instanceMatrix.array, B = F.instanceMatrix.array; if (!col) { T.setColorAt(0, { toArray() {} }); F.setColorAt(0, { toArray() {} }); col = 1; }
    const w = (arr, k, x, y, z, s, q) => { const c = Math.cos(q) * s, d = Math.sin(q) * s; arr.set([c, 0, -d, 0, 0, s, 0, 0, d, 0, c, 0, x, y, z, 1], k * 16); };
    for (let i = Math.floor(ax - R); i <= ax + R; i++) for (let j = Math.floor(az - R); j <= az + R; j++) {
      const d = Math.hypot(i + 0.5 - ax, j + 0.5 - az); if (d > R || (lay && d > 2.5 && (i + 0.5 - ax) * dx + (j + 0.5 - az) * dz < 0)) continue; const [t1, f1] = cell(i, j), k = Math.min(1, (R - d) / 4);
      for (let q = 0; q < t1.length && a < n; q += 7) { if (d > near8 && !t1[q + 6]) continue; w(A, a, t1[q], t1[q + 1], t1[q + 2], t1[q + 3] * k, t1[q + 4]); const y = t1[q + 5]; T.instanceColor.array.set([0.78 + y * 0.42, 0.88 + y * 0.08, 0.95 - y * 0.25], a * 3); a++; }
      for (let q = 0; q < f1.length && b < F.instanceMatrix.count; q += 6) { w(B, b, f1[q], f1[q + 1], f1[q + 2], f1[q + 3], f1[q + 4]); const y = f1[q + 5]; F.instanceColor.array.set(y < 0.3 ? [0.4, 0.31, 0.07] : y < 0.75 ? [0.3, 0.195, 0.09] : [0.17, 0.2, 0.06], b * 3); b++; }
    }
    T.count = a; F.count = b; for (const m of [T, F]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  };
  return G;
}
