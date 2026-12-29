// The shield on each side wall of the side iwans, over the yellow field with its arch (hel-52451515444, near and sharp; hel-52450721102): turquoise with navy spirals and white blossoms in a border of cream and green
// lozenges, ending in an arch above; in its middle a dark oval in a ring of white buds, its yellow heart. The oval's writing runs like rays from the heart and is read on no picture: dark and plain here. The real wall is
// 4.2 m deep, ours 3.15 m (iwan-net.js): the field is drawn together with it.
import { LEDGE, BACK, FRONT, KINDS, SPRING, PEAK, W, mesh, place, wallHigh } from './iwan-net.js';
import { C, FIELD } from './iwan-net-sheet.js';
import { khatai } from './khatai.js';
import { bloom, lobed, poly } from './side-motifs.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arch } from './kit.js';
import { shared } from './context.js';
import { Mesh } from 'three';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-shield', name: { fa: 'ترنج دیوارهای کنار ایوان‌های کناری', en: "The shields on the side iwans' side walls" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.02, d: 3.3, h: 2.9 },
  sources: ['reference photos hel-52451515444, hel-52450721102 (SOURCES.md)', "places/alaeddin-hossein-shrine/NOTES.md#the-side-iwans-vaults-pass-29"], budget: { tris: 200, textures: 1 },
};
const H = PEAK - LEDGE + 0.05, B = FRONT + 1.96;   // from the broad arch to the post, the wider of the two
export function shield(kind) { const K = KINDS[kind], top = wallHigh(K), Q = [], n = 28, at = (s, i, y) => { const z = -FRONT + (K.d + FRONT) * i / n, h = Math.abs(z) >= K.d ? SPRING : top(z), Y = y ? h : LEDGE; return [...place([s * (W - 0.004), z, Y]), (z + FRONT) / (K.d + FRONT), (Y - LEDGE) / H]; }; for (const s of [-1, 1]) for (let i = 0; i < n; i++) Q.push([at(s, i, 0), at(s, i + 1, 0), at(s, i + 1, 1), at(s, i, 1)]); return mesh(Q); }
export function shieldSheet(k = 1) {
  const d = KINDS.west.d, w = FRONT + d, u = 300 * k, P = tilePainter({ W: Math.round(w * u), H: Math.round(H * u), w, h: H, seed: 9 }), { g } = P, c = [FRONT + 0.06, 1.12], A = arch({ x: FRONT, w: d * 2, y0: 0, spring: SPRING - LEDGE, apex: PEAK - LEDGE }, 20);
  khatai(P, P.rect(0, 0, w, H), { ...FIELD, rad: [0.08, 0.34], f: 0.036, w: 0.014, gap: 0.085, seed: 71, sym: '', keep: (x, y, q) => Math.hypot((x - c[0]) / 0.52, (y - c[1]) / 0.72) > 1 + q });
  g.save(); g.setTransform(P.X(1), 0, 0, -P.X(1), 0, P.Y(0)); g.lineJoin = 'round'; const L = [[0.02, 0.02], ...A.slice(1).filter(([x]) => x > 0.02), [w, 0.02]], In = (q) => { const m = [w / 2, H * 0.45]; return L.map(([x, y]) => { const a = x - m[0], b = y - m[1], l = Math.hypot(a, b); return [m[0] + a * (1 - q * 1.15 / l), m[1] + b * (1 - q * 1.15 / l)]; }); }, trace = (E) => { g.beginPath(); E.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); };
  // rib, black line, the cream border with its lozenges
  for (const [q, W0, col] of [[0.165, 0.17, C.brown], [0.165, 0.15, '#cfc6b2'], [0.045, 0.13, C.black], [0.02, 0.1, C.rib]]) { trace(In(q)); g.strokeStyle = col; g.lineWidth = W0; g.stroke(); }
  { const E = In(0.17), F = [...E, E[0]]; let s = 0, i = 0; for (let j = 0; j + 1 < F.length; j++) { const [a, b] = [F[j], F[j + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; s < l; s += 0.13, i++) { const x = a[0] + (b[0] - a[0]) * s / l, y = a[1] + (b[1] - a[1]) * s / l; poly(g, [[x + 0.063, y], [x, y + 0.072], [x - 0.063, y], [x, y - 0.072]], i % 2 ? '#8fae5a' : C.brown); poly(g, [[x + 0.036, y], [x, y + 0.046], [x - 0.036, y], [x, y - 0.046]], i % 2 ? C.cream : C.blue); } s -= l; } }
  // the oval
  const [x, y] = c, a = 0.38, b = 0.53, N = 24; for (let i = 0; i < N; i++) { const t = (i + 0.5) / N * 6.2832, n = Math.atan2(Math.sin(t) / b, Math.cos(t) / a); g.save(); g.translate(x + Math.cos(t) * a, y + Math.sin(t) * b); g.rotate(n - Math.PI / 2); poly(g, [[-0.055, 0], [-0.065, 0.06], [-0.02, 0.09], [0, i % 2 ? 0.15 : 0.2], [0.02, 0.09], [0.065, 0.06], [0.055, 0]], C.cream, C.black, 0.007); bloom(g, 0, 0.055, 0.02, 4, C.brown, C.rib); g.restore(); }
  const oval = (p, q, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, p, q, 0, 0, 7); g.fill(); }; oval(a + 0.012, b + 0.012, C.cream); oval(a, b, C.black); oval(a - 0.012, b - 0.012, '#3b2a2c'); g.strokeStyle = 'rgba(176,130,60,0.4)'; g.lineWidth = 0.004; for (const q of [0.92, 0.42]) { g.beginPath(); g.ellipse(x, y, a * q, b * q, 0, 0, 7); g.stroke(); } oval(a * 0.36, b * 0.36, C.black); oval(a * 0.335, b * 0.335, '#d9c25a');
  // the small dark cloud over it, toward the back
  poly(g, lobed(x + 0.36, y + 0.86, 0.085, 0.13, { n: 2, d: 0.14, p: 1.8 }), C.cream); poly(g, lobed(x + 0.36, y + 0.86, 0.076, 0.12, { n: 2, d: 0.14, p: 1.8 }), '#4a2c30');
  g.restore(); return P.texture(false);
}
// the yellow field under it, round the side arches: straw yellow, dark stems with long split leaves in navy, brown and turquoise, small pale blossoms (hel-52451515444, -52451513314); one sheet for the whole wall
export const YELLOW = 5.7;
export function yellowSheet(k = 1) { const u = 190 * k, P = tilePainter({ W: Math.round(YELLOW * u), H: Math.round(YELLOW * u), w: YELLOW, h: YELLOW, seed: 12 }); return khatai(P, P.rect(0, 0, YELLOW, YELLOW), { ground: '#e0b75c', stem: '#3c2a26', stem2: '#2f5f68', leaves: ['#1f2a52', '#5a3a26', '#3a8a8c', '#1f2a52'], flowers: [['#efe6cc', '#2f7f86', '#7a3a26'], ['#3a8a8c', '#efe6cc', '#5a2f22'], ['#efe6cc', '#b5542e', '#3c2a26']], line: '#3c2a1e', shade: true, rad: [0.06, 0.24], f: 0.026, w: 0.012, gap: 0.06, sym: '', seed: 61, grid: true }).texture(true); }
export function build(ctx) { return new Mesh(shield('west'), shared(ctx).M.iwanShield); }
void B; void BACK;
