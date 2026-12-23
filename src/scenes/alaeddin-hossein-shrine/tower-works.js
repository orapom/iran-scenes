// Inside the clock tower. ASSUMED: no picture was found (NOTES.md#assumed-without-a-picture). Its walls and pierced arches are rooms.js, true to the outside; here what
// such a tower must have for the clock to be wound and mended: an iron stair in short flights round the shaft's walls, and under the roof a floor of planks
// with the works in their frame, rods to the four dials, weights and a pendulum.
import { CylinderGeometry, Group, TorusGeometry } from 'three';
import { CLOCK } from './plan.js';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { roomLight } from './room-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tower-works', name: { fa: 'پله و چرخ‌های ساعت برج (حدسی، بی‌عکس)', en: "The tower's stair and clock works (assumed, no picture)" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.8, d: 3.8, h: 17 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#assumed-without-a-picture'], budget: { tris: 9000 },
};
const C = CLOCK, cx = (C.x0 + C.x1) / 2, cz = (C.z0 + C.z1) / 2, h = (C.x1 - C.x0) / 2 - 0.55, W = 0.62, TOP = 15.6;
export function towerWorks(B, R) {
  const iron = R.mat(null, { col: '#6d7274' }), wood = R.mat(null, { col: '#8d6a48' }), brass = R.mat(null, { col: '#b08a4a' }), dark = R.mat(null, { col: '#34383a' }), white = R.mat(null, { col: '#e9e6dd' });
  // a flight along each wall in turn: seven steps of 0.2 m, a square landing in the corner
  const put = (k, m, g) => B.add(m, g.rotateY(-k * Math.PI / 2).translate(cx, 0, cz)), run = 2 * h - 2 * W, n = 7, r = 0.2; let y = 0.03;
  for (let f = 0; y < TOP - 0.1; f++) { const k = f % 4; for (let i = 0; i < n && y < TOP - 0.05; i++) { y += r; const x = -h + W + (i + 0.5) * run / n; put(k, iron, box(x - run / n / 2 - 0.02, x + run / n / 2, y - 0.03, y, -h + 0.02, -h + W)); if (i % 2 === 0) put(k, dark, box(x - 0.012, x + 0.012, y, y + 0.92, -h + W - 0.03, -h + W - 0.006)); }
    put(k, iron, box(h - W, h - 0.02, y - 0.03, y, -h + 0.02, -h + W)); const a = Math.atan2(n * r, run), L = Math.hypot(n * r, run); for (const [o, t] of [[0.92, 0.022], [-0.06, 0.05]]) put(k, dark, box(-L / 2, L / 2, -t, t, -h + W - 0.03, -h + W - 0.005).rotateZ(a).translate(0, y - n * r / 2 + o, 0)); put(k, dark, box(h - W - 0.02, h - W + 0.01, y, y + 0.95, -h + W - 0.03, -h + W)); }
  // the floor under the clock, open where the stair comes up; the works
  B.add(wood, box(cx - h, cx + h, TOP, TOP + 0.06, cz - h + 0.75, cz + h)); for (const x of [-1.2, 0, 1.2]) B.add(wood, box(cx + x - 0.07, cx + x + 0.07, TOP - 0.16, TOP, cz - h, cz + h));
  const Y = TOP + 0.06, z = cz + 0.35; for (const x of [-0.42, 0.42]) for (const d of [-0.28, 0.28]) B.add(dark, box(cx + x - 0.03, cx + x + 0.03, Y, Y + 1.35, z + d - 0.03, z + d + 0.03)); for (const q of [0.55, 1.32]) for (const d of [-0.28, 0.28]) B.add(dark, box(cx - 0.45, cx + 0.45, Y + q - 0.03, Y + q + 0.03, z + d - 0.03, z + d + 0.03));
  for (const [x, q, s, d] of [[-0.18, 0.86, 0.24, -0.1], [0.17, 0.84, 0.15, -0.1], [0.05, 1.12, 0.12, 0.06], [-0.2, 0.84, 0.13, 0.12], [0.24, 1.08, 0.08, 0.06]]) { B.add(brass, new TorusGeometry(s, 0.018, 5, 28).translate(cx + x, Y + q, z + d)); for (let i = 0; i < 3; i++) B.add(brass, box(-s, s, -0.008, 0.008, -0.006, 0.006).rotateZ(i * Math.PI / 3).translate(cx + x, Y + q, z + d)); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; B.add(brass, box(-0.007, 0.007, -0.012, 0.012, -0.012, 0.012).translate(0, s + 0.022, 0).rotateZ(a).translate(cx + x, Y + q, z + d)); } }
  B.add(dark, new CylinderGeometry(0.09, 0.09, 0.4, 14).rotateZ(Math.PI / 2).translate(cx - 0.1, Y + 0.62, z)); B.add(iron, box(cx - 0.006, cx + 0.006, Y - 1.1, Y + 1.2, z + 0.34, z + 0.352)); B.add(brass, new CylinderGeometry(0.13, 0.13, 0.03, 20).rotateX(Math.PI / 2).translate(cx, Y - 1.15, z + 0.346)); for (const x of [-0.24, 0.1]) { B.add(dark, new CylinderGeometry(0.005, 0.005, 6, 3).translate(cx + x, Y - 2.4, z)); B.add(iron, new CylinderGeometry(0.08, 0.08, 0.5, 12).translate(cx + x, Y - 5.6, z)); }
  B.add(iron, new CylinderGeometry(0.014, 0.014, 0.5, 6).translate(cx, Y + 1.56, z)); B.add(brass, new CylinderGeometry(0.1, 0.1, 0.05, 16).translate(cx, Y + 1.7, z)); B.add(iron, box(cx - h, cx + h, Y + 1.69, Y + 1.71, z - 0.01, z + 0.01)); B.add(iron, box(cx - 0.01, cx + 0.01, Y + 1.69, Y + 1.71, cz - h, cz + h)); B.add(white, box(cx - 0.05, cx + 0.05, 17.28, 17.38, cz - 0.5, cz - 0.4));
}
export function build(ctx) { shared(ctx); const B = new Bag('tower-works'), G = new Group(), R = roomLight(ctx, { box: [C.x0, C.x1, 0, 17.4, C.z0, C.z1], amb: 0.6 }); towerWorks(B, R); G.add(B.group(false)); return G; }
