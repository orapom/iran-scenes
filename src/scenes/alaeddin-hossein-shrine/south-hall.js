// The south prayer hall from inside (photo int2015-2; plan in PLAN.md#inside): 48 x 23 m without a single column. Eleven by five
// bays of mirror vaults spring from capitals that hang in the air (hall-vaults.js). Wall piers on a carved
// dado of green-white marble, tall wooden doors with coloured fanlights along the north side, five windows at each end.
import { sliced } from './slices.js';
import { CylinderGeometry, Group } from 'three';
import { inside } from './inside.js';
import { DZ, FLOOR, SOUTH } from './inner-plan.js';
import { Bag, arch, box, face, quads, reveal } from './kit.js';
import { blind, guard, place, prisms, rect, strip } from './inner-kit.js';
import { hallCarpets } from './carpets-laid.js';

import { NB, couplets, northGlass } from './hall-north-sheets.js';
import { pierNames } from './hall-pier-names.js';
import { AISLE, build as southSide } from './hall-south-wall.js';
import { XS, ZS, build as vaults } from './hall-vaults.js';
import { EAST, paleDado, TOP, WEST, endWall } from './hall-ends.js';
export const meta = {
  id: 'alaeddin-hossein-shrine/south-hall', name: { fa: 'شبستان جنوبی از درون', en: 'The south prayer hall, inside' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 48.4, d: 23.5, h: 10.8 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#inside', 'places/alaeddin-hossein-shrine/NOTES.md#the-south-hall'],
  budget: { tris: 220000 },
};
const Q = { ...SOUTH, bz: (SOUTH.z0 - AISLE - SOUTH.z1) / SOUTH.nz };

export const build = sliced(function* (ctx) {
  const { M } = inside(ctx), G = new Group(), B = new Bag('hall-walls'), X = Q.x, z0 = Q.z0, z1 = Q.z1, P = Math.PI; G.name = 'south-hall';
  const xs = XS, zs = ZS;
  G.add(vaults(ctx)); yield;   // vaults, ribs, capitals, fans, bulbs: hall-vaults.js
  // the walls: up to the vaults, cut by doors and windows; local x along the wall
  const wall = (L, edges, holes, fill, o = {}) => { const S = new Bag(), top = Q.apex + 0.3; S.add(M.hStar, face(rect(-L / 2, L / 2, 0, top), holes.map((h) => arch({ y0: 0.001, ...h }, 14)))); for (const h of holes) { guard(S, M.hEdge, arch({ ...h, y0: h.y0 ?? 0 }, 14), 0.14, 0.06); if (!h.open) fill(S, h); else S.add(M.hNet, reveal(arch({ y0: 0, ...h }, 14), 0, -(h.open), false)); }
    const E = [...holes].filter((h) => !(h.y0 > 0.3)).sort((p, q) => p.x - q.x).map((h) => [h.x - h.w / 2 - 0.02, h.x + h.w / 2 + 0.02]); E.push([L / 2, L / 2]); let a = -L / 2; const sills = holes.filter((h) => h.y0 > 0.3); for (const [p, q] of E) { if (p - a > 0.05) { let c = a; for (const w of sills.filter((w) => w.x > a && w.x < p).sort((s, t) => s.x - t.x)) { dado(S, c, w.x - w.w / 2, Q.dado); dado(S, w.x - w.w / 2, w.x + w.w / 2, Math.min(Q.dado, w.y0)); c = w.x + w.w / 2; } dado(S, c, p, Q.dado); } a = q; }
    if (!o.glass) for (const [a, b] of o.gap ? [[-L / 2, -o.gap], [o.gap, L / 2]] : [[-L / 2, L / 2]]) { S.add(M.hEdge, strip(a, b, 4.72, 4.86, 0.03)); S.add(M.hScroll, face(rect(a, b, 4.86, 5.5)).translate(0, 0, 0.012)); S.add(M.hEdge, strip(a, b, 5.5, 5.64, 0.03)); S.add(M.hPlain, prisms(a, b, 5.64, 5.95, 0.02, 0.16, Math.round((b - a) / 0.3))); }
    for (const e of edges) if (!holes.some((h) => Math.abs(h.x - e) < h.w / 2 + 0.75)) { const w = 0.52, d = 0.42; S.add(o.glass ? o.glass.pier : M.hScroll, face(rect(e - w, e + w, Q.dado, Q.cap[0]), [], o.glass ? { u0: e - w, su: 2 * w, v0: Q.dado, sv: Q.cap[0] - Q.dado } : {}).translate(0, 0, d)); for (const s of [-1, 1]) { S.add(M.hStar, quads([[[e + s * w, Q.dado, 0], [e + s * w, Q.dado, d], [e + s * w, Q.cap[0], d], [e + s * w, Q.cap[0], 0], [s, 0, 0], [[0, 0], [d, 0], [d, 3.85], [0, 3.85]]]])); S.add(M.hEdge, box(e + s * w - 0.04, e + s * w + 0.04, Q.dado, Q.cap[0], d - 0.03, d + 0.03)); } if (o.glass) { const n = (g) => S.add(o.stone, g), f = d + 0.06, W = w + 0.06; n(face(rect(e - W, e + W, 0, Q.dado - 0.1), [], { u0: e - W, su: 2 * W, v0: 0, sv: Q.dado }).translate(0, 0, f)); for (const s of [-1, 1]) n(quads([[[e + s * W, 0, 0], [e + s * W, 0, f], [e + s * W, Q.dado - 0.1, f], [e + s * W, Q.dado - 0.1, 0], [s, 0, 0], [[0, 0], [0.4, 0], [0.4, 0.94], [0, 0.94]]]])); const c = box(e - w - 0.11, e + w + 0.11, Q.dado - 0.12, Q.dado, 0, d + 0.11), u = c.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.5, 0.955); n(c); }
      else { S.add(M.marble, box(e - w - 0.06, e + w + 0.06, 0, Q.dado - 0.12, 0, d + 0.06)); S.add(M.marble, box(e - w - 0.11, e + w + 0.11, Q.dado - 0.12, Q.dado, 0, d + 0.11)); S.add(M.marble, box(e - w - 0.1, e + w + 0.1, 0, 0.18, 0, d + 0.1)); S.add(M.onyx, box(e - w + 0.1, e + w - 0.1, 0.35, Q.dado - 0.3, d + 0.06, d + 0.075)); } }
    if (o.glass) mid.forEach((x, i) => { const w = i === (mid.length - 1) / 2 ? SOUTH.bx : SOUTH.bs; S.add(i % 2 ? o.glass.net : o.glass.rows, face([[x - w / 2, NB.y0], ...arch({ ...holes[i], y0: NB.y0 }, 14), [x + w / 2, NB.y0], [x + w / 2, NB.y1], [x - w / 2, NB.y1]], [], { u0: x - w / 2, su: w, v0: NB.y0, sv: NB.y1 - NB.y0 }).translate(0, 0, 0.014)); });
    for (const c of o.panels || []) blind(S, M.hScroll, M.hEdge, { x: c, w: 1.7, y0: 6.9, spring: 7.7, apex: 8.7 }, 0.1); return S; };
  const dado = (S, a, b, h) => { if (b - a < 0.04) return; S.add(M.marble, box(a, b, 0, h - 0.08, 0, 0.012)); S.add(M.marble, box(a, b, h - 0.08, h, 0, 0.035)); };
  const fan = (S, o, z, sp) => { S.add(M.fanLit, face(arch({ x: o.x, w: o.w, y0: sp, spring: Math.max(sp, o.spring), apex: o.apex }, 14), [], { u0: o.x - o.w / 2, v0: sp, su: o.w, sv: o.apex - sp }).translate(0, 0, z)); };
  const door = (S, o) => { const z = -0.32, sp = 2.35, w = o.w / 2; S.add(M.hPlain, reveal(arch({ ...o, y0: 0 }, 14), 0, z, false)); fan(S, o, z, sp); S.add(M.paneLit, face(rect(o.x - w, o.x + w, 0.8, sp), [], { u0: o.x - w, su: 0.32, v0: 0.8, sv: 0.52 }).translate(0, 0, z)); S.add(M.dark, box(o.x - w, o.x + w, 0, 0.8, z - 0.03, z + 0.05)); S.add(M.dark, box(o.x - w, o.x + w, sp - 0.07, sp + 0.07, z, z + 0.08)); for (const e of [-w + 0.05, -w / 2, 0, w / 2, w - 0.05]) S.add(M.dark, box(o.x + e - 0.05, o.x + e + 0.05, 0, sp, z, z + 0.07)); guard(S, M.dark, arch({ x: o.x, w: o.w - 0.2, y0: sp, spring: Math.max(sp, o.spring), apex: o.apex - 0.12 }, 14).map(([x, y]) => [x, y]), 0.1, -z - 0.24); for (const e of [-w * 0.75, -w * 0.25, w * 0.25, w * 0.75]) S.add(M.wood, box(o.x + e - w * 0.17, o.x + e + w * 0.17, 0.14, 0.66, z + 0.05, z + 0.065)); };
  const W = X * 2, D = z0 - z1, mid = xs.slice(0, -1).map((x, i) => (x + xs[i + 1]) / 2);
  place(B, wall(W, xs, mid.map((x) => ({ x, w: 2.7, spring: 2.45, apex: 4.05, open: Math.abs(x) < 0.1 ? 0.5 : 0 })), door, { panels: mid, glass: northGlass(ctx), stone: paleDado(ctx) }), 0, 0, z1); yield;   // north: eleven doors, the middle one open
  for (const s of [-1, 1]) for (const k of [0, 1]) { const x = s * (1.29 - k * 0.05), z = z1 - 0.55 - k * 0.66; B.add(M.dark, box(x - 0.02, x + 0.02, 0.05, 2.35, z - 0.64, z)); B.add(M.wood, box(x - 0.026, x + 0.026, 0.2, 0.75, z - 0.56, z - 0.08)); } B.add(M.dark, box(-1.35, 1.35, 2.35, 2.45, z1 - 0.42, z1 - 0.32)); fan(B, { x: 0, w: 2.7, spring: 2.45, apex: 4.05 }, z1 - 0.37, 2.45);
  // the ends: five bays under the five rows of vaults (hall-ends.js); beside them, over the aisle, a strip of plain net
  const cz = (zs[0] + zs[Q.nz]) / 2; for (const s of [-1, 1]) { const E = endWall(ctx, s > 0 ? EAST : WEST); E.rotation.y = -s * P / 2; E.position.set(s * X, 0, cz); G.add(E); yield;
    const S = new Bag(), l = z0 - zs[0]; S.add(M.hStar, face(rect(-D / 2, D / 2, TOP, Q.apex + 0.3))); S.add(M.hStar, face(rect(-l / 2, l / 2, 0, TOP)).translate(s * (D - l) / 2, 0, 0)); dado(S, s > 0 ? D / 2 - l : -D / 2, s > 0 ? D / 2 : -D / 2 + l, Q.dado); for (const k of [-2, -1, 0, 1, 2]) blind(S, M.hScroll, M.hEdge, { x: k * Q.bz + s * (cz - (z0 + z1) / 2), w: 1.7, y0: 7.35, spring: 7.9, apex: 8.8 }, 0.1); place(B, S, -s * P / 2, s * X, (z0 + z1) / 2); }
  { const c = cz; B.add(M.wood, box(X - 2.6, X - 0.1, 0.36, 0.42, c - 2.9, c + 2.9)); B.add(M.wood, box(X - 2.64, X - 0.06, 0, 0.36, c - 2.94, c + 2.94)); B.add(M.wood, box(X - 3.0, X - 2.64, 0, 0.18, c - 0.8, c + 0.8)); B.add(M.carved, box(X - 1.5, X - 1.1, 0.42, 1.5, c - 1.5, c - 0.95)); B.add(M.wood, box(X - 1.6, X - 1.02, 1.5, 1.56, c - 1.56, c - 0.89)); }
  yield; couplets(ctx, G, z1); yield; pierNames(ctx, G, z1 + 0.42, z0 - AISLE - 0.48);
  // south: piers, brick and tile, the amber bay (hall-south-wall.js)
  yield; G.add(southSide(ctx)); yield;
  // standing screens that part the men's and the women's places, in an L as in the photo; low tables by the doors
  const scr = []; for (let i = 0; i < 26; i++) scr.push([-6 + i * 0.66, -21.5 + DZ, 0]); for (let i = 0; i < 12; i++) scr.push([-6.35, -21.9 + DZ - i * 0.66, P / 2]);
  for (const [x, z, ry] of scr) { const T = new Bag(); T.add(M.screen, face(rect(-0.31, 0.31, 0.14, 1.89), [], { u0: -0.31, su: 0.62, v0: 0.14, sv: 1.75 })); T.add(M.wood, box(-0.31, 0.31, 0.05, 0.2, -0.04, 0.04)); for (const e of [-0.26, 0.26]) T.add(M.wood, box(e - 0.03, e + 0.03, 0, 0.07, -0.22, 0.22)); place(B, T, ry, x, z); }
  for (const x of [8.9, 13.3]) { B.add(M.wood, box(x - 0.6, x + 0.6, 0.66, 0.72, -31.5 + DZ, -31.0 + DZ)); for (const a of [-0.52, 0.52]) for (const b of [-31.44 + DZ, -31.06 + DZ]) B.add(M.wood, box(x + a - 0.025, x + a + 0.025, 0, 0.66, b - 0.025, b + 0.025)); }
  B.add(M.black, box(-X - 0.3, X + 0.3, 10.95, 11.0, z1 - 0.3, z0 + 0.3));
  const F = new Bag('hall-floor'); F.add(M.floor, box(-X, X, -0.05, FLOOR - 0.0115, z1, z0)); F.add(M.floor, box(-1.3, 1.3, -0.05, FLOOR + 0.006, z1 - 0.55, z1));
  const fl = F.group(false), W0 = B.group(false); yield; fl.add(hallCarpets(ctx)); G.add(W0, fl); G.userData.floors = [fl]; return G;
});
