// What stands on the shrine's roofs (b05, b07, b10, a07, a08): two long white air ducts that run west from the dome with
// branches to either side, rows of air conditioners, turquoise eight-sided skylight domes with gilded knobs among them,
// stair heads, a pipe rail along the edge; on the roof of the arcades more units and long sheet-metal shades. Their
// layout follows the aerial b07; the single units are placed by eye (grade D).
import { Group, Mesh, BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, InstancedMesh, Object3D, MeshStandardMaterial, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { BLOCK, MOSQUE, COURT, ARC_D, WALL_H } from './plan.js';
import { shared } from './context.js';
import { boxGeometry } from './arcade.js';

export const meta = {
  id: 'imam-ali-shrine/roofs', name: { fa: 'بام‌ها', en: 'The roofs' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 100, d: 100, h: 3 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-roofs', 'reference photos b05, b07, b10, a07, a08 (SOURCES.md)'],
  budget: { tris: 24000 },
};

function unitTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#d6d3ca'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#a7a49a'; g.lineWidth = 3; g.strokeRect(3, 3, 122, 122);
  g.fillStyle = '#4a4a48'; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill(); g.strokeStyle = '#b9b6ac'; g.lineWidth = 2; for (let r = 8; r < 48; r += 7) { g.beginPath(); g.arc(64, 64, r, 0, 7); g.stroke(); } for (let i = 0; i < 4; i++) { g.save(); g.translate(64, 64); g.rotate(i * Math.PI / 4); g.beginPath(); g.moveTo(-46, 0); g.lineTo(46, 0); g.stroke(); g.restore(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}

export function build(ctx) {
  const { M } = shared(ctx), g = new Group(), R = rng(77), Y = 12.05, d = new Object3D(); g.name = 'roofs';
  const inst = (geo, mat, list, cast = true) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, sx = 1, sy = 1, sz = 1, ry = 0], i) => { d.position.set(x, y, z); d.rotation.set(0, ry, 0); d.scale.set(sx, sy, sz); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  // the ducts (b07): a pair west of the dome, their branches, short ones round it
  const tin = new MeshStandardMaterial({ color: '#cfd0cc', roughness: 0.45, metalness: 0.35 }), D = [], duct = (x0, x1, z0, z1, w = 0.9) => { const b = Math.abs(x1 - x0) > Math.abs(z1 - z0); D.push(boxGeometry(Math.min(x0, x1) - (b ? 0 : w / 2), Math.max(x0, x1) + (b ? 0 : w / 2), Y + 0.35, Y + 1.15, Math.min(z0, z1) - (b ? w / 2 : 0), Math.max(z0, z1) + (b ? w / 2 : 0))); };
  for (const s of [-1, 1]) { duct(-43, -11, s * 6.2, s * 6.2, 1.1); for (const x of [-38, -28.5, -19]) duct(x, x, s * 6.7, s * 13.5, 0.8); duct(-11, -11, s * 6.2, s * 11, 0.9); duct(-11, 9, s * 12.4, s * 12.4, 0.8); duct(9, 9, s * 12.4, s * 17.5, 0.8); }
  const dm = new Mesh(mergeGeometries(D), tin); dm.castShadow = dm.receiveShadow = true; g.add(dm);
  const legs = []; for (const s of [-1, 1]) for (let x = -42; x < 9; x += 3) legs.push([x, Y + 0.17, s * (x < -11 ? 6.2 : 12.4), 1, 0.36, 1]); inst(new BoxGeometry(0.1, 1, 0.8), tin, legs, false);
  // the units, in rows
  const U = [], row = (x, z, n, dx, dz) => { for (let i = 0; i < n; i++) if (R() > 0.12) U.push([x + i * dx, Y + 0.48 + R() * 0.06, z + i * dz, 0.85 + R() * 0.25, 0.75 + R() * 0.4, 0.38 + R() * 0.2, dx ? 0 : Math.PI / 2]); };
  for (const s of [-1, 1]) { row(-42, s * 18.6, 13, 1.75, 0); row(-15, s * 18.7, 15, 1.75, 0); row(-41, s * 16.4, 5, 1.8, 0); row(14.8, s * 6.2, 5, 0, s * 1.8); row(-15.2, s * 1.4, 2, 0, s * 1.9); row(-6, s * 16.6, 6, 1.9, 0); }
  // on the arcades' roof
  const A = COURT, q = ARC_D; for (let x = A.x0 + 3; x < A.x1; x += 2.6) for (const z of [A.z0 - 5, A.z1 + 5]) if (R() < 0.55) U.push([x, WALL_H + 0.45, z + R() * 2 - 1, 0.95, 0.85, 0.45, 0]); for (let z = A.z0 + 3; z < A.z1; z += 2.6) if (R() < 0.5 && Math.abs(z) > 6) U.push([A.x1 + 5 + R() * 2 - 1, WALL_H + 0.45, z, 0.95, 0.85, 0.45, Math.PI / 2]);
  inst(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ map: unitTexture(), roughness: 0.75 }), U);
  // the skylight domes: two rows over al-Ra's mosque, one along each side of the shrine (b10)
  const S = []; for (const x of [-40.5, -33.7, -26.8, -20.2]) for (const z of [-14.6, 0, 14.6]) S.push([x, Y, z]); for (const s of [-1, 1]) for (const x of [-12.5, -6.4, 6.4]) S.push([x, Y, s * 14.9, 0.7, 0.8, 0.7]);
  const teal = new MeshStandardMaterial({ color: '#5a9db4', roughness: 0.4, flatShading: true }); inst(new CylinderGeometry(1.5, 1.6, 0.7, 8).translate(0, 0.35, 0), M.stone, S); inst(new ConeGeometry(1.65, 1.0, 8).translate(0, 1.2, 0), teal, S); inst(new SphereGeometry(0.15, 8, 6).translate(0, 1.8, 0), M.goldTrim, S, false);
  // stair heads, the pipe rail along the edge
  const B = [[13.6, -18.4, 2.2, 2.4, 1.9], [13.6, 18.4, 2.2, 2.4, 1.9], [-42, 0, 2.6, 3.6, 2.4], [A.x1 + 3.6, -30, 3, 3, 2.3], [A.x1 + 3.6, 29, 3, 3, 2.3], [-14, A.z0 - 4.6, 3, 3, 2.3], [38, A.z1 + 4.6, 3, 3, 2.3]].map(([x, z, w, l, h]) => boxGeometry(x - w / 2, x + w / 2, Y, Y + h, z - l / 2, z + l / 2)); const bm = new Mesh(mergeGeometries(B), tin); bm.castShadow = true; g.add(bm);
  const rail = []; for (const [a, b] of [[0.45, 0.5], [0.9, 0.95]]) for (const z of [BLOCK.z0 + 0.25, BLOCK.z1 - 0.25]) rail.push(boxGeometry(MOSQUE.x0 + 0.3, BLOCK.x1 - 0.2, WALL_H - 0.1 + a, WALL_H - 0.1 + b, z - 0.025, z + 0.025)); g.add(new Mesh(mergeGeometries(rail), tin)); const posts = []; for (const z of [BLOCK.z0 + 0.25, BLOCK.z1 - 0.25]) for (let x = MOSQUE.x0 + 0.3; x < BLOCK.x1; x += 2) posts.push([x, WALL_H + 0.36, z]); inst(new BoxGeometry(0.05, 0.98, 0.05), tin, posts, false);
  // sheet-metal shades over the north arcade's roof and along the west (a08's left edge, b10's foreground)
  const sh = new Mesh(mergeGeometries([boxGeometry(A.x0 - q + 1, A.x1 + q - 1, WALL_H + 2.6, WALL_H + 2.7, A.z0 - q + 0.6, A.z0 - 1.4), boxGeometry(A.x0 - q + 1, A.x1 + q - 1, WALL_H + 2.6, WALL_H + 2.7, A.z1 + 1.4, A.z1 + q - 0.6)].slice(0, 1)), new MeshStandardMaterial({ color: '#b9b4a8', roughness: 0.6 })); sh.castShadow = true; g.add(sh);
  const sp = []; for (let x = A.x0 - q + 1.5; x < A.x1 + q; x += 5.2) for (const z of [A.z0 - q + 1, A.z0 - 1.8]) sp.push([x, WALL_H + 1.3, z]); inst(new BoxGeometry(0.12, 2.6, 0.12), tin, sp, false);
  // the flagpole on the gold iwan's roof, about 5 m tall (a08), kept bare
  { const y = 15.6, p = new Mesh(mergeGeometries([new CylinderGeometry(0.03, 0.05, 5, 8).translate(0, 2.5, 0), new CylinderGeometry(0.2, 0.22, 0.3, 8).translate(0, 0.15, 0)]), tin); p.position.set(19.6, y, 0); p.castShadow = true; g.add(p); }
  g.traverse((o) => { if (o.isMesh) o.userData.noCollide = true; });
  return g;
}
