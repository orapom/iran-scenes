// The front: 28 m between the two minarets, the great iwan in the middle and two bays of arches either side in two
// storeys, the three inscription panels, the wide tin eave, and what stands behind the arches: the great iwan's recess
// with its marble doorway and gold doors, the porch on the ground floor, the galleries over it. Photos c2017-1 (every
// field), c2015-masjed, bl09, bl20, nd25 (by night), ts03 (the doors); sizes in PLAN.md#the-front.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { FRONT, PORTICO } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, at, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { edge, eave, gallery, gate, hline, line, rail } from './facade.js';
import { BANDS } from './sheets.js';
import { vault } from './inner-kit.js';
import { crossArch, fit } from './porticos-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/front', name: { fa: 'نمای جنوبی و ایوان', en: 'The front and its iwan' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 28, d: 7.5, h: 12.7 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#the-front', 'places/alaeddin-hossein-shrine/NOTES.md#front'],
  budget: { tris: 90000 },
};

function half(M) {   // the right half, face at z = 0
  const B = new Bag('front-half'), F = FRONT, T = F.wall, I = F.iwan, t = F.tile0, uv = { su: 13.05, sv: 12 };
  const iw = arch({ x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex }, 16), n = iw.length, right = iw.slice((n - 1) / 2);   // apex → right jamb → foot
  const ups = F.bays.map((x) => ({ x, w: F.bw, ...F.up, rail: F.rail })), lows = F.bays.map((x) => ({ x, w: F.bw, ...F.low, y0: 0.02 }));
  const cut = (L, y0, y1) => L.map((o) => arch(o));
  B.add(M.front, face([[0, F.top], ...right, [13.05, 0], [13.05, F.top]], [...cut(ups), ...cut(lows)], uv));
  B.add(M.brick, box(13.05, 14, 0, F.top, -T, 0));
  for (const o of [...ups, ...lows]) { B.add(M.brick, reveal(arch(o), 0, -T, o.y0 > 1)); edge(B, M, o); }
  // the plinth of pale marble, a hand proud of the tile
  for (const [a, b] of [[I.hw + 0.02, F.bays[0] - 1.34], [F.bays[0] + 1.34, F.bays[1] - 1.34], [F.bays[1] + 1.34, 13.4]]) { B.add(M.plinth, box(a, b, 0, t - 0.06, -T, 0.09)); B.add(M.plinth, box(a - 0.02, b + 0.02, t - 0.06, t, -0.1, 0.12)); }
  // raised brick lines: beside every strip, over and under the panels
  for (const x of [2.5, 3.34, 6.15, 7.28, 10.1, 11.04, 12.22]) line(B, M, x, x + 0.1, t, 10.12);
  hline(B, M, 0, 13.1, 10.08, 10.22, 0.09); hline(B, M, 0, 13.1, 11.2, 11.36, 0.09);
  for (const o of ups) { const a = o.x - 1.36, b = o.x + 1.36; hline(B, M, a, b, 6.06, 6.18, 0.1); hline(B, M, a, b, 5.34, 5.44, 0.07); B.add(M.plinth, box(a, b, 6.14, 6.2, -T, 0.1)); }
  hline(B, M, 11.14, 12.22, 9.0, 9.08); hline(B, M, 11.14, 12.22, 6.06, 6.18); hline(B, M, 11.14, 12.22, 5.36, 5.46); hline(B, M, 11.14, 12.22, 4.16, 4.26);
  // the galleries upstairs, lit green by night
  for (const o of ups) gallery(B, M, o, M.green, T);
  // globes in the lower arches
  for (const o of lows) { B.add(M.globe, new SphereGeometry(0.13, 12, 8).translate(o.x, 4.35, -0.45)); B.add(M.dark, new CylinderGeometry(0.008, 0.008, 0.5, 4).translate(o.x, 4.75, -0.45)); }
  // the porch (bl14, ls27, bl09): two vaulted bays of turquoise tile with yellow suns, grey scroll walls over the stone dado, a
  // cross arch edged with a tiled rope between them, a great medallion on the end wall; at the back a small door, and the
  // open arch into the side portico (porticos.js)
  const zb = PORTICO.z0 - F.z, xe = PORTICO.x1, dw = { x: F.bays[0], w: 1.15, y0: 0.02, spring: 1.75, apex: 2.45 }, dw2 = { x: 11.0, w: 2.5, y0: 0.02, spring: 3.0, apex: 4.6 }, xm = 6.75, D5 = -T - zb, tm = { tile: M.pYellow, rope: M.pRope, star: M.pStar, stone: M.plinth };
  B.add(M.pGrey, face([[I.hw, 0], [xe, 0], [xe, 5.5], [I.hw, 5.5]], [arch(dw), arch(dw2)]).translate(0, 0, zb));
  { const q = moulding(arch(dw2), 0.14, 0.06); B.add(M.pRope, q.translate(0, 0, zb)); B.add(M.pRope, reveal(arch(dw2), zb, zb - 0.32, false)); B.add(M.mold, edgeAt(dw, zb)); B.add(M.brick, reveal(arch(dw), zb, zb - 0.35, false)); const o = dw; B.add(M.wood, box(o.x - o.w / 2, o.x + o.w / 2, 0, o.apex, zb - 0.4, zb - 0.32)); for (const s of [-1, 1]) for (const [a, b] of [[0.25, 0.8], [0.95, 1.6]]) B.add(M.soffit, box(o.x + s * o.w * 0.25 - o.w * 0.17, o.x + s * o.w * 0.25 + o.w * 0.17, a, b, zb - 0.33, zb - 0.305)); }
  B.add(M.plinth, box(I.hw, dw.x - 0.66, 0, t, zb, zb + 0.05)); B.add(M.plinth, box(dw.x + 0.66, dw2.x - 1.4, 0, t, zb, zb + 0.05)); B.add(M.plinth, box(dw2.x + 1.4, xe, 0, t, zb, zb + 0.05));
  B.add(M.pMural, quads([[[xe, t, zb], [xe, t, -T], [xe, 4.0, -T], [xe, 4.0, zb], [-1, 0, 0], [[0, 0.1], [1, 0.1], [1, 0.9], [0, 0.9]]]])); B.add(M.pYellow, quads([[[xe, 4.0, zb], [xe, 4.0, -T], [xe, 5.5, -T], [xe, 5.5, zb], [-1, 0, 0], [[0, 4], [D5, 4], [D5, 5.5], [0, 5.5]]]])); B.add(M.plinth, box(xe - 0.05, xe, 0, t, zb, -T));
  B.add(M.pGrey, face([[I.hw, 0], [xe, 0], [xe, 5.5], [I.hw, 5.5]], lows.map((o) => arch({ ...o, x: I.hw + xe - o.x }))).rotateY(Math.PI).translate(I.hw + xe, 0, -T));   // the back of the front wall
  for (const [a, b] of [[I.hw, xm - 0.17], [xm + 0.17, xe]]) { const g = fit(vault({ w: D5, spring: 3.85, apex: 5.5, d: b - a, n: 12 })); B.add(M.pSun, g.rotateY(-Math.PI / 2).translate(a, 0, (zb - T) / 2)); }
  { const S = crossArch(tm, D5, 3.85, 5.5, 0.34); for (const [m, L] of S.m) for (const g of L) B.add(m, g.rotateY(-Math.PI / 2).translate(xm - 0.17, 0, (zb - T) / 2)); }
  { const q = quads([[[5.55 + 0.9, 0.032, zb + 0.9], [5.55 + 0.9, 0.032, -T - 0.5], [I.hw + 0.4, 0.032, -T - 0.5], [I.hw + 0.4, 0.032, zb + 0.9], [0, 1, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]], [[xe - 3.0, 0.032, zb + 0.9], [xe - 3.0, 0.032, -T - 0.5], [xe - 0.2, 0.032, -T - 0.5], [xe - 0.2, 0.032, zb + 0.9], [0, 1, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]]]); B.add(M.pRug, q); }
  // the iwan's side wall: a low arch into the porch, a small gallery over it
  const D = F.z - I.back, w = { x: D / 2, w: 2.0, y0: 0.02, spring: 3.0, apex: 4.3 }, u = { x: D / 2, w: 2.0, y0: 5.75, spring: 6.7, apex: 7.4 };
  const turn = at(I.hw, 0, 0, -Math.PI / 2);   // local x runs back into the iwan (-z), its +z looks to -x
  const back = (g) => { g.rotateY(-Math.PI / 2); g.translate(I.hw, 0, -D); return g; };
  B.add(M.iwan, back(face([[0, 0], [D, 0], [D, I.spring], [0, I.spring]], [arch(w), arch(u)]))); for (const o of [w, u]) { B.add(M.mold, back(edgeAt(o, 0))); }
  B.add(M.brick, back(reveal(arch(w), 0, -0.35, false))); const N = nicheGeometry({ w: u.w, spring: u.spring, apex: u.apex, y0: u.y0, d: 1.4 }); N.translate(u.x, 0, 0); B.add(M.iwan, back(N));
  { const R = new Bag(); rail(R, M, u.x, u.w, u.y0, u.y0 + 0.85, -0.08); for (const [m, L] of R.m) for (const g of L) B.add(m, back(g)); }
  B.add(M.plinth, back(box(0, D / 2 - 1.02, 0, t, 0, 0.05))); B.add(M.plinth, back(box(D / 2 + 1.02, D, 0, t, 0, 0.05)));
  // the reveal of the iwan's own arch
  edge(B, M, { x: 0, w: I.hw * 2, y0: 0, spring: I.spring, apex: I.apex });
  void turn; return B;
}
const edgeAt = (o, z) => { const q = new Bag(); edge(q, { mold: 'm' }, o); return q.m.get('m')[0].translate(0, 0, z); };

// the marble doorway and the gold doors (ts03, bl11)
function doorway(B, M, z) {
  const o = { x: 0, w: 2.16, y0: 0.18, spring: 3.05, apex: 4.0 }, fr = { x: 0, w: 2.9, y0: 0.0, spring: 3.3, apex: 4.55 };
  B.add(M.white, box(-1.75, 1.75, 0, 0.18, z, z + 0.5));
  B.add(M.white, face([[-1.75, 0.18], [1.75, 0.18], [1.75, 5.0], [-1.75, 5.0]], [arch(o)]).translate(0, 0, z + 0.34)); B.add(M.white, reveal(arch(o), z + 0.34, z + 0.02, false));
  for (const s of [-1, 1]) { B.add(M.white, box(s > 0 ? 1.75 : -1.77, s > 0 ? 1.77 : -1.75, 0.18, 5, z, z + 0.34)); B.add(M.white, new CylinderGeometry(0.06, 0.06, 2.9, 10).translate(s * 1.28, 1.65, z + 0.36)); B.add(M.white, new CylinderGeometry(0.11, 0.07, 0.24, 10).translate(s * 1.28, 3.2, z + 0.36)); }
  B.add(M.white, box(-1.8, 1.8, 5.0, 5.12, z, z + 0.4)); void fr;
  // tympanum, architrave, two leaves with raised medallions
  B.add(M.doorTile, face(arch({ ...o, y0: 3.08 }), [], { u0: -1.08, v0: 3.0, su: 2.16, sv: 1.0 }).translate(0, 0, z + 0.06)); B.add(M.gold, box(-1.08, 1.08, 2.95, 3.1, z + 0.02, z + 0.12)); for (const s of [-1, 1]) B.add(M.gold, box(s > 0 ? 1.0 : -1.08, s > 0 ? 1.08 : -1.0, 0.18, 3.0, z + 0.02, z + 0.12));
  // the leaves stand open inward (bl11), folded back beside the passage; the woven curtain hangs behind them (kilim.js)
  for (const s of [-1, 1]) { const g = face([[0, 0.05], [0.99, 0.05], [0.99, 2.92], [0, 2.92]], [], { v0: 0.05, su: 0.99, sv: 2.87 }); for (const f of [0, 1]) { const q = g.clone(); if (f) q.rotateY(Math.PI).translate(0.99, 0, -0.05); B.add(M.doorLeaf, q.rotateY(s * (Math.PI / 2 - 0.0)).translate(s * 1.06 + (s > 0 ? -0.05 : 0.05) * (f ? 0 : 1), 0, z + 0.02)); } B.add(M.gold, box(s * 1.035 - 0.03, s * 1.035 + 0.03, 0.05, 2.95, z - 0.98, z - 0.95)); }
}
// a chandelier of crystal drops: a cone of strings under a crown (photo bl20)
export function chandelier(B, M, x, y, z, r, h) {
  const p = [[0.02, y + h], [r * 0.18, y + h * 0.96], [r * 0.2, y + h * 0.9], [r * 0.5, y + h * 0.45], [r, y + h * 0.3], [r * 0.98, y + h * 0.24], [r * 0.7, y + h * 0.1], [r * 0.25, y]];
  B.add(M.crystal, new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)).reverse(), 20).translate(x, 0, z));
}

export function build(ctx) {
  const { M, U } = shared(ctx), F = FRONT, I = F.iwan, G = new Group(); G.name = 'front';
  const H = half(M), B = new Bag('front');
  for (const [m, L] of H.m) for (const g of L) { B.add(m, mirrorX(g).translate(0, 0, F.z)); B.add(m, g.translate(0, 0, F.z)); }
  // the three inscription panels
  const [y0, y1] = F.band, bm = F.bandMid, panel = (a, b, row, z = F.z + 0.03) => { const [v0, v1] = BANDS[row]; B.add(M.band, face([[a, y0], [b, y0], [b, y1], [a, y1]], [], { u0: a, su: b - a, v0: y0 - v0 / (v1 - v0) * (y1 - y0), sv: (y1 - y0) / (v1 - v0) }).translate(0, 0, z)); };
  panel(-bm, bm, 'nur'); panel(-12.85, -bm - 0.2, 'fil'); panel(bm + 0.2, 12.85, 'fajr');
  for (const x of [-bm - 0.2, bm, -13.0, 12.85]) B.add(M.mold, box(x, x + 0.2, y0 - 0.04, y1 + 0.04, F.z, F.z + 0.09));
  { const E = new Bag(); eave(E, M, -13.4, 13.4, 11.9, 0.85); for (const [m, L] of E.m) for (const g of L) B.add(m, g.translate(0, 0, F.z)); }
  // the iwan: vault, hood, back wall with the pierced window, doorway
  const D = F.z - I.back, niche = nicheGeometry({ w: I.hw * 2, spring: I.spring, apex: I.apex, y0: I.spring - 0.3, d: D - 0.9, n: 14 }); B.add(M.brick, niche.translate(0, 0.3, F.z - 0.9));
  const back = I.back + 0.02, win = { x: 0, w: 1.35, y0: 5.5, spring: 6.55, apex: 7.3 };
  B.add(M.iwan, face([[-I.hw, 0], [-1.08, 0], [-1.08, 3.05], [1.08, 3.05], [1.08, 0], [I.hw, 0], [I.hw, I.spring + 0.05], [-I.hw, I.spring + 0.05]], [arch(win)]).translate(0, 0, back)); B.add(M.lattice, face(arch(win), [], { su: 1.2, sv: 1.2 }).translate(0, 0, back - 0.12)); B.add(M.mold, edgeAt(win, back)); B.add(M.brick, reveal(arch(win), back, back - 0.14));
  for (const s of [-1, 1]) { const g = quads([[[s * (I.hw - 0.75), 0, back], [s * I.hw, 0, back + 0.75], [s * I.hw, I.spring, back + 0.75], [s * (I.hw - 0.75), I.spring, back], [-s * 0.707, 0, 0.707], [[0, 0], [1.06, 0], [1.06, I.spring], [0, I.spring]]]]); B.add(M.iwan, g); }
  // the vault in two stages (c2018, nd25): behind the front arch a kite-ribbed bay of turquoise tile, then a second arch on
  // star-tiled piers, and a lower half-dome of ribs over the back wall
  { const z1 = F.z - 1.9, w2 = I.hw * 2 - 0.02, A2 = { x: 0, w: w2 - 0.62, y0: 0, spring: 7.0, apex: 9.1 }, big = arch({ x: 0, w: w2, y0: 0, spring: I.spring, apex: I.apex - 0.02 }, 14); B.add(M.iwan, face(big, [arch({ ...A2, y0: 0.001 }, 14)]).translate(0, 0, z1)); B.add(M.mold, edgeAt(A2, z1)); B.add(M.pStar, reveal(arch(A2, 14), z1, z1 - 0.4, false)); for (const s of [-1, 1]) B.add(M.plinth, box(s > 0 ? A2.w / 2 - 0.02 : -w2 / 2, s > 0 ? w2 / 2 : -A2.w / 2 + 0.02, 0, F.tile0, z1 - 0.42, z1 + 0.04));
    const rib = (z0, zb, hw0, y0, ap, n, half) => { const T = [], U = [], tri = (a, b, c) => { for (const p of [a, b, c]) { T.push(...p); U.push(p[0] + p[2] * 0.7, p[1]); } }, P = (u, v) => { const q = v * Math.PI / 2 * (half ? 1 : 0), hw = hw0 * Math.cos(q * 0.96), top = ap - (half ? Math.pow(v, 2.4) * (ap - y0) * 0.55 : 0), x = (u * 2 - 1) * hw, yy = y0 + (top - y0) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u * 2 - 1), 1.9)), 0.8); return [x, yy, z0 + (zb - z0) * (half ? Math.sin(q) : v)]; }; for (let j = 0; j < n[1]; j++) for (let i = -1; i < n[0]; i++) { const o = (j % 2) / 2, c = (v) => Math.min(1, Math.max(0, v / n[0])), L = [P(c(i + o), j / n[1]), P(c(i + o + 1), j / n[1]), P(c(i + 0.5 + o), (j + 1) / n[1]), P(c(i + 1.5 + o), (j + 1) / n[1])], mid = L.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4, a[2] + p[2] / 4], [0, 0, 0]); mid[1] += 0.09; void mid; tri(L[0], L[1], L[2]); tri(L[1], L[3], L[2]); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(T, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g; };
    B.add(M.hood, rib(F.z - 0.1, z1, I.hw - 0.05, I.spring, I.apex - 0.06, [10, 3], false)); B.add(M.hood, rib(z1 - 0.4, back + 0.05, A2.w / 2, A2.spring, A2.apex - 0.05, [10, 6], true)); }
  // strips of star tile and small framed texts beside the doors, a marble dado (ts03; the texts are not read: plain sheets)
  for (const s of [-1, 1]) { B.add(M.pStar, box(s * 2.02 - 0.2, s * 2.02 + 0.2, 1.62, 5.2, back, back + 0.03)); B.add(M.mold, box(s * 2.02 - 0.27, s * 2.02 - 0.2, 1.62, 5.27, back, back + 0.06)); B.add(M.wood, box(s * 2.02 - 0.17, s * 2.02 + 0.17, 1.75, 2.35, back + 0.03, back + 0.07)); B.add(M.white, box(s * 2.02 - 0.12, s * 2.02 + 0.12, 1.81, 2.29, back + 0.07, back + 0.075)); }
  doorway(B, M, back);
  chandelier(B, M, 0, 4.6, F.z - 1.2, 0.5, 1.9); B.add(M.dark, new CylinderGeometry(0.012, 0.012, 3.4, 4).translate(0, 8.0, F.z - 1.2));
  // the gates of the iwan and the inner bays; the outer bays stand open, as in c2017-1
  gate(B, M, -I.hw, I.hw, 1.75, F.z - 0.45, 3); for (const s of [-1, 1]) gate(B, M, s * F.bays[0] - 1.3, s * F.bays[0] + 1.3, 1.6, F.z - 0.45, 2);
  // lines of small lamps along the arches and the pilasters, lit by night (bl15)
  const led = (pts, z) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1], l = Math.hypot(c - a, d - b); if (l < 0.01) continue; const nx = -(d - b) / l * 0.018, ny = (c - a) / l * 0.018; B.add(M.led, quads([[[a - nx, b - ny, z], [c - nx, d - ny, z], [c + nx, d + ny, z], [a + nx, b + ny, z], [0, 0, 1], [[0, 0], [0, 1], [1, 1], [1, 0]]]])); } };
  for (const x of [0, ...F.bays, ...F.bays.map((v) => -v)]) { const o = x ? { x, w: F.bw + 0.2 } : { x, w: I.hw * 2 + 0.2 }; if (x) { led(arch({ ...o, ...F.up, apex: F.up.apex + 0.1 }), F.z + 0.08); led(arch({ ...o, ...F.low, y0: 1.7, apex: F.low.apex + 0.1 }), F.z + 0.08); } else led(arch({ ...o, y0: 1.7, spring: I.spring, apex: I.apex + 0.1 }), F.z + 0.08); }
  led([[-13.0, 1.7], [-13.0, 11.6], [13.0, 11.6], [13.0, 1.7]], F.z + 0.1);
  // the floor of the porch and the iwan
  const floor = new Bag('front-floor'); floor.add(M.paving, box(-PORTICO.x1, PORTICO.x1, -0.06, PORTICO.y + 0.003, PORTICO.z0 - 0.4, F.z + 0.015)); floor.add(M.paving, box(-I.hw, I.hw, -0.06, PORTICO.y, I.back - 0.1, PORTICO.z0));
  const fl = floor.group(false); G.add(B.group((m) => ![M.led, M.globe, M.crystal, M.band].includes(m)), fl); G.userData.floors = [fl]; void U;
  G.userData.applyColors = () => shared(ctx).setLamps(U.uLamp.value);
  return G;
}
