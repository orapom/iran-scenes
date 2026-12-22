// The trees of the valley, each where a crown shows in the satellite view: walnuts and willows by the stream, poplars in
// rows and clumps, elms, and the apricot and apple orchards of the south bank (kinds from c30, c65, c66, mn-2831653).
import { Group, Vector3 } from 'three';
import { TREES, CAM } from './plan.js';
import { heights, ss } from './heights.js';
import { trees3d } from './trees3d.js';
import { rng, noise2 } from '../../tex.js';

export const meta = {
  id: 'kandovan/trees', name: { fa: 'درختان دره', en: 'Trees of the valley' }, kind: 'tree', place: 'kandovan', made: 'code',
  size: { w: 660, d: 420, h: 60 }, sources: ['places/kandovan/NOTES.md#trees'], budget: { tris: 700000 },
};
const TINT = { poplar: [[0.17, 0.215, 0.075], [0.2, 0.235, 0.085]], willow: [[0.17, 0.205, 0.105], [0.2, 0.225, 0.12]], elm: [[0.09, 0.14, 0.05], [0.115, 0.16, 0.06]], walnut: [[0.105, 0.155, 0.055], [0.125, 0.17, 0.065]], apricot: [[0.14, 0.18, 0.07], [0.16, 0.2, 0.08]] };
export function build(ctx) {
  const T = heights(), r = rng(6001), n = noise2(6002, 64), R = (a, b) => a + r() * (b - a), list = [], posts = [];
  const ca = CAM.yaw * Math.PI / 180, ey = T.height(CAM.x, CAM.d) + CAM.up;
  for (const [x, d, room] of TREES) {
    if (d < -235 || T.waterAt(x) && Math.abs(d - T.waterAt(x)[1]) < 4.5) continue;
    if (T.roads.some((q) => q.pts.some((p) => Math.hypot(p[0] - x, p[1] - d) < q.w + 0.6)) || T.houses.some((h) => Math.abs((x - h.x) * h.rx + (d - h.d) * h.rd) < h.w / 2 + 1 && Math.abs((x - h.x) * h.fx + (d - h.d) * h.fd) < h.dp / 2 + 1)) continue;
    const q = n(x * 0.06, d * 0.06), z = r(), orchard = d < -95 || (x > 60 && d < -45), kind = orchard ? (z < 0.62 ? 'apricot' : z < 0.8 ? 'walnut' : z < 0.92 ? 'poplar' : 'elm') : q > 0.6 ? 'poplar' : z < 0.35 ? 'walnut' : z < 0.6 ? 'willow' : z < 0.85 ? 'elm' : 'poplar';
    let h = kind === 'poplar' ? R(10, 17) : kind === 'apricot' ? R(3.8, 6) : kind === 'willow' ? R(7, 11) : R(7, 12.5); if (room < 2) h *= 0.8;
    // the viewpoint looks over the crowns before it: trees that would stand in the picture's middle are low ones
    const dx = x - CAM.x, dd = d - CAM.d, f = dd * Math.cos(ca) - dx * Math.sin(ca), s = Math.abs(dx * Math.cos(ca) + dd * Math.sin(ca)), y = T.height(x, d);
    if (f > -6 && f < 130 && s < f * 0.8 + 6) { if (f < 30) continue; const cap = ey - f * (0.15 - 0.11 * ss(0.3, 0.7, s / f)) - y; if (cap < 2.6) continue; if (h > cap) h = cap * R(0.8, 1); }
    const t = TINT[kind][r() < 0.5 ? 0 : 1], m = R(0.82, 1.16); list.push({ kind: h < 6 && kind !== 'apricot' ? 'apricot' : kind, x, y: y - 0.2, z: -d, h, tint: t.map((v) => v * m), lite: f < 0 ? 0.16 : f < 60 ? 0.8 : f < 110 ? 0.42 : 0.22, wk: R(0.8, 1.25) }); posts.push([x, -d, 0.22]);
  }
  // thickets of bramble and willow shoots on the banks and orchard edges of this side
  for (let k = 0; k < 650; k++) {
    const x = R(-120, 190), d = R(-96, 4), dx = x - CAM.x, dd = d - CAM.d, f = dd * Math.cos(ca) - dx * Math.sin(ca); if (f < 9 || n(x * 0.05 + 9, d * 0.05) < 0.4 || Math.abs(d - T.waterAt(x)[1]) < 5.5) continue;
    if (T.roads.some((q) => q.pts.some((p) => Math.hypot(p[0] - x, p[1] - d) < q.w + 1.3)) || T.houses.some((h) => Math.abs((x - h.x) * h.rx + (d - h.d) * h.rd) < h.w / 2 + 1 && Math.abs((x - h.x) * h.fx + (d - h.d) * h.fd) < h.dp / 2 + 1)) continue;
    const m = R(0.75, 1.15); list.push({ kind: 'bush', x, y: T.height(x, d) - 0.1, z: -d, h: R(1.2, 2.6) * (f < 40 ? 0.8 : 1.15), tint: [0.125 * m, 0.17 * m, 0.065 * m], wk: R(0.9, 1.6), lite: f < 40 ? 1 : 0.35 });
  }
  // tall grass and mallow in the meadow before the viewpoint
  for (let k = 0; k < 1500; k++) {
    const s = R(-1, 1), f = 7 + 40 * r() * r(), x = CAM.x - Math.sin(ca) * f + Math.cos(ca) * s * f * 0.95, d = CAM.d + Math.cos(ca) * f + Math.sin(ca) * s * f * 0.95;
    if (T.roads.some((q) => q.pts.some((p) => Math.hypot(p[0] - x, p[1] - d) < q.w + 0.8)) || T.houses.some((h) => Math.abs((x - h.x) * h.rx + (d - h.d) * h.rd) < h.w / 2 + 0.4 && Math.abs((x - h.x) * h.fx + (d - h.d) * h.fd) < h.dp / 2 + 0.4)) continue;
    const dry = n(x * 0.15 + 3, d * 0.15), m = R(0.8, 1.2), c = dry > 0.5 ? [0.33, 0.27, 0.13] : [0.16, 0.2, 0.075]; list.push({ kind: 'bush', x, y: T.height(x, d) - 0.12, z: -d, h: R(0.35, 0.95), tint: c.map((v) => v * m), wk: R(0.7, 1.3), lite: 0.22 });
  }
  const g = new Group(), W = trees3d(), cell = new Map(), sunny = new Vector3(0.45, 0.75, 0.4).normalize();
  for (const t of list) { const k = Math.floor(t.x / 110) * 64 + Math.floor(t.z / 90); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(t); }
  for (const [k, l] of cell) W.plant(g, l, sunny, 931 + k);   // in patches, so those out of view are not drawn
  g.traverse((o) => { if (o.isMesh) { o.receiveShadow = false; o.userData.noCollide = true; } }); g.userData.posts = posts; g.userData.count = list.length;
  g.userData.update = (t) => { W.uniforms.uTime.value = t; };
  g.userData.applyColors = (col, night) => { W.leafMat.color.setScalar(1 - 0.55 * night); W.woodMat.color.setScalar(1 - 0.55 * night); };
  return g;
}
