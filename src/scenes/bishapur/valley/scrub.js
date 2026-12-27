// What grows wild on the slopes over the valley, each tree and large shrub where the satellite picture shows one: round dark evergreen-looking shrub trees of 3 to 6 m
// (mountain-from-below; which kind no source says: wild pistachio and mountain almond are usual at this height), and by rule between them the leafless green brooms of the
// mountain almond (view-out-plain, stairs-up: thin upright green twigs, no leaves in summer) and thorny cushions.
import { BufferAttribute, BufferGeometry, Color, Group, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { rng } from '../../../tex.js';
import { willowGeo, grove } from '../gorge/willow.js';
import { done } from '../gorge/impostor.js';
import { shrubs } from './plan.js';
import { stand } from './stand.js';
export const meta = {
  id: 'bishapur/valley-scrub', name: { fa: 'درختچه‌ها و بادام کوهی دامنه', en: 'Shrub trees and mountain almond of the slopes' }, kind: 'tree', place: 'bishapur', made: 'code',
  size: { w: 4.4, d: 4.4, h: 3.2 }, sources: ['places/bishapur/NOTES.md#the-valley-floor', 'mountain-from-below', 'view-out-plain', 'stairs-up', 'satellite picture z17'], budget: { tris: 600000 },
};
const shape = (k) => willowGeo(131 + k * 9, { size: 0.085, kind: k ? 1 : 0, twigs: 330, per: 9, stems: 7, low: 1 });
// a broom: many thin green twigs that fork, rising from one root
export function broom(seed, n = 85) {
  const r = rng(seed), P = [], C = [], N = [], I = []; const twig = (a, b, w, k) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, t = r() * 3.14, ux = Math.cos(t) * w, uz = Math.sin(t) * w, q = P.length / 3; for (const [p, s] of [[a, -1], [a, 1], [b, -0.5], [b, 0.5]]) { P.push(p[0] + ux * s, p[1], p[2] + uz * s); N.push(dx / l * 0.6, 0.7, dz / l * 0.6); C.push(...k); } I.push(q, q + 1, q + 2, q + 2, q + 1, q + 3); };
  for (let i = 0; i < n; i++) { const a = r() * 6.283, t = Math.pow(r(), 0.7), h = 0.5 + 0.5 * r() * (1 - 0.3 * t), wood = [0.17, 0.14, 0.1], g = 0.75 + 0.5 * r(), green = [0.15 * g, 0.175 * g, 0.085 * g], m = [Math.cos(a) * t * 0.28, h * 0.42, Math.sin(a) * t * 0.28]; twig([m[0] * 0.15, 0, m[2] * 0.15], m, 0.011, wood);
    for (let k = 0; k < 4; k++) { const b = a + (r() - 0.5) * 1.1, e = [m[0] + Math.cos(b) * t * 0.4 * r(), h * (0.75 + 0.3 * r()), m[2] + Math.sin(b) * t * 0.4 * r()]; twig(m, e, 0.0055, green); for (let q = 0; q < 2; q++) { const s = 0.3 + 0.5 * r(), p = m.map((v, j) => v + (e[j] - v) * s); twig(p, [p[0] + (r() - 0.5) * 0.2, p[1] + 0.12 + 0.18 * r(), p[2] + (r() - 0.5) * 0.2], 0.004, green); } } }
  // farther off: of k twigs one stays, k times as wide, so that as much of what lies behind is covered (../far/set-cells.js asks for these)
  const make = (k) => { const p = [], m = [], q = [], x = []; for (let t = 0, h = 0; t * 12 < P.length; t++) { h = (h + 0.618034) % 1; if (h * k >= 1) continue; const a = p.length / 3; for (const [i, j] of [[0, 1], [2, 3]]) for (const [u, v] of [[i, j], [j, i]]) for (let c = 0; c < 3; c++) { const e = P[(t * 4 + u) * 3 + c], f = P[(t * 4 + v) * 3 + c]; p.push((e + f) / 2 + (e - f) / 2 * k); } for (let i = t * 12; i < t * 12 + 12; i++) { m.push(N[i]); q.push(C[i]); } x.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(m), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(q), 3)); g.setIndex(x); return g; };
  const g = make(1); g.userData.lighter = () => [2, 4, 8, 16].map((k) => ({ g: make(k), size: 0.011 * k })); return g;
}
export function* steps({ far, land, free }) {
  const S = yield* stand({ far, name: 'valley-scrub', make: shape, wide: 1, tall: 1.55, col: [0.25, 0.235, 0.235], max: [150, 14000], reach: [32, 6000], dry: 0.35 }), all = [];
  let t = performance.now(); for (const [i, [x, z, r]] of shrubs().entries()) { if (!free(x, z, r)) continue; const a = (i * 0.618034) % 1, s = Math.min(3.6, (0.6 + r * 0.8) * (0.72 + 0.75 * ((a * 29) % 1))); all.push([x, z, s, a * 40, 0.8 + 0.75 * ((a * 17) % 1), land(x, z) - 0.05 * s]); if (performance.now() - t > 5) { yield; t = performance.now(); } }
  // the range across, S of the fields: thick with trees on both photos from the stair; laid out by rule, for the ground S of the road is not read off any picture
  const r = rng(404); for (let n = 0; n < 16000; n++) { const x = 1450 + 5550 * r(), z = -420 + 690 * r(), y = land(x, z), e = Math.hypot(land(x + 15, z) - y, land(x, z + 15) - y) / 15; if (e < (x < 4300 ? 0.2 : 0.07) || r() > 0.35 + e * 1.4) continue; const a = r(); all.push([x, z, 1.5 + 2 * r(), a * 40, 0.8 + 0.4 * a, y - 0.1]); if (performance.now() - t > 5) { yield; t = performance.now(); } }
  return { group: S.group, all, *set(x, z) { const L = []; for (let i = 0; i < all.length; i += 1500) L.push(all.slice(i, i + 1500)); yield* S.set(L, x, z); } };
}
export function build() { const G = new Group(), b = new InstancedMesh(broom(5), new MeshLambertMaterial({ vertexColors: true, side: 2 }), 1), o = new Object3D(); G.add(grove([[-1.6, 0, 0, 1.7, 3.1, 0.155, 0.185, 0.095]], { make: shape, name: 'valley-scrub' })); done(); o.position.set(2.2, 0, 0); o.scale.setScalar(1.5); o.updateMatrix(); b.setMatrixAt(0, o.matrix); b.setColorAt(0, new Color(1, 1, 1)); G.add(b); return G; }
