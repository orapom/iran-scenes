// A minaret of the Jomhouri courtyard, measured part by part on photo jom0 in shaft diameters D (crop x 420-580): a shaft
// of gold and dark brown brick laid in an angular interlace at 45 degrees, a blue band 0.46 D tall, a gilt corbel of three
// tiers of pendants 0.88 D tall that widens to 1.6 D, a parapet 0.28 D, an open gallery of slim posts under a second,
// flaring corbel 2 D wide, a plain gilt upper shaft 1.56 D tall and a finial of balls. (Close to, jom6 shows letters in
// the interlace; their text is not confirmed, so the pattern here is only a pattern.)
import { CanvasTexture, CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, Vector2 } from 'three';
import { rng } from '../../../tex.js';
import { mats } from './mats.js';
import { merge } from './geo.js';
export const meta = {
  id: 'imam-reza-shrine/jomhouri-minaret', name: { fa: 'منارهٔ صحن جمهوری', en: 'Minaret of the Jomhouri courtyard' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 7.9, d: 7.9, h: 46 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#minarets', 'places/imam-reza-shrine/SOURCES.md'], budget: { tris: 14000 },
};
const TAU = Math.PI * 2;
function texture(w, h, draw, rx, ry) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; }
// thick strokes that run at 45 degrees and turn at right angles, one way or the other in every square of the grid
const interlace = () => texture(512, 512, (g) => { const N = 8, S = 512 / N, r = rng(8); g.fillStyle = '#5a4230'; g.fillRect(0, 0, 512, 512); const rows = Array.from({ length: N }, (_, j) => Array.from({ length: N }, (_, i) => ((i + j) % 4 < 2) !== (r() < 0.22)));
  for (const [col, w] of [['#2f2119', S * 0.5], ['#c9a868', S * 0.42]]) { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'square'; for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) { const a = rows[(j + N) % N][(i + N) % N], x = i * S, y = j * S; g.beginPath(); if (a) { g.moveTo(x, y); g.lineTo(x + S, y + S); } else { g.moveTo(x + S, y); g.lineTo(x, y + S); } g.stroke(); } }
  g.fillStyle = 'rgba(60,40,20,0.16)'; for (let y = 0; y < 512; y += 8) g.fillRect(0, y, 512, 1.5); }, 3, 1);
const band = () => texture(512, 128, (g) => { const r = rng(5); g.fillStyle = '#2f4270'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#a9bccb'; g.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = i * 32 + 16, s = i % 2 ? 1 : -1; for (const [y, q] of [[42, 20], [84, 22]]) { g.beginPath(); for (let k = 0; k <= 26; k++) { const t = k / 26, a = s * t * 8, R = q * (1 - t * 0.85); g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); } g.stroke(); } } void r; g.fillStyle = '#cbb27a'; g.fillRect(0, 0, 512, 7); g.fillRect(0, 121, 512, 7); }, 3, 1);
const lattice = () => texture(128, 128, (g) => { g.fillStyle = '#1b2430'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#5f6f78'; g.lineWidth = 3; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) { g.beginPath(); g.arc(x * 32 + (y % 2) * 16, y * 32, 13, 0, TAU); g.stroke(); } g.fillStyle = '#c9a65a'; g.fillRect(0, 0, 8, 128); }, 10, 2);
export function jomhouriMinaret(K, { r, foot, top }) {
  const D = 2 * r, G = new Group(), yA = top - 5.3 * D, y1 = yA + 0.46 * D, y2 = y1 + 0.12 * D, y3 = y2 + 0.88 * D, y4 = y3 + 0.28 * D, y5 = y4 + 0.56 * D, y6 = y5 + 0.55 * D, y7 = y6 + 0.1 * D, y8 = y7 + 1.56 * D;
  const L = (p, n = 48) => new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)), n), m = (name, map, o = {}) => K.memo('jomin-' + name, () => K.lit(new MeshStandardMaterial({ map: map(), roughness: 0.5, ...o }), 0.5));
  const add = (g, mat) => { const q = new Mesh(g, mat); q.castShadow = q.receiveShadow = true; G.add(q); };
  { const s = L([[r * 1.06, foot], [r, yA]]), u = s.attributes.uv, p = s.attributes.position; for (let i = 0; i < u.count; i++) u.setY(i, (p.getY(i) - foot) / (TAU * r / 3)); add(s, m('shaft', interlace)); }
  add(L([[r + 0.02, yA], [r + 0.02, y1]]), m('band', band));
  const gilt = [L([[r + 0.05, y1], [r + 0.12, y1 + 0.1], [r + 0.03, y1 + 0.2], [r + 0.03, y2]])], n = 20;
  // pendants: square blocks with pointed feet, each tier standing out over the one below and set between its blocks
  const tier = (R0, R1, a, b, k, w) => { for (let i = 0; i < n; i++) { const t = (i + (k % 2) / 2) / n * TAU, h = b - a, foot2 = h * 0.4, d = R1 - R0, c = (R0 + R1) / 2; for (const g of [new CylinderGeometry(w * 0.707, w * 0.707, h - foot2, 4).rotateY(Math.PI / 4).translate(0, a + foot2 + (h - foot2) / 2, 0), new CylinderGeometry(w * 0.707, 0.02, foot2, 4).rotateY(Math.PI / 4).translate(0, a + foot2 / 2, 0)]) gilt.push(g.scale(1, 1, d / w).translate(0, 0, c).rotateY(t)); } };
  const flare = (R0, R1, a, b, tiers) => { gilt.push(L([[R0, a], [R0 + (R1 - R0) * 0.12, a + (b - a) * 0.35], [R0 + (R1 - R0) * 0.45, a + (b - a) * 0.72], [R1 - 0.12, b]])); for (let k = 0; k < tiers; k++) { const f = k / tiers, q = (k + 1) / tiers, rr = (z) => R0 + (R1 - R0) * z ** 1.25; tier(rr(f) - 0.05, rr(q), a + (b - a) * (f * 0.92), a + (b - a) * Math.min(1, q + 0.06), k, TAU * rr(q) / n * 0.62); } };
  flare(r, 0.8 * D, y2, y3, 3); flare(0.66 * D, 0.99 * D, y5 - 0.1, y6, 3);
  gilt.push(L([[0.8 * D, y3], [0.82 * D, y3 + 0.1], [0.8 * D, y3 + 0.2], [0.8 * D, y4 - 0.15], [0.83 * D, y4 - 0.1], [0.83 * D, y4], [0.72 * D, y4]], 24), L([[0.99 * D, y6], [1.01 * D, y6 + 0.12], [1.0 * D, y6 + 0.3], [0.9 * D, y6 + 0.34], [0.31 * D, y7]]));
  for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; gilt.push(new CylinderGeometry(0.07, 0.07, y5 - y4 + 0.3, 6).translate(Math.sin(t) * 0.75 * D, (y4 + y5) / 2, Math.cos(t) * 0.75 * D)); }
  gilt.push(L([[0.305 * D, y7 - 0.2], [0.235 * D, y8 - 0.35], [0.26 * D, y8 - 0.3], [0.26 * D, y8 - 0.1], [0.23 * D, y8], [0.1 * D, y8 + 0.18], [0, y8 + 0.2]]));
  { const p = []; let y = y8 + 0.15; for (const q of [0.3, 0.26, 0.23, 0.2]) { for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI; p.push([0.05 + Math.sin(t) * q * 0.8, y + (1 - Math.cos(t)) * q * 0.75]); } y += q * 1.55; } p.push([0.04, y + 0.1]); for (let i = 1; i <= 6; i++) { const t = i / 6 * Math.PI; p.push([Math.sin(t) * 0.34, y + 0.1 + (1 - Math.cos(t)) * 0.3]); } gilt.push(L(p, 16)); }
  add(merge(gilt), K.gold);
  add(L([[0.36 * D, y4 - 0.6], [0.36 * D, y5 + 0.4]], 24), m('core', lattice)); add(L([[0.2 * D, y4 - 0.5], [0.79 * D, y4 - 0.5]], 24), K.stone); add(L([[0.67 * D, y5 + 0.1], [0.3 * D, y5 + 0.35]], 24), K.turquoise);
  return G;
}
export function build(ctx) { const G = jomhouriMinaret(mats(ctx), { r: 1.95, foot: 0, top: 38 }); G.name = meta.id; return G; }
