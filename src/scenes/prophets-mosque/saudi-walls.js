// The outer walls of the two Saudi enlargements (p2-sah04, p2-sah05, p2-aer05, gate01): panels of pale and of rose
// ashlar by turns, in ~6 m bays; low in each a round-headed window in a lattice under a ring of black and white
// voussoirs, over it a smaller pair, a string course between, a corbelled cornice and a parapet pierced with stars. The
// gates stand forward and higher: battered piers of large rusticated blocks either side of a deep round arch, over it a
// diapered panel with a pointed niche and a plain green band (the real ones carry texts; none is drawn). Gates are open.
import { Group, InstancedMesh, Object3D, RingGeometry, Shape, Path, Mesh } from 'three';
import { K, tag } from './surface.js';
import { at, box, extrude, archShape, frame, panel, merge, muqarnas } from './kit.js';
import { SAUDI_H } from './plan.js';
import { RUNS, SGATES } from './plan-halls.js';
import { saudiDoor } from './saudi-door.js';

export const meta = {
  id: 'prophets-mosque/saudi-walls', name: { fa: 'دیوارها و دروازه‌های سعودی', en: 'The Saudi walls and gates' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 417, d: 243, h: 17.4 }, sources: ['places/prophets-mosque/NOTES.md#halls'], budget: { tris: 190000 },
};

// a half ring of voussoirs, uv.x one pair per unit
export function ablaq(r0, r1, pairs, seg = 18) {
  const g = new RingGeometry(r0, r1, seg, 1, 0, Math.PI), p = g.attributes.position, u = g.attributes.uv;
  for (let i = 0; i < p.count; i++) u.setXY(i, Math.max(0, Math.atan2(p.getY(i), p.getX(i))) / Math.PI * pairs, 0.5); return tag(g, K.ABLAQ);
}
function bay(rose) {
  const S = rose ? K.TAN : K.SAUDI, w = 6, G = [], sh = new Shape(); sh.moveTo(-3, 0); sh.lineTo(3, 0); sh.lineTo(3, 12.3); sh.lineTo(-3, 12.3); sh.lineTo(-3, 0);
  const holes = [[0, 1.5, 4.0, 1.05], [-0.95, 8.0, 9.6, 0.5], [0.95, 8.0, 9.6, 0.5]];
  for (const [x, y0, y1, r] of holes) { const p = new Path(); p.moveTo(x - r, y0); p.lineTo(x + r, y0); p.lineTo(x + r, y1); p.absarc(x, y1, r, 0, Math.PI, false); p.lineTo(x - r, y0); sh.holes.push(p); }
  G.push(at(extrude(sh, 0.45, S, 9), 0, 0, -0.45));
  for (const [x, y0, y1, r] of holes) { G.push(at(panel(r * 2, y1 - y0, 0.04, K.LATTICE, 0, 8), x, y0, -0.36), at(ablaq(r, r + (r > 1 ? 0.62 : 0.26), r > 1 ? 7 : 5), x, y1, 0.02)); }
  G.push(at(frame(4.0, 4.0, 0.14, 0.09, K.CREAM, 0, 12), 0, 0.9, 0), box(2.7, 0.2, 0.3, 0, 1.36, 0.08, K.CREAM));
  for (const s of [-1, 1]) G.push(box(0.2, 2.5, 0.14, s * 1.3, 2.75, 0.04, K.PANEL));
  G.push(box(w, 0.9, 0.12, 0, 0.45, 0.06, K.GRANITE), box(w, 0.24, 0.2, 0, 7.05, 0.06, K.CREAM), box(w, 0.2, 0.34, 0, 11.7, 0.1, K.CREAM), box(w, 0.24, 0.6, 0, 12.3, 0.1, K.CREAM));
  for (let i = 0; i < 8; i++) G.push(box(0.3, 0.42, 0.3, -2.62 + i * 0.75, 11.98, 0.14, K.CREAM));
  for (let i = 0; i < 4; i++) { const g = box(1.42, SAUDI_H - 12.5, 0.16, -2.25 + i * 1.5, (SAUDI_H + 12.4) / 2, 0.1, K.PIERCE); G.push(g, box(0.16, SAUDI_H - 12.2, 0.26, -3 + i * 1.5, (SAUDI_H + 12.5) / 2, 0.1, K.CREAM)); }
  G.push(box(w, 0.12, 0.3, 0, SAUDI_H, 0.1, K.CREAM));
  return merge(G);
}
export const GATE = { w: 5.4, sp: 6.2, d: 5.6, h: 17 };
function gate() {
  const G = [], { w, sp, d, h } = GATE, sh = new Shape(); sh.moveTo(-6.6, 0); sh.lineTo(6.6, 0); sh.lineTo(6.6, h); sh.lineTo(-6.6, h); sh.lineTo(-6.6, 0);
  sh.holes.push(archShape(w, sp, 0, Path)); G.push(at(extrude(sh, d, K.SAUDI, 16), 0, 0, 1.6 - d));
  for (const s of [-1, 1]) { G.push(box(2.6, h - 1.2, 0.7, s * 4.9, (h - 1.2) / 2, 1.8, K.SAUDI), box(2.9, 1.5, 1.0, s * 4.9, 0.75, 1.85, K.GRANITE)); G.push(box(0.09, 1.7, 3.9, s * (w / 2 - 0.03), 4.3, -1.6, K.GREENTILE), box(0.1, 2.6, 3.9, s * (w / 2 - 0.03), 1.9, -1.6, K.PANEL), box(0.12, 0.8, 3.9, s * (w / 2 - 0.03), 5.6, -1.6, K.CRIMSON)); }
  G.push(at(frame(w, sp, 0.7, 0.24, K.CREAM, 0, 18), 0, 0, 1.6), at(frame(w - 0.02, sp, 0.16, 0.36, K.CREAM, 0, 18), 0, 0, 1.6));
  G.push(box(6.6, 6.1, 0.12, 0, 13.0, 1.66, K.CREAM), at(frame(3.6, 2.2, 0.35, 0.2, K.CREAM, 0.5), 0, 11.2, 1.7), at(panel(3.6, 2.2, 0.06, K.SHADE, 0.5), 0, 11.2, 1.72), box(3.6, 0.85, 0.16, 0, 11.7, 1.74, K.GREENTILE), box(3.8, 0.12, 0.24, 0, 11.2, 1.74, K.OCHRE), box(3.8, 0.12, 0.24, 0, 12.2, 1.74, K.OCHRE));
  G.push(box(13.6, 0.4, d + 1.2, 0, h - 0.9, 1.6 - d / 2 + 0.3, K.CREAM), box(13.2, 1.0, d, 0, h - 0.2, 1.6 - d / 2, K.SAUDI), box(13.7, 0.24, d + 0.9, 0, h + 0.35, 1.6 - d / 2, K.CREAM));
  // the two leaves stand open against the passage's inner end; a gilded lantern hangs in the arch
  for (const s of [-1, 1]) G.push(box(0.14, 6.0, 2.5, s * (w / 2 + 0.1), 3.0, 1.6 - d - 1.3, K.WOOD), box(0.2, 5.6, 0.12, s * (w / 2 + 0.1), 3.0, 1.6 - d - 1.3, K.GOLD));
  G.push(box(0.05, 2.2, 0.05, 0, 7.8, -0.6, K.GOLD), at(tag(extrude(archShape(0.5, 0.4), 0.5, K.LANTERN), K.LANTERN), 0, 6.0, -0.85), box(0.7, 0.1, 0.7, 0, 6.0, -0.6, K.GOLD), box(0.7, 0.1, 0.7, 0, 6.72, -0.6, K.GOLD));
  return merge(G);
}

export function saudiWalls(mat) {
  const g = new Group(), o = new Object3D(), SIDES = {};
  let n = 0;
  for (const [ax, az, bx, bz] of RUNS) {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, ry = Math.atan2(-dz, dx), c = Math.max(1, Math.round(L / 6));
    const side = Math.abs(dx) > 0.7 ? (dx < 0 ? 'n' : ax < 3 ? 'sw' : 'se') : (dz > 0 ? 'w' : 'e');
    for (let i = 0; i < c; i++) { const t = (i + 0.5) / c * L, k = side + (Math.floor(n++ / 3) % 2); (SIDES[k] ||= []).push([ax + dx * t, az + dz * t, ry, L / c / 6]); }
  }
  const B = [bay(false), bay(true)];
  for (const [k, L] of Object.entries(SIDES)) {
    const im = new InstancedMesh(B[+k.at(-1)], mat, L.length); L.forEach(([x, z, a, s], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.scale.set(s, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.name = k; g.add(im);
  }
  o.scale.setScalar(1);
  const facing = (q) => (q.n[1] > 0.7 ? 'sw' : q.n[1] < -0.7 ? 'n' : q.n[0] < 0 ? 'w' : 'e');
  const big = gate(), small = saudiDoor();
  for (const [geo, L, name] of ['sw', 'n', 'w', 'e'].flatMap((c) => [[big, SGATES.filter((q) => q.big && facing(q) === c), c + '0'], [small, SGATES.filter((q) => !q.big && facing(q) === c), c + '0']])) { const gm = new InstancedMesh(geo, mat, L.length); gm.name = name; L.forEach((q, i) => { o.position.set(q.at[0], 0, q.at[1]); o.rotation.y = Math.atan2(q.n[0], q.n[1]); o.updateMatrix(); gm.setMatrixAt(i, o.matrix); }); g.add(gm); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  return g;
}

// alone: two bays and a gate
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([bay(false), at(bay(true), 6, 0, 0), at(gate(), 15.6, 0, 0)]), U.mat)); }
