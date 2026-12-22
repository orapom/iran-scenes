// The old door of the Nasir al-Mulk Mosque's entrance (r32): two tall leaves of worn walnut boards that stand open into the vestibule, each held by three
// iron straps with a row of domed studs; between them a cartouche of forged iron, its ends curling out like tendrils; a knocker; a dark plate at the foot.
import { Group, Matrix4, SphereGeometry, TubeGeometry, TorusGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { box, Parts } from './arch.js';
import { triMat } from './mat/tri.js';
import { Color } from 'three';
import { stoneTexture, woodTexture } from './tex.js';

export const meta = {
  id: 'nasir-al-mulk/portal-door', name: { fa: 'در کهنهٔ ورودی', en: 'Old entrance door' }, kind: 'building-part', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.7, d: 0.09, h: 2.35 }, sources: ['SOURCES.md r30 r32'], budget: { tris: 5200 },
};
let iron = null, old = null;
const oldWood = () => (old ||= triMat(woodTexture(), 1.4, { key: 'wood', color: new Color(1.9, 1.5, 1.15), roughness: 0.75, sky: 0.7 }));
const ironMat = () => (iron ||= triMat(stoneTexture(), 0.5, { key: 'iron', color: 0x57524a, roughness: 0.5, metalness: 0.35, sky: 0.7 }));
const W = 0.7, H = 2.35;
// one leaf in its own plane: x from the hinge (0) to W, y up, its ironwork toward +z
function leaf(P, M) {
  const add = (m, ...l) => P.add(m, ...l.map((g) => g.applyMatrix4(M))), wood = oldWood(), f = ironMat();
  add(wood, ...[0, 1, 2].map((i) => box(W / 3 - 0.006, H, 0.06, (i + 0.5) * W / 3, 0, 0)), box(W, H, 0.045, W / 2, 0, 0), box(0.05, H, 0.085, W - 0.025, 0, 0)); add(f, box(W, 0.26, 0.012, W / 2, 0, 0.034));
  const rows = [0.36, 1.2, 2.02]; for (const y of rows) { add(f, box(W - 0.05, 0.036, 0.014, W / 2, y - 0.018, 0.036)); for (let i = 0; i < 7; i++) add(f, new SphereGeometry(0.026, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.8).translate(0.07 + i * (W - 0.14) / 6, y, 0.04)); }
  const tube = (pts, r = 0.0085) => add(f, new TubeGeometry(new CatmullRomCurve3(pts.map(([x, y]) => new Vector3(W / 2 + x, y, 0.04))), 40, r, 5));
  for (const [y0, y1, s] of [[1.3, 1.88, 1], [1.1, 0.5, -1]]) for (const e of [-1, 1]) {   // from the middle strap up (and down): out, along the side, a lobe, in to the tip, and its two curls
    const h = y1 - y0; tube([[e * 0.29, y0 - s * 0.03], [e * 0.25, y0 + h * 0.02], [e * 0.2, y0 + h * 0.12], [e * 0.21, y0 + h * 0.3], [e * 0.15, y0 + h * 0.42], [e * 0.16, y0 + h * 0.6], [e * 0.1, y0 + h * 0.72], [e * 0.02, y0 + h * 0.8]]);
    tube([[e * 0.01, y0 + h * 0.8], [e * 0.07, y0 + h * 0.86], [e * 0.1, y0 + h * 0.95], [e * 0.06, y0 + h * 1.0], [e * 0.035, y0 + h * 0.93]]); tube([[e * 0.01, y0 + h * 0.84], [e * 0.045, y0 + h * 0.98], [0, y0 + h * 1.12]]);
  }
  add(f, new TorusGeometry(0.045, 0.009, 6, 16).translate(W * 0.5, 1.56, 0.05), box(0.05, 0.13, 0.02, W * 0.5, 1.6, 0.045));
}
// at: the doorway's frame (u across, v inward), `v` where the leaves hang, half the opening `o2`, the floor's height `y`; each leaf turned open by its angle
export function build(ctx = {}, { M = new Matrix4(), v = 0, o2 = 0.71, y = 0, open = [1.9, 1.62] } = {}) {
  const P = new Parts(), g = new Group(); for (const [i, s] of [-1, 1].entries()) leaf(P, M.clone().multiply(new Matrix4().makeTranslation(s * (o2 + 0.02), y, v)).multiply(new Matrix4().makeRotationY(s > 0 ? Math.PI + open[i] : -open[i])).multiply(s > 0 ? new Matrix4() : new Matrix4().makeRotationY(Math.PI).setPosition(W, 0, 0)));   // (the ironwork on the street side, which the open leaf turns to the way through)
  g.add(P.build('portal-door')); g.name = 'portal-door'; return g;
}
