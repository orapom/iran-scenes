// The rock under the statue: a low outcrop of the cave's floor. A rectangle about 2.1 m wide is sunk into it, in which the first feet stand (grown from the
// rock); on his left a sloping bank, before him a rim, today a broken lip. Outlines read off plan pictures made from three solved photos (st-hadi6, st-hk1,
// cave-pan-gh; NOTES.md "The ground round the feet"). Same frame as statue.js. In 270: the same, its rim and edges still whole (ours).
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { build as rock } from './rock.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/statue-bed', name: { fa: 'بستر سنگی تندیس', en: 'Rock bed of the statue' }, kind: 'terrain', place: 'shapur-cave', made: 'code',
  size: { w: 5.6, d: 7.4, h: 1.2 }, sources: ['places/shapur-cave/NOTES.md#the-ground-round-the-feet'], budget: { tris: 62000 },
};
const st = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const hash = (i, j, s) => { const v = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v) * 2 - 1; };
const fbm = (x, y, n, s) => { let a = 0, k = 1, t = 0; for (let i = 0; i < n; i++) { a += k * vn(x, y, s + i); t += k; k *= 0.5; x *= 2.03; y *= 2.03; } return a / t; };
// broken rock: hollows meeting in sharp edges
const hewn = (x, y, n, s) => { let a = 0, k = 1, t = 0; for (let i = 0; i < n; i++) { a += k * (0.5 - Math.abs(vn(x, y, s + i)) * 1.9); t += k; k *= 0.52; x *= 2.1; y *= 2.1; } return a / t; };
// piecewise lines along the length (z) or the breadth (x)
const along = (P, u) => { let i = 0; while (i < P.length - 2 && P[i + 1][0] < u) i++; const [a, b] = P[i], [c, d] = P[i + 1]; return mix(b, d, Math.min(1, Math.max(0, (u - a) / (c - a)))); };
const INNER = [[-3, 1.02], [-1, 0.98], [0, 0.90], [0.8, 0.88], [2.6, 0.85], [5, 0.85]], OUTER = [[-3, 1.75], [-1.2, 2.05], [0, 2.18], [0.5, 2.5], [1.3, 2.85], [2, 3.05], [4.6, 2.9]], WEST = [[-3, -1.2], [0, -1.32], [2, -1.45], [2.7, -1.62], [4.6, -1.3]];
const LIP = [[-1.9, 0.10], [-1.55, 0.22], [-1.1, 0.30], [-0.55, 0.20], [-0.25, 0.03], [0.05, 0.16], [0.35, 0.40], [0.9, 0.52], [1.5, 0.50], [2.2, 0.36], [3.0, 0.16]], CREST = [[-1.9, 2.75], [-0.6, 2.95], [-0.2, 3.3], [0.4, 3.35], [0.9, 3.7], [2, 3.8], [3, 3.6]], FRONT = [[-1.9, 3.7], [-1.0, 4.15], [0, 4.35], [1.2, 4.6], [2.2, 4.55], [3, 4.1]];
// height over the feet's ground at (x, z)
export function bedHeight(x, z, whole) {
  const wob = 0.05 * vn(x * 2.2, z * 2.2, 3) + 0.02 * vn(x * 7, z * 7, 4), xi = along(INNER, z) + wob * (whole ? 0.2 : 0.5), xo = along(OUTER, z) + wob * 2.2, xw = along(WEST, z) + wob * 1.6;
  const tool = 0.007 * fbm(x * 9, z * 5, 3, 21) + 0.004 * Math.max(0, vn(x * 31 + z * 9, z * 13, 22));
  // the sunk floor: nearly even, a few long joints, a little dust banked against the edge
  let floor = 0.012 * fbm(x * 1.7, z * 1.7, 3, 11) + 0.006 * fbm(x * 8, z * 8, 2, 12) - 0.10 * st(-1.6, -2.6, z); for (const [a, b, w] of [[-0.86, 0.03, 0.02], [-0.48, -0.02, 0.014], [0.32, 0.04, 0.016], [0.62, 0.0, 0.012]]) floor -= 0.016 * Math.exp(-(((x - a - b * z - 0.02 * vn(z * 3, a * 9, 13)) / w) ** 2));
  floor += 0.025 * st(xi - 0.16, xi, x) * (whole ? 0.2 : 1);
  // the bank: a small step up out of the basin, rising a little, then falling away outside
  const bk = st(xi - 0.008, xi + 0.032, x) * st(-2.9, -2.3, z), top = 0.21 + 0.05 * st(xi, xi + 0.5, x) + 0.025 * fbm(x * 1.6, z * 1.1, 3, 14) + tool * 1.6 - 0.02 * Math.max(0, hewn(x * 3.1, z * 2.1, 2, 15));
  // long cracks run slantwise over the bank, and edges are knocked off along the step
  const cr = Math.min(Math.abs(vn(x * 0.9 + z * 0.35, z * 0.55 - x * 0.2, 51)), Math.abs(vn(x * 1.7 - z * 0.5, z * 1.2, 52)) * 1.6); const cut = (whole ? 0.3 : 1) * (0.022 * st(0.035, 0, cr) + 0.05 * Math.max(0, vn(z * 4.1, 7.7, 53) - 0.25) * st(xi + 0.16, xi, x));
  let h = mix(floor, top - cut, bk);
  // the rim before the feet, broken to a jagged lip (its beds run slantwise)
  const zc = along(CREST, x) + wob * 2, zf = along(FRONT, x) + wob * 3, back = whole ? st(zc - 0.75, zc - 0.62, z) : st(zc - 0.62 + 0.25 * vn(x * 3.3, 1.7, 16), zc + 0.02 + 0.08 * vn(x * 5, 4.1, 17), z), hl = whole ? 0.24 + 0.02 * fbm(x * 2, z * 2, 2, 18) : along(LIP, x) * (1 + 0.45 * vn(x * 2.7, 0.5, 19)) + 0.24 * hewn(x * 1.9 + z * 0.8, z * 1.5 - x * 0.5, 4, 20) + 0.04 * hewn(x * 9, z * 8, 2, 24);
  h = mix(h, Math.max(hl, h - 0.02), back * st(xo + 0.5, xo - 0.2, x));
  // outside everywhere: down to the ground, steeply in front, in broken steps
  const deep = whole ? -1.55 : -0.62, e = Math.min(x - xw, (xo - x) * 0.9, (zf - z) * 1.1, (z + 3.0) * 0.8), brk = 0.30 * hewn(x * 1.4, z * 1.4, 3, 23) * (whole ? 0.35 : 1), fall = st(0.10 + brk * 0.3, -0.55 + brk * 0.5, e);
  return mix(h + (whole ? 0 : 0.03 * hewn(x * 4, z * 4, 3, 25) * st(0.4, 0, e)), deep, fall * (0.75 + 0.25 * st(-0.3, -0.9, e)));
}
// how far inside its outline a point lies (0 outside .. 1): there the gravel sheet is let down under the rock (floor.js)
export const under = (x, z) => { const e = Math.min(x - along(WEST, z), along(OUTER, z) - x, along(FRONT, x) - z, z + 3.0); return st(0.03, 0.42, e); };
export function build(ctx) {
  const whole = shared(ctx).era === 'complete', X0 = -2.5, X1 = 3.8, Z0 = -3.6, Z1 = 5.3, d = shared(ctx).phone ? 0.075 : 0.04, nx = Math.round((X1 - X0) / d), nz = Math.round((Z1 - Z0) / d), P = new Float32Array((nx + 1) * (nz + 1) * 3), C = new Uint8Array(P.length), I = [], g = new Group();
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = X0 + i * d, z = Z0 + j * d, y = bedHeight(x, z, whole); P.set([x, y, z], k * 3);
    // dusty brown grey; paler and yellower where broken, darker in the basin's corners, footworn light on the bank
    const lip = whole ? 0 : st(2.3, 3.1, z) * st(-0.3, 0.12, y), t = 0.5 + 0.5 * fbm(x * 1.3, z * 1.3, 4, 41), u = fbm(x * 5, z * 5, 3, 42), lo = st(0.02, -0.4, y); let c = [0.49, 0.462, 0.43]; const to = (q, a) => { c = c.map((v, m) => mix(v, q[m], a)); };
    to([0.60, 0.57, 0.53], 0.7 * t); to([0.72, 0.70, 0.665], 0.75 * lip * (0.6 + 0.6 * u)); to([0.37, 0.352, 0.335], 0.5 * lo + 0.35 * st(0.1, 0.5, u) * (1 - lip)); C.set(c.map((v) => Math.round(255 * Math.sqrt(Math.min(1, Math.max(0.02, v * v * 1.62))))), k * 3);
  }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; if (Math.max(P[a * 3 + 1], P[b * 3 + 1], P[c * 3 + 1], P[e * 3 + 1]) < (whole ? -1.5 : -0.58)) continue; (i + j) % 2 ? I.push(a, c, b, b, c, e) : I.push(a, c, e, a, e, b); }
  const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(P, 3)); q.setAttribute('color', new BufferAttribute(C, 3, true)); q.setIndex(I); q.computeVertexNormals();
  const m = new Mesh(q, rock(ctx, { kind: 'stone', vertexColors: true, bump: 0.55, tone: 0.4 })); m.name = 'statue-bed'; m.receiveShadow = true; g.name = 'statue-bed'; g.add(m); return g;
}
