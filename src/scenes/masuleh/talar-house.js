// A house one can walk through, built inside to the type the town's survey gives for the houses with a talar (a study
// of 119 houses, doi 10.22034/44.191.3, figs. 15, 16, 23, 26): on the ground floor, half as deep as the floor above
// because the hill is behind it, a dark passage (dalan), the winter room and the store; a steep stair up to the landing
// (chogham); round it the winter-nest (someh) with its niches and hearth, the kitchen, the talar with its open timber
// front and its geraniums, and a room with sash windows. Which house of the town it stands in is our choice.
import { Vector3 } from 'three';
import { CELL } from './textures.js';
import { rooms, TONE } from './rooms.js';
import { writers, group, materials } from './context.js';
import { Mesh } from 'three';

export const meta = {
  id: 'masuleh/talar-house', name: { fa: 'خانهٔ تالاردار ماسوله', en: 'A Masuleh house with a talar' }, kind: 'building', place: 'masuleh', made: 'code',
  size: { w: 14, d: 13, h: 7 }, sources: ['places/masuleh/NOTES.md#houses-inside'], budget: { tris: 14000 },
};
const { white, wood, pale, dark, earth, stone, clay } = TONE, RED = [[0.22, 0.045, 0.04], [0.055, 0.06, 0.1], [0.25, 0.08, 0.05], [0.17, 0.035, 0.035]], KILIM = [[0.24, 0.05, 0.04], [0.33, 0.24, 0.11], [0.09, 0.12, 0.12], [0.26, 0.07, 0.05]];

export function talarHouse(env, h, { wallMat, roofMat, timberMat = roofMat, bake = (g) => g } = {}) {
  const { kit, wins, r, lampList } = env, hw = h.w / 2, D = h.D, F0 = 0.14, F1 = 0.5 + h.FL, top = h.topRel, H0 = F1 - 0.28, H1 = top - 0.12;
  const O = new Vector3(h.x, h.yb, h.z), Rv = new Vector3(h.rx, 0, h.rz), Fv = new Vector3(h.fx, 0, h.fz), Uv = new Vector3(0, 1, 0);
  // the plan, in the house's own metres: x along the front, z out of it
  const xa = -hw + 0.4, xb = -0.85, xc = 1.35, xd = hw - 0.4, zg = -5.4, zu = -D + 0.45, zt = -1.35, zm = -5.9;
  const door = { u0: hw - 0.55, u1: hw + 0.55, y0: F0, y1: F0 + 2.05 }, tal = { u0: xa + hw, u1: xb + hw - 0.15, y0: F1 + 0.02, y1: top - 0.5 };
  kit.begin(O, Rv, Fv, { tint: [0.56, 0.43, 0.27], seed: 0.17, back: h.T - h.yb });
  const holes = (k, len, out) => {
    if (k !== 'f') { out.push({ kind: 'win', u0: len * 0.45, u1: len * 0.45 + 0.7, y0: F1 + 0.9, y1: F1 + 1.9, d: 0.3, cell: CELL.sash, lit: 1, seed: 0.3 }); return; }
    out.push({ kind: 'open', ...door, d: 0.4 }, { kind: 'open', ...tal, d: 0.3 });
    out.push({ kind: 'win', u0: 1.6, u1: 2.3, y0: 1.0, y1: 1.7, d: 0.35, cell: CELL.small, lit: 1, seed: 0.35 }, { kind: 'win', u0: 3.8, u1: 4.5, y0: 1.0, y1: 1.7, d: 0.35, cell: CELL.small, lit: 1, seed: 0.35 }, { kind: 'win', u0: hw + 3, u1: hw + 3.6, y0: 1.2, y1: 1.7, d: 0.35, cell: CELL.grille, lit: 0, seed: 0.1 });
    for (const x of [2.2, 4.1]) if (x + 1.15 < xd) out.push({ kind: 'win', u0: x + hw, u1: x + hw + 1.1, y0: F1 + 0.55, y1: F1 + 2.05, d: 0.32, cell: CELL.orsi, lit: 1, seed: 0.55 });
  };
  kit.volume({ x0: -hw, x1: hw, z0: -D, z1: 0, y0: -2.6, top }, [], { f: [], l: [], r: [] }, { holes });

  const Q = rooms(kit, O, Rv, Uv, Fv, wins, r), f0 = Q.floor(), f1 = Q.floor(), w = Q.wood; Q.frame();
  const box = Q.box, plank = (G, x0, x1, z0, z1, y, c = pale) => { box(G, x0, x1, y - 0.08, y - 0.012, z0, z1, Q.mul(c, 0.3), 't'); for (let x = x0; x < x1 - 0.01; x += 0.24) box(G, x, Math.min(x1, x + 0.235), y - 0.05, y, z0, z1, Q.mul(c, 0.72 + 0.3 * r()), 't'); };
  // ---- the ground floor: trodden earth
  box(f0, xa, xb - 0.3, F0 - 0.1, F0, zg, -0.4, earth, 't'); box(f0, xb - 0.3, xc + 0.3, F0 - 0.1, F0, zg, 0.12, stone, 't'); box(f0, xc + 0.3, xd, F0 - 0.1, F0, zg, -0.4, earth, 't');
  box(f0, -0.8, 0.8, -0.25, F0 / 2, 0, 0.5, stone, 'ftlr'); box(f0, -0.8, 0.8, -0.25, 0.015, 0.5, 1.45, stone, 'ftlr');
  const dW = { a: -2.0, b: -1.15, y0: F0, y1: F0 + 1.85 };
  Q.room({ x0: xb, x1: xc, z0: zg, z1: -0.4, y0: F0, y1: H0, s: [{ a: -0.55, b: 0.55, y0: F0, y1: F0 + 2.05, d: 0.02 }], w: [{ ...dW, d: 0.3 }], e: [{ a: -1.25, b: -0.5, y0: F0, y1: F0 + 1.8, d: 0.3 }], ceil: null, open: 'n' });
  Q.face('x', zg, xb, xc, F0, H0, 1, [], Q.mul(stone, 1.2));   // the rock of the hill at the end of the passage
  Q.ceiling(xb, 0.28, zg, -0.4, H0, 'x'); Q.ceiling(0.28, xc, -1.5, -0.4, H0, 'x');
  // the winter room: niches, the hearth, felt and cushions along the walls, bedding rolled in the corner
  const X1 = xb - 0.3, nic = (a, y0, w2 = 0.5, hh = 0.55) => ({ a, b: a + w2, y0, y1: y0 + hh, d: 0.2, niche: 1 });
  Q.room({ x0: xa, x1: X1, z0: zg, z1: -0.4, y0: F0, y1: H0, ceil: 'z', e: [{ ...dW, d: 0.02 }], n: [nic(xa + 0.5, F0 + 1.0), nic(X1 - 1.0, F0 + 1.0)], w: [nic(-4.4, F0 + 0.95), nic(-3.2, F0 + 0.95), nic(-2.0, F0 + 0.95)], s: [{ a: 1.6 - hw, b: 2.3 - hw, y0: 1.0, y1: 1.7, d: 0.05, win: CELL.small }, { a: 3.8 - hw, b: 4.5 - hw, y0: 1.0, y1: 1.7, d: 0.05, win: CELL.small }] });
  Q.hearth('x', zg, (xa + X1) / 2, F0, 1);
  Q.carpet(f0, xa + 0.5, X1 - 0.5, zg + 1.0, -1.0, F0, RED);
  for (const z of [-4.3, -3.3, -2.3]) box(w, xa + 0.02, xa + 0.2, F0 + 0.02, F0 + 0.42, z, z + 0.85, z === -3.3 ? RED[1] : RED[0]);
  box(w, X1 - 1.0, X1 - 0.1, F0, F0 + 0.3, zg + 0.15, zg + 0.75, [0.5, 0.42, 0.3]); box(w, X1 - 0.95, X1 - 0.15, F0 + 0.3, F0 + 0.55, zg + 0.15, zg + 0.7, RED[2]);
  Q.turned((xa + X1) / 2 + 0.9, F0, zg + 0.45, [[0.1, 0], [0.14, 0.04], [0.06, 0.1], [0.13, 0.18], [0.15, 0.36], [0.08, 0.44], [0.09, 0.5], [0, 0.52]], [0.6, 0.42, 0.14]);   // the samovar
  // the store: jars, sacks, a shelf
  Q.room({ x0: xc + 0.3, x1: xd, z0: zg, z1: -0.4, y0: F0, y1: H0, ceil: 'z', w: [{ a: -1.25, b: -0.5, y0: F0, y1: F0 + 1.8, d: 0.02 }], s: [{ a: 3, b: 3.6, y0: 1.2, y1: 1.7, d: 0.05, win: CELL.grille }], n: [nic(3, F0 + 1.1), nic(4.4, F0 + 1.1)] });
  for (let i = 0; i < 6; i++) Q.turned(xd - 0.45, F0, zg + 0.5 + i * 0.62, [[0.14, 0], [0.24, 0.2], [0.26, 0.4], [0.13, 0.62], [0.15, 0.68], [0.1, 0.68]], Q.mul(clay, 0.8 + 0.4 * r()));
  for (let i = 0; i < 5; i++) Q.turned(2.2 + i * 0.6, F0, zg + 0.4 + 0.1 * r(), [[0.22, 0], [0.27, 0.2], [0.24, 0.5], [0.1, 0.62], [0.12, 0.7], [0, 0.7]], [0.46, 0.38, 0.26]);
  // ---- the stair: steep, boxed in timber, from the passage to the landing
  const n = Math.round((F1 - F0) / 0.21), rise = (F1 - F0) / n, run = (-1.55 - (zg + 0.15)) / n;
  for (let i = 0; i < n; i++) { const y = F0 + (i + 1) * rise, z = -1.55 - i * run; for (const G of [f0, f1]) box(G, 0.34, xc - 0.02, y - 0.05, y, z - run - 0.03, z, pale, 'tf'); box(w, 0.34, xc - 0.02, Math.max(F0, y - rise - 0.35), y - 0.05, z - run, z - 0.01, wood, 'fdl'); }
  box(w, 0.27, 0.34, F0, F0 + 0.9, -1.62, -1.5, wood); for (let i = 1; i < n; i += 3) box(w, 0.27, 0.34, F0 + (i - 1) * rise, F0 + i * rise + 0.85, -1.55 - i * run - 0.04, -1.55 - i * run + 0.02, wood, 'fblr');
  Q.pole([0.305, F0 + 0.92, -1.55], [0.305, F1 + 0.9, zg + 0.15], 0.03, wood);
  // ---- the upper floor: planks
  const sx0 = 0.28, sz1 = -1.5, zs = zg + 0.1;   // the stair's opening: x sx0..xc, z zs..sz1
  plank(f1, xa, sx0, zu, zt, F1); plank(f1, sx0, xc + 0.02, zu, zs, F1); plank(f1, xc, xd, zu, -0.4, F1); plank(f1, sx0, xc, sz1, -0.4, F1); plank(f1, xb - 0.15, sx0, zt, -0.4, F1); plank(f1, xa, xb, zt, 0.06, F1 + 0.01, wood);
  // a rail round the stair's opening
  for (const [a, b] of [[[sx0, sz1], [xc, sz1]], [[sx0, sz1], [sx0, zs + 0.9]]]) { Q.pole([a[0], F1 + 0.9, a[1]], [b[0], F1 + 0.9, b[1]], 0.035, wood); const m = 7; for (let i = 0; i <= m; i++) Q.pole([a[0] + (b[0] - a[0]) * i / m, F1, a[1] + (b[1] - a[1]) * i / m], [a[0] + (b[0] - a[0]) * i / m, F1 + 0.9, a[1] + (b[1] - a[1]) * i / m], 0.02, wood, w, 5); }
  // the landing (chogham), open to the stair; doors to the talar, the someh, the kitchen and the window room
  const zk = zm - 0.3, tdoor = { a: -4.0, b: -3.05, y0: F1, y1: F1 + 1.95 }, sdoor = { a: -8.0 < zu + 0.6 ? zu + 0.6 : -8.0, y0: F1, y1: F1 + 1.75 }; sdoor.b = sdoor.a + 0.8;
  Q.room({ x0: xb, x1: xc, z0: zu, z1: -0.4, y0: F1, y1: H1, ceil: 'x', w: [{ ...tdoor, d: 0.3 }, { ...sdoor, d: 0.3 }], e: [{ a: zs - 1.2, b: zs - 0.3, y0: F1, y1: F1 + 1.95, d: 0.3 }], n: [nic(-0.1, F1 + 1.0, 0.6, 0.7)], s: [nic(-0.3, F1 + 0.9, 0.6, 0.7)] });
  // the talar: its front open to the valley behind two turned posts and a low lattice; carpets, cushions, a long shelf
  Q.room({ x0: xa, x1: X1, z0: zm, z1: zt, y0: F1, y1: H1, ceil: 'z', open: 's', e: [{ ...tdoor, d: 0.02 }], n: [nic(xa + 0.45, F1 + 0.95, 0.55, 0.75), nic(xa + 1.35, F1 + 0.95, 0.55, 0.75), nic(X1 - 1.0, F1 + 0.95, 0.55, 0.75)], w: [nic(-5.2, F1 + 0.95, 0.55, 0.75), nic(-2.3, F1 + 0.95, 0.55, 0.75)] });
  Q.hearth('z', xa, -3.75, F1, 1);
  Q.face('z', xa, zt, -0.3, F1, H1, 1); Q.face('z', X1 + 0.15, zt, -0.3, F1, H1, -1); Q.ceiling(xa, X1 + 0.15, zt, -0.05, H1, 'z');
  for (let i = 0; i <= 3; i++) { const x = xa + 0.1 + (X1 - 0.05 - xa) * i / 3; box(w, x - 0.07, x + 0.07, F1, H1 - 0.3, -0.24, -0.1, wood, 'fblr'); box(w, x - 0.16, x + 0.16, H1 - 0.42, H1 - 0.3, -0.26, -0.08, wood); }
  box(w, xa, X1 + 0.15, H1 - 0.3, H1, -0.27, -0.07, dark); box(w, xa, X1 + 0.15, F1 + 0.82, F1 + 0.9, -0.24, -0.1, wood);
  for (let x = xa + 0.2; x < X1 + 0.1; x += 0.13) for (const s of [1, -1]) Q.pole([x, F1 + 0.05, -0.17], [x + s * 0.4, F1 + 0.82, -0.17], 0.013, wood, w, 4);
  for (let x = xa + 0.4; x < X1; x += 0.62) Q.geranium(x, F1 + 0.9, -0.17, 0.95);
  box(w, xa, X1, F1 + 1.95, F1 + 2.0, zm, zm + 0.28, wood); for (let i = 0; i < 9; i++) Q.turned(xa + 0.3 + i * 0.5, F1 + 2.0, zm + 0.14, i % 2 ? [[0.05, 0], [0.12, 0.09], [0.13, 0.1], [0.03, 0.03]] : [[0.05, 0], [0.09, 0.08], [0.05, 0.18], [0.06, 0.2], [0, 0.2]], i % 3 ? [0.5, 0.56, 0.58] : [0.5, 0.3, 0.12]);
  Q.carpet(f1, xa + 0.45, X1 - 0.45, zm + 0.55, zt - 0.1, F1, RED); for (let i = 0; i < 4; i++) box(w, xa + 0.6 + i * 1.0, xa + 1.45 + i * 1.0, F1 + 0.02, F1 + 0.4, zm + 0.03, zm + 0.2, RED[i % 3]);
  Q.turned((xa + X1) / 2, F1 + 0.03, -3.4, [[0.34, 0], [0.38, 0.03], [0.36, 0.04], [0, 0.035]], [0.55, 0.38, 0.14]); for (const [a, b] of [[0.14, 0], [-0.1, 0.12], [0, -0.15]]) Q.turned((xa + X1) / 2 + a, F1 + 0.07, -3.4 + b, [[0.025, 0], [0.03, 0.07], [0, 0.06]], [0.35, 0.1, 0.03], w, 6);   // a tray of tea
  // the someh: the small warm room behind, a hearth, niches, one small light
  const zsm = zk - 0.05; Q.room({ x0: xa + 0.9, x1: X1, z0: zu, z1: zsm, y0: F1, y1: H1 - 0.35, ceil: 'z', e: [{ ...sdoor, d: 0.02 }], n: [nic(xa + 1.3, F1 + 0.9), nic(xa + 2.2, F1 + 0.9)], w: [nic(zu + 0.5, F1 + 0.9), nic(zu + 1.5, F1 + 0.9)], s: [nic(xa + 1.4, F1 + 0.95), nic(xa + 3, F1 + 0.95)] });
  Q.hearth('x', zu, X1 - 0.95, F1, 1); Q.carpet(f1, xa + 1.2, X1 - 0.35, zu + 0.6, zsm - 0.3, F1, KILIM);
  // the kitchen corner and the window room
  const xr = xc + 0.3; Q.room({ x0: xr, x1: xd, z0: zm, z1: -0.4, y0: F1, y1: H1, ceil: 'z', w: [], s: [2.2, 4.1].filter((x) => x + 1.15 < xd).map((x) => ({ a: x, b: x + 1.1, y0: F1 + 0.55, y1: F1 + 2.05, d: 0.06, win: CELL.orsi })), e: [nic(-4.8, F1 + 0.95, 0.55, 0.75), nic(-3.6, F1 + 0.95, 0.55, 0.75)], n: [{ a: xr + 0.4, b: xr + 1.3, y0: F1, y1: F1 + 1.95, d: 0.3 }] });
  Q.carpet(f1, xr + 0.4, xd - 0.4, zm + 0.7, -0.8, F1, [RED[1], RED[0], RED[3], RED[0]]); for (let i = 0; i < 3; i++) box(w, xd - 0.2, xd - 0.03, F1 + 0.02, F1 + 0.42, -4.6 + i * 1.2, -3.6 + i * 1.2, RED[i]);
  box(w, xr + 1.7, xd - 0.3, F1, F1 + 0.55, zm + 0.05, zm + 0.6, wood); box(w, xr + 1.8, xd - 0.4, F1 + 0.55, F1 + 1.15, zm + 0.1, zm + 0.55, RED[2]);   // the chest with the quilts folded on it
  Q.room({ x0: xr, x1: xd, z0: zu, z1: zk, y0: F1, y1: H1 - 0.2, ceil: 'z', w: [{ a: zs - 1.2, b: zs - 0.3, y0: F1, y1: F1 + 1.95, d: 0.02 }], s: [{ a: xr + 0.4, b: xr + 1.3, y0: F1, y1: F1 + 1.95, d: 0.02 }], n: [nic(xr + 0.6, F1 + 1.0), nic(xr + 1.7, F1 + 1.0)] });
  box(w, xd - 0.65, xd - 0.02, F1, F1 + 0.8, zu + 0.1, zk - 0.2, stone); for (let i = 0; i < 4; i++) Q.turned(xd - 0.35, F1 + 0.8, zu + 0.5 + i * 0.45, [[0.1, 0], [0.16, 0.05], [0.17, 0.16], [0.04, 0.22], [0, 0.22]], i % 2 ? [0.5, 0.26, 0.1] : [0.14, 0.14, 0.14]);
  // the doors stand open
  Q.leaf(-0.55, -0.42, F0, 0.55, 2.0, -Math.PI * 0.55); Q.leaf(0.55, -0.42, F0, 0.55, 2.0, -Math.PI * 0.45);
  for (const [x, y, z, s] of [[(xa + X1) / 2, H0 - 0.5, -2.8, 0.3], [0, H0 - 0.4, -1.2, 0.2], [(xa + X1) / 2, H1 - 0.6, -3.4, 0.36], [0.1, H1 - 0.5, -7, 0.24], [(xa + X1) / 2 + 0.4, H1 - 0.8, (zu + zsm) / 2, 0.26], [(xr + xd) / 2, H1 - 0.6, -3.2, 0.34]]) lampList.push([...w.w(x, y, z), s, 1, 1]);

  const meshes = [], bk = (g, m) => { const o = new Mesh(bake(g.build()), m); meshes.push(o); return o; }, at = (x, z) => { const p = w.w(x, 0, z); return [p[0], p[2]]; };
  const out = { iw: bk(Q.wall, wallMat), ic: bk(w, timberMat), f0: bk(f0, roofMat), f1: bk(f1, timberMat) };
  return { ...out, meshes, at, door: at(0, 1.6), y0: h.yb + F0, y1: h.yb + F1, b0: [at(-hw, 0.1), at(-0.75, 0.1), at(-0.75, 3), at(0.75, 3), at(0.75, 0.1), at(hw, 0.1), at(hw, zg), at(-hw, zg)], b1: [at(-hw, -0.1), at(hw, -0.1), at(hw, -D), at(-hw, -D)] };
}

export function build() {   // seen alone (the part viewer)
  const env = writers(78), mats = materials(), h = { x: 0, z: 0, w: 13, D: 11, rx: 1, rz: 0, fx: 0, fz: 1, yb: 0, T: 4, FL: 2.8, topRel: 6.1 };
  const s = talarHouse(env, h, { wallMat: mats.wall, roofMat: mats.roof, timberMat: mats.timber }), g = group(env, mats); for (const m of s.meshes) g.add(m); return g;
}
