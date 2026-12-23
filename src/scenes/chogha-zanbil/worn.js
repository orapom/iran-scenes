// What rain leaves of an earth wall: a stump with a rounded, uneven top, washed shoulders, sides that lean out, and a skirt of
// its own mud at the foot (photos r22, r39). One continuous height over the whole plan, so that pieces of wall that meet join.
//   worn(m, [x0, z0, x1, z1], { base, foot, h, solid(x, z), N, S, W, E, mat })
//   neat: a stretch freshly coated by the keepers, with a level top; 2: coated some years ago, its edges washed round (r28)
//   hAt(x, z): the height at a point of the world, for a long wall that rises and falls without steps
//   N S W E: the stretches of each side that look out, [[from, to], ...]; absent = all of it, [] = none
import { simplex2, fbm2 } from './noise.js';
import { M } from './mason.js';

const n1 = simplex2(7071), n2 = simplex2(7072), MUD = 14, DIRS = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const ease = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// the stations along a side: close together at the shoulders, a step or so apart between them
function cuts(a, b, step) {
  const L = b - a, e = Math.min(0.42, L * 0.3), l = [a, a + e * 0.3, a + e * 0.62, a + e], n = Math.max(1, Math.round((L - 2 * e) / step));
  for (let i = 1; i < n; i++) l.push(a + e + (L - 2 * e) * i / n);
  l.push(b - e, b - e * 0.62, b - e * 0.3, b); return l;
}

export function worn(m, [x0, z0, x1, z1], o) {
  if (x1 - x0 < 0.02 || z1 - z0 < 0.02) return;
  const { h, foot = 0, base = foot - 0.5 } = o, inside = o.solid ?? ((x, z) => x > x0 && x < x1 && z > z0 && z < z1), dy = m.dy, step = o.step ?? 0.8;
  // (broken walls: over about o.cells metres each stretch has lost its own height; from one to the next the rain has washed a slope, seldom a sharp step, and the tops are humped: r39)
  const C = o.cells, rnd = (i, j) => { const [wx, wz] = m.world(i * C, j * C), f = Math.sin(i * 127.1 + j * 311.7 + Math.floor(wx) * 0.013) * 43758.5, r = f - Math.floor(f); return clamp(0.68 + 0.26 * n2(wx * 0.05 + 3, wz * 0.05) + 0.36 * (r - 0.5) - (r < 0.12 ? 0.24 : 0), 0.14, 1.25); };
  const cell = (x, z) => { const u = x / C + 0.37, v = z / C + 0.21, i = Math.floor(u), j = Math.floor(v), a = ease(0.62, 1, u - i), b = ease(0.62, 1, v - j); return (rnd(i, j) * (1 - a) + rnd(i + 1, j) * a) * (1 - b) + (rnd(i, j + 1) * (1 - a) + rnd(i + 1, j + 1) * a) * b; };
  const wash = (wx, wz) => 1 + 0.09 * n1(wx * 0.45 + 2, wz * 0.45) + 0.09 * (Math.abs(n2(wx * 1.1, wz * 1.1 + 4)) - 0.4);
  const breaks = (a, b, k) => { const l = []; if (o.sharp) for (let i = Math.ceil(a / C + k); (i - k) * C < b; i++) { const v = (i - k) * C; if (v > a + 0.5 && v < b - 0.5) l.push(v - 0.035, v + 0.035); } return l; };
  const add = (S, l) => [...S.filter((v) => !l.some((q) => Math.abs(q - v) < 0.12)), ...l].sort((p, q) => p - q);
  // how whole the wall is above a point: 0 at its edge, 1 well inside
  const whole = (x, z) => { let d = 0.5; for (const r of [0.06, 0.16, 0.32]) { for (let i = 0; i < 8; i++) if (!inside(x + DIRS[i][0] * r, z + DIRS[i][1] * r)) { d = r * 0.8; break; } if (d < 0.5) break; } return d >= 0.5 ? 1 : Math.sqrt(d / 0.5); };
  const top = (x, z) => {
    if (C) { const [wx, wz] = m.world(x, z), far = wx > 330, full = Math.max(0.12, (h - foot) * cell(x, z) * wash(wx, wz) * (far ? clamp(0.85 + 0.55 * n2(wx * 0.07 + 11, wz * 0.07) + 0.3 * n1(wx * 0.28, wz * 0.28), 0.25, 1.5) : 1)); return foot + full - Math.min(far ? 0.4 : 0.13, full * (far ? 0.6 : 0.35)) * (1 - whole(x, z)) + 0.04 * n1(wx * 1.9, wz * 1.9); }
    const [wx, wz] = m.world(x, z), hh = o.hAt ? o.hAt(wx, wz) : h, // (the stumps carry a coat of mud and straw laid by the conservators: level lengths that step up and down, photo r28; here and there it has broken and the core is washed into humps, r39)
      v = 2.2 + 2.0 * n2(wx * 0.05 + 3, wz * 0.05) + 0.9 * n1(wx * 0.13, wz * 0.13), st = Math.floor(v) + ease(0.93, 1, v - Math.floor(v)), gone = o.neat ? 0 : ease(0.22, 0.5, n1(wx * 0.055 + 31, wz * 0.055)),
      royal = o.neat ? 0 : ease(330, 380, wx),   // (the palaces are left to the rain: wall by wall higher and lower)
      k = (o.neat ? (o.neat === 2 ? 0.88 + 0.10 * n1(wx * 0.16, wz * 0.16) + 0.06 * n2(wx * 0.5, wz * 0.5) : 0.93) : 0.52 + 0.2 * st) + gone * (0.3 * fbm2(n1, wx * 0.24, wz * 0.24, 2) + 0.12 * n2(wx * 0.8, wz * 0.8) - 0.12) + royal * (0.5 * n2(wx * 0.085 + 11, wz * 0.085) + 0.3 * n1(wx * 0.3, wz * 0.3) - 0.14), full = Math.max(0.1, (hh - foot) * clamp(k, 0.16, 1.4));
    return foot + full - Math.min((o.neat === 2 ? 0.16 : o.neat ? 0.02 : 0.07) + 0.3 * gone, full * 0.5) * (1 - whole(x, z)) + (0.012 + 0.05 * gone) * n1(wx * 1.9, wz * 1.9);
  };
  const X = add(cuts(x0, x1, step), breaks(x0, x1, 0.37)), Z = add(cuts(z0, z1, step), breaks(z0, z1, 0.21)), Y = X.map((x) => Z.map((z) => top(x, z)));
  // free corners are rounded: the square of the last forearm's length before a corner is drawn onto a quarter of a circle
  const RC = Math.min(o.neat === 2 ? 0.3 : o.neat ? 0.07 : 0.42, (x1 - x0) * 0.3, (z1 - z0) * 0.3), has = (l, s) => !l || l.some(([a, b]) => s >= a - 0.01 && s <= b + 0.01), E = 0.06,
    free = [[x0, z0, -1, -1, o.W, o.N], [x1, z0, 1, -1, o.E, o.N], [x0, z1, -1, 1, o.W, o.S], [x1, z1, 1, 1, o.E, o.S]].filter(([x, z, gx, gz, p, q]) => has(p, z) && has(q, x) && !inside(x + gx * E, z - gz * E) && !inside(x - gx * E, z + gz * E) && !inside(x + gx * E, z + gz * E));
  const soft = (x, z) => { for (const [cx, cz, gx, gz] of free) { const u = (x - cx) * gx + RC, v = (z - cz) * gz + RC; if (u > 0 && v > 0 && u < RC + 1e-6 && v < RC + 1e-6) { const k = Math.max(u, v) / Math.hypot(u, v); return [cx + gx * (u * k - RC), cz + gz * (v * k - RC)]; } } return [x, z]; };
  const nrm = (i, j) => { const a = Math.max(0, i - 1), b = Math.min(X.length - 1, i + 1), c = Math.max(0, j - 1), d = Math.min(Z.length - 1, j + 1), nx = (Y[a][j] - Y[b][j]) / (X[b] - X[a]), nz = (Y[i][c] - Y[i][d]) / (Z[d] - Z[c]), l = Math.hypot(nx, 1, nz); return [nx / l, 1 / l, nz / l]; };
  const was = m.quiet; m.quiet = true;
  for (let i = 0; i + 1 < X.length; i++) for (let j = 0; j + 1 < Z.length; j++) {
    const q = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]];
    // the upright break between two lengths shows the raw brick of the core
    const bx = o.sharp && X[i + 1] - X[i] < 0.08, bz = o.sharp && Z[j + 1] - Z[j] < 0.08, rise = bx ? Y[i + 1][j] - Y[i][j] : bz ? Y[i][j + 1] - Y[i][j] : 0;
    if (Math.abs(rise) > 0.08) { const n = bx ? [-Math.sign(rise), 0.12, 0] : [0, 0.12, -Math.sign(rise)]; m.quad(q.map(([a, b]) => { const p = soft(X[a], Z[b]); return [p[0], Y[a][b], p[1]]; }), [n, n, n, n], q.map(([a, b]) => [bx ? Z[b] : X[a], Y[a][b]]), { mat: M.raw, foot, ao: 0.95 }); continue; }
    m.quad(q.map(([a, b]) => { const p = soft(X[a], Z[b]); return [p[0], Y[a][b], p[1]]; }), q.map(([a, b]) => nrm(a, b)), q.map(([a, b]) => [X[a], Z[b]]), { mat: MUD, ao: q.map(([a, b]) => { const [wx, wz] = m.world(X[a], Z[b]); return 0.91 + 0.09 * n1(wx * 0.11 + 5, wz * 0.11); }) });
  }
  // (pieces meet at stations of their own: an apron hangs from every edge of the top so that no sky shows through the seam)
  const hem = (l) => { for (let k = 0; k + 1 < l.length; k++) { const [a, b] = [l[k], l[k + 1]], p = ([i, j], d) => { const s = soft(X[i], Z[j]); return [s[0], Y[i][j] - d, s[1]]; }, dp = o.bite ? 0.08 : 0.5, q = [p(a, 0), p(b, 0), p(b, dp), p(a, dp)], n = [nrm(...a), nrm(...b), nrm(...b), nrm(...a)], t = q.map((v) => [v[0] + v[2], v[1]]); m.quad(q, n, t, { mat: MUD, ao: 1 }); m.quad([...q].reverse(), [...n].reverse(), [...t].reverse(), { mat: MUD, ao: 1 }); } };
  const ii = X.map((_, i) => i), jj = Z.map((_, j) => j); hem(ii.map((i) => [i, 0])); hem(ii.map((i) => [i, Z.length - 1])); hem(jj.map((j) => [0, j])); hem(jj.map((j) => [X.length - 1, j]));
  // the sides: s along, `at` its line, g outwards; mitred where the wall turns a corner outwards
  const side = (ax, S, at, g, runs) => {
    const P = (s, t) => (ax ? [s, t] : [t, s]), open = (s, d) => !inside(...P(s + d * 0.05, at - g * 0.05));
    for (const [a, b] of runs ?? [[S[0], S[S.length - 1]]]) {
      const l = [a, ...S.filter((s) => s > a + 0.01 && s < b - 0.01), b], ca = open(a, -1) ? -1 : 0, cb = open(b, 1) ? 1 : 0;
      const col = l.map((s, i) => {
        const y = top(...P(s, at)), [wx, wz] = m.world(...P(s, at)), k = 0.65 + 0.5 * n2(wx * 0.4, wz * 0.4), c = i === 0 ? ca : i === l.length - 1 ? cb : 0, H = y - foot, B = P(s, at), Q = soft(...B), moved = Math.hypot(Q[0] - B[0], Q[1] - B[1]) > 1e-6 || c;
        // outwards: square to the wall, at a rounded corner from the middle of its bend; where the coat has fallen the core is hollowed out (photo r28)
        let D = ax ? [c, g] : [g, c]; if (moved) for (const [cx, cz, gx, gz] of free) { const u = (B[0] - cx) * gx + RC, w = (B[1] - cz) * gz + RC; if (u > 0 && w > 0) { const l = Math.hypot(u, w); D = [gx * u / l, gz * w / l]; } }
        const bite = o.bite ? o.bite * ease(0.25, 0.6, n1(wx * 0.23 + 9, wz * 0.23)) * (0.6 + 0.4 * n2(wx * 0.9, wz * 0.9)) : 0;
        const v = (out, yy) => [Q[0] + D[0] * out, yy, Q[1] + D[1] * out];
        return { s, y, D, r: moved, v: [v(0, y), v(0.015 + 0.03 * k - bite, y - H * 0.3), v(0.03 + 0.05 * k - bite * 0.7, foot + Math.min(0.16, H * 0.3)), v((0.13 + 0.2 * k) * (o.neat ? 0.45 : wx > 330 ? 1.8 : 1), foot + (wx > 330 ? 0.12 : 0.03)), v((0.4 + 0.3 * k) * (o.neat ? 0.45 : wx > 330 ? 2.2 : 1), base)] };
      });
      for (let i = 0; i + 1 < l.length; i++) for (let r = 0; r < 4; r++) {
        const A = col[i], B = col[i + 1], up = [0.5, 0.2, 0.55, 0.85], n = (k, C) => { const u = up[k], f = Math.sqrt(1 - u * u), [dx, dz] = C.r ? C.D : ax ? [0, g] : [g, 0], l = Math.hypot(dx, dz) || 1; return [dx / l * f, u, dz / l * f]; }, r1 = Math.min(3, r + 1), p = [A.v[r + 1], B.v[r + 1], B.v[r], A.v[r]], nn = [n(r1, A), n(r1, B), n(r, B), n(r, A)], t = [[A.s, A.v[r + 1][1]], [B.s, B.v[r + 1][1]], [B.s, B.v[r][1]], [A.s, A.v[r][1]]];
        const flip = ax ? g < 0 : g > 0, o2 = { mat: r < 2 || o.neat ? o.mat ?? M.plaster : MUD, foot, ao: r === 2 && !o.neat ? 0.85 : 1 };
        if (flip) m.quad([p[1], p[0], p[3], p[2]], [nn[1], nn[0], nn[3], nn[2]], [t[1], t[0], t[3], t[2]], o2); else m.quad(p, nn, t, o2);
      }
    }
  };
  side(true, X, z1, 1, o.S); side(true, X, z0, -1, o.N); side(false, Z, x1, 1, o.E); side(false, Z, x0, -1, o.W);
  m.quiet = was;
  m.each((g, f) => g.fn(f, x0, x1, z0, z1, (x, z) => { const i = clamp(X.findIndex((v) => v >= x), 1, X.length - 1), j = clamp(Z.findIndex((v) => v >= z), 1, Z.length - 1), u = clamp((x - X[i - 1]) / (X[i] - X[i - 1]), 0, 1), v = clamp((z - Z[j - 1]) / (Z[j] - Z[j - 1]), 0, 1); return (Y[i - 1][j - 1] * (1 - u) + Y[i][j - 1] * u) * (1 - v) + (Y[i - 1][j] * (1 - u) + Y[i][j] * u) * v; }));
}
