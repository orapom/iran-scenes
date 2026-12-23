// Outside: the limestone cliff round the mouth, growing out of the cave's own edge, and the ground before it down to the foot of the stair.
// The cliff's height and lean are from photos and the satellite picture (the 30 m elevation data flattens it), its beds by rule.
import { BufferAttribute, Group, Mesh } from 'three';
import face from './data/face.js';
import slope from './data/slope.js';
import { build as rock } from './rock.js';
import { sheet } from './shared.js';
import { heightAt } from './land.js';
import { STAIR, wallZ } from './plan.js';
export const meta = {
  id: 'shapur-cave/cliff', name: { fa: 'دیوارهٔ سنگی و دامنهٔ جلوی دهانه', en: 'Cliff and slope before the mouth' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/floors.py',
  size: { w: 182, d: 140, h: 120 }, sources: ['places/shapur-cave/NOTES.md#outside'], budget: { tris: 40000 },
};
const sm = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// how far a point is from the sheet's edge: 0 there, 1 well inside
function rims(g, d, f) { const p = g.attributes.position, A = new Float32Array(p.count); for (let k = 0; k < p.count; k++) A[k] = Math.max(0, f(Math.floor(k / d.cols), k % d.cols, p.getX(k), p.getZ(k))); g.setAttribute('aRim', new BufferAttribute(A, 1)); return g; }
// the sheet's outer edges are laid on the land as it is drawn, the stair's own strip left as it is
function settle(g) {
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), v = z - wallZ(x), w = Math.max(sm(34, 58, v), sm(-52, -74, x), sm(74, 97, x)); if (w <= 0) continue;
    let d = 99; for (let k = 1; k < STAIR.length; k++) { const [a, b] = STAIR[k - 1], u = STAIR[k][0] - a, e = STAIR[k][1] - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * e) / (u * u + e * e))); d = Math.min(d, Math.hypot(x - a - t * u, z - b - t * e)); }
    p.setY(i, p.getY(i) + (heightAt(x, z) - 0.33 - p.getY(i)) * w * sm(2.5, 13, d)); } g.computeVertexNormals(); return g;
}
// its height at (x, z), as it is drawn; null beside it
export function slopeHeight(g) {
  const { rows, cols } = slope, p = g.attributes.position, X = Array.from({ length: cols }, (_, i) => p.getX(i)), V = Array.from({ length: rows }, (_, j) => p.getZ(j * cols) - wallZ(X[0]));
  const find = (L, v) => { let a = 0, b = L.length - 1; if (!(v >= L[0] && v <= L[b])) return -1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= v) a = m; else b = m; } return a; };
  return (x, z) => { const v = z - wallZ(x), i = find(X, x), j = find(V, v); if (i < 0 || j < 0) return null; const a = (x - X[i]) / (X[i + 1] - X[i]), b = (v - V[j]) / (V[j + 1] - V[j]), k = j * cols + i; return (p.getY(k) * (1 - a) + p.getY(k + 1) * a) * (1 - b) + (p.getY(k + cols) * (1 - a) + p.getY(k + cols + 1) * a) * b; };
}
export function build(ctx) {
  const g = new Group(), f = new Mesh(rims(sheet(face), face, (i, j) => Math.min(1, (face.rows - 1 - i) / (face.rows * 0.3))), rock(ctx, { kind: 'cliff', color: 0xe2e8ee, rim: true })), s = new Mesh(rims(settle(sheet(slope)), slope, (i, j, x, z) => Math.min(1, (62 - z + wallZ(x)) / 16, (x + 77) / 22, (99 - x) / 22)), rock(ctx, { kind: 'slope', color: 0xe2e8ee, rim: true })); f.name = 'face'; s.name = 'slope';
  for (const m of [f, s]) m.castShadow = m.receiveShadow = true; g.add(f, s); g.userData = { face: f, slope: s }; return g;
}
