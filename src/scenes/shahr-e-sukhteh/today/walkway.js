// The raised timber walkway round the east of the Burnt Building (traced on the satellite image, 1.7 m wide): boards on
// a steel frame with a hand rail on the outer side.
import { BoxGeometry, Group, InstancedMesh, MeshLambertMaterial, Object3D } from 'three';
import { bounced } from '../land/light.js';
export const meta = { id: 'shahr-e-sukhteh/walkway', name: { fa: 'گذرگاه چوبی', en: 'Timber walkway' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 60, d: 45, h: 1.5 }, sources: ['src/scenes/shahr-e-sukhteh/PLAN.md#burnt-building'], budget: { tris: 12000 } };
export const LINE = [[3300, 1898], [3342, 1914], [3342, 1940], [3329, 1967], [3310, 1971]].map(([x, z]) => [(x - 2181.55) * 0.514, (z - 1806.2) * 0.514]);
const W = 1.7;
export function deckAt(height) {   // the deck's height at each point of the line: over the highest ground under it
  return LINE.map(([x, z]) => height(x, z) + 0.35);
}
export function walkway(height) {
  const G = new Group(), Y = deckAt(height), boards = [], posts = [], rails = [], o = new Object3D(); G.name = 'walkway';
  for (let i = 1; i < LINE.length; i++) {
    const a = LINE[i - 1], b = LINE[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), yaw = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), n = Math.round(L / 0.16), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
    const at = (t) => { const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; return [x, Math.max(Y[i - 1] + (Y[i] - Y[i - 1]) * t, height(x, z) + 0.12), z]; };
    for (let k = 0; k <= n; k++) { const p = at(k / n); boards.push([p[0], p[1], p[2], yaw, (Math.sin(k * 17.3) * 0.5) * 0.02]); }
    const m = Math.round(L / 2); for (let k = 0; k <= m; k++) { const p = at(k / m), s = i === 4 ? 1 : -1; posts.push([p[0] + nx * W / 2 * s, p[1], p[2] + nz * W / 2 * s]); posts.push([p[0] - nx * W / 2 * s, p[1] - 1, p[2] - nz * W / 2 * s]); if (k < m) { const q = at((k + 0.5) / m); for (const h of [0.55, 1.02]) rails.push([q[0] + nx * W / 2 * s, q[1] + h, q[2] + nz * W / 2 * s, yaw, L / m, Math.atan2(at((k + 1) / m)[1] - p[1], L / m)]); } }
  }
  const add = (g, c, list, f) => { const M = new InstancedMesh(g, bounced(new MeshLambertMaterial({ color: c })), list.length); list.forEach((q, i) => { o.rotation.set(0, 0, 0); o.scale.set(1, 1, 1); f(q); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); M.castShadow = M.receiveShadow = true; M.computeBoundingSphere(); G.add(M); return M; };
  add(new BoxGeometry(0.145, 0.04, W), '#a08a70', boards, (q) => { o.position.set(q[0], q[1] + q[4], q[2]); o.rotation.y = q[3]; });
  add(new BoxGeometry(0.05, 1.5, 0.05), '#7d6a56', posts, (q) => { o.position.set(q[0], q[1] + 0.3, q[2]); }); add(new BoxGeometry(1, 0.05, 0.05), '#8d765e', rails, (q) => { o.position.set(q[0], q[1], q[2]); o.rotation.set(0, q[3], q[5]); o.scale.x = q[4]; });
  return G;
}
export function build() { return walkway(() => 0); }
