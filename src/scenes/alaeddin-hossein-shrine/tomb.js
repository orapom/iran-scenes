// The tomb chamber (photos int2015-1, bl12, bl03, bl04, fk2, ls29; plan in PLAN.md#inside): a square of 7.7 m under the dome
// with an arm on each side; the zarih fills the north one. Over a marble dado every surface is mirror: small stars and
// clear glass below, green-lit glass above the cornice of hanging prisms, tall pointed arches, blind arched panels in
// toothed guards, the arms' vaults in big cut stars. The all-round picture pano2014 settles the plan: broad low half-arches open only on
// the north, on both sides of the zarih, to the two rooms behind (tomb-corner.js); everywhere else the walls are closed, with blind panels, and the east and
// west arms end in carved wooden doors under a tall latticed window.
import { sliced } from './slices.js';
import { Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { tombCarpets } from './carpets-laid.js';
import { inside } from './inside.js';
import { TOMB, ROOMS, FLOOR } from './inner-plan.js';
import { Bag, arch, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { corner } from './tomb-corner.js';
import { tombVault } from './tomb-vault.js';
import { doorWall, drawnPanels, pier, star } from './tomb-panels.js';
import { corner as cornerName, field as nameField } from './chamber-names.js';
import { blind, cornice, grow, guard, lower, lunette, passage, place, rect, strip, tablet, vault } from './inner-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tomb', name: { fa: 'حرم مطهر و رواق‌های گوشه', en: 'The tomb chamber and its corner rooms' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 17.9, d: 15.8, h: 12.3 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#inside', 'places/alaeddin-hossein-shrine/NOTES.md#inside-the-tomb-chamber'],
  budget: { tris: 120000 },
};
const Q = TOMB, [c0, c1] = Q.corn;

// the two corners over an arch, as two flat pieces (left and right), up to y = top
function corners(S, m, hw, spring, apex, top, side, z) {
  const A = arch({ x: 0, w: hw * 2, y0: spring, spring, apex }, 14), n = A.length, R = A.slice((n - 1) / 2), L = A.slice(0, (n + 1) / 2); S.add(m, face([[0, top], ...R, [side, spring], [side, top]]).translate(0, 0, z)); S.add(m, face([[-side, top], [-side, spring], ...L.slice(1), [0, top]]).translate(0, 0, z));
}
// one side of the square under the dome, x -3.85 .. 3.85, looking to +z
function side(M, open, i) {
  const S = new Bag(), h = Q.h, a = Q.arm, l = Q.low, big = { x: 0, w: a * 2, y0: c1, spring: Q.spring, apex: Q.apex };
  for (const s of [-1, 1]) { const o = { ...l, x: s * l.x }; if (!open) { lower(S, M, s > 0 ? a : -h, s > 0 ? h : -a, c0 + 0.1, Q.dado, []); pier(S, M, o.x); } cornice(S, M, s > 0 ? a + 0.0 : -h, s > 0 ? h : -a, c0, c1, 0.26);
    const x = s * 2.93; tablet(S, M.star, M.edge, x - 0.5, x + 0.5, 4.22, 4.86); blind(S, M.scrollG, M.edge, { x, w: 0.98, y0: 5.26, spring: 6.45, apex: 7.05 }); guard(S, M.edge, rect(x - 0.5, x + 0.5, 7.4, 8.3), 0.06, 0.045, true); nameField(S, M, i, s, x, 7.85); if (i === 0 && s < 0) cornerName(S, M, -1.6, 7.86); for (const e of [-0.72, 0.72]) S.add(M.edge, box(x + e - 0.03, x + e + 0.03, c1, Q.frame, 0, 0.05)); }
  S.add(M.starG, face(rect(-h, h, c1, Q.frieze[0]), [arch(big, 16)])); guard(S, M.edge, arch(big, 16), 0.08, 0.06); guard(S, M.net, grow(big, 0.08), 0.22, 0.02); guard(S, M.edge, grow(big, 0.3), 0.06, 0.05); corners(S, M.scroll, a + 0.36, Q.spring + 1.2, Q.apex + 0.42, Q.frame - 0.05, a + 0.37, 0.012);
  S.add(M.edge, strip(-h, h, Q.frame, Q.frame + 0.14, 0.05)); S.add(M.net, strip(-h, h, Q.frame + 0.14, Q.frame + 0.22, 0.03));
  for (const x of [-2.75, 0, 2.75]) blind(S, M.scrollG, M.edge, { x, w: x ? 1.7 : 2.6, y0: 9.0, spring: 9.75, apex: 10.55 });
  // the double frieze under the drum: glass scrolls between guards (its lettering is not read, so none is written)
  const [f0, f1] = Q.frieze; S.add(M.plainG, face(rect(-h - 0.1, h + 0.1, f0 - 0.1, f1 + 0.2)).translate(0, 0, -0.02)); S.add(M.plainG, box(-h, h, f0, f0 + 0.12, 0, 0.12)); S.add(M.edge, strip(-h, h, f0 + 0.12, f0 + 0.26, 0.05)); S.add(M.scrollG, face(rect(-h, h, f0 + 0.26, f1 - 0.3))); S.add(M.edge, strip(-h, h, f1 - 0.3, f1 - 0.16, 0.05)); S.add(M.plain, box(-h, h, f1 - 0.16, f1, 0, 0.16));
  return S;
}
// an arm, running from z = -3.85 back by `len`; end: 'hall' (open), 'door' (the south way in), 'shut' (east and west)
function arm(M, len, end, PANEL) {
  const S = new Bag(), a = Q.arm, z0 = -Q.h, z1 = z0 - len, zm = z0 - len / 2, open = end === 'hall';
  for (const s of [-1, 1]) { const W = new Bag(); if (!open) lower(W, M, -len / 2, len / 2, c0 + 0.1, Q.dado, []); cornice(W, M, -len / 2, len / 2, c0, c1, 0.26);
    W.add(M.starG, face(rect(-len / 2, len / 2, c1, Q.spring))); W.add(M.edge, strip(-len / 2, len / 2, Q.spring - 0.12, Q.spring, 0.03)); if (!open) star(W, M, PANEL, 0, len > 3 ? 2 : 1); if (len > 3) for (const x of [-len / 4, len / 4]) tablet(W, M.scroll, M.edge, x - 0.75, x + 0.75, 4.2, 4.78); place(S, W, s > 0 ? -Math.PI / 2 : Math.PI / 2, s * a, zm); }
  S.vault = tombVault(S, M, { x: 0, w: a * 2, y0: Q.spring, spring: Q.spring + 0.001, apex: Q.apex }, len, z0);   // a mesh of its own: a bag would drop the panes' own numbers
  if (open) for (const z of [zm]) { const R = new Bag(); guard(R, M.edge, arch({ x: 0, w: a * 2 - 0.02, y0: Q.spring, spring: Q.spring, apex: Q.apex - 0.02 }, 14).map(([x, y]) => [x * 0.985, y - 0.03]), 0.05, 0.12); place(S, R, 0, 0, z); }
  const E = new Bag(), big = { w: a * 2, spring: Q.spring, apex: Q.apex };
  if (end === 'hall') { const o = { x: 0, w: 3.6, y0: 0, spring: 4.7, apex: 7.1 }; E.add(M.starG, face([...arch({ x: 0, ...big, y0: 0 }, 14)], [arch({ ...o, y0: 0.001 }, 14)])); guard(E, M.edge, arch({ ...o, y0: Q.dado }, 14), 0.12, 0.05); E.add(M.net, reveal(arch(o, 14), 0, -0.8, false)); }
  else { const dw = end === 'door' ? 1.12 : 1.05, dh = end === 'door' ? 3.1 : 2.9, win = { x: 0, w: 1.4, y0: 4.6, spring: 6.1, apex: 7.05 };
    E.add(M.star, face([[-a, 0], [-a, c0 + 0.1], [a, c0 + 0.1], [a, 0], [dw, 0], [dw, dh], [-dw, dh], [-dw, 0]])); E.add(M.starG, lunette({ ...big, y0: c1 }, [arch(win)])); if (end === 'door') { E.add(M.black, face(arch(win)).translate(0, 0, -0.18)); for (let i = -7; i < 14; i++) for (const s of [-1, 1]) { const y0 = 4.6 + i * 0.2, q = s * 1.4, a = Math.max(0, (4.6 - y0) / 1.4), b = Math.min(1, (6.1 - y0) / 1.4); if (b > a) { const X = (t) => -0.7 * s + q * t, Y = (t) => y0 + 1.4 * t; E.add(M.white, quads([[[X(a), Y(a) - 0.012, -0.16], [X(b), Y(b) - 0.012, -0.16], [X(b), Y(b) + 0.012, -0.16], [X(a), Y(a) + 0.012, -0.16], [0, 0, 1], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); } } }   // over the south door only a white iron net before the dark
    else E.add(M.stained, face(arch(win), [], { su: 0.7, sv: 0.7 }).translate(0, 0, -0.18)); E.add(M.dark, box(-0.03, 0.03, 4.6, 6.95, -0.18, -0.12)); E.add(M.dark, box(-0.7, 0.7, 6.02, 6.1, -0.18, -0.12)); E.add(M.dark, moulding(arch({ ...win, w: 1.24, y0: 4.66, apex: 6.97 }), 0.08, 0.07).translate(0, 0, -0.18)); E.add(M.net, reveal(arch(win), 0, -0.18)); guard(E, M.edge, arch(win), 0.1, 0.05); if (end === 'shut') doorWall(E, M, a, dw, dh); cornice(E, M, -a, a, c0, c1, 0.26); guard(E, M.edge, [[-dw, 0], [-dw, dh], [dw, dh], [dw, 0]], 0.1, 0.05);
    for (const s of [-1, 1]) { E.add(M.onyx, box(s > 0 ? dw + 0.1 : -a, s > 0 ? a : -dw - 0.1, 0, Q.dado, 0, 0.01)); E.add(M.marble, box(s > 0 ? dw + 0.1 : -a, s > 0 ? a : -dw - 0.1, Q.dado, Q.dado + 0.035, 0, 0.018)); }
    if (end === 'door') { for (const s of [-1, 1]) E.add(M.white, quads([[[s * dw, 0, 0], [s * dw, 0, -0.32], [s * dw, dh, -0.32], [s * dw, dh, 0], [-s, 0, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); E.add(M.white, box(-dw, dw, dh, dh + 0.02, -0.32, 0)); }
    else { for (const s of [-1, 1]) { E.add(M.dark, box(s > 0 ? 0.01 : -dw, s > 0 ? dw : -0.01, 0, dh, -0.12, -0.05)); for (const [y0, y1] of [[0.16, 0.86], [1.0, 1.98], [2.12, 2.76]]) { E.add(M.carved, face(rect(s * dw / 2 - 0.37, s * dw / 2 + 0.37, y0, y1), [], { u0: s * dw / 2 - 0.37, v0: y0, su: 0.37, sv: 0.37 }).translate(0, 0, -0.042)); E.add(M.dark, box(s * dw / 2 - 0.4, s * dw / 2 + 0.4, y0 - 0.03, y0, -0.05, -0.025)); E.add(M.dark, box(s * dw / 2 - 0.4, s * dw / 2 + 0.4, y1, y1 + 0.03, -0.05, -0.025)); } } E.add(M.dark, box(-dw - 0.16, dw + 0.16, dh, dh + 0.16, -0.12, 0.07)); for (const s of [-1, 1]) E.add(M.dark, box(s * (dw + 0.08) - 0.08, s * (dw + 0.08) + 0.08, 0, dh, -0.12, 0.07)); E.add(M.brass, box(-0.03, 0.03, 0.9, 1.4, -0.05, 0.0)); } }
  place(S, E, 0, 0, z1); return S;
}
// a corner room, built in the north-east (x > 0, z < 0) as an L round the square's corner: two barrel vaults over the
// deep part, one along the east arm; toHall: two arches open to the south hall
function room(M, Z, toHall) {
  const S = new Bag(), R = ROOMS, h = R.spring, n = R.near, w = (R.x1 - R.x0) / 2, W = (x0, x1, holes, field) => { const T = new Bag(); lower(T, M, x0, x1, h, R.dado, holes, field); return T; }, put = (T, ry, x, z) => place(S, T, ry, x, z), P = Math.PI;
  // local x of a wall looking to +x runs to -z; to -x: +z; to -z: -x
  put(W(-Z, -2.6, []), -P / 2, R.x1, 0);
  put(W(R.x0, R.x1, toHall ? [{ x: 4.55, w: 2.2, spring: 2.3, apex: 3.45 }, { x: 8.15, w: 1.1, spring: 2.2, apex: 3.2 }] : []), 0, 0, -Z);
  put(W(-R.x1, -4.32, [{ x: -6.7, w: 4.0, spring: 2.2, apex: 3.5 }]), P, 0, -n); { const T = new Bag(); passage(T, M.net, { x: 6.7, w: 4.0, spring: 2.2, apex: 3.5, y0: 0 }, 0.3); place(S, T, 0, 0, -n + 0.3); }
  put(W(-R.x1, -n, []), P, 0, -2.6); put(W(2.6, n - 0.3, []), P / 2, n, 0); put(W(n, R.x1, [{ x: 6.7, w: 4.0, spring: 2.2, apex: 3.5 }]), 0, 0, -n + 0.3);
  if (toHall) for (const [x, w, a, b] of [[4.55, 2.2, 2.3, 3.45], [8.15, 1.1, 2.2, 3.2]]) { const T = new Bag(); passage(T, M.net, { x, w, spring: a, apex: b, y0: 0 }, 0.8); place(S, T, 0, 0, -Z); }
  for (const i of [0, 1]) { const x = R.x0 + (i + 0.5) * w, o = { w, spring: h, apex: R.apex }; S.add(M.gemC, vault({ ...o, d: Z - n }).translate(x, 0, -n)); S.add(M.scroll, lunette(o).translate(x, 0, -Z + 0.001)); S.add(M.scroll, lunette(o).rotateY(P).translate(x, 0, -n - 0.001)); const G = new Bag(); guard(G, M.edge, arch({ x: 0, w: w - 0.04, y0: h, spring: h, apex: R.apex - 0.03 }, 12), 0.03, 0.14); for (const z of [-n - 0.1, -(n + Z) / 2, -Z + 0.02]) place(S, G, 0, x, z); }
  S.add(M.plain, box(R.x0 + w - 0.09, R.x0 + w + 0.09, h - 0.08, h + 0.02, -Z, -n));
  { const d = n - 0.3 - 2.6, o = { w: d, spring: h, apex: R.apex - 0.5 }; const T = new Bag(); T.add(M.gemC, vault({ ...o, d: R.x1 - n })); T.add(M.scroll, lunette(o).translate(0, 0, -(R.x1 - n) + 0.001)); place(S, T, -P / 2, n, -(n - 0.3 + 2.6) / 2); S.add(M.scroll, lunette(o).rotateY(P / 2).translate(n + 0.001, 0, -(n - 0.3 + 2.6) / 2)); }
  S.add(M.black, box(R.x0 - 0.1, R.x1 + 0.1, R.apex + 0.02, R.apex + 0.05, -Z - 0.05, -n + 0.05)); S.add(M.black, box(n - 0.1, R.x1 + 0.1, R.apex + 0.02, R.apex + 0.05, -n, -2.5));
  // wall panels on the long outer wall, a slab of cornice at the springing
  for (const z of [-3.5, -(n + Z) / 2]) { const T = new Bag(); blind(T, M.scroll, M.edge, { x: 0, w: 1.5, y0: 1.4, spring: 2.6, apex: 3.25 }); place(S, T, -P / 2, R.x1, z); }
  return S;
}
export const build = sliced(function* (ctx) {
  const { M } = inside(ctx), B = new Bag('tomb'), P = Math.PI, G = new Group(); G.name = 'tomb'; guard.line = M.black;
  for (let i = 0; i < 4; i++) { const S = side(M, i === 0, i), T = new Bag(); place(T, S, 0, 0, -Q.h); place(B, T, i * P / 2, 0, 0); guard.line = null; yield; guard.line = M.black; }
  const len = { n: -Q.n - Q.h, e: Q.e - Q.h, s: Q.s - Q.h }; const D = drawnPanels(ctx), V = []; for (const [l, end, ry] of [[len.n, 'hall', 0], [len.e, 'shut', -P / 2], [len.e, 'shut', P / 2], [len.s, 'door', P]]) { const A = arm(M, l, end, D); place(B, A, ry, 0, 0); V.push(A.vault.rotateY(ry)); guard.line = null; yield; guard.line = M.black; } { const m = new Mesh(mergeGeometries(V), M.gemF); m.name = 'arm-vaults'; G.add(m); }
  for (const [Z, toHall, turn] of [[-ROOMS.nz, true, 0]]) { const R = room(M, Z, toHall); guard.line = null; yield; guard.line = M.black; for (const [m, L] of corner(M).m) for (const g of L) R.add(m, g); guard.line = null; yield; for (const [m, L] of R.m) { for (const g of L) { B.add(m, mirrorX(g).rotateY(turn)); B.add(m, g.rotateY(turn)); } yield; } }
  // the floor: carpets edge to edge, marble round the zarih (bl03) and in the doorway
  const F = new Bag('tomb-floor'); F.add(M.floor, box(-ROOMS.x1, ROOMS.x1, -0.05, FLOOR - 0.0115, -8.4, Q.s)); F.add(M.floor, box(-2.0, 2.0, -0.05, FLOOR + 0.012, -8.4, -3.85)); F.add(M.floor, box(-1.12, 1.12, -0.05, FLOOR + 0.012, 5.4, 5.84));
  guard.line = null; const fl = F.group(false); fl.add(tombCarpets(ctx)); G.add(B.group(false), fl); G.userData.floors = [fl]; G.userData.applyColors = (c, night) => D.setNight(night); G.userData.update = () => D.look(); return G;
});
