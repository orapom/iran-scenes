// The ground along the river close by: a 2 m sheet over the gravel, the terrace, the far bank and the field's edge, cell for cell in place of
// the land's 10 m ring, so the seams close. Made in slices when a visitor comes near (gate.js). Under the cut bank it keeps out of sight:
// face.js draws that.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute, Mesh, Group, Color, MeshStandardMaterial } from 'three';
import { groundY, fbm } from '../site.js';
import { groundLook } from '../landscape.js';
import { bankAt, threadAt, bankLook, inZone, edgeAt, sOf, GRAIN } from './course.js';
import { STATE } from '../outline.js';

export const meta = {
  id: 'bishapur/bank-ground', name: { fa: 'بستر و کنارهٔ رود شاپور در کنار شهر', en: 'Bed and banks of the Shapur river by the city' },
  kind: 'terrain', place: 'bishapur', made: 'code', size: { w: 1400, d: 1000, h: 24 },
  sources: ['satellite picture z18', 'P1 fig. 6', 'P1 fig. 9', 'places/bishapur/NOTES.md#the-river-and-the-citys-edge'], budget: { tris: 160000 },
};
const CELL = 10, N = 5, STEP = CELL / N, X0 = -890, X1 = 540, Z0 = -780, Z1 = 340;
// is this 10 m cell of the land drawn finely?
export const fine = (() => { const M = new Map(); return (i, j) => {
  const k = i * 1000 + j; let v = M.get(k); if (v !== undefined) return v; const x = (i + 0.5) * CELL, z = (j + 0.5) * CELL; v = false;
  if (x > X0 && x < X1 && z > Z0 && z < Z1 && inZone(x, z)) { const b = bankAt(x, z); if (b.d >= -7) v = b.d < 42; else { const q = threadAt(x, z); v = !q.far || q.a < q.W + 30; } }
  M.set(k, v); return v; }; })();
export const fineAt = (x, z) => fine(Math.floor(x / CELL), Math.floor(z / CELL));
// under the bank: 2 out of sight behind the face, 1 the floor of a bite in it, 0 open ground
const under = (b) => { if (b.up <= 0.45 || b.d < -1.5 || b.d > 4.6) return 0; const e = -edgeAt(sOf(b), fbm); return b.d > e + 0.3 ? 2 : b.d > -0.05 ? 1 : 0; };
export function* steps(ctx = {}) {
  let t = performance.now(); const late = () => { if (performance.now() - t < 7) return false; t = performance.now(); return true; };
  const G = new Group(), mat = ctx.band || new MeshStandardMaterial({ color: 0xa8977a, roughness: 0.95 }), c = new Color(), node = new Map(), tones = new Map(); G.name = 'bank-ground';
  const coarse = (i, j) => { const k = i * 1000 + j; let v = node.get(k); if (v === undefined) node.set(k, v = groundY(i * CELL, j * CELL) - 0.3); return v; };
  const H = new Map(), at = (fi, fj) => {
    const k = (fi + 2000) * 4000 + fj + 2000; let v = H.get(k); if (v !== undefined) return v; const i = Math.floor(fi / N), j = Math.floor(fj / N), u = fi - i * N, w = fj - j * N, x = fi * STEP, z = fj * STEP;
    // on the rim the sheet keeps to the coarse land's straight lines
    const rim = u && w ? false : u ? !(fine(i, j) && fine(i, j - 1)) : w ? !(fine(i, j) && fine(i - 1, j)) : !(fine(i, j) && fine(i - 1, j) && fine(i, j - 1) && fine(i - 1, j - 1));
    if (rim) v = u ? coarse(i, j) + (coarse(i + 1, j) - coarse(i, j)) * u / N : w ? coarse(i, j) + (coarse(i, j + 1) - coarse(i, j)) * w / N : coarse(i, j); else v = groundY(x, z);
    H.set(k, v); return v;
  };
  const chunks = new Map(); for (let i = X0 / CELL; i < X1 / CELL; i++) for (let j = Z0 / CELL; j < Z1 / CELL; j++) if (fine(i, j)) { const k = Math.floor(i / 9) + ',' + Math.floor(j / 14); chunks.has(k) ? chunks.get(k).push([i, j]) : chunks.set(k, [[i, j]]); } yield;
  for (const cells of chunks.values()) {
    const P = [], Nn = [], C = [], R = [], Q = [], I = [], id = new Map();
    const vert = (fi, fj) => {
      const k = (fi + 2000) * 4000 + fj + 2000; let v = id.get(k); if (v !== undefined) return v; const x = fi * STEP, z = fj * STEP, y = at(fi, fj), hx = (at(fi + 1, fj) - at(fi - 1, fj)) / (2 * STEP), hz = (at(fi, fj + 1) - at(fi, fj - 1)) / (2 * STEP), l = Math.hypot(hx, 1, hz);
      const b = bankAt(x, z), hid = under(b); let q = tones.get(k); if (!q) { GRAIN.fine = true; const s = b.up > 0.45 && Math.abs(b.d) < 6 ? 0.1 : Math.min(1, Math.hypot(hx, hz)), g = Math.max(0, bankLook(x, z, fbm, c, STATE.complete)), L = groundLook(x, z, y, s, 0, c); GRAIN.fine = false; tones.set(k, q = [c.r, c.g, c.b, L.ao, L.plain ? -1 : g]); }
      P.push(x, hid ? Math.min(y, threadAt(x, z).bed + (hid > 1 ? -0.9 : 0.35)) : y, z); if (b.up > 0.45 && b.d > -6.5 && b.d < 2.6) Nn.push(0, 1, 0); else Nn.push(-hx / l, 1 / l, -hz / l); C.push(q[0], q[1], q[2]); R.push(0, q[3]); Q.push(q[4]); id.set(k, v = P.length / 3 - 1); return v;
    };
    for (const [i, j] of cells) { for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const p = vert(i * N + a, j * N + b), q = vert(i * N + a + 1, j * N + b), r = vert(i * N + a, j * N + b + 1), s = vert(i * N + a + 1, j * N + b + 1); I.push(p, r, q, q, r, s); } if (late()) yield; }
    const g = new BufferGeometry(); for (const [n, a, k] of [['position', P, 3], ['normal', Nn, 3], ['aCol', C, 3], ['aRock', R, 2], ['aBed', Q, 1]]) g.setAttribute(n, new Float32BufferAttribute(a, k)); g.setIndex(new Uint32BufferAttribute(I, 1));
    const m = new Mesh(g, mat); m.receiveShadow = true; m.name = 'bank-ground'; G.add(m); yield;
  }
  G.userData.coarse = coarse; return G;
}
// takes the cells drawn finely out of the coarse ring for good, in place: whoever holds one of its index lists (gorge/ground.js) has them out too
export function cut(mesh, whole) {
  const p = mesh.geometry.attributes.position, done = new Set(); for (const I of [whole, mesh.geometry.index]) { if (done.has(I)) continue; done.add(I); const a = I.array; for (let t = 0; t < a.length; t += 3) { const x = (p.getX(a[t]) + p.getX(a[t + 1]) + p.getX(a[t + 2])) / 3, z = (p.getZ(a[t]) + p.getZ(a[t + 1]) + p.getZ(a[t + 2])) / 3; if (x > X0 && x < X1 && z > Z0 && z < Z1 && fineAt(x, z)) a[t + 1] = a[t + 2] = a[t]; } I.needsUpdate = true; }
}
export function build(ctx) { const g = steps(ctx); for (;;) { const q = g.next(); if (q.done) return q.value; } }
