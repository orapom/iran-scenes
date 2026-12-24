// The Army Road (part 5): the walled avenue from the Gate of All Nations eastward to the court of the Unfinished Gate, with the narrow rooms on
// both its sides. The gate's own part (gate.js) draws the road's two faces as far as tx 115; from there on, and behind those faces, they are here:
// today low footings with rounded tops, gravel, the steel shelter over the northern rooms; as built walls 6.2 m high (as the gate's part), roofed rooms.
import { Mesh, BoxGeometry, CylinderGeometry, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { terraceGroup, topH } from './frame.js';
import { RD } from './hundred-plan.js';
import { SB, vn } from './tachara-geo.js';
import { mudWall } from './hundred-walls.js';
import { merlons } from './hundred-hall.js';
import { ROAD } from './hundred-stone.js';
import { lampU } from './stone.js';

// the shelter's sheets let the day through: seen from below they glow a pale green instead of standing there as a dark lid
const roofSheet = () => { const m = new MeshStandardMaterial({ color: 0xc6ccb6, roughness: 0.6, side: 2, emissive: 0x7d8a6c, emissiveIntensity: 0 }); m.onBeforeCompile = (sh) => { sh.uniforms.lampK = lampU.lampK; sh.uniforms.sunB = lampU.sunB; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lampK; uniform float sunB;').replace('#include <opaque_fragment>', 'outgoingLight += vec3(0.33, 0.38, 0.27) * (gl_FrontFacing && normal.y > 0.2 ? 0.0 : 0.62) * sunB * (1.0 - clamp(lampK, 0.0, 1.0));\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'pss-roof-sheet'; return m; };
export function hundredRoad(era = 'today') {
  const C = era === 'complete', site = terraceGroup('hundred-road'), b = new SB(), wood = new SB(), T = (geo, m, n) => { const o = new Mesh(geo, m); o.name = n; ROAD.hook(o); site.add(o); return o; };
  RD.walls.forEach((w, i) => { const [x0, x1, z0, z1] = w.r, front = Math.abs(z0) < 7.1 && Math.abs(z1) < 7.1; mudWall(b, w, C ? { h: front ? 6.2 : z0 < -16.2 && w.ax === 'v' || z1 < -29 ? 4.6 : 5.4, y0: 0.03, low: false, seed: i } : { h: front ? 1.1 : 1.0, y0: (x) => (w.ax === 'u' ? topH(x, (z0 + z1) / 2) : topH((x0 + x1) / 2, x)) - 0.02, seed: i * 2.9 }); });
  if (C) {
    for (const [a, e, c, d, y] of [[70.6, 150.4, -13.95, -6.8, 4.7], [59.9, 114.4, 6.95, 11.35, 4.7], [118, 141.4, 6.95, 11.35, 4.7], [67.3, 70.5, -47, -16.2, 3.9]]) { b.box(a, e, y, y + 0.6, c, d, {}); const al = e - a > d - c; for (let q = (al ? a : c) + 0.3; q < (al ? e : d); q += 0.7) al ? wood.box(q - 0.1, q + 0.1, y - 0.24, y, c, d, { id: q % 1, skip: '-d +d' }) : wood.box(a, e, y - 0.24, y, q - 0.1, q + 0.1, { id: q % 1, skip: '-s +s' }); }
    merlons(b, RD.xj, RD.xe, (s, y, d) => [s, y, -4.7 - d], 6.2, 0.45, 1.1, 0.95); merlons(b, RD.xj + 2.5, RD.xe, (s, y, d) => [s, y, 4.7 + d], 6.2, 0.45, 1.1, 0.95);
    for (const [a, e, z, k] of [[70.4, 150.6, -16.1, 1], [59.7, 115.2, 14.6, -1], [117.7, 141.4, 14.6, -1]]) merlons(b, a, e, (s, y, d) => [s, y, z + k * d], 5.4, 0.4, 1.1, 0.8);
    const w = T(wood.build(), ROAD.ground('beam', { color: 0xc9bcae }), 'hundred-road-ceilings'); ROAD.casts(w);
  }
  const m = T(b.build(), ROAD.ground(C ? 'plaster' : 'mud', C ? { foot: 0.03, top: 5.4 } : {}), 'hundred-road-walls'); ROAD.casts(m);
  // the road's surface from the gate's gravel to the court
  const f = new SB(); f.grid((s, t) => { const x = 113.5 + 30 * s, z = -4.75 + 9.5 * t; return [x, Math.max(0.03, topH(x, z)) + 0.03 + (C ? 0 : 0.03 * (vn(x * 0.5, z * 0.5, 1) - 0.5)), z]; }, 30, 10, [0, 1, 0]);
  T(f.build(), ROAD.ground(C ? 'plaster' : 'gravel', C ? { foot: -50, top: 90, color: 0xe8dfd0 } : {}), 'hundred-road-surface');
  if (!C) { // the shelter: steel posts, trusses, two low slopes of pale ribbed sheet
    const st = [], sh = [], ni = (q) => (q.index ? q.toNonIndexed() : q), X0 = 154.6, X1 = 186.6, Z0 = -17, Z1 = -0.6, H = (x) => topH(x, -9) + 4.3;
    for (let i = 0; i <= 6; i++) for (const z of [Z0 + 0.4, -8.8, Z1 - 0.4]) { const x = X0 + 0.4 + (X1 - X0 - 0.8) * i / 6, h = H(x) - topH(x, z); st.push(new CylinderGeometry(0.07, 0.07, h, 8).translate(x, topH(x, z) + h / 2, z)); }
    for (const z of [Z0 + 0.4, -8.8, Z1 - 0.4]) for (const y of [0, 0.45]) st.push(new BoxGeometry(X1 - X0, 0.08, 0.08).translate((X0 + X1) / 2, H(170) + y, z)); for (let i = 0; i < 40; i++) for (const z of [Z0 + 0.4, Z1 - 0.4]) st.push(new CylinderGeometry(0.02, 0.02, 0.92, 4).rotateZ(i % 2 ? 1.05 : -1.05).translate(X0 + 0.4 + i * 0.8, H(170) + 0.22, z));
    for (let i = 0; i < 40; i++) { const x = X0 + 0.4 + i * 0.8, q = Math.abs(x - 171) / 16; sh.push(new BoxGeometry(0.79, 0.03, Z1 - Z0 + 0.8).rotateZ(x < 171 ? 0.03 : -0.03).translate(x, H(170) + 0.95 - q * 0.5 + (i % 2) * 0.02, (Z0 + Z1) / 2)); }
    const a = T(mergeGeometries(st.map(ni)), new MeshStandardMaterial({ color: 0x8d9290, roughness: 0.5, metalness: 0.4 }), 'hundred-shelter-frame'); ROAD.casts(a); const r = T(mergeGeometries(sh.map(ni)), roofSheet(), 'hundred-shelter'); ROAD.casts(r); }
  site.userData.tris = b.tris; return site;
}
export const meta = {
  id: 'persepolis-site/hundred-road', name: { fa: 'خیابان سپاهیان', en: 'The Army Road' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 98, d: 62, h: 7.2 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return hundredRoad(ctx.era); }
