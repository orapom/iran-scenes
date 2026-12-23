// The great chandelier (p2-raw06, p2-raw07): a gilded dome with a leafy edge, under it a cylinder of cut glass in gilt bars, a broad gilt ring with a scalloped rim, a bowl of painted
// white glass, and round it eight curved arms, each with a small gilt cap and a painted lamp ending in a blue knob. Origin: the ring; the rod goes up.
import { TubeGeometry, CatmullRomCurve3, Vector3, SphereGeometry } from 'three';
import { O, tag, oldSurface, dress } from './surface.js';
import { at, lathe, merge } from '../kit.js';
import { crown } from './column.js';
export const meta = {
  id: 'prophets-mosque/old-chandelier', name: { fa: 'چلچراغ بزرگ', en: 'The great chandelier' }, kind: 'prop', place: 'prophets-mosque', made: 'code', size: { w: 1.9, d: 1.9, h: 2.4 },
  sources: ['places/prophets-mosque/NOTES.md#old-lamps'], budget: { tris: 9000 },
};
const glass = (P, seg, upper) => { const g = lathe(P, seg, O.ENAMEL), u = g.attributes.uv, p = g.attributes.position, y0 = P[0][1], y1 = P[P.length - 1][1]; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i), (upper ? 0.5 : 0) + 0.5 * (p.getY(i) - Math.min(y0, y1)) / Math.abs(y1 - y0)); return g; };
export const lampGlass = (r, h, seg, y = 0) => glass([[r * 0.55, y], [r * 0.95, y + h * 0.2], [r, y + h * 0.4], [r * 0.96, y + h * 0.75], [r, y + h]], seg, true);
export const knob = (r, y, s = 8) => tag(at(new SphereGeometry(r, s, 6), 0, y, 0), O.BLUE);
// from 22 m on: the same outline in a few hundred triangles
function afar() {
  const G = [lathe([[0.012, 3.6], [0.012, 1.62]], 3, O.GOLD), lathe([[0.03, 1.66], [0.10, 1.58], [0.235, 1.38], [0.27, 1.18], [0.21, 1.12]], 7, O.GOLD), lathe([[0.205, 1.14], [0.205, 0.16]], 7, O.CRYSTAL), lathe([[0.21, 0.18], [0.37, 0.10], [0.47, -0.02], [0.37, -0.11]], 8, O.GOLD), glass([[0.03, -0.42], [0.26, -0.32], [0.37, -0.10]], 8, false)];
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, y = i % 2 ? 0.12 : 0; G.push(at(merge([tag(new TubeGeometry(new CatmullRomCurve3([[0.42, 0], [0.62, 0.3], [0.60, 0.72 + y], [0.80, 0.62 + y]].map(([u, v]) => new Vector3(u, v, 0))), 4, 0.018, 3), O.GOLD), at(lathe([[0.02, 0.66], [0.085, 0.57], [0.11, 0.15]], 4, O.GOLD), 0.80, y, 0), at(lampGlass(0.108, 0.30, 5), 0.80, y - 0.15, 0)]), 0, 0, 0, a)); }
  return merge(G);
}
export function chandelier(fine, far = false) {
  if (far) return afar();
  const s = fine ? 24 : 10, G = [];
  G.push(lathe([[0.012, 3.6], [0.012, 1.62]], 5, O.GOLD), lathe([[0.005, 1.72], [0.05, 1.68], [0.03, 1.62], [0.10, 1.58], [0.19, 1.50], [0.235, 1.38], [0.24, 1.24], [0.27, 1.20], [0.27, 1.16], [0.23, 1.12]], s, O.GOLD));
  if (fine) G.push(crown(0.225, 1.12, 0.13, 14, true));
  G.push(lathe([[0.205, 1.14], [0.205, 0.16]], s, O.CRYSTAL)); for (const y of fine ? [0.42, 0.72, 0.98] : [0.7]) G.push(lathe([[0.207, y - 0.018], [0.222, y], [0.207, y + 0.018]], s, O.GOLD));
  if (fine) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; G.push(tag(at(new SphereGeometry(0.028, 6, 5), Math.sin(a) * 0.24, 0.72, Math.cos(a) * 0.24), O.BLUE)); }
  G.push(lathe([[0.21, 0.18], [0.27, 0.13], [0.37, 0.10], [0.46, 0.03], [0.47, -0.02], [0.43, -0.05], [0.40, -0.10], [0.37, -0.11]], s, O.GOLD)); if (fine) G.push(at(crown(0.40, 0, 0.12, 28, false), 0, 0.02, 0));
  G.push(glass([[0.03, -0.42], [0.14, -0.40], [0.26, -0.32], [0.34, -0.21], [0.37, -0.10]], s, false), lathe([[0.002, -0.50], [0.05, -0.47], [0.06, -0.43], [0.03, -0.41]], fine ? 10 : 5, O.BLUE));
  const n = 8; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, up = i % 2 ? 0.12 : 0, R = 0.80, B = [];
    if (fine) { const P = [[0.42, 0], [0.60, 0.02], [0.62, 0.35], [0.52, 0.62 + up], [0.62, 0.80 + up], [0.76, 0.74 + up], [R, 0.62 + up]].map(([x, y]) => new Vector3(x, y, 0)); B.push(tag(new TubeGeometry(new CatmullRomCurve3(P), 24, 0.013, 5), O.GOLD)); }
    else B.push(tag(new TubeGeometry(new CatmullRomCurve3([[0.42, 0], [0.62, 0.3], [0.60, 0.72 + up], [R, 0.62 + up]].map(([x, y]) => new Vector3(x, y, 0))), 6, 0.016, 3), O.GOLD));
    const L = [lathe([[0.005, 0.66], [0.03, 0.63], [0.075, 0.60], [0.085, 0.56], [0.03, 0.55], [0.012, 0.50]], fine ? 12 : 6, O.GOLD), lathe([[0.012, 0.50], [0.10, 0.20], [0.112, 0.17], [0.112, 0.14]].map(([r, y]) => [r, y]).filter(([r]) => r > 0.05), fine ? 14 : 6, O.GOLD), at(lampGlass(0.108, 0.30, fine ? 16 : 7), 0, -0.15, 0), knob(0.034, -0.17, fine ? 8 : 5)];
    if (fine) for (let q = 0; q < 3; q++) { const t = q * 2.094; L.push(tag(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0.54, 0), new Vector3(Math.sin(t) * 0.06, 0.35, Math.cos(t) * 0.06), new Vector3(Math.sin(t) * 0.10, 0.17, Math.cos(t) * 0.10)]), 4, 0.005, 3), O.GOLD), tag(at(new SphereGeometry(0.016, 6, 4), Math.sin(t) * 0.06, 0.35, Math.cos(t) * 0.06), O.BLUE)); }
    B.push(at(merge(L), R, up, 0)); G.push(at(merge(B), 0, 0, 0, a)); }
  return merge(G);
}
// alone
import { Mesh } from 'three';
import { partU, partRoot } from '../surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(at(chandelier(true), 0, 0.6, 0), dress(oldSurface(U)))); }
