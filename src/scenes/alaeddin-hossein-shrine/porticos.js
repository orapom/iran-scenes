// The tiled porticos along the east and west sides (photos bl14, ls27, ls31; plan in PLAN.md#inside): from the front porch
// north, through the side iwan, to a gilt doorway into the south hall. Each bay has a low coved ceiling with straight borders, turquoise with a
// yellow sun (until pass 10 a pointed vault, wrongly), great round medallions on the walls over a dado of pale marble, cross arches edged with a twisted rope of
// tile, red carpets laid across, edge to edge; the
// shoe desk in the west, the wooden shoe store in the east (shoe-desk.js). bl14 is the west side: mh-04 shows the same desk, bracket and yellow wall in its left bay.
import { shaped } from './shapes.js';
import { curtain } from './portico-curtain.js';
import { Group, LatheGeometry, Vector2 } from 'three';
import { inside } from './inside.js';
import { ALLEY, FLOOR } from './inner-plan.js';
import { SIDE } from './plan.js';
import { Bag, arch, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { place, rect, strip } from './inner-kit.js';
import { globe, white } from './crystal.js';
import { DADO, cable, cove, crossArch } from './porticos-kit.js';
import { byThePier, shoeDesk, shoeStore } from './shoe-desk.js';
import { porchCarpets } from './carpets-laid.js';
import { MURAL } from './portico-sheets.js';
import { porticoSuns } from './portico-suns.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/porticos', name: { fa: 'رواق‌های کاشی شرقی و غربی', en: 'The tiled porticos, east and west' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 26, d: 17, h: 5.7 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#inside', 'places/alaeddin-hossein-shrine/NOTES.md#porticos'],
  budget: { tris: 30000 },
};
const A = { ...ALLEY, h: 4.45, rise: 0.32, spring: 2.95, apex: 4.12 }, W = A.x1 - A.x0, X = (A.x0 + A.x1) / 2;
function bay(M, z0, z1, o = {}) {   // one vaulted bay between z0 (south) and z1, the east side
  const S = new Bag(), L = z0 - z1, zm = (z0 + z1) / 2; S.add(M.sun, cove(W, L, A.h, A.rise).translate(X, 0, z0));
  // the walls: fine grey scrolls; on a closed wall one great panel with its medallion; the outer wall of the north bay has an arched window instead and a framed notice (ls27)
  for (const s of [-1, 1]) { const T = new Bag(), h = A.h, open = s > 0 && o.window, d = { x: L / 2 - 1.0, w: 0.95, y0: 0.0, spring: 2.35, apex: 2.95 }; T.add(M.greyt, face(rect(-L / 2, L / 2, DADO, h), open ? [arch({ ...d, y0: DADO })] : []));
    if (open) { for (const [a, b] of [[-L / 2, d.x - d.w / 2], [d.x + d.w / 2, L / 2]]) T.add(M.stone, box(a, b, 0, DADO, -0.02, 0.04)); T.add(M.brickIn, reveal(arch(d), 0, -0.35, false)); T.add(M.pane, face(arch(d), [], { su: 0.32, sv: 0.4 }).translate(0, 0, -0.34)); T.add(M.turq, moulding(arch({ ...d, y0: DADO }), 0.06, 0.03));
      T.add(M.dark, box(-0.95, -0.05, 1.72, 3.0, 0.02, 0.06)); T.add(M.notice, face(rect(-0.89, -0.11, 1.78, 2.94), [], { u0: -0.89, su: 0.78, v0: 1.78, sv: 1.16 }).translate(0, 0, 0.062)); }
    else { const w = MURAL.w, y = DADO + 0.12; T.add(M.mural, face(rect(-w / 2, w / 2, y, y + MURAL.h), [], { u0: -w / 2, su: w, v0: y, sv: MURAL.h }).translate(0, 0, 0.012)); T.add(M.stone, box(-L / 2, L / 2, 0, DADO, -0.02, 0.04)); }
    // over the stone a course of bricks on end, then a turquoise slip (bl14, ls27)
    for (const [p, q] of open ? [[-L / 2, d.x - d.w / 2 - 0.06], [d.x + d.w / 2 + 0.06, L / 2]] : [[-L / 2, L / 2]]) { const c = box(p, q, DADO, DADO + 0.094, 0, 0.035), u = c.attributes.uv, v = c.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, v.getY(i) - DADO, v.getX(i)); T.add(M.brickIn, c); T.add(M.turq, box(p, q, DADO + 0.094, DADO + 0.122, 0, 0.03)); }
    place(S, T, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? A.x1 : A.x0, zm); }
  return S;
}
function doorway(M) {   // the way into the south hall: a rope arch, a gilt tympanum and jambs (ls27)
  const S = new Bag(), D = A.door, x = D.x - X, w = D.w, big = { x, w: 2.6, y0: 0, spring: 2.95, apex: 3.98 }, h = 2.75;
  S.add(M.yellow, face(rect(-W / 2, W / 2, 0, A.h), [arch({ ...big, y0: 0.001 }, 14)])); S.add(M.cable, cable(arch({ ...big, y0: DADO }, 14), 0.2)); S.add(M.turq, reveal(arch(big, 14), 0, -0.3, false));
  for (const s of [-1, 1]) { const c = x + s * 1.36; S.add(M.pear, face(rect(c - 0.21, c + 0.21, 3.86, 4.28), [], { u0: c - 0.21, su: 0.42, v0: 3.86, sv: 0.42 }).translate(0, 0, 0.012)); }
  // the gilt tympanum with its turquoise drop, raised rims set with blue-grey cartouches, slim turned columns beside the opening
  const ty = arch({ ...big, y0: h + 0.1 }, 14); S.add(M.tymp, face(ty, [], { u0: x - big.w / 2, su: big.w, v0: h + 0.1, sv: big.w }).translate(0, 0, -0.29)); const ins = (m) => arch({ x, w: big.w - 2 * m, y0: 0, spring: big.spring, apex: big.apex - m * 1.3 }, 14);
  S.add(M.rim, moulding(ins(0.14), 0.13, 0.05).translate(0, 0, -0.29)); S.add(M.gold, moulding(ins(0.18), 0.03, 0.075).translate(0, 0, -0.29)); S.add(M.rim, strip(x - w / 2 - 0.2, x + w / 2 + 0.2, h, h + 0.13, -0.23)); S.add(M.gold, box(x - w / 2 - 0.2, x + w / 2 + 0.2, h - 0.02, h + 0.15, -0.68, -0.235));
  for (const s of [-1, 1]) { const a = x + s * w / 2, b = x + s * (big.w / 2 - 0.14); S.add(M.repousse, face(rect(Math.min(a, b), Math.max(a, b), 0, h)).translate(0, 0, -0.28)); S.add(M.gold, box(Math.min(a, a + s * 0.09), Math.max(a, a + s * 0.09), 0, h, -0.68, -0.24)); S.add(M.gold, new LatheGeometry([[0.05, 0], [0.05, 0.12], [0.032, 0.16], [0.03, 0.5], [0.034, 0.54], [0.03, 0.58], [0.03, 1.5], [0.036, 1.55], [0.03, 1.6], [0.028, 2.5], [0.05, 2.58], [0.05, 2.7]].map(([r, y]) => new Vector2(r, y)), 14).translate(a - s * 0.06, 0.02, -0.3)); }
  for (const s of [-1, 1]) { S.add(M.stone, box(s > 0 ? x + 1.31 : -W / 2, s > 0 ? W / 2 : x - 1.31, 0, DADO, 0, 0.04)); S.add(M.repousse, box(Math.min(x + s * w / 2, x + s * (w / 2 + 0.92)), Math.max(x + s * w / 2, x + s * (w / 2 + 0.92)), 0.03, 2.42, -0.8, -0.755)); }   // the two leaves folded right back against the hall's wall
  curtain(S, M, x, w / 2 + 0.02, h - 0.02, -0.72);
  return S;
}
const JAMB = [SIDE.iwan.z + SIDE.iwan.hw, SIDE.iwan.z - SIDE.iwan.hw];
export function shape(_, M) {   // numbers alone (shapes.js)
  const H = new Bag('portico'), E = new Bag(), V = new Bag(), [a, b] = JAMB, at = { x: SIDE.x - SIDE.iwan.d + 1.7 - X, w: 2.7 }, m = { tile: M.navyt, turq: M.turq, stone: M.stone, spot: M.roundel };
  place(H, bay(M, A.z0 - 0.01, a + 0.34), 0, 0, 0); place(H, bay(M, b - 0.34, A.z1, { window: true }), 0, 0, 0); place(H, crossArch({ ...m, spot: null }, W, A.h, A.spring, A.apex, 0.34, { ...at, skip: 1 }), 0, X, a + 0.34); place(H, crossArch(m, W, A.h, A.spring, A.apex, 0.34, { ...at, skip: 0 }), 0, X, b); place(H, doorway(M), 0, X, A.z1);
  shoeDesk(V, M); shoeStore(E, M, A.z0 - 0.02); byThePier(V, M, 9.35, 8.05);
  globe(H, M, X, 3.45, 4.9, A.h + A.rise - 0.02); globe(H, M, X, 3.45, -5.9, A.h + A.rise - 0.02);
  const B = new Bag('porticos'), F = new Bag('portico-floor'); for (const [k, L] of H.m) for (const g of L) { B.add(k, mirrorX(g)); B.add(k, g); } for (const [k, L] of E.m) for (const g of L) B.add(k, g); for (const [k, L] of V.m) for (const g of L) B.add(k, mirrorX(g));
  for (const s of [-1, 1]) { F.add(M.floor, box(Math.min(s * A.x0, s * A.x1), Math.max(s * A.x0, s * A.x1), -0.05, FLOOR - 0.004, A.z1 - 0.7, A.z0)); const L = []; for (let i = 0; i < 9; i++) { const z = 10.75 - i * 2.06, x0 = s * 9.42, x1 = s * 12.72, y = FLOOR + 0.008 + (i % 2) * 0.004, k = (i * 5 % 3 - 1) * 0.03; if (z - 2.0 < A.z1) break; L.push([[x0 + k, y, z], [x1 + k, y, z], [x1 + k, y, z - 2.03], [x0 + k, y, z - 2.03], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]); } F.add(M.rug, quads(L)); }
  return [B.group(false), F.group(false)];
}
export function build(ctx) {
  const G = new Group(), [w, fl] = shaped('porticos', shape, null, inside(ctx).M), [a, b] = JAMB; G.name = 'porticos'; const zs = [(A.z0 - 0.01 + a + 0.34) / 2, (b - 0.34 + A.z1) / 2], y = DADO + 0.12 + MURAL.sun, suns = [-1, 1].flatMap((q) => [[A.x0, zs[0], 1], [A.x1, zs[0], -1], [A.x0, zs[1], 1]].map(([x, z, d]) => [q * x, y, z, q * d]));   // on every closed wall
  G.add(w, fl, porchCarpets(ctx), porticoSuns(ctx, suns)); G.userData.floors = [fl]; return G;
}
