// The stone dado along the foot of the three wing fronts and the talar platforms: separate slabs with open joints, a
// little uneven in depth. Under each window two lozenge slabs flank one with the lying drop; every pier has a lobed
// niche; the talar front has plain blocks under its columns, drops between them and a projecting coping (r0112, r0482).
import { Group, Mesh, BoxGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { dadoSlab, slabUV } from '../materials/dado-slab.js';
import { WIDE, DOOR, FLOOR, EAST } from '../wing-layout.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/carved-dado', name: { fa: 'ازارهٔ سنگی حجاری‌شده', en: 'Carved stone dado' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: 5.3, d: .34, h: 1.1 },
  sources: ['inventory #28', 'r0215: a window bay in three slabs, about 1.2, 1.8 and 1.2 m', 'r0479: pier slabs beside the steps', 'r0112, r0482: the talar front and its coping'],
  budget: { tris: 4000 },
};
const wide = (u, half, k) => { const w = WIDE.w * k, side = w * .285; return [[u - w / 2, u - w / 2 + side, 'lozenge'], [u - w / 2 + side, u + w / 2 - side, 'boteh'], [u + w / 2 - side, u + w / 2, 'lozenge'],
  [u - half, u - w / 2, 'pier'], [u + w / 2, u + half, 'pier']]; };

// slabs of one range: [u0, u1, kind, out]; pier halves of neighbouring bays are joined into one slab
function slabs(wing) {
  const list = [], piers = [], gate = wing.gate?.half;
  const { talar: h, column: c } = wing, first = Math.min(...wing.bays.map((b) => Math.abs(b.u) - DOOR.w * b.k / 2));
  if (!gate) for (const s of [-1, 1]) { list.push([s * c - .42, s * c + .42, 'plain', .05]); const a = s * (c + .42), b = s * h; list.push([Math.min(a, b), Math.max(a, b), 'lozenge', 0]); piers.push([Math.min(s * h, s * first), Math.max(s * h, s * first)]); }
  if (!gate) list.push([-c + .42, 0, 'boteh', 0], [0, c - .42, 'boteh', 0]);
  for (const b of [...wing.bays, ...(wing.blind || [])]) {
    if (b.open) { const w = (b.kind === 'wide' ? WIDE : DOOR).w * b.k / 2; list.push([b.u - w, b.u - .63, 'lozenge', 0], [b.u + .63, b.u + w, 'lozenge', 0]); piers.push([b.u - b.half, b.u - w], [b.u + w, b.u + b.half]); continue; }
    // the east range: slabs beside the inner gate, none in the bath's own bay
    if (gate && b.s > 0 && b.j === 7) continue;
    if (gate && b.j === 0) { const w = WIDE.w * b.k / 2; list.push([-w, -gate, 'lozenge', 0], [gate, w, 'lozenge', 0]); piers.push([-b.half, -w], [w, b.half]); continue; }
    if (b.kind === 'wide') for (const [a, z, k] of wide(b.u, b.half, b.k)) k === 'pier' ? piers.push([a, z]) : list.push([a, z, k, 0]);
    else { const w = DOOR.w * b.k / 2; if (gate || (b.s !== undefined && b.j === undefined)) list.push([b.u - w, b.u, 'lozenge', 0], [b.u, b.u + w, 'lozenge', 0]);
      piers.push([b.u - b.half, b.u - w], [b.u + w, b.u + b.half]); }
  }
  piers.sort((p, q) => p[0] - q[0]);
  const joined = []; for (const p of piers) { const l = joined[joined.length - 1]; if (l && p[0] <= l[1] + .02) l[1] = Math.max(l[1], p[1]); else joined.push([...p]); }
  for (const [a, b] of joined) { const n = Math.max(1, Math.round((b - a) / 1.2)); for (let i = 0; i < n; i++) list.push([a + (b - a) * i / n, a + (b - a) * (i + 1) / n, 'arch', 0]); }
  return list;
}

export function build(ctx, wings = null) {
  const alone = !wings, r = rng(6121), geos = [], mat = dadoSlab();
  if (alone) wings = { west: null };
  const add = (range, u0, u1, y0, y1, kind, out) => {
    const w = u1 - u0 - .012, h = y1 - y0 - .006, jut = .035 + out + (r() - .5) * .014, d = .3 + jut, g = new BoxGeometry(w, h, d).translate(0, 0, jut - d / 2);
    const p = g.attributes.position, uv = g.attributes.uv, flip = r() < .5, tone = .93 + .12 * r(), col = [];
    for (let i = 0; i < uv.count; i++) {
      const f = p.getX(i) / w + .5, t = kind === 'arch' || kind === 'lozenge' || !flip ? f : 1 - f;
      uv.setXY(i, slabUV(Math.abs(p.getZ(i) - jut) < 1e-4 || kind === 'plain' ? kind : 'plain', t), Math.max(.01, Math.min(.99, (p.getY(i) + (y0 + y1) / 2) / FLOOR))); col.push(tone, tone * (.985 + .02 * r()), tone * .98);
    }
    g.setAttribute('color', new Float32BufferAttribute(col, 3));
    geos.push(g.applyMatrix4(basis(range, (u0 + u1) / 2, (y0 + y1) / 2)));
  };
  if (alone) { const o = { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }; for (const [a, b, k] of wide(0, 2.65, 1)) add(o, a, b, 0, FLOOR, k === 'pier' ? 'arch' : k, 0); }
  else for (const [k, wing] of Object.entries({ ...wings, east: EAST })) {
    const range = RANGES[k], h = wing.talar || 0;
    for (const [a, b, kind, out] of slabs(wing)) add(range, a, b, 0, h && Math.abs(a + b) / 2 < h ? FLOOR - .13 : FLOOR, kind, out);
    const n = h ? 5 : 0; for (let i = 0; i < n; i++) add(range, -h + 2 * h * i / n, -h + 2 * h * (i + 1) / n, FLOOR - .13, FLOOR + .006, 'plain', .06);
  }
  const root = new Group(); root.name = 'Carved dado';
  const m = new Mesh(mergeGeometries(geos), mat); m.name = 'dado slabs'; m.castShadow = m.receiveShadow = true; root.add(m);
  root.userData.applyColors = (col, n) => mat.userData.setNight(n);
  return root;
}
