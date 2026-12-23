// The outer walls of the two Saudi enlargements (p2-sah04, p2-sah05, p2-aer05, gate01): panels of pale and of rose
// ashlar by turns, in ~6 m bays; low in each a round-headed window in a lattice under a ring of black and white
// voussoirs, over it a smaller pair, a string course between, a corbelled cornice and a parapet pierced with stars. The
// gates: saudi-gate.js, saudi-door.js.
import { Group, InstancedMesh, Object3D, RingGeometry, Shape, Path, Mesh } from 'three';
import { K, tag } from './surface.js';
import { at, box, extrude, archShape, frame, panel, merge, muqarnas } from './kit.js';
import { SAUDI_H } from './plan.js';
import { RUNS, SGATES } from './plan-halls.js';
import { saudiDoor } from './saudi-door.js';
import { saudiGate as gate } from './saudi-gate.js';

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
// from high up: one bay as a wall with its three dark openings and the cornice, one gate as a block with its arch
function bayAir(rose) { const G = [box(6, 13.2, 0.45, 0, 6.6, -0.225, rose ? K.TAN : K.SAUDI), box(6, 0.6, 0.6, 0, 12.2, 0.1, K.CREAM), box(6, 1.0, 0.16, 0, 13.1, 0.1, K.PIERCE), box(6, 0.9, 0.12, 0, 0.45, 0.06, K.GRANITE)]; for (const [x, y, w, h] of [[0, 3.3, 2.1, 3.6], [-0.95, 9, 1, 2.1], [0.95, 9, 1, 2.1]]) G.push(box(w, h, 0.05, x, y, 0.02, K.LATTICE)); return merge(G); }
function gateAir(big) { return big ? merge([box(13.2, 16, 5.2, 0, 8, -1.4, K.SAUDI), box(9.8, 7.6, 0.1, 0, 3.8, 1.24, K.SHADE), box(13.0, 1.0, 1.9, 0, 10.4, 1.8, K.GREENROOF), box(13.7, 0.3, 5.8, 0, 16, -1.4, K.CREAM)]) : merge([bayAir(false), box(3, 5.4, 0.1, 0, 2.7, 0.36, K.SHADE)]); }
export function saudiWalls(mat) {
  const g = new Group(), o = new Object3D(), SIDES = {};
  let n = 0;
  for (const [ax, az, bx, bz] of RUNS) {
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, ry = Math.atan2(-dz, dx), c = Math.max(1, Math.round(L / 6));
    const side = Math.abs(dx) > 0.7 ? (dx < 0 ? 'n' : ax < 3 ? 'sw' : 'se') : (dz > 0 ? 'w' : 'e');
    for (let i = 0; i < c; i++) { const t = (i + 0.5) / c * L, k = side + (Math.floor(n++ / 3) % 2); (SIDES[k] ||= []).push([ax + dx * t, az + dz * t, ry, L / c / 6]); }
  }
  const air = [], lighter = (im, geo, n) => { const q = new InstancedMesh(geo, mat, n); q.instanceMatrix = im.instanceMatrix; q.name = 'air'; air.push([im, q]); };
  const B = [bay(false), bay(true)];
  for (const [k, L] of Object.entries(SIDES)) {
    const im = new InstancedMesh(B[+k.at(-1)], mat, L.length); L.forEach(([x, z, a, s], i) => { o.position.set(x, 0, z); o.rotation.y = a; o.scale.set(s, 1, 1); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
    im.name = k; g.add(im); lighter(im, bayAir(+k.at(-1) === 1), L.length);
  }
  o.scale.setScalar(1);
  const facing = (q) => (q.n[1] > 0.7 ? 'sw' : q.n[1] < -0.7 ? 'n' : q.n[0] < 0 ? 'w' : 'e');
  const big = gate(), small = saudiDoor();
  for (const [geo, L, name] of ['sw', 'n', 'w', 'e'].flatMap((c) => [[big, SGATES.filter((q) => q.big && facing(q) === c), c + '0'], [small, SGATES.filter((q) => !q.big && facing(q) === c), c + '0']])) { const gm = new InstancedMesh(geo, mat, L.length); gm.name = name; const light = geo === big ? gateAir(true) : gateAir(false); L.forEach((q, i) => { o.position.set(q.at[0], 0, q.at[1]); o.rotation.y = Math.atan2(q.n[0], q.n[1]); o.updateMatrix(); gm.setMatrixAt(i, o.matrix); }); g.add(gm); lighter(gm, light, L.length); }
  g.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  g.userData.air = air; return g;
}

// alone: two bays and a gate
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, new Mesh(merge([bay(false), at(bay(true), 6, 0, 0), at(gate(), 15.6, 0, 0)]), U.mat)); }
