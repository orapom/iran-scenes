// The gilded capital of the hall's columns (p2-raw06, p2-raw07, p2-ott04): a beaded ring, a bell wrapped in two rows of curling leaves, over it a dark red member with a
// gilded scroll at each corner and a flower on each side, a hollow-sided abacus with a cut gilt edge. Leaves and scrolls are real shapes, not a drawing.
import { BufferGeometry, BufferAttribute, TubeGeometry, CatmullRomCurve3, Vector3, Shape, SphereGeometry, Mesh, TorusGeometry } from 'three';
import { O, tag, shade, oldSurface } from './surface.js';
import { at, box, lathe, merge, extrude } from '../kit.js';
export const meta = {
  id: 'prophets-mosque/old-capital', name: { fa: 'سرستون زرین', en: 'Gilded capital' }, kind: 'building-part', place: 'prophets-mosque', made: 'code', size: { w: 1.16, d: 1.16, h: 0.95 },
  sources: ['places/prophets-mosque/NOTES.md#old-columns'], budget: { tris: 9000 },
};
export const CAP = { y0: 4.72, y1: 5.7 };
// a leaf that climbs the bell and rolls over at its tip: a ridged, lobed strip; w wide, from y0 up h, r(y) the bell
function leaf(w, y0, h, r, curl, nu = 7, nv = 9) {
  const v = [], id = [], uv = [];
  for (let j = 0; j <= nv; j++) { const t = j / nv, over = Math.max(0, (t - 0.72) / 0.28), y = y0 + h * (t < 0.72 ? t / 0.72 * 0.86 : 0.86 + 0.14 * Math.sin(over * Math.PI * 0.75)), out = r(Math.min(1, t * 1.05)) + 0.012 + curl * (over * over + t * 0.12), W = w * (0.62 + 0.5 * Math.sin(Math.min(1, t * 1.02) * Math.PI * 0.62)) * (t > 0.86 ? 1 - (t - 0.86) * 3.6 : 1) * (1 + 0.10 * Math.sin(t * Math.PI * 7));
    for (let i = 0; i <= nu; i++) { const s = i / nu * 2 - 1, rib = 0.020 * (1 - Math.abs(s)) + 0.007 * Math.cos(s * Math.PI * 3), a = s * W / 2 / out; v.push(Math.sin(a) * (out + rib), y - 0.018 * s * s, Math.cos(a) * (out + rib)); uv.push(i / nu, t); } }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setIndex(id); g.computeVertexNormals(); return tag(g, O.GOLD);
}
function volute() {   // one corner scroll, in the plane x = radius outwards, y up; two of them face the two sides
  const P = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = -0.5 + t * 13.2, q = 0.112 * (1 - t * 0.86); P.push(new Vector3(0.60 - Math.cos(a) * q, 5.37 + Math.sin(a) * q, 0)); } P.unshift(new Vector3(0.36, 5.17, 0), new Vector3(0.44, 5.26, 0));
  return merge([-1, 1].map((s) => at(merge([tag(new TubeGeometry(new CatmullRomCurve3(P), 44, 0.021, 5), O.GOLD), at(tag(new SphereGeometry(0.03, 8, 6), O.GOLD), 0.60, 5.37, 0)]), 0, 0, s * 0.045)));
}
const abacus = (R, d, y, k) => { const s = new Shape(), q = R * 0.80; s.moveTo(-R, -q); for (const [a, b, c, e, f, g] of [[-q, -R, 0, -R * 0.82, q, -R], [R, -q, R * 0.82, 0, R, q], [q, R, 0, R * 0.82, -q, R], [-R, q, -R * 0.82, 0, -R, -q]]) { s.lineTo(a, b); s.quadraticCurveTo(c, e, f, g); } const g = extrude(s, d, k, 5); g.rotateX(-Math.PI / 2); return at(g, 0, y, 0); };
const bell = (t) => 0.335 + 0.05 * t + 0.09 * t * t;
export function capital(fine, far = false) {   // far: for 24 m and more
  const G = [];
  if (fine) {
    G.push(lathe([[0.34, 4.70], [0.385, 4.725], [0.39, 4.75], [0.35, 4.775], [0.372, 4.79], [0.372, 4.805], [0.335, 4.82]], 28, O.GOLD));
    G.push(shade(lathe([[0.332, 4.82], [0.34, 4.95], [0.38, 5.1], [0.43, 5.2], [0.47, 5.25]], 28, O.BROWN), () => 0.35));
    for (let i = 0; i < 8; i++) G.push(at(leaf(0.245, 4.82, 0.40, bell, 0.10), 0, 0, 0, i * Math.PI / 4), at(leaf(0.20, 4.80, 0.27, (t) => bell(t * 0.6) + 0.016, 0.075), 0, 0, 0, (i + 0.5) * Math.PI / 4));
    G.push(lathe([[0.45, 5.235], [0.485, 5.25], [0.485, 5.275], [0.46, 5.29]], 28, O.GOLD), shade(lathe([[0.44, 5.28], [0.50, 5.36], [0.52, 5.46], [0.53, 5.49]], 28, O.BROWN), (x, y) => (5.5 - y) * 0.8));
    for (let i = 0; i < 4; i++) { G.push(at(volute(), 0, 0, 0, Math.PI / 4 + i * Math.PI / 2)); const f = []; for (let j = 0; j < 7; j++) { const a = j / 7 * 6.2832, s = new SphereGeometry(0.03, 6, 5); s.scale(1, 1, 0.5); f.push(tag(at(s, Math.cos(a) * 0.042, 5.40 + Math.sin(a) * 0.042, 0.545), O.GOLD)); } f.push(tag(at(new SphereGeometry(0.026, 7, 6), 0, 5.40, 0.56), O.GOLD)); G.push(at(merge(f), 0, 0, 0, i * Math.PI / 2)); }
    G.push(abacus(0.56, 0.035, 5.485, O.GOLD), abacus(0.58, 0.085, 5.52, O.BROWN), abacus(0.605, 0.03, 5.60, O.GOLD)); for (let s = 0; s < 4; s++) for (let i = -5; i <= 5; i++) G.push(at(box(0.05, 0.06, 0.03, i * 0.08, 5.565, 0.505 + 0.0032 * i * i * 0.9, O.GOLD), 0, 0, 0, s * Math.PI / 2));
  } else if (far) G.push(lathe([[0.36, 4.70], [0.35, 4.81], [0.44, 5.14], [0.53, 5.21], [0.47, 5.25]], 8, O.GOLD), lathe([[0.46, 5.25], [0.54, 5.49]], 8, O.BROWN), abacus(0.60, 0.13, 5.49, O.GOLD));
  else G.push(lathe([[0.36, 4.70], [0.385, 4.75], [0.34, 4.81]], 12, O.GOLD), lathe([[0.345, 4.81], [0.40, 5.02], [0.44, 5.14], [0.53, 5.21], [0.47, 5.24]], 12, O.GOLD), lathe([[0.46, 5.25], [0.53, 5.46], [0.54, 5.49]], 12, O.BROWN), abacus(0.60, 0.13, 5.49, O.GOLD), ...[0, 1, 2, 3].map((i) => at(tag(new TorusGeometry(0.07, 0.035, 4, 8), O.GOLD), Math.SQRT1_2 * 0.62 * (i % 2 ? 1 : -1), 5.37, Math.SQRT1_2 * 0.62 * (i > 1 ? 1 : -1), Math.PI / 4 * (i === 0 || i === 3 ? -1 : 1))));
  // the rose pier over it, from which the arches spring
  G.push(shade(box(0.94, 0.09, 0.94, 0, 5.67, 0, O.PINK), (x, y) => (y < 5.65 ? 0.35 : 0)));
  return merge(G);
}
// alone
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(at(capital(true), 0, -4.6, 0), oldSurface(U))); }
