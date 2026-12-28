// The old shrine of Shah Hamzeh, as the photo of the 1950s shows it (hamzeh-1): a long low whitewashed front with arches of every kind, earth
// roofs, two stout minarets on its edge and the egg-shaped dome behind. It was pulled down about 1981. The state of 1927 is taken to be the
// same (Binning saw such domes in 1850); depth, back and the way it looks are INFERRED (NOTES.md#shah-hamzeh-shrine).
import { Group } from 'three';
import { Bufs } from '../geo.js';
import { mats } from '../mats.js';
import { wall } from './wall.js';
import { dome } from './dome.js';
import { minaret } from './minaret.js';
import { court, CT } from './court.js';
import { inside } from './inside.js';

export const meta = {
  id: 'kazerun-bazaar/hamzeh-shrine', name: { fa: 'بقعهٔ قدیم شاه‌حمزه', en: 'The old shrine of Shah Hamzeh' }, kind: 'building', place: 'kazerun-bazaar', made: 'code',
  size: { w: 23.3, d: 10.5, h: 14 }, sources: ['places/kazerun-bazaar/NOTES.md#shah-hamzeh-shrine'], budget: { tris: 40000 },
};
// own frame: x to the right as one stands before the front, 0 at the door's middle; z towards the viewer, 0 at the front
export const HZ = { x: 165.1, z: 175.1, yaw: -0.927, x0: -10.5, x1: 12.8, d: 10.5, h: 4.2, dome: [1.24, -5.2] };
const S = Math.sin(HZ.yaw), C = Math.cos(HZ.yaw);
export const hzWorld = (u, v) => [HZ.x + u * C + v * S, HZ.z - u * S + v * C];
export const hzLocal = (x, z) => { const a = x - HZ.x, b = z - HZ.z; return [a * C - b * S, a * S + b * C]; };
export const inHamzeh = (x, z, pad = 0) => { const [u, v] = hzLocal(x, z); return u > CT.x0 - 0.8 - pad && u < CT.x1 + 0.8 + pad && v < CT.out + 1 + pad && v > -HZ.d - pad; };
const topAt = (x) => HZ.h + 0.05 * Math.sin(x * 0.45 + 1) - 0.004 * (x + 10);   // the edge of the roof is not level
const DARK = [0.05, 0.042, 0.035];

function door(B, o, z) {   // two dark plank leaves with nails and a ring, thrown open into the passage, under a fan light
  const w = B.of('wood'), p = B.of('paint'), h = 1.98, m = -0.06, hw = o.w / 2; for (const s of [-1, 1]) { const x = o.x + s * (hw + 0.03), W = hw - 0.012, zz = z + m - W / 2 - 0.03; w.box(x, 0.03, zz, 0.05, h, W, { col: [0.2, 0.15, 0.11], sky: 0.5, lamp: 0.4 });
    for (const y of [0.3, 0.95, 1.6]) { w.box(x - s * 0.03, y, zz, 0.025, 0.09, W - 0.04, { col: [0.26, 0.2, 0.14], sky: 0.5, lamp: 0.4 }); for (let i = 0; i < 4; i++) p.box(x - s * 0.048, y + 0.03, zz - W / 2 + 0.07 + i * (W - 0.14) / 3, 0.02, 0.03, 0.03, { col: [0.05, 0.045, 0.04], sky: 0.5 }); } p.bar([x - s * 0.05, 1.12, zz - W * 0.36], [x - s * 0.05, 1.02, zz - W * 0.3], 0.016, { col: [0.06, 0.05, 0.045], sky: 0.5 }); }
  w.box(o.x, 2, z + 0.05, o.w, 0.09, 0.1, { col: [0.24, 0.18, 0.13], sky: 0.7 }); for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; w.bar([o.x, 2.09, z + 0.05], [o.x + Math.cos(a) * o.w * 0.48, 2.09 + Math.sin(a) * 0.42, z + 0.05], 0.025, { col: [0.45, 0.4, 0.33], sky: 0.7 }); }
}
export function shrine(B) {
  const { x0, x1, d, h } = HZ, void_ = { back: 'paint', col: DARK, shade: 0.35, lamp: 0 };
  wall(B, 'lime', { x0, x1, top: topAt, lamp: 0.22, openings: [
    { x: -8.95, w: 1, foot: 0, spring: 1.75, rise: 0.5, kind: 'round', depth: 2.6, ...void_ },
    { x: -7.05, w: 1, foot: 0, spring: 1.75, rise: 0.52, kind: 'round', depth: 2.6, ...void_ },
    { x: -4.4, w: 1.95, foot: 0, spring: 2.2, rise: 1.25, depth: 1.5, shade: 0.55, inner: [{ x: -4.95, w: 0.72, foot: 0, spring: 1.75, kind: 'flat', depth: 0.3, ...void_ }, { x: -3.92, w: 0.5, foot: 2.05, spring: 2.8, kind: 'flat', depth: 0.25, ...void_, grille: true }] },
    { x: 0, w: 2.85, foot: 0, spring: 2.1, rise: 1.55, depth: 0.42, shade: 0.88, inner: [{ x: 0, w: 1.02, foot: 0, spring: 2.06, rise: 0.5, kind: 'round', depth: 0.5, back: null, shade: 0.6, leaf: door }] },
    { x: 4.12, w: 2.75, foot: 0.35, spring: 2.05, rise: 1.5, depth: 0.16, shade: 0.92, inner: [{ x: 4.12, w: 0.8, foot: 2.36, spring: 3.14, kind: 'flat', depth: 0.3, ...void_, grille: true }] },
    { x: 9.3, w: 3.95, foot: 0, spring: 2.6, rise: 0.95, depth: 0.12, shade: 0.94, inner: [
      { x: 8.2, w: 1.72, foot: 0, spring: 1.75, rise: 0.82, kind: 'round', depth: 3.2, shade: 0.13, lamp: 0.02, inner: [] }, { x: 10.4, w: 1.72, foot: 0, spring: 1.75, rise: 0.82, kind: 'round', depth: 3.2, shade: 0.13, lamp: 0.02, inner: [] },
      { x: 9.25, w: 0.5, foot: 2.72, spring: 3.08, kind: 'flat', depth: 0.3, ...void_ }] },
  ] });
  // five plaques under the grille window (their words cannot be read: plain), two notices by the door
  const p = B.of('paint'), f = B.of('lime'); [3.55, 4.02, 4.45, 4.88, 5.3].forEach((x, i) => f.box(x, 0.98 + 0.015 * (i % 2), -0.15, 0.36, 0.38 + 0.02 * (i % 3), 0.05, { col: [0.62, 0.6, 0.55] }));
  p.box(-1.12, 1.35, -0.41, 0.3, 0.42, 0.02, { col: [0.55, 0.53, 0.46] }); p.box(-0.76, 1.42, -0.41, 0.24, 0.34, 0.02, { col: [0.6, 0.57, 0.49] });
  // the other walls: rubble under old plaster, blind
  const V = B.of('old'), q = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let i = 0; i < n; i++) { const g = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u = g(i / n), v = g((i + 1) / n); V.quad([u[0], 0, u[1]], [v[0], 0, v[1]], [v[0], topAt(v[0]), v[1]], [u[0], topAt(u[0]), u[1]], { lamp: 0.05 }); } };
  q([x1, 0], [x1, -d]); q([x1, -d], [x0, -d]); q([x0, -d], [x0, 0]);
  // the roof: rolled earth, sagging a little, and along the front a cornice of small rounded teeth on a thin ledge
  B.of('clay').sheet(26, 12, (u, v) => { const x = x0 + (x1 - x0) * u, z = -d * v, e = Math.min(1, v * 12, (1 - v) * 12, u * 20, (1 - u) * 20); return { p: [x, topAt(x) + 0.03 + e * (0.07 + 0.05 * Math.sin(x * 0.8) * Math.sin(z * 0.9)), z], uv: [x, -z] }; });
  const Lm = B.of('lime'); for (let x = x0; x < x1 - 0.1; x += 0.29) { const y = topAt(x), j = 0.02 * Math.sin(x * 9); Lm.box(x + 0.15, y - 0.13 + j, 0.04, 0.17, 0.11, 0.1, { col: [0.94, 0.92, 0.88], skip: '' }); }
  for (let x = x0; x < x1 - 0.1; x += 2.33) Lm.box(x + 1.165, topAt(x + 1.165) - 0.03, -0.06, 2.36, 0.075, 0.36, { col: [0.96, 0.94, 0.9], skip: '' });
  dome(B, HZ.dome[0], h, HZ.dome[1]); minaret(B, -5.9, h - 0.02, -1.0, { h: 3.95, turn: 0.2, lean: 0.004 }); minaret(B, 6.4, h - 0.02, -1.15, { h: 4.3, turn: 0.35, lean: -0.003 });
}
export function hamzehAt(M) { const B = new Bufs(), g = new Group(); shrine(B); inside(B, HZ.h); court(B); B.meshes(M, g); g.name = 'hamzeh'; g.position.set(HZ.x, 0, HZ.z); g.rotation.y = HZ.yaw; g.updateMatrixWorld(true); return g; }
export function build(ctx) { const g = hamzehAt(mats(ctx)); g.position.set(0, 0, 0); g.rotation.y = 0; const o = new Group(); o.add(g); return o; }
