// The ground round the water places: a finer sheet laid into the cave's floor, taking the floor's own height and baked light at its edges, so that no
// seam shows. field() reads the floor; patch() makes a sheet of it; cut() takes the coarse floor away where a basin goes down.
import { BufferAttribute, BufferGeometry, Mesh } from 'three';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/pool-ground', name: { fa: 'زمین پیرامون آب‌انبارها', en: 'Ground round the cisterns' }, kind: 'terrain', place: 'shapur-cave', made: 'code',
  size: { w: 12, d: 12, h: 2 }, sources: ['places/shapur-cave/NOTES.md#cisterns-built'], budget: { tris: 26000 },
};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// lines from a to b about d apart, with every value of `at` among them, and a second line a hair beside those of `twice`
export function lines(a, b, d, at = [], twice = []) {
  const S = [a, b, ...at, ...twice, ...twice.map((v) => v + 0.012)].sort((p, q) => p - q), o = [S[0]];
  for (let i = 1; i < S.length; i++) { const w = S[i] - S[i - 1], n = Math.max(1, Math.round(w / d)); if (w < 1e-6) continue; for (let k = 1; k <= n; k++) o.push(S[i - 1] + w * k / n); }
  return o;
}
// the floor's sheet at a place: height and baked light (day, lamp); no floor given (part viewer): flat and plain
export function field(floor, level = 0) {
  const m = floor?.userData.sheet; if (!m) return () => [level, 200, 0];
  const { rows, cols } = floor.userData.grid, P = m.attributes.position, B = m.attributes.aBake, X = Array.from({ length: cols }, (_, i) => P.getX(i)), Z = Array.from({ length: rows }, (_, i) => P.getZ(i * cols));
  const find = (A, v) => { const up = A[A.length - 1] > A[0]; let i = 0, j = A.length - 1; while (j - i > 1) { const k = i + j >> 1; if (up ? A[k] <= v : A[k] >= v) i = k; else j = k; } return [i, clamp((v - A[i]) / (A[j] - A[i] || 1))]; };
  return (x, z) => { const [i, a] = find(X, x), [j, b] = find(Z, z), q = [j * cols + i, j * cols + i + 1, (j + 1) * cols + i, (j + 1) * cols + i + 1], w = [(1 - a) * (1 - b), a * (1 - b), (1 - a) * b, a * b], s = (f) => q.reduce((t, k, n) => t + f(k) * w[n], 0); return [s((k) => P.getY(k)), s((k) => B.getX(k)) * 255, s((k) => B.getY(k)) * 255]; };
}
// us, ws: lines of the sheet's own grid; at(u, w) -> [x, z]; form(u, w) -> { y, col: linear rgb, bake: [day, lamp] }; hole(u, w): no ground there
export function patch(ctx, { us, ws, at, form, hole }) {
  const n = us.length, k = ws.length, P = new Float32Array(n * k * 3), C = new Uint8Array(n * k * 3), B = new Uint8Array(n * k * 4), I = []; let q = 0;
  for (const w of ws) for (const u of us) { const [x, z] = at(u, w), f = form(u, w, x, z); P.set([x, f.y, z], q * 3); for (let i = 0; i < 3; i++) C[q * 3 + i] = Math.sqrt(clamp(f.col[i])) * 255; B[q * 4] = f.bake[0]; B[q * 4 + 1] = f.bake[1]; B[q * 4 + 2] = 128; q++; }
  const [ax, az] = at(0, 0), [bx, bz] = at(1, 0), [cx, cz] = at(0, 1), up = (bx - ax) * (cz - az) - (bz - az) * (cx - ax) < 0;
  for (let j = 0; j < k - 1; j++) for (let i = 0; i < n - 1; i++) { if (hole?.((us[i] + us[i + 1]) / 2, (ws[j] + ws[j + 1]) / 2)) continue; const a = j * n + i, b = a + 1, c = a + n, d = c + 1; if (up) I.push(a, b, d, a, d, c); else I.push(a, d, b, a, c, d); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 3)); g.setAttribute('color', new BufferAttribute(C, 3, true)); g.setAttribute('aBake', new BufferAttribute(B, 4, true)); g.setIndex(I); g.computeVertexNormals();
  const m = new Mesh(g, rock(ctx, { kind: 'floor', color: 0xf0f0f2 })); m.userData.noCollide = true; return m;      // (stood on through `walk`)
}
// the floor's own triangles wholly inside a place are left out
export function cut(floor, inside) {
  const g = floor?.userData.sheet; if (!g) return; const I = g.index.array, P = g.attributes.position, K = [], hit = (i) => inside(P.getX(i), P.getZ(i));
  for (let i = 0; i < I.length; i += 3) if (!(hit(I[i]) && hit(I[i + 1]) && hit(I[i + 2]))) K.push(I[i], I[i + 1], I[i + 2]); g.setIndex(K);
}
