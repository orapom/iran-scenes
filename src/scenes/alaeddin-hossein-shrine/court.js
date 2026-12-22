// The ground: the inner court before the shrine and round its sides, the outer square with its channel strips of paler
// stone, the street; the row that parts them (photos nd22, bl07, c2015-masjed): two white cabins, the canopied way
// between them, a low wall with a pierced metal fence; benches, bins, bicycle rails, lamp masts.
import { CylinderGeometry, Group, PlaneGeometry } from 'three';
import { shared } from './context.js';
import { Bag, box, face, moulding } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/court', name: { fa: 'صحن، میدان و ورودی‌ها', en: 'The court, the square and the entrances' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 300, d: 320, h: 12 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-square', 'places/alaeddin-hossein-shrine/NOTES.md#court'],
  budget: { tris: 60000 },
};
export const MASTS = [[13.4, 45, 9], [-22.5, 37.5, 9], [35, 24, 10], [34, -34, 10], [34, -70, 10], [-24, 74, 9], [24, 78, 9]];
export function build(ctx) {
  const { M } = shared(ctx), B = new Bag('court'), F = new Bag('court-floor'), G = new Group(); G.name = 'court';
  F.add(M.asphalt, new PlaneGeometry(460, 460).rotateX(-Math.PI / 2).translate(0, -0.1, 0)); F.add(M.paving, box(-34, 62, -0.09, 0, -104, 68)); F.add(M.paving, box(-20, 48, -0.09, 0, 68, 94)); F.add(M.paving, box(-66, -34, -0.09, -0.02, 24.4, 36));
  // strips of paler travertine set diagonally across the outer square (bl07)
  const strip = (x0, z0, x1, z1, w = 0.34) => { const l = Math.hypot(x1 - x0, z1 - z0); F.add(M.render, new PlaneGeometry(l, w).rotateX(-Math.PI / 2).rotateY(-Math.atan2(z1 - z0, x1 - x0)).translate((x0 + x1) / 2, 0.004, (z0 + z1) / 2)); };
  for (let i = -3; i < 4; i++) { strip(i * 11 - 6, 38, i * 11 + 20, 70); strip(i * 11 + 12, 38, i * 11 - 14, 70); } strip(-30, 38.2, 36, 38.2);  for (const x of [-14, 0.4, 14.6]) strip(x, 13.4, x, 34, 0.3); strip(-14, 24, 14.6, 24, 0.3);
  // two cabins with blue frames, windows and sign boards (their texts are not modelled)
  for (const [x0, x1] of [[-18.7, -11.8], [-5.0, 1.8]]) {
    const z0 = 34.2, z1 = 36.7, h = 2.55; B.add(M.cabin, box(x0, x1, 0.12, h, z0, z1)); B.add(M.blue, box(x0 - 0.03, x1 + 0.03, h, h + 0.09, z0 - 0.03, z1 + 0.05)); B.add(M.blue, box(x0 - 0.02, x1 + 0.02, 0.0, 0.14, z0 - 0.02, z1 + 0.02)); for (const x of [x0, x1 - 0.1, (x0 + x1) / 2 - 0.05]) B.add(M.blue, box(x, x + 0.1, 0.1, h, z1, z1 + 0.025));
    const w0 = x0 + 1.5; B.add(M.dark, box(w0, w0 + 1.6, 1.15, 1.95, z1, z1 + 0.02)); for (let i = 0; i <= 8; i++) B.add(M.cabin, box(w0 + i * 0.2 - 0.015, w0 + i * 0.2 + 0.015, 1.15, 1.95, z1 + 0.02, z1 + 0.04)); B.add(M.cabin, box(w0 - 0.05, w0 + 1.65, 1.5, 1.55, z1 + 0.02, z1 + 0.045));
    B.add(M.dark, box(x1 - 1.35, x1 - 0.5, 0.15, 2.2, z1, z1 + 0.02)); for (const d of [-1.4, -0.52]) B.add(M.blue, box(x1 + d, x1 + d + 0.06, 0.15, 2.25, z1, z1 + 0.05)); B.add(M.blue, box(x1 - 1.7, x1 - 0.1, 2.66, 3.14, z1 - 0.2, z1 - 0.1)); B.add(M.iron, box(x0 + 0.35, x0 + 1.15, 0.45, 2.1, z1 + 0.01, z1 + 0.03));
    for (let x = x0 + 0.23; x < x1; x += 0.46) B.add(M.iron, box(x - 0.012, x + 0.012, 0.14, h, z1 - 0.005, z1 + 0.012)); }
  // the canopy over the way in: a dark sloped roof on thin posts, rails to keep the queue
  B.add(M.tin, box(-12.4, -4.6, 3.3, 3.42, 33.2, 37.2)); B.add(M.tin, box(-12.4, -4.6, 3.12, 3.34, 37.1, 37.2)); for (const x of [-11.5, -8.4, -5.2]) for (const z of [33.6, 36.9]) B.add(M.iron, new CylinderGeometry(0.05, 0.05, 3.3, 8).translate(x, 1.65, z)); for (const x of [-10.2, -7]) B.add(M.iron, box(x - 0.02, x + 0.02, 0.95, 1.0, 33.8, 36.6), undefined);
  // the low wall with its pierced fence: right of the cabins to the mosque, left to the clock tower's base
  const fence = (x0, x1, z) => { B.add(M.basalt, box(x0, x1, 0, 0.62, z - 0.22, z + 0.22)); B.add(M.render, box(x0, x1, 0.62, 0.7, z - 0.26, z + 0.26)); const n = Math.max(1, Math.round((x1 - x0) / 2.4)), w = (x1 - x0) / n;
    for (let i = 0; i <= n; i++) B.add(M.soffit, box(x0 + i * w - 0.04, x0 + i * w + 0.04, 0.7, 2.05, z - 0.04, z + 0.04)); B.add(M.soffit, box(x0, x1, 2.0, 2.05, z - 0.03, z + 0.03)); B.add(M.fence, face([[x0, 0.72], [x1, 0.72], [x1, 2.0], [x0, 2.0]]).translate(0, 0, z)); };
  fence(2.6, 10.5, 34.6); fence(-19.6, -18.7, 34.6);
  for (const x of [2.2, 10.3]) { B.add(M.basalt, box(x - 0.4, x + 0.4, 0, 2.2, 34.2, 35)); B.add(M.render, box(x - 0.48, x + 0.48, 2.2, 2.34, 34.12, 35.08)); B.add(M.dark, new CylinderGeometry(0.04, 0.05, 0.3, 8).translate(x, 2.48, 34.6)); B.add(M.globe, new CylinderGeometry(0.17, 0.1, 0.34, 6).translate(x, 2.8, 34.6)); B.add(M.dark, new CylinderGeometry(0.02, 0.2, 0.16, 6).translate(x, 3.05, 34.6)); }
  // stone benches, bins, bicycle rails on the east side
  for (const [x, z] of [[-20, 45], [-20, 61], [18, 52.5], [-8, 72]]) { B.add(M.render, box(x - 0.9, x + 0.9, 0.36, 0.46, z - 0.25, z + 0.25)); for (const s of [-0.65, 0.65]) B.add(M.render, box(x + s - 0.12, x + s + 0.12, 0, 0.36, z - 0.2, z + 0.2)); }
  B.add(M.dark, box(14.35, 14.8, 0, 0.85, 7.7, 8.15)); B.add(M.dark, box(14.3, 14.85, 0.85, 1.05, 7.65, 8.2)); for (const x of [17, 18.2, 19.4, 20.6]) { const g = moulding([[-0.3, 0], [-0.3, 0.6], [0.3, 0.6], [0.3, 0]], 0.04, 0.04); B.add(M.iron, g.translate(x, 0, 14)); }
  for (const [x, z, h] of MASTS) { B.add(M.iron, new CylinderGeometry(0.06, 0.11, h, 10).translate(x, h / 2, z)); B.add(M.iron, box(x - 0.75, x + 0.75, h - 0.08, h, z - 0.04, z + 0.04)); for (const s of [-0.7, 0, 0.7]) { const g = box(-0.24, 0.24, -0.16, 0.16, -0.12, 0.08), l = box(-0.2, 0.2, -0.12, 0.12, 0.08, 0.1); for (const [m, q] of [[M.dark, g], [M.led, l]]) B.add(m, q.rotateX(0.5).rotateY(s * 0.9).translate(x + s, h + 0.2, z)); } }
  const fl = F.group(false); fl.name = 'floor'; G.add(fl, B.group((m) => m !== M.led && m !== M.globe)); G.userData.floors = [fl]; return G;
}
