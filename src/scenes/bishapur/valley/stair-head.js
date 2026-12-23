// The turns of the stair up to the cave as stairs-up shows them: large slabs of pale stone laid in rows with worn edges and mortar in the joints, on a low rubble plinth, in
// place of the plain round slab the stair was first given; with the big leaning rock beside the upper turn. The stair itself is shapur-cave/stair.js. Today only.
import { BufferAttribute, BoxGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { STAIR } from '../../shapur-cave/plan.js';
import { profile } from '../../shapur-cave/stair.js';
import { stone } from './scree.js';
export const meta = {
  id: 'bishapur/cave-stair-landings', name: { fa: 'پاگردهای سنگ‌فرش پلکان غار', en: 'Paved landings of the cave stair' }, kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 3.2, d: 3.2, h: 0.7 }, sources: ['stairs-up', 'view-out-plain', 'places/shapur-cave/NOTES.md#climb'], budget: { tris: 80000 },
};
const tint = (g, v) => { const n = g.attributes.position.count, C = new Float32Array(n * 3), c = g.attributes.color; for (let i = 0; i < n; i++) C.set(v.map((q, k) => q * (c ? c.array[i * 3 + k] : 1)), i * 3); g.setAttribute('color', new BufferAttribute(C, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
export function make({ mat, slope }) {      // in the cave's own frame
  const P = profile(), L = [], r = rng(1958), put = (w, h, d, x, y, z, a, v) => { const g = new BoxGeometry(w, h, d, 3, 1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setY(i, p.getY(i) - (Math.abs(p.getX(i)) > w * 0.45 || Math.abs(p.getZ(i)) > d * 0.45 ? 0.012 : 0) + (r() - 0.5) * 0.007); g.rotateY(a); g.translate(x, y, z); L.push(tint(g, v)); };
  for (let i = 1; i < STAIR.length - 1; i++) { const [x, y, z] = P.at(P.d[i]), [a, b] = STAIR[i - 1], [u, v] = STAIR[i + 1], t = Math.atan2(u - a, v - b), C = Math.cos(t), S = Math.sin(t), W = 3.1, D = 3.0, at = (p, q) => [x + p * C + q * S, z - p * S + q * C];
    put(W - 0.1, 0.5, D - 0.1, x, y - 0.27, z, t, [0.62, 0.55, 0.45]); let q = -D / 2; while (q < D / 2 - 0.1) { const d = Math.min(0.42 + 0.22 * r(), D / 2 - q); let p = -W / 2; while (p < W / 2 - 0.1) { let w = 0.5 + 0.55 * r(); if (W / 2 - p - w < 0.3) w = W / 2 - p; const [cx, cz] = at(p + w / 2, q + d / 2), k = 1.18 + 0.34 * r(); put(w - 0.022, 0.12, d - 0.022, cx, y + 0.004, cz, t, [k * 1.02, k, k * 0.94]); p += w; } q += d; }
    // rubble below it on the valley's side, down to the slope
    for (let e = -W / 2; e < W / 2; e += 0.5) for (const s of [-1, 1]) for (let h = 0; h < 4; h++) { const [cx, cz] = at(e + 0.25 + (r() - 0.5) * 0.1, s * (D / 2 - 0.12)), yy = y - 0.25 - h * 0.34, g = slope(cx, cz); if (g != null && yy < g - 0.25) break; const o = stone(3 + Math.floor(r() * 5), 1); o.scale(0.29, 0.22, 0.24); o.rotateY(r() * 6); o.translate(cx, yy, cz); L.push(tint(o, [0.95, 0.92, 0.86])); } }
  // the rock with a flat face beside the upper turn (stairs-up, view-out-plain): some 2.6 m long, orange-buff
  const [bx, bz] = [24.6, 25.4], g = slope(bx, bz); if (g != null) { const o = stone(17, 7); o.scale(1.35, 1.25, 1.0); o.rotateZ(0.35); o.rotateY(0.5); o.translate(bx, g + 0.55, bz); L.push(tint(o, [1.12, 0.94, 0.72])); }
  const m = new Mesh(mergeGeometries(L.map((q) => { for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'color'].includes(k)) q.deleteAttribute(k); return q; })), mat); m.name = 'stair-landings'; m.castShadow = m.receiveShadow = true; const G = new Group(); G.add(m); return G;
}
export function build(ctx) { return make({ mat: ctx?.stone, slope: () => null }); }
