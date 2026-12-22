// The new hut of the third camp (بارگاه سوم), 4,240 m: dark stone walls, a big gable to the valley with a lower
// one before it, orange barge boards, a terrace on a stone plinth. Footprint from the map (15.7 x 22.3 m); heights,
// windows and fittings from photos. Inside: the dining hall in the front wing (its stone walls, boarded ceiling and
// blue plastic tables as photographed), and rooms and a dormitory of steel bunks; which room lies where is not
// published, so the plan behind the hall is a likely one. Local metres: +z the front, y = 0 the ground floor.
import { Group } from 'three';
import { kit } from './shapes.js';
import { campMaterials } from './materials.js';

export const meta = {
  id: 'damavand/third-camp-hut', name: { fa: 'پناهگاه بارگاه سوم', en: 'Third camp hut' }, kind: 'building', place: 'damavand', made: 'code',
  size: { w: 15.7, d: 22.3, h: 10 }, sources: ['NOTES.md', 'SOURCES.md hut-new-1.jpg', 'SOURCES.md hut-new-2.jpg', 'SOURCES.md hut-new-4.jpg', 'SOURCES.md hut-new-5.jpg'], budget: { tris: 16000 },
};
export const PLACE = { x: 4298.1, z: -10317.7, yaw: 0.695, up: 1.25 };   // the middle, the way +z looks (rotation about y), the floor over the ground

const X = 7.85, ZB = -11.15, ZM = 4.4, ZF = 9.6, EX0 = -4.7, EX1 = 7, T = 0.5, U = 2.95, EAVE = 5.7, RIDGE = 9, EE = 2.95, EXM = (EX0 + EX1) / 2, ER = 5.1;
const WIN = [1.0, 2.1], DOOR = 2.05, HALL = 2.9;   // sill and head; the hall's ceiling
const STAIR = { x0: 5.9, x1: 7.35, z0: -5.4, z1: -0.9 };          // rises toward -z
const GX = 1.05;                                                   // half the corridor

// windows in the outer walls, [from, to]
const W_SIDE = [[-9.6, -8.4], [-6.0, -4.8], [-2.4, -1.2], [1.2, 2.4]], W_BACK = [[-5.6, -4.4], [3.6, 4.8]], W_FRONT = [[-3.6, -2.3], [4.6, 5.9]], D_FRONT = [0.7, 1.75];

export function build({ M = campMaterials() } = {}) {
  const g = new Group(), K = kit(), o = M.out, holes = (l, y = 0) => l.map(([a, b]) => [a, b, WIN[0] + y, WIN[1] + y]);
  // ---- outside walls (the stone shows inside the hall too)
  for (const s of [-1, 1]) K.wall(o.stone, 'z', ZB, ZM + T / 2, s * (X - T / 2), T, 0, EAVE, [...holes(W_SIDE), ...holes(W_SIDE.slice(0, 3), U)]);
  K.wall(o.stone, 'x', -X + T, X - T, ZB + T / 2, T, 0, EAVE, [...holes(W_BACK), ...holes(W_BACK, U)]);
  K.wall(o.stone, 'x', -X + T, X - T, ZM, T, 0, EAVE, [[-GX, GX, 0, 2.3], [-6.9, -5.6, WIN[0], WIN[1]]]);
  const slope = (x) => EAVE + (RIDGE - EAVE) * (1 - Math.abs(x) / X);
  for (const [z, f] of [[ZM + T / 2, 1], [ZB, -1]]) {   // the gables, the front one with its window
    const tri = (x0, x1, y) => { const q = [[x0, y, z], [x1, y, z], [x1, slope(x1), z], ...(x0 < 0 && x1 > 0 ? [[0, RIDGE, z]] : []), [x0, slope(x0), z]]; K.poly(o.stone, f > 0 ? q : q.reverse()); };
    tri(-X, -0.6, EAVE); tri(0.6, X, EAVE); tri(-0.6, 0.6, 7.3); const q = [[-0.6, EAVE, z], [0.6, EAVE, z], [0.6, 6.25, z], [-0.6, 6.25, z]]; K.poly(o.stone, f > 0 ? q : q.reverse());
  }
  for (const s of [EX0 + T / 2, EX1 - T / 2]) K.wall(o.stone, 'z', ZM + T / 2, ZF, s, T, 0, EE, [[6.3, 7.5, WIN[0], WIN[1]]]);
  K.wall(o.stone, 'x', EX0 + T, EX1 - T, ZF - T / 2, T, 0, EE, [...holes(W_FRONT), [...D_FRONT, 0, DOOR]]);
  { const es = (x) => EE + (ER - EE) * (1 - Math.abs(x - EXM) / ((EX1 - EX0) / 2)); K.poly(o.stone, [[EX0, EE, ZF], [EX1, EE, ZF], [EXM, es(EXM), ZF]]); }
  // the plinth, the terrace and its steps
  K.box(o.stone, -X, -5, ZB, X, 0, ZM + T / 2, 't'); K.box(o.stone, EX0 - 0.6, -5, ZM, EX1 + 0.85, -0.02, ZF + 2.6, 't'); K.box(o.concrete, EX0 - 0.6, -0.1, ZF, EX1 + 0.85, 0, ZF + 2.6);
  for (let i = 0; i < 7; i++) K.box(o.concrete, 0, -5, ZF + 2.6 + i * 0.32, 2.5, -0.18 * (i + 1), ZF + 2.92 + i * 0.32, 'b');
  for (const [a, b] of [[EX0 - 0.5, 0], [2.5, EX1 + 0.75]]) { K.box(o.trim, a, 0.95, ZF + 2.5, b, 1.0, ZF + 2.55); K.box(o.trim, a, 0.5, ZF + 2.5, b, 0.53, ZF + 2.53); const n = Math.ceil((b - a) / 1.4); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; K.box(o.trim, x - 0.03, 0, ZF + 2.49, x + 0.03, 1, ZF + 2.55); } }
  // ---- roofs: sheets with an overhang, orange boards along every edge
  function roof(xm, hw, ye, yr, z0, z1, ov) {
    const k = (yr - ye) / hw, e = hw + ov, yo = ye - k * ov, t = 0.16;
    for (const s of [-1, 1]) {
      const a = [xm + s * e, yo + t, z0], b = [xm + s * e, yo + t, z1], c = [xm, yr + t, z1], d = [xm, yr + t, z0], u = (p) => [p[0], p[1] - t, p[2]];
      K.poly(o.roof, s > 0 ? [a, d, c, b] : [a, b, c, d]); K.poly(o.wood, s > 0 ? [u(a), u(b), u(c), u(d)] : [u(a), u(d), u(c), u(b)]);
      const h = 0.3; for (const [z, f] of [[z1, 1], [z0, -1]]) for (const w of [0, 0.05]) { const q = [[xm + s * e, yo - h + t + 0.06, z + f * w], [xm, yr - h + t + 0.06, z + f * w], [xm, yr + t + 0.06, z + f * w], [xm + s * e, yo + t + 0.06, z + f * w]]; K.poly(o.trim, (s * f > 0) === (w > 0) ? q.reverse() : q); }
      K.box(o.trim, s > 0 ? xm + e - 0.02 : xm - e - 0.05, yo - 0.1, z0, s > 0 ? xm + e + 0.05 : xm - e + 0.02, yo + t + 0.06, z1);
    }
  }
  roof(0, X, EAVE, RIDGE, ZB - 0.7, ZM + T / 2 + 0.9, 0.55); roof(EXM, (EX1 - EX0) / 2, EE, ER, ZM + T / 2, ZF + 0.9, 0.5);
  // ---- windows: orange lintel, cream frame, two leaves; doors
  function window_(axis, at, a, b, lo, hi, dir) {
    const f = 0.06, z0 = at - 0.05, z1 = at + 0.05, m = (a + b) / 2, put = (mm, p, q, l, h, d0 = z0, d1 = z1) => (axis === 'x' ? K.box(mm, p, l, d0, q, h, d1) : K.box(mm, d0, l, p, d1, h, q));
    put(o.frame, a, b, lo, lo + f); put(o.frame, a, b, hi - f, hi); for (const p of [a, m - f / 2, b - f]) put(o.frame, p, p + f, lo, hi); put(o.frame, a, b, lo + (hi - lo) * 0.62, lo + (hi - lo) * 0.62 + 0.035);
    put(M.glass, a, b, lo, hi, at - 0.005, at + 0.005); for (const s of [-1, 1]) put(o.trim, a - 0.12, b + 0.12, hi, hi + 0.13, at + s * T / 2 - 0.05, at + s * T / 2 + 0.05); put(o.concrete, a - 0.05, b + 0.05, lo - 0.05, lo, at - T / 2 - 0.05, at + T / 2 + 0.05);
  }
  for (const s of [-1, 1]) { for (const [a, b] of W_SIDE) window_('z', s * (X - T / 2), a, b, ...WIN); for (const [a, b] of W_SIDE.slice(0, 3)) window_('z', s * (X - T / 2), a, b, WIN[0] + U, WIN[1] + U); }
  for (const [a, b] of W_BACK) for (const y of [0, U]) window_('x', ZB + T / 2, a, b, WIN[0] + y, WIN[1] + y);
  for (const [a, b] of W_FRONT) window_('x', ZF - T / 2, a, b, ...WIN); window_('x', ZM, -6.9, -5.6, ...WIN); window_('x', ZM + 0.1, -0.6, 0.6, 6.25, 7.3); window_('x', ZB + 0.15, -0.6, 0.6, 6.25, 7.3);
  for (const s of [EX0 + T / 2, EX1 - T / 2]) window_('z', s, 6.3, 7.5, ...WIN);
  K.box(o.trim, D_FRONT[0] - 0.1, 0, ZF - T, D_FRONT[0], DOOR + 0.1, ZF + 0.03); K.box(o.trim, D_FRONT[1], 0, ZF - T, D_FRONT[1] + 0.1, DOOR + 0.1, ZF + 0.03); K.box(o.trim, D_FRONT[0] - 0.1, DOOR, ZF - T, D_FRONT[1] + 0.1, DOOR + 0.12, ZF + 0.03);
  K.box(o.door, D_FRONT[1] - 0.02, 0.02, ZF - T - 0.95, D_FRONT[1] + 0.04, DOOR, ZF - T);   // the door, open
  K.meshes((m) => g.add(m));
  // ---- inside
  const inner = new Group(), lamps = []; g.add(inner); g.userData.inner = inner;
  const wv = (axis, at, a, b, y, n) => (axis === 'x' ? [(a + b) / 2, (WIN[0] + WIN[1]) / 2 + y, at, (b - a) * 1.1, 0, n] : [at, (WIN[0] + WIN[1]) / 2 + y, (a + b) / 2, (b - a) * 1.1, n, 0]);
  function room(wins, lights, fn) { const I = M.inside(wins, lights), k = kit(); fn(I, k); for (const l of lights) { k.box(I.frame, l[0] - 0.02, l[1] + 0.12, l[2] - 0.02, l[0] + 0.02, l[1] + 0.4, l[2] + 0.02); k.box(M.lamp, l[0] - 0.06, l[1] - 0.05, l[2] - 0.06, l[0] + 0.06, l[1] + 0.12, l[2] + 0.06); } k.meshes((m) => inner.add(m)); }
  const shell = (I, k, x0, x1, z0, z1, y0, y1, wall, gaps = {}) => {   // a room's faces, with openings left out (holes per side)
    const side = (axis, at, a, b, f, hs = []) => { const put = (p, q, lo, hi) => { if (q - p < 0.01 || hi - lo < 0.01) return; const r = axis === 'x' ? [[p, lo, at], [q, lo, at], [q, hi, at], [p, hi, at]] : [[at, lo, q], [at, lo, p], [at, hi, p], [at, hi, q]]; k.poly(wall, f > 0 ? r : r.reverse()); }; let c = a; for (const [p, q, lo, hi] of [...hs].sort((u, v) => u[0] - v[0])) { put(c, p, y0, y1); put(p, q, y0, lo); put(p, q, hi, y1); c = q; } put(c, b, y0, y1); };
    side('x', z0, x0, x1, 1, gaps.b); side('x', z1, x0, x1, -1, gaps.f); side('z', x0, z0, z1, 1, gaps.l); side('z', x1, z0, z1, -1, gaps.r);
    k.poly(I.floor, [[x0, y0 + 0.005, z1], [x1, y0 + 0.005, z1], [x1, y0 + 0.005, z0], [x0, y0 + 0.005, z0]]); if (!gaps.open) k.poly(I.wood, [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]);
  };
  const solid = [], add = (x0, z0, x1, z1, lv = 0) => solid.push([x0, z0, x1, z1, lv]);
  function table(I, k, x, z, n) {
    for (let i = 0; i < n; i++) { const a = x + i * 1.35; k.box(I.blue, a, 0.7, z - 0.4, a + 1.3, 0.74, z + 0.4); k.box(I.bed, a + 0.02, 0.742, z - 0.3, a + 1.28, 0.746, z + 0.3); for (const [p, q] of [[0.06, -0.34], [1.18, -0.34], [0.06, 0.28], [1.18, 0.28]]) k.box(I.blue, a + p, 0, z + q, a + p + 0.06, 0.7, z + q + 0.06);
      for (const s of [-1, 1]) for (const c of [0.12, 0.76]) { const X0 = a + c, z0 = z + s * 0.72 - 0.21, b = s > 0 ? z0 + 0.38 : z0; k.box(I.blue, X0, 0.42, z0, X0 + 0.42, 0.45, z0 + 0.42); k.box(I.blue, X0, 0.5, b, X0 + 0.42, 0.84, b + 0.04); for (const e of [0, 0.38]) { k.box(I.blue, X0 + e, 0, z0, X0 + e + 0.04, 0.62, z0 + 0.04); k.box(I.blue, X0 + e, 0, z0 + 0.38, X0 + e + 0.04, 0.62, z0 + 0.42); k.box(I.blue, X0 + e, 0.62, z0, X0 + e + 0.04, 0.65, z0 + 0.42); } } }
    add(x - 0.1, z - 0.95, x + n * 1.35, z + 0.95);
  }
  function bunk(I, k, x, z, along, y = 0, lv = 0) {   // two tiers, 0.9 x 2 m; along 'x' or 'z'
    const w = along === 'x' ? 2 : 0.9, d = along === 'x' ? 0.9 : 2; for (const [p, q] of [[0, 0], [w - 0.05, 0], [0, d - 0.05], [w - 0.05, d - 0.05]]) k.box(I.steel, x + p, y, z + q, x + p + 0.05, y + 1.75, z + q + 0.05);
    for (const t of [0.35, 1.25]) { k.box(I.steel, x, y + t, z, x + w, y + t + 0.05, z + d); k.box(I.bed, x + 0.04, y + t + 0.05, z + 0.04, x + w - 0.04, y + t + 0.17, z + d - 0.04); if (along === 'x') { k.box(I.bed, x + 0.08, y + t + 0.17, z + 0.15, x + 0.42, y + t + 0.25, z + d - 0.15); k.box(I.blanket, x + 1.1, y + t + 0.165, z + 0.02, x + w - 0.02, y + t + 0.2, z + d - 0.02); } else { k.box(I.bed, x + 0.15, y + t + 0.17, z + 0.08, x + w - 0.15, y + t + 0.25, z + 0.42); k.box(I.blanket, x + 0.02, y + t + 0.165, z + 1.1, x + w - 0.02, y + t + 0.2, z + d - 0.02); } }
    add(x, z, x + w, z + d, lv);
  }
  const L = (x, z, y = 0) => { const l = [x, y + 2.35, z]; lamps.push(l); return l; };
  // the dining hall
  const e = 0.025, hx0 = EX0 + T + e, hx1 = EX1 - T - e, hz0 = ZM + T / 2 + e, hz1 = ZF - T - e;   // the lining stands just clear of the walls
  room([...W_FRONT.map(([a, b]) => wv('x', hz1, a, b, 0, -1)), wv('z', hx0, 6.3, 7.5, 0, 1), wv('z', hx1, 6.3, 7.5, 0, -1), [1.2, 1.1, hz1, 1.6, 0, -1]], [L(-1.6, 7), L(3.9, 7)], (I, k) => {
    shell(I, k, hx0, hx1, hz0, hz1, 0, HALL, I.stone, { f: [...holes(W_FRONT), [...D_FRONT, 0, DOOR]], b: [[-GX, GX, 0, 2.3]], l: [[6.3, 7.5, ...WIN]], r: [[6.3, 7.5, ...WIN]] });
    table(I, k, -3.9, 5.95, 2); table(I, k, 2.7, 5.95, 2); table(I, k, 2.7, 8.15, 2); k.box(I.trim, 1.7, 1.75, hz0 + 0.02, 3.1, 1.83, hz0 + 0.12); k.box(I.trim, 2.35, 0, hz0, 2.43, 1.75, hz0 + 0.08);
  });
  // the corridor, two private rooms and the kitchen on the left, the stair and the dormitory on the right
  const iz0 = ZB + T + e, iz1 = ZM - T / 2 - e, ix = X - T - e, doors = [[-9.3, -8.4], [-4.6, -3.7], [0.4, 1.3]], dr = (l) => l.map(([a, b]) => [a, b, 0, DOOR]);
  room([[0, 1.3, iz1 + 0.4, 1.2, 0, -1]], [L(0, 0), L(0, -7)], (I, k) => {
    shell(I, k, -GX, GX, iz0, iz1, 0, U - 0.15, I.plaster, { f: [[-GX + 0.01, GX - 0.01, 0, 2.3]], l: dr(doors), r: dr([[-9.3, -8.4], [0.4, 1.3]]) });
    k.poly(I.floor, [[-ix, -0.008, hz0 + 0.1], [ix, -0.008, hz0 + 0.1], [ix, -0.008, iz0], [-ix, -0.008, iz0]]);   // the thresholds
    const post = (s, z0, z1, y1) => k.box(I.trim, s * (GX + 0.08) - 0.1, 0, z0, s * (GX + 0.08) + 0.1, y1, z1);
    for (const [s, l] of [[-1, doors], [1, [doors[0], doors[2]]]]) for (const [a, b] of l) { post(s, a - 0.02, a + 0.05, DOOR); post(s, b - 0.05, b + 0.02, DOOR); k.box(I.trim, s * (GX + 0.08) - 0.1, DOOR - 0.06, a - 0.02, s * (GX + 0.08) + 0.1, DOOR + 0.02, b + 0.02); }
    for (const s of [-1, 1]) k.box(I.trim, s * GX - 0.05, 0, ZM - 0.32, s * GX + 0.05, 2.3, ZM + 0.32); k.box(I.trim, -GX - 0.05, 2.24, ZM - 0.32, GX + 0.05, 2.34, ZM + 0.32);
  });
  const parts = [iz0, -6.4, -1.6, iz1];
  for (let i = 0; i < 3; i++) { const a = parts[i] + (i ? 0.08 : 0), b = parts[i + 1] - (i < 2 ? 0.08 : 0), ws = W_SIDE.filter(([p, q]) => p > a && q < b);
    room([...ws.map(([p, q]) => wv('z', -ix, p, q, 0, 1)), ...(i ? [] : [wv('x', iz0, -5.6, -4.4, 0, 1)]), ...(i === 2 ? [wv('x', iz1, -6.9, -5.6, 0, -1)] : [])], [L(-4.4, (a + b) / 2)], (I, k) => {
      shell(I, k, -ix, -GX - 0.16, a, b, 0, U - 0.15, I.plaster, { l: holes(ws), r: dr([doors[i]]), b: i ? [] : holes([W_BACK[0]]), f: i === 2 ? holes([[-6.9, -5.6]]) : [] });
      if (i < 2) { bunk(I, k, -ix + 0.1, a + 0.15, 'x'); bunk(I, k, -ix + 0.1, b - 1.05, 'x'); bunk(I, k, -4.2, i ? b - 1.05 : a + 0.15, 'x'); }
      else { k.box(I.frame, -ix, 0, a, -ix + 0.6, 0.88, b - 0.3); k.box(I.floor, -ix, 0.88, a, -ix + 0.62, 0.92, b - 0.3); add(-ix, a, -ix + 0.65, b - 0.3); k.box(I.wood, -3.4, 0, a, -1.6, 1.9, a + 0.4); add(-3.4, a, -1.6, a + 0.4); }
    }); }
  const sg = [STAIR.z0, STAIR.z1];
  room([...W_SIDE.slice(0, 3).map(([p, q]) => wv('z', ix, p, q, 0, -1)), wv('z', ix, ...W_SIDE[3], 0, -1), wv('x', iz0, 3.6, 4.8, 0, 1)], [L(3.8, -8), L(3.8, 0.4)], (I, k) => {
    shell(I, k, GX + 0.16, ix, iz0, iz1, 0, U - 0.15, I.plaster, { l: dr([[-9.3, -8.4], [0.4, 1.3]]), r: holes(W_SIDE), b: holes([W_BACK[1]]), open: true });
    const y = U - 0.15, c = (a, b, p, q) => k.poly(I.wood, [[a, y, p], [b, y, p], [b, y, q], [a, y, q]]); c(GX + 0.16, STAIR.x0, iz0, iz1); c(STAIR.x0, ix, iz0, sg[0]); c(STAIR.x0, ix, sg[1], iz1);
    for (let i = 0; i < 16; i++) { const z = sg[1] - (i + 1) * (sg[1] - sg[0]) / 16, h = (i + 1) * U / 16; k.box(I.floor, STAIR.x0, i < 4 ? 0 : h - 0.35, z, STAIR.x1, h, z + (sg[1] - sg[0]) / 16); }
    for (let i = 0; i < 4; i++) bunk(I, k, 1.5 + i * 0.0, iz0 + 0.15 + (i < 1 ? 0 : 3.1 + (i - 1) * 1.25), 'x'); bunk(I, k, 4.6, iz0 + 0.15, 'x'); bunk(I, k, 5.2, 3.0, 'x'); bunk(I, k, 1.5, 3.0, 'x');
  });
  // the upper floor: one dormitory under the roof
  room([...[-1, 1].flatMap((s) => W_SIDE.slice(0, 2).map(([p, q]) => wv('z', s * ix, p, q, U, -s))), [0, 6.8, iz1, 1.3, 0, -1], [0, 6.8, iz0, 1.3, 0, 1]], [L(-3, -7, U), L(3, -7, U), L(-3, 0, U), L(3, 0, U)], (I, k) => {
    const top = (x) => slope(x) - 0.1, y0 = U, zf = iz1 + 0.35, zb = iz0 - 0.35;
    for (const s of [-1, 1]) { let c = iz0; const w = (a, b, lo, hi) => { const q = [[s * ix, lo, b], [s * ix, lo, a], [s * ix, hi, a], [s * ix, hi, b]]; k.poly(I.plaster, s < 0 ? q : q.reverse()); }; for (const [a, b] of W_SIDE.slice(0, 3)) { w(c, a, y0, top(ix)); w(a, b, y0, y0 + WIN[0]); w(a, b, y0 + WIN[1], top(ix)); c = b; } w(c, iz1, y0, top(ix));
      const q = [[s * ix, top(ix), iz0], [0, top(0), iz0], [0, top(0), iz1], [s * ix, top(ix), iz1]]; k.poly(I.wood, s < 0 ? q : q.reverse()); }
    for (const [z, f] of [[iz0, 1], [iz1, -1]]) { const wins = f > 0 ? holes(W_BACK, U) : [], p = (q) => k.poly(I.plaster, f > 0 ? q : q.reverse()); let c = -ix; for (const [a, b, lo, hi] of [...wins, [ix, ix, 0, 0]]) { p([[c, y0, z], [a, y0, z], [a, 5.7, z], [c, 5.7, z]]); if (b > a) { p([[a, y0, z], [b, y0, z], [b, lo, z], [a, lo, z]]); p([[a, hi, z], [b, hi, z], [b, 5.7, z], [a, 5.7, z]]); } c = b; }
      p([[-ix, 5.7, z], [-0.6, 5.7, z], [-0.6, top(0.6), z], [-ix, top(ix), z]]); p([[0.6, 5.7, z], [ix, 5.7, z], [ix, top(ix), z], [0.6, top(0.6), z]]); p([[-0.6, 5.7, z], [0.6, 5.7, z], [0.6, 6.25, z], [-0.6, 6.25, z]]); p([[-0.6, 7.3, z], [0.6, 7.3, z], [0.6, top(0.6), z], [0, top(0), z], [-0.6, top(0.6), z]]); }
    const c = (a, b, p, q) => k.poly(I.wood, [[a, y0, q], [b, y0, q], [b, y0, p], [a, y0, p]]); c(-ix, STAIR.x0, iz0, iz1); c(STAIR.x0, ix, iz0, sg[0]); c(STAIR.x0, ix, sg[1], iz1);
    k.box(I.steel, STAIR.x0 - 0.05, y0 + 0.9, sg[0], STAIR.x0, y0 + 0.95, sg[1]); k.box(I.steel, STAIR.x0 - 0.05, y0 + 0.9, sg[1], ix, y0 + 0.95, sg[1] + 0.05); for (let i = 0; i <= 5; i++) { const z = sg[0] + (sg[1] - sg[0]) * i / 5; k.box(I.steel, STAIR.x0 - 0.05, y0, z - 0.02, STAIR.x0 - 0.01, y0 + 0.9, z + 0.02); }
    for (const x of [-6.6, -3.2, 1.4]) for (let i = 0; i < 6; i++) if (!(x > 0 && i > 5)) bunk(I, k, x, iz0 + 0.3 + i * 2.35, 'z', U, 1); for (const i of [0, 1, 5]) bunk(I, k, 5.0, iz0 + 0.3 + i * 2.35, 'z', U, 1);
  });

  // ---- where one can walk, in local metres: the floor's height (NaN: not here) and what stands in the way
  const inR = (x, z, a, b, c, d) => x > a && x < c && z > b && z < d;
  const plan = [
    { height(x, z) {
      if (inR(x, z, STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1)) return (STAIR.z1 - z) / (STAIR.z1 - STAIR.z0) * U;
      if (inR(x, z, -X, ZB, X, ZM + T / 2) || inR(x, z, EX0 - 0.6, ZM, EX1 + 0.85, ZF + 2.6)) return 0;
      if (inR(x, z, 0, ZF + 2.59, 2.5, ZF + 4.84)) return -(z - ZF - 2.6) / 2.24 * 1.26;
      return NaN;
    }, blocked(x, z) {
      const wall = (axis, at, a, b, t, gaps = []) => { const u = axis === 'x' ? x : z, v = axis === 'x' ? z : x; return Math.abs(v - at) < t / 2 && u > a && u < b && !gaps.some(([p, q]) => u > p && u < q); };
      if (wall('z', -X + T / 2, ZB, ZM, T) || wall('z', X - T / 2, ZB, ZM, T) || wall('x', ZB + T / 2, -X, X, T) || wall('x', ZM, -X, X, T, [[-GX, GX]]) || wall('z', EX0 + T / 2, ZM, ZF, T) || wall('z', EX1 - T / 2, ZM, ZF, T) || wall('x', ZF - T / 2, EX0, EX1, T, [D_FRONT])) return true;
      if (wall('z', -GX - 0.08, ZB, ZM, 0.16, doors) || wall('z', GX + 0.08, ZB, ZM, 0.16, [doors[0], doors[2]]) || wall('x', -6.4, -X, -GX, 0.16) || wall('x', -1.6, -X, -GX, 0.16)) return true;
      if (Math.abs(z - ZF - 2.52) < 0.06 && x > EX0 - 0.6 && x < EX1 + 0.85 && !(x > 0 && x < 2.5)) return true;
      return solid.some((s) => s[4] === 0 && inR(x, z, s[0], s[1], s[2], s[3]));
    } },
    { height(x, z) { if (inR(x, z, STAIR.x0, STAIR.z0, STAIR.x1, STAIR.z1)) return (STAIR.z1 - z) / (STAIR.z1 - STAIR.z0) * U; return inR(x, z, -ix, iz0, ix, iz1) ? U : NaN; },
      blocked: (x, z) => solid.some((s) => s[4] === 1 && inR(x, z, s[0], s[1], s[2], s[3])) },
  ];
  g.userData.plan = plan; g.userData.lamps = lamps; g.userData.M = M; return g;
}
