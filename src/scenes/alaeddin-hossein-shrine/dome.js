// The dome (photos c2015-dome, c2015-minaret, c2017-4, court2007; sizes PLAN.md#the-dome): an eight-sided base with
// arched panels of yellow star tile and square Kufic, a round drum with a band of lotus flowers and panels of roses, a ring of brick teeth, the
// full bulb 12.3 m across in rows of glazed-brick lozenges, a small green iron ring and the finial of brass balls with a
// green flag. The light metal frame of 1952 carries it.
import { CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, PlaneGeometry, SphereGeometry, TorusGeometry, Vector2, DoubleSide } from 'three';
import { DOME, ROOF } from './plan.js';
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
// the bulb's profile [radius, height], read off photo court2007 with its solved camera
const PROF = [[4.7, 18.55], [5.05, 19.2], [5.5, 20.1], [5.88, 21.0], [6.09, 21.8], [6.13, 22.4], [6.05, 23.1], [5.82, 23.8], [5.5, 24.5], [5.1, 25.3], [4.55, 26.3], [3.95, 27.25], [3.3, 28.15], [2.55, 29.05], [1.85, 29.75], [1.15, 30.38], [0.5, 30.85], [0.02, 31.1]];
function smooth(P, n) { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); O.push([Math.max(0.01, f(0)), f(1)]); } } O.push(P[P.length - 1]); return O; }

export function build(ctx) {
  const { M } = shared(ctx), D = DOME, B = new Bag('dome'), a = D.oct, f = D.octF, y0 = ROOF - 0.1, y1 = D.yOct, c = Math.SQRT1_2, side = (a - f) * Math.SQRT2 / 2;
  // the eight-sided base: four long sides (7 m) with three panels, four short ones (3.4 m) with one
  for (let i = 0; i < 4; i++) for (const long of [true, false]) {
    const w = long ? f : side, r = long ? a : (a + f) * c, ang = i * Math.PI / 2 + (long ? 0 : Math.PI / 4), put = (m, g) => B.add(m, g.rotateY(ang).translate(Math.sin(ang) * r, 0, Math.cos(ang) * r));
    const o = long ? [FACE.win] : [], A = FACE.arch, pan = long ? [-FACE.field[0], FACE.field[0]] : [0];
    const uv = { u0: -w, su: 2 * w, v0: FACE.y0, sv: FACE.h }, mat = long ? M.octLong : M.octShort; put(mat, face([[-w, y0], [w, y0], [w, y1], [-w, y1]], o.map((q) => arch(q)), uv)); for (const q of o) { put(M.dark, face(arch(q)).translate(0, 0, -0.4)); put(M.brick, reveal(arch(q), 0, -0.4)); put(M.octMold, moulding(arch(q), 0.1, 0.05)); }
    for (const x of pan) put(M.octMold, moulding(arch(long ? { ...A, x } : { x, w: 2.1, y0: 12.0, spring: 13.62, apex: 14.42 }), 0.075, 0.07));
    put(M.octMold, box(-w, w, 14.66, 14.78, 0, 0.1)); put(M.octMold, box(-w, w, y1 - 0.12, y1, 0, 0.12)); for (const x of long ? FACE.posts : [w - 0.3]) for (const s of [-1, 1]) { const g = box(-0.045, 0.045, y0, x > 1.4 || !long ? y1 - 0.12 : 14.66, 0, 0.07); put(M.octMold, g.translate(s * x, 0, 0)); }   // posts of brick; the corners themselves are tiled (c2015-minaret)
    put(M.tin, quads([[[-w - 0.15, y1 + 0.02, 0.32], [w + 0.15, y1 + 0.02, 0.32], [w * 0.8, y1 + 0.34, -1.1], [-w * 0.8, y1 + 0.34, -1.1], [0, 0.95, 0.3], [[0, 0], [1, 0], [1, 1], [0, 1]]]]));
  }
  const lathe = (p, n = 72) => new LatheGeometry(p.map(([r, y]) => new Vector2(r, y)), n), round = (m, p, u, v0, vs) => { const g = lathe(p), k = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < k.count; i++) k.setXY(i, k.getX(i) * u, (q.getY(i) - v0) * vs); B.add(m, g); };
  // the drum: panels below, the flowered band over them, teeth, a check ring
  round(M.drum, [[4.62, 15.4], [4.6, 17.78]], DRUM.n, 15.4, 1 / 2.38); B.add(M.mold, lathe([[4.62, 17.74], [4.74, 17.8], [4.74, 17.9], [4.66, 17.94]]));
  B.add(M.dark, lathe([[4.62, 17.9], [4.62, 18.4]])); // a small arcade under the bulb (c2015-minaret): close tongues of yellow tile with round feet, the shadow between them, a plain ledge over it
  { const n = 104, w = 0.105, F = [[-w, 18.3], [-w, 18.02]]; for (let i = 1; i < 6; i++) { const t = Math.PI * i / 6; F.push([-Math.cos(t) * w, 18.02 - Math.sin(t) * w]); } F.push([w, 18.02], [w, 18.3]); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2, put = (g) => B.add(M.toothTile, g.rotateY(t).translate(Math.sin(t) * 4.6, 0, Math.cos(t) * 4.6)); put(face(F).translate(0, 0, 0.17)); put(quads(F.slice(0, -1).map((p, j) => { const q = F[j + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [[...p, 0], [...q, 0], [...q, 0.17], [...p, 0.17], [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, 0], [[0, 0], [l, 0], [l, 0.17], [0, 0.17]]]; }))); } round(M.toothTile, [[4.66, 18.29], [4.79, 18.3], [4.82, 18.4], [4.74, 18.42]], 40, 18.29, 4); }
  round(M.check, [[4.72, 18.38], [4.86, 18.42], [4.86, 18.6], [4.78, 18.62]], 40, 18.38, 4);
  // the bulb, its texture running with the length of the curve
  const S = smooth(PROF, 5), len = [0]; for (let i = 1; i < S.length; i++) len.push(len[i - 1] + Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]));
  const g = lathe(S, 96), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, len[i % S.length] / len[len.length - 1]); const bulb = new Mesh(g, M.dome); bulb.castShadow = bulb.receiveShadow = true; bulb.name = 'bulb';
  // the ring, the finial, the flag
  B.add(M.green2, new TorusGeometry(0.72, 0.025, 6, 32).rotateX(Math.PI / 2).translate(0, 31.25, 0)); B.add(M.green2, new TorusGeometry(0.74, 0.02, 6, 32).rotateX(Math.PI / 2).translate(0, 31.62, 0)); for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; B.add(M.green2, box(-0.02, 0.02, 31.2, 31.24, 0.08, 0.72).rotateY(t)); if (i % 3 === 0) B.add(M.green2, new CylinderGeometry(0.012, 0.012, 0.4, 5).translate(Math.sin(t) * 0.73, 31.43, Math.cos(t) * 0.73)); }
  B.add(M.brass, new CylinderGeometry(0.035, 0.05, 2.9, 8).translate(0, 32.5, 0)); for (const [r, y] of [[0.24, 31.45], [0.2, 32.05], [0.16, 32.6], [0.12, 33.05]]) B.add(M.brass, new SphereGeometry(r, 14, 10).translate(0, y, 0)); B.add(M.brass, new SphereGeometry(0.26, 14, 8).scale(1, 0.55, 1).translate(0, 33.55, 0)); B.add(M.greenLamp, new SphereGeometry(0.1, 10, 8).translate(0.2, 33.85, 0.1));
  const G = new Group(); G.name = 'dome'; G.add(bulb, B.group());
  B.m.clear(); const flag = new PlaneGeometry(1.25, 0.8, 14, 4).translate(0.66, 0, 0), base = flag.attributes.position.array.slice(), fm = new Mesh(flag, new MeshStandardMaterial({ color: '#137a48', roughness: 0.8, side: DoubleSide })); fm.position.set(0, 33.55, 0); fm.rotation.y = -0.5; fm.name = 'flag'; G.add(fm); fm.castShadow = true;
  const wave = (t) => { const p = flag.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 5 - t * 5) * 0.1 * x); p.setY(i, base[i * 3 + 1] - x * x * 0.12); } p.needsUpdate = true; }; wave(0); flag.computeVertexNormals();
  G.userData.update = (t) => { if (!ctx.STILL) wave(t); };
  return G;
}
