// Two fields of writing on the back wall of the side iwan whose panel and permission sheet are photographed near (eitaa 336-1, 4996-1): beside the door, over the framed permission, a navy roundel with
// sura 112 in cream round an eight-rayed star (letters/iwan-ikhlas.draw: its upper half follows the photo, the half behind the frame is ours, by the sura's own order), and right over the door a white
// lobed medallion, leaning, with «الصلوة نور المؤمن» in navy with gilt eyes (letters/iwan-muminun.draw). The left medallion, «الصلوة عمود الدين», is hidden in its middle on every picture: it keeps its lace.
import { Group, Mesh, MeshStandardMaterial } from 'three';
import { core } from '../../lib/script/light/core.js';
import { face } from './kit.js';
import IKHLAS from './letters/iwan-ikhlas.js';
import MUMIN from './letters/iwan-muminun.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-roundels', name: { fa: 'سورهٔ توحید گرد ستاره، و ترنج «الصلوة نور المؤمن»، ایوان کناری', en: 'Sura 112 round a star, and the medallion on prayer, side iwan' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.7, d: 0, h: 0.7 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (P25)', 'reference photos eitaa-336-1, eitaa-4996-1 (SOURCES.md)', 'Quran 112, Tanzil'],
  budget: { tris: 4, textures: 2 },
};
// the medallion's lobed edge, shares of its breadth and height, from the lower left (4996-1, its right half the left one's mirror image)
const EDGE = [[0.5,1.006],[0.424,0.974],[0.347,0.921],[0.3,0.918],[0.254,0.9],[0.215,0.867],[0.188,0.826],[0.153,0.811],[0.119,0.785],[0.093,0.752],[0.075,0.713],[0.065,0.657],[0.041,0.63],[0.012,0.58],[0.002,0.544],[-0.0,0.508],[0.01,0.453],[0.037,0.398],[0.045,0.377],[0.051,0.312],[0.067,0.27],[0.094,0.236],[0.13,0.209],[0.154,0.198],[0.185,0.153],[0.228,0.119],[0.278,0.1],[0.329,0.098],[0.414,0.033],[0.5,-0.006],[0.586,0.033],[0.671,0.098],[0.722,0.1],[0.772,0.119],[0.815,0.153],[0.846,0.198],[0.87,0.209],[0.906,0.236],[0.933,0.27],[0.949,0.312],[0.955,0.377],[0.963,0.398],[0.99,0.453],[1.0,0.508],[0.998,0.544],[0.988,0.58],[0.959,0.63],[0.935,0.657],[0.925,0.713],[0.907,0.752],[0.881,0.785],[0.847,0.811],[0.812,0.826],[0.785,0.867],[0.746,0.9],[0.7,0.918],[0.653,0.921],[0.576,0.974]];
// a packed text with several colours: under the ink first whatever lies below it
function paint(g, t, size, col) {
  const R = core().records(t), k = size / t.u[1], N = t.pens.length;
  for (let q = N - 1; q >= 0; q--) { g.fillStyle = col[t.pens[q]] ?? col.ink; const p = new Path2D(); for (const r of R) if (r.q === q) for (const ring of r.p) { ring.forEach(([x, y], i) => (i ? p.lineTo(x * k, y * k) : p.moveTo(x * k, y * k))); p.closePath(); } g.fill(p, 'evenodd'); }
}
export function ikhlasSheet(k = 1) {
  const s = Math.round(1024 * k), [c, g] = canvas(s, s); g.fillStyle = '#c9a77a'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.499, 0, 7); g.fill(); g.fillStyle = '#2b3170'; g.beginPath(); g.arc(s / 2, s / 2, s * 0.489, 0, 7); g.fill();
  g.save(); g.translate(s * 0.02, s * 0.02); paint(g, IKHLAS['iwan-ikhlas'], s * 0.96, { ink: '#e6d8c0', teal: '#4fa3c0', mauve: '#5b3454', dark: '#272440' }); g.restore(); const t = tex(c, false); t.anisotropy = 8; return t;
}
export function prayerSheet(k = 1) {
  const s = Math.round(700 * k), t = MUMIN['iwan-muminun'], r = t.u[0] / t.u[1], [c, g] = canvas(Math.round(s * r), s), P = new Path2D();
  EDGE.forEach(([x, y], i) => (i ? P.lineTo(x * s * r, (1 - y) * s) : P.moveTo(x * s * r, (1 - y) * s))); P.closePath(); g.fillStyle = '#d3d2cb'; g.fill(P); paint(g, t, s, { ink: '#1b2136', gold: '#c99a52', rim: '#4c2530' });
  const q = tex(c, false); q.anisotropy = 8; return q;
}
const KEEP = {}, mat = (n, make) => KEEP[n] ??= (() => { const t = make(), m = new MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.4, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.28 }); m.name = n; return m; })();
const plate = (m, x, y, z, w, h, turn = 0) => [m, face([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], [], { u0: -w / 2, su: w, v0: -h / 2, sv: h }).rotateZ(turn).translate(x, y, z)];
// their middles at x, y on a wall that looks to +z
export const ikhlas = (x, y, z, k = 1) => plate(mat('iwan-ikhlas', () => ikhlasSheet(k)), x, y, z, 0.7, 0.7);
export const prayer = (x, y, z, k = 1) => plate(mat('iwan-prayer', () => prayerSheet(k)), x, y, z, 0.59, 0.536, -40 * Math.PI / 180);
export function build() { const G = new Group(); for (const [m, g] of [ikhlas(-0.4, 0, 0), prayer(0.4, 0, 0)]) G.add(new Mesh(g, m)); return G; }
