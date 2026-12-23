// The zarih (photos bl17, rf00, bl03, bl00, int2015-1, nd18), 3.5 x 2.7 m and 3 m high, in the north arm: a carved step of
// pale onyx, a silver plinth, silver posts of beaten flowers, grilles of turned bars with balls under gilt stepped arches
// (three on the north side, two at each end, two beside the gilt doors on the south), a gilt row of poem plates (the
// verses are not all read: plain), the swelling gilt cornice, the blue band with sura al-Insan in gilt letters, a row
// of gilt flowers with blue ovals, four gilt vases, and the green cloth with the name of the one buried here.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { FLOWERS } from './zarih-banner.js';
import { inside } from './inside.js';
import { ZARIH, FLOOR } from './inner-plan.js';
import { Bag, box, face, moulding, quads } from './kit.js';
import { place, rect } from './inner-kit.js';
import { STEPS } from './zarih-sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/zarih', name: { fa: 'ضریح', en: 'The zarih' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.0, d: 3.2, h: 3.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#zarih', 'reference photos bl17, rf00, bl03, bl12 (SOURCES.md)'],
  budget: { tris: 30000 },
};
// heights: step, silver plinth, foot and head of the panels, plates, cornice, band, top
export const Y = { step: 0.40, plinth: 0.56, p0: 0.60, p1: 2.08, plate: 2.24, corn: 2.50, band: 2.70, top: 2.74 };

function sideOf(M, w, n, door, red) {   // one side, x -w/2 .. w/2, its posts' face at z = 0
  const S = new Bag(), post = 0.13, pw = (w - post * (n + 1)) / n, x = (i) => -w / 2 + post + i * (pw + post);
  for (let i = 0; i <= n; i++) { const a = -w / 2 + i * (pw + post); S.add(M.zpost, face(rect(a, a + post, Y.plinth, Y.plate - 0.14), [], { u0: a, su: post, v0: Y.plinth, sv: 1.5 }).translate(0, 0, 0.012)); S.add(M.silver, box(a, a + post, Y.plinth, Y.plate - 0.14, -0.1, 0)); for (const e of [a + 0.012, a + post - 0.012]) S.add(M.silver, new CylinderGeometry(0.012, 0.012, Y.p1 - Y.plinth, 6).translate(e, (Y.p1 + Y.plinth) / 2, 0.016)); }
  for (let i = 0; i < n; i++) { const a = x(i), b = a + pw;
    if (door && i === (n - 1) / 2) { S.add(M.zdoor, face(rect(a, b, Y.p0, Y.p1), [], { u0: a, v0: Y.p0, su: pw, sv: Y.p1 - Y.p0 }).translate(0, 0, 0.004)); S.add(M.gold, new CylinderGeometry(0.018, 0.018, Y.p1 - Y.p0, 8).translate((a + b) / 2, (Y.p0 + Y.p1) / 2, 0.02)); for (const y of [Y.p0 + 0.03, Y.p1 - 0.06]) S.add(M.gold, new SphereGeometry(0.03, 8, 6).translate((a + b) / 2, y, 0.02)); S.add(M.brass, box((a + b) / 2 - 0.035, (a + b) / 2 + 0.035, Y.p1 - 0.2, Y.p1 - 0.11, 0.03, 0.055)); }
    else { const c = 0.076; S.add(M.grille, face(rect(a, b, Y.p0, Y.p1), [], { u0: a, v0: Y.p0, su: pw / Math.round(pw / c), sv: (Y.p1 - Y.p0) / Math.round((Y.p1 - Y.p0) / c) }).translate(0, 0, -0.03)); S.add(red ? M.zred : M.zglass, face(rect(a, b, Y.p0, Y.p1), [], { u0: a, su: pw, v0: Y.p0, sv: Y.p1 - Y.p0 }).translate(0, 0, -0.075)); S.add(M.zspan, face(rect(a, b, Y.p1 - 0.62, Y.p1), [], { u0: a, v0: Y.p1 - 0.62, su: pw, sv: 0.62 }).translate(0, 0, -0.005)); { const m = (a + b) / 2, q = pw / 0.87, L = []; for (const [x0, y0, x1, y1] of STEPS) for (const s of [-1, 1]) L.push([[m + s * x0 * q, Y.p1 - 0.62 + y0, -0.005], [m + s * x0 * q, Y.p1 - 0.62 + y1 - 0.02, -0.005], [m + s * x0 * q, Y.p1 - 0.62 + y1 - 0.02, -0.03], [m + s * x0 * q, Y.p1 - 0.62 + y0, -0.03], [-s, 0, 0], [[0, 0], [0, 0.1], [0.02, 0.1], [0.02, 0]]]); S.add(M.gold, quads(L)); } }
    for (const g of [moulding(rect(a, b, Y.p0, Y.p1), 0.022, 0.02, true)]) S.add(M.silver, g); }
  S.add(M.silver, box(-w / 2, w / 2, Y.p1, Y.p1 + 0.03, -0.06, 0.02)); { const m = Math.max(2, Math.round(w / 0.62)); S.add(M.zplate, face(rect(-w / 2, w / 2, Y.p1 + 0.03, Y.plate), [], { u0: -w / 2, su: w / m / 0.62, v0: Y.p1 + 0.03, sv: 1 }).translate(0, 0, 0.012)); }
  // the swelling cornice, beaten with leaves, and the lettered band over it
  const prof = [[0.0, Y.plate], [0.05, Y.plate + 0.01], [0.13, Y.plate + 0.05], [0.18, Y.plate + 0.12], [0.18, Y.plate + 0.19], [0.13, Y.corn - 0.02], [0.17, Y.corn]], L = []; let v = 0; for (let i = 0; i < prof.length - 1; i++) { const [o0, y0] = prof[i], [o1, y1] = prof[i + 1], l = Math.hypot(o1 - o0, y1 - y0); L.push([[-w / 2 - o0, y0, o0], [w / 2 + o0, y0, o0], [w / 2 + o1, y1, o1], [-w / 2 - o1, y1, o1], [0, -(o1 - o0) / l, (y1 - y0) / l], [[-w, v], [w, v], [w, v + l * 2], [-w, v + l * 2]]]); v += l * 2; } { const g = quads(L), q = g.attributes.uv, n = Math.round(w / 0.31); for (let i = 0; i < q.count; i++) q.setXY(i, (q.getX(i) / (2 * w) + 0.5) * n * 0.31, q.getY(i) / v * 0.5); S.add(M.zcorn, g); }
  return S;
}
const text = (w, row, o) => { const y0 = Y.corn, y1 = Y.band, v0 = 1 - (row + 1) / 4, a = w / 2 + o; return quads([[[-a, y0, o], [a, y0, o], [a, y1, o], [-a, y1, o], [0, 0, 1], [[0, v0], [1, v0], [1, v0 + 0.25], [0, v0 + 0.25]]]]); };

export function build(ctx) {
  const { M } = inside(ctx), Z = ZARIH, B = new Bag('zarih'), G = new Group(), w = Z.w - 0.36, d = Z.d - 0.36, o = 0.17; G.name = 'zarih';
  // the onyx step with its carved scroll panels and lip, the silver plinth
  B.add(M.onyx, box(-Z.w / 2, Z.w / 2, FLOOR, 0.1, -Z.d / 2, Z.d / 2)); B.add(M.marble, box(-Z.w / 2 + 0.04, Z.w / 2 - 0.04, 0.1, Y.step - 0.03, -Z.d / 2 + 0.04, Z.d / 2 - 0.04)); B.add(M.onyx, box(-Z.w / 2, Z.w / 2, Y.step - 0.05, Y.step, -Z.d / 2, Z.d / 2)); B.add(M.silver, box(-w / 2 - 0.08, w / 2 + 0.08, Y.step, Y.plinth, -d / 2 - 0.08, d / 2 + 0.08));
  for (const [W, D, ry, n, door, row] of [[w, d, 0, 3, true, 0], [d, w, -Math.PI / 2, 2, false, 1], [w, d, Math.PI, 3, false, 2], [d, w, Math.PI / 2, 2, false, 3]]) { const S = sideOf(M, W, n, door, row === 2), x = Math.sin(ry) * D / 2, z = Math.cos(ry) * D / 2; S.add(M.ztext, text(W, row, o)); S.add(M.gold, box(-W / 2 - o - 0.02, W / 2 + o + 0.02, Y.band, Y.top, 0, o + 0.03)); S.add(M.gold, box(-W / 2 - o - 0.01, W / 2 + o + 0.01, Y.corn - 0.02, Y.corn, 0, o + 0.02));
    const k = Math.round((W + 2 * o) / 0.31), med = []; for (let i = 0; i < k; i++) { const c = -W / 2 - o + (i + 0.5) * (W + 2 * o) / k; med.push([[c - 0.13, Y.top, o - 0.02], [c + 0.13, Y.top, o - 0.02], [c + 0.13, Y.top + 0.35, o + 0.01], [c - 0.13, Y.top + 0.35, o + 0.01], [0, 0, 1], (() => { const n = row ? 0 : { [-3]: 1, 0: 2, 2: 3 }[i - Math.floor(k / 2)] || 0;   /* the three that are read, each in its place from the doors' middle (bl17) */ return [[n / FLOWERS, 0], [(n + 1) / FLOWERS, 0], [(n + 1) / FLOWERS, 1], [n / FLOWERS, 1]]; })()]); } S.add(M.zmed, quads(med)); if (row === 0) S.add(M.zbanner, quads([[[-W / 2 - 0.02, Y.p1 + 0.02, 0.03], [W / 2 + 0.02, Y.p1 + 0.02, 0.03], [W / 2 + 0.02, Y.plate, 0.05], [-W / 2 - 0.02, Y.plate, 0.05], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); place(B, S, ry, x, z); }
  // behind the grilles stands glass, pale green on three sides, red on the north (bl17; bl00, bl03, bl12): nothing of the inside is seen
  // the cloth over the top: a low rounded mound
  { const P = [], U = [], nx = 28, nz = 14, hx = w / 2 + 0.03, hz = d / 2 + 0.03, f = (i, j) => { const u = i / nx, v = j / nz, a = Math.min(1, Math.min(u, 1 - u) * 9), b = Math.min(1, Math.min(v, 1 - v) * 3.4), k = Math.sin(a * Math.PI / 2) * Math.pow(Math.sin(b * Math.PI / 2), 0.8); return [[(u * 2 - 1) * hx, Y.top + 0.02 + k * (0.66 + 0.015 * Math.sin(u * 23) + 0.012 * Math.sin(v * 17 + u * 6)), (v * 2 - 1) * hz], [u, 1 - v]]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const [p, t] = f(i + a, j + b); P.push(...p); U.push(...t); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); B.add(M.zcloth, g); }
  // the vases at the corners with their flowers
  const vase = [[0.07, 0], [0.085, 0.02], [0.03, 0.07], [0.035, 0.1], [0.1, 0.18], [0.125, 0.28], [0.11, 0.38], [0.05, 0.46], [0.04, 0.5], [0.075, 0.55]].map(([a, b]) => new Vector2(a, b)), R = rng(12), pink = M.redglow;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (w / 2 + o - 0.05), z = sz * (d / 2 + o - 0.05); B.add(M.repousse, new LatheGeometry(vase, 16).translate(x, Y.top, z)); for (let i = 0; i < 26; i++) { const a = R() * 6.28, h = R(), r = 0.05 + R() * 0.12; B.add(i % 3 === 0 ? pink : i % 3 === 1 ? M.white : M.zcloth, new SphereGeometry(0.022 + R() * 0.014, 5, 4).translate(x + Math.cos(a) * r, Y.top + 0.58 + h * 0.26, z + Math.sin(a) * r)); } }
  // the framed prayer that hangs over the doors, tilted (its small text is not read: plain)
  { const S = new Bag(); S.add(M.wood, box(-0.36, 0.36, -0.24, 0.24, -0.02, 0.015)); S.add(M.brass, box(-0.3, 0.3, -0.18, 0.18, 0.01, 0.02)); S.add(M.black, box(-0.26, 0.26, -0.14, 0.14, 0.02, 0.024)); for (let i = 0; i < 6; i++) S.add(M.brass, box(-0.22 + (i % 2) * 0.03, 0.22 - (i % 3) * 0.03, 0.1 - i * 0.04, 0.106 - i * 0.04, 0.024, 0.026)); for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateX(0.32).translate(0, Y.corn - 0.13, d / 2 + o + 0.12)); }
  const H = B.group(false); H.position.set(0, 0, Z.z); G.add(H); return G;
}
