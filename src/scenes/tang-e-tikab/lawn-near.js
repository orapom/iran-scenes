// The mown lawn round the visitor's feet: short turf without a gap, laid in squares of three metres as one walks and shrunk into the ground towards
// its edge, where the green of the ground itself takes over. The loose tufts further off are grass.js.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Vector3, Color, Sphere } from 'three';
import { foliage, uvOf } from './foliage.js';
import { turfAt } from './grass.js';
import { fbm3, h01, smooth } from './noise.js';
export const meta = {
  id: 'tang-e-tikab/lawn-near', name: { fa: 'چمن کوتاه زیر پا', en: 'Mown lawn near the visitor' }, kind: 'plant', place: 'tang-e-tikab', made: 'code',
  size: { w: 18, d: 18, h: 0.12 }, sources: ['taleghani-park-of-kazerun-1.jpg', 'taleghani-park-of-kazerun-3.jpg', 'taleghani-park-of-kazerun-4.jpg'], budget: { tris: 60000 },
};
const S = 3, N = 17, R = 9.5;   // side of a square, tufts along it, how far the turf goes
export function build(ctx) {
  const g = new Group(), mat = foliage(ctx, true), cells = new Map(), p = [], n = [], c = [], s = [], uv = [], I = [];
  // one tuft: two crossed strips of blades, wider than the way to the next one
  for (let i = 0; i < 2; i++) { const a = i * 1.65 + 0.2, X = [Math.cos(a), Math.sin(a)], b = p.length / 3; for (const [u, v] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { p.push((u - 0.5) * 0.42 * X[0] - v * 0.03 * X[1], v * 0.13, (u - 0.5) * 0.42 * X[1] + v * 0.03 * X[0]); n.push(0, 1, 0); const k = 0.5 + 0.62 * v; c.push(k, k, k); s.push(v * 0.08); uv.push(...uvOf('turf', u, v)); } I.push(b, b + 1, b + 2, b + 2, b + 1, b + 3); }
  const geo = new BufferGeometry(); for (const [k, A, z] of [['position', p, 3], ['normal', n, 3], ['color', c, 3], ['aSway', s, 1], ['uv', uv, 2]]) geo.setAttribute(k, new Float32BufferAttribute(A, z)); geo.setIndex(I);
  const M = new Matrix4(), Q = new Quaternion(), Y = new Vector3(0, 1, 0), P = new Vector3(), Z = new Vector3(), C = new Color();
  function make(i, j) {
    const L = []; let lo = 1e9, hi = -1e9; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const k = a * N + b, x = (i + (a + 0.15 + 0.7 * h01(i * 41 + a, j * 43 + b, 3)) / N) * S, z = (j + (b + 0.15 + 0.7 * h01(i * 41 + a, j * 43 + b, 4)) / N) * S, y = turfAt(x, z); if (y === undefined) continue; const thin = fbm3(x * 0.35, 6, z * 0.35, 2), h = h01(k, i, j); if (thin < -0.28 && h < 0.7) continue; L.push([x, y, z, h, thin]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    if (!L.length) return null; const m = new InstancedMesh(geo, mat, L.length);
    L.forEach(([x, y, z, h, thin], a) => { const w = 0.8 + 0.45 * h01(a, 5, i), t = 0.7 + 0.7 * h * h + 0.5 * smooth(0, 0.35, thin), dry = h01(a, j, 9) < 0.07 ? 1 : 0; M.compose(P.set(x, y - 0.015, z), Q.setFromAxisAngle(Y, h01(a, i, 8) * 6.28), Z.set(w, t, w)); m.setMatrixAt(a, M); const q = 0.8 + 0.4 * h; m.setColorAt(a, dry ? C.setRGB(0.36 * q, 0.35 * q, 0.19 * q) : C.setRGB((0.205 + 0.05 * thin) * q, 0.30 * q, 0.115 * q)); });
    m.receiveShadow = true; m.userData.noCollide = true; m.boundingSphere = new Sphere(new Vector3((i + 0.5) * S, (lo + hi) / 2, (j + 0.5) * S), S * 0.75 + (hi - lo) / 2); g.add(m); return m;
  }
  const O = []; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) O.push([a, b]); O.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
  g.userData.update = (t, dt, cam) => {
    const { x, y, z } = cam.position, i0 = Math.floor(x / S), j0 = Math.floor(z / S); for (const m of cells.values()) if (m) { const b = m.boundingSphere.center; m.visible = Math.hypot(b.x - x, b.z - z, b.y - y) < R + S * 0.72; }
    if (x > 72 || x < -570 || z < -440 || z > 535 || y > 45) return; const t0 = performance.now();
    for (const [a, b] of O) { const k = (i0 + a) + ',' + (j0 + b); if (cells.has(k) || Math.hypot(a, b) * S > R + 1.5) continue; cells.set(k, make(i0 + a, j0 + b)); if (performance.now() - t0 > 4) break; }
    if (cells.size > 500) for (const [k, m] of cells) { if (m && m.visible) continue; if (m) { g.remove(m); m.dispose(); } cells.delete(k); if (cells.size < 300) break; }
  };
  if (ctx.standalone) for (const [a, b] of [[16, 1], [17, 1], [16, 0], [17, 0]]) make(a, b); return g;
}
