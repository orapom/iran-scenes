// The other domes over the roofs: the turquoise onion dome of the Goharshad Mosque on its tiled drum, the smaller
// turquoise gate dome, and the low copper and grey domes over the halls round the tomb.
import { CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, Vector2 } from 'three';
import { mats } from './mats.js';
import { merge } from './geo.js';
import { DOMES, HALLS } from '../plan.js';
export const meta = {
  id: 'imam-reza-shrine/roof-domes', name: { fa: 'گنبد گوهرشاد و گنبدهای دیگر', en: 'Goharshad dome and the other domes' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 62, d: 214, h: 41 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#domes'], budget: { tris: 40000 },
};
const lathe = (pts, seg = 72) => new LatheGeometry(pts.map(([a, b]) => new Vector2(a, b)), seg);
// Goharshad's outline, radius against height, read off photo air5: full shoulders, widest near a quarter up, a short point
const BULB = [[0, 0.95], [0.1, 0.985], [0.26, 1], [0.4, 0.975], [0.55, 0.89], [0.69, 0.735], [0.8, 0.555], [0.9, 0.32], [0.97, 0.1], [1, 0]], bulb = (t) => { let i = 0; while (i < BULB.length - 2 && t > BULB[i + 1][0]) i++; const P = (k) => BULB[Math.max(0, Math.min(BULB.length - 1, k))], [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)], u = (t - b[0]) / (c[0] - b[0]), h = c[0] - b[0], m0 = (c[1] - a[1]) / (c[0] - a[0] || 1) * h, m1 = (e[1] - b[1]) / (e[0] - b[0]) * h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * b[1] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * c[1] + (u3 - u2) * m1; };
export function dome(K, D) {
  const G = new Group(), { r, drum, top } = D, body = K[D.col], y0 = D.base ?? (HALLS.find((h) => h.id === D.id)?.h ?? 9) + 0.1, dr = r * (D.shape === 'low' ? 1 : 0.95);
  const dg = lathe([[dr, y0], [dr, drum - 0.5], [dr + 0.25, drum - 0.4], [dr + 0.25, drum]]), u = dg.attributes.uv, p = dg.attributes.position, n = Math.max(6, Math.round(2 * Math.PI * dr / 4.5));
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * n, 0.47 + (p.getY(i) - y0) / (drum - y0) * 0.42);
  const pts = [], H = top - drum, N = 40; // bulb: widest a quarter up, then drawn to a point; low: a pointed cap
  for (let i = 0; i <= N; i++) { const t = i / N; if (D.shape === 'round') { const a = -0.22 + t * (Math.PI / 2 + 0.22); pts.push([Math.max(0.02, r * Math.cos(a)), drum + H * (Math.sin(a) + 0.218) / 1.218]); } else if (D.shape === 'bulb') { pts.push([Math.max(0.02, r * bulb(t)), drum + H * t]); } else { const a = t * Math.PI / 2; pts.push([Math.max(0.02, r * Math.cos(a)), drum + H * (Math.sin(a) * 0.93 + 0.07 * t)]); } }
  const g = lathe(pts, 96), gu = g.attributes.uv, m = Math.round(2 * Math.PI * r / 2.4); for (let i = 0; i < gu.count; i++) gu.setXY(i, gu.getX(i) * m, gu.getY(i) * Math.round(H * 1.5 / 2.4));
  G.add(new Mesh(dg, D.shape !== 'low' ? K.shaft('mosaic') : K.brick), new Mesh(g, body));
  if (D.col === 'turquoise') { const q = [0, 1, 2, 3].map((i) => pts[i]).map(([a, b]) => [a + 0.025, b]), z = lathe(q, 96), zu = z.attributes.uv; for (let i = 0; i < zu.count; i++) zu.setX(i, zu.getX(i) * Math.round(2 * Math.PI * r / 1.5)); G.add(new Mesh(z, K.domeFoot)); }   // the ochre zigzag round its foot
  const f = [new CylinderGeometry(0.06, 0.12, 2.4, 8).translate(0, top + 1.1, 0), new SphereGeometry(0.38, 12, 10).translate(0, top + 0.4, 0), new SphereGeometry(0.26, 12, 10).translate(0, top + 1.1, 0), new SphereGeometry(0.16, 10, 8).translate(0, top + 1.7, 0)];
  G.add(new Mesh(merge(f), K.gold)); for (const o of G.children) o.castShadow = o.receiveShadow = true; G.position.set(D.x, 0, D.z); G.name = 'dome-' + D.id; return G;
}
export function build(ctx) { const K = mats(ctx), G = new Group(); G.name = meta.id; for (const D of DOMES) G.add(dome(K, D)); return G; }
