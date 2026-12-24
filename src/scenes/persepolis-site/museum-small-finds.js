// More of what lies in the museum's cases, each a piece the base's own pages name: a red clay bowl 15 x 5 cm, a bronze woman 5.9 cm high, a bowl of black stone on three lion's legs 12 cm high, a glazed brick of 20 x 15 x 9 cm, a lion's paw of
// blue composition 5.6 cm (newsletter 3, p. 19: M for kind and size); green chert mortars with pestles and lengths of clay pipe, seen in the corridors' cases (the base's round pictures). Simple shapes of our own; the brick's signs are left
// out and said to be, the woman is a figure without a face. Each stands about the origin on y = 0, within 0.6 m.
import { BoxGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { vn } from './tachara-geo.js';
import { dye, lathe, turnedPot } from './harem-furniture.js';

const all = (L) => mergeGeometries(L.map((q) => (q.index ? q.toNonIndexed() : q))), block = (x, z, w, h, d) => dye(new BoxGeometry(w, h, d).translate(x, h / 2, z), 0xd9ddd6), ball = (p, s, hex, f) => dye(new SphereGeometry(1, 16, 12).scale(...s).translate(...p), hex, f);
export const SMALL = {
  redBowl() { return dye(turnedPot([[0.004, 0.004], [0.03, 0], [0.034, 0.006], [0.06, 0.022], [0.075, 0.048], [0.071, 0.05], [0.055, 0.026], [0, 0.012]], 36), 0x96452c, (x, y, z) => 0.85 + 0.25 * vn(x * 60, y * 60, z * 60)); },
  woman() { const B = 0x5f6a4c, L = [block(0, 0, 0.1, 0.06, 0.1), dye(lathe([[0, 0], [0.011, 0], [0.0095, 0.012], [0.008, 0.026], [0.0105, 0.036], [0.0095, 0.042], [0.004, 0.0455], [0, 0.046]], 16).scale(1, 1, 0.75).translate(0, 0.06, 0), B), ball([0, 0.1125, 0], [0.0052, 0.0065, 0.0056], B)]; for (const s of [-1, 1]) L.push(dye(new CylinderGeometry(0.0022, 0.0025, 0.022, 6).rotateZ(s * 0.35).translate(s * 0.0105, 0.09, 0.002), B)); return all(L); },
  lionBowl() { const B = 0x26282a, L = [dye(lathe([[0, 0.07], [0.05, 0.066], [0.095, 0.085], [0.11, 0.118], [0.103, 0.12], [0.088, 0.092], [0, 0.08]], 40), B)]; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, c = Math.cos(a), s = Math.sin(a); L.push(dye(new CylinderGeometry(0.014, 0.01, 0.07, 10).translate(c * 0.068, 0.045, s * 0.068), B), ball([c * 0.078, 0.009, s * 0.078], [0.018, 0.0095, 0.018], B), ball([c * 0.072, 0.075, s * 0.072], [0.018, 0.02, 0.018], B)); } return all(L); },
  brick() { return all([dye(new BoxGeometry(0.2, 0.09, 0.15), 0xa58a68).translate(0, 0.045, 0), dye(new BoxGeometry(0.196, 0.086, 0.004, 24, 8, 1).translate(0, 0.045, 0.076), 0x4f8f8c, (x, y, z) => (vn(x * 30 + 5, y * 30, 2) > 0.62 ? 1.7 : 0.8 + 0.4 * vn(x * 90, y * 90, 1)))]); },
  paw() { const B = 0x2d6794, L = [block(0, 0, 0.12, 0.05, 0.12), ball([0, 0.072, -0.008], [0.017, 0.022, 0.02], B)]; for (let i = 0; i < 4; i++) L.push(ball([(i - 1.5) * 0.0105, 0.058, 0.016 - 0.003 * Math.abs(i - 1.5)], [0.0062, 0.0085, 0.015], B)); return all(L); },
  mortars() { const L = [], G = 0x5e6f58; [[-0.2, 1], [0.02, 1.15], [0.23, 0.85]].forEach(([x, k], i) => { L.push(dye(lathe([[0, 0], [0.05, 0], [0.052, 0.012], [0.028, 0.03], [0.04, 0.055], [0.06, 0.1], [0.05, 0.1], [0.03, 0.06], [0, 0.05]].map(([r, y]) => [r * k, y * k]), 28).translate(x, 0, -0.02), G, (a, b, c) => 0.8 + 0.4 * vn(a * 50, b * 50, c * 50)), dye(lathe([[0, 0], [0.018, 0.004], [0.02, 0.02], [0.009, 0.04], [0.008, 0.11], [0.014, 0.13], [0, 0.138]], 16).rotateZ(i % 2 ? 0.5 : -0.45).translate(x + (i % 2 ? 0.01 : -0.01), 0.055 * k, -0.02), G)); }); return all(L); },
  pipes() { const L = []; for (let i = 0; i < 3; i++) { const q = turnedPot([[0.06, 0], [0.066, 0.004], [0.068, 0.02], [0.062, 0.03], [0.055, 0.17], [0.045, 0.2], [0.038, 0.2], [0.046, 0.16], [0.054, 0.02]], 30).rotateZ(-Math.PI / 2).translate(-0.27 + i * 0.18, 0.07, 0); L.push(dye(q, 0xb09c78, (x, y, z) => 0.85 + 0.3 * vn(x * 25, y * 25, z * 25))); } return all(L); },
};
export const meta = {
  id: 'persepolis-site/museum-small-finds', name: { fa: 'یافته‌های کوچک موزه', en: 'Small finds in the museum\'s cases' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 3.5, d: 0.3, h: 0.25 }, sources: ['places/persepolis-site/NOTES.md#the-museum-today'], budget: { tris: 20000 },
};
export async function build() { const { Mesh, MeshStandardMaterial } = await import('three'), K = Object.keys(SMALL); return new Mesh(all(K.map((k, i) => SMALL[k]().translate((i - (K.length - 1) / 2) * 0.6, 0, 0))), new MeshStandardMaterial({ vertexColors: true, roughness: 0.6 })); }
