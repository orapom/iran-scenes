// The halls between the courtyard's north side and the outer wall, as the CAD plan p01 draws them (read at 11.1 px a
// metre, about 0.3 m): the domed hall on four piers behind the great northern iwan, 18.5 m wide; west of it a hall of
// sixteen columns; the passage of Bab al-Tusi; a plain hall and a hall of columns to its east. No photo of their inside
// is known to us, so only what the plan shows is built, in bare plaster over a white dado (the domed
// hall in buff brick, after d01, which seems to look out through its timber window wall): the finishes, the heights
// (grade D) and the doorways between them are to be checked. The offices west and the open yards east stay unbuilt.
import { Group, CylinderGeometry, SphereGeometry, LatheGeometry, Vector2, InstancedMesh, Object3D } from 'three';
import { COURT, ARC_D, GATES, WALL_H, HALLS } from './plan.js';
import { shared } from './context.js';
import { faceGeometry, boxGeometry, meshesOf } from './arcade.js';
import { starVault } from './riwaq.js';
import { chandelier } from './chandelier.js';

export const meta = {
  id: 'imam-ali-shrine/north-halls', name: { fa: 'تالارهای شمالی', en: 'The northern halls' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 114, d: 27, h: 15 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-northern-halls', 'CAD plan p01 (SOURCES.md)'],
  budget: { tris: 30000 },
};
const Z1 = COURT.z0 - ARC_D, Z0 = -68.6;
// doorways through the walls: axis, the wall's line (from..to), where along it, width
const DOORS = [['x', -10.0, -9.4, -59.1, 2.2], ['x', -25.6, -25.0, -59.1, 2.2], ['x', 14.1, 15.6, -56.5, 2.4], ['x', 28.5, 30.7, -58.5, 2.4]];

export function build(ctx) {
  const { M, I } = shared(ctx), root = new Group(); root.name = 'north-halls'; const acc = { plaster: [], brickIn: [], white: [], floor: [], roof: [], outer: [], vault: [], wood: [], passage: [], rug: [] }, H = 6.6, DH = 2.9;
  for (const [k, r] of Object.entries(HALLS)) {
    const [x0, x1] = r.x, [z0, z1] = r.z, h = k === 'domed' ? 8.6 : k === 'link' || k === 'passage' ? 4.4 : H, lining = k === 'passage' ? 'passage' : k === 'domed' ? 'brickIn' : 'plaster';
    acc.floor.push(boxGeometry(x0, x1, -0.03, 0.012, z0, z1));
    // four walls facing in, cut at the doorways
    const cut = (axis, at, lo) => DOORS.filter(([a, p, q]) => a === axis && Math.abs((lo ? q : p) - at) < 0.02).map(([, , , c, w]) => [c, w]);
    const wall = (a, b, holes, m) => { for (const [key, y0, y1] of [['white', 0, 1.25], [lining, 1.25, h]]) { if (lining === 'passage' && key === 'white') continue; const lo = lining === 'passage' ? 0 : y0; let s = a; const seg = (u, v, ya, yb) => { if (v - u > 0.01 && yb - ya > 0.01) acc[key].push(m(faceGeometry([[u, ya], [u, yb], [v, yb], [v, ya]], [], 0, key === 'passage' ? (x, y) => [x / 2.4, y / 5.2] : null))); }; for (const [c, w] of holes) { seg(s, c - w / 2, lo, y1); seg(c - w / 2, c + w / 2, Math.max(lo, DH), y1); s = c + w / 2; } seg(s, b, lo, y1); } };
    const N = k === 'domed' ? [] : [], S = k === 'domed' ? [[0.2, 3.0]] : [], open = k === 'passage';
    if (!open) { wall(x0, x1, N, (g) => g.translate(0, 0, z0)); wall(-x1, -x0, S.map(([c, w]) => [-c, w]), (g) => g.rotateY(Math.PI).translate(0, 0, z1)); }
    wall(-z1, -z0, cut('x', x0, true).map(([c, w]) => [-c, w]), (g) => g.rotateY(Math.PI / 2).translate(x0, 0, 0)); wall(z0, z1, cut('x', x1, false), (g) => g.rotateY(-Math.PI / 2).translate(x1, 0, 0));
    // ceilings: star vaults over each square between the supports
    if (k === 'domed') { const X = [x0, -5.1, 5.1, x1], Z = [z0, -58.9, -47.8, z1]; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== 1 || j !== 1) acc.vault.push(starVault(X[i], X[i + 1], Z[j], Z[j + 1], h - 1.6, 1.5, 8)); for (const x of [-4, 4]) for (const z of [-57.6, -49.1]) { acc.white.push(boxGeometry(x - 1.1, x + 1.1, 0, 1.25, z - 1.3, z + 1.3)); acc.brickIn.push(boxGeometry(x - 1.05, x + 1.05, 1.25, h - 1.5, z - 1.25, z + 1.25)); } }
    else { const nx = k === 'link' ? 4 : open ? 1 : Math.round((x1 - x0) / 4.6), nz = open ? 5 : Math.max(1, Math.round((z1 - z0) / 4.4)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) acc.vault.push(starVault(x0 + (x1 - x0) * i / nx, x0 + (x1 - x0) * (i + 1) / nx, z0 + (z1 - z0) * j / nz, z0 + (z1 - z0) * (j + 1) / nz, h - 0.9, 0.85, 6)); }
    if (k !== 'passage' && k !== 'link') acc.rug.push(((g) => { const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.9, p.getZ(i) / 4.2); return g; })(boxGeometry(x0 + 0.5, x1 - 0.5, 0, 0.03, z0 + 0.5, z1 - 0.5)));
  }
  for (const [, p, q, c, w] of DOORS) { acc.floor.push(boxGeometry(p, q, -0.03, 0.012, c - w / 2, c + w / 2)); for (const s of [-1, 1]) acc.plaster.push(boxGeometry(p, q, 0, DH, c + s * w / 2 - 0.02, c + s * w / 2 + 0.02)); acc.plaster.push(boxGeometry(p, q, DH, DH + 0.05, c - w / 2, c + w / 2)); }
  acc.floor.push(boxGeometry(-1.4, 1.8, -0.03, 0.012, COURT.z0 - 3, COURT.z0 - 2.6));
  // columns of the two hypostyle halls (p01: 4 x 4 red ones, and the scattered white ones)
  const cols = []; for (const x of [-38.7, -33.9, -29.6]) for (const z of [-62.6, -58.0, -53.9]) cols.push([x, z]); for (const x of [34.0, 39.9, 46.2, 49.4]) for (const z of [-63.8, -60.5, -54.3]) cols.push([x, z]);
  const c = new InstancedMesh(new LatheGeometry([[0.4, 0], [0.4, 0.22], [0.31, 0.3], [0.33, 0.36], [0.27, 0.44], [0.25, H - 1.7], [0.29, H - 1.66], [0.26, H - 1.6], [0.42, H - 1.12], [0.46, H - 1.08], [0.46, H - 0.85]].map(([r, y]) => new Vector2(r, y)), 18), I.white, cols.length), d = new Object3D(); cols.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); c.setMatrixAt(i, d.matrix); }); root.add(c);
  // outside: the brick wall to the street, the flat roof, the low dome
  const T = GATES.tusi.at, wallO = (a, b) => faceGeometry([[a, 0], [a, WALL_H - 0.3], [b, WALL_H - 0.3], [b, 0]], [], 0, (x, y) => [x / 5.25, y / WALL_H]);
  acc.outer.push(wallO(-T + 3.3, 44.5).rotateY(Math.PI).translate(0, 0, Z0), wallO(-70, -T - 3.3).rotateY(Math.PI).translate(0, 0, Z0), wallO(-Z1, -Z0).rotateY(Math.PI / 2).translate(70, 0, 0), wallO(-68.6, -20).rotateY(-Math.PI / 2).translate(-44.5, 0, 0), wallO(COURT.x1 + ARC_D, 70).translate(0, 0, Z1));
  acc.roof.push(boxGeometry(-9.8, 10.2, WALL_H - 0.3, WALL_H, Z1 - 0.1, COURT.z0 - 2.8), boxGeometry(-44.5, 70, WALL_H - 0.3, WALL_H, Z0, Z1), boxGeometry(-44.5, COURT.x0 - ARC_D, WALL_H - 0.3, WALL_H, Z1, -20.7));
  acc.wood.push(...[-1, 1].map((s) => boxGeometry(0.2 + s * 1.5 - 0.05, 0.2 + s * 1.5 + 0.05, 0, 2.85, COURT.z0 - 4.4, COURT.z0 - 2.98)));
  const out = meshesOf(acc, { plaster: I.plaster, brickIn: I.brickIn, white: I.white, floor: I.white, roof: M.roof, outer: M.outer, vault: I.ceiling, wood: M.wood, passage: M.passage, rug: I.rug }, { name: 'north-halls', shadow: ['roof', 'outer'], noCollide: ['vault', 'rug', 'floor', 'roof'] }); root.add(...Object.values(out));
  const dome = new SphereGeometry(5.0, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.72, 1).translate(-0.1, WALL_H - 4.2, -53.35), dm = I.ceiling; { const m = new (out.plaster.constructor)(dome, dm); m.userData.noCollide = true; root.add(m); const o = new (out.plaster.constructor)(new SphereGeometry(5.2, 32, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.55, 1).translate(-0.1, WALL_H, -53.35), M.brick); o.castShadow = true; o.userData.noCollide = true; root.add(o); }
  // round the dome's opening the ceiling is flat (grade D)
  { const c = faceGeometry([[-5.2, -58.98], [5.0, -58.98], [5.0, -47.72], [-5.2, -47.72]].map(([x, z]) => [x, -z]).reverse(), [Array.from({ length: 40 }, (_, i) => [-0.1 + Math.cos(i / 40 * 6.2832) * 4.75, 53.35 + Math.sin(i / 40 * 6.2832) * 4.75])], 7.05).rotateX(-Math.PI / 2), m = new (out.plaster.constructor)(c, I.ceiling); m.userData.noCollide = true; root.add(m); }
  { const m = new (out.plaster.constructor)(new CylinderGeometry(4.78, 4.78, WALL_H - 4.0 - 7.05, 40, 1, true).translate(-0.1, (WALL_H - 4.0 + 7.05) / 2, -53.35), I.ceiling); m.userData.noCollide = true; root.add(m); }   // the collar between that ceiling and the dome
  const lampsIn = [];
  for (const [x, z, y] of [[-0.1, -53.35, 9.6], [-34, -58.5, 6.3], [42, -58.5, 6.3], [22, -58.5, 6.3]]) { const l = chandelier(M, 'small', 0.6); l.position.set(x, y, z); root.add(l); lampsIn.push(l); }
  root.userData.inside = [...lampsIn, out.vault, out.white, out.rug, out.plaster, out.brickIn, c]; root.userData.floors = [out.floor]; return root;
}
