// The tarma, the pillared hall before the gold iwan (ho03, ho13, ho71, ho78, ho83): 36 x 10 m with the iwan (WikiShia). A tall middle arch and five smaller ones on each
// side on dark red columns, single and in pairs; blue star ceilings at the sides, a painted vault in the middle; tile and onyx on the back wall
// and round the two piers that carry the minarets. The arches' order and widths are read on ho13 and ho71 (C, +-10 %).
import { BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, InstancedMesh, Mesh, Object3D } from 'three';
import { archAt } from '../../../lib/shrine/arch.js';
import { box } from '../front-geo.js';
import { shaft } from './column.js';
import { archP, fit, join, level, plate, rectP, ribbon, sweep } from './geo.js';
import { make } from './mats.js';
import { BLK, H, UC } from './plan.js';
import { TFRONT } from './sheets.js';

export const meta = { id: 'bayn-al-haramayn/inside-tarma', name: { fa: 'طارمهٔ ایوان طلا', en: 'Tarma before the gold iwan' }, kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 41.1, d: 7, h: 10.6 }, sources: ['refs ho03, ho13, ho71, ho78, ho83', 'NOTES.md#gold-iwan'], budget: { tris: 70000, textures: 4 } };

const BIG = 6.3, SMALL = 1.78, AT = [5.525, 7.995, 10.465, 13.715, 16.185], END = 17.78, T = 0.9, BACK = BLK.back - BLK.v1;      // from the axis outwards
export const COLS = [3.5, 4.3, 6.76, 9.23, 11.69, 12.49, 14.95, 17.42];
const W0 = BLK.u0 - UC, W1 = BLK.u1 - UC;      // the block's ends
export function* steps(ctx) {
  const M = yield* make(ctx), g = new Group(), o = new Object3D(), both = (f) => [f(1), f(-1)]; g.name = 'inside-tarma'; g.position.set(UC, 0, BLK.v1);
  const add = (geo, mat, name = '') => { const m = new Mesh(Array.isArray(geo) ? join(geo) : geo, mat); m.name = name; m.userData.noCollide = true; g.add(m); return m; };
  const flip = (q) => { const c = (q.index ? q.toNonIndexed() : q.clone()), p = c.attributes.position, n = c.attributes.normal, u = c.attributes.uv; for (let i = 0; i < p.count; i++) { p.setX(i, -p.getX(i)); n.setX(i, -n.getX(i)); } for (let i = 0; i < p.count; i += 3) for (const a of [p, n, u]) for (let k = 0; k < a.itemSize; k++) { const t = a.array[(i + 1) * a.itemSize + k]; a.array[(i + 1) * a.itemSize + k] = a.array[(i + 2) * a.itemSize + k]; a.array[(i + 2) * a.itemSize + k] = t; } return c; };
  // the front, one half and its mirror image
  const y0 = H.impost, half = archP(0, BIG, y0, y0, H.big, 14).filter(([x, y]) => x >= -1e-6 && y >= y0).slice(0, -1), low = [...half, ...AT.flatMap((c) => archP(c, SMALL, y0, y0, H.small, 9).slice(1, -1)), [18, y0]], line = [...low, [18, H.wall], [4.35, H.wall], [4.35, H.mid], [0, H.mid]];
  const face = fit(plate(line), 0, TFRONT.y, TFRONT.w, TFRONT.h); add([face, flip(face)], M.tarma, 'front'); const rear = plate(line, [], 0); { const p = rear.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, -p.getX(i), p.getY(i), -T); } add([rear, flip(rear)], M.floral, 'front-back'); yield;
  const soff = sweep(low, 0, -T); add([soff, flip(soff)], M.pink, 'soffits'); add([box(9.0, 0.12, T + 0.1, 0, H.mid + 0.05, -T / 2), ...both((s) => box(18 - 4.35, 0.1, T + 0.1, s * (18 + 4.35) / 2, H.wall + 0.04, -T / 2)), ...both((s) => box(0.1, H.mid - H.wall, T, s * 4.35, (H.mid + H.wall) / 2, -T / 2))], M.pale);
  add([ribbon(archP(0, BIG, y0, y0, H.big, 14), 0.1, 0.03, 0.05), ...AT.flatMap((c) => both((s) => ribbon(archP(s * c, SMALL, y0, y0, H.small, 9), 0.09, 0.02, 0.05)))], M.string, 'lamp-strings');
  // columns, under the wall's front and its back edge
  const spots = COLS.flatMap((x) => both((s) => [s * x, -T / 2])), im = new InstancedMesh(shaft(), M.red, spots.length); spots.forEach(([x, z], i) => { o.position.set(x, 0, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.name = 'columns'; im.userData.noCollide = true; g.add(im); add(box(35.6, 0.16, T + 0.25, 0, 0.08, -T / 2), M.red, 'sill'); yield;
  // the ends of the front, the back wall with the opening of the gold iwan and two closed doors
  const ends = [[END, W1], [W0, -END]].map(([a, b]) => fit(plate(rectP(a, b, 0, H.wall), [], 0.02), a, 0, (b - a) / 3.42, 1)); add([...ends, ...[[END, 1], [-END, -1]].map(([x, s]) => plate(rectP(0, 1.6, 0, H.wall)).rotateY(-s * Math.PI / 2).translate(x, 0, s < 0 ? 0 : -1.6))], M.block, 'ends');
  const iwan = archP(0, 6.6, 0, 5.2, 8.0, 14), doors = both((s) => archP(s * 8.7, 2.6, 0, 3.4, 4.7, 10)); add([plate(rectP(W0, W1, 0, H.wall + 0.6), [iwan, ...doors], BACK)], M.block, 'back'); add(doors.map((d) => sweep(d, BACK, BACK - 0.5)), M.floral); add(doors.map((d) => ribbon(d, 0.14, 0, BACK + 0.03)), M.gold);
  add(both((s) => plate(archP(s * 8.7, 2.6, 0, 3.4, 4.7, 10), [], BACK - 0.5)), M.net); add(both((s) => [-1, 1].map((k) => fit(plate(rectP(0, 1.2, 0, 3.2), [], BACK - 0.45), 0, 0, 1.2, 3.2).translate(s * 8.7 + (k < 0 ? -1.2 : 0), 0, 0))).flat(), M.goldDoor); yield;
  // the minarets' feet (places C, from the map): half-round piers in onyx and tile that stand out of the back wall (hi09)
  const px = 12.65, pz = -5.9, pr = 2.25; add(both((s) => { const q = new CylinderGeometry(pr, pr, H.tceil, 40, 1, true).translate(s * px, H.tceil / 2, pz), u = q.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 4 * 3.42, u.getY(i) * H.tceil); return q; }), M.block, 'piers');
  // walls at the two ends, each with an arch to walk through
  const L = -BACK / 2, AW = 3.6, side = (s, x) => { const a = archP(0, AW, 0, 4.7, 6.5, 12), q = [plate(rectP(-L, L, 0, H.wall), [a], 0.25), plate(rectP(-L, L, 0, H.wall), [a], 0).rotateY(Math.PI).translate(0, 0, -0.25)]; return [q.map((p) => p.rotateY(s * Math.PI / 2).translate(x, 0, -L)), [sweep(a, 0.25, -0.25).rotateY(s * Math.PI / 2).translate(x, 0, -L)], [ribbon(a, 0.12, 0.02, 0.3).rotateY(s * Math.PI / 2).translate(x, 0, -L)]]; }, E = [side(1, W1 - 0.25), side(-1, W0 + 0.25)];
  add(E.flatMap((e) => e[0]), M.block, 'end-walls'); add(E.flatMap((e) => e[1]), M.pink); add(E.flatMap((e) => e[2]), M.string);
  // ceilings: blue stars at the sides, a turquoise cornice under them, the painted vault in the middle
  const cx = 3.85; add(both((s) => (s > 0 ? level(cx, W1, BACK, -T, H.tceil, false) : level(W0, -cx, BACK, -T, H.tceil, false))), M.blueStars, 'side-ceilings');
  const corn = (x0, x1, z, s) => fit(plate(rectP(x0, x1, H.tceil - 0.62, H.tceil), []), 0, H.tceil - 0.62, 1, 1.24).rotateX(s * 0.35).translate(0, H.tceil * (1 - Math.cos(0.35)), z - s * H.tceil * Math.sin(0.35)); add([[cx, W1], [W0, -cx]].flatMap(([a, b]) => [corn(a, b, BACK + 0.26, 1)]), M.cornice);
  const S = 26, A = (x) => { for (let k = 0, a = y0, b = H.big; k < 22; k++) { const m = (a + b) / 2; if (archAt(cx, y0, H.big, m, 1.9) > Math.abs(x)) a = m; else b = m; if (k === 21) return a; } }, half2 = (-T - BACK) / 2, mid = (-T + BACK) / 2, Bz = (z) => { for (let k = 0, a = y0, b = 7.9; k < 22; k++) { const m = (a + b) / 2; if (archAt(half2, y0, 7.9, m, 1.9) > Math.abs(z - mid)) a = m; else b = m; if (k === 21) return a; } }, P = [], U = [], I = [];
  for (let i = 0; i <= S; i++) for (let j = 0; j <= S; j++) { const x = -cx + 2 * cx * i / S, z = BACK + 2 * half2 * j / S; P.push(x, Math.max(A(x), Bz(z)), z); U.push(i / S, j / S); if (i && j) { const q = i * (S + 1) + j; I.push(q, q - 1, q - S - 1, q - 1, q - S - 2, q - S - 1); } }
  const v = new BufferGeometry().setAttribute('position', new Float32BufferAttribute(P, 3)); v.setAttribute('uv', new Float32BufferAttribute(U, 2)); v.setIndex(I); v.computeVertexNormals(); if (v.attributes.normal.getY(Math.floor(P.length / 6)) > 0) { v.setIndex(I.map((_, i) => I[i - (i % 3) + [0, 2, 1][i % 3]])); v.computeVertexNormals(); } add(v, M.stars, 'vault');
  add(both((s) => { const a = archP(0, 2 * half2, y0, y0, 7.9, 12), q = plate([[-half2, y0], ...a.slice(1, -1), [half2, y0], [half2, H.tceil], [-half2, H.tceil]]); return [q.clone().rotateY(Math.PI / 2).translate(cx, 0, mid), q.clone().rotateY(-Math.PI / 2).translate(cx, 0, mid)].map((k) => (s < 0 ? k.translate(-2 * cx, 0, 0) : k)); }).flat(), M.floral);
  const sol = (w, d, x, z) => new BoxGeometry(w, 2.6, d).translate(x, 1.3, z), E2 = L - AW / 2; g.userData.solids = [new Mesh(join([...spots.map(([x, z]) => sol(0.9, 0.9, x, z)), ...both((s) => new CylinderGeometry(pr, pr, 2.6, 24).translate(s * px, 1.3, pz)), sol(W1 - END, 1.6, (W1 + END) / 2, -0.8), sol(-END - W0, 1.6, (W0 - END) / 2, -0.8), ...both((s) => sol(17.3, 0.5, s * (3.3 + 17.3 / 2), BACK - 0.2)), ...[W1 - 0.25, W0 + 0.25].flatMap((x) => [sol(0.5, E2, x, -E2 / 2), sol(0.5, E2, x, BACK + E2 / 2)])]), M.red)]; g.userData.solids[0].position.copy(g.position);
  return g;
}
export function build(ctx) { let r; const s = steps(ctx); do r = s.next(); while (!r.done); return r.value; }
