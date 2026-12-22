// The entrance hall's marble columns (white-palace-092, 093, 171, 181, 253): a shaft of flat staves in pale green and honey
// onyx, laid in staggered courses, scalloped at its head under a plain ring and a square abacus; a fat torus and a square slab at
// the foot. The two in each alcove are slimmer and stand on a tall plinth (212, 253).
import { Room } from './soup.js';
import { roomEnv, roomMaterials } from './light.js';
import { H } from './plan.js';

export const meta = {
  id: 'saadabad-palace/white-palace-marble-column', name: { fa: 'ستون مرمر سرسرا', en: 'White Palace: marble column of the hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 1.35, d: 1.35, h: 5.66 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (092, 093, 171, 253)'], budget: { tris: 5200 },
};
export function column(s, x, z, r, top, plinth = 0, cap = 0xf2efe8) {
  const n = 18, seg = n * 3, y0 = plinth + 0.36, y1 = top - 0.34;
  s.paint(0xffffff);
  if (plinth) { const q = r + 0.24; s.box(x - q, 0, z - q, x + q, plinth - 0.05, z + q, 'yY'); s.box(x - q - 0.03, plinth - 0.05, z - q - 0.03, x + q + 0.03, plinth, z + q + 0.03); }
  const b = r + 0.2, p = plinth; s.box(x - b, p, z - b, x + b, p + 0.11, z + b, 'y');
  const R = r / 0.43; s.lathe(x, z, [[r + 0.17 * R, p + 0.11], [r + 0.2 * R, p + 0.16], [r + 0.195 * R, p + 0.21], [r + 0.14 * R, p + 0.26], [r + 0.09 * R, p + 0.275], [r + 0.09 * R, p + 0.3], [r + 0.045 * R, p + 0.315], [r + 0.03 * R, p + 0.345], [r + 0.005, p + 0.37]], 40);
  // the shaft: each stave a flat face with a hair of a joint, tapering a little
  const rr = (y) => r * (1 - 0.09 * Math.max(0, (y - y0) / (y1 - y0)) ** 1.4), ys = [y0, y0 + (y1 - y0) * 0.33, y0 + (y1 - y0) * 0.66, y1];
  for (let j = 0; j < 3; j++) for (let k = 0; k < seg; k++) { const f = (i) => { const u = (i % 3) / 3 - (i % 3 ? 0.5 : 0), t = (i / seg) * 6.28318; return [t, i % 3 === 0 ? 0.985 : 1.0]; }, [a, ka] = f(k), [c, kc] = f(k + 1), P = (t, q, y) => [x + Math.cos(t) * rr(y) * q, y, z + Math.sin(t) * rr(y) * q], N = (t) => [Math.cos(t), 0.02, Math.sin(t)], U = (t, y) => [(t / 6.28318) * n * 0.148, y];
    s.quad(P(c, kc, ys[j]), P(a, ka, ys[j]), P(a, ka, ys[j + 1]), P(c, kc, ys[j + 1]), [U(c, ys[j]), U(a, ys[j]), U(a, ys[j + 1]), U(c, ys[j + 1])], [N(c), N(a), N(a), N(c)]); }
  // the head: scallops closing the staves, a ring, an ovolo, the abacus
  const h = rr(y1); for (let k = 0; k < n; k++) { const t = ((k + 0.5) / n) * 6.28318, w = (Math.PI * h) / n * 0.92; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI, e = ((i + 1) / 6) * Math.PI, P = (g, o) => { const u = Math.cos(g) * w / h, v = Math.sin(g) * 0.05, q = h + o; return [x + Math.cos(t + u) * q, y1 - 0.02 + v, z + Math.sin(t + u) * q]; }, nn = [Math.cos(t), 0.4, Math.sin(t)]; s.tri([x + Math.cos(t) * (h + 0.03), y1 - 0.02, z + Math.sin(t) * (h + 0.03)], P(e, 0.03), P(a, 0.03), [0, y1], [0.02, y1], [0.04, y1], nn); } }
  s.lathe(x, z, [[h - 0.005, y1 - 0.06], [h + 0.008, y1 + 0.03], [h + 0.015, y1 + 0.06], [h + 0.05, y1 + 0.075], [h + 0.055, y1 + 0.105], [h + 0.02, y1 + 0.12], [h + 0.02, y1 + 0.14], [h + 0.1 * R, y1 + 0.2], [h + 0.125 * R, y1 + 0.24]], 40);
  s.paint(cap); const q = r + 0.14; s.box(x - q, y1 + 0.24, z - q, x + q, top, z + q, 'Y');
}
export function build() {
  const s = new Room(), M = roomMaterials(roomEnv({ box: [-4, 0, -4, 4, 6, 4], lamps: [[2, 3.5, 3, 9], [-3, 2, 2, 3]], ambK: 0.4 })); column(s, 0, 0, H.colR, H.top); return s.mesh(M.onyx, 'marble-column');
}
