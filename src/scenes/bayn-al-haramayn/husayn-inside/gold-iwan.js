// The gold iwan (ho06, ho78-ho82, ho91-ho93): a pointed arch edged by a thick twisted gold cable that stands on two urns, a green onyx foot, side walls of
// raised ten-pointed stars, a dark blue band round three sides (its text is not confirmed: a gilt stem runs there), a vault of rays over a
// folded net, a back wall of plates with vases, and a stalactite hood over the main door. Width, height and depth C, read on ho78 beside the front.
import { BufferGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, Vector2 } from 'three';
import { muqarnasHood } from '../../../lib/shrine/muqarnas.js';
import { archP, fit, join, plate, quads, rectP, ribbon, sweep } from './geo.js';
import * as door from './main-door.js';
import { make } from './mats.js';
import { BLK, UC } from './plan.js';

export const meta = { id: 'bayn-al-haramayn/inside-gold-iwan', name: { fa: 'ایوان طلا', en: 'Gold iwan' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 6.6, d: 4.5, h: 8 }, sources: ['refs ho06, ho78, ho79, ho80, ho81, ho82', 'NOTES.md#gold-iwan'], budget: { tris: 24000 } };

const W = 6.6, D = 3.6, FOOT = 3.0, B0 = 4.85, B1 = 5.35, APEX = 8.0;
// a cable of two strands along a flat line of points
function cable(pts, r) {
  const P = [], I = [], N = 14; let l = 0; const path = []; for (let i = 0; i < pts.length - 1; i++) { const d = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.ceil(d / 0.045)); for (let k = 0; k < n; k++) path.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k / n, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k / n]); } path.push(pts[pts.length - 1]);
  path.forEach(([x, y], i) => { const a = path[Math.max(0, i - 2)], b = path[Math.min(path.length - 1, i + 2)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / q, ny = (b[0] - a[0]) / q; if (i) l += Math.hypot(x - path[i - 1][0], y - path[i - 1][1]); for (let k = 0; k <= N; k++) { const t = k / N * 6.28318, R = r * (0.80 + 0.26 * Math.abs(Math.cos(t + l * 7))); P.push(x + nx * Math.cos(t) * R, y + ny * Math.cos(t) * R, Math.sin(t) * R); if (i && k) { const e = i * (N + 1) + k, f = e - N - 1; I.push(e - 1, e, f, e - 1, f, f - 1); } } });
  const g = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), hw = W / 2, add = (geo, mat, name = '') => { const m = new Mesh(Array.isArray(geo) ? join(geo) : geo, mat); m.name = name; m.userData.noCollide = true; g.add(m); return m; }; g.name = 'inside-gold-iwan'; g.position.set(UC, 0, BLK.back);
  const wall = (y0, y1, s, z = 0) => plate(rectP(0, D, y0, y1)).rotateY(s > 0 ? -Math.PI / 2 : Math.PI / 2).translate(s * (hw - z), 0, s > 0 ? -D : 0), two = (y0, y1, z) => [wall(y0, y1, 1, z), wall(y0, y1, -1, z)];
  const arch = archP(0, 3.0, FOOT, 3.55, 4.75, 12);
  add([...two(0, FOOT, 0.1), plate(rectP(-hw, hw, 0, FOOT), [[...rectP(-1.5, 1.5, 0.001, FOOT - 0.001)]], -D + 0.1), ...[-1, 1].flatMap((s) => [plate(rectP(0, 1.1, 0, FOOT)).rotateY(-s * Math.PI / 2).translate(s * 1.5, 0, s < 0 ? -D + 0.1 : -D - 1.0)]), ...[-1, 1].map((s) => plate(rectP(0, 0.18, 0, FOOT)).translate(s > 0 ? hw - 0.12 : -hw - 0.06, 0, 0.02))], M.onyx, 'foot');
  add(two(FOOT, B0, 0), M.goldStars, 'stars'); add([...two(B0, B1, 0.01), plate(rectP(-hw, hw, B0, B1), [], -D + 0.01)], M.vineGold, 'band'); yield;
  // the back wall: plates, two vases in arched panels
  const pan = [-1, 1].map((s) => archP(s * 2.4, 1.3, 3.1, 4.2, 4.72, 8)); add(plate(rectP(-hw, hw, FOOT, B0), [archP(0, 3.0, FOOT + 0.001, 3.55, 4.75, 12), ...pan], -D), M.goldPlates, 'back'); add(pan.map((p, i) => fit(plate(p, [], -D + 0.03), (i ? 2.4 : -2.4) - 0.65, 3.05, 1.3, 1.75)), M.goldVase, 'vases'); add(pan.map((p) => ribbon(p, 0.07, -0.02, -D + 0.05)), M.gold);
  // the vault: from the front arch back to a smaller one, folded into kites; under the small one the plain gilt field
  const C0 = archP(0, W, B1, B1, APEX, 11, 1.9).slice(1, -1), C1 = archP(0, 4.9, B1, B1, 7.2, 11, 1.9).slice(1, -1), R = 5, V = []; const pt = (r, i) => { const t = r / R, a = C0[i], b = C1[i], fold = (r > 0 && r < R ? ((r + i) % 2 ? 0.17 : -0.05) : 0), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, l = Math.hypot(x, y - B1) || 1; return [x * (1 + fold / l), y + (y - B1) * fold / l, -D * Math.pow(t, 0.9)]; };
  for (let r = 0; r < R; r++) for (let i = 0; i < C0.length - 1; i++) { const a = pt(r, i), b = pt(r, i + 1), c = pt(r + 1, i + 1), d = pt(r + 1, i); if ((r + i) % 2) V.push(...a, ...b, ...c, ...a, ...c, ...d); else V.push(...a, ...b, ...d, ...b, ...c, ...d); }
  const vt = quads(V, new Array(V.length / 3 * 2).fill(0)); add(vt, M.gold, 'vault'); add(plate([[-2.45, B1], ...C1, [2.45, B1]].reverse(), [], -D + 0.01), M.goldPlates, 'tympanum');
  // the rays from the lamp at the arch's head
  const rays = []; for (let i = 1; i < C0.length - 1; i++) { const a = [0, APEX - 0.32, -0.35], b = pt(4, i), n = [0, -0.02, 0]; const w = 0.035; rays.push(...a, b[0] - w, b[1] - 0.04, b[2], b[0] + w, b[1] - 0.04, b[2]); void n; } add(quads(rays, new Array(rays.length / 3 * 2).fill(0)), M.gold, 'rays');
  add([-1, 1].map((s) => quads([s * hw, B1, 0, s * 2.45, B1, -D, s * hw, B1, -D], [0, 0, 0, 0, 0, 0])), M.gold); yield;
  // the cable and its urns
  add(cable([[-hw - 0.02, FOOT + 0.5], ...archP(0, W + 0.04, FOOT + 0.5, 5.2, 8.04, 16).slice(1, -1), [hw + 0.02, FOOT + 0.5]], 0.17).translate(0, 0, 0.1), M.gold, 'cable'); add([-1, 1].map((s) => new LatheGeometry([[0.02, 0], [0.12, 0.03], [0.07, 0.1], [0.17, 0.2], [0.2, 0.32], [0.12, 0.44], [0.17, 0.52]].map(([r, y]) => new Vector2(r, y)), 16).translate(s * (hw + 0.02), FOOT, 0.1)), M.gold, 'urns');
  // the door's recess under a stalactite hood
  add([sweep(arch, -D, -D - 1), plate([...archP(0, 3.0, FOOT, 3.55, 4.75, 12)], [], -D - 1)], M.goldPlates, 'recess'); const hood = muqarnasHood({ W: 3.0, D: 0.95, zs: 3.45, zt: 4.78, start: 3.55, tiers: 5, cell: 0.3, phi: 6, psi: 3 }); hood.deleteAttribute('color'); add(hood.translate(0, 0, -D), M.gold, 'hood'); add(ribbon(arch, 0.12, 0.0, -D + 0.05), M.gold);
  const dr = yield* door.steps(ctx); dr.position.z = -D - 0.95; g.add(dr); return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
