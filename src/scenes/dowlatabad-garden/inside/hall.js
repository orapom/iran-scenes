// The hall of the hashti: an eight-sided room 9.4 m across under a dome of karbandi, 9.4 m to the lantern's ring. Its four
// wide sides open below through three doorways to the shahneshins (the fourth to the windcatcher's chamber), and carry
// three small arched lattice windows under one broad arch above; the four short sides have a doorway to the corridors
// and an arched window with a coloured head. The dome is a net of 32 pale ribs crossing over hollowed cells, drawn as
// the karbandi is set out: equal chords of a circle, all touching the ring. In the middle an octagonal basin of
// greenish marble in a floor of herringbone brick. Refs w05, w15, w50; plan: NOTES.md.
import { BufferGeometry, Float32BufferAttribute, CylinderGeometry, Mesh, Shape, Path, ExtrudeGeometry } from 'three';
import { HALL, PL, CZ, domeY, ARM } from '../layout.js';
import { archPts, persianArch, rect, panel, tube, edging, frameLine, box, finish, flat, merge, at, WORLD } from '../geom.js';
import { kit, bag, leaf, shade } from './kit.js';

export const meta = {
  id: 'dowlatabad-garden/hall', name: { fa: 'تالار حوض‌خانه', en: 'The hall under the karbandi dome' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 11, d: 11, h: 9 }, sources: ['refs w05, w15, w50', 'places/dowlatabad-garden/NOTES.md'], budget: { tris: 16000 },
};
export const DOORS = [[-1.36, 0.76], [0, 1.2], [1.36, 0.76]], DOOR_Y = 2.85;
export const WINS = [[-1.22, 0.82], [0, 0.9], [1.22, 0.82]], winPts = (u, w) => archPts(u - w / 2, u + w / 2, 3.8, u ? 4.55 : 4.7, 6, 0.12);
export const side = (k, r) => { const a = k * Math.PI / 4; return { cx: Math.sin(a) * r, cz: CZ + Math.cos(a) * r, nx: -Math.sin(a), nz: -Math.cos(a) }; };

export function build(ctx) {
  const K = kit(ctx), B = bag(K), { ap, hw, rin } = HALL, dAp = (ap + hw) / Math.SQRT2, dHw = (ap - hw) / Math.SQRT2, leaves = [];
  for (let k = 0; k < 8; k++) {
    const wide = k % 2 === 0, r = wide ? ap : dAp, h = wide ? hw : dHw, f = side(k, r), top = [];
    for (let i = 0; i <= 18; i++) { const u = h - 2 * h * i / 18; top.push([u, domeY(Math.hypot(r, u)) + 0.02]); }
    const outer = [[-h, PL], ...top.reverse(), [h, PL]], ao = (u, y) => shade(2 * h, PL, 8, 0.56)(u, y), th = wide ? ARM.r0 - ap : 5.586 - dAp;
    const low = wide ? DOORS.map(([u, w]) => rect(u - w / 2, u + w / 2, PL, DOOR_Y)) : [rect(-0.5, 0.5, PL, DOOR_Y)];
    const up = wide ? WINS.map(([u, w]) => winPts(u, w)) : [archPts(-0.55, 0.55, 4.4, 5.05, 8, 0.14)];
    B.add('plaster', finish(panel(outer, [...low, ...up]), f, ao));
    for (const [i, p] of low.entries()) { const shut = k === 4 && i !== 1; B.add('plaster', finish(tube(p, 0, shut ? -0.5 : -(k === 4 ? 2.2 : th), { back: shut, foot: false }), f, 0.34)); B.add('line', finish(edging(p, 0.035, 0.012), f, 0.62)); }
    for (const p of up) { B.add('plaster', finish(tube(p, 0, -th), f, 0.4)); B.add('line', finish(edging(p, 0.035, 0.012), f, 0.62)); }
    // the panel round the doorways, the moulded band over it, the broad arch round the windows
    B.add('line', finish(frameLine(-h + 0.14, h - 0.14, PL, 3.12, 0.03), f, 0.6)); B.add('plaster', finish(box(-h - 0.03, h + 0.03, 3.26, 3.42, 0, 0.07), f, 0.6)); B.add('line', finish(merge([box(-h - 0.03, h + 0.03, 3.42, 3.45, 0, 0.09), box(-h - 0.02, h + 0.02, 3.23, 3.26, 0, 0.04)]), f, 0.66));
    B.add('line', finish(edging(wide ? persianArch(-2, 2, 3.5, 4.75, 1.4, 10) : persianArch(-1.0, 1.0, 3.5, 5.2, 1.0, 8), 0.05, 0.02), f, 0.62));
    if (wide) { for (const [u, w] of WINS) leaves.push(leaf(K, 'lattice', f, u, 3.8, w, u ? 1.32 : 1.52, -th / 2)); if (k !== 4) for (const i of [0, 2]) { const [u, w] = DOORS[i], s = i ? 1 : -1; leaves.push(leaf(K, 'door', f, u + s * w / 2, PL, w, DOOR_Y - PL, -0.32, s * 1.25, -s)); } else for (const i of [0, 2]) leaves.push(leaf(K, 'door', f, DOORS[i][0], PL, DOORS[i][1], DOOR_Y - PL, -0.3)); }
    else leaves.push(leaf(K, 'head', f, 0, 4.4, 1.1, 1.35, -th / 2));
  }
  // ---- the dome: nodes (m, i) where two chords cross; a cell between four nodes, hollowed; ribs along the chords
  const N = 32, M = 13, node = (m, i) => { const a = (2 * i + (m % 2)) * Math.PI / N, r = Math.min(HALL.R + 0.02, rin / Math.cos(m * Math.PI / N)); return [Math.sin(a) * r, domeY(r), CZ + Math.cos(a) * r]; };
  const cells = [], col = [], ribs = [], tri = (a, b, c, k) => { cells.push(...a, ...b, ...c); col.push(k, k, k); };
  const lit = (y) => 0.34 + 0.34 * Math.max(0, (y - 4.5) / 5);
  for (let i = 0; i < N; i++) {
    tri(node(0, i), node(1, i), node(0, i + 1), 0.7);
    for (let m = 0; m + 2 <= M; m++) {
      const j = (m % 2) ? i + 1 : i, A = node(m, i), C = node(m + 2, i), L = m % 2 ? node(m + 1, i) : node(m + 1, i - 1), R = m % 2 ? node(m + 1, j) : node(m + 1, i);
      const o = [0, 1, 2].map((q) => (A[q] + C[q] + L[q] + R[q]) / 4), out = [o[0], (o[1] - 5) * 1.4, o[2] - CZ], l = Math.hypot(...out), d = 0.05 + 0.1 * Math.min(1, Math.hypot(C[0] - A[0], C[1] - A[1], C[2] - A[2])); for (let q = 0; q < 3; q++) o[q] += out[q] / l * d;
      const e = lit(o[1]); tri(A, L, o, e * 0.8); tri(L, C, o, e * 1.15); tri(C, R, o, e); tri(R, A, o, e * 0.72);
    }
    tri(node(M - 1, i), node(M, i - 1), node(M, i), 0.3);
    for (let m = 0; m < M; m++) for (const q of m % 2 ? [i, i + 1] : [i - 1, i]) {
      const a = node(m, i), b = node(m + 1, q), dx = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = [-(a[0] + b[0]) / 2, 5 - (a[1] + b[1]) / 2, CZ - (a[2] + b[2]) / 2], nl = Math.hypot(...n); n.forEach((v, z) => { n[z] = v / nl; });
      const s = [dx[1] * n[2] - dx[2] * n[1], dx[2] * n[0] - dx[0] * n[2], dx[0] * n[1] - dx[1] * n[0]], sl = Math.hypot(...s), w = 0.016, P = (p, e) => p.map((v, z) => v + n[z] * 0.025 + s[z] / sl * w * e);
      ribs.push(...P(a, -1), ...P(b, -1), ...P(b, 1), ...P(a, -1), ...P(b, 1), ...P(a, 1));
    }
  }
  const dg = new BufferGeometry(); dg.setAttribute('position', new Float32BufferAttribute(cells, 3)); const df = finish(dg, WORLD, 1); for (let i = 0; i < col.length; i++) df.attributes.color.setXYZ(i, col[i], col[i], col[i]);
  B.add('plaster', df); const rg = new BufferGeometry(); rg.setAttribute('position', new Float32BufferAttribute(ribs, 3)); B.add('line', finish(rg, WORLD, (u, y) => lit(y) * 1.5));
  // the ring under the lantern: eight-sided, with a beaded pale moulding
  for (const [r0, r1, y0, y1, m] of [[rin + 0.02, rin + 0.02, HALL.yin - 0.08, HALL.yin + 0.2, 'plaster'], [rin - 0.05, rin - 0.05, HALL.yin - 0.07, HALL.yin + 0.02, 'line']]) { const g = new CylinderGeometry(r1, r0, y1 - y0, 8, 1, true); g.rotateY(Math.PI / 8); g.translate(0, (y0 + y1) / 2, CZ); B.add(m, finish(g, WORLD, 0.8)); }

  // ---- the floor and the basin (w05): eight upright slabs of marble round a sunk pool, a dark spout
  const oct = (r, q = 8) => Array.from({ length: q }, (_, i) => { const a = (i + 0.5) * 2 * Math.PI / q; return [Math.sin(a) * r, CZ + Math.cos(a) * r]; }), c8 = [[hw, ap], [ap, hw], [ap, -hw], [hw, -ap], [-hw, -ap], [-ap, -hw], [-ap, hw], [-hw, ap]].map(([a, b]) => [a, CZ + b]);
  B.add('brick', finish(flat(c8, PL, true, [oct(1.5)]), WORLD, (u, y, w) => 0.62 - 0.045 * Math.hypot(u, w - CZ)));
  B.add('brick', finish(flat([[-0.6, CZ - ap], [0.6, CZ - ap], [0.6, CZ - 6.9], [-0.6, CZ - 6.9]], PL), WORLD, 0.36));
  for (const [k, w, d] of [[0, 2.3, ARM.r0], [2, 2.3, ARM.r0], [6, 2.3, ARM.r0], [1, 0.5, 5.6], [3, 0.5, 5.6], [5, 0.5, 5.6], [7, 0.5, 5.6]]) { const f = side(k, k % 2 ? dAp : ap), L = (k % 2 ? 5.586 - dAp : d - ap) + 0.01; for (const [u, q] of k % 2 ? [[0, 1]] : DOORS) B.add('brick', finish(flat([at(f, u - q / 2), at(f, u + q / 2), at(f, u + q / 2, -L), at(f, u - q / 2, -L)], PL), WORLD, 0.38)); }
  const ring = (ro, ri, y0, y1) => { const s = new Shape(), h = new Path(); oct(ro).forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -(z - CZ))); s.closePath(); oct(ri).forEach(([x, z], i) => h[i ? 'lineTo' : 'moveTo'](x, -(z - CZ))); h.closePath(); s.holes.push(h); const g = new ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, y0, CZ); return finish(g, WORLD, (u, y) => (y < y0 + 0.05 ? 0.4 : 0.66)); };
  B.add('marble', ring(1.5, 1.34, 0.2, PL + 0.36), ring(1.34, 1.0, 0.2, PL + 0.12), finish(flat(oct(1.0), 0.24), WORLD, 0.4)); B.add('dark', finish(new CylinderGeometry(0.055, 0.075, 0.55, 10).translate(0, PL + 0.08, CZ), WORLD, 0.4));
  const G = B.mesh(), water = new Mesh(finish(flat(oct(1.02), PL - 0.02), WORLD, 1), K.mats.water); water.userData.noCollide = true; G.add(water, ...leaves);
  G.userData.floor = G.getObjectByName('brick'); G.userData.applyColors = (c, n) => K.colours(n);
  return G;
}
