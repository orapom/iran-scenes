// The four stone columns of the warm room: a twisted fluted shaft on a carved octagonal foot, under a big square muqarnas
// capital in five rows of small prismatic cells (r0057, r0015, r0005, r0069).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, CylinderGeometry } from 'three';
import { limewash } from '../materials/limewash.js';
import { texture } from '../materials/canvas.js';
import { merge } from './window-kit.js';

export const meta = {
  id: 'arg-karim-khan/bath-column', name: { fa: 'ستون مارپیچ گرمخانه', en: 'Warm room column' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: .74, d: .74, h: 2.24 },
  sources: ['inventory #52: r0057 (capital, close), r0015, r0005 (proportions: capital a quarter of the height), r0069 (foot)'], budget: { tris: 9000 },
};
export const BATH_COLUMNS = [11.65, 16.95].flatMap((u) => [4.35, 8.1].map((v) => [-u, 46.8 + v])), BATH_FLOOR = -.9;
const H = 2.24, CAP = .6, FOOT = .22;
function shaft() {
  const F = 12, N = F * 6, pos = [], uv = [], col = [], rows = 26, y0 = FOOT, y1 = H - CAP + .02, P = (i, j) => { const t = j / rows, a = i / N * Math.PI * 2, w = a + t * 3.4, r = .225 - .035 * t - .03 * (1 - Math.pow(Math.abs(Math.sin(a * F / 2)), .7)); return [r * Math.cos(w), y0 + (y1 - y0) * t, r * Math.sin(w), w / 6.283, t]; };
  for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const p = P(i + a, j + b); pos.push(p[0], p[1], p[2]); uv.push(p[3] * 2, p[4]); const c = .5 + .55 * Math.pow(Math.abs(Math.sin((i + a) / N * Math.PI * F)), .8); col.push(c, c, c); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
// rows of little niches on a square plan, each row standing out over the one below; every cell is a two-faced prism whose
// lower edge is a point
function capital() {
  const pos = [], uv = [], col = [], R = 5, rowH = (CAP - .07) / R, tri = (...p) => { for (const q of p) { pos.push(q[0], q[1], q[2]); uv.push(q[0] * 1.5 + q[2], q[1]); const c = q[3]; col.push(c, c * .97, c * .93); } };
  for (let j = 0; j < R; j++) {
    const a = .2 + (.35 - .2) * (j + 1) / R, y = H - CAP + j * rowH, prev = .2 + (.35 - .2) * j / R, n = 6;
    for (let s = 0; s < 4; s++) { const c = [1, 0, -1, 0][s], d = [0, 1, 0, -1][s], at = (x, yy, z, tone) => [x * c - z * d, yy, x * d + z * c, tone];
      const w = 2 * a / n; for (let i = 0; i < n; i++) { const x0 = -a + i * w, x1 = x0 + w, xm = x0 + w / 2, dent = .028;
        const TL = at(x0, y + rowH, a, 1.1), TR = at(x1, y + rowH, a, 1.1), TM = at(xm, y + rowH, a - dent, .62), BL = at(x0, y + rowH * .32, a, 1.2), BR = at(x1, y + rowH * .32, a, 1.2), BM = at(xm, y + rowH * .5, a - dent, .5), PL = at(x0, y, prev - .012, .3), PR = at(x1, y, prev - .012, .3);
        tri(BL, BM, TM); tri(BL, TM, TL); tri(BM, BR, TR); tri(BM, TR, TM); tri(PL, PR, BR); tri(PL, BR, BM); tri(PL, BM, BL); } }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals(); return g;
}
export function columnGeometry() {
  const slab = new CylinderGeometry(.5, .5, .07, 4, 1).rotateY(Math.PI / 4).translate(0, H - .035, 0), foot = new CylinderGeometry(.25, .29, FOOT, 8).translate(0, FOOT / 2, 0), ring = new CylinderGeometry(.235, .25, .05, 16).translate(0, FOOT + .02, 0);
  const plain = (g) => { g = g.toNonIndexed(); g.setAttribute('color', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(.95), 3)); return g; };
  return merge([shaft(), capital(), plain(slab), plain(foot), plain(ring)], true);
}
export function build(ctx, at = null, M = {}) {
  const root = new Group(); root.name = 'Warm room columns'; const g = columnGeometry();
  const raw = new MeshStandardMaterial({ map: texture(limewash([196, 180, 160], 1.4)), roughness: .75, side: 2, vertexColors: true }), mat = M.finish ? M.finish('bathStone', raw) : raw;
  const m = new Mesh(merge((at || [[0, 0]]).map(([x, z]) => g.clone().translate(x, at ? BATH_FLOOR : 0, z)), true), mat); m.name = 'warm room columns'; m.castShadow = m.receiveShadow = true; root.add(m); return root;
}
