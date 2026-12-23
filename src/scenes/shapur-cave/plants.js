// Plants: broom-like grey-green shrubs and low almond bushes on the slope (stairs-up, view-out-plain; species not confirmed), dry grass tufts between
// the stones, loose boulders, and the green tufts that live on drips of the vault (mouth-2016-a, statue-pan40).
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, IcosahedronGeometry, InstancedMesh, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { build as rock } from './rock.js';
import { lit } from './shared.js';
import { STAIR } from './plan.js';
export const meta = {
  id: 'shapur-cave/plants', name: { fa: 'بوته‌ها و سنگ‌های دامنه', en: 'Shrubs and boulders of the slope' }, kind: 'plant', place: 'shapur-cave', made: 'code',
  size: { w: 150, d: 60, h: 2 }, sources: ['places/shapur-cave/NOTES.md#living-things'], budget: { tris: 260000 },
};
function blades(n, H, R, leaf, seed, droop = 0.2) {      // thin tapering twigs from one root, some with small leaves along them
  const r = rng(seed), P = [], C = [], N = [], I = []; const tri = (a, b, c, col) => { const k = P.length / 3; for (const v of [a, b, c]) { P.push(...v); C.push(...col); N.push(v[0] * 0.6, 0.8, v[2] * 0.6); } I.push(k, k + 1, k + 2); };
  for (let i = 0; i < n; i++) { const a = r() * 6.283, t = Math.sqrt(r()), h = H * (0.6 + 0.5 * r()) * (1 - 0.45 * t), x = Math.cos(a) * R * t, z = Math.sin(a) * R * t, w = 0.009 * H, c = [0.2 + 0.08 * r(), 0.19 + 0.07 * r(), 0.11]; tri([x * 0.12 - w, 0, z * 0.12], [x * 0.12 + w, 0, z * 0.12], [x, h * (1 - droop * t), z], c);
    for (let k = 0; k < leaf; k++) { const s = 0.3 + 0.7 * r(), l = 0.045 * H * (0.7 + 0.8 * r()), px = x * (0.12 + 0.88 * s) + (r() - 0.5) * 0.12 * H, py = h * s * (1 - droop * t) + (r() - 0.5) * 0.08 * H, pz = z * (0.12 + 0.88 * s) + (r() - 0.5) * 0.12 * H, b = r() * 6.28, g = 0.75 + 0.5 * r(); tri([px, py, pz], [px + Math.cos(b) * l, py + l * 0.5, pz + Math.sin(b) * l], [px + Math.cos(b + 1.1) * l, py + l * 0.75, pz + Math.sin(b + 1.1) * l], [0.17 * g, 0.21 * g, 0.105 * g]); } }
  const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); q.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); q.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); q.setIndex(I); return q;
}
export function build(ctx) {      // ctx.ground(x, z): the slope's height there; ctx.wallX: the west wall
  const g = new Group(), r = rng(31), G = ctx.ground || (() => 0), m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), v = new Vector3(), s = new Vector3(); g.name = 'plants';
  const mat = () => new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }), clear = (x, z, d) => { for (let i = 1; i < STAIR.length; i++) { const [a, b] = STAIR[i - 1], [c, e] = STAIR[i], u = c - a, w = e - b, t = Math.min(1, Math.max(0, ((x - a) * u + (z - b) * w) / (u * u + w * w))); if (Math.hypot(x - a - t * u, z - b - t * w) < d) return false; } return true; };
  const put = (geo, mt, n, d, size, tint) => { const M = new InstancedMesh(geo, mt, n); let i = 0, tries = 0; while (i < n && tries++ < n * 30) { const z = 4 + 58 * r(), x = -60 + 142 * r(); if (z < 5 - 0.16 * (x - 9) || !clear(x, z, d)) continue; const y = G(x, z); if (y == null) continue; const k = size(r); m.compose(v.set(x, y - 0.05 * k, z), q.setFromAxisAngle(up, r() * 6.28), s.set(k, k * (0.8 + 0.4 * r()), k)); M.setMatrixAt(i, m); M.setColorAt(i, tint(r)); i++; } M.count = i; M.castShadow = M.receiveShadow = true; g.add(M); return M; };
  const col = (a) => (r) => new Color().setScalar(a * (0.75 + 0.5 * r()));
  put(blades(70, 1, 0.75, 7, 1), mat(), 120, 1.9, (r) => 0.8 + 0.9 * r(), col(1.2)); put(blades(90, 1, 0.5, 0, 2, 0.1), mat(), 230, 1.5, (r) => 0.4 + 0.6 * r(), col(1.5)).castShadow = false;
  const dry = blades(26, 0.4, 0.2, 0, 3), dc = dry.attributes.color; for (let i = 0; i < dc.count; i++) dc.setXYZ(i, 0.42, 0.33, 0.17); put(dry, mat(), 1500, 1.2, (r) => 0.6 + 0.8 * r(), col(1)).castShadow = false;
  for (const [n, a, b, seed] of [[900, 0.07, 0.3, 5], [220, 0.3, 0.8, 7], [34, 0.9, 1.5, 9]]) { const b0 = new IcosahedronGeometry(1, b < 0.4 ? 2 : 3), p = b0.attributes.position, k = rng(seed), pl = Array.from({ length: 11 }, () => [new Vector3(k() - 0.5, k() - 0.5, k() - 0.5).normalize(), 0.55 + 0.35 * k()]); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); for (const [u, d] of pl) { const e = v.dot(u); if (e > d) v.addScaledVector(u, d - e); } p.setXYZ(i, v.x * 1.25, v.y * 0.8, v.z); } b0.computeVertexNormals(); put(b0, rock(ctx, { kind: 'cliff', vertexColors: false, color: 0xb39c7c, bump: 0.8 }), n, 1.6 + b, (r) => a + (b - a) * r(), col(1)); }
  // tufts in the cave, on the drips: [height over the statue's feet, z from it, size] on the west wall, then free places on the vault
  const T = new Group(), X = ctx.wallX || (() => -13.7), fern = blades(40, 0.55, 0.45, 9, 6, 0.6), fc = fern.attributes.color; for (let i = 0; i < fc.count; i++) fc.setXYZ(i, fc.getX(i) * 0.8, fc.getY(i) * 1.9, fc.getZ(i) * 0.7);
  const F = new InstancedMesh(fern, mat(), 5); [[4.15, 11.95, 1.25], [4.55, 2.6, 0.7], [3.9, 2.2, 0.55], [2.2, -1.9, 0.5], [0.4, 12.6, 0.6]].forEach(([y, z, k], i) => { m.compose(v.set(X(y - 3.9, z - 32) + 0.02, y - 3.9, z - 32), q.setFromAxisAngle(new Vector3(0, 0, 1), -1.35), s.setScalar(k)); F.setMatrixAt(i, m); }); T.add(F); lit(ctx, T); g.add(T); return g;
}
