// The houses of Kandovan, each on its own true outline and place (plan.js, ROOFS): walls of rubble, brick or mud with
// their windows and doors set back in real reveals, uneven flat roofs, joist ends, balconies, chimneys, tanks, dishes,
// washing; the shops with awnings on the main street; and in front of each yard the dry-stone wall that holds it up.
import { Group, Mesh, Vector3, Color } from 'three';
import { Geo } from './geo.js';
import { wallMaterial, plainMaterial } from './walls.js';
import { openingsMaterial, cellUV, CELL } from './openings.js';
import { bakeLamps } from './mats.js';
import { heights } from './heights.js';
import { rng } from '../../tex.js';
import { through } from '../../through.js';

export const meta = {
  id: 'kandovan/houses', name: { fa: 'خانه‌های روستا', en: 'The village houses' }, kind: 'building', place: 'kandovan', made: 'code',
  size: { w: 560, d: 340, h: 70 }, sources: ['places/kandovan/NOTES.md#the-houses'], budget: { tris: 200000 },
};
export const hue = (h, v = 1) => { const c = new Color(h); return [c.r * v, c.g * v, c.b * v]; };
const TONE = { rubble: ['#9a8a76', '#8d7e6c', '#a69580', '#93836d'], brick: ['#a48770', '#957a66', '#ab907a', '#8c7565', '#b09b86'], mud: ['#b39673', '#a88b69', '#bda17e', '#a18666'] };
const WOOD = ['#6d553b', '#5e4830', '#7d6446'];

// a wall x0..x1, y0..y1 at z = 0 of the frame, with holes cut for its openings: { x, y, w, h, cell, lit, open: 't' or 'b' when the hole goes on over or under this piece }
export function wall(G, wins, plain, x0, x1, y0, y1, holes, tone, uo, o = {}) {
  const dp = o.reveal ?? 0.2, shade = (y) => (y < y0 + 0.5 ? 0.8 : y > y1 - 0.35 ? 0.86 : 1), uv = (x, y, z = 0) => [x + z + uo, y];
  const put = (a, b, c, d) => { if (o.fine && (b - a > o.fine || d - c > o.fine)) { const m = Math.ceil((b - a) / o.fine), n = Math.ceil((d - c) / o.fine); for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) put(a + (b - a) * i / m, a + (b - a) * (i + 1) / m, c + (d - c) * j / n, c + (d - c) * (j + 1) / n); return; } if (b - a > 1e-3 && d - c > 1e-3) G.quad([a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0], [0, 0, 1], [uv(a, c), uv(b, c), uv(b, d), uv(a, d)], [c, c, d, d].map((y) => tone.map((v) => v * shade(y)))); };
  const ys = [...new Set([y0, y0 + 0.5, y1 - 0.35, y1, ...holes.flatMap((h) => [h.y, h.y + h.h])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
  for (let i = 0; i < ys.length - 1; i++) {
    const m = (ys[i] + ys[i + 1]) / 2; let x = x0;
    for (const h of holes.filter((q) => m > q.y && m < q.y + q.h).sort((a, b) => a.x - b.x)) { put(x, h.x, ys[i], ys[i + 1]); x = h.x + h.w; }
    put(x, x1, ys[i], ys[i + 1]);
  }
  for (const h of holes) {
    const a = h.x, b = h.x + h.w, c = h.y, d = h.y + h.h, dk = tone.map((v) => v * 0.62), lt = tone.map((v) => v * 0.95);
    G.quad([a, c, 0], [a, c, -dp], [a, d, -dp], [a, d, 0], [1, 0, 0], [uv(a, c), uv(a, c, dp), uv(a, d, dp), uv(a, d)], dk);
    G.quad([b, c, -dp], [b, c, 0], [b, d, 0], [b, d, -dp], [-1, 0, 0], [uv(b, c, dp), uv(b, c), uv(b, d), uv(b, d, dp)], dk);
    if (h.open !== 't') G.quad([a, d, -dp], [b, d, -dp], [b, d, 0], [a, d, 0], [0, -1, 0], [uv(a, d), uv(b, d), uv(b, d + dp), uv(a, d + dp)], dk);
    if (h.open !== 'b') G.quad([a, c, 0], [b, c, 0], [b, c, -dp], [a, c, -dp], [0, 1, 0], [uv(a, c), uv(b, c), uv(b, c + dp), uv(a, c + dp)], lt);
    if (h.cell >= 0) wins.quad([a, c, -dp + 0.02], [b, c, -dp + 0.02], [b, d, -dp + 0.02], [a, d, -dp + 0.02], [0, 0, 1], cellUV(h.cell), [1, 1, 1], { aLit: h.lit || 0 });
    if (o.lintel && h.open !== 't') plain.box(a - 0.22, b + 0.22, d, d + 0.15, -0.05, 0.035, 'fltdr', () => [0, 0], () => o.lintel);
    if (!h.door && o.sill) plain.box(a - 0.06, b + 0.06, c - 0.07, c, -0.05, 0.08, 'fltdr', () => [0, 0], () => o.sill);
  }
}
// an uneven slab: a roof with edges that are not quite straight or level
function slab(G, r, x0, x1, z0, z1, y, th, top, side) {
  const P = [], n = (a) => Math.max(2, Math.round(a / 1.6)), j = (a) => (r() - 0.5) * a, L = (a, b, m, f) => { for (let i = 0; i < m; i++) P.push(f(a + (b - a) * i / m)); };
  L(x0, x1, n(x1 - x0), (x) => [x + j(0.05), z1 + j(0.12)]); L(z1, z0, n(z1 - z0), (z) => [x1 + j(0.12), z]); L(x1, x0, n(x1 - x0), (x) => [x, z0 + j(0.1)]); L(z0, z1, n(z1 - z0), (z) => [x0 + j(0.12), z]);
  const ty = P.map(() => y + th + j(0.09)), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, cy = y + th - 0.04;
  for (let i = 0; i < P.length; i++) {
    const k = (i + 1) % P.length, [ax, az] = P[i], [bx, bz] = P[k], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez) || 1, nn = [-ez / l, 0, ex / l];
    G.quad([ax, y, az], [bx, y, bz], [bx, ty[k], bz], [ax, ty[i], az], nn, [[0, 0], [0, 0], [0, 0], [0, 0]], side);
    const v = 0.94 + r() * 0.1, t = top.map((q) => q * v); G.quad([ax, ty[i], az], [bx, ty[k], bz], [cx, cy, cz], [cx, cy, cz], [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], t);
  }
  G.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], side.map((q) => q * 0.6));
}

export function build(...a) { return through(buildSteps(...a)); }
export function* buildSteps(ctx, env = { lamps: [] }) {
  const T = heights(); yield; const G = { rubble: new Geo(), brick: new Geo(), mud: new Geo() }; const plain = new Geo(); const wins = new Geo({ aLit: 1 }); const r = rng(5601); yield; const R = (a, b) => a + r() * (b - a); const pick = (a) => a[Math.floor(r() * a.length)]; const up = new Vector3(0, 1, 0); const no = () => [0, 0]; yield;
  const street = T.roads.filter((q) => q.id === 'street' || q.id === 'quay'); yield; const roofs = []; yield;
  const roadGap = (x, d) => { let b = 99; for (const s of street) for (const p of s.pts) b = Math.min(b, Math.hypot(p[0] - x, p[1] - d) - s.w); return b; }; yield;
  for (const h of T.houses) {
    const o = new Vector3(h.x + h.fx * h.dp / 2, h.y, -(h.d + h.fd * h.dp / 2)), F = new Vector3(h.fx, 0, -h.fd), X = new Vector3(F.z, 0, -F.x), hw = h.w / 2, dp = h.dp;
    const frame = (g) => g.setFrame(o, X, up, F), gap = roadGap(o.x + h.fx * 2, -o.z + h.fd * 2), shed = h.kind === 'b' || h.kind === 'g', big = h.w * dp > 60;
    const rise = h.back - h.y, storey = R(2.55, 2.95), shop = gap < 3.5 && h.w > 5 && r() < 0.75;
    const old = h.kind === 'e' || h.kind === 'f';
    let n = h.d < 0 ? 1 : h.kind === 'e' ? 1 : (gap < 6 && r() < 0.6) || (big && r() < 0.6) || r() < 0.22 ? 2 : 1; if (rise > storey - 0.3) n = 2; if (shed && !big) n = 1; if (rise > 2 * storey - 0.3) n = 3; if (h.w * dp < 14) n = Math.min(n, 1);
    const H = n * storey + 0.1, high = h.d > 70, q = r(), kind = old ? (q < 0.6 ? 'rubble' : 'mud') : high ? (q < 0.5 ? 'rubble' : q < 0.72 ? 'mud' : 'brick') : q < 0.3 ? 'rubble' : q < 0.42 ? 'mud' : 'brick';
    const low = n > 1 && kind !== 'rubble' && r() < 0.6 ? 'rubble' : kind, tone = (k) => hue(pick(TONE[k]), R(0.85, 1.08)), tU = tone(kind), tL = low === kind ? tU : tone(low), wood = hue(pick(WOOD), R(0.8, 1.1)), frameKind = pick(kind === 'brick' ? [0, 0, 13, 1, 14, 2] : [2, 1, 3, 4, 0, 13]);
    const lit = () => (r() < 0.34 ? (r() < 0.25 ? 1 + R(0.5, 1) : R(0.5, 1)) : 0);
    // the four sides: front, right, back, left
    const sides = [[o, X, F, h.w, 1], [o.clone().addScaledVector(X, hw).addScaledVector(F, -dp / 2), F.clone().negate(), X, dp, 0.6], [o.clone().addScaledVector(F, -dp), X.clone().negate(), F.clone().negate(), h.w, 0.12], [o.clone().addScaledVector(X, -hw).addScaledVector(F, -dp / 2), F, X.clone().negate(), dp, 0.6]];
    sides.forEach(([c, a, f, len, share], s) => {
      for (const g of [G[kind], G[low], plain, wins]) g.setFrame(c, a, up, f);
      for (let fl = 0; fl < n; fl++) {
        const k = fl === 0 ? low : kind, y0 = fl ? fl * storey : -1.2, y1 = (fl + 1) * storey + (fl === n - 1 ? 0.1 : 0), holes = [], m = Math.max(1, Math.round(len / R(2.3, 3.2)));
        for (let i = 0; i < m; i++) {
          const cw = len / m, cx = -len / 2 + (i + 0.5) * cw + R(-0.2, 0.2);
          if (s === 0 && fl === 0 && shop) { if (cw > 2 && r() < 0.8) holes.push({ x: cx - 0.95, y: 0.12, w: 1.9, h: 2.1, cell: CELL.shop, lit: r() < 0.7 ? 1 : 0, door: 1 }); continue; }
          if (s === 0 && fl === 0 && i === (h.id % m)) { const w = R(0.88, 1.05); holes.push({ x: cx - w / 2, y: 0.02, w, h: R(1.88, 2.05), cell: pick([5, 5, 6, 7, 8, 9]), lit: 0, door: 1 }); continue; }
          if (r() > share * (high ? 0.72 : 0.86)) continue; if (s && (fl + 0.6) * storey < rise * (s === 2 ? 1.2 : 0.6)) continue;
          const w = Math.min(cw - 0.5, kind === 'brick' ? R(1.0, 1.7) : R(0.65, 1.1)), hh = kind === 'brick' ? R(1.15, 1.5) : R(0.8, 1.2); if (w < 0.45) continue;
          holes.push({ x: cx - w / 2, y: Math.max(fl * storey, 0) + storey - hh - R(0.45, 0.65), w, h: hh, cell: r() < 0.8 ? frameKind : 4, lit: lit() });
        }
        wall(G[k], wins, plain, -len / 2, len / 2, y0, y1, holes, fl === 0 ? tL : tU, h.id * 1.7 + s * 3.1, { lintel: k === 'brick' ? null : wood, sill: k === 'brick' ? hue('#b5a894', 0.9) : null, reveal: k === 'brick' ? 0.14 : 0.28 });
      }
    });
    for (const g of [plain, wins, ...Object.values(G)]) frame(g);
    // the roof
    const top = h.kind === 'b' ? hue('#4f7fae', R(0.8, 1)) : h.kind === 'g' ? hue('#8f9596', R(0.8, 1)) : old ? hue(pick(['#a08a6b', '#a99a84', '#b5ab9b']), R(0.85, 1.05)) : hue(pick(['#b9b2a6', '#c4bcae', '#a9a297', '#b3a48d']), R(0.85, 1.05)), ov = R(0.12, 0.38);
    slab(plain, r, -hw - ov, hw + ov, -dp - 0.12, ov, H, shed ? 0.12 : R(0.22, 0.34), top, top.map((v) => v * 0.72)); const ry = H + 0.3; roofs.push({ ...h, top: h.y + ry });
    if (kind !== 'brick' && !shed) for (let x = -hw + 0.3; x < hw - 0.1; x += R(0.45, 0.65)) plain.box(x, x + 0.13, H - 0.17, H - 0.02, 0, ov + 0.08, 'flrd', no, () => wood);
    if (h.kind === 'w' && r() < 0.5) for (let x = -hw + 1; x < hw; x += 1.05) plain.box(x, x + 0.05, ry - 0.02, ry + 0.02, -dp, ov, 'tfb', no, () => top.map((v) => v * 0.7));   // seams of the bitumen sheet
    const on = () => [R(-hw + 0.5, hw - 1), -R(0.7, Math.max(0.8, dp - 1))];
    if (r() < 0.45) { const [x, z] = on(); plain.box(x, x + 0.13, ry, ry + R(0.7, 1.4), z, z + 0.13, 'flrbt', no, () => [0.24, 0.22, 0.2]); plain.box(x - 0.06, x + 0.19, ry + 1.2, ry + 1.26, z - 0.06, z + 0.19, 'flrbtd', no, () => [0.2, 0.18, 0.17]); }
    if (r() < 0.24) { const [x, z] = on(), c = pick([[0.7, 0.7, 0.67], [0.12, 0.26, 0.45], [0.55, 0.56, 0.55]]); drum(plain, x, ry + 0.25, z, 0.45, 1.0, c); plain.box(x - 0.45, x + 0.45, ry, ry + 0.25, z - 0.45, z + 0.45, 'flrb', no, () => [0.35, 0.3, 0.25]); }
    if (r() < 0.32) { const [x, z] = on(); dish(plain, x, ry, z); }
    if (r() < 0.12) { const [x, z] = on(); for (let k = 0; k < 9; k++) plain.box(x + R(-0.8, 0.8), x + R(0.5, 1.4), ry + k * 0.08, ry + 0.09 + k * 0.08, z - R(0.05, 0.6), z + R(0, 0.3), 'flrt', no, () => hue('#6f5638', R(0.7, 1.2))); }   // firewood
    // the balcony, the outside stair, washing over the rail
    if (n > 1 && r() < 0.42 && !shop) {
      const w = Math.min(h.w - 0.4, R(2.4, 5)), x = R(-hw + 0.1, hw - w - 0.1), y = storey, b = R(0.95, 1.3);
      for (let k = 0; k < w / 0.22; k++) plain.box(x + k * 0.22, x + k * 0.22 + 0.2, y - 0.06, y - 0.01, 0, b, 'ftd', no, () => wood.map((v) => v * R(0.85, 1.2)));
      for (let k = 0; k <= w; k += 0.8) plain.box(x + k, x + k + 0.1, y - 0.18, y - 0.06, -0.1, b, 'flrd', no, () => wood);
      const u = cellUV(CELL.rail), rp = Math.max(1, Math.round(w / 1.4)); for (let k = 0; k < rp; k++) wins.quad([x + w * k / rp, y, b - 0.04], [x + w * (k + 1) / rp, y, b - 0.04], [x + w * (k + 1) / rp, y + 0.95, b - 0.04], [x + w * k / rp, y + 0.95, b - 0.04], [0, 0, 1], u, wood.map((v) => v * 5), { aLit: 0 });
      for (const px of [x, x + w - 0.1]) plain.box(px, px + 0.1, r() < 0.5 ? -0.4 : y - 0.1, H, b - 0.1, b, 'flrb', no, () => wood);
      let cx = x + 0.3; while (cx < x + w - 0.8 && r() < 0.75) { const cw = R(0.5, 1.2), c = pick(['#8e2f2b', '#a8492e', '#2f4a6e', '#c9bfa8', '#7a3a55', '#b98a3a']); cloth(plain, cx, y + 0.98, b, cw, R(0.5, 1), hue(c, R(0.8, 1))); cx += cw + R(0.1, 0.8); }
    }
    if (shop) {   // an awning over the shop fronts, goods on crates before them
      const c = pick([['#2f6aa3', '#d9d4c6'], ['#b5532c', '#d9b27a'], ['#c8c3b4', '#3e7a5c'], ['#2e5f97', '#2e5f97']]), m = Math.round(h.w / 0.6);
      for (let k = 0; k < m; k++) { const x0 = -hw + h.w * k / m, x1 = -hw + h.w * (k + 1) / m, col = hue(c[k % 2], 0.95); plain.quad([x0, 2.2, 1.5], [x1, 2.2, 1.5], [x1, 2.62, 0.02], [x0, 2.62, 0.02], [0, 0.96, 0.28], [[0, 0], [0, 0], [0, 0], [0, 0]], col); plain.quad([x0, 1.98, 1.5], [x1, 1.98, 1.5], [x1, 2.2, 1.5], [x0, 2.2, 1.5], [0, 0, 1], [[0, 0], [0, 0], [0, 0], [0, 0]], col); }
      for (let x = -hw + 0.4; x < hw - 0.9; x += R(0.66, 1.1)) { const s = R(0, 0.3); crate(plain, r, x, 0, 0.4); if (r() < 0.55) crate(plain, r, x + 0.04, 0.42, 0.22); void s; }
    }
    // the dry wall that holds the yard, where the ground falls away before it
    const f0 = 1.75, ax = h.x + h.fx * (dp / 2 + 3.4), ad = h.d + h.fd * (dp / 2 + 3.4), below = T.height(ax, ad), drop = h.y - below;
    if (drop > 0.5 && gap > 0.5) { const t = tone('rubble'), e = R(0.05, 0.5), m = 6; for (let k = 0; k < m; k++) { const a = -hw - 0.5 + (h.w + 1) * k / m, b = a + (h.w + 1) / m, y1 = e + R(-0.12, 0.12); G.rubble.box(a, b, -drop - 0.8, y1, f0 - 0.45, f0 + R(-0.05, 0.05), 'flrtb', (f, x, y, z) => (f === 't' ? [x, z] : [x + z + h.id, y]), (f) => t.map((v) => v * (f === 't' ? 1.05 : 0.95))); } }
    // lamps by some doors
    if (r() < 0.26) env.lamps.push({ x: o.x + F.x * 0.7 + X.x * hw * 0.5, y: h.y + 2.4, z: o.z + F.z * 0.7 + X.z * hw * 0.5, I: 1.5, L: 4.2, c: r() < 0.25 ? [0.8, 0.88, 1] : [1, 0.62, 0.27], bulb: 1 });
   yield; } yield;
  env.roofs = roofs; yield;
  const g = new Group(); const mats = { rubble: wallMaterial('rubble'), brick: wallMaterial('brick'), mud: wallMaterial('mud') }; yield;
  g.userData.finish = () => {
    for (const [k, q] of [...Object.entries(G).map(([k, q]) => [mats[k], q]), [plainMaterial(), plain], [openingsMaterial(), wins]]) { const b = bakeLamps(q.build(), env.lamps), m = new Mesh(b, k); m.castShadow = m.receiveShadow = true; g.add(m); }
  }; yield;
  if (ctx.standalone) g.userData.finish();
  g.userData.applyColors = (col, night) => { const v = 1 - 0.5 * night; for (const m of [...Object.values(mats), plainMaterial(), openingsMaterial()]) m.color.setScalar(v); }; yield;
  return g;
}

// ---- small things made of the same few faces
const Z4 = [[0, 0], [0, 0], [0, 0], [0, 0]];
export function drum(G, x, y, z, r, h, c, n = 10) { for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, p = [x + Math.cos(a) * r, z + Math.sin(a) * r], q = [x + Math.cos(b) * r, z + Math.sin(b) * r], m = (a + b) / 2; G.quad([q[0], y, q[1]], [p[0], y, p[1]], [p[0], y + h, p[1]], [q[0], y + h, q[1]], [Math.cos(m), 0, Math.sin(m)], Z4, c); G.quad([p[0], y + h, p[1]], [q[0], y + h, q[1]], [x, y + h + r * 0.15, z], [x, y + h + r * 0.15, z], [0, 1, 0], Z4, c); } }
export function dish(G, x, y, z) { G.box(x - 0.03, x + 0.03, y, y + 0.7, z - 0.03, z + 0.03, 'flrb', () => [0, 0], () => [0.3, 0.3, 0.3]); const n = 10, C = [x, y + 0.85, z + 0.05]; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, p = (t) => [x + Math.cos(t) * 0.42, y + 0.92 + Math.sin(t) * 0.4, z + 0.18 - Math.sin(t) * 0.12]; G.quad(p(a), p(b), C, C, [0, 0.3, 0.95], Z4, [0.62, 0.62, 0.6]); } }
export function cloth(G, x, y, z, w, h, c) { const n = 5; for (let i = 0; i < n; i++) { const a = x + w * i / n, b = x + w * (i + 1) / n, s = (k) => Math.sin(k * 2.1 + x) * 0.05; G.quad([a, y - h, z + s(i)], [b, y - h, z + s(i + 1)], [b, y, z], [a, y, z], [i % 2 ? 0.25 : -0.25, 0, 0.96], Z4, c.map((v) => v * (i % 2 ? 1 : 0.85))); } }
export function crate(G, r, x, y, z) { const c = hue('#8a6d47', 0.8 + r() * 0.4), g = hue(['#7b4a24', '#b98b45', '#8c2f22', '#55702f', '#c9a878', '#4a3324'][Math.floor(r() * 6)], 0.9), w = 0.6, h = 0.16 + r() * 0.22; G.box(x, x + w, y, y + h, z, z + 0.45, 'flrb', () => [0, 0], () => c); G.box(x + 0.03, x + w - 0.03, y, y + h + 0.05, z + 0.03, z + 0.42, 'flrbt', () => [0, 0], (f) => (f === 't' ? g : g.map((v) => v * 0.7))); }
