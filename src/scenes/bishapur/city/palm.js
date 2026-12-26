// A date palm of the complete city's gardens: a slender trunk ringed with the stubs of cut fronds, a round head of long feathered
// fronds, the old ones hanging, bunches of dates below them. That palms stood in Bishapur in the 3rd century is an ASSUMPTION: they grow in the
// warm lowland of Fars, to which this valley belongs. Unit tree: 1 high to the crown's top, scaled evenly (trees.js plants it).
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial, DoubleSide } from 'three';
import { rng } from './plan.js';
export const meta = {
  id: 'bishapur/date-palm', name: { fa: 'نخل خرما', en: 'Date palm' },
  kind: 'tree', place: 'bishapur', made: 'code',
  size: { w: 5.6, d: 5.6, h: 8 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 5200 },
};
// light: a lighter one of the far palm (1: each piece of a frond flat instead of folded; 2: a frond of two pieces, the trunk of two), for ../far/set-cells.js, which asks for them by `lighter`
export function palmGeo(near, light = 0) {
  const R = rng(19), P = [], N = [], C = [], TOP = 0.8;
  const tri = (a, b, c, n, k) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { N.push(...n); C.push(...k); } }, two = (a, b, c, n, k) => { tri(a, b, c, n, k); tri(a, c, b, n.map((v, i) => (i === 1 ? v : v)), k); };
  // the trunk: a little bent, stepped by its leaf stubs (the leaf tint is green: these factors turn it to grey-brown)
  const seg = near ? 9 : 5, rows = near ? 22 : light > 1 ? 2 : 4, bend = (y) => [0.05 * y * y, 0.02 * Math.sin(y * 4)], rad = (y) => 0.022 - 0.005 * y + 0.012 * Math.max(0, 1 - y * 12);
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    const y0 = TOP * j / rows, y1 = TOP * (j + 1) / rows, at = (k, y, f) => { const a = (k + (j % 2) * 0.5) / seg * 6.2832, [bx, bz] = bend(y), r = rad(y) * f; return [Math.cos(a) * r + bx, y, Math.sin(a) * r + bz]; }, a = (i + 0.5 + (j % 2) * 0.5) / seg * 6.2832, n = [Math.cos(a), 0.1, Math.sin(a)], t = 0.75 + (light > 1 ? 0.25 : R() * 0.5), k = [1.35 * t, 0.98 * t, 1.5 * t];
    const A = at(i, y0, 0.92), B = at(i + 1, y0, 0.92), D = at(i, y1, near ? 1.16 : 1), E = at(i + 1, y1, near ? 1.16 : 1); tri(A, D, E, n, k); tri(A, E, B, n, k);
  }
  if (light > 1) for (let i = 0; i < 20; i++) R();   // (the same fronds as in the full one: chance numbers of the trunk's left-out rows)
  const [cx, cz] = bend(TOP), nf = near ? 34 : 22, sn = near ? 9 : light > 1 ? 2 : 4;
  for (let f = 0; f < nf; f++) {
    const q = f / nf, az = f * 2.39996 + R() * 0.3, up = 1.25 - q * 1.75 + (R() - 0.5) * 0.15, L = 0.33 + R() * 0.07, dry = q > 0.9, tone = (0.75 + R() * 0.45) * (1.12 - 0.35 * q), k = dry ? [2.0 * tone, 1.35 * tone, 1.5 * tone] : [tone, tone, tone * 0.95];
    const pt = (s) => { const a = up - s * s * (1.1 + 0.5 * q), h = L * s; return [cx + Math.cos(az) * h * Math.cos(up * 0.75) * (1 - 0.12 * s * s), TOP + 0.005 + h * Math.sin(a) * 0.85 + (up > 0.8 ? 0 : 0), cz + Math.sin(az) * h * Math.cos(up * 0.75) * (1 - 0.12 * s * s)]; }, side = [-Math.sin(az), 0, Math.cos(az)], out = [Math.cos(az) * 0.5, 0.8, Math.sin(az) * 0.5];
    for (let i = 0; i < sn; i++) {
      const s0 = i / sn, s1 = (i + 1) / sn, a = pt(s0), b = pt(s1), wd = (s) => 0.075 * Math.sin(Math.PI * Math.min(1, 0.12 + s * 0.8)) + 0.006;
      if (light) { const w0 = wd(s0) * 0.42, w1 = i === sn - 1 ? 0.002 : wd(s1) * 0.42, m = light > 1 && i ? 1.25 : 1, at = (p, w, g) => p.map((v, e) => v + side[e] * g * w * m - (e === 1 ? w * 0.22 : 0)), a1 = at(a, w0, -1), a2 = at(a, w0, 1), b1 = at(b, w1, -1), b2 = at(b, w1, 1); two(a1, b1, b2, out, k); two(a1, b2, a2, out, k); continue; }
      if (!near) { for (const g of [-1, 1]) { const w0 = wd(s0) * 0.42, w1 = i === sn - 1 ? 0.002 : wd(s1) * 0.42, a2 = a.map((v, e) => v + side[e] * g * w0 - (e === 1 ? w0 * 0.45 : 0)), b2 = b.map((v, e) => v + side[e] * g * w1 - (e === 1 ? w1 * 0.45 : 0)); two(a, b, b2, out, k); two(a, b2, a2, out, k); } continue; }
      two(a, b, b.map((v, e) => v + side[e] * 0.0035), out, k.map((v) => v * 1.25));
      for (const g of [-1, 1]) for (let l = 0; l < 3; l++) { const s = s0 + (l + 0.5) / 3 / sn, c = pt(s), d = pt(Math.min(1, s + 0.035)), w = wd(s) * (0.85 + R() * 0.3), tip = c.map((v, e) => v + side[e] * g * w + (d[e] - c[e]) * 2.6 - (e === 1 ? w * (0.35 + R() * 0.3) : 0)), t = 0.8 + R() * 0.4; two(c, d, tip, out, k.map((v) => v * t)); }
    }
  }
  if (near) for (let b = 0; b < 5; b++) { const a = b * 1.31, x = cx + Math.cos(a) * 0.045, z = cz + Math.sin(a) * 0.045; for (let i = 0; i < 26; i++) { const u = R() * 6.28, h = R(), r = 0.018 * Math.sin(Math.PI * Math.min(1, 0.2 + h * 0.75)), p = [x + Math.cos(u) * r, TOP - 0.02 - h * 0.075, z + Math.sin(u) * r], s = 0.006, n = [Math.cos(u), 0, Math.sin(u)]; tri([p[0] - n[2] * s, p[1], p[2] + n[0] * s], [p[0], p[1] + s * 1.5, p[2]], [p[0] + n[2] * s, p[1], p[2] - n[0] * s], n, [2.3, 0.95, 0.7]); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3));
  if (!near && !light) g.userData.lighter = () => [[1, 0.012], [2, 0.042]].map(([l, size]) => ({ g: palmGeo(false, l), size })); return g;   // (how far a frond strays from the folded one, at height 1: measured)
}
export function build() { const m = new Mesh(palmGeo(true), new MeshStandardMaterial({ color: 0x59633a, vertexColors: true, roughness: 0.9, side: DoubleSide })); m.scale.setScalar(8); return m; }
