// The tiled porticos along the east and west sides (photos bl14, ls27, ls31; plan in PLAN.md#inside): from the front porch
// north, through the side iwan, to a gilt doorway into the south hall. Each bay has a vault of turquoise tile with a
// yellow sun, great pointed medallions on the walls over a dado of pale marble, cross arches edged with a twisted rope of
// tile, strips of star tile on the piers, red carpets in a row, a wooden desk for shoes.
import { Group } from 'three';
import { inside } from './inside.js';
import { ALLEY, FLOOR } from './inner-plan.js';
import { SIDE } from './plan.js';
import { Bag, arch, box, face, mirrorX, moulding, quads, reveal } from './kit.js';
import { place, rect, vault } from './inner-kit.js';
import { globe, white } from './crystal.js';
import { DADO, crossArch, fit } from './porticos-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/porticos', name: { fa: 'رواق‌های کاشی شرقی و غربی', en: 'The tiled porticos, east and west' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 26, d: 17, h: 5.7 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#inside', 'places/alaeddin-hossein-shrine/NOTES.md#porticos'],
  budget: { tris: 30000 },
};
const A = { ...ALLEY, spring: 3.85, apex: 5.6 }, W = A.x1 - A.x0, X = (A.x0 + A.x1) / 2;
function bay(M, z0, z1, o = {}) {   // one vaulted bay between z0 (south) and z1, the east side
  const S = new Bag(), L = z0 - z1, zm = (z0 + z1) / 2; S.add(M.sun, fit(vault({ w: W, spring: A.spring, apex: A.apex, d: L, n: 12 })).translate(X, 0, z0));
  for (const s of [-1, 1]) { const T = new Bag(), h = A.spring, open = s > 0 && o.window, d = { x: L / 2 - 1.0, w: 0.95, y0: 0.0, spring: 1.75, apex: 2.3 }; T.add(M.yellow, face(rect(-L / 2, L / 2, DADO, h), open ? [arch({ ...d, y0: DADO })] : [])); const c = open ? -0.55 : 0, w = L - (open ? 2.3 : 1.0);
    T.add(M.mural, face(rect(c - w / 2, c + w / 2, DADO + 0.16, h - 0.08), [], { u0: c - w / 2, su: w, v0: DADO + 0.16 - 0.55, sv: 3.1 }).translate(0, 0, 0.012)); T.add(M.rope, moulding(rect(c - w / 2, c + w / 2, DADO + 0.16, h - 0.08), 0.05, 0.03, true));
    if (open) { for (const [a, b] of [[-L / 2, d.x - d.w / 2], [d.x + d.w / 2, L / 2]]) T.add(M.stone, box(a, b, 0, DADO, -0.02, 0.04)); T.add(M.stone, reveal(arch(d), 0, -0.35, false)); T.add(M.pane, face(arch(d), [], { su: 0.32, sv: 0.4 }).translate(0, 0, -0.34)); T.add(M.rope, moulding(arch({ ...d, y0: DADO }), 0.06, 0.03)); } else { T.add(M.stone, box(-L / 2, L / 2, 0, DADO, -0.02, 0.04)); T.add(M.rope, box(-L / 2, L / 2, DADO, DADO + 0.05, 0, 0.05)); }
    place(S, T, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? A.x1 : A.x0, zm); }
  return S;
}
function doorway(M) {   // the way into the south hall: a rope arch, a gilt tympanum and jambs (ls27)
  const S = new Bag(), D = A.door, x = D.x - X, w = D.w, big = { x, w: 2.7, y0: 0, spring: 3.0, apex: 4.45 }, h = 2.75;
  S.add(M.yellow, face(arch({ x: 0, w: W, y0: 0, spring: A.spring, apex: A.apex }, 12), [arch({ ...big, y0: 0.001 }, 14)])); S.add(M.rope, moulding(arch(big, 14), 0.2, 0.09)); S.add(M.yellow, reveal(arch(big, 14), 0, -0.3, false));
  S.add(M.repousse, face([[x - 1.35, 0], ...arch({ ...big }, 14).slice(1, -1), [x + 1.35, 0], [x + w / 2 + 0.1, 0], [x + w / 2 + 0.1, h], [x - w / 2 - 0.1, h], [x - w / 2 - 0.1, 0]]).translate(0, 0, -0.29)); for (const s of [-1, 1]) S.add(M.gold, box(x + s * (w / 2 + 0.05) - 0.05, x + s * (w / 2 + 0.05) + 0.05, 0, h, -0.75, -0.24)); S.add(M.gold, box(x - w / 2 - 0.1, x + w / 2 + 0.1, h, h + 0.1, -0.75, -0.24));
  for (const s of [-1, 1]) { S.add(M.stone, box(s > 0 ? x + 1.36 : -W / 2, s > 0 ? W / 2 : x - 1.36, 0, DADO, 0, 0.04)); S.add(M.gold, box(x + s * (w / 2 - 0.02) - 0.02, x + s * (w / 2 - 0.02) + 0.02, 0.03, h - 0.02, -1.55, -0.72)); }   // the two leaves stand open into the hall
  return S;
}
export function build(ctx) {
  const { M } = inside(ctx), H = new Bag('portico'), G = new Group(), I = SIDE.iwan, a = I.z + I.hw, b = I.z - I.hw, m = { tile: M.greyt, rope: M.rope, star: M.startile, stone: M.stone }; G.name = 'porticos';
  place(H, bay(M, A.z0 - 0.3, a + 0.34), 0, 0, 0); place(H, bay(M, b - 0.34, A.z1, { window: true }), 0, 0, 0); place(H, crossArch(m, W, A.spring, A.apex), 0, X, a + 0.34); place(H, crossArch(m, W, A.spring, A.apex), 0, X, b); place(H, crossArch(m, W, A.spring, A.apex, 0.3), 0, X, A.z0); place(H, doorway(M), 0, X, A.z1);
  // the desk for shoes: a tall wooden cabinet with turned columns, a counter and glass below (bl14)
  { const x0 = A.x0 + 0.05, z0 = 3.1, z1 = 6.3; H.add(M.wood, box(x0, x0 + 0.62, 0.03, 0.95, z0, z1)); H.add(M.dark, box(x0, x0 + 0.72, 0.95, 1.02, z0 - 0.05, z1 + 0.05)); H.add(M.wood, box(x0, x0 + 0.35, 1.02, 2.35, z0, z1)); H.add(M.dark, box(x0, x0 + 0.6, 2.35, 2.5, z0 - 0.05, z1 + 0.05)); for (let z = z0 + 0.4; z < z1; z += 0.8) { H.add(M.dark, box(x0 + 0.62, x0 + 0.635, 0.15, 0.85, z - 0.33, z + 0.33)); H.add(M.dark, box(x0 + 0.35, x0 + 0.365, 1.12, 2.25, z - 0.33, z + 0.33)); H.add(M.panel, box(x0 + 0.365, x0 + 0.38, 1.2, 2.17, z - 0.25, z + 0.25)); } for (const z of [z0, (z0 + z1) / 2, z1]) H.add(M.wood, box(x0 + 0.48, x0 + 0.56, 1.02, 2.35, z - 0.04, z + 0.04)); }
  white(H, M, X, 3.15, (a + b) / 2, 0.4, 8.6); globe(H, M, X, 3.6, 4.9, 5.5); globe(H, M, X, 3.6, -5.9, 5.5);
  const B = new Bag('porticos'), F = new Bag('portico-floor'); for (const [k, L] of H.m) for (const g of L) { B.add(k, mirrorX(g)); B.add(k, g); }
  for (const s of [-1, 1]) { F.add(M.floor, box(Math.min(s * A.x0, s * A.x1), Math.max(s * A.x0, s * A.x1), -0.05, FLOOR - 0.004, A.z1 - 0.7, A.z0)); const w = 1.0, L = []; for (let i = 0; i < 5; i++) { const z = 7.0 - i * 3.12; L.push([[s * X - w, FLOOR + 0.008, z], [s * X + w, FLOOR + 0.008, z], [s * X + w, FLOOR + 0.008, z - 3.0], [s * X - w, FLOOR + 0.008, z - 3.0], [0, 1, 0], [[0, 0], [0, 1], [1, 1], [1, 0]]]); } F.add(M.rug, quads(L)); }
  const fl = F.group(false); G.add(B.group(false), fl); G.userData.floors = [fl]; return G;
}
