// Al-Ra's mosque, joined to the shrine's west side (p01, TM pp.82, 91: rebuilt in 2006 on 24 columns), outside and in:
// a hall 27.5 x 40 m on six rows of four columns, exactly as p01 places them. No photo of its inside is known to us: the
// columns, the walls and the flat vaults follow the plan, the finish (white marble to 1.3 m, plaster, carpets like the
// courts') is plain and to be checked; so is the doorway from the western riwaq (grade D). Its roof: roofs.js.
import { Group, Mesh, InstancedMesh, Object3D, LatheGeometry, Vector2 } from 'three';
import { MOSQUE, BLOCK, RIWAQ } from './plan.js';
import { shared } from './context.js';
import { boxGeometry, faceGeometry, meshesOf } from './arcade.js';
import { rectPts } from '../../lib/shrine/arch.js';
import { starVault } from './riwaq.js';
import { chandelier } from './chandelier.js';

export const meta = {
  id: 'imam-ali-shrine/mosque', name: { fa: 'مسجد الرأس', en: "Al-Ra's mosque" },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 28, d: 41.2, h: 12.1 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#al-ras-mosque', 'reference photos p01, b07, b10 (SOURCES.md)'],
  budget: { tris: 24000 },
};
export const COLS = { x: [-40.6, -33.7, -26.8, -20.0], z: [-17.0, -10.3, -3.1, 3.9, 10.6, 17.6] };   // p01plan, 11.1 px a metre
const DOOR = 2.5;

// the outside alone (the inside is built later, when one comes near: buildInside)
export function buildOutside(ctx) {
  const { M } = shared(ctx), Q = MOSQUE, root = new Group(), z0 = Q.z0 + 0.2, z1 = Q.z1 - 0.2, zo0 = BLOCK.z0 + 0.06, zo1 = BLOCK.z1 - 0.06; root.name = 'mosque';
  const out = meshesOf({ out: [boxGeometry(Q.x0, Q.x0 + 0.8, 0, Q.h, zo0, zo1), boxGeometry(Q.x0, BLOCK.x0 - 0.5, 0, Q.h, zo0, z0 - 0.06), boxGeometry(Q.x0, BLOCK.x0 - 0.5, 0, Q.h, z1 + 0.06, zo1)], roof: [boxGeometry(Q.x0, BLOCK.x0, Q.h - 0.3, Q.h + 0.05, zo0, zo1)] }, { out: M.brick, roof: M.roof }, { name: 'mosque', shadow: ['out', 'roof'], noCollide: ['roof'] }); root.add(...Object.values(out)); return root;
}
export function build(ctx) { const g = new Group(), i = buildInside(ctx); g.add(buildOutside(ctx), i); g.userData.floors = i.userData.floors; return g; }

export function buildInside(ctx) {
  const { M, I } = shared(ctx), Q = MOSQUE, root = new Group(); root.name = 'mosque-in';
  const x0 = Q.x0 + 0.9, x1 = Q.x1 - 0.4, z0 = Q.z0 + 0.2, z1 = Q.z1 - 0.2, H = 7.2, acc = { plaster: [], white: [], floor: [], vault: [], rug: [], band: [] };
  // inside: walls in layers, open to the western riwaq
  const layer = (key, a, b, uv) => { acc[key].push(faceGeometry(rectPts(x0, x1, a, b), [], z0, uv), faceGeometry(rectPts(-x1, -x0, a, b), [], 0, uv).rotateY(Math.PI).translate(0, 0, z1), faceGeometry(rectPts(-z1, -z0, a, b), [], 0, uv).rotateY(Math.PI / 2).translate(x0, 0, 0)); for (const [u, v, l] of [[z0, -DOOR / 2, 0], [DOOR / 2, z1, 0], [-DOOR / 2, DOOR / 2, 3.4]]) if (b > l) acc[key].push(faceGeometry(rectPts(u, v, Math.max(a, l), b), [], 0, uv).rotateY(-Math.PI / 2).translate(x1, 0, 0)); };
  layer('white', 0, 1.3); layer('band', 1.3, 1.75, (x, y) => [x / 1.8, (y - 1.3) / 0.45]); layer('plaster', 1.75, H);
  acc.floor.push(boxGeometry(x0, x1, -0.04, 0.004, z0, z1), boxGeometry(x1, RIWAQ.x0, -0.04, 0.006, -DOOR / 2, DOOR / 2));
  for (const s of [-1, 1]) acc.white.push(boxGeometry(x1, RIWAQ.x0, 0, 3.4, s * DOOR / 2 - (s < 0 ? 0.05 : 0), s * DOOR / 2 + (s < 0 ? 0 : 0.05))); acc.white.push(boxGeometry(x1, RIWAQ.x0, 3.4, 3.5, -DOOR / 2, DOOR / 2));
  { const r = boxGeometry(x0 + 0.5, x1 - 0.5, 0, 0.022, z0 + 0.5, z1 - 0.5), p = r.attributes.position, uv = r.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.9, p.getZ(i) / 4.2); acc.rug.push(r); }
  const X = [x0, ...COLS.x.slice(0, -1).map((x, i) => (x + COLS.x[i + 1]) / 2), x1], Z = [z0, ...COLS.z.slice(0, -1).map((z, i) => (z + COLS.z[i + 1]) / 2), z1], lamps = [];
  const gx = [x0, ...COLS.x, x1], gz = [z0, ...COLS.z, z1]; for (let i = 0; i < gx.length - 1; i++) for (let j = 0; j < gz.length - 1; j++) { acc.vault.push(starVault(gx[i], gx[i + 1], gz[j], gz[j + 1], H - 1.3, 1.6, 8)); if (i && i < 4 && j && j < 6 && (i + j) % 2) lamps.push([(gx[i] + gx[i + 1]) / 2, (gz[j] + gz[j + 1]) / 2]); } void X; void Z;
  const out = meshesOf(acc, { plaster: M.plaster, white: I.white, band: I.band, floor: I.white, vault: M.plaster, rug: I.rug }, { name: 'mosque', shadow: [], noCollide: ['vault', 'rug', 'floor'] }); root.add(...Object.values(out));
  const col = new LatheGeometry([[0.42, 0], [0.42, 0.25], [0.32, 0.36], [0.29, 0.5], [0.27, 4.9], [0.31, 5.0], [0.28, 5.08], [0.46, 5.6], [0.5, 5.65], [0.5, H - 1.3]].map(([r, y]) => new Vector2(r, y)), 18), at = COLS.x.flatMap((x) => COLS.z.map((z) => [x, z])), c = new InstancedMesh(col, I.white, at.length), d = new Object3D(); at.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); c.setMatrixAt(i, d.matrix); }); root.add(c);
  const inside = new Group(); for (const [x, z] of lamps) { const l = chandelier(M, 'small', 0.6); l.position.set(x, H + 0.1, z); inside.add(l); } root.add(inside);
  root.userData.floors = [out.floor]; void Mesh; return root;
}
