// The dome (photos c2015-dome, c2015-minaret, c2017-4, court2007; sizes PLAN.md#the-dome): an eight-sided base with
// arched panels of yellow star tile and square Kufic, a round drum with a band of lotus flowers and panels of roses, a ring of brick teeth, the
// full bulb 12.3 m across in rows of glazed-brick lozenges, a small green iron ring and the finial of brass balls with a
// green flag. The light metal frame of 1952 carries it.
import { CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { DOME, ROOF } from './plan.js';
import { domeFlag } from '../../lib/flags.js';
import { SHRINE_FLAG } from './flags.js';
import { shared } from './context.js';
import { DRUM } from './drum-sheet.js';
import { FACE } from './octagon-sheet.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/dome', name: { fa: 'گنبد', en: 'The dome' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 12.3, d: 12.3, h: 22 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-dome', 'places/alaeddin-hossein-shrine/NOTES.md#dome'],
  budget: { tris: 40000 },
};
// the bulb's profile [radius, height]: its outline on court2007, c2015-minaret and c2015-dome (480 points) solved together with the three cameras,
// 0.4 to 0.8 px off in the middle: widest low, at 21.6 m, then long shoulders, nearly straight from 24 m up to the point (NOTES.md#dome)
// (pass 29: the foot is lower than that by 0.35 m: bl07 and court2007 agree on it, tip and widest line stay, NOTES.md P29-9)
const PROF = [[4.95, 18.31], [5.55, 19.13], [5.83, 19.91], [5.99, 20.8], [6.03, 21.8], [5.88, 22.8], [5.45, 24.0], [4.77, 25.4], [3.96, 26.8], [3.04, 28.2], [2.04, 29.4], [1.03, 30.4], [0.02, 31.1]];
function smooth(P, n) { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); O.push([Math.max(0.01, f(0)), f(1)]); } } O.push(P[P.length - 1]); return O; }

export function build(ctx) {
  const { M } = shared(ctx), D = DOME, B = new Bag('dome'), a = D.oct, f = D.octF, dn = D.octDown, y0 = ROOF - 0.1 + dn, y1 = D.yOct + dn, c = Math.SQRT1_2, side = (a - f) * Math.SQRT2 / 2;
  // the eight-sided base: four long sides (7 m) with three panels, four short ones (3.4 m) with one
  for (let i = 0; i < 4; i++) for (const long of [true, false]) {
    const w = long ? f : side, r = long ? a : (a + f) * c, ang = i * Math.PI / 2 + (long ? 0 : Math.PI / 4), put = (m, g) => B.add(m, g.rotateY(ang).translate(Math.sin(ang) * r, -dn, Math.cos(ang) * r));
    const o = long ? [FACE.win] : [], A = FACE.arch, pan = long ? [-FACE.field[0], FACE.field[0]] : [0];
    const uv = { u0: -w, su: 2 * w, v0: FACE.y0, sv: FACE.h }, mat = long ? M.octLong : M.octShort; put(mat, face([[-w, y0], [w, y0], [w, y1], [-w, y1]], o.map((q) => arch(q)), uv)); for (const q of o) { put(M.dark, face(arch(q)).translate(0, 0, -0.4)); put(M.brick, reveal(arch(q), 0, -0.4)); put(M.octMold, moulding(arch(q), 0.1, 0.05)); }
    for (const x of pan) put(M.octMold, moulding(arch(long ? { ...A, x } : { x, w: 2.1, y0: 12.0, spring: 13.62, apex: 14.42 }), 0.075, 0.07));
    put(M.octMold, box(-w, w, 14.66, 14.78, 0, 0.1)); put(M.octMold, box(-w, w, y1 - 0.12, y1, 0, 0.12)); for (const x of long ? FACE.posts : [w - 0.3]) for (const s of [-1, 1]) { const g = box(-0.045, 0.045, y0, x > 1.4 || !long ? y1 - 0.12 : 14.66, 0, 0.07); put(M.octMold, g.translate(s * x, 0, 0)); }   // posts of brick; the corners themselves are tiled (c2015-minaret)
    put(M.tin, quads([[[-w - 0.15, y1 + 0.02, 0.32], [w + 0.15, y1 + 0.02, 0.32], [w - 0.4, y1 + 0.34, -1.1], [-w + 0.4, y1 + 0.34, -1.1], [0, 0.95, 0.3], [[0, 0], [1, 0], [1, 1], [0, 1]]]]));
  }
  const lathe = (p, n = 72) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n), round = (m, p, u, v0, vs, B) => { const g = lathe(p), k = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < k.count; i++) k.setXY(i, k.getX(i) * u, (q.getY(i) - v0) * vs); B.add(m, g); };
  // the drum: panels below, the flowered band over them, teeth, a check ring
  const U = new Bag('dome'); round(M.drum, [[4.62, 15.4], [4.6, 17.78]], DRUM.n, 15.4, 1 / 2.38, U); U.add(M.mold, lathe([[4.62, 17.74], [4.74, 17.8], [4.74, 17.9], [4.66, 17.94]]));
  // the gallery under the bulb (c2015-dome at 4966 px): two rows of small yellow piers with pointed heads, half a step apart, the upper row longer and leaning out, near-black hollows between, grey-green edges
  U.add(M.dark, lathe([[4.6, 17.9], [4.62, 18.08], [4.78, 18.44]])); { const n = 144, th = Math.PI * 2 / n; for (const [y0, y1, r0, r1, w, d, o, m] of [[17.93, 18.12, 4.68, 4.72, 0.066, 0.1, 0, 0.055], [18.08, 18.4, 4.76, 4.94, 0.064, 0.14, 0.5, 0.075]]) for (let i = 0; i < n; i++) { const a = (i + o) * th, R = (y) => r0 + (r1 - r0) * (y - y0) / (y1 - y0), p = (x, y, e = 0) => [x, y, R(y) - e], h = y1 - m, l = Math.hypot(w, m), put = (mt, q) => U.add(mt, quads(q).rotateY(a)), uv = [[0, 0], [w * 2, 0], [w * 2, h - y0], [0, h - y0]];
    put(M.toothTile, [[p(-w, y0), p(w, y0), p(w, h), p(-w, h), [0, -0.3, 0.95], uv], [p(-w, h), p(w, h), p(0, y1), p(0, y1), [0, -0.3, 0.95], uv]]); put(M.toothEdge, [[p(w, y0), p(w, y0, d), p(w, h, d), p(w, h), [1, 0, 0], uv], [p(-w, y0, d), p(-w, y0), p(-w, h), p(-w, h, d), [-1, 0, 0], uv], [p(w, h), p(w, h, d), p(0, y1, d), p(0, y1), [m / l, w / l, 0], uv], [p(0, y1), p(0, y1, d), p(-w, h, d), p(-w, h), [-m / l, w / l, 0], uv]]); } }
  U.add(M.mold, lathe([[4.8, 18.38], [4.98, 18.39], [5.0, 18.43], [4.96, 18.45]], 96));
  // the ledge: turquoise rolls with a chequered band and a twisted cord between them, the lowest thirteen courses of the bulb's own drawing
  const LS = [[4.94, 18.44], [5.0, 18.46], [5.02, 18.5], [5.0, 18.53], [5.0, 18.64], [5.03, 18.67], [5.02, 18.71], [4.98, 18.74], [4.9, 18.77]]; { const g = lathe(LS, 96), k = g.attributes.uv; let q = [0]; for (let i = 1; i < LS.length; i++) q.push(q[i - 1] + Math.hypot(LS[i][0] - LS[i - 1][0], LS[i][1] - LS[i - 1][1])); for (let i = 0; i < k.count; i++) k.setY(i, 0.002 + q[i % LS.length] / q[q.length - 1] * 13 / 418); U.add(M.dome, g); }
  for (const [m, L] of U.m) for (const g of L) B.add(m, g.translate(0, -D.ringDown, 0));   // measured 0.35 m lower than drawn here (P29-9)
  // the bulb, its texture running with the length of the curve
  const S = smooth(PROF, 5), len = [0]; for (let i = 1; i < S.length; i++) len.push(len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const g = lathe(S, 96), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, (13 + 405 * len[i % S.length] / len[len.length - 1]) / 418); const bulb = new Mesh(g, M.dome); bulb.castShadow = bulb.receiveShadow = true; bulb.name = 'bulb';
  // the ring, the finial, the flag
  B.add(M.green2, new TorusGeometry(0.72, 0.025, 6, 32).rotateX(Math.PI / 2).translate(0, 31.25, 0)); B.add(M.green2, new TorusGeometry(0.74, 0.02, 6, 32).rotateX(Math.PI / 2).translate(0, 31.62, 0)); for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; B.add(M.green2, box(-0.02, 0.02, 31.2, 31.24, 0.08, 0.72).rotateY(t)); if (i % 3 === 0) B.add(M.green2, new CylinderGeometry(0.012, 0.012, 0.4, 5).translate(Math.sin(t) * 0.73, 31.43, Math.cos(t) * 0.73)); }
  B.add(M.brass, new CylinderGeometry(0.035, 0.05, 2.9, 8).translate(0, 32.5, 0)); for (const [r, y] of [[0.24, 31.45], [0.2, 32.05], [0.16, 32.6], [0.12, 33.05]]) B.add(M.brass, new SphereGeometry(r, 14, 10).translate(0, y, 0)); B.add(M.brass, new SphereGeometry(0.26, 14, 8).scale(1, 0.55, 1).translate(0, 33.55, 0)); B.add(M.greenLamp, new SphereGeometry(0.1, 10, 8).translate(0.2, 33.85, 0.1));
  const G = new Group(); G.name = 'dome'; G.add(bulb, B.group());
  // the green flag flies from its own thin pole beside the finial, out of the little gallery (c2017-4, bl07); its light hem, the shrine's own sign and the first words of the line under it: flags.js (5104-1, 4635-1, 147-1)
  const flag = domeFlag(ctx, { design: SHRINE_FLAG, w: 2.3, h: 1.75, at: [[0.42, 31.22, 0.1]], mast: { h: 3.9, kind: 'steel', r: 0.028, top: 0.018, finial: 'ball', base: false, rope: false } }); G.add(flag);
  return G;
}
