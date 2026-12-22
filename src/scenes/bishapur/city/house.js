// An ordinary courtyard house of the complete city: rooms round a court, one storey under a flat roof with a parapet, some
// with an iwan on the court or an upper room. Rubble and gypsum under plaster, as every wall dug in Bishapur is built. No
// ordinary house of the city has been excavated and published: the type (court, iwan, flat roof) is the usual one of the time
// and the published city view's (b003, looked at only); sizes and rooms are made up. near: with its rooms, doors and
// floors, to walk into; far: what is seen from outside.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
import { rng, openRun } from './plan.js';
import { jars, basin } from './vessels.js';
import { frontPlan, dressFront, onMain } from './street-front.js';
import { roofGoods } from './roof-goods.js';
import { household } from './household.js';   // (its things are not plaster: Geo.prop)

export const meta = {
  id: 'bishapur/city-house', name: { fa: 'خانهٔ حیاط‌دار شهر (بازسازی)', en: 'Courtyard house (reconstruction)' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 20, d: 20, h: 4.6 },
  sources: ['places/bishapur/NOTES.md#the-complete-city', 'b003'],
  budget: { tris: 3600 },
};
const TONES = [[1, 0.975, 0.92], [0.94, 0.885, 0.8], [0.88, 0.81, 0.71], [1.03, 1.01, 0.965], [0.9, 0.85, 0.765]], WOOD = [0.3, 0.2, 0.12];

// G: the buffer; p: the plot; y: its floor; out: { trees, lamps } to add to
export function house(G, p, y, near, out) {
  const R = rng(p.seed), [u0, v0, u1, v1] = p.r, w = u1 - u0, d = v1 - v0, far = !near, k = 0.9 + R() * 0.12, col = TONES[Math.floor(R() * TONES.length)].map((c) => c * k);
  G.frame(u0, v0, 0, y);
  const t = 0.7, ti = 0.5, m = Math.min(w, d), iwanOn = m > 16 && R() < 0.45, H = (iwanOn ? 4.0 : 3.35) + R() * 0.3 - (p.view ? 0.1 : 0), PA = 0.45, F = -1.1;
  const wave = far && p.eye < 260 ? 0.07 + p.eye * 0.0003 : 0;   // seen from the columns, the far houses' wall tops dip and swell too (beyond, it would be less than a pixel)
  const sides = [0, 1, 2, 3].filter((i) => p.st[i]), door = sides[Math.floor(R() * sides.length)] ?? 0, roofC = [0.8, 0.7, 0.56].map((c, i) => (c * 0.62 + col[i] * 0.3) * (0.86 + ((p.seed >> 5) % 97) / 97 * 0.26)), dim = 0.5, floorC = [0.78, 0.7, 0.58];
  const wins = (len, seed) => { const o = []; for (let s = 2.6 + seed; s < len - 2; s += 3.4 + R() * 1.6) if (R() < 0.42) o.push({ at: s, w: 0.45, sill: 2.15, head: 2.75 }); return o; };
  // sides: 0 at u0, 1 at v0, 2 at u1, 3 at v1. The street door, off centre
  const len = (i) => (i % 2 ? w : d);
  const court = m >= 14.4, e = court ? Math.min(4.3, Math.max(2.7, m / 2 - 3.2 - t - ti)) : 0;
  const outer = (i, ops) => { const wl = i % 2 ? 'a' : 'b', L = len(i), c = i === 0 || i === 1 ? [0, t] : [len(i ? (i % 2 ? 0 : 1) : 1) - t, len(i % 2 ? 0 : 1)], out0 = i < 2; G.wall(wl, i % 2 ? 0 : t, i % 2 ? L : L - t, c[0], c[1], F, H + PA, { ops, col, ends: i % 2, in0: out0 ? 1 : dim, in1: out0 ? dim : 1, far, wave, faces: far ? (out0 ? '0' : '1') : '01' }); };
  // what gives a street front its shape (assumed, after the façades of the time): rounded corners, a low bench or a plinth along
  // the foot, on some shallow piers with a band under the parapet, on others a frame round the door. st: 0 plain, 1 piers, 2 frame
  const Z = rng(p.seed + 77), style = Math.floor(Z() * 3), bench = Z() < 0.45, close = near || p.eye < 95, open = [0, 1, 2, 3].map((i) => (close ? openRun(p, i) : null));
  const front = (i, s0, s1, y0, y1, k, c, o = '') => { if (s1 - s0 < 0.05) return; const U = i % 2, f = i < 2 ? 0 : (U ? d : w), a = i < 2 ? f - k : f - 0.02, b = i < 2 ? f + 0.02 : f + k; const sf = k > 0.2 ? null : [i === 0 ? -1 : i === 2 ? 1 : 0, 0, i === 1 ? -1 : i === 3 ? 1 : 0]; U ? G.box(s0, y0, a, s1, y1, b, c, o, sf) : G.box(a, y0, s0, b, y1, s1, c, o, sf); };
  // niches, shops and lattices (street-front.js): drawn from a stream of their own
  const Y = rng(p.seed + 311), fronts = [], shopAt = [], faceOf = (i) => (i < 2 ? 0 : i % 2 ? d : w), openSide = (i, ops, free) => { const run = close ? open[i] : p.st[i] ? [0, len(i)] : null; if (!run || (p.eye > 260 && !onMain(p, i))) return ops; const f = frontPlan(Y, p, i, free, ops, run, style, free.length > 0); fronts[i] = f; for (const s of f.shops) { const o = i < 2 ? -1 : 1, q = faceOf(i); shopAt.push([i, s.at, s.w]); out.shops?.push([u0 + (i % 2 ? s.at : q), y, v0 + (i % 2 ? q : s.at), i % 2 ? 0 : o, i % 2 ? o : 0, s.w]); } return [...f.windows, ...f.shops, ...f.niches]; };
  const gapsOf = (i) => (fronts[i]?.shops || []).map((s) => [s.at - s.w / 2 - 0.12, s.at + s.w / 2 + 0.12]);
  const dress = (i, dAt, dw, dh) => {
    const [A, L] = open[i], foot = bench ? [0.4, 0.34] : [0.32, 0.07], c1 = col.map((v) => v * 0.97), has = dAt !== null;
    for (const [a, b] of has ? [[A + 0.3, dAt - dw / 2 - 0.35], [dAt + dw / 2 + 0.35, L - 0.3]] : [[A + 0.3, L - 0.3]]) { let s = a; for (const [g, h] of gapsOf(i).sort((x, z) => x[0] - z[0])) { if (h < s || g > b) continue; front(i, s, g, F, foot[0], foot[1], c1); s = h; } front(i, s, b, F, foot[0], foot[1], c1); }
    if (style === 1) { const n = Math.max(2, Math.round((L - A) / 3.2)); for (let k = 1; k < n; k++) { const s = A + (L - A) * k / n; if ((!has || Math.abs(s - dAt) > dw / 2 + 0.45) && !gapsOf(i).some(([g, h]) => s > g - 0.25 && s < h + 0.25)) front(i, s - 0.2, s + 0.2, F, H + 0.02, 0.1, col); } front(i, A + 0.2, L - 0.2, H + 0.0, H + 0.13, 0.13, col.map((v) => v * 1.03), 'b'); }
    if (style === 2 && has) { for (const g of [-1, 1]) { const s = dAt + g * (dw / 2 + 0.3); front(i, s - 0.17, s + 0.17, F, dh + 0.42, 0.13, col.map((v) => v * 1.03)); } front(i, dAt - dw / 2 - 0.55, dAt + dw / 2 + 0.55, dh + 0.42, dh + 0.66, 0.17, col.map((v) => v * 1.03), 'b'); }
  };
  const corners = () => { for (const [i, j, a, b] of [[0, 1, 0, 0], [1, 2, w, 0], [2, 3, w, d], [3, 0, 0, d]]) if (open[i] && open[j]) G.lathe(a + (a ? -0.17 : 0.17), b + (b ? -0.17 : 0.17), 0, [[0.29, F], [0.27, H + PA - 0.02], [0.2, H + PA + 0.09], [0.01, H + PA + 0.12]], col, near ? 14 : 7); };
  // on the roof: dates and grain drying on mats, jars, a bundle of reed (assumed)
  const onRoof = [], roof = (n) => { for (let k = 0; k < n; k++) { const a = t + 0.5 + Z() * Math.max(0.1, w - 2 * t - 2.6), b = Z() < 0.5 ? t + 0.4 + Z() * 0.6 : d - t - 2 - Z() * 0.6, q = Z(); onRoof.push([a, b, a + 1.7, b + 1.2]); if (q < 0.6) { G.flat(a, b, a + 1.7, b + 1.2, H + 0.025, [0.58, 0.49, 0.34]); G.flat(a + 0.16, b + 0.14, a + 1.54, b + 1.06, H + 0.055, [[0.3, 0.13, 0.07], [0.68, 0.54, 0.31], [0.42, 0.16, 0.09]][Math.floor(q * 5)]); } else if (near) { G.lathe(a, b, H, [[0.16, 0], [0.27, 0.3], [0.18, 0.62], [0.13, 0.66], [0.16, 0.72]], [0.5, 0.37, 0.27], 9); } } };
  const jar = (a, b, n) => { if (near) jars(G, a, b, n, R); };
  if (!court) {   // a small house: two rooms, no court
    const U = w > d, L = U ? w : d, D = U ? d : w, mid = L * (0.42 + R() * 0.16), dc = (door % 2 === 1) === U;
    for (let i = 0; i < 4; i++) outer(i, openSide(i, i === door ? [{ at: dc ? mid * 0.5 + 0.4 : D / 2, w: 1.25, head: 2.3, sill: undefined, wood: 1 }] : wins(len(i), R()), []));
    if (near) { G.wall(U ? 'b' : 'a', t, D - t, mid, mid + ti, F, H, { ops: [{ at: D * 0.5, w: 1.1, head: 2.4, rise: 0.3, arch: 1 }], col, in0: dim, in1: dim, notop: 1 }); G.flat(t, t, w - t, d - t, -0.012, floorC.map((c) => c * 0.6)); G.flat(t, t, w - t, d - t, H - 0.3, WOOD.map((c) => c * 0.8), false); jar(t + 0.6, t + 0.6, 3); }
    G.flat(t, t, w - t, d - t, H, roofC);
    if (close) { corners(); for (const i of [0, 1, 2, 3]) if (open[i]) dress(i, i === door ? (dc ? mid * 0.5 + 0.4 : D / 2) : null, 1.25, 2.3); roof(1); }
    fronts.forEach((f, i) => { if (f && (close || p.eye < 260)) dressFront(G, Y, p, i, faceOf(i), y, f, near); }); roofGoods(G, Y, [[t, t, w - t, d - t]], H, onRoof, close ? 2 : Y() < 0.4 ? 1 : 0, near, col, p.view);
    if (near) { const at = dc ? mid * 0.5 + 0.4 : D / 2, k = (i) => (i === door ? [[at - 1.1, at + 1.1]] : []); household(G, Y, U ? [{ r: [mid + ti, t, w - t, d - t], wall: 'a1', keep: k(2) }] : [{ r: [t, mid + ti, w - t, d - t], wall: 'b1', keep: k(3) }], null, H); }
    lampAt(door, dc ? mid * 0.5 + 0.4 : D / 2); return;
  }
  const c0 = [t + e + ti, t + e + ti], c1 = [w - t - e - ti, d - t - e - ti], IH = H + 0.3, cw = c1[0] - c0[0], cd = c1[1] - c0[1];   // the court
  const iw = iwanOn ? (door + 2) % 4 : -1, segs = (L) => Math.max(1, Math.min(3, Math.floor(L / 3.1)));
  let doorAt = 0;
  // the long sides (1: v0, 3: v1), rooms the whole width, and the short ones between them (0: u0, 2: u1)
  for (const i of [1, 3, 0, 2]) {
    const along = i % 2 ? 'a' : 'b', lo = i % 2 ? c0[0] : c0[1], C = i % 2 ? cw : cd, n = i % 2 ? segs(C) : 1, big = i === iw, q = [], parts = [];
    for (let s = 0; s < n; s++) { const mid = lo + C * (s + 0.5) / n; if (big && s === Math.floor(n / 2)) q.push({ at: mid, w: Math.min(3.6, C / n - 0.5), head: H - 0.35, arch: 1 }); else { q.push({ at: mid, w: 1.1, head: 2.4, rise: 0.3, arch: 1 }); } if (s) parts.push(lo + C * s / n); }
    if (i === door) doorAt = lo + C * (Math.floor(R() * n) + 0.5) / n;
    const f0 = i < 2 ? t + e : (i % 2 ? c1[1] : c1[0]), f1 = f0 + ti, up = big ? H + 1.1 : IH, s0 = i % 2 ? t : c0[1], s1 = i % 2 ? w - t : c1[1];
    if (near) G.wall(along, lo - (i % 2 ? ti : 0), lo + C + (i % 2 ? ti : 0), f0, f1, H - 0.01, IH, { col, ends: 1 });   // the court's low parapet, over the rooms' own wall
    G.wall(along, far ? lo : s0, far ? lo + C : s1, f0, f1, F, far ? IH : H, { notop: near, ops: q, col, in0: i < 2 ? dim : 1, in1: i < 2 ? 1 : dim, far, faces: far ? (i < 2 ? '1' : '0') : '01' });
    if (big) { const o = q.find((x) => x.w > 1.2), a = o.at - o.w / 2 - 0.7, b = o.at + o.w / 2 + 0.7; G.wall(along, a, b, f0 - 0.02, f1 + 0.02, IH - 0.02, up, { col, ends: 1 }); }   // the iwan's raised front
    if (near) for (const x of parts) G.wall(i % 2 ? 'b' : 'a', i === 1 || i === 0 ? t : (i % 2 ? c1[1] + ti : c1[0] + ti), i < 2 ? t + e : (i % 2 ? d - t : w - t), x - 0.22, x + 0.22, F, H, { col, in0: dim, in1: dim, notop: 1, ops: [{ at: i < 2 ? t + e * 0.35 : (i % 2 ? d : w) - t - e * 0.35, w: 0.6, sill: 0.9, head: 1.8, arch: 1, niche: 0.2, side: 0 }] });
  }
  const free = (i) => { const lo = i % 2 ? c0[0] : c0[1], C = i % 2 ? cw : cd, n = i % 2 ? segs(C) : Math.max(1, Math.floor(C / 3.1)); return Array.from({ length: n }, (_, k) => [lo + C * (k + 0.5) / n, Math.min(3, C / n)]); };
  for (let i = 0; i < 4; i++) outer(i, openSide(i, i === door ? [{ at: doorAt, w: 1.3, head: 2.5, rise: 0.4, arch: 1, wood: 1 }, ...wins(len(i), R()).filter((q) => Math.abs(q.at - doorAt) > 1.6)] : wins(len(i), R()), free(i)));
  // roofs, ceilings of poplar beams, floors
  for (const [a, b, c, f] of [[t, t, w - t, t + e], [t, d - t - e, w - t, d - t], [t, t + e, t + e, d - t - e], [w - t - e, t + e, w - t, d - t - e]]) {
    G.flat(a, b, c, f, H, roofC); if (!near) continue;
    G.flat(a, b, c, f, H - 0.28, WOOD.map((x) => x * 0.55), false);
    const U = c - a > f - b; for (let s = (U ? a : b) + 0.4; s < (U ? c : f) - 0.2; s += 0.8) U ? G.box(s, H - 0.42, b, s + 0.13, H - 0.28, f, WOOD, 'tb') : G.box(a, H - 0.42, s, c, H - 0.28, s + 0.13, WOOD, 'tb');
  }
  // near: the parapet's coping is rounded and uneven, wooden spouts throw the roof's rain clear of the wall
  if (near) for (const i of [0, 1, 2, 3]) if (open[i]) { const [A, L] = open[i], U = i % 2, c = i < 2 ? 0 : (U ? d : w) - t; G.coping(U ? 'a' : 'b', A, L, c, c + t, H + PA, col); for (let s = A + 2.2 + R(); s < L - 1; s += 4.4) { const q = i < 2 ? [-0.42, 0.05] : [(U ? d : w) - 0.05, (U ? d : w) + 0.42]; U ? G.box(s, H + 0.02, q[0], s + 0.13, H + 0.12, q[1], WOOD, 'b') : G.box(q[0], H + 0.02, s, q[1], H + 0.12, s + 0.13, WOOD, 'b'); } }
  if (near) G.flat(t, t, w - t, d - t, -0.012, floorC.map((c) => c * 0.62)); G.flat(c0[0], c0[1], c1[0], c1[1], 0.03, floorC);
  if (near) { G.prop(() => doorLeaf(door, doorAt)); jar(c0[0] + 0.6, c0[1] + 0.6, 2 + Math.floor(R() * 4)); jar(t + 0.7, t + 0.7, 2); jar(w - t - 0.7, d - t - 0.7, 3); if (R() < 0.5) basin(G, c1[0] - 1.3, c0[1] + 1.4); }
  if (close) { corners(); for (const i of [0, 1, 2, 3]) if (open[i]) dress(i, i === door ? doorAt : null, 1.3, 2.5); } if (near || p.eye < 260) roof(2);
  // an upper room over one side
  let upR = null;
  if (!p.view && R() < 0.38) {
    const i = R() < 0.5, L = 4.5 + R() * 5, a0 = R() < 0.5 ? 0 : Math.max(0, w - L), a1 = Math.min(w, a0 + L), b0 = i ? 0 : d - t - e - ti, b1 = b0 + t + e + ti, h2 = H + 2.75, s = (upR = [a0, b0, a1, b1], 0.5), c2 = col.map((c) => c * 1.03);
    const W = (ax, q0, q1, r0, r1, ops, f) => G.wall(ax, q0, q1, r0, r1, H, h2 + 0.35, { col: c2, ops, far, wave, ends: ax === 'a', faces: far ? f : '01', in0: f === '0' ? 1 : dim, in1: f === '1' ? 1 : dim });
    const win = (x) => [{ at: x, w: 0.6, sill: H + 1.1, head: H + 1.9, arch: 1 }];
    W('a', a0, a1, b0, b0 + s, i ? win((a0 + a1) / 2) : [{ at: a0 + 1.6, w: 0.95, head: H + 2, sill: H + 0.01 }], '0'); W('a', a0, a1, b1 - s, b1, i ? [{ at: a0 + 1.6, w: 0.95, head: H + 2, sill: H + 0.01 }] : win((a0 + a1) / 2), '1');
    W('b', b0 + s, b1 - s, a0, a0 + s, win((b0 + b1) / 2), '0'); W('b', b0 + s, b1 - s, a1 - s, a1, win((b0 + b1) / 2), '1'); G.flat(a0 + s, b0 + s, a1 - s, b1 - s, h2, roofC); if (near) G.flat(a0 + s, b0 + s, a1 - s, b1 - s, h2 - 0.2, WOOD, false);
  }
  fronts.forEach((f, i) => { if (f && (close || p.eye < 260)) dressFront(G, Y, p, i, faceOf(i), y, f, near); });
  roofGoods(G, Y, [[t, t, w - t, t + e], [t, d - t - e, w - t, d - t], [t, t + e + ti, t + e, d - t - e - ti], [w - t - e, t + e + ti, w - t, d - t - e - ti]], H, upR ? [...onRoof, upR] : onRoof, near || p.eye < 260 ? 5 : Y() < 0.45 ? 1 : 0, near, col, p.view);
  if (near) {   // the rooms' things, along the outer walls; nothing before a door or in a shop
    const k = (i) => [...(i === door ? [[doorAt - 1.3, doorAt + 1.3]] : []), ...shopAt.filter((s) => s[0] === i).map(([, s, x]) => [s - x / 2 - 0.35, s + x / 2 + 0.35])], parts = (lo, C, n) => Array.from({ length: n - 1 }, (_, j) => [lo + C * (j + 1) / n - 0.3, lo + C * (j + 1) / n + 0.3]);
    household(G, Y, [{ r: [t, t, w - t, t + e], wall: 'b0', keep: [...k(1), [0, t + 1.4], ...parts(c0[0], cw, segs(cw))] }, { r: [t, d - t - e, w - t, d - t], wall: 'b1', keep: [...k(3), [w - t - 1.4, w], ...parts(c0[0], cw, segs(cw))] }, { r: [t, c0[1], t + e, c1[1]], wall: 'a0', keep: k(0) }, { r: [w - t - e, c0[1], w - t, c1[1]], wall: 'a1', keep: k(2) }], [c0[0], c0[1], c1[0], c1[1]], H);
  }
  if (cw > 4.5 && cd > 4.5 && R() < 0.62) { const x = c0[0] + cw * (0.35 + R() * 0.3), z = c0[1] + cd * (0.35 + R() * 0.3); out.trees.push([u0 + x, y, v0 + z, 3.2 + R() * 1.7, 1.3 + R() * 0.6, R() < 0.72 ? 0 : 1]); if (Z() < 0.24 && !p.view) { const Hp = 7 + Z() * 3; out.trees.push([u0 + c0[0] + 0.9, y, v0 + c1[1] - 0.9, Hp, Hp, 2]); } }
  lampAt(door, doorAt);

  function lampAt(i, s) { const g = 0.12, q = s + 1.05; out.lamps.push(i === 0 ? [u0 - g, y + 2, v0 + q, -1, 0] : i === 1 ? [u0 + q, y + 2, v0 - g, 0, -1] : i === 2 ? [u1 + g, y + 2, v0 + q, 1, 0] : [u0 + q, y + 2, v1 + g, 0, 1]); }
  // the street door's two leaves, standing open into the vestibule
  function doorLeaf(i, s) { const L = 0.6, th = 0.06, in0 = t, n = i % 2 ? d : w; for (const g of [-1, 1]) { const q = s + g * 0.64, a = [Math.min(q, q + g * th), in0, Math.max(q, q + g * th), in0 + L]; if (i >= 2) { a[1] = n - t - L; a[3] = n - t; } i % 2 ? G.box(a[0], 0.02, a[1], a[2], 2.0, a[3], WOOD) : G.box(a[1], 0.02, a[0], a[3], 2.0, a[2], WOOD); } }
}
export function build(ctx = {}) { const G = new Geo(), o = { trees: [], lamps: [] }; house(G, { r: [-10, -10, 10, 10], st: [0, 1, 0, 0], seed: 5, view: true }, 0, true, o); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, color: 0xefe6d4, roughness: 0.95 }), 'city-house')); return r; }
