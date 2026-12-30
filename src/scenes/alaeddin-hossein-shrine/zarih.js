// The zarih (photos bl17, rf00, bl03, bl00, int2015-1, nd18), 3.5 x 2.7 m and 3 m high, in the north arm: a carved step of
// pale onyx, a plain grey silver ledge (bl17), silver posts of beaten flowers, grilles of turned bars with balls (zarih-lattice.js) under gilt stepped arches
// (three on the north side, two at each end, two beside the gilt doors on the south), a gilt row of poem plates (those
// not read whole are plain), the swelling gilt cornice, the blue band with sura al-Insan in gilt letters, a row
// of gilt flowers with blue ovals, four gilt vases, and the green cloth with the name of the one buried here.
import { TorusGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { FLOWER, FRAME, ROW } from './zarih-words.js';
import { inside } from './inside.js';
import { ZARIH, FLOOR } from './inner-plan.js';
import { Bag, box, face, moulding, quads } from './kit.js';
import { place, rect } from './inner-kit.js';
import { STEPS } from './zarih-sheets.js';
import { CELL } from './zarih-lattice.js';
import { enamels } from './zarih-door.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/zarih', name: { fa: 'ضریح', en: 'The zarih' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 4.0, d: 3.2, h: 3.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#zarih', 'reference photos bl17, rf00, bl03, bl12 (SOURCES.md)'],
  budget: { tris: 30000 },
};
// heights: step, silver plinth, foot and head of the panels, plates, cornice, band, top
export const Y = { step: 0.40, plinth: 0.56, p0: 0.60, p1: 2.08, plate: 2.24, corn: 2.50, band: 2.70, top: 2.74 };

function sideOf(M, w, n, door, red, plates) {   // one side, x -w/2 .. w/2, its posts' face at z = 0
  const S = new Bag(), post = 0.13, pw = (w - post * (n + 1)) / n, x = (i) => -w / 2 + post + i * (pw + post);
  for (let i = 0; i <= n; i++) { const a = -w / 2 + i * (pw + post); S.add(M.zpost, face(rect(a, a + post, Y.plinth, Y.plate - 0.14), [], { u0: a, su: post, v0: Y.plinth, sv: 1.5 }).translate(0, 0, 0.012)); S.add(M.silver, box(a, a + post, Y.plinth, Y.plate - 0.14, -0.1, 0)); for (const e of [a + 0.012, a + post - 0.012]) S.add(M.silver, new CylinderGeometry(0.012, 0.012, Y.p1 - Y.plinth, 6).translate(e, (Y.p1 + Y.plinth) / 2, 0.016)); }
  for (let i = 0; i < n; i++) { const a = x(i), b = a + pw;
    if (door && i === (n - 1) / 2) { S.add(M.zdoor, face(rect(a, b, Y.p0, Y.p1), [], { u0: a, v0: Y.p0, su: pw, sv: Y.p1 - Y.p0 }).translate(0, 0, 0.004)); S.add(M.gold, new CylinderGeometry(0.018, 0.018, Y.p1 - Y.p0, 8).translate((a + b) / 2, (Y.p0 + Y.p1) / 2, 0.02)); for (const y of [Y.p0 + 0.03, Y.p1 - 0.06]) S.add(M.gold, new SphereGeometry(0.03, 8, 6).translate((a + b) / 2, y, 0.02)); { const c = (a + b) / 2, y = Y.p1 - 0.165;   // the padlock: an iron body with cut shoulders, a bright bow through the rod's ring, a keyhole (bl17)
      S.add(M.silver, moulding([[c - 0.022, y - 0.036], [c + 0.022, y - 0.036], [c + 0.031, y - 0.024], [c + 0.031, y + 0.02], [c + 0.02, y + 0.034], [c - 0.02, y + 0.034], [c - 0.031, y + 0.02], [c - 0.031, y - 0.024]].reverse(), 0.006, 0.026, true).translate(0, 0, 0.038)); S.add(M.silver, box(c - 0.03, c + 0.03, y - 0.034, y + 0.032, 0.04, 0.06)); S.add(M.silver, new TorusGeometry(0.018, 0.005, 6, 14, Math.PI).translate(c, y + 0.05, 0.05)); for (const e of [-0.018, 0.018]) S.add(M.silver, new CylinderGeometry(0.005, 0.005, 0.02, 6).translate(c + e, y + 0.042, 0.05)); S.add(M.black, box(c - 0.003, c + 0.003, y - 0.02, y - 0.002, 0.06, 0.0615)); } }
    else { const c = CELL; S.add(M.grille, face(rect(a, b, Y.p0, Y.p1), [], { u0: a, v0: Y.p0, su: pw / Math.round(pw / c), sv: (Y.p1 - Y.p0) / Math.round((Y.p1 - Y.p0) / c) }).translate(0, 0, -0.03)); if (!red) S.add(M.grilleBack, face(rect(a, b, Y.p0, Y.p1), [], { u0: a + 0.026, v0: Y.p0 - 0.02, su: pw / Math.round(pw / c), sv: (Y.p1 - Y.p0) / Math.round((Y.p1 - Y.p0) / c) }).translate(0, 0, -0.088)); S.add(red ? M.zred : M.zglass, face(rect(a, b, Y.p0, Y.p1), [], { u0: a, su: pw, v0: Y.p0, sv: Y.p1 - Y.p0 }).translate(0, 0, -0.095)); S.add(M.zspan, face(rect(a, b, Y.p1 - 0.62, Y.p1), [], { u0: a, v0: Y.p1 - 0.62, su: pw, sv: 0.62 }).translate(0, 0, -0.005)); { const m = (a + b) / 2, q = pw / 0.87, L = []; for (const [x0, y0, x1, y1] of STEPS) for (const s of [-1, 1]) L.push([[m + s * x0 * q, Y.p1 - 0.62 + y0, -0.005], [m + s * x0 * q, Y.p1 - 0.62 + y1 - 0.02, -0.005], [m + s * x0 * q, Y.p1 - 0.62 + y1 - 0.02, -0.03], [m + s * x0 * q, Y.p1 - 0.62 + y0, -0.03], [-s, 0, 0], [[0, 0], [0, 0.1], [0.02, 0.1], [0.02, 0]]]); S.add(M.gold, quads(L)); } }
    for (const g of [moulding(rect(a, b, Y.p0, Y.p1), 0.022, 0.02, true)]) S.add(M.silver, g); }
  S.add(M.silver, box(-w / 2, w / 2, Y.p1, Y.p1 + 0.03, -0.06, 0.02)); if (plates) S.add(M[plates], face(rect(-w / 2, w / 2, Y.p1 + 0.03, Y.plate), [], { u0: -w / 2, su: w, v0: Y.p1 + 0.03, sv: Y.plate - Y.p1 - 0.03 }).translate(0, 0, 0.012)); else { const m = Math.max(2, Math.round(w / 0.62)); S.add(M.zplate, face(rect(-w / 2, w / 2, Y.p1 + 0.03, Y.plate), [], { u0: -w / 2, su: w / m / 0.62, v0: Y.p1 + 0.03, sv: 1 }).translate(0, 0, 0.012)); }
  // the swelling cornice, beaten with leaves, and the lettered band over it
  // (bl17, rf00: one full round swelling, widest a little above its middle, drawn in under the band; its light runs smoothly over it)
  { const H = Y.corn - Y.plate, N = 12, r = H * 0.56, cy = Y.plate + H * 0.54, cz = 0.055, a0 = -1.3, a1 = 1.0, at = (i) => { const a = a0 + (a1 - a0) * i / N; return [cz + r * Math.cos(a), cy + r * 0.5 * (Math.sin(a) / Math.sin(1.3)) * 1.72, a]; }, L = [];
    for (let i = 0; i < N; i++) { const [z0, y0, a] = at(i), [z1, y1, b] = at(i + 1), m = (a + b) / 2; L.push([[-w / 2 - z0, y0, z0], [w / 2 + z0, y0, z0], [w / 2 + z1, y1, z1], [-w / 2 - z1, y1, z1], [0, Math.sin(m), Math.cos(m)], [[0, i / N], [1, i / N], [1, (i + 1) / N], [0, (i + 1) / N]]]); }
    const g = quads(L), q = g.attributes.uv, p = g.attributes.position, nn = g.attributes.normal, n = Math.round(w / 0.5); for (let i = 0; i < q.count; i++) { const v = q.getY(i), a = a0 + (a1 - a0) * v; q.setXY(i, (p.getX(i) / w + 0.5) * n * 0.5, v * 0.5); nn.setXYZ(i, 0, Math.sin(a), Math.cos(a)); }
    S.add(M.zcorn, g); S.add(M.gold, box(-w / 2 - 0.06, w / 2 + 0.06, Y.plate - 0.012, Y.plate + 0.012, 0, 0.06)); }
  return S;
}
const text = (w, row, o) => { const y0 = Y.corn, y1 = Y.band, a = w / 2 + o; return quads([[[-a, y0, o], [a, y0, o], [a, y1, o], [-a, y1, o], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]]]); };

export function build(ctx) {
  const { M } = inside(ctx), Z = ZARIH, B = new Bag('zarih'), G = new Group(), w = Z.w - 0.36, d = Z.d - 0.36, o = 0.17; G.name = 'zarih';
  // the onyx step with its carved scroll panels and lip, the silver plinth
  B.add(M.onyx, box(-Z.w / 2, Z.w / 2, FLOOR, 0.1, -Z.d / 2, Z.d / 2)); B.add(M.marble, box(-Z.w / 2 + 0.04, Z.w / 2 - 0.04, 0.1, Y.step - 0.03, -Z.d / 2 + 0.04, Z.d / 2 - 0.04)); B.add(M.onyx, box(-Z.w / 2, Z.w / 2, Y.step - 0.05, Y.step, -Z.d / 2, Z.d / 2)); B.add(M.zstone, box(-w / 2 - 0.08, w / 2 + 0.08, Y.step, Y.plinth, -d / 2 - 0.08, d / 2 + 0.08));
  for (const [W, D, ry] of [[Z.w - 0.08, Z.d - 0.08, 0], [Z.d - 0.08, Z.w - 0.08, Math.PI / 2], [Z.w - 0.08, Z.d - 0.08, Math.PI], [Z.d - 0.08, Z.w - 0.08, -Math.PI / 2]]) { const S = new Bag(), n = Math.round(W / 1.15); S.add(M.zstep, face(rect(-W / 2, W / 2, 0.1, Y.step - 0.05), [], { u0: -W / 2, su: W / n, v0: 0.1, sv: (Y.step - 0.15) / 0.27 }).translate(0, 0, 0.002)); place(B, S, ry, Math.sin(ry) * D / 2, Math.cos(ry) * D / 2); }
  for (const [W, D, ry, n, door, row] of [[w, d, 0, 3, true, 0], [d, w, -Math.PI / 2, 2, false, 1], [w, d, Math.PI, 3, false, 2], [d, w, Math.PI / 2, 2, false, 3]]) { const S = sideOf(M, W, n, door, row === 2, ['zverse', null, 'zverseN', 'zverseE'][row]), x = Math.sin(ry) * D / 2, z = Math.cos(ry) * D / 2; S.add(M[['zbandS', 'zbandW', 'zbandN', 'zbandE'][row]], text(W, row, o)); S.add(M.gold, box(-W / 2 - o - 0.02, W / 2 + o + 0.02, Y.band, Y.top, 0, o + 0.03)); S.add(M.gold, box(-W / 2 - o - 0.01, W / 2 + o + 0.01, Y.corn - 0.02, Y.corn, 0, o + 0.02));
    const k = row % 2 ? 9 : 12, e = W / 2 + o - 0.32, med = []; for (let i = 0; i < k; i++) { const c = -e + i * 2 * e / (k - 1); med.push([[c - 0.13, Y.top, o - 0.02], [c + 0.13, Y.top, o - 0.02], [c + 0.13, Y.top + 0.36, o + 0.01], [c - 0.13, Y.top + 0.36, o + 0.01], [0, 0, 1], (() => { const n = ROW[row][i] || 0, f = FLOWER.length; return [[n / f, 0], [(n + 1) / f, 0], [(n + 1) / f, 1], [n / f, 1]]; })()]); } S.add(M.zmed, quads(med)); place(B, S, ry, x, z); }
  // behind the grilles stands glass, pale green on three sides, red on the north (bl17; bl00, bl03, bl12): nothing of the inside is seen
  // the cloth over the top: a low rounded mound
  // (os1575: nearly upright sides, a short round shoulder, a flat crown; v runs along the cloth's own length, so that the writing on its south side keeps its shape)
  { const P = [], U = [], nx = 36, hx = w / 2 - 0.1, hz = d / 2 + 0.03, C = [[0, 0], [0.03, 0.2], [0.06, 0.38], [0.1, 0.52], [0.17, 0.62], [0.29, 0.68], [0.5, 0.705], [0.8, 0.715], [hz, 0.72]], half = C.map(([a, y]) => [hz - a, y]), S = [...half, ...half.slice(0, -1).reverse().map(([z, y]) => [-z, y])], len = [0]; for (let i = 1; i < S.length; i++) len.push(len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
    const f = (i, j) => { const u = i / nx, a = Math.min(1, Math.min(u, 1 - u) * 14), k = Math.pow(Math.sin(a * Math.PI / 2), 0.7), [z, y] = S[j]; return [[(u * 2 - 1) * hx, Y.top + 0.02 + k * y + (y > 0.3 ? 0.008 * Math.sin(u * 23) : 0), z], [u, len[j] / len[S.length - 1]]]; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < S.length - 1; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const [p, t] = f(i + a, j + b); P.push(...p); U.push(...t); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); B.add(M.zcloth, g); }
  // the vases at the corners with their flowers: outside the end flowers and a little behind their row (os1575, straight on: vases 3.17 m apart, twelve flowers of 0.24 m, 0.26 m from middle to middle, the cloth 2.94 m long between the vases)
  const vase = [[0.07, 0], [0.085, 0.02], [0.03, 0.07], [0.035, 0.1], [0.1, 0.18], [0.125, 0.28], [0.11, 0.38], [0.05, 0.46], [0.04, 0.5], [0.075, 0.55]].map(([a, b]) => new Vector2(a, b)), R = rng(12);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (w / 2 + o - 0.155), z = sz * (d / 2 + o - 0.16); B.add(M.repousse, new LatheGeometry(vase, 16).translate(x, Y.top, z)); { const L = { redglow: [], white: [], petalV: [], petalP: [], leafG: [] }, up = [0, 1, 0], leaf = (m, p, d, l, wd, n) => { const s = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], q = (t, e, h) => p.map((v, i) => v + d[i] * l * t + s[i] * wd * e + n[i] * l * h); L[m].push([q(0, 0, 0), q(0.5, 0.5, 0.08), q(1, 0, -0.06), q(0.5, -0.5, 0.08), n, [[0, 0], [1, 0], [1, 1], [0, 1]]]); }, nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((e) => e / l); };
      for (let i = 0; i < 34; i++) { const a = R() * 6.28, h = Math.pow(R(), 0.8), r = (0.03 + 0.12 * R()) * (1.15 - 0.55 * h), c = [x + Math.cos(a) * r, Y.top + 0.6 + h * 0.36, z + Math.sin(a) * r], o = nrm([Math.cos(a), 0.5 + h * 0.6, Math.sin(a)]), e = nrm([-Math.sin(a), 0, Math.cos(a)]), f = [o[1] * e[2] - o[2] * e[1], o[2] * e[0] - o[0] * e[2], o[0] * e[1] - o[1] * e[0]], m = ['redglow', 'white', 'petalV', 'petalP'][i % 4], n = m === 'redglow' ? 5 : 7, R0 = 0.022 + R() * 0.016; for (let q = 0; q < n * 2; q++) { const t = (q + (q >= n ? 0.5 : 0)) / n * 6.283, k = q >= n ? 0.9 : 0.35; leaf(m, c, nrm(e.map((v, w) => v * Math.cos(t) + f[w] * Math.sin(t) + o[w] * k)), R0, R0 * 0.75, nrm(o.map((v, w) => v - (e[w] * Math.cos(t) + f[w] * Math.sin(t)) * 0.4))); } }
      for (let i = 0; i < 46; i++) { const a = R() * 6.28, y = 0.56 + R() * 0.3, d = nrm([Math.cos(a), 0.15 + R() * 0.9 - (y < 0.62 ? 0.5 : 0), Math.sin(a)]); leaf('leafG', [x + Math.cos(a) * 0.03, Y.top + y, z + Math.sin(a) * 0.03], d, 0.09 + R() * 0.09, 0.018, nrm([Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4])); } void up;
      for (const [m, Q] of Object.entries(L)) if (Q.length) B.add(M[m], quads(Q)); } }
  // the framed prayer of visitation that hangs over the doors, tilted, on two fine chains (os1574)
  { const S = new Bag(), [fw, fh] = FRAME; S.add(M.dark, box(-fw / 2, fw / 2, -fh / 2, fh / 2, -0.025, 0.018)); S.add(M.zprayer, face(rect(-fw / 2, fw / 2, -fh / 2, fh / 2), [], { u0: -fw / 2, su: fw, v0: -fh / 2, sv: fh }).translate(0, 0, 0.0185)); for (const s of [-1, 1]) S.add(M.brass, box(s * 0.26 - 0.003, s * 0.26 + 0.003, fh / 2, fh / 2 + 0.22, -0.012, -0.006));
    for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateX(0.24).translate(0, Y.corn - 0.13, d / 2 + o + 0.1)); }
  const H = B.group(false); H.position.set(0, 0, Z.z); G.add(H); { const W = enamels(ctx, (w - 0.13 * 4) / 3, Y.p0, Z.z + d / 2 + 0.004); G.add(W); } return G;
}
