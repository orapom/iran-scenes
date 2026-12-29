// The two cisterns at the end of the front hall, cut side by side into its floor: 4.05 x 2 m and 2.68 x 1.5 m, about 1 m deep, half a metre of rough rock
// between them, a small channel through it, no rim: the edge is the floor. Pale plaster with green algae at the top; an upright groove in the larger one's
// end wall, a lowered place in the smaller one's; behind them a bank of flowstone in thin layers. After the films of 2016-2020 (NOTES.md, "The water places as built").
import { BufferAttribute, BufferGeometry, Group, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { fbm, noise2 } from '../../tex.js';
import { build as water } from './cave-water.js';
import { build as column } from './dripstone.js';
import { cut, ease, field, lines, patch } from './pool-ground.js';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/cisterns', name: { fa: 'دو آب‌انبار', en: 'The two cisterns' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 4, d: 4.8, h: 1 }, sources: ['places/shapur-cave/NOTES.md#cisterns-built'], budget: { tris: 42000 },
};
// their own axes: u to the right and w away from one who comes from the statue; the origin in the middle of the strip between them
const A = 47 * Math.PI / 180, O = [-12.6, -83.6], Y = -11.2, ca = Math.cos(A), sa = Math.sin(A);
export const at = (u, w) => [O[0] + u * ca - w * sa, O[1] - u * sa - w * ca], back = (x, z) => [(x - O[0]) * ca - (z - O[1]) * sa, -(x - O[0]) * sa - (z - O[1]) * ca];
const BIG = { u: [0.25, 2.25], w: [-2.35, 1.70], steps: 2, notch: [1.42, 1.76] }, SMALL = { u: [-1.75, -0.25], w: [-0.33, 2.35], steps: 1, notch: [-1.38, -0.72] }, DEEP = 1.02, CH = [0.55, 0.80];      // CH: where the channel crosses
const TIP = 0.13;      // how much lower the smaller one's end wall is in its middle
export function build(ctx) {
  const g = new Group(), whole = ctx.era === 'complete', F = field(ctx.floor, Y), n = noise2(83, 128), n2 = noise2(84, 128), step = ctx.phoneSheets ? 0.2 : 0.105; g.name = 'cisterns';
  const wob = (u, w) => { const e = Math.min(1, 0.25 + 0.9 * Math.min(dist(BIG, u, w), dist(SMALL, u, w))), r = 1 - Math.abs(2 * fbm(n, u * 0.9 + 9, w * 1.5, 4) - 1); const s = 3.4 * fbm(n2, u * 0.55 + 60, w * 0.8 + 3, 4), f = s - Math.floor(s); return e * (0.085 * (ease(0, 0.16, f) - f) + 0.26 * (r - 0.82) + 0.11 * (n2(u * 2.7, w * 3.3) - 0.5) + 0.06 * (n2(u * 5.3, w * 5.3) - 0.5)); }, dist = (b, u, w) => Math.hypot(Math.max(b.u[0] - u, 0, u - b.u[1]), Math.max(b.w[0] - w, 0, w - b.w[1]));
  // the bank behind: thin sheets one over the other, each with a rounded lip, higher to the back
  const bank = (u, w) => { const q = w - 1.95 - 0.35 * Math.sin(u * 0.7 + 1) + 3.4 * (fbm(n, u * 0.42, w * 0.3 + 5, 4) - 0.5) + 0.42 * Math.max(0, -u - 2.3) + 0.30 * Math.max(0, u - 2.6); if (q <= 0) return 0; const s = q / 0.62, k = Math.floor(s), f = s - k; const lip = n2(u * 0.9 + k * 7.3, k * 3.1); return 0.155 * (k + ease(0, 0.2 + 0.7 * lip, f) * (0.5 + 0.45 * lip) + (0.5 - 0.45 * lip) * f) + (0.09 * (n2(u * 2.2, w * 2.2) - 0.5) + 0.06 * (n(u * 5, w * 5) - 0.5)) * Math.min(1, q); };
  const rough = (u, w) => { const s = ease(0.34, 0.12, Math.abs(u)) * ease(-0.75, -0.25, w) * ease(2.3, 1.6, w); return s * (0.05 * Math.sin(w * 9 + 4 * n2(w * 2, u * 6)) - 0.02 + 0.15 * (n2(u * 7 + 3, w * 5) - 0.5)); };
  const own = (u, w) => { let y = Y + wob(u, w) + bank(u, w) * (0.35 + 0.65 * ease(0, 0.7, Math.min(dist(BIG, u, w), dist(SMALL, u, w)))) + rough(u, w); y += 0.24 * ease(2.5, 5.5, -u) + 0.13 * (n2(u * 1.1, w * 2.6 + 7) - 0.5) * ease(2.0, 3.0, Math.abs(u)); const near = Math.min(dist(BIG, u, w), dist(SMALL, u, w)); y -= (0.008 + (whole ? 0.02 : 0.075) * n2(u * 6 + 2, w * 6) ** 2) * ease(0.05, 0, near); if (u > SMALL.notch[0] && u < SMALL.notch[1] && w > 2.34) y -= TIP * ease(3.0, 2.5, w); if (Math.abs(u) < 0.27 && w > CH[0] && w < CH[1]) y = Y - 0.34; return y; };
  const mid = F(...at(0, -3.4)), form = (u, w, x, z) => {
    const [fy, d0, l0] = F(x, z), k = ease(5.6, 3.4, Math.abs(u - 0.2)) * ease(-5.2, -3.3, w) * ease(7.6, 6.4, w), y0 = (fy - 0.06) * (1 - k) + own(u, w) * k, y = k > 0.1 && (Math.abs(u - 0.2) > 3.9 || w < -3.6 || w > 6.1) ? Math.max(y0, fy + 0.012) : y0, near = Math.min(dist(BIG, u, w), dist(SMALL, u, w));
    const p = fbm(n, u * 2.1 + 40, w * 2.1, 4), green = (whole ? 0.25 : 1) * ease(0.50, 0.66, fbm(n2, u * 1.7, w * 1.7 + 11, 4)) * ease(1.5, 0.1, near) * ease(-1.0, 0.8, w), stone = Math.min(1, bank(u, w) * 4 + rough(u, w) ** 2 * 200), c = [0, 1, 2].map((i) => { let v = [0.235, 0.195, 0.155][i]; v += ([0.33, 0.295, 0.25][i] - v) * Math.max(stone, 0.8 * ease(0.5, 0.7, p)); v += ([0.15, 0.20, 0.095][i] - v) * green * 0.75; v += ([0.50, 0.49, 0.42][i] - v) * ease(0.085, 0.03, near) * (whole ? 0.9 : ease(0.42, 0.56, fbm(n, u * 3 + 7, w * 3, 3))); return v * (0.78 + 0.44 * p); });
    return { y, col: c, bake: [d0 * (1 - k) + mid[1] * k, l0 * (1 - k) + mid[2] * k] };
  };
  const us = lines(-5.8, 6.2, step, [BIG.u[0], BIG.u[1], BIG.u[1] + 0.05, SMALL.u[0] - 0.05, SMALL.u[0], SMALL.u[1], -0.2, 0.2], SMALL.notch.map((v) => v - 0.006)), ws = lines(-5.3, 7.6, step, [...BIG.w, ...SMALL.w, BIG.w[0] - 0.05, BIG.w[1] + 0.05, SMALL.w[0] - 0.05, SMALL.w[1] + 0.05], CH.map((v) => v - 0.006));
  const within = (b, u, w, m = 0) => u > b.u[0] - m && u < b.u[1] + m && w > b.w[0] - m && w < b.w[1] + m;
  const ground = patch(ctx, { us, ws, at, form, hole: (u, w) => within(BIG, u, w) || within(SMALL, u, w) }); ground.name = 'cistern-ground'; g.add(ground); g.userData.walk = [ground];
  cut(ctx.floor, (x, z) => { const [u, w] = back(x, z); return Math.abs(u - 0.2) < 4.5 && w > -4.2 && w < 6.7; });
  // the shafts: four plastered walls, the floor under the water, the steps at the near end
  const L = [], quad = (N, K, f, to) => { const P = [], C = [], I = []; for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) { const [x, y, z, c] = f(i, j); P.push(x, y, z); C.push(...c.map((v) => Math.sqrt(Math.max(0, v)))); if (i < N && j < K) { const a = j * (N + 1) + i; I.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); } } const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); q.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); q.setIndex(I); q.computeVertexNormals(); const V = q.attributes.normal, H = q.attributes.position; let t = 0; for (let i = 0; i < V.count; i++) t += V.getX(i) * (to[0] - H.getX(i)) + V.getY(i) * (to[1] - H.getY(i)) + V.getZ(i) * (to[2] - H.getZ(i)); if (t < 0) { q.setIndex(I.reverse()); q.computeVertexNormals(); } return q; };      // (turned towards the basin's middle)
  const level = whole ? 0.09 : 0.36;      // water under the edge: full in the wet season (film of 2019), low and brown in the dry one (2016, 2020)
  const lime = (s, d, side) => {      // s along the wall, d under the edge; side: the strip's own walls are bare tooled rock
    const p = fbm(n, s * 2.3 + side * 17, d * 2.3, 4), q = n2(s * 7 + side * 31, d * 5), pale = [0.60, 0.60, 0.53], bare = [0.25, 0.22, 0.18], wet = [0.26, 0.215, 0.14], gr = [0.20, 0.30, 0.11];
    const b = (whole ? 0.12 : 1) * Math.min(1, (side % 2 ? 0.75 : 0) + ease(0.60, 0.74, p) + ease(0.80, 0.86, q)), a = (whole ? 0.12 : 0.85) * ease(0.46, 0.62, fbm(n2, s * 1.9 + side * 7, d * 3.1 + 3, 4)) * ease(0.42, 0.05, d), u = ease(level - 0.06, level + 0.12, d);
    return [0, 1, 2].map((i) => { let v = pale[i] + (bare[i] - pale[i]) * b; v += (gr[i] - v) * a; v += (wet[i] - v) * u * 0.75; return v * (0.82 + 0.36 * p) * (1 - 0.35 * ease(0.3, 1, d)); });
  };
  for (const [k, b] of [[0, BIG], [1, SMALL]]) {
    const [u0, u1] = b.u, [w0, w1] = b.w, mid = at((u0 + u1) / 2, (w0 + w1) / 2), to = [mid[0], Y - 0.1, mid[1]], depths = [0, 0.03, 0.09, 0.18, 0.28, level, level + 0.1, 0.62, 0.8, DEEP], top = (u, w) => own(u, w), gro = k ? null : b.notch;
    const wall = (list, side, f) => L.push(quad(list.length - 1, depths.length - 1, (i, j) => { const s = list[i], d = depths[j], [u, w, nu, nw] = f(s), h = top(u, w), dent = 0.022 * (n(s * 3.1 + side * 13, d * 6) - 0.5) * Math.min(1, d * 12) + (side % 2 ? 0.05 * (n2(s * 5, d * 7) - 0.5) * Math.min(1, d * 8) : 0); let gr = 0; if (gro && side === 2 && s > gro[0] && s < gro[1]) gr = 0.17 * Math.min(1, d * 60); const [x, z] = at(u + nu * (dent + gr), w + nw * (dent + gr)); const c = lime(s, d, side); return [x, h - d * (DEEP + h - Y) / DEEP, z, gr ? c.map((v) => v * 0.28) : c]; }, to));
    const lu = lines(u0, u1, 0.13, [], gro ? gro.map((v) => v - 0.006) : b.notch.map((v) => v - 0.006)), lw = lines(w0, w1, 0.13, [], CH.map((v) => v - 0.006)), inner = k ? 'right' : 'left';
    wall(lu, 2 + k * 4, (s) => [s, w1, 0, 1]); wall([...lu].reverse(), 4 + k * 4, (s) => [s, w0, 0, -1]); wall(lw, inner === 'left' ? 1 : 6, (s) => [u0, s, -1, 0]); wall([...lw].reverse(), inner === 'right' ? 3 : 8, (s) => [u1, s, 1, 0]);
    L.push(quad(8, 14, (i, j) => { const u = u0 + (u1 - u0) * i / 8, w = w0 + (w1 - w0) * j / 14, p = fbm(n, u * 2, w * 2 + 3, 3), [x, z] = at(u, w); return [x, Y - DEEP + 0.07 * p, z, [0.27, 0.235, 0.15].map((v) => v * (0.7 + 0.6 * p))]; }, to));
    for (let s = 0; s < b.steps; s++) { const h = -DEEP + (DEEP - 0.12) * (b.steps - s) / (b.steps + 1), a = w0 + 0.30 * s, prof = [[a, h], [a + 0.27, h], [a + 0.30, h - 0.03], [a + 0.30, h - 0.2], [a + 0.30, -DEEP]]; L.push(quad(12, prof.length - 1, (i, j) => { const u = u0 + (u1 - u0) * i / 12, [w, y] = prof[j], q = 0.02 * (n2(u * 4, w * 9 + y * 5) - 0.5), [x, z] = at(u, w + q); return [x, Y + y + q, z, lime(u, -y, 4)]; }, to)); }
    const hu = (u1 - u0) / 2, hw = (w1 - w0) / 2, cu = (u0 + u1) / 2, cw = (w0 + w1) / 2, box = [[-hu, -hw], [hu, -hw], [hu, hw], [-hu, hw]];
    g.add(water(ctx, { outline: box, at: (u, w) => at(u + cu, w + cw), e: [ca, -sa], half: [hu, hw], y: Y - level, rim: level, depth: DEEP - level }));
  }
  const pits = new Mesh(mergeGeometries(L), rock(ctx, { kind: 'stone', vertexColors: true, bump: 0.8 })); pits.name = 'cistern-shafts'; g.add(pits);
  g.add(column(ctx, 'bank', at, (u, w) => own(u, w))); return g;
}
