// The skin of a bird: one closed loft from the tail coverts over the trunk and the neck to the bill, without seams, for one
// pose. It is laid between two outlines seen from the side, the back (D) and the belly (V), through matching stations, with a
// half width (W) at each; the rings between them are ellipses, and the head's are true slices of its ellipsoid.
// (Until 23 Dec 2026 trunk, neck and head were three solids stuck into each other, which showed from near.)
//
// skinRings(sp, map, Nb, curve, n) → { rings, rad }   map: a point of the body frame → this pose; Nb: the neck's base in this
//   pose; curve: neck.fly or neck.rest; n: rings between two stations. A ring: { D, V, W, part, t, u, w }.
export const TRUNK = {   // the trunk by t (0 tail base .. 1 chest): back and belly in half heights, width in half widths
  t: [0, 0.12, 0.3, 0.5, 0.7, 0.86],
  D: [0.24, 0.44, 0.74, 0.93, 1.0, 0.98],
  V: [-0.12, -0.46, -0.84, -1.0, -0.96, -0.74],
  W: [0.26, 0.52, 0.84, 1.0, 0.98, 0.84],
};
const at = (row, t) => { const T = TRUNK.t; if (t <= T[0]) return row[0]; for (let i = 1; i < T.length; i++) if (t <= T[i]) { let k = (t - T[i - 1]) / (T[i] - T[i - 1]); k = k * k * (3 - 2 * k) * 0.35 + k * 0.65; return row[i - 1] + (row[i] - row[i - 1]) * k; } return row[row.length - 1]; };
export const trunkTop = (t) => at(TRUNK.D, t), trunkLow = (t) => at(TRUNK.V, t), trunkWide = (t) => at(TRUNK.W, t);

export const bezier = (P0, c, u) => {
  const k = 1 - u, a = k * k * k, b = 3 * k * k * u, cc = 3 * k * u * u, d = u * u * u, s = a + b + cc + d;
  return [0, P0[1] * s + b * c[0][0] + cc * c[1][0] + d * c[2][0], P0[2] * s + b * c[0][1] + cc * c[1][1] + d * c[2][1]];
};

export function skinRings(sp, map, Nb, curve, n, slim = 1) {   // slim: the belly drawn in (in flight)
  const { body: { len, w, h }, neck: Nk, head: Hd, tail: Tl } = sp, [rx, ry, rz] = Hd.r;
  const st = [], yz = (p) => [p[1], p[2]];
  const put = (D, V, W, o) => st.push({ D, V, W, part: 'body', t: 0, u: 0, w: 0, ...o });
  // the tail coverts, then the trunk
  put(yz(map([0, h * 0.16, -len * 0.68])), yz(map([0, h * 0.125, -len * 0.68])), Tl.wb * 0.7, { t: 0 });
  TRUNK.t.forEach((t, i) => { const z = (t - 0.5) * len; put(yz(map([0, h * TRUNK.D[i], z])), yz(map([0, h * TRUNK.V[i] * slim, z])), Math.max(w * TRUNK.W[i], i ? 0 : Tl.wb), { t }); });
  // the neck: wide where it leaves the trunk, over a length like the trunk's half height
  const dir = (u) => { const a = bezier(Nb, curve, Math.max(0, u - 0.03)), b = bezier(Nb, curve, Math.min(1, u + 0.03)), y = b[1] - a[1], z = b[2] - a[2], l = Math.hypot(y, z) || 1; return [y / l, z / l]; };
  const headR = Math.min(ry, rz) * 0.86, reach = 0.62 * h;
  const radius = (u) => { const f = Math.exp(-Math.pow(u * Nk.len / reach, 2)); return Nk.r + (h * 0.8 - Nk.r) * f * 0.8 + (headR - Nk.r) * Math.pow(u, 5) * 0.8 + Nk.r * (Nk.ruff || 0) * Math.exp(-(((u - 0.22) / 0.16) ** 2)); };
  const long = Nk.len > h * 1.9, K = long ? Math.max(3, Math.min(9, Math.round(Nk.len / (h * 0.55)))) : 1;
  {   // the chest: the belly line comes round to the front, the back line begins to rise
    const [ty, tz] = dir(0.1), c = bezier(Nb, curve, long ? 0.04 : 0.12), r = radius(0.05);
    const front = map([0, -h * 0.34 * slim, len * (0.475 + (1 - slim) * 0.1)]);
    put([c[1] + tz * r * 0.8, c[2] - ty * r * 0.8], yz(front), w * 0.7, { t: 0.98 });
  }
  for (let i = 1; i <= K; i++) {
    const u = long ? i / (K + 0.6) : 0.5, [ty, tz] = dir(u), c = bezier(Nb, curve, u), r = radius(u);
    put([c[1] + tz * r, c[2] - ty * r], [c[1] - tz * r, c[2] + ty * r], Math.min(r, w) * (0.86 + 0.06 * u), { part: 'neck', t: 1, u, w: u });
  }
  // the head: slices of its ellipsoid that turn from the neck's direction to the bill's
  const C = bezier(Nb, curve, 1), [ey, ez] = dir(0.97);
  const phi = Math.max(-0.2, Math.min(1.75, Math.atan2(ey / ry, ez / rz))), del = 0.98, tip = 0.3;
  const N = 5, a0 = phi + Math.PI - del, b0 = phi - Math.PI + del;
  for (let i = 0; i <= N; i++) {
    const k = i / N, a = a0 + (tip - a0) * k, b = b0 + (-tip - b0) * k;
    const A = [Math.sin(a), Math.cos(a)], B = [Math.sin(b), Math.cos(b)], m = Math.hypot((A[0] + B[0]) / 2, (A[1] + B[1]) / 2);
    const crown = (y) => (y > 0 ? 1.05 : 1);
    put([C[1] + A[0] * ry * crown(A[0]), C[2] + A[1] * rz], [C[1] + B[0] * ry, C[2] + B[1] * rz], rx * Math.sqrt(Math.max(0.0004, 1 - m * m)), { part: 'head', t: 1, u: 1, w: 1, k });
  }
  // where the neck is short the nape is one easy curve: the back line is drawn out between the shoulders and the crown
  {
    const a = st.findIndex((x) => x.t > 0.6), e = st.length - 4;
    for (let pass = 0; pass < (long ? 1 : 5); pass++) for (const key of ['D', 'V']) {
      const p = st.map((x) => x[key]);
      for (let i = a; i < e; i++) if (key === 'D' || (st[i].part === 'neck' || st[i].t > 0.9)) { const k = long ? 0.3 : 0.6; st[i][key] = [0, 1].map((c) => p[i][c] * (1 - k) + (p[i - 1][c] + p[i + 1][c]) / 2 * k); }
    }
  }
  // rounded curves through the stations
  const cr = (a, b, c, d, k) => 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
  const rings = [];
  for (let i = 0; i < st.length; i++) {
    const s = [st[Math.max(0, i - 1)], st[i], st[Math.min(st.length - 1, i + 1)], st[Math.min(st.length - 1, i + 2)]];
    const both = s[1].part === 'head' ? n + (n > 2 ? 2 : 0) : n;
    for (let j = 0; j < (i < st.length - 1 ? both : 1); j++) {
      const k = j / both, f = (g) => cr(g(s[0]), g(s[1]), g(s[2]), g(s[3]), k), lin = (g) => g(s[1]) + (g(s[2]) - g(s[1])) * k, near = k < (s[2].part === 'neck' && s[1].part === 'body' ? 0.25 : 0.5) ? s[1] : s[2];
      rings.push({ D: [f((x) => x.D[0]), f((x) => x.D[1])], V: [f((x) => x.V[0]), f((x) => x.V[1])], W: Math.max(1e-4, f((x) => x.W)), part: near.part, t: lin((x) => x.t), u: lin((x) => x.u), w: lin((x) => x.w) });
    }
  }
  return { rings, head: C };
}
