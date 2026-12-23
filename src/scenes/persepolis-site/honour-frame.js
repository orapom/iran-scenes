// The frame of the Tent of Honour, west of the star beyond the second roundabout: 34 m across (published); rust-brown steel as a photograph of 2007 shows it: heavy uprights, roof girders rising to a ring under a small spoked cap, rings of
// lighter steel across them, a wide porch toward the roundabout. The number of girders (24, by the satellite's spokes) T, heights and sections A. Frame: y 0 the floor, +x toward the roundabout.
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { hoop, pipe, pipeMaterial } from './tent-frame.js';
const beam = (p, q, w, h) => { const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d); return new BoxGeometry(L, h, w).rotateZ(Math.asin(d[1] / L)).rotateY(-Math.atan2(d[2], d[0])).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); };
export function honourFrame() {
  const G = [], n = 24, R = 17, E = 5.6, H = 9.2, c = 2.9, at = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r], Y = (r) => E + (H - E) * Math.pow((R - r) / (R - c), 0.86);
  for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * 6.2832, b = (i + 1.5) / n * 6.2832; G.push(new BoxGeometry(0.2, E, 0.2).rotateY(-a).translate(Math.cos(a) * R, E / 2, Math.sin(a) * R)); const rs = [R, 12.4, 7.6, c]; for (let k = 1; k < 4; k++) G.push(beam(at(a, rs[k - 1], Y(rs[k - 1])), at(a, rs[k], Y(rs[k])), 0.12, 0.26)); for (const r of [R, 14.7, 12.4, 10, 7.6, 5.2]) G.push(beam(at(a, r, Y(r) + 0.1), at(b, r, Y(r) + 0.1), 0.08, 0.1)); if (i % 3 === 0) G.push(pipe(at(a, R, 0.2), at(b, R, E - 0.2), 0.03, 4)); if (i % 2) G.push(pipe(at(a, R, E * 0.98), at(a, R + 2.2, 0), 0.05, 5)); }
  G.push(hoop(c, H, 0.09, 24), hoop(c + 0.5, H + 0.45, 0.05, 24)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; G.push(pipe([0, H + 1.35, 0], at(a, c + 0.5, H + 0.45), 0.03, 4), pipe(at(a, c, H), at(a, c + 0.5, H + 0.45), 0.025, 4)); }
  // the porch: two rows of posts under a flat lattice girder
  for (const x of [18.5, 23.5]) { for (const z of [-5.4, 5.4]) G.push(new BoxGeometry(0.22, 5.9, 0.22).translate(x, 2.95, z)); for (const y of [5.5, 6.0]) G.push(beam([x, y, -5.6], [x, y, 5.6], 0.09, 0.09)); for (let i = 0; i < 10; i++) G.push(pipe([x, i % 2 ? 5.5 : 6, -5.4 + i * 1.08], [x, i % 2 ? 6 : 5.5, -4.32 + i * 1.08], 0.025, 4)); } for (const z of [-5.4, 0, 5.4]) G.push(beam([16, 5.75, z], [23.5, 5.75, z], 0.09, 0.14));
  const g = new Group(), m = new Mesh(mergeGeometries(G.map((q) => (q.index ? q.toNonIndexed() : q))), pipeMaterial(0x54423a, 0.6, 'honour')); m.name = 'west-honour-frame'; m.castShadow = true; m.userData.noCollide = true; g.add(m);
  const f = new Mesh(new CylinderGeometry(18.4, 18.6, 0.5, 64).translate(0, -0.25, 0), new MeshStandardMaterial({ color: 0xaaa79b, roughness: 0.94 })); f.name = 'west-honour-floor'; f.receiveShadow = true; g.add(f); return g;
}
export const meta = {
  id: 'persepolis-site/honour-frame', name: { fa: 'اسکلت خیمهٔ پذیرایی', en: 'The frame of the Tent of Honour' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 42, d: 38, h: 11 }, sources: ['places/persepolis-site/NOTES.md#today-the-tent-city-and-the-woods'], budget: { tris: 9000 },
};
export function build() { return honourFrame(); }
