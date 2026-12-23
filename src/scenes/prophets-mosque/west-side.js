// The west side of the old mosque, north of its south front: a strip of rooms 6.8 m deep and nearly 18 m high, higher than the hall behind it, with the gate
// house of Bab as-Salam at its south end (p2-sal01, day04, the satellite picture; NOTES.md#old-block). The wall: plain rose stone; great arches of black
// and white stones with a lattice over windows between white columns, by turns with doors 2 and 3; stars of stone; on the roof vents and plant (air03).
import { Mesh, Shape, ConeGeometry } from 'three';
import { K, tag } from './surface.js';
import { at, box, extrude, archShape, frame, panel, lathe, merge } from './kit.js';
import { OTT, UPPER, GATES } from './plan.js';
import { ablaq } from './saudi-walls.js';
import { babSalam, SIZE } from './bab-salam.js';
export const meta = {
  id: 'prophets-mosque/west-side', name: { fa: 'دیوار باختری مسجد کهن', en: 'West side of the old mosque' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 47.4, d: 7.8, h: 19 }, sources: ['places/prophets-mosque/NOTES.md#old-block'], budget: { tris: 18000 },
};
const H = 17.4, salam = GATES.find((g) => g.id === 'salam');
export const SALAM = { z: salam.z, x: OTT.w - 1.0 };   // the gate house's front stands a metre before the wall
const column = (x, z, h) => [at(lathe([[0.26, 0], [0.26, 0.2], [0.19, 0.32], [0.18, h - 0.5], [0.2, h - 0.45]], 12, K.MARBLE), x, 0.9, z), at(lathe([[0.2, 0], [0.3, 0.3], [0.32, 0.42]], 8, K.GOLD), x, 0.9 + h - 0.45, z)];
export function westSide(mat) {
  const G = [], z0 = OTT.zW - 0.02, z1 = OTT.zN, zS = SALAM.z - SIZE.w / 2, L = zS - z1, sh = new Shape([[0, 0], [L, 0], [L, H], [0, H]].map(([x, y]) => ({ x, y }))), u = (z) => z - z1;   // local x runs south from the north end, +z out of the wall
  const doors = GATES.filter((g) => g.side === 'w' && g.id !== 'salam'), arches = [-43.0, -55.2, -69.0], F = [];
  for (const d of doors) { const p = archShape(d.w, d.h - d.w / 2).getPoints(12).map((q) => ({ x: q.x + u(d.z), y: Math.max(0.01, q.y) })); sh.holes.push(new Shape(p)); }
  F.push(at(extrude(sh, 0.9, K.TAN, 12), 0, 0, -0.9), box(L, 0.3, 0.3, L / 2, H - 1.5, 0.08, K.TAN), box(L + 0.2, 0.34, 1.3, L / 2, H, -0.35, K.CREAM));
  { let a = 0; for (const [c, h] of [...doors.map((d) => [u(d.z), d.w / 2 + 0.3]).sort((p, q) => p[0] - q[0]), [L, 0]]) { const b = c - h; F.push(box(b - a, 0.9, 0.2, (a + b) / 2, 0.45, 0.06, K.GRANITE), box(b - a, 1.2, 0.1, (a + b) / 2, 1.5, 0.03, K.ROUGH)); a = c + h; } }
  for (const d of doors) { const x = u(d.z); F.push(at(frame(d.w, d.h - d.w / 2, 0.28, 0.2, K.CREAM, 0, 12), x, 0, 0), at(extrude(archShape(d.w, 0.02), 0.06, K.MARBLE, 12), x, d.h - d.w / 2, -0.5), box(d.w, 0.8, 0.12, x, d.h - d.w / 2 - 0.4, -0.45, K.GOLD)); for (const s of [-1, 1]) F.push(...column(x + s * (d.w / 2 + 0.7), 0.35, 4.4), box(0.1, d.h - d.w / 2 - 0.8, 1.2, x + s * (d.w / 2 + 0.03), (d.h - d.w / 2 - 0.8) / 2, -1.5, K.WOOD)); }
  for (const z of arches) { const x = u(z), w = 4.6, sp = 6.4; F.push(at(ablaq(w / 2, w / 2 + 0.85, 9, 24), x, sp, 0.14), at(panel(w, sp - 1.4, 0.05, K.SHADE, 0, 14), x, 1.4, 0.0), at(extrude(archShape(w - 0.5, 1.5), 0.08, K.LATT2, 14), x, sp - 1.5, 0.05), box(w, 0.28, 0.3, x, sp - 1.6, 0.1, K.CREAM), box(w + 0.4, 0.2, 0.4, x, 1.4, 0.12, K.CREAM));
    for (const s of [-1, 1]) F.push(at(panel(1.15, 2.6, 0.06, K.WOOD, 0, 6), x + s * 0.85, 1.6, 0.06), at(frame(1.15, 2.6, 0.12, 0.12, K.CREAM, 0, 6), x + s * 0.85, 1.6, 0.05), ...column(x + s * (w / 2 + 0.1), 0.4, 4.0)); F.push(box(0.2, 3.2, 0.2, x, 3.1, 0.1, K.CREAM)); }
  for (const z of [(arches[0] + doors[0].z) / 2, (arches[1] + doors[1].z) / 2]) for (let i = 0; i < 2; i++) { const g = new ConeGeometry(0.75, 0.3, 4); g.rotateX(Math.PI / 2); g.rotateZ(i * Math.PI / 4); F.push(at(tag(g, K.CREAM), u(z), 10.6, 0.12)); }
  for (const g of F) G.push(at(g, OTT.w, 0, z1, -Math.PI / 2));   // turned to face west: local x runs to +z
  // the ends, the inner side over the hall's roof, the roof with its vents
  const D = UPPER.x0 - OTT.w; G.push(box(D + 0.4, H, 0.8, OTT.w + D / 2, H / 2, z1 + 0.4, K.TAN), box(0.5, H - 11.6, z0 - z1 - 0.8, UPPER.x0 + 0.1, (H + 11.6) / 2, (z0 + z1) / 2, K.CREAM), box(D, 0.3, z0 - z1 - 0.6, OTT.w + D / 2, H - 0.75, (z0 + z1) / 2, K.ROOF), box(D + 0.6, 0.3, 0.7, OTT.w + D / 2, H, z1 + 0.3, K.CREAM), box(0.8, 0.3, z0 - z1, UPPER.x0 + 0.1, H, (z0 + z1) / 2, K.CREAM));
  for (let z = -42; z > z1 + 3; z -= 3.6) G.push(box(2.0, 1.1, 1.7, OTT.w + 2.2 + (z * 7 % 2) * 0.4, H - 0.05, z, K.PANEL), box(1.4, 0.7, 1.2, OTT.w + 4.6, H - 0.25, z - 1.2, K.WHITE)); G.push(box(1.0, 0.8, 24, OTT.w + 5.6, H - 0.2, -56, K.CREAM));
  G.push(box(D - 1.0, 3.2, 0.7, OTT.w + D / 2 + 0.6, 15.7, z0 - 0.35, K.TAN));
  G.push(at(babSalam(), SALAM.x, 0, SALAM.z, -Math.PI / 2));
  const m = new Mesh(merge(G), mat); m.castShadow = m.receiveShadow = true; return m;
}
// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(), m = westSide(U.mat); m.position.set(44, 0, 50); return partRoot(U, m); }
