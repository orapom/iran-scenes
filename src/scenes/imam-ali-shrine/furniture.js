// What stands about the courtyard: steel crowd barriers that part the ways before the platform and beside the shrine (a02),
// tall fans on red-brown posts along the carpets (c12), small white parasols folded beside the minarets on the platform
// and at the foot of the north-east arcade (a08, n05), low shelves for books (grade D: their place is not on any photo).
import { Group, InstancedMesh, Object3D, CylinderGeometry, BoxGeometry, TorusGeometry, ConeGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COURT, PLATFORM, BLOCK, SIDE } from './plan.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/furniture', name: { fa: 'اثاث صحن', en: 'Courtyard furniture' },
  kind: 'prop', place: 'imam-ali-shrine', made: 'code',
  size: { w: 74, d: 78, h: 2.9 },
  sources: ['reference photos a02, a08, c12, n05 (SOURCES.md)'],
  budget: { tris: 60000 },
};
const join = (l) => mergeGeometries(l.map((g) => (g.index ? g.toNonIndexed() : g)));

export function build(ctx) {
  const { M } = shared(ctx), g = new Group(); g.name = 'furniture';
  const inst = (geo, mat, at, cast = true) => { const m = new InstancedMesh(geo, mat, at.length), d = new Object3D(); at.forEach(([x, y, z, r = 0], i) => { d.position.set(x, y, z); d.rotation.set(0, r, 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  const steel = new MeshStandardMaterial({ color: '#b8babd', metalness: 0.7, roughness: 0.35 }), wood = new MeshStandardMaterial({ color: '#6b2f22', roughness: 0.55 }), white = new MeshStandardMaterial({ color: '#ece8de', roughness: 0.8 }), grey = new MeshStandardMaterial({ color: '#4a4c4e', roughness: 0.5, metalness: 0.4 });
  // a barrier 2 m long, 1.05 m high: a frame of tube, thin bars, two feet
  const bar = [new CylinderGeometry(0.02, 0.02, 2, 6).rotateZ(Math.PI / 2).translate(0, 1.05, 0), new CylinderGeometry(0.02, 0.02, 2, 6).rotateZ(Math.PI / 2).translate(0, 0.22, 0)];
  for (const x of [-1, 1]) bar.push(new CylinderGeometry(0.02, 0.02, 1.05, 6).translate(x, 0.53, 0), new BoxGeometry(0.05, 0.03, 0.55).translate(x * 0.82, 0.015, 0));
  for (let i = 1; i < 14; i++) bar.push(new CylinderGeometry(0.008, 0.008, 0.83, 4).translate(-1 + i / 7, 0.635, 0));
  const B = [], run = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 2.08)), r = -Math.atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; B.push([x0 + (x1 - x0) * t, 0, z0 + (z1 - z0) * t, r]); } };
  const px = PLATFORM.x1 + 1.05; run(px, -13, px, -3.4); run(px, 3.4, px, 13);
  for (const s of [-1, 1]) { const z = s * (BLOCK.z1 + 2.7); run(-20, z, -6.5, z); run(8.6, z, 10.7, z); }
  inst(join(bar), steel, B);
  // the fans of c12: a turned post on a round foot, a caged fan at head height
  const F = []; for (const z of [COURT.z0 + 3.9, COURT.z1 - 3.9]) for (let x = -19; x < 47; x += 9) F.push([x, 0, z, z < 0 ? 0 : Math.PI]);
  inst(join([new CylinderGeometry(0.24, 0.28, 0.06, 14).translate(0, 0.03, 0), new CylinderGeometry(0.035, 0.045, 1.5, 8).translate(0, 0.8, 0), new CylinderGeometry(0.07, 0.05, 0.12, 8).translate(0, 0.5, 0)]), wood, F);
  inst(join([new TorusGeometry(0.27, 0.012, 5, 24).translate(0, 1.72, 0.1), new TorusGeometry(0.27, 0.012, 5, 24).translate(0, 1.72, -0.02), new TorusGeometry(0.16, 0.007, 4, 18).translate(0, 1.72, 0.12), new CylinderGeometry(0.07, 0.08, 0.22, 10).rotateX(Math.PI / 2).translate(0, 1.72, -0.1), ...[0, 1, 2].map((i) => new BoxGeometry(0.1, 0.23, 0.012).translate(0, 0.13, 0).rotateZ(i * 2.0944).translate(0, 1.72, 0.04)), ...Array.from({ length: 8 }, (_, i) => new CylinderGeometry(0.005, 0.005, 0.54, 3).rotateZ(i * Math.PI / 8).translate(0, 1.72, 0.12))]), grey, F);
  // folded parasols, 2.9 m: a mast, the cloth gathered round it, a square foot
  const P = []; for (const s of [-1, 1]) for (const [dx, dz] of [[1.9, 1.7], [2.9, 1.5], [2.3, 2.5]]) P.push([21.4 + dx, PLATFORM.h, s * (11.0 + dz) - s * 0.2]);
  for (let i = 0; i < 4; i++) P.push([COURT.x1 - 1.5, 0, COURT.z0 + 6 + i * 1.3]);
  for (let i = P.length - 1; i >= 0; i--) if (P[i][1] > 0 && Math.abs(P[i][2]) > SIDE.in - 0.5) P[i][2] = Math.sign(P[i][2]) * (SIDE.in - 0.6);
  inst(join([new CylinderGeometry(0.025, 0.025, 2.9, 6).translate(0, 1.45, 0), new CylinderGeometry(0.13, 0.17, 1.6, 8).translate(0, 1.75, 0), new ConeGeometry(0.13, 0.35, 8).translate(0, 2.72, 0), new BoxGeometry(0.5, 0.08, 0.5).translate(0, 0.04, 0)]), white, P);
  // low shelves of turned wood with rows of books, against the arcade piers
  const Sx = []; for (const z of [COURT.z0 + 0.35, COURT.z1 - 0.35]) for (const x of [-14.2, 1.55 + 5.2, 27.7, 38.2]) Sx.push([x, 0, z, z < 0 ? 0 : Math.PI]);
  inst(join([new BoxGeometry(1.1, 0.04, 0.32).translate(0, 0.12, 0), new BoxGeometry(1.1, 0.04, 0.32).translate(0, 0.52, 0), new BoxGeometry(1.1, 0.04, 0.32).translate(0, 0.92, 0), new BoxGeometry(0.05, 0.98, 0.32).translate(-0.55, 0.49, 0), new BoxGeometry(0.05, 0.98, 0.32).translate(0.55, 0.49, 0), new BoxGeometry(1.1, 0.9, 0.02).translate(0, 0.5, -0.15)]), wood, Sx);
  inst(join([0.14, 0.54].flatMap((y) => Array.from({ length: 16 }, (_, i) => new BoxGeometry(0.045, 0.24 + 0.03 * (i % 3), 0.18).translate(-0.48 + i * 0.064, y + 0.13, 0)))), new MeshStandardMaterial({ color: '#2f5a3e', roughness: 0.6 }), Sx, false);
  g.userData.posts = F.map(([x, , z]) => [x, z, 0.3]); void M;
  return g;
}
