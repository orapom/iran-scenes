// The boulevard's lights and lines: black posts with two bowed arms on the median, ribbed concrete poles with cross-arms and wires on the
// town's side, one with a transformer, lamp arms on some; and the high mast with its ring of floodlights by the drive to the gate
// (abshar-street-of-kazerun-1.jpg, -2.jpg, abshar-boulevard-of-kazerun-2.jpg, tange-tikab-of-kazerun-2.jpg, -6.jpg, taleghani-park-of-kazerun.jpg).
import { Group, LineSegments, LineBasicMaterial, BufferGeometry, Float32BufferAttribute } from 'three';
import { Kit, plain } from './kit.js';
import { floorY } from './field.js';
export const meta = {
  id: 'tang-e-tikab/street-lamps', name: { fa: 'چراغ‌ها و تیرهای بولوار', en: 'Lamps and poles of the boulevard' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 95, d: 190, h: 14 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 16000 },
};
// places along the kerbs are inference; the kinds are the photos'
export const DOUBLE = [[-148.6, 178], [-165.6, 194.6], [-182.6, 211], [-197.4, 226]].map((p) => [...p, 0.77]).concat([[-200.6, 61.4, 2.16], [-189.4, 80.6, 2.1], [-150.4, 136.6, 2.2], [-162.6, 119.6, 2.3]]);
export const POLES = [[-233.6, 44.4], [-215.6, 69.6], [-198.6, 93], [-181.8, 116.4], [-164.6, 141.8], [-155.6, 167.4]], FLOOD = [-178.9, 92.6];
export function build(ctx) {
  const k = new Kit(), g = new Group(), W = [];
  for (const [x, z, t] of DOUBLE) {
    k.at(x, floorY(x, z) + 0.1, z, t).of(0).color('#17191b'); k.tube([[0, 0, 0, 0.17], [0, 0.55, 0, 0.17], [0, 0.6, 0, 0.12], [0, 0.95, 0, 0.115]], 10); k.tube([[0, 0.9, 0, 0.075], [0, 7.4, 0, 0.055]], 8); for (const y of [6.1, 6.7]) k.box(0, y, 0, 0.34, 0.04, 0.05); for (const e of [-1, 1]) { k.color('#17191b').tube([[e * 0.14, 5.9, 0, 0.024], [e * 0.16, 7, 0, 0.026], [e * 0.36, 7.9, 0, 0.028], [e * 0.85, 8.6, 0, 0.026], [e * 1.6, 8.98, 0, 0.022], [e * 2.0, 9.04, 0, 0.02]], 6); k.tube([[e * 1.75, 9.04, 0, 0.03, 2.4], [e * 2.1, 9.06, 0, 0.055, 2.6], [e * 2.5, 9.03, 0, 0.03, 2.2]], 8); k.of(9).color('#fff0d2').box(e * 2.14, 9.0, 0, 0.42, 0.02, 0.2).of(0); }
    k.color('#d8b43a'); for (const y of [0.98, 2.9, 4.8]) k.tube([[0, y, 0, 0.086], [0, y + 0.13, 0, 0.086]], 8);
  }
  POLES.forEach(([x, z], i) => {
    const t = 0.97, y = floorY(x, z), H = 9.6; k.at(x, y, z, t).of(2).color('#b3aea1'); const w = (h) => 0.21 - 0.09 * h / H;   // two ribs with rungs between them, tapering
    for (const e of [-1, 1]) for (let j = 0; j < 4; j++) { const a = H * j / 4, b = H * (j + 1) / 4; k.quad([e * w(a) + 0.05, a, 0.11], [e * w(b) + 0.05, b, 0.09], [e * w(b) - 0.05, b, 0.09], [e * w(a) - 0.05, a, 0.11]); k.quad([e * w(a) - 0.05, a, -0.11], [e * w(b) - 0.05, b, -0.09], [e * w(b) + 0.05, b, -0.09], [e * w(a) + 0.05, a, -0.11]); for (const f of [-1, 1]) { const A = e * w(a) + f * 0.05, B = e * w(b) + f * 0.05; k.quad([A, a, -f * 0.11], [B, b, -f * 0.09], [B, b, f * 0.09], [A, a, f * 0.11]); } }
    for (let h = 0.2; h < H; h += 0.86) k.box(0, h + 0.1, 0, 2 * w(h), 0.24, 0.13); k.box(0, H, 0, 0.36, 0.1, 0.2);
    k.of(0).color('#4a4b49').box(0, H - 0.25, 0, 2.3, 0.09, 0.09); k.color('#7a4b34'); for (const u of [-1.05, 0, 1.05]) k.tube([[u, H - 0.2, 0, 0.035], [u, H, 0, 0.055], [u, H + 0.08, 0, 0.03]], 6);
    if (i % 2 === 0) { k.of(0).color('#c9cbc8').tube([[0, H - 1.6, -0.1, 0.03], [0, H - 1.25, -1, 0.028], [0, H - 1.15, -2, 0.026]], 6); k.tube([[0, H - 1.15, -1.9, 0.04, 2], [0, H - 1.12, -2.25, 0.07, 2], [0, H - 1.16, -2.6, 0.03, 2]], 7); k.of(9).color('#ffe3ae').box(0, H - 1.2, -2.25, 0.2, 0.02, 0.4); }
    if (i === 2) { k.of(2).color('#b3aea1').tube([[0.75, 0, 0, 0.17], [0.75, 7.2, 0, 0.12]], 4); k.of(0).color('#7f9198').box(0.4, 5.9, 0, 0.62, 0.95, 0.5); for (let j = 0; j < 6; j++) k.box(0.4, 5.9, -0.3 + j * 0.12, 0.8, 0.8, 0.02); k.color('#4c8f7c').box(0.4, 6.42, 0, 0.7, 0.1, 0.56); k.color('#7a4b34'); for (const u of [0.18, 0.4, 0.62]) k.tube([[u, 6.45, 0, 0.05], [u, 6.75, 0, 0.03]], 6); }
    if (i) { const [px, pz] = POLES[i - 1], py = floorY(px, pz); for (const u of [-1.05, 0, 1.05]) { const c = Math.cos(t), s = Math.sin(t), A = [px + u * c, py + H + 0.06, pz - u * s], B = [x + u * c, y + H + 0.06, z - u * s]; for (let j = 0; j < 10; j++) for (const f of [j / 10, (j + 1) / 10]) W.push(A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f - 1.1 * 4 * f * (1 - f), A[2] + (B[2] - A[2]) * f); } }
  });
  { const [x, z] = FLOOD, y = floorY(x, z); k.at(x, y, z, 0.5).of(0).color('#cfd1cc').tube([[0, 0, 0, 0.16], [0, 12.4, 0, 0.09]], 10); k.color('#33363a').tube([[0, 12.3, 0, 0.13], [0, 12.6, 0, 0.13]], 10); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283, c = Math.cos(a), s = Math.sin(a); k.color('#33363a').tube([[0, 12.45, 0, 0.03], [c * 0.75, 12.6, s * 0.75, 0.03]], 5); const q = [c * 0.95, 12.65, s * 0.95]; k.box(q[0], q[1], q[2], 0.14, 0.42, 0.5, -a); k.of(9).color('#f4f6ff').box(q[0] + c * 0.08, q[1] - 0.02, q[2] + s * 0.08, 0.02, 0.34, 0.42, -a).of(0); } }
  g.add(k.mesh(plain(ctx), 'street-lamps')); const L = new BufferGeometry(); L.setAttribute('position', new Float32BufferAttribute(W, 3)); g.add(new LineSegments(L, new LineBasicMaterial({ color: 0x2b2c2d }))); return g;
}
