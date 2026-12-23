// The old (1849-1861) hall inside, from the measured plan p2-pln01: its rose columns with gilded capitals where the plan
// has them, round arches from column to column, a painted dome on pendentives over every bay (p2-raw06, p2-ott03), the
// panelled white-and-gold feet of the columns in and round the Rawdah (p2-raw01, p2-raw03), the side walls with the old
// gates and the Bab as-Salam passage, the red-brown arcade to the court (p2-sah06). Heights are read against people.
import { BufferGeometry, BufferAttribute, Group, InstancedMesh, Mesh, Object3D, PlaneGeometry, Shape, ShapeGeometry } from 'three';
import { I, tag, surfaceIn } from './surface-in.js';
import { at, box, lathe, merge, extrude, drum } from './kit.js';
import { COLUMNS, HALL, GATES, OTT, PX, MOVE, UPPER, EAST, leaning } from './plan.js';
import { BAYS } from './roof.js';
import { ablaq } from './saudi-walls.js';

export const meta = {
  id: 'prophets-mosque/old-hall', name: { fa: 'درون تالار عثمانی', en: 'Inside the old hall' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 85, d: 50.6, h: 10.6 }, sources: ['places/prophets-mosque/NOTES.md#interiors'], budget: { tris: 420000 },
};
export const SPR = 5.7;
export const inRawdah = (x, z) => x > 1 + MOVE[0] && x < 27.6 + MOVE[0] && z < -31.5 + MOVE[1] && z > -49 + MOVE[1];

function column(panelled) {
  const G = [box(0.95, 0.3, 0.95, 0, 0.15, 0, I.MARBLE)], c = Math.cos(Math.PI / 8);
  if (panelled) {
    const b = drum(0.62 / c, 0.62 / c, 0.7, 2.35, 8, I.PANEL, Math.PI / 8); { const u = b.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 8); }
    const b2 = drum(0.66 / c, 0.64 / c, 0.1, 0.7, 8, I.MARBLE, Math.PI / 8); G.push(b2, b, drum(0.68 / c, 0.68 / c, 0.66, 0.74, 8, I.GOLD, Math.PI / 8), drum(0.7 / c, 0.7 / c, 2.33, 2.43, 8, I.GOLD, Math.PI / 8), drum(0.64 / c, 0.56 / c, 2.43, 2.62, 8, I.GOLD, Math.PI / 8));
  }
  G.push(lathe([[0.44, 0.3], [0.44, 0.42], [0.37, 0.5], [0.36, 2.6], [0.34, 4.85]], 20, I.ROSE), lathe([[0.37, 2.66], [0.4, 2.7], [0.4, 2.8], [0.37, 2.84]], 20, I.GOLD));
  G.push(lathe([[0.35, 4.8], [0.4, 4.86], [0.36, 4.95], [0.4, 5.1], [0.55, 5.42], [0.6, 5.5]], 20, I.GOLD), box(1.0, 0.2, 1.0, 0, 5.6, 0, I.PINK), box(1.04, 0.06, 1.04, 0, 5.51, 0, I.GOLD));
  return merge(G);
}
// a unit bay: circle to square (pendentives), a low drum ring and the dome; x, z in -0.5..0.5, heights in bay widths
function vault() {
  const seg = 32, R = 0.41, P = [], y0 = (r) => Math.sqrt(Math.max(0, 0.5 - r * r));
  const v = [], u = [], k = [], id = [];
  for (let i = 0; i <= seg; i++) {
    const a = i / seg * Math.PI * 2, s = 0.5 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), L = [];
    for (let j = 0; j <= 4; j++) { const r = s + (R - s) * j / 4; L.push([r, y0(r), 0, I.PINK]); }
    L.push([R, y0(R), 0, I.DOME], [R, y0(R) + 0.1, 0.12, I.DOME]);
    for (let j = 1; j <= 7; j++) { const t = j / 7 * Math.PI / 2; L.push([R * Math.cos(t), y0(R) + 0.1 + R * 0.95 * Math.sin(t), 0.12 + 0.88 * j / 7, I.DOME]); }
    for (const [r, y, w, kk] of L) { v.push(Math.sin(a) * r, y, Math.cos(a) * r); u.push(i / seg, w); k.push(kk); } P.push(L.length);
  }
  const n = P[0]; for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { if (j === 4) continue; const a = i * n + j, b = a + n; id.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(u), 2)); g.setIndex(id); g.computeVertexNormals();
  g.setAttribute('aK', new BufferAttribute(new Float32Array(k), 1)); return g;
}
// a unit arch 1 m wide between column middles (scaled along x and y by the span), a striped rose and white band
function arch(kind) {
  const r = 0.4, sh = new Shape(); sh.moveTo(-0.5, 0); sh.lineTo(-r, 0); sh.absarc(0, 0, r, Math.PI, 0, true); sh.lineTo(0.5, 0); sh.lineTo(0.5, kind === I.REDARC ? 0.75 : 0.5); sh.absarc(0, 0, kind === I.REDARC ? 0.75 : 0.5, 0.0, Math.PI, false); sh.lineTo(-0.5, 0);
  if (kind === I.REDARC) { sh.curves.length = 0; sh.moveTo(-0.5, 0); sh.lineTo(-r, 0); sh.absarc(0, 0, r, Math.PI, 0, true); sh.lineTo(0.5, 0); sh.lineTo(0.5, 0.75); sh.lineTo(-0.5, 0.75); }
  return merge([at(extrude(sh, 0.6, kind, 12), 0, 0, -0.3), ...[0, Math.PI].map((s) => { const a = ablaq(r + 0.004, r + 0.06, 9, 16); a.attributes.aK.array.fill(I.GOLD); return at(a, 0, 0, s ? -0.31 : 0.31, s); })]);
}

export function oldHall(U) {
  const m = surfaceIn(U), g = new Group(), o = new Object3D(), put = (geo, L) => { const im = new InstancedMesh(geo, m, L.length); L.forEach(([x, y, z, a, sx, sy, sz], i) => { o.position.set(x, y, z); o.rotation.y = a; o.scale.set(sx, sy, sz); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); g.add(im); return im; };
  const P = COLUMNS.map((q) => ({ ...q, x: q.p[0], z: q.p[1] }));
  const redCol = column(false); { const a = redCol.attributes.aK.array; for (let i = 0; i < a.length; i++) if (a[i] === I.ROSE || a[i] === I.PINK) a[i] = I.REDARC; }
  put(redCol, P.filter((q) => q.r === 9).map((q) => [q.x, 0, q.z, 0, 1, 1, 1])); put(column(false), P.filter((q) => q.r !== 9 && !inRawdah(q.x, q.z)).map((q) => [q.x, 0, q.z, 0, 1, 1, 1])); put(column(true), P.filter((q) => inRawdah(q.x, q.z)).map((q) => [q.x, 0, q.z, 0, 1, 1, 1]));
  // the arches: from each column to the next in its row, and to the next row
  const A = [], RED = [], get = (r, c) => c >= 0 && P.find((q) => q.r === r && q.c === c), link = (a, b, L) => { const w = Math.hypot(b.x - a.x, b.z - a.z); if (w > 3 && w < 8) L.push([(a.x + b.x) / 2, SPR, (a.z + b.z) / 2, Math.atan2(-(b.z - a.z), b.x - a.x), w, Math.min(w, 5), 1]); };
  for (const q of P) { const e = get(q.r, q.c + 1); if (e) link(q, e, q.r === 9 ? RED : A); const n = get(q.r + 1, q.c); if (n) link(q, n, A); }
  put(arch(I.PINK), A); put(arch(I.REDARC), RED);
  put(vault(), BAYS.map((b) => [b.x, SPR, b.z, 0, b.w, Math.min(b.w, b.d) * 0.98, b.d]));
  const G = [], { x0, x1, z0, z1 } = HALL, X = 22.6 + MOVE[0], W = -30.6 + MOVE[0], Z = -72.3 + MOVE[1];
  const flat = (a, b, c, d, y, k = I.PINK) => { const p = new PlaneGeometry(b - a, c - d); p.rotateX(Math.PI / 2); G.push(at(tag(p, k), (a + b) / 2, y, (c + d) / 2)); };
  const cof = (a, b, c, d, y) => { const p = new PlaneGeometry(b - a, c - d), u = p.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * (b - a) / 5, u.getY(i) * (c - d) / 5); p.rotateX(Math.PI / 2); G.push(at(tag(p, I.COFFER), (a + b) / 2, y, (c + d) / 2)); };
  cof(X, x1, z0 - 5.4, z1, 8.9); cof(x0, W, z0, z1, 8.9); cof(x0, x1, z0, z0 - 5.7, 8.95); flat(x0, x1, z0, z1, 11.6);
  // walls: [axis, fixed, from, to] with door gaps [middle, half width, height]
  const wall = (x, t, gaps, s) => { let a = z0; for (const [c, h, hh] of [...gaps, [z1, 0, 0]]) { const b = c + h; if (a - b > 0.05) G.push(box(t, 9, a - b, x, 4.5, (a + b) / 2, I.PINK), box(t + 0.06, 2.4, a - b + 0.05, x, 1.2, (a + b) / 2, I.MARBLE), box(t + 0.08, 0.9, a - b + 0.04, x, 3.1, (a + b) / 2, I.GREENTILE), box(t + 0.1, 0.1, a - b + 0.09, x, 2.6, (a + b) / 2, I.GOLD), box(t + 0.1, 0.1, a - b + 0.09, x, 3.58, (a + b) / 2, I.GOLD)); if (h) G.push(box(t, 9 - hh, h * 2, x, (9 + hh) / 2, c, I.PINK)); a = c - h; } };
  const gp = (s) => GATES.filter((q) => q.side === s).map((q) => [q.z, q.w / 2, q.h - 1]);
  wall(x0 - 0.5, 1, gp('w')); wall(x1 + 0.6, 1.1, gp('e'));
  // the western passages through the side buildings
  for (const q of GATES.filter((w) => w.side === 'w')) { const a = OTT.w + 0.9, b = x0 - 1, c = (a + b) / 2, w = b - a; for (const s of [-1, 1]) { const zz = q.z + s * (q.w / 2 + 0.2); G.push(box(w, 6.4, 0.4, c, 3.2, zz, I.PINK), box(w, 2.2, 0.46, c, 1.1, zz, I.MARBLE), box(w, 1.0, 0.44, c, 2.8, zz, I.GREENTILE), box(w, 0.8, 0.44, c, 3.8, zz, I.QIBLA)); } G.push(box(w, 0.2, q.w + 0.6, c, 6.4, q.z, I.STONE), box(0.4, 0.5, 0.4, c, 5.2, q.z, I.LAMP)); }
  // the two mihrabs of the old line stand where a column would: a short pier over each takes the vaults (p2-raw03)
  for (const px of [541, 737]) { const [x, z] = PX(px, 254); G.push(box(0.8, 1.5, 0.8, x, 5.0, z, I.PINK), box(0.96, 0.14, 0.96, x, 5.68, z, I.GOLD)); }
  // over the arcade to the court
  G.push(box(x1 - x0, 11.9 - 8.7, 0.6, (x0 + x1) / 2, 10.3, Z, I.REDARC), box(x1 - x0, 0.2, 0.9, (x0 + x1) / 2, 9.2, Z, I.STONE), box(8.4, 3.2, 0.6, x0 + 3, 7.3, Z, I.REDARC), box(x1 - X, 3.2, 0.6, (x1 + X) / 2, 7.3, Z, I.REDARC));
  const fl = new ShapeGeometry(new Shape([[UPPER.x0 + 0.5, z0 - 0.5], [UPPER.x1 - 0.6, z0 - 0.5], [EAST(OTT.zN) - 0.6, OTT.zN], [OTT.w + 0.6, OTT.zN], [OTT.w + 0.6, OTT.zW - 1.6], [UPPER.x0 + 0.5, OTT.zW - 1.6]].map(([x, z]) => ({ x, y: -z })))); fl.rotateX(-Math.PI / 2); const floor = new Mesh(at(tag(fl, I.OLDFLOOR), 0, 0.03, 0), m); g.add(floor, new Mesh(leaning(merge(G)), m));
  // small hanging lights
  const lamp = merge([lathe([[0.01, 2.6], [0.03, 2.58], [0.03, 0.7], [0.45, 0.6], [0.5, 0.45], [0.2, 0.4]], 12, I.GOLD), lathe([[0.42, 0.44], [0.4, 0.1], [0.25, -0.1], [0.02, -0.16]], 12, I.CRYSTAL), lathe([[0.05, -0.12], [0.08, -0.2], [0.02, -0.34]], 8, I.GOLD)]);
  put(lamp, BAYS.filter((b) => (b.i + b.c) % 2 === 0).map((b) => [b.x, 5.0, b.z, 0, 1.25, 1.25, 1.25]));
  g.userData.floor = floor; return g;
}

// alone
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); return partRoot(U, oldHall(U)); }
