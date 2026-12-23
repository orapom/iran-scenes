// The tent city of 1971 as it stands now, west of the terrace: a round place with a dry fountain and five avenues, along each two rows of five round floors with the bare frames of the tents, the cloth long gone; dead brush on the floors,
// kerbed beds along the avenues' middles, a long flat pergola on the north-western avenue; round trees and cypresses standing singly. West of the star a second roundabout with its pool, the frame of the Tent of Honour, the bare floor of the
// dining tent, a round floor in the south. Where each stands: the satellite (±1.5 m; the southern avenue's last two pairs were set by the others' spacing and agree with the zoom 17 picture); frames: tent-frame.js. As built: nothing of it.
import { BufferAttribute, BufferGeometry, Color, CylinderGeometry, InstancedMesh, LOD, MeshStandardMaterial, Object3D, Vector3 } from 'three';
import { terraceGroup, toTerrace } from './frame.js';
import { rnd } from './tachara-geo.js';
import { Kit, landY } from './kit.js';
import { TC } from './around-soil.js';
import { pipeMaterial, tentFrame, tentFrameFar } from './tent-frame.js';
import { tentFloor } from './tent-floor.js';
import { tentFountain } from './tent-fountain.js';
import { honourFrame } from './honour-frame.js';
import { trees3d } from './trees3d.js';

export const TENTS = [[-210, 151], [-224, 161.3], [-238.2, 172.2], [-253.1, 182.9], [-268, 193.6], [-186.5, 183.2], [-200.6, 193.9], [-215.6, 204.9], [-230, 215.4], [-244.5, 226.2], [-243.7, 249.2], [-229.4, 259.4], [-215.1, 270.5], [-199.8, 280], [-185.6, 290.6], [-267.4, 282.2], [-252.9, 291.9], [-238.1, 302.7], [-223.4, 312.7], [-208.5, 323.2],
  [-289.4, 289.3], [-294.7, 306], [-299.7, 322], [-304.8, 338.5], [-309.8, 355], [-327.2, 277.4], [-332.1, 293.9], [-337.2, 310], [-342.3, 326.5], [-347.4, 343], [-341.8, 219.2], [-359.5, 219.4], [-376.7, 219.3], [-395, 220.4], [-413.2, 220.8], [-340.4, 258], [-359, 258.6], [-377, 258.7], [-394.5, 258.6], [-413.2, 259.5],
  [-312.7, 118.3], [-307.3, 135.9], [-302, 152.8], [-296.1, 169.9], [-290.1, 187.8], [-350.6, 132], [-344.9, 148.6], [-339.2, 166.4], [-333.8, 183], [-328.7, 199.1]];
// the trees that stand singly in the star: [x, z, crown radius] (satellite); the slim dark ones are cypresses (photographs of 2007, 2012, 2017)
const SINGLE = [[-292.2, 226.3, 3.2], [-313.4, 234.2, 3], [-278.2, 245.2, 3], [-315.2, 256.1, 3.6], [-291.7, 262.9, 3.3], [-294.3, 174.5, 3.2], [-281.8, 181.2, 2.6], [-296.1, 207.8, 2.6], [-279.8, 210.3, 2.3], [-285.2, 196.7, 3.5], [-280.1, 197.7, 3.2], [-274.8, 198.4, 3.6], [-215.8, 203.9, 2.6], [-204.6, 216.5, 2], [-218.8, 227.5, 2.2], [-260.3, 234.1, 2.8], [-249.5, 242.8, 3.2], [-233.4, 238.3, 2.6], [-238.1, 244.1, 2.2], [-232.2, 250, 2.3], [-261.1, 256.4, 4], [-254.9, 263.5, 4.8], [-218.6, 261.8, 1.8], [-333.2, 261.9, 5.5], [-334.4, 274.1, 3.4],
  [-319.7, 276.7, 2.6], [-348.2, 281.9, 3], [-349.4, 289.8, 2], [-337.5, 216.5, 2.6], [-323.4, 218.8, 2.3], [-360.7, 236.9, 2], [-343.8, 200.2, 1.6], [-352.1, 185.6, 1.7], [-294.3, 283.8, 2.4], [-270.9, 279.6, 4.2], [-233.4, 305.9, 3.6], [-240.3, 301, 2.3], [-182.1, 309, 3], [-193.6, 319, 2.1], [-282, 309.2, 2], [-258.1, 326.8, 2.4], [-218.5, 343.1, 1.8], [-196.6, 353.8, 4]];
export const AVENUES = [[[-272, 221], [-203, 169.5]], [[-268, 264.5], [-200, 309]], [[-310.5, 275], [-325.5, 330]], [[-322, 239.1], [-408, 239.5]], [[-313.5, 220], [-331, 130]]];
// a dead bush: thin bent twigs in a round heap
function brush(seed) {
  const r = rnd(seed), p = []; for (let i = 0; i < 46; i++) { const a = r() * 6.28, e = r() * 0.9, L = 0.55 + r() * 0.5; let x = (r() - 0.5) * 0.3, y = 0, z = (r() - 0.5) * 0.3, dx = Math.cos(a) * Math.cos(e), dy = Math.sin(e) + 0.3, dz = Math.sin(a) * Math.cos(e); for (let k = 0; k < 3; k++) { const s = L / 3, X = x + dx * s, Y = Math.max(0.01, y + dy * s), Z = z + dz * s, w = 0.012 - k * 0.003; p.push(x - w * dz, y, z + w * dx, x + w * dz, y, z - w * dx, X, Y, Z, x, y - w, z, x, y + w, z, X, Y, Z); x = X; y = Y; z = Z; dx += (r() - 0.5) * 0.9; dy += (r() - 0.6) * 0.7; dz += (r() - 0.5) * 0.9; } }
  const g = new BufferGeometry(), n = new Float32Array(p.length); for (let i = 0; i < n.length; i += 3) { n[i] = p[i] * 0.6; n[i + 1] = 1; n[i + 2] = p[i + 2] * 0.6; } g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(n, 3)); g.normalizeNormals(); return g;
}
export function tentCity(era = 'today', SUN = null) {
  const site = terraceGroup('west-tent-city'); if (era === 'complete') return site; const k = new Kit(), r = rnd(2.6), o = new Object3D(), n = TENTS.length, up = 0.26;
  const inst = (geo, mat, name, L, set, opt = {}) => { const m = new InstancedMesh(geo, mat, L.length); L.forEach((t, i) => { o.scale.setScalar(1); o.rotation.set(0, 0, 0); set(t, i, m); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.castShadow = opt.cast !== false; m.receiveShadow = true; if (opt.solid !== true) m.userData.noCollide = true; m.computeBoundingSphere(); (opt.to || site).add(m); return m; };
  // toward the avenue: from each tent to its fellow across it
  const A = TENTS.map(([x, z], i) => { const row = Math.floor(i / 5), q = TENTS[(row ^ 1) * 5 + i % 5]; return Math.atan2(q[1] - z, q[0] - x); }), F = tentFloor(), steel = pipeMaterial();
  inst(F.geo, F.mat, 'west-tent-rings', TENTS, ([x, z], i) => { o.position.set(x, landY(x, z) + up, z); o.rotation.y = -A[i] + (i * 7 % 4) * Math.PI / 2; }, { solid: true });
  // the frames, a pair of rows at a time, lighter far off
  const near = tentFrame(), light = tentFrameFar(); for (let w = 0; w < 5; w++) { const L = TENTS.slice(w * 10, w * 10 + 10), c = L.reduce((s, t) => [s[0] + t[0] / 10, s[1] + t[1] / 10], [0, 0]), y = landY(...c), lod = new LOD(); lod.position.set(c[0], y, c[1]); for (const [g, d, e] of [[near, 0, ''], [light, 170, '-far']]) { const q = new Object3D(); inst(g, steel, 'west-tent-frames' + e, L, ([x, z], i) => { o.position.set(x - c[0], landY(x, z) + up - y, z - c[1]); o.rotation.y = -A[w * 10 + i]; }, { to: q }); lod.addLevel(q, d); } site.add(lod); }
  // what grows on them: dead brush where the inner frame stood and at the rims, tufts of green in spring's last damp
  const B = []; TENTS.forEach(([x, z], i) => { const m = 5 + Math.floor(r() * 9); for (let q = 0; q < m; q++) { const inbox = q < 5, t = inbox ? A[i] + Math.PI + (r() - 0.5) * 0.6 : r() * 6.28, d = inbox ? 3 + r() * 3 : 6.6 + r() * 1.6; B.push([x + Math.cos(t) * d, z + Math.sin(t) * d, 0.7 + r() * 0.9, d > 7.4 ? 0 : up]); } }); for (const [a, b] of AVENUES) for (let i = 0; i < 26; i++) { const t = r(); B.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * 1.6, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * 1.6, 0.4 + r() * 0.7, 0.1]); }
  const col = new Color(), dry = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, side: 2 }); for (const s of [0, 1]) inst(brush(3.1 + s), dry, 'west-tent-brush' + s, B.filter((_, i) => i % 2 === s), ([x, z, q, h], i, m) => { o.position.set(x, landY(x, z) + h - 0.03, z); o.rotation.y = q * 40; o.scale.set(q * 1.2, q, q * 1.2); m.setColorAt(i, col.set(q > 1.45 ? 0x7c8250 : 0x9c8660).multiplyScalar(0.8 + 0.4 * ((q * 13) % 1))); }, { cast: false });
  // a paved way from each floor to its avenue
  TENTS.forEach(([x, z], i) => { const a = A[i], L = 4.6; k.box(x + Math.cos(a) * (7.3 + L / 2), landY(x, z) - 0.3, z + Math.sin(a) * (7.3 + L / 2), L, 0.38, 2.3, -a, 0xbdb39f); });
  // the avenues' middle strips: low kerbs round dry beds; pale lamp posts with a bent arm on the verges
  AVENUES.forEach(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]), P = (s, d) => [a[0] + (b[0] - a[0]) * s / L - Math.sin(-t) * d, a[1] + (b[1] - a[1]) * s / L + Math.cos(-t) * d];
    for (let s = 0; s < 6; s++) { const l = L / 6 - 2.4, u = (s + 0.5) * L / 6, [x, z] = P(u, 0), g = landY(x, z); for (const d of [-1.45, 1.45]) { const [e, f] = P(u, d); k.box(e, g - 0.2, f, l, 0.4, 0.2, t, 0xb7ad99); } for (const q of [-l / 2, l / 2]) { const [e, f] = P(u + q, 0); k.box(e, g - 0.2, f, 0.2, 0.4, 3.1, t, 0xb7ad99); } }
    for (let s = 0; s < 5; s++) { const u = (s + 0.5) * L / 5, d = s % 2 ? 9.4 : -9.4, [x, z] = P(u, d), [e, f] = P(u, d * 0.86), g = landY(x, z); k.rod([x, g - 0.2, z], [x, g + 4.6, z], 0.055, 0xc9c7bd); k.rod([x, g + 4.6, z], [e, g + 5.1, f], 0.035, 0xc9c7bd); k.put(new CylinderGeometry(0.09, 0.2, 0.24, 8).translate(e, g + 5.0, f), 0xe8e2d2, true); } });
  { const a = [-336, 131], b = [-320.5, 205], L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (let i = 0; i <= 18; i++) { const u = i / 18, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, y = landY(x, z); for (const d of [-2.3, 2.3]) k.rod([x + d * Math.sin(t), y - 0.3, z + d * Math.cos(t)], [x + d * Math.sin(t), y + 2.7, z + d * Math.cos(t)], 0.05, 0x808480); } k.box((a[0] + b[0]) / 2, landY(-328, 168) + 2.7, (a[1] + b[1]) / 2, L + 1, 0.08, 5.4, t, 0xb7bd92); }
  // the fountain and its kerbed round of dry grass
  const ring = (x, z, R, w, h, c) => { const y = landY(x, z), m = Math.round(R * 2.2); for (let i = 0; i < m; i++) { const t = i / m * 6.2832; k.box(x + Math.cos(t) * R, y - 0.3, z + Math.sin(t) * R, 6.2832 * R / m + 0.03, 0.3 + h, w, -t - Math.PI / 2, c); } };
  { const f = tentFountain(); f.position.set(TC[0], landY(...TC) + 0.05, TC[1]); site.add(f); ring(TC[0], TC[1], 23.6, 0.25, 0.16, 0xb7ad99); }
  // the second roundabout: a small round pool, still with water in the picture
  { const [x, z] = [-466, 243], y = landY(x, z); ring(x, z, 12.8, 0.25, 0.18, 0xb7ad99); ring(x, z, 6.2, 0.4, 0.5, 0xbab2a2); k.put(new CylinderGeometry(6.1, 6.1, 0.2, 40).translate(x, y + 0.2, z), 0x4f7f8f); }
  // the Tent of Honour's frame, the dining tent's floor behind it, the round floors in the south
  { const [x, z] = [-540, 245], h = honourFrame(); h.position.set(x, landY(x, z) + 0.45, z); site.add(h); const y = landY(-598, 243); for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) k.box(-628 + i * 7.6, y - 0.5, 233.5 + j * 9.2, 7.55, 0.82 + 0.01 * ((i * 7 + j * 5) % 3), 9.15, 0, [0x9fa9a4, 0xa7aca2, 0x98a3a1, 0xadaea2][(i * 3 + j * 5) % 4]); for (const [u, v, R] of [[-556, 404, 12.2], [-345, 442, 9.5]]) k.put(new CylinderGeometry(R, R, 0.6, 40).translate(u, landY(u, v), v), 0xb3aa97); }
  k.build(site, 'west-tent-city-walls');
  if (SUN) { const T3 = trees3d(), s = toTerrace(SUN.x, SUN.y, SUN.z, new Vector3()).normalize(), L = SINGLE.map(([x, z, q], i) => { const cy = q < 2.5 || i % 5 === 1, kind = cy ? 'cypress' : i % 3 ? 'eldar' : 'elm'; return { kind, x, z, y: landY(x, z) - 0.05, h: cy ? 5.5 + q * 1.6 : kind === 'elm' ? q * 2.3 : 6 + q * 1.5, wk: cy ? 1.5 : 1, tint: cy ? [0.1, 0.14, 0.09] : kind === 'elm' ? [0.17, 0.22, 0.1] : [0.17, 0.22, 0.125], pad: 0.9 + q * 0.06, branches: 6 }; }); T3.plant(site, L, s, 611); site.traverse((q) => { if (q.isMesh && !/^west-/.test(q.name)) { q.name = 'west-star-trees'; q.userData.noCollide = true; } }); }
  void n; return site;
}
export const meta = {
  id: 'persepolis-site/tent-city', name: { fa: 'شهر چادری ۱۳۵۰', en: 'The tent city of 1971' }, kind: 'building', place: 'persepolis-site', made: 'code',
  size: { w: 440, d: 330, h: 12 }, sources: ['places/persepolis-site/NOTES.md#today-the-tent-city-and-the-woods'], budget: { tris: 420000 },
};
export function build(ctx = {}) { return tentCity(ctx.era, ctx.SUN); }
