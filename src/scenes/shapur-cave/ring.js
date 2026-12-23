// The fence round the statue (today only): pale blue-grey pipes with a turned knob, each in its own concrete block, a chain from one to the
// next. Every post stands where cave-pan-gh shows it (camera solved, NOTES.md "ring").
import { BoxGeometry, Color, CylinderGeometry, Group, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lit } from './shared.js';
import { build as rock } from './rock.js';
import { LEVEL, STATUE } from './plan.js';
export const meta = {
  id: 'shapur-cave/ring', name: { fa: 'نرده و زنجیر گرد تندیس', en: 'Posts and chain round the statue' }, kind: 'prop', place: 'shapur-cave', made: 'code',
  size: { w: 10.8, d: 10.4, h: 1.25 }, sources: ['places/shapur-cave/NOTES.md#ring'], budget: { tris: 60000 },
};
export const POSTS = [[-3, 4.1], [-1.7, 4.4], [-0.4, 4.6], [0.8, 4.6], [2, 4.6], [3.4, 4.2], [4.3, 3.1], [4.6, 1.7], [4.8, 0.3], [4.8, -0.8], [5, -1.9], [4.7, -3], [4.2, -4.9], [2.8, -5.2], [1.4, -5.3], [0, -5.4], [-1.5, -5.4], [-3.2, -5], [-4.6, -3.7], [-5.2, -2.4], [-5.8, -1.2], [-5.5, 0.2], [-5.2, 1.3], [-4.8, 2.3], [-4, 3.5]];
export function build(ctx) {
  const g = new Group(), r = ctx.rng ? ctx.rng(24) : Math.random, y0 = LEVEL.t4 + 0.02, H = 1.12; g.name = 'ring';
  const paint = new MeshStandardMaterial({ color: 0xa9b0b6, roughness: 0.55, metalness: 0.1 }), iron = new MeshStandardMaterial({ color: 0x8b98a6, roughness: 0.6, metalness: 0.3 });
  const post = mergeGeometries([new CylinderGeometry(0.03, 0.03, H, 10).translate(0, H / 2, 0), new CylinderGeometry(0.045, 0.045, 0.03, 12).translate(0, H, 0), new SphereGeometry(0.04, 12, 8).translate(0, H + 0.05, 0), new SphereGeometry(0.022, 10, 6).translate(0, H + 0.105, 0), new CylinderGeometry(0.042, 0.042, 0.02, 12).translate(0, H - 0.09, 0)]);
  const P = new InstancedMesh(post, paint, POSTS.length), F = new InstancedMesh(new BoxGeometry(0.46, 0.26, 0.4, 3, 2, 3), rock(ctx, { kind: 'stone', color: 0xa9a59b, bump: 0.2, tone: 0.15 }), POSTS.length);
  const m = new Matrix4(), q = new Quaternion(), v = new Vector3(), s = new Vector3(1, 1, 1), up = new Vector3(0, 1, 0), tops = [];
  POSTS.forEach(([x, z], i) => { const a = (r() - 0.5) * 0.09, b = (r() - 0.5) * 0.09; q.setFromAxisAngle(up, r() * 0.7 - 0.35); m.compose(v.set(x, y0 + 0.11, z + STATUE[2]), q, s); F.setMatrixAt(i, m); F.setColorAt(i, new Color().setScalar(0.85 + r() * 0.25)); q.setFromUnitVectors(up, v.set(a, 1, b).normalize()); m.compose(v.set(x, y0 + 0.16, z + STATUE[2]), q, s); P.setMatrixAt(i, m); tops.push(new Vector3(0, H - 0.09, 0).applyMatrix4(m)); });
  // the chain: oval links along a hanging line, every other one turned
  const links = []; for (let i = 0; i < tops.length; i++) { const a = tops[i], b = tops[(i + 1) % tops.length], d = a.distanceTo(b), n = Math.round(d * 1.03 / 0.052), sag = 0.05 + 0.06 * d; let last = a; for (let k = 1; k <= n; k++) { const t = k / n, p = new Vector3().lerpVectors(a, b, t); p.y -= 4 * sag * t * (1 - t); links.push([last, p, k & 1]); last = p; } }
  const link = new TorusGeometry(0.019, 0.0052, 4, 8); link.scale(1.6, 1, 1); const C = new InstancedMesh(link, iron, links.length), X = new Vector3(1, 0, 0), e = new Vector3(), w = new Quaternion();
  links.forEach(([a, b, odd], i) => { q.setFromUnitVectors(X, e.subVectors(b, a).normalize()); if (odd) q.multiply(w.setFromAxisAngle(X, Math.PI / 2)); m.compose(v.addVectors(a, b).multiplyScalar(0.5), q, s); C.setMatrixAt(i, m); });
  C.userData.noCollide = true; g.add(P, F, C); lit(ctx, g); g.userData.posts = POSTS.map(([x, z]) => [x, z + STATUE[2], 0.22]); return g;
}
