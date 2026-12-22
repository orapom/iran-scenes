// The khatam room (green-palace-051, 096, 098, 100, 105, 147, 160): 5.1 x 7.5 m in the south-west garden corner, open to the mirror hall: a dado in khatam, tall panels worked like carpets
// between cream strips, blue velvet under khatam pelmets, a blue and white plaster frieze, a bronze chandelier of winged figures, a white fireplace with rose tiles, khatam furniture on a dark carpet.
// Never photographed, so plain: the mirror hall's wall between the door and the entrance corner. The door beside the fireplace is shut; the draped niche on its other side is shallow.
import { whole } from '../../slices.js';
import { Group } from 'three';
import { bench, meshes, meshSteps, put } from '../../white-palace/rooms/props/kit.js';
import { rug, lay } from '../../white-palace/rooms/props/carpets.js';
import { env, goods, goodPaints } from './materials.js';
import { KH as R, KH_WIN as W, KH_NICHE, KH_DOOR, KH_HEARTH, KH_PANELS as PN, KH_PIECES, SIDE_DOORS as SD } from './plan.js';
import { ring, rect } from './kit.js';
import { leaf, casing } from './white-door.js';
import { khatam, khatamAtlasSteps, kcell, krun, kuv } from './khatam-inlay.js';
import { panel, panelMat, panelTextureSteps } from './khatam-panels.js';
import { drapery } from './khatam-drapery.js';
import { bronzeLustre } from './khatam-lustre.js';
import { ceiling } from './khatam-ceiling.js';
import { DRAW } from './khatam-furniture.js';

export const meta = {
  id: 'saadabad-palace/green-palace-khatam-room', name: { fa: 'اتاق خاتم کاخ سبز', en: 'Green Palace: khatam room' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 5.12, d: 7.47, h: 5.72 },
  sources: ['places/saadabad-palace/NOTES.md#green-palace-rooms', 'places/saadabad-palace/refs/green-palace (051, 096, 098, 100, 105, 147, 160)'], budget: { tris: 260000 },
};
const CREAM = 0xcfc8ae, X = R.lamp;
let E_ = null; export const khEnv = () => E_ ||= env({ box: [R.x0, 0, R.z0, R.x1, R.ceil, R.z1], amb: 0xf2ead8, ambK: 0.31, dayAmb: 0.1, wall: 0x9a8a68, ceil: 0xd4d3cc, lamps: [[X[0], X[1] + 0.35, X[2], 14.5]], days: [[W.garden, 1.8, R.z0 + 0.7, 3.2], [R.x1 - 0.6, 1.9, W.side[0], 0.8], [R.x1 - 0.6, 1.9, W.side[1], 0.8]] });
export const halos = () => [[X[0], X[1] + 0.35, X[2], 2.6]];
// the dado: a skirting, square star fields under long cartouches, toothed rails between (051, 096)
function dado(B, at, u0, u1) { if (u1 - u0 < 0.12) return; const S = B.khatam.paint(0xffffff), h = R.dado, n = Math.max(1, Math.round((u1 - u0) / 0.42)), w = (u1 - u0) / n; S.slab(at, u0, u1, 0, h, 0, 0.018); const uv = kuv('plain'); S.quad(at(u0, 0, 0.019), at(u1, 0, 0.019), at(u1, h, 0.019), at(u0, h, 0.019), uv); for (let i = 0; i < n; i++) { const a = u0 + i * w + 0.028, b = u0 + (i + 1) * w - 0.028; kcell(S, at, 'square', a, b, 0.14, 0.55, 0.03); kcell(S, at, 'long', a, b, 0.615, 0.815, 0.03); }
  for (const v of [0.585, 0.845, 0.11]) krun(S, at, 'teeth', u0, v, u1, v, 0.022, 0.352, 0.04); for (let i = 0; i <= n; i++) krun(S, at, 'teeth', u0 + i * w, 0.12, u0 + i * w, 0.84, 0.018, 0.29, 0.034); krun(S, at, 'band', u0, 0.05, u1, 0.05, 0.085, 0.68, 0.045); krun(S, at, 'band', u0, h - 0.045, u1, h - 0.045, 0.055, 0.44, 0.05); S.slab(at, u0, u1, h - 0.018, h, 0, 0.066); krun(S, (u, v, d) => at(u, v, d + 0.066), 'teeth', u0, h - 0.009, u1, h - 0.009, 0.018, 0.29, 0.001); }
// the white fireplace, roses on its tiles, a wreath on its frieze (100)
function fireplace(B, at) { const S = B.paint, a = 0.74, h = 1.18, d = 0.26, G = (u, v, r, dir, t0, w = 0.012) => { const P = Array.from({ length: 11 }, (_, i) => { const t = i / 10, e = t0 + dir * t * 5.4, q = r * (1 - t * 0.75); return at(u + Math.cos(e) * q, v + Math.sin(e) * q, d + 0.012); }); S.tube(P, P.map((_, i) => w * (1 - i * 0.06)), 5); }; S.paint(0xcfd2cd); for (const s of [-1, 1]) { S.slab(at, Math.min(s * 0.56, s * a), Math.max(s * 0.56, s * a), 0, h - 0.24, 0, d); S.tube([at(s * 0.65, h - 0.2, d + 0.03), at(s * 0.65, h - 0.34, d + 0.05), at(s * 0.65, h - 0.5, d + 0.02)], [0.07, 0.055, 0.025], 10); S.slab(at, Math.min(s * 0.54, s * (a + 0.02)), Math.max(s * 0.54, s * (a + 0.02)), 0, 0.12, 0, d + 0.02); G(s * 0.65, 0.48, 0.055, s, 1.2); G(s * 0.65, 0.3, 0.045, -s, 1.2); }
  S.slab(at, -a, a, h - 0.25, h - 0.06, 0, d + 0.01); for (const s of [-1, 1]) { G(s * 0.1, h - 0.15, 0.05, s, 0.4); G(s * 0.24, h - 0.155, 0.045, -s, 2.2); G(s * 0.38, h - 0.15, 0.04, s, 0.6, 0.009); } S.slab(at, -a - 0.03, a + 0.03, h - 0.06, h - 0.03, 0, d + 0.05); S.slab(at, -a - 0.07, a + 0.07, h - 0.03, h, 0, d + 0.1); B.khatam.paint(0xffffff).slab(at, -a - 0.05, a + 0.05, h, h + 0.03, 0, d + 0.06); krun(B.khatam, (u, v, e) => at(u, v, d + 0.06 + e), 'teeth', -a - 0.05, h + 0.015, a + 0.05, h + 0.015, 0.03, 0.48, 0.002);
  const q = d - 0.05, tile = (u0, u1, v0, v1) => { S.paint(0xd0cfc2).quad(at(u0, v0, q), at(u1, v0, q), at(u1, v1, q), at(u0, v1, q)); const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, L = B.lacquer; L.paint(0x3f6a3e); for (const t of [0.5, 2.5, 4.3]) L.tri(at(cu, cv, q + 0.003), at(cu + Math.cos(t - 0.35) * 0.075, cv + Math.sin(t - 0.35) * 0.075, q + 0.003), at(cu + Math.cos(t + 0.35) * 0.075, cv + Math.sin(t + 0.35) * 0.075, q + 0.003)); for (const [k, hex] of [[1, 0xb84a66], [0.7, 0xd0788a], [0.38, 0x9c2c48]]) { L.paint(hex); for (let i = 0; i < 10; i++) { const r = (j) => 0.052 * k * (j % 2 ? 1 : 0.84), t = i * 0.62832, e = t + 0.62832; L.tri(at(cu, cv, q + 0.006 - k * 0.002), at(cu + Math.cos(t) * r(i), cv + Math.sin(t) * r(i), q + 0.006 - k * 0.002), at(cu + Math.cos(e) * r(i + 1), cv + Math.sin(e) * r(i + 1), q + 0.006 - k * 0.002)); } } };
  for (let i = 0; i < 7; i++) tile(-0.56 + i * 0.16, -0.56 + (i + 1) * 0.16, 0.76, 0.93); for (const s of [-1, 1]) for (let j = 0; j < 5; j++) tile(s > 0 ? 0.4 : -0.56, s > 0 ? 0.56 : -0.4, j * 0.152, (j + 1) * 0.152);
  // the opening, closed by a khatam screen as in 100
  S.paint(0x17120f).quad(at(-0.4, 0, 0.06), at(0.4, 0, 0.06), at(0.4, 0.76, 0.06), at(-0.4, 0.76, 0.06)); S.ao = 0.5; for (const s of [-1, 1]) S.quad(at(s * 0.4, 0, s > 0 ? q : 0), at(s * 0.4, 0, s > 0 ? 0 : q), at(s * 0.4, 0.76, s > 0 ? 0 : q), at(s * 0.4, 0.76, s > 0 ? q : 0)); S.ao = 1; const K = B.khatam.paint(0xffffff), o = (u, v, e) => at(u, v, d + 0.04 + e); K.slab(o, -0.36, 0.36, 0.05, 0.66, 0, 0.02); kcell(K, (u, v, e) => o(u, v, e + 0.02), 'drawer', -0.34, 0.34, 0.07, 0.64, 0.004); for (const [p, r, s, t] of [[-0.37, 0.05, -0.37, 0.67], [0.37, 0.05, 0.37, 0.67], [-0.37, 0.66, 0.37, 0.66]]) krun(K, o, 'teeth', p, r, s, t, 0.03, 0.42, 0.03);
  B.marble.paint(0xa9a69c).slab(at, -0.85, 0.85, 0, 0.02, d, d + 0.34); }

export function* steps() {
  yield* goodPaints('khatam'); yield* khatamAtlasSteps(); yield* panelTextureSteps();
  const E = khEnv(), M = goods(E, { carpet: rug('khatam') }), B = bench(), S = B.paint; yield; M.khatam = khatam(E); yield; M.panels = panelMat(E);
  const V = [R.p0, R.p1], walls = [
    { at: (u, v, d) => [u, v, R.z0 + d], a: R.x0, b: R.x1, ry: 0, pos: (u) => [u, R.z0], holes: [{ c: W.garden, w: W.half, h: W.top, kind: 'win', tied: true }], panels: PN.garden.map(([p, q], i) => [p, q, 'gold', i ? 0xb9b49c : 0xffffff]) },
    { at: (u, v, d) => [R.x1 - d, v, u], a: R.z0, b: R.z1, ry: -Math.PI / 2, pos: (u) => [R.x1, u], holes: W.side.map((c, i) => ({ c, w: W.half, h: W.top, kind: 'win', gap: i ? 0.045 : 0.025 })), panels: PN.side.map(([p, q], i) => [p, q, ['chain', 'ochre', 'olive'][i]]) },
    { at: (u, v, d) => [-u, v, R.z1 - d], a: -R.x1, b: -R.x0, ry: Math.PI, pos: (u) => [-u, R.z1], holes: [{ c: -KH_NICHE, w: 0.68, h: 3.4, kind: 'niche', tied: true }, { c: -KH_DOOR.c, w: KH_DOOR.w / 2, h: KH_DOOR.h, kind: 'shut', tied: true, pel: 0.76 }], panels: [[-PN.hearth[1], -PN.hearth[0], 'vases', 0xffffff, 1.32]] },
    { at: (u, v, d) => [R.x0 + d, v, -u], a: -R.z1, b: -R.z0, ry: Math.PI / 2, pos: (u) => [R.x0, -u], holes: [{ c: -SD.a, w: SD.w / 2, h: SD.h, kind: 'open', tied: true }], panels: PN.hall.map(([p, q], i) => [-q, -p, ['column', 'wide', 'chain'][i]]) },
  ];
  for (const { at, a, b, ry, pos, holes, panels } of walls) { yield; let u = a; const T = R.corn + 0.1; for (const h of holes) { yield; S.paint(CREAM); yield; S.pane(at, u, h.c - h.w, 0, T, 0); yield; S.pane(at, h.c - h.w, h.c + h.w, h.h, T, 0); yield; dado(B, at, u, h.c - h.w - 0.1); yield; u = h.c + h.w; } yield; S.paint(CREAM).pane(at, u, b, 0, T, 0);
    yield; if (ry !== Math.PI) dado(B, at, u + 0.1, b); else dado(B, at, u + 0.1, b - 0.01);
    for (const [p, q, k, hex, v0] of panels) { yield; yield; panel(B, at, k, p, q, v0 || V[0], V[1], hex); for (const s of [p - 0.05, q + 0.05]) { yield; S.paint(0xddd6bf).slab(at, s - 0.008, s + 0.008, R.dado, R.corn - 0.03, 0, 0.012); } }
    for (const h of holes) { yield; const [px, pz] = pos(h.c), pel = h.pel || R.pel, w = h.w, D = h.kind === 'niche' ? 0.3 : 0.32;
      // the empty field over every pelmet: cream in a thin frame of khatam and blue (051)
      const fr = rect(h.c - pel + 0.07, h.c + pel - 0.07, R.head + 0.19, R.p1); yield; ring(B.wood.paint(0x5a4024), at, fr, 0, 0.014, 0.022); yield; ring(S.paint(0x6f8494), at, fr, 0.014, 0.03, 0.014, { side: false }); yield; ring(B.wood.paint(0x7a5a34), at, fr, 0.03, 0.04, 0.016);
      yield; if (h.kind === 'win' || h.kind === 'niche') { S.paint(0xc9c3ae); S.ao = 0.8; for (const s of [-1, 1]) S.quad(at(h.c + s * w, 0, s > 0 ? 0 : -D), at(h.c + s * w, 0, s > 0 ? -D : 0), at(h.c + s * w, h.h, s > 0 ? -D : 0), at(h.c + s * w, h.h, s > 0 ? 0 : -D)); S.quad(at(h.c - w, h.h, -D), at(h.c + w, h.h, -D), at(h.c + w, h.h, 0), at(h.c - w, h.h, 0)); S.ao = 1; }
      yield; if (h.kind === 'win') { B.glow.wash = 1.1; B.glow.paint(0xd4d4cc).quad(at(h.c - w, 0.02, -D + 0.06), at(h.c + w, 0.02, -D + 0.06), at(h.c + w, h.h, -D + 0.06), at(h.c - w, h.h, -D + 0.06), [[-w, 0], [w, 0], [w, 3], [-w, 3]]); B.glow.wash = 1; }
      yield; if (h.kind === 'niche') { S.paint(CREAM).pane(at, h.c - w, h.c + w, 0, h.h, -D); dado(B, (q, v, d) => at(q, v, d - D), h.c - w, h.c + w); }
      yield; if (h.kind === 'shut') { casing(B, (q, v, d) => at(q + h.c, v, d), w * 2, h.h, { cw: 0.1, T: 0.1 }); for (const k of [-1, 1]) { const p = at(h.c + k * w, 0, -0.06); put(B, ...p, ry + (k > 0 ? Math.PI : 0), (Q) => leaf(Q, w - 0.004, h.h - 0.01)); } }
      yield; if (h.kind === 'open') casing(B, (q, v, d) => at(q + h.c, v, d), w * 2, h.h, { cw: 0.09 });
      yield; put(B, px, 0, pz, ry, (Q) => drapery(Q, { w: pel, tied: h.tied, gap: h.gap })); } }
  yield; put(B, KH_HEARTH, 0, R.z1, Math.PI, (Q) => fireplace(Q, (u, v, d) => [u, v, d]));
  yield; ceiling(B); yield; put(B, ...X, 0.2, (Q) => bronzeLustre(Q, R.ceil - X[1]));
  // floor: boards round the carpet
  yield; B.parquet.paint(0x9c6a3a).quad([R.x0, 0, R.z1], [R.x1 + 0.3, 0, R.z1], [R.x1 + 0.3, 0, R.z0 - 0.3], [R.x0, 0, R.z0 - 0.3], [[R.x0, R.z1], [R.x1 + 0.3, R.z1], [R.x1 + 0.3, R.z0 - 0.3], [R.x0, R.z0 - 0.3]]); yield; S.paint(0x8a7a5c).quad([R.x0, 0.004, R.z1 + 0.3], [R.x1, 0.004, R.z1 + 0.3], [R.x1, 0.004, R.z1], [R.x0, 0.004, R.z1]); yield; lay(B, 'khatam', (R.x0 + R.x1) / 2, (R.z0 + R.z1) / 2 - 0.05);
  for (const [k, x, z, t] of KH_PIECES) { yield; put(B, x, 0.014, z, t, DRAW[k]); }
  const g = new Group(); g.name = 'green-palace-khatam-room'; g.add(...(yield* meshSteps(B, M, 'gp-khatam'))); return g;
}
export const room = () => whole(steps());
export function build() { return room(); }
