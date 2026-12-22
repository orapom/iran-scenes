// The net of painted bands that ties the bath's arches together, and what it frames.
// Changing hall: double rows of diamonds along every arch, crossing over the piers into lozenges, the ones on the corners filled with
// flowers; bands down the corners; flower tympana over the four small sides; a banded arch and a crossing net on the back walls of
// the four bench niches (r0044, r0042, r0004). Warm room: framed bays with the heart and crescent palmette on the walls, and zigzag
// bands with ewers in the corners of the nine vaults (r0005, r0059, r0015, r0021).
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { archBand, archSheet, merge, sheet } from './window-kit.js';
import { basis } from './ranges.js';
import { diamondBand, scrollBand, toothBand, flowers, palmette, ewer } from '../materials/bath-paint.js';

export const meta = {
  id: 'arg-karim-khan/bath-bands', name: { fa: 'شبکهٔ نوارهای گرمابه', en: 'Painted band net of the bath' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 6.5, d: 6.5, h: 2.1 }, sources: ['r0042, r0044, r0004 (changing hall)', 'r0005, r0059, r0015, r0021 (warm room)'], budget: { tris: 16000 },
};
const HALL = [-30.7, 53.2], R = 3.25, F = -.9, W = 2 * R * Math.tan(Math.PI / 8), TILE = 2;
// side i of the octagon, `v` out from its middle, at height y above the floor: X along the wall, Z into the hall
const side = (i, v, y = 0) => { const a = (180 + 45 * i) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return basis({ o: [HALL[0] - s * v, F + y, HALL[1] - c * v], a: [c, 0, -s], n: [s, 0, c] }); };
// a band of width w along a polyline in the wall's plane, with mitred corners; u runs along it, 2 m a tile
export function ribbon(P, w, z = 0) {
  const pos = [], uv = [], nrm = P.slice(1).map((q, i) => { const dx = q[0] - P[i][0], dy = q[1] - P[i][1], l = Math.hypot(dx, dy); return [-dy / l, dx / l, l]; }); let u = 0;
  const off = P.map((p, i) => { const a = nrm[Math.max(0, i - 1)], b = nrm[Math.min(nrm.length - 1, i)], mx = a[0] + b[0], my = a[1] + b[1], k = 2 / Math.max(.5, mx * mx + my * my); return [mx * k * w / 2, my * k * w / 2]; });
  for (let i = 0; i < nrm.length; i++) { const u1 = u + nrm[i][2] / TILE, A = [P[i][0] - off[i][0], P[i][1] - off[i][1], u, 0], B = [P[i + 1][0] - off[i + 1][0], P[i + 1][1] - off[i + 1][1], u1, 0], C = [P[i + 1][0] + off[i + 1][0], P[i + 1][1] + off[i + 1][1], u1, 1], D = [P[i][0] + off[i][0], P[i][1] + off[i][1], u, 1]; for (const [x, y, a, b] of [A, B, C, A, C, D]) { pos.push(x, y, z); uv.push(a, b); } u = u1; }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
const poly = (P, z = 0) => { const pos = [], uv = []; for (let i = 1; i < P.length - 1; i++) for (const p of [P[0], P[i], P[i + 1]]) { pos.push(p[0], p[1], z); uv.push(p[0], p[1]); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const both = (P) => [P, P.map(([x, y]) => [-x, y]).reverse()];
// an arched frame `w` wide standing on y = 0: a band over the arch, down the sides and along the foot
function frame(arch, w, z) { const a = arch.w / 2; return [archBand({ w: arch.w + 2 * w, spring: arch.spring, rise: arch.rise + w * .8 }, 0, w, z, TILE), ribbon([[-a - w / 2, arch.spring], [-a - w / 2, -w / 2], [a + w / 2, -w / 2], [a + w / 2, arch.spring]], w, z)]; }

export function build(ctx, scene = false, M = {}) {
  const root = new Group(); root.name = 'Bath band net'; const fin = (k, m) => (M.finish ? M.finish(k, m) : m), bags = { diamond: [], red: [], tooth: [], flower: [], palmette: [], ewer: [] }, put = (k, m, ...g) => bags[k].push(...g.map((q) => q.applyMatrix4(m)));
  // ---- the changing hall
  const S = 2.71;                                        // springing of its arches above the floor
  for (let i = 0; i < (scene ? 8 : 1); i++) {
    const m = side(i, R - .092, S), h = W / 2, X = h - .45;
    put('diamond', m, archBand({ w: W + .1, spring: 0, rise: 1.36 }, 0, .16, .004, TILE));
    for (const P of [[[0, 1.42], [X, 1.02], [h + .02, .34]], [[0, 1.42], [X * .5, 1.7], [X, 1.02], [h + .02, 1.68]]]) for (const q of both(P)) put('diamond', m, ribbon(q, .1, .002));
    put('flower', m, poly([[h, .34], [h, 1.66], [X, 1.02]]), poly([[-h, .34], [-X, 1.02], [-h, 1.66]]));
    if (i % 2) {
      const n = side(i, R - .092, 0), t = { w: 1.42, spring: .1, rise: .86 };
      for (const e of [-1, 1]) put('diamond', n, ribbon([[e * (h - .08), 1.16], [e * (h - .08), S + .06]], .15, .003));
      put('flower', side(i, R - .1, 2.42), archSheet(t, 0, 0, 0, (x, y) => [x, y])); put('red', side(i, R - .1, 2.42), ...frame(t, .09, .004));
    } else {
      const d = i % 4 === 0 ? 1.32 : 1.91, n = side(i, R + d - .115, 1.32), a = { w: 1.62, spring: 1.12, rise: .86 };
      put('diamond', n, ...frame({ w: a.w + .2, spring: a.spring, rise: a.rise + .08 }, .13, .004));
      for (const q of both([[1.32, 1.28], [.62, 2.16], [-.16, 2.62]])) put('diamond', n, ribbon(q, .09, .002));
      if (i % 4 === 0) put('red', n, ...frame(a, .1, .006)); else put('tooth', n, ...frame(a, .1, .006));
      // the niche's side walls: a small panel of flowers beside the tree
      for (const e of i % 4 === 0 ? [-1, 1] : []) { const b = (180 + 45 * i) * Math.PI / 180, c = Math.cos(b), s = Math.sin(b), v = R + d / 2, x = e * (h - .1), q = { w: .56, spring: .62, rise: .36 }, o = [HALL[0] - s * v + c * x, F + 1.5, HALL[1] - c * v - s * x], w = basis({ o, a: [e * s, 0, e * c], n: [-e * c, 0, e * s] }); put('flower', w, archSheet(q, 0, 0, 0, (x2, y) => [x2 + .3, y])); put('diamond', w, ...frame(q, .08, .003)); }
    }
  }
  // ---- the warm room: its lines across (u, from the gate axis) and in depth (v)
  if (scene) {
    const U = [8.15, 11.65, 16.95, 20.45], D = [1.57, 4.35, 8.1, 10.88];
    // a wall: its middle, half length, facing n; browser x = -u, z = 46.8 + v
    const wall = (u, v, n, w, top, door = false, dep = .115) => {
      const m = (y, o = dep) => basis({ o: [-u + n[0] * o, F + y, 46.8 + v + n[1] * o], a: [n[1], 0, -n[0]], n: [n[0], 0, n[1]] }), a = { w: w - .62, spring: 1.0, rise: top - .55 };
      put('tooth', m(1.3), ...frame(a, .1, .003)); put('diamond', m(1.3), ...frame({ w: a.w + .2, spring: a.spring, rise: a.rise + .08 }, .09, .002));
      const k = door ? .62 : Math.min(1.7, .5 * (top + 1.8)); put('palmette', m(door ? 2.98 : 1.3 + (1 + a.rise - k) * .62), sheet(-k / 3, 0, k / 3, k, .004));
    };
    const H = (w) => (w > 4 ? 1.78 : 1.43);
    for (let i = 0; i < 3; i++) {
      const w = U[i + 1] - U[i], u = U[i] + w / 2, d = D[i + 1] - D[i], v = D[i] + d / 2;
      wall(u, D[0], [0, 1], w, H(w)); wall(u, D[3], [0, -1], w, H(w), true, .235); wall(U[0], v, [-1, 0], d, H(d)); if (i) wall(U[3], v, [1, 0], d, H(d));
      // the vaults over the bays: on each of the four arches of a bay, a zigzag from the crown to the corners and an ewer beside it
      for (let j = 0; j < 3; j++) {
        const dd = D[j + 1] - D[j], vv = D[j] + dd / 2;
        for (const [n, len, half] of [[[0, 1], w, dd / 2], [[0, -1], w, dd / 2], [[1, 0], dd, w / 2], [[-1, 0], dd, w / 2]]) {
          const o = half - .2, m = basis({ o: [-u - n[0] * o, F + 2.2, 46.8 + vv - n[1] * o], a: [n[1], 0, -n[0]], n: [n[0], 0, n[1]] }), h = H(len), L = len / 2 - .19;
          for (const q of both([[0, h + .13], [L * .5, h + .34], [L * .74, h - .1], [L, h + .2]])) put('tooth', m, ribbon(q, .08, .003));
          for (const e of [-1, 1]) put('ewer', m, sheet(e * (L - .2) - .11, h * .72, e * (L - .2) + .11, h * .72 + .3, .003));
        }
      }
    }
  }
  const mats = { diamond: diamondBand(), red: diamondBand(true), tooth: toothBand(), flower: flowers(), palmette: palmette(), ewer: ewer() };
  for (const [k, l] of Object.entries(bags)) { if (!l.length) continue; const m = new Mesh(merge(l), fin(`bath ${k}`, mats[k])); m.name = `bath ${k}`; m.receiveShadow = true; m.userData.noCollide = true; root.add(m); }
  return root;
}
