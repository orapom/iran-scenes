// The basmala in a violet cloud, high on the strip beside the door of a side iwan (eitaa-336-1): ochre thuluth drawn stroke by stroke (letters/iwan-basmala.draw), two eyes of letters filled with dark
// red, a gold rim. Seen on one side of the door only; the other strip gets the same (C).
import { Mesh, MeshStandardMaterial } from 'three';
import { draw } from '../../lib/script/ink.js';
import { face } from './kit.js';
import WORDS from './letters/iwan-basmala.js';
import { CLOUD, EYES, KNOBS, SIZE, field } from './letters/iwan-basmala-field.js';
import { nameLines } from './medallions.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/iwan-basmala', name: { fa: 'بسملهٔ ایوان کناری در قاب ابری', en: 'Basmala in a cloud field, side iwan' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 0.4, d: 0, h: 0.22 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md (P24, side iwan)', 'reference photo eitaa-336-1 (SOURCES.md)', 'Quran 1:1, Tanzil'],
  budget: { tris: 2, textures: 1 },
};
const M0 = 40, W = SIZE[0] + 2 * M0, H = SIZE[1] + 2 * M0, K = 0.2054 / 1000;   // thousandths of the field's height, a margin round it
let MAT = null;
export function cloud(k = 1) {
  const s = 0.6 * k, [c, g] = canvas(Math.round(W * s), Math.round(H * s)); g.scale(s, s); g.translate(M0, M0); g.lineJoin = 'round';
  g.fillStyle = '#41406a'; g.beginPath(); field(g, 0, 0, 1000, CLOUD); g.fill(); g.strokeStyle = '#a8844a'; g.lineWidth = 15; g.stroke();
  g.fillStyle = '#a8844a'; for (const [x, y, w, h] of KNOBS) { g.beginPath(); g.moveTo(x, y - h / 2); g.quadraticCurveTo(x + w, y, x, y + h / 2); g.quadraticCurveTo(x - w, y, x, y - h / 2); g.fill(); }
  g.fillStyle = '#6e2c2c'; for (const L of EYES) { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill(); }
  draw(g, nameLines(WORDS), 'iwan-basmala', 0, 0, SIZE[0], SIZE[1], { ink: '#d0ae86' }); const t = tex(c, false); t.anisotropy = 8; return t;
}
// its middle at x, y on a wall that looks to +z
export function basmala(x, y, z, k = 1) {
  if (!MAT) { const t = cloud(k); MAT = new MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.4, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.28 }); MAT.name = 'iwan-basmala'; }
  const w = W * K, h = H * K, x0 = x - w / 2, y0 = y - h / 2; return [MAT, face([[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]], [], { u0: x0, su: w, v0: y0, sv: h }).translate(0, 0, z)];
}
export function build() { const [m, g] = basmala(0, 0, 0); return new Mesh(g, m); }
