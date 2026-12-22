// The glass of one door leaf of the orosi windows (Nasir al-Mulk), pane by pane, constructed from the photos (r10, r15, r27).
// Both nets stand on the same lattice: wheels up the leaf's middle at a quarter and three quarters of its height, half wheels at its
// sides between them, quarter wheels in the corners; the wheels sit in regular decagons that share edges, with a bow-shaped gap above
// and below each pair (a leaf is 2.75 times as tall as wide, as the photos show). In units of the decagon's edge:
//   'penta' (bays 2 and 6, r10): ten-petalled wheels, a regular pentagon on every corner of the decagon, kites between them, a
//            broad bow between two wheels;
//   'petal' (bays 1, 3, 5 and 7, r15): a ten-pointed star, ten drop-shaped petals round it, five-pointed stars on the corners;
//   'fields' (the middle bay, r14, r27): a border of narrow bars round three fields, each with a lozenge or an oval in it.
const TAU = Math.PI * 2, R0 = 1 / (2 * Math.sin(Math.PI / 10)), AP = 0.5 / Math.tan(Math.PI / 10), D = 2 * AP;
const LX = D * Math.sin(Math.PI / 5), LY = D * Math.cos(Math.PI / 5);   // from a wheel to the next half wheel: across, down
export const LEAF_RATIO = 4 * LY / (2 * LX);

// api: { poly(points, colour key) } in canvas pixels; the leaf's glass is the box x0..x1, y0..y1
export function drawLeaf(kind, api, x0, y0, x1, y1, k) {
  if (kind === 'fields') return fields(api, x0, y0, x1, y1, k);
  const ux = (x1 - x0) / (2 * LX), uy = (y1 - y0) / (4 * LY), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const put = (pts, c) => api.poly(pts.map(([x, y]) => [mx + x * ux, my + y * uy]), c);
  const at = (c, r, a) => [c[0] + r * Math.sin(a), c[1] - r * Math.cos(a)];   // a: from the vertical
  const st = Math.PI / 5, h = st / 2;
  const wheels = []; for (let j = -2; j <= 2; j++) for (const i of j % 2 ? [0] : [-1, 1]) wheels.push([i * LX, j * LY, j % 2 ? 'mid' : Math.abs(j) === 2 ? 'corner' : 'side']);
  const bows = [[0, 0], [0, -2 * LY], [0, 2 * LY], [-LX, -LY], [LX, -LY], [-LX, LY], [LX, LY]];
  if (kind === 'penta') {
    put([[-LX, -2 * LY], [LX, -2 * LY], [LX, 2 * LY], [-LX, 2 * LY]], k.kite);
    const P = R0 - 0.5, Q = 0.951;
    for (const [bx, by] of bows) put([[0, 0.363], [-0.3455, 0.4755], [-0.691, 0], [-0.3455, -0.4755], [0, -0.363], [0.3455, -0.4755], [0.691, 0], [0.3455, 0.4755]].map(([x, y]) => [x + bx, y + by]), by === 0 ? k.bow : bx ? k.sideBow : k.endBow);
    for (const w of wheels) {
      for (let i = 0; i < 10; i++) {
        const a = h + i * st;
        if (Math.abs(Math.cos(a)) > 0.01) { const c = at(w, R0, a); put(Array.from({ length: 5 }, (_, q) => at(c, 0.5, a + Math.PI + q / 5 * TAU)), k.penta); }
        put([at(w, 0, 0), at(w, Q, a - h), at(w, P, a), at(w, Q, a + h)], k[w[2]]);
        put([at(w, AP, a - h), at(w, P, a - h - h), at(w, Q, a - h), at(w, P, a)], k.kite);
      }
    }
  } else {
    put([[-LX, -2 * LY], [LX, -2 * LY], [LX, 2 * LY], [-LX, 2 * LY]], k.bg);
    for (const [bx, by] of bows) for (const s of [-1, 1]) put([[0, 0.03 * s], [0.17, 0.26 * s], [0.2, 0.52 * s], [0, 0.9 * s], [-0.2, 0.52 * s], [-0.17, 0.26 * s]].map(([x, y]) => [x + bx, y + by]), by === 0 ? k.bow : k.sideBow);
    for (const w of wheels) {
      for (let i = 0; i < 10; i++) {
        const a = i * st, ring = k[w[2]];
        // a petal: narrow at the star, broad shoulders, a blunt point toward the next wheel
        put([at(w, 0.72, a), at(w, 0.9, a - h * 0.8), at(w, 1.16, a - h * 0.98), at(w, 1.36, a - h * 0.72), at(w, 1.535, a), at(w, 1.36, a + h * 0.72), at(w, 1.16, a + h * 0.98), at(w, 0.9, a + h * 0.8)], ring);
        const c = at(w, R0 + 0.02, a + h); if (Math.abs(Math.cos(a + h)) > 0.01) put(Array.from({ length: 10 }, (_, q) => at(c, q % 2 ? 0.2 : 0.42, a + h + Math.PI + q / 10 * TAU)), k.star);
      }
      put(Array.from({ length: 20 }, (_, q) => at(w, q % 2 ? 0.5 : 0.76, h + q * h)), k.star);
    }
  }
}

function fields(api, x0, y0, x1, y1, k) {
  const w = x1 - x0, H = y1 - y0, b = w * 0.17, r = (a, c, d, e, q) => api.poly([[a, c], [d, c], [d, e], [a, e]], q);
  r(x0, y0, x1, y1, k.bar);
  const cuts = [0, 0.27, 0.73, 1].map((t) => y0 + b + t * (H - 2 * b));
  for (const y of [y0, ...cuts.slice(1, 3).map((c) => c - b / 2), y1 - b]) { r(x0 + b, y, x1 - b, y + b, k.bar); for (const x of [x0, x1 - b]) r(x, y, x + b, y + b, k.dot); }
  for (const x of [x0, x1 - b]) for (let f = 0; f < 3; f++) { const a = cuts[f] + (f ? b / 2 : 0), e = cuts[f + 1] - (f < 2 ? b / 2 : 0), m = (a + e) / 2; if (f === 1) { r(x, a, x + b, m, k.bar); r(x, m, x + b, e, k.bar); } else r(x, a, x + b, e, k.bar); }
  for (let f = 0; f < 3; f++) {
    const X0 = x0 + b, X1 = x1 - b, Y0 = cuts[f] + (f ? b / 2 : 0), Y1 = cuts[f + 1] - (f < 2 ? b / 2 : 0), cx = (X0 + X1) / 2, cy = (Y0 + Y1) / 2, rw = (X1 - X0) / 2, rh = (Y1 - Y0) / 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { api.poly([[cx, cy], [cx + sx * rw, cy], [cx + sx * rw, cy + sy * rh], [cx, cy + sy * rh]], f === 1 ? k.ground2 : k.ground); }
    if (f !== 1) { api.poly([[-0.86, 0], [-0.5, -0.62], [0.5, -0.62], [0.86, 0], [0.5, 0.62], [-0.5, 0.62]].map(([a, c]) => [cx + a * rw, cy + c * rh]), k.ring); api.poly([[-0.66, 0], [-0.34, -0.42], [0.34, -0.42], [0.66, 0], [0.34, 0.42], [-0.34, 0.42]].map(([a, c]) => [cx + a * rw, cy + c * rh]), k.heart); }
    else for (let q = -1; q <= 1; q++) { const y = cy + q * rh * 0.6; api.poly([[cx, y - rh * 0.3], [cx + rw * 0.62, y], [cx, y + rh * 0.3], [cx - rw * 0.62, y]], k.loz); api.poly([[cx, y - rh * 0.15], [cx + rw * 0.3, y], [cx, y + rh * 0.15], [cx - rw * 0.3, y]], k.ring); for (const s of [-1, 1]) if (q < 1) api.poly([[cx + s * rw, y + rh * 0.08], [cx + s * rw * 0.34, y + rh * 0.3], [cx + s * rw, y + rh * 0.52]], k.side); }
  }
}
