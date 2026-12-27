// Pomegranates of 1891, before the mansion (kitlv-81838): old crooked stems that lie half over, from them a grey tangle of bare arching twigs, as in the
// print's winter; hardly a leaf is left.
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { Mould, rgb } from './geom.js';
import { Crown } from './leaf.js';
import { treePart } from './forest.js';
import { shared } from './context.js';

export const meta = {
  id: 'bagh-e-nazar/pomegranate', name: { fa: 'درخت انار', en: 'Pomegranate' }, kind: 'tree', place: 'bagh-e-nazar', made: 'code',
  size: { w: 3.6, d: 3.6, h: 3.4 }, sources: ['places/bagh-e-nazar/NOTES.md#the-mansion-kushk-photographed-for-a-print-of-1891-kitlv-81838'], budget: { tris: 60000 },
};
// a branch: a line of short pieces, each turned 10 to 25 degrees from the last, mostly on in the same slow curve, now and then back; `sink` bends it over
function line(r, p, d, l, w, n, { sink = 0, end = 0.45, bend = 1 } = {}) {
  const P = [[p.x, p.y, p.z, w]], q = p.clone(), v = d.clone(), axis = new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(v).normalize(), side = new Vector3();
  for (let i = 1; i <= n; i++) {
    if (r() < 0.38) axis.negate(); side.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(v).normalize(); axis.lerp(side, 0.45).normalize();
    v.applyAxisAngle(axis, (0.17 + 0.27 * r()) * bend); v.y -= sink * (0.4 + i / n); v.normalize(); q.addScaledVector(v, l / n * (0.75 + 0.5 * r())); if (q.y < 0.06) { q.y = 0.06; v.y = Math.abs(v.y) + 0.1; }
    const t = i / n; P.push([q.x, q.y, q.z, w * (1 - (1 - end) * t) * (n > 4 && i < n ? 0.92 + 0.26 * r() * r() : 1)]);
  }
  return P;
}
// a tree: limbs, on them boughs, shoots, twigs and last the finest twigs, 2 to 4 mm thick, that make the grey haze of the print (kitlv-81838)
const NEXT = [0, 4, 4, 4, 4], PIECES = [3, 6, 5, 7, 8], SINK = [0.02, 0.05, 0.07, 0.055, 0.04];
// a twig as a flat strip, turned any way round its line: a third of a tube's triangles; far off nobody can tell
const e0 = new Vector3(), e1 = new Vector3(), e2 = new Vector3();
function strip(C, P, col, q) {
  const b = C.p.length / 3, N = P.length; e0.set(P[N - 1][0] - P[0][0], P[N - 1][1] - P[0][1], P[N - 1][2] - P[0][2]).normalize(); e1.set(q() - 0.5, q() - 0.5, q() - 0.5).cross(e0).normalize(); e2.crossVectors(e0, e1); if (e2.y < 0) { e2.negate(); e1.negate(); }
  P.forEach(([x, y, z, w], i) => { for (const k of [-1, 1]) { C.p.push(x + e1.x * w * k, y + e1.y * w * k, z + e1.z * w * k); C.n.push((e2.x * 0.8 + e1.x * k * 0.5) * 127, (e2.y * 0.8 + e1.y * k * 0.5) * 127, (e2.z * 0.8 + e1.z * k * 0.5) * 127); C.u.push(1.6, 0.5); C.c.push(col[0] * 255, col[1] * 255, col[2] * 255); } if (i) { const a = b + i * 2; C.i.push(a - 2, a - 1, a + 1, a - 2, a + 1, a); } });
}
// a thin shoot of three sides, written straight into the mould: thousands are made while the scene opens
const C3 = [1, -0.5, -0.5, 1], S3 = [0, 0.866, -0.866, 0];
function shoot(M, P, k) {
  const b = M.p.length / 3, N = P.length; let l = 0;
  for (let j = 0; j < N; j++) {
    const q = P[j], a = P[Math.min(N - 1, j + 1)], o = P[Math.max(0, j - 1)]; let x = a[0] - o[0], y = a[1] - o[1], z = a[2] - o[2], m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m;
    let ux = Math.abs(y) > 0.9 ? 1 - x * x : z, uy = Math.abs(y) > 0.9 ? -x * y : 0, uz = Math.abs(y) > 0.9 ? -x * z : -x; m = Math.hypot(ux, uy, uz) || 1; ux /= m; uy /= m; uz /= m; const vx = uy * z - uz * y, vy = uz * x - ux * z, vz = ux * y - uy * x; if (j) l += Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]);
    for (let i = 0; i < 4; i++) { const nx = ux * C3[i] + vx * S3[i], ny = uy * C3[i] + vy * S3[i], nz = uz * C3[i] + vz * S3[i]; M.p.push(q[0] + nx * q[3], q[1] + ny * q[3], q[2] + nz * q[3]); M.n.push(nx, ny, nz); M.u.push(i / 3, l); M.c.push(k[0], k[1], k[2]); }
    if (j) for (let i = 0; i < 3; i++) { const e = b + (j - 1) * 4 + i; M.i.push(e, e + 4, e + 5, e, e + 5, e + 1); }
  }
}
function tree(seed, lying, { up = 1.3, n: many = 5, l: len = 1.35, w: thick = 0.026 } = {}) {
  const r = rng(seed), twigs = [], V = (k) => new Vector3((r() - 0.5) * k, (r() - 0.5) * k, (r() - 0.5) * k);
  const grow = (p, d, l, w, n, from = -1) => {
    const P = line(r, p, d, l, w, PIECES[n], { sink: SINK[n], bend: n === 4 ? 0.85 : n < 2 ? 1.6 : 1.12 }); const me = twigs.push({ n, pts: P, from }) - 1; if (!n) return;
    const m = NEXT[n] + (r() < 0.4 ? 1 : 0); for (let i = 0; i < m; i++) { const k = Math.min(P.length - 1, 1 + Math.floor((0.12 + 0.88 * (i + r()) / m) * (P.length - 1))), t = P[k], e = P[k - 1], u = new Vector3(t[0] - e[0], t[1] - e[1], t[2] - e[2]).normalize(), o = V(2).cross(u).normalize(); u.multiplyScalar(0.62).addScaledVector(o, 0.62 + 0.3 * r()).add(new Vector3(0, 0.26, 0)).normalize(); grow(new Vector3(t[0], t[1], t[2]), u, l * (n === 1 ? 0.62 + 0.4 * r() : 0.48 + 0.3 * r()), t[3] * (n > 2 ? 0.58 : 0.52), n - 1, me); }
  };
  for (let k = 0; k < many; k++) { const a = k * 6.5 / many + r(), low = k < lying; grow(new Vector3(Math.cos(a) * 0.12, -0.1, Math.sin(a) * 0.12), new Vector3(Math.cos(a), low ? 0.42 : up, Math.sin(a)).normalize(), (len + r() * 0.7) * (low ? 1.05 : 0.82 + 0.4 * r()), low ? 0.036 : thick, 4); }
  // near: every twig in its bends; from 7 m on the finest are fewer, straighter and a little thicker, so that the haze stays as dense and does not glitter
  const TWIG = [0.27, 0.235, 0.185], THIN = [[0.0014, 0.002, 0.003], [0.0040, 0.0043, 0.0042], [0.0088, 0.0088, 0.0086], [0.0150, 0.0145, 0.0125]], KEEP = [[0.75, 0.85], [0.3, 0.8], [0.31, 0.28], [0.19, 0.27]], COL = ['#dcd8d1', '#d6d1c9', '#cbc5bb', '#c6c0b6', '#c9c4bb'], COL3 = COL.map((c) => rgb(c));
  const level = (L) => { const q = rng(seed + 1), W = new Mould(), C = new Crown('diamond'); const kept = new Uint8Array(twigs.length).fill(1); for (const [i, { n, pts, from }] of twigs.entries()) { if (n < 2 && (!kept[from] || q() > KEEP[L][n])) { kept[i] = 0; continue; } const skip = L === 0 ? 1 : n > 2 ? L : L === 1 ? (n > 1 ? 1 : 2) : n > 1 ? 2 : n && L === 2 ? 3 : 9, P = pts.filter((_, i) => i % skip === 0 || i === pts.length - 1).map(([x, y, z, w]) => [x, y, z, Math.max(THIN[L][Math.min(2, n)], w)]); if (n < Math.min(3, L + 1)) strip(C, P, TWIG.map((v) => v * (0.8 + 0.4 * q())), q); else if (n < 3) shoot(W, P, COL3[n]); else W.tube(P, [7, 5, 4, 3][L], COL[n]); if (n === 1 && L < 3 && q() < 0.05) { const e = pts[pts.length - 1]; for (let i = 0; i < 2; i++) C.leaf(new Vector3(e[0], e[1], e[2]), V(1), new Vector3(0, 1, 0.2), 0.05 * (1 + L), 0.018 * (1 + L), [0.27, 0.2, 0.08], 0.4); } } return { leaf: C.geometry(), wood: W.geometry() }; };
  // the nearest level, more than half of the work, is made when somebody first comes that near (forest.js asks for it), so that opening the scene does not wait for it
  const leaf = new BufferGeometry(), wood = new BufferGeometry(), none = () => new BufferAttribute(new Float32Array(9), 3); for (const g of [leaf, wood]) { g.setAttribute('position', none()); g.setAttribute('normal', none()); g.setAttribute('color', none()); g.setAttribute('uv', new BufferAttribute(new Float32Array(6), 2)); g.setIndex([0, 1, 2]); g.userData.make = () => { const f = level(0); for (const [to, from] of [[leaf, f.leaf], [wood, f.wood]]) { for (const k of ['position', 'normal', 'uv', 'color']) to.setAttribute(k, from.attributes[k]); to.setIndex(from.index); delete to.userData.make; } }; }
  const lods = [{ leaf, wood }, level(1), level(2), level(3)];
  return { lods, full: true, r: 2.4, y: 1.6, foot: 0.3 };
}
// the last form is the old shrub close to the photographer: few limbs, as thick as an arm, that rise aslant, fork and arch over
export const OLD_FORM = 5;
export const kinds = () => { const a = tree(1001, 1), b = tree(1019, 2); return [a, b, a, tree(1049, 0, { up: 2.9, n: 7, l: 1.5 }), tree(1061, 3, { up: 0.8, n: 6, l: 0.95 }), tree(1213, 0, { up: 1.0, n: 4, l: 2.0, w: 0.045 })]; };   // the third form is the first again, turned and sized otherwise
export const looks = { leaf: { gloss: 0, through: 0, under: 0, near: 0.6 }, bark: 'eucalyptus', dry: [1.17, 1.0, 0.79], sway: 0.12, flutter: 0.01, dist: [5.5, 11, 24], above: 0.3 };
export function build(ctx) { const K = kinds(); for (const k of K) k.lods[0].wood.userData.make?.(); return treePart(shared(ctx), { kinds: K, looks }); }
