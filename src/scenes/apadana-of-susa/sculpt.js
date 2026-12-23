// The sculpted stones, unpacked: the double bull, the volutes and palm bell under it, the statue of Darius (sculpt/*.py).
import { BufferGeometry, BufferAttribute } from 'three';
import { LEVELS as BULLS } from './sculpt/bulls-mesh.js';
import { LEVELS as CAP } from './sculpt/capital-mesh.js';
import { LEVELS as BELL } from './sculpt/bell-mesh.js';
import { LEVELS as RUIN } from './sculpt/bullruin-mesh.js';
import { LEVELS as HEAD } from './sculpt/bullhead-mesh.js';
import { LEVELS as DARIUS } from './sculpt/darius-mesh.js';
export const meta = { id: 'apadana-of-susa/bull-capital', name: { fa: 'سرستون دو گاو', en: 'Double bull capital' }, kind: 'relief', place: 'apadana-of-susa', made: 'code', generator: 'src/scenes/apadana-of-susa/sculpt/bulls.py', size: { w: 3.74, d: 1.1, h: 5.32 }, sources: ['NOTES.md#columns'], budget: { tris: 172000 } };
const bytes = (s) => { const b = atob(s), o = new Uint8Array(b.length); for (let k = 0; k < o.length; k++) o[k] = b.charCodeAt(k); return o.buffer; };
/** one level as { p, n, a, i }; quarters are mirrored into the whole; dy lifts it */
export function level(L, k, quarter = true, dy = 0) {
  const q = L[Math.min(k, L.length - 1)], P = new Int16Array(bytes(q.p)), N = new Int8Array(bytes(q.n)), A = new Uint8Array(bytes(q.a)), nv = A.length, I = nv < 65536 ? new Uint16Array(bytes(q.i)) : new Uint32Array(bytes(q.i)), S = quarter ? [[1, 1], [-1, 1], [-1, -1], [1, -1]] : [[1, 1]], m = S.length;
  const p = new Float32Array(nv * 3 * m), n = new Float32Array(nv * 3 * m), a = new Float32Array(nv * m), i = new Uint32Array(I.length * m), e = q.s / 32767;
  S.forEach(([sx, sz], t) => { const o = t * nv; for (let v = 0; v < nv; v++) { const x = (o + v) * 3, y = v * 3; p[x] = P[y] * e * sx; p[x + 1] = P[y + 1] * e + dy; p[x + 2] = P[y + 2] * e * sz; n[x] = N[y] / 127 * sx; n[x + 1] = N[y + 1] / 127; n[x + 2] = N[y + 2] / 127 * sz; a[o + v] = A[v] / 255; } const f = sx * sz < 0, w = t * I.length; for (let v = 0; v < I.length; v += 3) { i[w + v] = I[v] + o; i[w + v + 1] = I[v + (f ? 2 : 1)] + o; i[w + v + 2] = I[v + (f ? 1 : 2)] + o; } });
  return { p, n, a, i };
}
export function join(parts) {
  let nv = 0, ni = 0; for (const q of parts) { nv += q.a.length; ni += q.i.length; } const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), a = new Float32Array(nv), c = new Float32Array(nv * 3).fill(1), i = new Uint32Array(ni); let v = 0, w = 0;
  for (const q of parts) { p.set(q.p, v * 3); n.set(q.n, v * 3); a.set(q.a, v); if (q.c) c.set(q.c, v * 3); for (let k = 0; k < q.i.length; k++) i[w + k] = q.i[k] + v; v += q.a.length; w += q.i.length; }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(n, 3)); g.setAttribute('aAO', new BufferAttribute(a, 1)); g.setAttribute('color', new BufferAttribute(c, 3)); g.setIndex(new BufferAttribute(i, 1)); return g;
}
/** a Geo (geo.js) as a part for join() */
export const part = (g) => ({ p: new Float32Array(g.p), n: new Float32Array(g.n), a: new Float32Array(g.p.length / 3).fill(1), c: new Float32Array(g.c), i: g.i });
export const CAP_H = 3.22, BULL_H = 2.1;
export const bulls = (k, dy = 0) => level(BULLS, k, true, dy);
export const capital = (k, dy = 0) => level(CAP, k, true, dy);
/** the drooping bell of the porticoes' bases, y 0.24 to 1.42 */
export const bell = (k) => level(BELL, k, true);
/** the same as triangles in a Geo (geo.js), so that it can be worn and broken */
export function bellInto(g, k) { const q = bell(k), b = g.p.length / 3; for (let v = 0; v < q.p.length; v++) { g.p.push(q.p[v]); g.n.push(q.n[v]); } for (let v = 0; v < q.a.length; v++) { const s = 0.45 + 0.55 * q.a[v]; g.c.push(g.t[0] * s, g.t[1] * s, g.t[2] * s); } for (const i of q.i) g.i.push(b + i); }
export const darius = (k) => level(DARIUS, k, false);
/** the capital as it lies on the site today, broken (sculpt/bullruin.py) */
export const brokenBulls = () => level(RUIN, 0, false);
/** a single bull's head with its curled brow, broken from its capital (sculpt/bullhead.py) */
export const bullHead = () => level(HEAD, 0, false);
