// The front: 28 m between the two minarets, the great iwan in the middle and two bays of arches either side in two
// storeys, the three inscription panels, the wide tin eave, and what stands behind the arches: the great iwan's recess
// with its marble doorway and gold doors, the porch on the ground floor, the galleries over it. Photos c2017-1 (every
// field), c2015-masjed, bl09, bl20, nd25 (by night), ts03 (the doors); sizes in PLAN.md#the-front.
import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, Vector2 } from 'three';
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { muqarnasHood } from '../../lib/shrine/muqarnas.js';
import { FRONT, PORTICO } from './plan.js';
import { shared } from './context.js';
import { Bag, arch, at, box, face, mirrorX, quads, reveal } from './kit.js';
import { edge, eave, gallery, gate, hline, line, rail } from './facade.js';
import { BANDS } from './sheets.js';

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
  // the porch: back wall, side arch of the iwan, floor, barrel vault, end wall
  const zb = PORTICO.z0 - F.z, xe = PORTICO.x1, dw = { x: F.bays[0], w: 1.15, y0: 0.02, spring: 1.75, apex: 2.45 }, dw2 = { x: F.bays[1], w: 1.7, y0: 0.02, spring: 2.1, apex: 3.0 };
  B.add(M.porch, face([[I.hw, 0], [xe, 0], [xe, 5.3], [I.hw, 5.3]], [arch(dw), arch(dw2)]).translate(0, 0, zb));
  for (const o of [dw, dw2]) { B.add(M.mold, edgeAt(o, zb)); B.add(M.brick, reveal(arch(o), zb, zb - 0.35, false)); B.add(M.wood, box(o.x - o.w / 2, o.x + o.w / 2, 0, o.apex, zb - 0.4, zb - 0.32)); for (const s of [-1, 1]) for (const [a, b] of [[0.25, 0.8], [0.95, 1.6]]) B.add(M.soffit, box(o.x + s * o.w * 0.25 - o.w * 0.17, o.x + s * o.w * 0.25 + o.w * 0.17, a, b, zb - 0.33, zb - 0.305)); }
  B.add(M.plinth, box(I.hw, dw.x - 0.66, 0, t, zb, zb + 0.05)); B.add(M.plinth, box(dw.x + 0.66, dw2.x - 0.94, 0, t, zb, zb + 0.05)); B.add(M.plinth, box(dw2.x + 0.94, xe, 0, t, zb, zb + 0.05));
  B.add(M.porch, quads([[[xe, 0, zb], [xe, 0, -T], [xe, 5.3, -T], [xe, 5.3, zb], [-1, 0, 0], [[0, 0], [3.5, 0], [3.5, 5.3], [0, 5.3]]]])); B.add(M.plinth, box(xe - 0.05, xe, 0, t, zb, -T));
  B.add(M.porch, face([[I.hw, 0], [xe, 0], [xe, 5.3], [I.hw, 5.3]], lows.map((o) => arch({ ...o, x: I.hw + xe - o.x }))).rotateY(Math.PI).translate(I.hw + xe, 0, -T));   // the back of the front wall
  { const c = (zb - T) / 2, hw = (-T - zb) / 2, L = [], N = 14; let s = 0; for (let i = 0; i < N; i++) { const f = (q) => { const a = Math.PI * (1 - q / N); return [c + Math.cos(a) * hw, PORTICO.spring + 0.75 + Math.sin(a) * 1.1]; }, [z0, y0] = f(i), [z1, y1] = f(i + 1), l = Math.hypot(z1 - z0, y1 - y0); L.push([[I.hw, y0, z0], [xe, y0, z0], [xe, y1, z1], [I.hw, y1, z1], [0, -(z1 - z0) / l, (y1 - y0) / l], [[0, s], [xe - I.hw, s], [xe - I.hw, s + l], [0, s + l]]]); s += l; } B.add(M.vault, quads(L)); }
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
  for (const s of [-1, 1]) { const a = s > 0 ? 0.01 : -1.0; B.add(M.doorLeaf, face([[a, 0.18], [a + 0.99, 0.18], [a + 0.99, 2.95], [a, 2.95]], [], { u0: a, v0: 0.18, su: 0.99, sv: 2.77 }).translate(0, 0, z + 0.06)); }
  B.add(M.gold, box(-0.05, 0.05, 0.18, 2.95, z + 0.05, z + 0.12)); B.add(M.gold, new CylinderGeometry(0.025, 0.025, 0.5, 8).translate(-0.12, 1.35, z + 0.13)); B.add(M.gold, new CylinderGeometry(0.025, 0.025, 0.5, 8).translate(0.12, 1.35, z + 0.13));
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
  const D = F.z - I.back, vault = nicheGeometry({ w: I.hw * 2, spring: I.spring, apex: I.apex, y0: I.spring, d: D, n: 14 }); B.add(M.iwan, vault.translate(0, 0, F.z));
  const back = I.back + 0.02, win = { x: 0, w: 1.35, y0: 5.5, spring: 6.55, apex: 7.3 };
  B.add(M.iwan, face([[-I.hw, 0], [I.hw, 0], [I.hw, I.spring + 0.05], [-I.hw, I.spring + 0.05]], [arch(win)]).translate(0, 0, back)); B.add(M.lattice, face(arch(win), [], { su: 1.2, sv: 1.2 }).translate(0, 0, back - 0.12)); B.add(M.mold, edgeAt(win, back)); B.add(M.brick, reveal(arch(win), back, back - 0.14));
  for (const s of [-1, 1]) { const g = quads([[[s * (I.hw - 0.75), 0, back], [s * I.hw, 0, back + 0.75], [s * I.hw, I.spring, back + 0.75], [s * (I.hw - 0.75), I.spring, back], [-s * 0.707, 0, 0.707], [[0, 0], [1.06, 0], [1.06, I.spring], [0, I.spring]]]]); B.add(M.iwan, g); }
  const hood = muqarnasHood({ W: I.hw * 2 - 0.04, D: 2.7, zs: I.spring, zt: I.apex - 0.03, tiers: 5, cell: 0.55, start: I.spring - 0.55 }); hood.deleteAttribute('color'); B.add(M.iwan, hood.translate(0, 0, I.back + 2.75));
  doorway(B, M, back);
  chandelier(B, M, 0, 5.0, F.z - 2.3, 0.42, 1.4); B.add(M.dark, new CylinderGeometry(0.012, 0.012, 3.4, 4).translate(0, 8.1, F.z - 2.3));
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
