// The tent city of 1971 as it stands now, west of the terrace: a round middle and five avenues, along each two rows of five round frames of rusting steel pipe on their concrete rings, the cloth long gone; the great middle tent under a pale
// skin; low screens of block behind the frames; a long pergola on the north-western avenue. Every ring is where the satellite shows it (±1.5 m; the southern avenue's last two pairs lie past the picture's edge: set by the others' spacing, A);
// the frames' form after photographs (C), their size from the rings (7.2 m in radius). As built: nothing of it.
import { CylinderGeometry, InstancedMesh, LatheGeometry, Mesh, MeshStandardMaterial, Object3D, TorusGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup } from './frame.js';
import { rnd } from './tachara-geo.js';
import { Kit, landY } from './kit.js';
import { TC } from './around-soil.js';

export const TENTS = [[-210, 151], [-224, 161.3], [-238.2, 172.2], [-253.1, 182.9], [-268, 193.6], [-186.5, 183.2], [-200.6, 193.9], [-215.6, 204.9], [-230, 215.4], [-244.5, 226.2], [-243.7, 249.2], [-229.4, 259.4], [-215.1, 270.5], [-199.8, 280], [-185.6, 290.6], [-267.4, 282.2], [-252.9, 291.9], [-238.1, 302.7], [-223.4, 312.7], [-208.5, 323.2],
  [-289.4, 289.3], [-294.7, 306], [-299.7, 322], [-304.8, 338.5], [-309.8, 355], [-327.2, 277.4], [-332.1, 293.9], [-337.2, 310], [-342.3, 326.5], [-347.4, 343], [-341.8, 219.2], [-359.5, 219.4], [-376.7, 219.3], [-395, 220.4], [-413.2, 220.8], [-340.4, 258], [-359, 258.6], [-377, 258.7], [-394.5, 258.6], [-413.2, 259.5],
  [-312.7, 118.3], [-307.3, 135.9], [-302, 152.8], [-296.1, 169.9], [-290.1, 187.8], [-350.6, 132], [-344.9, 148.6], [-339.2, 166.4], [-333.8, 183], [-328.7, 199.1]];
const pipe = (p, q, r = 0.035) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz); return new CylinderGeometry(r, r, L, 4, 1, true).rotateZ(-Math.acos(dy / L)).rotateY(-Math.atan2(dz, dx)).translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2); };
// one frame: posts on the ring, a ring at their heads, ribs curving in to a crown ring, cross rings on them
function frame(R, H, top, n) {
  const G = [], P = (r, y, i) => [Math.cos(i / n * 6.2832) * r, y, Math.sin(i / n * 6.2832) * r], rows = [[R, 0], [R, H], [R * 0.72, H + (top - H) * 0.52], [R * 0.4, H + (top - H) * 0.84], [R * 0.1, top]];
  for (let i = 0; i < n; i++) for (let k = 0; k < rows.length; k++) { if (k) G.push(pipe(P(...rows[k - 1], i), P(...rows[k], i), k === 1 ? 0.05 : 0.035)); if (k) G.push(pipe(P(...rows[k], i), P(...rows[k], i + 1), 0.028)); }
  return mergeGeometries(G);
}
export function tentCity(era = 'today') {
  const site = terraceGroup('west-tent-city'); if (era === 'complete') return site; const k = new Kit(), r = rnd(2.6), o = new Object3D(), n = TENTS.length;
  const ring = mergeGeometries([new CylinderGeometry(7.2, 7.2, 0.3, 40, 1, false).translate(0, 0.02, 0), new TorusGeometry(7.0, 0.16, 5, 40).rotateX(Math.PI / 2).translate(0, 0.2, 0)]), concrete = new MeshStandardMaterial({ color: 0xa79c8a, roughness: 0.95 }), rust = new MeshStandardMaterial({ color: 0x7c5a44, roughness: 0.8, metalness: 0.25 });
  for (const [geo, mat, name] of [[ring, concrete, 'west-tent-rings'], [frame(6.2, 2.7, 5.6, 12), rust, 'west-tent-frames']]) { const m = new InstancedMesh(geo, mat, n); TENTS.forEach(([x, z], i) => { o.position.set(x, landY(x, z) + (name.endsWith('s') ? 0.05 : 0), z); o.rotation.set(0, i * 0.7, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.castShadow = m.receiveShadow = true; if (name.includes('frames')) m.userData.noCollide = true; m.computeBoundingSphere(); site.add(m); }
  // a low screen of block behind each, away from the middle of its avenue; a slab path to the avenue
  TENTS.forEach(([x, z], i) => { const row = Math.floor(i / 5), other = TENTS[(row ^ 1) * 5 + i % 5], a = Math.atan2(z - other[1], x - other[0]), y = landY(x, z); for (let q = -3; q <= 3; q++) { const t = a + q * 0.21; if (r() < 0.1) continue; k.box(x + Math.cos(t) * 8.6, y - 0.2, z + Math.sin(t) * 8.6, 1.84, 1.7 + 0.1 * r(), 0.22, -t - Math.PI / 2, 0xb8ab95); } const L = Math.hypot(other[0] - x, other[1] - z); k.box(x - Math.cos(a) * 9.6, y - 0.05, z - Math.sin(a) * 9.6, Math.min(5.4, L / 2 - 12), 0.14, 2.0, -a, 0xb2a895); });
  // the avenues' middle strips: kerbs, dead beds, lamp posts; the pergola in the north-west
  for (const [a, b] of [[[-272, 221], [-203, 169.5]], [[-268, 264.5], [-200, 309]], [[-310.5, 275], [-325.5, 330]], [[-322, 239.1], [-408, 239.5]], [[-313.5, 220], [-331, 130]]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], y = landY(...c); for (let s = 0; s < 6; s++) { const u = (s + 0.5) / 6, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, g = landY(x, z); k.box(x, g - 0.2, z, L / 6 - 2.4, 0.42, 3.0, t, 0xa89d89); k.box(x, g + 0.05, z, L / 6 - 2.8, 0.2, 2.6, t, 0x7a5f45); k.rod([x, g, z], [x, g + 5.2, z], 0.06, 0x8e9290); k.put(new CylinderGeometry(0.22, 0.12, 0.3, 8).translate(x, g + 5.3, z), 0xe8dcc0, true); } void y; }
  { const a = [-336, 131], b = [-320.5, 205], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let i = 0; i <= 18; i++) { const u = i / 18, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = landY(x, z); for (const d of [-2.3, 2.3]) k.rod([x + d * Math.sin(t), y - 0.3, z + d * Math.cos(t)], [x + d * Math.sin(t), y + 2.7, z + d * Math.cos(t)], 0.05, 0x808480); } k.box((a[0] + b[0]) / 2, landY(-328, 168) + 2.7, (a[1] + b[1]) / 2, L + 1, 0.08, 5.4, t, 0xb7bd92); }
  // the middle: a round paved platform, the great frame, its pale skin in twelve worn panels, a kerb and beds round it
  { const [x, z] = TC, y = landY(x, z), f = new Mesh(frame(14.6, 4.4, 10.5, 24), rust); f.position.set(x, y + 0.5, z); f.name = 'west-tent-great-frame'; f.castShadow = true; f.userData.noCollide = true; site.add(f);
    k.put(new CylinderGeometry(16.4, 16.8, 0.8, 48).translate(x, y + 0.15, z), 0xb3a994); for (let i = 0; i < 28; i++) { if (i % 7 === 0) continue; const t = i / 28 * 6.2832; k.box(x + Math.cos(t) * 21.5, y - 0.1, z + Math.sin(t) * 21.5, 4.7, 0.45, 0.5, -t - Math.PI / 2, 0xa89d89); }
    const skin = new Mesh(new LatheGeometry([[14.75, 0.6], [14.75, 4.45], [10.55, 7.65], [5.9, 9.65], [1.5, 10.6], [0.02, 10.7]].map(([a, b]) => new Vector2(a, b)), 24), new MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.9, side: 2 })); skin.position.set(x, y + 0.5, z); skin.name = 'west-tent-skin'; skin.castShadow = skin.receiveShadow = true; site.add(skin); }
  return k.build(site, 'west-tent-city-walls');
}
export const meta = {
  id: 'persepolis-site/tent-city', name: { fa: 'شهر چادری ۱۳۵۰', en: 'The tent city of 1971' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 245, d: 255, h: 11 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-10-the-rest-of-the-terrace'], budget: { tris: 120000 },
};
export function build(ctx = {}) { return tentCity(ctx.era); }
