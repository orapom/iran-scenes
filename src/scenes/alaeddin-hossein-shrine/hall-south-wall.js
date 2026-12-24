// The mirrored hall's south side (v-574Ih-36, -63, -126, -153; v-3m9J8-53, -63, -171; v-msi8ag9-12; ag-09): a row of square mirrored piers on carved
// pale marble, standing free before a wall of yellow brick and tile in two storeys, five bays on each side of a middle bay that is lined in
// amber glass over the door to the zarih, its carved leaves open under a fan light. Low arches lead to the rooms beside the zarih and to the
// tiled porticos; the outer bays have windows with pierced white grilles. The words of the band are not legible: ornament.
import { CylinderGeometry, Group, Mesh } from 'three';
import { neon } from './neon-words.js';
import { archAt } from '../../lib/shrine/arch.js';
import { facetGeometry, fans } from './crisp-mirror.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { DZ, FLOOR, PIERS, SOUTH } from './inner-plan.js';
import { guard, place, prisms, rect } from './inner-kit.js';
import { FIELDS } from './portico-sheets.js';
import { Bag, arch, box, face, moulding, quads, reveal } from './kit.js';
import { paleDado } from './hall-ends.js';
import { roomLight } from './room-kit.js';
import { FACE, bay, bayMats, verses } from './hall-bays.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-south-wall', name: { fa: 'ضلع جنوبی شبستان: ستون‌های آینه و طاقنمای کهربایی', en: "The hall's south side: mirrored piers and the amber bay" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 48.4, d: 2.2, h: 9.6 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-rooms-new-evidence-of-pass-6'],
  budget: { tris: 40000 },
};
export const AISLE = 1.7;   // from the wall to the piers' middle; the vaults begin there
export const LOW = PIERS.doors.map((x) => [x, 1.5, 2.62, 3.37]);   // the ways through on each side: x, width, springing, tip
export function build(ctx) {
  const { M: X } = shared(ctx), { M } = inside(ctx), Q = SOUTH, L = Q.x * 2, H = 9.65, S = new Bag('south-side'), G = new Group(); G.name = 'hall-south-side';
  const R = roomLight(ctx, { box: [-Q.x - 1, Q.x + 1, 0, 13, -34 + DZ, Q.z0 + 0.6], amb: 0.44, win: [[-20, 2.8, -10.4, 0.7], [20, 2.8, -10.4, 0.7], [-12, 3, -25, 1.6], [12, 3, -25, 1.6], [0, 3, -28, 1.6]].map(([x, y, z, k]) => [x, y, z + DZ, k]), lamp: [[-14, 5.4, -13.5, 1.0], [14, 5.4, -13.5, 1.0], [-5.5, 5.4, -13.5, 0.8], [5.5, 5.4, -13.5, 0.8]].map(([x, y, z, k]) => [x, y, z + DZ, k]) });
  const brick = R.mat(X.brick.map, { col: '#c0bcc4' }), blue = R.mat(X.side2.map, { per: [1.2, 1.2] }), field = R.mat(X.pGrey.map, { per: [FIELDS.per * 0.7, FIELDS.per * 0.7], col: '#dde2e6' }), net = R.mat(X.girih.map, { per: [1.2, 1.2], col: '#cfd4d6' }), band = R.mat(X.mosqueNavy.map, { per: [1.9, 0.72] }), rim = R.mat(X.brick.map, { col: '#b0a8a8', two: true }), dark = R.mat(null, { col: '#5a3524' }), white = R.mat(null, { col: '#dfe4e2' });
  // local frame: x along the wall (turned round, so x = -scene x), y up, z into the hall; every bay's middle between two piers (SOUTH.xs)
  const mids = Q.xs.slice(0, -1).map((x, i) => (x + Q.xs[i + 1]) / 2), ways = LOW.flatMap(([x, w, s, a]) => [-1, 1].map((e) => ({ x: e * x, w, y0: 0.001, spring: s, apex: a }))), door = { x: 0, w: 2.1, y0: 0.001, spring: 2.6, apex: 3.75 };
  const up = mids.filter((x) => Math.abs(x) > 1).flatMap((x) => [[0, 1.3, 7.15], [-1.12, 0.46, 7.12], [1.12, 0.46, 7.12]].map(([e, w, spring]) => ({ x: x + e, w, y0: 6.3, spring, apex: spring + w / 2, round: true }))), alleys = ways.filter((q) => Math.abs(q.x) > 10 && Math.abs(q.x) < 12), AW = 2.17, rec = FACE - 0.12, B0 = bayMats(ctx);
  // the ten bays (hall-bays.js); the porticos' doors come out behind the third pier from the middle, into a low lobby that opens to the bays on both sides
  for (const x of mids) { const a = Math.abs(x), e = Math.sign(x); if (a < 1) continue; const way = ways.filter((q) => Math.abs(q.x - x) < 1.6 && !alleys.includes(q)), off = way.length ? way[0].x - x : 0; bay(S, ctx, x, { ways: way.length ? way : null, door: !way.length, wins: [-1.02, 1.02], open: 0 }); void off; void e; void a; }
  for (const o of alleys) { const x = Math.sign(o.x) * 11.27, x0 = x - 0.78, x1 = x + 0.78; S.add(B0.brick, face(rect(x0 - 0.6, x1 + 0.6, 0, 2.5), [arch({ ...o, y0: 0.001, spring: 2.4, apex: 2.49 }, 6)]).translate(0, 0, -0.004)); S.add(B0.brick, box(x0, x1, 2.5, 2.54, 0, FACE)); guard(S, B0.wood, arch({ ...o, y0: 0, spring: 2.4, apex: 2.48 }, 6), 0.06, 0.03); }
  // the upper wall stands back a hand's breadth behind the bays' face
  for (const s of [-1, 1]) S.add(B0.brick, face(rect(s < 0 ? -L / 2 : AW, s < 0 ? -AW : L / 2, 5.5, 8.75), up.filter((o) => o.x * s > 0).map((o) => arch(o, 10))).translate(0, 0, rec)); for (const e of [-1, 1]) S.add(B0.brick, face(rect(e < 0 ? -L / 2 : 24.2 - 0.0, e < 0 ? -L / 2 + 0.001 : L / 2, 0, 5.5)).translate(0, 0, FACE));
  // over them, bay by bay, one broad window under a coloured fan between two narrow ones, amber panes below (dh-hall-up)
  for (const o of up) { const h = o.w / 2; S.add(B0.brick, reveal(arch(o, 10), rec, rec - 0.3)); guard(S, B0.brick, arch(o, 10), 0.1, rec + 0.03); S.add(M.amberPane, face(rect(o.x - h, o.x + h, 6.3, o.spring), [], { u0: o.x - h, su: h > 0.4 ? 0.325 : 0.23, v0: 6.3, sv: 0.43 }).translate(0, 0, rec - 0.3)); S.add(M.pFan, face(arch({ ...o, y0: o.spring - 0.01 }, 10), [], { u0: o.x - h, su: o.w, v0: o.spring, sv: h }).translate(0, 0, rec - 0.3)); guard(S, dark, arch({ ...o, w: o.w - 0.1, y0: 6.32, apex: o.apex - 0.05 }, 10), 0.05, rec - 0.24, true); if (h > 0.4) { S.add(dark, box(o.x - 0.025, o.x + 0.025, 6.3, 7.15, rec - 0.3, rec - 0.24)); S.add(dark, box(o.x - h, o.x + h, 7.12, 7.18, rec - 0.3, rec - 0.23)); } }
  for (const s of [-1, 1]) { const a = s < 0 ? -L / 2 : AW, b = s < 0 ? -AW : L / 2; S.add(white, box(a, b, 8.15, 8.22, rec, rec + 0.05)); S.add(blue, face(rect(a, b, 8.22, 8.75)).translate(0, 0, rec + 0.014)); S.add(M.hPlain, face(rect(a, b, 8.75, H)).translate(0, 0, rec + 0.02)); }
  // the piers: square, 0.96 m, marble foot with a cap and a carved panel on each face, mirror work in long panels above, a beam over them all
  const pale = paleDado(ctx); for (const x of Q.xs) { const w = 0.48, z = AISLE, U = new Bag(); for (let k = 0; k < 4; k++) { const T = new Bag(); T.add(B0.pier, face(rect(-w, w, Q.dado, 7.3), [], { u0: -w, su: 0.96, v0: Q.dado, sv: 1.35 }).translate(0, 0, w)); T.add(pale, face(rect(-w - 0.05, w + 0.05, 0, Q.dado - 0.1), [], { u0: -w - 0.05, su: 2 * w + 0.1, sv: Q.dado }).translate(0, 0, w + 0.05)); for (const e of [-1, 1]) T.add(M.hCame, box(e * w - 0.02, e * w + 0.02, Q.dado, 7.3, w - 0.02, w + 0.018)); place(U, T, k * Math.PI / 2, 0, 0); }
    U.add(M.marble, box(-w - 0.11, w + 0.11, Q.dado - 0.1, Q.dado + 0.02, -w - 0.11, w + 0.11)); U.add(M.marble, box(-w - 0.1, w + 0.1, 0, 0.18, -w - 0.1, w + 0.1)); place(S, U, 0, Math.max(-L / 2 + 0.3, Math.min(L / 2 - 0.3, x)), z); }
  for (const [a, b] of [[-L / 2, -AW], [AW, L / 2]]) { S.add(M.hScroll, box(a, b, 7.3, 7.85, AISLE - 0.36, AISLE + 0.36)); for (const r of [0, 1]) S.add(M.hStar, r ? face(rect(-b, -a, 7.85, H + 1)).rotateY(Math.PI).translate(0, 0, AISLE - 0.3) : face(rect(a, b, 7.85, H + 1)).translate(0, 0, AISLE - 0.3)); S.add(M.hNet, quads([[[a, H, 0], [b, H, 0], [b, H, AISLE - 0.3], [a, H, AISLE - 0.3], [0, -1, 0], [[0, 0], [b - a, 0], [b - a, 1.4], [0, 1.4]]]])); }
  for (const x of mids) { S.add(M.bulb, new CylinderGeometry(0.045, 0.045, 0.16, 8).translate(x + 1.1, 5.1, AISLE + 0.9)); S.add(M.black, new CylinderGeometry(0.03, 0.05, 0.08, 8).translate(x + 1.1, 5.22, AISLE + 0.9)); };
  // the middle bay: cheeks from the piers to the wall, all in amber glass; a hood of stepped rows of niches over the door
  // (dh-hall-up: above a cornice a deep pointed hood of folded fans in amber glass, row upon row, its edge a pale moulding under the hall's own arch; in its middle a small latticed window)
  const amb = M.hAmber, D = AISLE - 0.4, y0 = 5.3, y1 = 9.2, sp = 7.0, half = (y) => (y <= sp ? 1 : archAt(AW, sp, y1, Math.min(y, y1 - 0.002), 1.9) / AW), side = (y) => (y < sp ? 1 : half(y));
  for (const e of [-1, 1]) { const x = e * AW; S.add(amb, quads([[[x, Q.dado, 0], [x, Q.dado, D], [x, y0, D], [x, y0, 0], [-e, 0, 0], [[0, 0], [1.3, 0], [1.3, 3.4], [0, 3.4]]]])); S.add(M.marble, box(Math.min(x, x + e * 0.1), Math.max(x, x + e * 0.1), 0, Q.dado, 0, D)); S.add(M.marble, box(Math.min(x - e * 0.06, x + e * 0.1), Math.max(x - e * 0.06, x + e * 0.1), Q.dado - 0.1, Q.dado + 0.02, 0, D));
    { const T = new Bag(); guard(T, M.hAmberEdge, rect(0.18, D - 0.14, Q.dado + 0.2, y0 - 0.35), 0.06, 0.03, true); place(S, T, -e * Math.PI / 2, x, e > 0 ? 0 : D); } }
  S.add(amb, face(rect(-AW, AW, Q.dado, y0), [arch({ ...door, y0: Q.dado + 0.001 }, 14)])); guard(S, M.hAmberEdge, arch({ x: 0, w: 2.9, y0: Q.dado, spring: 3.0, apex: 4.5 }, 14), 0.07, 0.04); for (const [a, b] of [[-AW, -1.05], [1.05, AW]]) { S.add(M.marble, box(a, b, 0, Q.dado - 0.1, -0.02, 0.04)); S.add(M.marble, box(a, b, Q.dado - 0.1, Q.dado + 0.02, -0.02, 0.09)); S.add(M.onyx, box(a + 0.2, b - 0.2, 0.36, Q.dado - 0.4, 0.04, 0.055)); }
  S.add(M.hAmberEdge, prisms(-AW, AW, y0 - 0.26, y0, 0.02, 0.2, 15)); for (const e of [-1, 1]) { const T = new Bag(); T.add(M.hAmberEdge, prisms(0, D, y0 - 0.26, y0, 0.02, 0.2, 5)); place(S, T, -e * Math.PI / 2, e * AW, e > 0 ? 0 : D); }
  { const Y = (f) => y0 + (y1 - y0) * f, at = (a, f) => { const t = Math.max(0, Math.min(1, a)) * Math.PI, q = side(Y(f)); return [-Math.cos(t) * AW * q, Y(f), D - Math.pow(Math.sin(t), 0.8) * D * Math.min(1, Math.pow(q, 0.7))]; }, nor = (a, f) => { const p = at(a, f), v = [-p[0], -0.8 * f * 2, (D - p[2]) + 0.35], l = Math.hypot(...v); return v.map((e) => e / l); };
    const rows = Array.from({ length: 11 }, (_, i) => [i / 11, (i + 1.35) / 11, Math.max(3, Math.round(15 * side(Y((i + 0.5) / 11))))]), hood = new Mesh(facetGeometry(fans(at, nor, rows, { pleats: 6, deep: 0.09, fold: 0.03 }), (a) => [-a[0], -0.5, 1.5 - a[2]], 23), M.hAmberFans); hood.rotation.y = Math.PI; hood.position.z = Q.z0; hood.userData.noCollide = true; G.add(hood);
    const B = []; for (let i = 0; i < 16; i++) for (let k = 0; k < 11; k++) { const o = (a, f) => { const p = at(a, f), q = nor(a, f); return p.map((v, j) => v - q[j] * 0.1); }; B.push([o(i / 16, k / 11), o((i + 1) / 16, k / 11), o((i + 1) / 16, (k + 1) / 11), o(i / 16, (k + 1) / 11), nor((i + 0.5) / 16, (k + 0.5) / 11), [[0, 0], [1, 0], [1, 1], [0, 1]]]); } S.add(M.hAmberBack, quads(B)); }
  { const A = arch({ x: 0, w: AW * 2, y0: sp, spring: sp, apex: y1 }, 14), n = (A.length - 1) / 2; for (const L of [[[-AW, H + 1], ...A.slice(0, n + 1), [0, H + 1]], [[0, H + 1], ...A.slice(n), [AW, H + 1]]]) S.add(M.hStar, face(L).translate(0, 0, AISLE - 0.3)); guard(S, M.hCame, arch({ x: 0, w: AW * 2 - 0.1, y0: y0, spring: sp, apex: y1 - 0.06 }, 14), 0.16, AISLE - 0.24); for (const e of [-1, 1]) S.add(M.hStar, box(e * AW - 0.02, e * AW + 0.02, y0, H + 1, D, AISLE - 0.3)); }
  { const w = { x: 0, w: 0.62, y0: 5.62, spring: 6.3, apex: 6.72 }; S.add(M.pane, face(arch(w, 10), [], { u0: -0.31, su: 0.2, v0: 5.6, sv: 0.3 }).translate(0, 0, 0.16)); guard(S, M.dark, arch(w, 10), 0.06, 0.24, true); }
  // the door to the zarih: carved frame, fan light, two leaves folded back into the passage; its other side toward the tomb in clear mirror
  { const z = -0.7; guard(S, M.carved, arch({ ...door, y0: 0 }, 14), 0.16, 0.07); S.add(M.carved, reveal(arch({ ...door, y0: 0 }, 14), 0, z, false)); S.add(M.fan, face(arch({ ...door, y0: 2.62, spring: 2.63 }, 14), [], { u0: -1.05, su: 2.1, v0: 2.62, sv: 1.13 }).translate(0, 0, -0.2)); S.add(M.carved, box(-1.05, 1.05, 2.5, 2.64, -0.26, -0.12)); for (const e of [-1, 1]) { S.add(M.carved, box(e * 1.0 - 0.035, e * 1.0 + 0.035, 0.04, 2.48, -1.3, -0.3)); } S.add(M.star, face(rect(-AW, AW, 0, 7.1), [arch(door, 14)]).rotateY(Math.PI).translate(0, 0, z)); guard(S, M.edge, arch({ ...door, y0: 0 }, 14), 0.1, 0.0); }
  const T = new Bag('hall-south-side'); place(T, S, Math.PI, 0, Q.z0); const g = T.group(false); g.name = 'hall-south-side'; void FLOOR; G.add(g); verses(ctx, G, Q.z0); { const N = neon(); N.rotation.y = Math.PI; N.position.set(0, 4.35, Q.z0 - AISLE + 0.25); G.add(N); } return G;
}
