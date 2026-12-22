// The shape of the ground at Kandovan, in the scene's frame (plan.js: x along the slope, d up it, z = -d): the elevation
// data, and cut into it at 1 m the stream's walled bed, the streets and lanes, and a level yard for every house. No
// three.js here: the generator of the rock (gen/karan.mjs) reads the same ground.
import { DEM } from './dem.js';
import { ROADS, LANES, STREAM, ROOFS, ROCK, BRIDGES, HOME } from './plan.js';
import { noise2, fbm } from '../../tex.js';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const BOX = { x0: -330, x1: 330, d0: -250, d1: 330 };
const NX = BOX.x1 - BOX.x0 + 1, ND = BOX.d1 - BOX.d0 + 1;

// a value along a polyline of [x, v]
export const along = (P, x) => {
  if (x <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (x < P[i][0]) { const t = (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; }
  return P[P.length - 1][1];
};
// how far inside the belt of rock (metres; negative outside)
export const inRock = (x, d) => Math.min(x + 192, 256 - x, along(ROCK.top, x) - d, d - along(ROCK.bot, x));

// a polyline cut to points every `step` metres: [x, d, dirx, dird]
export function walkLine(P, step) {
  const out = []; let carry = 0;
  for (let i = 1; i < P.length; i++) {
    const dx = P[i][0] - P[i - 1][0], dd = P[i][1] - P[i - 1][1], L = Math.hypot(dx, dd); if (L < 1e-6) continue;
    for (let s = carry; s < L; s += step) out.push([P[i - 1][0] + dx * s / L, P[i - 1][1] + dd * s / L, dx / L, dd / L]);
    carry = (carry - L) % step; if (carry < 0) carry += step;
  }
  const n = P.length, L = Math.hypot(P[n - 1][0] - P[n - 2][0], P[n - 1][1] - P[n - 2][1]) || 1;
  out.push([P[n - 1][0], P[n - 1][1], (P[n - 1][0] - P[n - 2][0]) / L, (P[n - 1][1] - P[n - 2][1]) / L]);
  return out;
}

let made = null;
export function heights() {
  if (made) return made;
  const bytes = Uint8Array.from(atob(DEM.data), (c) => c.charCodeAt(0)), H = new Int16Array(bytes.buffer), { nx, nd } = DEM;
  const at = (i, j) => H[clamp(j, 0, nd - 1) * nx + clamp(i, 0, nx - 1)] * 0.1;
  const cub = (a, b, c, d, t) => b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const dem = (x, d) => {
    const u = (x - DEM.x0) / DEM.step, v = (d - DEM.d0) / DEM.step, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;
    return cub(cub(at(i - 1, j - 1), at(i, j - 1), at(i + 1, j - 1), at(i + 2, j - 1), fu), cub(at(i - 1, j), at(i, j), at(i + 1, j), at(i + 2, j), fu),
      cub(at(i - 1, j + 1), at(i, j + 1), at(i + 1, j + 1), at(i + 2, j + 1), fu), cub(at(i - 1, j + 2), at(i, j + 2), at(i + 1, j + 2), at(i + 2, j + 2), fu), fv);
  };
  const n1 = noise2(3101, 128), n2 = noise2(3102, 128);
  // the open ground: the data's 30 m cells hold the cones' own mass, so the ground between the cones lies lower
  const open = (x, d) => {
    const far = Math.max(0, Math.max(Math.abs(x) - 300, d - 300, -200 - d));
    let y = dem(x, d) + (fbm(n1, x * 0.05, d * 0.05, 3) - 0.5) * 2.2 + (n2(x * 0.35, d * 0.35) - 0.5) * 0.35;
    if (far < 1) y -= 6 * ss(-14, 14, inRock(x, d));
    if (d > 170) y += (fbm(n1, x * 0.011 + 9, d * 0.011, 4) - 0.5) * 14 * ss(170, 330, d);   // the hill's own small spurs and hollows
    return y;
  };
  const G = new Float32Array(NX * ND);
  for (let j = 0; j < ND; j++) for (let i = 0; i < NX; i++) G[j * NX + i] = open(BOX.x0 + i, BOX.d0 + j);
  const read = (x, d) => {
    const u = clamp(x - BOX.x0, 0, NX - 1.001), v = clamp(d - BOX.d0, 0, ND - 1.001), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, q = j * NX + i;
    return (G[q] * (1 - fu) + G[q + 1] * fu) * (1 - fv) + (G[q + NX] * (1 - fu) + G[q + NX + 1] * fu) * fv;
  };
  const cells = (x0, x1, d0, d1, f) => {
    for (let j = Math.max(0, Math.floor(d0 - BOX.d0)); j <= Math.min(ND - 1, Math.ceil(d1 - BOX.d0)); j++)
      for (let i = Math.max(0, Math.floor(x0 - BOX.x0)); i <= Math.min(NX - 1, Math.ceil(x1 - BOX.x0)); i++) f(j * NX + i, BOX.x0 + i, BOX.d0 + j);
  };
  // a strip (street or lane): level across, its own even height along
  const strip = (line, w, blend, win) => {
    const P = walkLine(line, 2), raw = P.map((p) => read(p[0], p[1])), k = Math.round(win / 2);
    const ys = raw.map((_, i) => { let s = 0, n = 0; for (let q = -k; q <= k; q++) { const m = clamp(i + q, 0, raw.length - 1); s += raw[m]; n++; } return s / n; });
    const best = new Map();
    for (let q = 0; q < P.length - 1; q++) {
      const [ax, ad] = P[q], [bx, bd] = P[q + 1], vx = bx - ax, vd = bd - ad, L2 = vx * vx + vd * vd || 1, m = w + blend;
      cells(Math.min(ax, bx) - m, Math.max(ax, bx) + m, Math.min(ad, bd) - m, Math.max(ad, bd) + m, (c, x, d) => {
        const t = clamp(((x - ax) * vx + (d - ad) * vd) / L2, 0, 1), r = Math.hypot(x - ax - vx * t, d - ad - vd * t); if (r > m) return;
        const b = best.get(c); if (!b || r < b[0]) best.set(c, [r, ys[q] + (ys[q + 1] - ys[q]) * t]);
      });
    }
    for (const [c, [r, y]] of best) { const k2 = 1 - ss(w, w + blend, r); G[c] += (y - G[c]) * k2; }
    return { pts: P.map((p, i) => [p[0], p[1], ys[i], p[2], p[3]]), w };
  };
  // the stream runs down toward the north-west (−x): its level from the data, evened and always falling
  const SP = walkLine(STREAM, 3), sy = SP.map((p) => Math.min(dem(p[0], p[1]), dem(p[0], p[1] + 8), dem(p[0], p[1] - 8)));
  let ys = sy.map((_, i) => { let s = 0, n = 0; for (let q = -14; q <= 14; q++) { const v = sy[i + q]; if (v != null) { s += v; n++; } } return s / n - 3.1; });
  for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + 0.012);
  const water = SP.map((p, i) => [p[0], p[1], ys[i], p[2], p[3]]);
  const waterAt = (x) => { let k = 0; while (k < water.length - 1 && water[k + 1][0] < x) k++; return water[k]; };

  const roads = ROADS.map((r) => ({ ...r, ...strip(r.line, r.w, 3.5, 26) }));
  // the open car park between the quay road and the stream wall, level with the road (satellite view, x 0..150)
  cells(-5, 175, -12, 30, (c, x, d) => { const w = waterAt(x), qd = x < 21 ? 25.5 : x < 54 ? 25.9 : x < 86 ? 25.8 - (x - 54) * 0.165 : 20.5 - (x - 86) * 0.236; if (d < qd && d > w[1] + 3) { const y = read(x, qd); G[c] += (y - G[c]) * ss(-5, 4, x) * ss(175, 160, x); } });
  const lanes = LANES.map((r) => ({ ...r, ...strip(r.line, 1.15, 1.5, 7) }));
  // the houses' level yards: floor at the height of the ground in front of the house
  const houses = ROOFS.map(([x, d, w, dp, ang, kind], id) => {
    let a = ang * Math.PI / 180;
    // the front looks down-slope (−d): of the four sides, the one nearest to it
    const opts = [0, 1, 2, 3].map((k) => { const t = a + k * Math.PI / 2; return { t, front: -Math.cos(t) }; });   // the outward normal of side k is (sin t, -cos t) in (x, d)
    const o = opts.reduce((p, q) => (q.front < p.front ? q : p)), swap = Math.abs(Math.sin(o.t - a)) > 0.5;
    const W = Math.max(3.2, swap ? dp : w), D = Math.max(3.2, swap ? w : dp), t = o.t, fx = Math.sin(t), fd = -Math.cos(t);
    return { id, x, d, w: W, dp: D, t, fx, fd, rx: Math.cos(t), rd: Math.sin(t), kind };
  });
  houses.sort((p, q) => p.d - q.d);
  for (const h of houses) {
    const fx = h.x + h.fx * (h.dp / 2 + 0.8), fd = h.d + h.fd * (h.dp / 2 + 0.8), hw = h.w / 2;
    h.y = (read(fx, fd) * 2 + read(fx - h.rx * hw * 0.7, fd - h.rd * hw * 0.7) + read(fx + h.rx * hw * 0.7, fd + h.rd * hw * 0.7)) / 4 + 0.05;
    h.back = read(h.x - h.fx * (h.dp / 2 + 1), h.d - h.fd * (h.dp / 2 + 1));
    const m = Math.hypot(h.w, h.dp) / 2 + 3;
    cells(h.x - m, h.x + m, h.d - m, h.d + m, (c, x, d) => {
      const u = (x - h.x) * h.rx + (d - h.d) * h.rd, v = (x - h.x) * h.fx + (d - h.d) * h.fd;
      // level inside and for a yard's width in front; at the back the slope stands against the wall
      const out = Math.max(Math.abs(u) - hw + 0.3, v - h.dp / 2 - 1.6, -v - h.dp / 2 + 0.9);
      const k = 1 - ss(0, 1.3, out); if (k > 0) G[c] += (h.y - G[c]) * k;
    });
  }
  // the cave home: its yard and, inside the rock, the floor of its rooms
  const home = { ...HOME, y: read(HOME.x - 0.5, HOME.d - 2.2) + 0.05 };
  cells(HOME.x - 7, HOME.x + 7, HOME.d - 5, HOME.d + HOME.l + 3, (c, x, d) => {
    const out = Math.max(Math.abs(x - HOME.x) - HOME.w / 2 - 0.7, HOME.d - 3 - d, d - HOME.d - HOME.l - 1.6), k = 1 - ss(0, 1.1, out);
    if (k > 0) G[c] += (home.y - (d > HOME.d - 0.6 ? 0.35 : 0) - G[c]) * k;
  });
  // the stream's bed last, so nothing fills it
  for (const w of water) cells(w[0] - 6, w[0] + 6, w[1] - 6, w[1] + 6, (c, x, d) => {
    const r = Math.abs((x - w[0]) * w[4] - (d - w[1]) * w[3]), s = Math.abs((x - w[0]) * w[3] + (d - w[1]) * w[4]); if (s > 1.6) return;
    if (r < 3.4) G[c] = Math.min(G[c], w[2] - 0.35 + 0.25 * n2(x * 0.7, d * 0.7) + 0.5 * ss(2, 3.4, r));
  });
  const height = (x, d) => (x > BOX.x0 && x < BOX.x1 && d > BOX.d0 && d < BOX.d1 ? read(x, d) : open(x, d));
  made = { height, home, dem, roads, lanes, houses, water, waterAt, bridges: BRIDGES };
  return made;
}
