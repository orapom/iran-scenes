// The stair of 1958 up the last slope: 230 steps, cut and set in pale stone, with pipe rails on both sides (stairs-up). Its line is OpenStreetMap's;
// from its head to the terrace 17 low steps of the same kind, assumed. Today only.
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { build as rock } from './rock.js';
import { STAIR } from './plan.js';
export const meta = {
  id: 'shapur-cave/stair', name: { fa: 'پلکان ۲۳۰ پله', en: 'Stair of 230 steps' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 26, d: 49, h: 35 }, sources: ['places/shapur-cave/NOTES.md#climb'], budget: { tris: 30000 },
};
const FLAT = 1.25;      // a level landing this far to both sides of every turn
export function profile() {   // points along the stair with height, as gen/floors.py cuts the ground to it
  const d = [0]; for (let i = 1; i < STAIR.length; i++) d.push(d[i - 1] + Math.hypot(STAIR[i][0] - STAIR[i - 1][0], STAIR[i][1] - STAIR[i - 1][1])); const n = d.length, k = [0], h = [0];
  for (let i = 1; i < n - 1; i++) { const a = d[i] - FLAT, u = h[h.length - 1] + a - k[k.length - 1]; k.push(a, d[i] + FLAT); h.push(u, u); } k.push(d[n - 1]); h.push(h[h.length - 1] + d[n - 1] - k[k.length - 2]);
  const at = (A, B, s) => { let i = 1; while (i < A.length - 1 && A[i] < s) i++; return B[i - 1] + (B[i] - B[i - 1]) * Math.min(1, Math.max(0, (s - A[i - 1]) / (A[i] - A[i - 1] || 1))); }, H = h[h.length - 2], y = (s) => { const u = at(k, h, s); return u < H ? -34.5 + u / H * 31.95 : -2.55 + (u - H) / (h[h.length - 1] - H) * 2.57; };
  return { d, L: d[n - 1], H, T: h[h.length - 1], where: (u) => at(h, k, u), y, at(s) { let i = 1; while (i < n - 1 && d[i] < s) i++; const t = (s - d[i - 1]) / (d[i] - d[i - 1]), a = STAIR[i - 1], b = STAIR[i]; return [a[0] + (b[0] - a[0]) * t, y(s), a[1] + (b[1] - a[1]) * t, Math.atan2(b[0] - a[0], b[1] - a[1]), i]; } };
}
export function build(ctx) {
  const g = new Group(), P = profile(), r = ctx.rng ? ctx.rng(230) : Math.random, N = 230, M = 17, W = 2.1, m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), v = new Vector3(), one = new Vector3(1, 1, 1); g.name = 'stair';
  const all = [], add = (u, t) => { const [x, y, z, a] = P.at(P.where(u)); all.push([x, y, z, a, 0, t]); }; for (let i = 0; i < N; i++) add((i + 0.5) / N * P.H, P.H / N); for (let i = 0; i < M; i++) add(P.H + (i + 0.5) / M * (P.T - P.H), (P.T - P.H) / M);
  const box = new BoxGeometry(W, 0.5, 1, 7, 1, 2), p = box.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + 0.03 * Math.sin(i * 2.7), p.getY(i) - 0.25 - (p.getY(i) > 0 ? 0.022 * Math.abs(Math.sin(i * 1.9)) : 0), p.getZ(i)); box.computeVertexNormals();
  const S = new InstancedMesh(box, rock(ctx, { kind: 'cliff', color: 0xcdbd9f, vertexColors: false, bump: 0.35 }), all.length);
  all.forEach(([x, y, z, a, h, t], i) => { m.compose(v.set(x, y + 0.04 + 0.012 * (r() - 0.5), z), q.setFromAxisAngle(up, a + 0.02 * (r() - 0.5)), one.set(1, 1, t + 0.07)); S.setMatrixAt(i, m); S.setColorAt(i, new Color().setScalar(0.88 + 0.2 * r())); });
  // a landing where the stair turns
  const L = []; for (let i = 1; i < STAIR.length - 1; i++) { const [x, y, z] = P.at(P.d[i]); const c = new CylinderGeometry(1.42, 1.55, 0.6, 14); c.translate(x, y - 0.29, z); L.push(c); } const land = new Mesh(mergeGeometries(L), rock(ctx, { kind: 'cliff', color: 0xbfae90, vertexColors: false, bump: 0.5 }));
  // rails: two pipes' worth of posts and a handrail each side
  const R = [], rod = (a, b, w) => { const d = a.distanceTo(b), c = new CylinderGeometry(w, w, d, 7); c.applyQuaternion(new Quaternion().setFromUnitVectors(up, v.subVectors(b, a).normalize())); c.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); R.push(c); };
  for (const side of [-1, 1]) { let last = null; for (let s = 0.4; s < P.L - 0.4; s += 1.55) { const [x, y, z, a, i] = P.at(s), o = side * (W / 2 + 0.05), b = new Vector3(x + Math.cos(a) * o, y, z - Math.sin(a) * o), t = b.clone(); t.y += 0.95; rod(b, t, 0.022); if (last && last.i === i) rod(last.t, t, 0.026); else if (last && last.t.distanceTo(t) < 3.4) rod(last.t, t, 0.026); last = { t, i }; } }
  const rails = new Mesh(mergeGeometries(R), new MeshStandardMaterial({ color: 0x6d7a78, roughness: 0.5, metalness: 0.4 })); rails.name = 'rails'; rails.userData.noCollide = true;
  for (const o of [S, land, rails]) o.castShadow = o.receiveShadow = true; g.add(S, land, rails); g.userData.walk = [S, land]; return g;
}
