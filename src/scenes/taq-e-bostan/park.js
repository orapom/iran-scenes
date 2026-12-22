// Where the park's trees and shrubs stand (kinds and builder: trees.js), and the stones: the pale row along the pond, the
// blocks lining the channel, the fallen boulders at the cliff's foot, the one big boulder on the walk.
import { InstancedMesh, Object3D, Color, IcosahedronGeometry, Float32BufferAttribute, Group } from 'three';
import { rng, noise2 } from '../../tex.js';
import { shared } from './context.js';
import { SITE } from './site.js';
import { groundY, pondD, channelD } from './ground.js';
import { trees3d } from './trees.js';

export const meta = {
  id: 'taq-e-bostan/park', name: { fa: 'درختان و سنگ‌های باغ', en: 'Trees and stones of the park' }, kind: 'plant', place: 'taq-e-bostan', made: 'code',
  size: { w: 250, d: 120, h: 32 }, sources: ['refs itto-taghe-bustan-kermanshah, wm-01, wm-07, wm-10'], budget: { tris: 120000 },
};
export function plants(face) {
  const r = rng(5501), R = (a, b) => a + r() * (b - a), out = [];
  const T = (kind, x, z, h, tint, extra = {}) => out.push({ kind, x, y: extra.y ?? groundY(x, z) - 0.05, z, h, tint, ...extra });
  const green = () => [0.115 + R(0, 0.04), 0.165 + R(0, 0.04), 0.065];
  // the two great plane trees left of the arches, one crown from the pond
  T('chenar', -18.8, 5.6, 26, [0.105, 0.15, 0.052], { wk: 1.0 }); T('chenar', -27.6, 5.2, 30, [0.11, 0.158, 0.055], { wk: 1.12 });
  // the row on the left bank, tall and thin-trunked
  for (let k = 0; k < 10; k++) T(r() < 0.35 ? 'poplar' : 'elm', R(-118, -72), R(4, 80), R(13, 21), green(), { wk: R(0.8, 1.1) });
  // the hill on the right: pines at its top, broad trees nearer, framing the edge
  for (let k = 0; k < 13; k++) T('pine', R(58, 92), R(-32, -14), R(11, 18), [0.062, 0.1, 0.055], { wk: R(0.8, 1.25) });
  for (const [x, z, h] of [[66, 8, 15], [77, 13, 19], [92, 24, 20], [100, 44, 18], [104, 66, 21]]) T('elm', x, z, h, [0.15, 0.2, 0.075], { wk: R(0.85, 1.1) });
  for (let k = 0; k < 16; k++) T('bush', R(50, 95), R(-22, 4), R(0.6, 1.8), [0.17, 0.21, 0.09]);
  // the belt of trees behind the near bank (wm-07): what one sees looking back from the iwans
  for (let k = 0; k < 24; k++) T(k % 5 === 2 ? 'poplar' : 'elm', -78 + k * 7.4 + R(-2.5, 2.5), R(100, 122), R(11, 19), green(), { wk: R(0.85, 1.15), nk: 0.7 });
  // shrubs at the cliff's foot and the light willow bushes on the grass strip
  for (let k = 0; k < 13; k++) T('bush', R(-62, -12), R(-1, 3), R(1.0, 2.3), [0.14, 0.19, 0.075]);
  for (const [x, z, h] of [[-12.5, 17.2, 3.0], [14.8, 7.4, 2.4], [21, 7.6, 2.0], [33.6, 7.7, 1.9], [47.4, 5, 2.2], [40, 1.4, 2.4], [50, 7, 1.6]]) T('bush', x, z, h, [0.23, 0.3, 0.12], { nk: 1.6 });
  // small dark tufts rooted in the cliff's joints
  for (let k = 0; k < 46; k++) { const x = R(-85, 48), y = R(7, 48) * (x > 20 ? 0.45 : 1); if (x > -12 && x < 24 && y < 21) continue; out.push({ kind: 'bush', x, y: y - 0.2, z: face(x, y) + 0.1, h: R(0.35, 0.95), tint: [0.16, 0.2, 0.1], wk: 0.9, nk: 0.4 }); }
  return out;
}
function boulder(seed, detail) {
  const g = new IcosahedronGeometry(1, detail), p = g.attributes.position, n = noise2(seed, 16), c = new Float32Array(p.count * 3), r = rng(seed), cuts = Array.from({ length: 9 }, () => { const a = r() * 6.28, y = r() * 2 - 1, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q, 0.62 + r() * 0.3]; });
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); for (const [a, b, d, e] of cuts) { const q = x * a + y * b + z * d - e; if (q > 0) { x -= a * q * 0.9; y -= b * q * 0.9; z -= d * q * 0.9; } }   // flat broken faces
    const k = 0.94 + n(x * 2.3 + 4, z * 2.3 + y * 3) * 0.14; p.setXYZ(i, x * k, y * k, z * k); c.fill(0.8 + 0.2 * n(x * 3 + 9, y * 3 + z), i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new Float32BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
}
export function stones(T) {
  const r = rng(5601), R = (a, b) => a + r() * (b - a), list = [], add = (x, z, s, sy, c, sink = 0.35) => list.push({ x, y: groundY(x, z) - s * sy * sink, z, s, sy, c });
  const P = SITE.pond; for (let x = P.x0 + 6; x < P.x1 - 6; x += R(0.5, 2.6)) {
    let a = 8, b = 34; for (let k = 0; k < 20; k++) { const m = (a + b) / 2; if (pondD(x, m) > 0) a = m; else b = m; }
    list.push({ x, y: -0.3 + R(0, 0.12), z: a + R(-0.7, 0.2), s: r() < 0.08 ? R(0.7, 1.05) : R(0.18, 0.5), sy: R(0.5, 0.8), c: R(0.95, 1.2) });
  }
  for (let x = -20; x < 37; x += R(0.5, 1.5)) { let a = 4.5, b = 9; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; if (channelD(x, m) < 0) a = m; else b = m; } add(x, a + R(0.05, 0.6), R(0.3, 0.8), R(0.5, 0.85), R(0.72, 1.0)); }
  for (let k = 0; k < 190; k++) { const x = R(-78, -11), z = R(-5.5, 3.2) - (x > -16 ? 1 : 0); add(x, z, Math.pow(r(), 2.2) * 2.1 + 0.3, R(0.55, 0.95), R(0.6, 0.82), 0.25); }
  for (let k = 0; k < 46; k++) { const x = R(14.8, 37), z = R(1.6, 3.9); if (z < (x < 22 ? 3.3 : 2.6) && x < 31) continue; add(x, z, R(0.18, 0.62), R(0.5, 0.8), R(0.82, 1.05)); }
  for (let k = 0; k < 24; k++) add(R(36, 60), R(-6, 4), R(0.3, 1.2), R(0.5, 0.8), R(0.75, 0.95));
  for (const [x, z, s] of [[37.0, 8.2, 0.7], [38.2, 8.9, 0.45], [47.0, 8.4, 0.8], [47.8, 7.2, 0.6], [44.6, 9.0, 0.35]]) add(x, z, s, 0.75, 0.95); add(17.4, 8.9, 1.15, 0.95, 1.15, 0.2); add(46.6, 14.6, 0.75, 0.8, 1.15);
  const grp = new Group(), o = new Object3D(), c = new Color(), gs = [boulder(5602, 3), boulder(5603, 3), boulder(5604, 3)];
  gs.forEach((g, q) => {
    const L = list.filter((_, i) => i % 3 === q), im = new InstancedMesh(g, T.stone, L.length); im.castShadow = im.receiveShadow = true;
    L.forEach((s, i) => { o.position.set(s.x, s.y, s.z); o.rotation.set(R(-0.25, 0.25), r() * 6.28, R(-0.25, 0.25)); o.scale.set(s.s * R(0.85, 1.35), s.s * s.sy, s.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.setRGB(s.c * 0.86, s.c * 0.77, s.c * 0.66)); }); grp.add(im);
  }); return grp;
}
export function build(ctx, face = () => 0, sun) {
  const T = shared(ctx), g = new Group(), T3 = trees3d(); T.patch(T3.leafMat, 'leaf', 0.8); T.patch(T3.woodMat, 'wood');
  T3.plant(g, plants(face), sun || { x: 0.3, y: 0.7, z: 0.6 }); const st = stones(T); g.add(st); g.userData.stones = st; g.userData.update = (t) => { T3.uniforms.uTime.value = t; }; return g;
}
