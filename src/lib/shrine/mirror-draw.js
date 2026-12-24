// Draws a real wall's mirror work once, piece by piece, into one small texture (a quarter of the panel, if it is symmetric): which way each piece of
// glass leans, what glass it is, and how far each point is from its piece's edge. The shader (mirror-drawn.js) makes glass of it. No photo in it: a
// pattern is a list of lines read off a photo laid flat, in millimetres from the panel's middle, x to the right, y down (README, "Draw your own").
//   pattern = { hw, hh,            half the width and height, mm
//     sym: true,                   only the quarter x > 0, y > 0 is drawn, the others are its mirror images (each piece still leans its own way)
//     glass: { clear: [r, g, b], amber: ... }      what the silver behind the glass gives back, linear; 'bar' and 'clear' are needed; at most 16
//     ground: net,                 what fills everything not in a shape
//     shapes: [{ path, net }],     closed outlines, later ones lie over earlier ones
//     bars: [{ path, w, closed }], glass bars along a line, w mm wide, cut into lengths, bevelled
//     balls: [[x, y, r, glass]],   round pieces;  drops: [{ path, glass }], any outline cut from one piece
//   }
// A net is a function (x, y, o) that fills o: { a, b, c } whole numbers that name the piece, d mm to its edge, g glass, tx, ty its lean (a cut face)
import { ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, NearestFilter, NoColorSpace, RGBAFormat, SRGBColorSpace } from 'three';

export const D_MM = 6;                                    // the edge distance is kept up to this many mm
export const LEAN = 0.4;                                  // and the lean up to this slope
const S3 = Math.sqrt(3), TAU = Math.PI * 2, { floor, round, abs, min, max, hypot, cos, sin, atan2, PI } = Math;
const h32 = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 - 58); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return (h ^ (h >>> 15)) >>> 0; };

// a smooth line through points (Catmull-Rom); a point [x, y, 1] is a corner
export function curve(P, closed = false, step = 1.2) {
  const n = P.length, out = [], at = (i) => (closed ? P[(i + n) % n] : P[max(0, min(n - 1, i))]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p1 = at(i), p2 = at(i + 1), p0 = p1[2] ? p1 : at(i - 1), p3 = p2[2] ? p2 : at(i + 2), k = max(1, Math.ceil(hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < k; j++) { const t = j / k, q = (a, b, c, d) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); out.push([q(p0[0], p1[0], p2[0], p3[0]), q(p0[1], p1[1], p2[1], p3[1])]); }
  }
  if (!closed) out.push([P[n - 1][0], P[n - 1][1]]);
  return out;
}
// the same lines turned (radians) and, if flip, mirrored in their own axis first
export const turned = (P, a, flip = false) => P.map(([x, y, k]) => { const X = flip ? -x : x; return [X * cos(a) - y * sin(a), X * sin(a) + y * cos(a), k]; });

// ---- nets
// right-angled triangles between two slanting lines and an upright (or a level) one; h: half the lozenge, mm
export const triangles = ({ h = 10.5, g = 'clear', level = false } = {}) => (x, y, o) => {
  if (level) { const t = x; x = y; y = t; }
  const p = (x + y) / (2 * h), q = (x - y) / (2 * h), r = x / h, a = floor(p), b = floor(q), c = floor(r), fp = p - a, fq = q - b, fr = r - c;
  o.a = a; o.b = b; o.c = c; o.g = g; o.d = min(min(fp, 1 - fp, fq, 1 - fq) * h * Math.SQRT2, min(fr, 1 - fr) * h); o.tx = o.ty = 0;
};
// hexagons and small triangles between three sets of lines; many hexagons are three lozenges. a: from hexagon to hexagon, mm
export const hexagons = ({ a = 15.7, hex = 'clear', tri = 'blue', turn = 0, cx = 0, cy = 0, cubes = 0.4 } = {}) => {
  const ca = cos(turn), sa = sin(turn), sp = a * S3 / 2;
  return (X, Y, o) => {
    const x = (X - cx) * ca + (Y - cy) * sa, y = (Y - cy) * ca - (X - cx) * sa, p = [y / sp, (x * S3 / 2 - y / 2) / sp, (-x * S3 / 2 - y / 2) / sp]; let d = 9; const r = p.map((v) => { const k = round(v); d = min(d, 0.5 - abs(v - k)); return k; }), s = r[0] + r[1] + r[2];
    o.a = r[0]; o.b = r[1]; o.c = r[2] * 8; o.tx = o.ty = 0; o.d = d * sp; o.g = s === 0 ? hex : tri;
    if (s === 0 && h32(r[0], r[1], 5) % 100 < cubes * 100) {      // the middle: where all three are whole
      const my = r[0] * sp, mx = (r[1] - r[2]) * sp / S3, u = x - mx, v = y - my, t = (atan2(v, u) + TAU + (h32(r[0], r[1], 9) & 1) * PI / 3) % TAU, k = floor(t / (TAU / 3)), f = t - k * TAU / 3, R = hypot(u, v);
      o.c += 1 + k; o.d = min(o.d, R * sin(min(f, PI / 2)), R * sin(min(TAU / 3 - f, PI / 2)));
    }
  };
};
// twelve-petalled rosettes, `a` mm from middle to middle; pieces: polygons round the axis of a petal, in shares of a / 2: [[along, across], ...] of the upper half
export const rosettes = ({ a = 147, cx = 0, cy = 0, pieces = MEDALLION, rays = 0.3, heart = 0.05, heartG = 'green', turn = 0, rest = 'clear', hexes = null } = {}) => {
  const k = a / 2, ROW = a * S3 / 2, ca = cos(turn), sa = sin(turn), polys = pieces.map(({ p, g }) => ({ g, p: [...p, ...p.slice().reverse().filter(([, v]) => v > 1e-6).map(([u, v]) => [u, -v])].map(([u, v]) => [u * k, v * k]) }));
  return (X, Y, o) => {
    const x = (X - cx) * ca + (Y - cy) * sa, y = (Y - cy) * ca - (X - cx) * sa; let bi = 0, bj = 0, bd = 1e9, dx = 0, dy = 0; const j0 = round(y / ROW);
    for (let j = j0 - 1; j <= j0 + 1; j++) { const off = (j & 1) * a / 2, i = round((x - off) / a), u = x - off - i * a, v = y - j * ROW, d = u * u + v * v; if (d < bd) { bd = d; bi = i; bj = j; dx = u; dy = v; } }
    const R = Math.sqrt(bd), A = atan2(dy, dx), n = round(A / (PI / 6)), f = A - n * PI / 6, u = R * cos(f), v = R * sin(f), sec = (n + 12) % 12;
    o.a = bi * 64 + sec; o.b = bj; o.tx = o.ty = 0; o.g = rest; o.c = v > 0 ? 1 : 2;
    let d = min(abs(k - u), R * sin(PI / 12 - abs(f)));                  // the twelve-sided edge, the ray between two petals
    if (R < heart * k) { o.a = bi * 64; o.c = 9; o.g = heartG; o.d = heart * k - R; return; }
    d = min(d, R - heart * k); if (R < rays * k) d = min(d, abs(v));
    if (u > k) { o.c = 5; d = min(d, abs(v)); o.a += v > 0 ? 0 : 32; }
    for (let q = 0; q < polys.length; q++) { const P = polys[q].p; let inn = false, e = 1e9; for (let i = 0, l = P.length - 1; i < P.length; l = i++) { const [ax, ay] = P[l], [bx, by] = P[i], ex = bx - ax, ey = by - ay, t = max(0, min(1, ((u - ax) * ex + (v - ay) * ey) / (ex * ex + ey * ey))); e = min(e, hypot(u - ax - ex * t, v - ay - ey * t)); if ((by > v) !== (ay > v) && u < (ax - bx) * (v - by) / (ay - by) + bx) inn = !inn; }
      if (inn) { o.g = polys[q].g; o.c = 10 + q; d = e; break; } d = min(d, e); }
    if (hexes) { const hu = hexes[0] * k * cos(PI / 12), hv = hexes[0] * k * sin(PI / 12), X1 = u - hu, Y1 = abs(v) - hv, e = hexes[1] * k - max(abs(X1), abs(X1) / 2 + abs(Y1) * S3 / 2, -99); if (e > 0) { o.g = rest; o.a = bi * 64 + ((v > 0 ? sec : sec + 11) % 12); o.c = 20; d = e; } else d = min(d, -e); }
    o.d = d;
  };
};
// the star medallion's rosette: amber petals, green darts back to back, a small amber dart where three rosettes meet
export const MEDALLION = [{ g: 'amber', p: [[0.31, 0], [0.47, 0.105], [0.69, 0]] }, { g: 'green', p: [[0.76, 0], [0.885, 0.05], [1, 0.2], [0.955, 0]] }, { g: 'amber', p: [[1.02, 0], [1.1, 0.055], [1.16, 0]] }];
// the smaller net of the lobes and corner arches: fat kites, small hexagons between them
export const LOBE = [{ g: 'tint', p: [[0.5, 0.03], [0.58, 0.15], [0.74, 0.075], [0.95, 0.04]] }];
// low pyramids of three faces on a net of triangles, side s mm; slope: how steep
export const pyramids = ({ s = 50, slope = 0.3, g = 'clear' } = {}) => (x, y, o) => {
  const sp = s * S3 / 2, p = [y / sp, (x * S3 / 2 - y / 2) / sp, (-x * S3 / 2 - y / 2) / sp], f = p.map(floor), up = f[0] + f[1] + f[2] === -1, e = p.map((v, i) => (up ? 1 - (v - f[i]) : v - f[i])), N = [[0, 1], [S3 / 2, -0.5], [-S3 / 2, -0.5]];
  let k = e[0] < e[1] ? (e[0] < e[2] ? 0 : 2) : (e[1] < e[2] ? 1 : 2); const t = e.slice().sort((a, b) => a - b), w = up ? slope : -slope;
  o.a = f[0]; o.b = f[1]; o.c = f[2] * 4 + k; o.g = g; o.d = min(t[0], (t[1] - t[0]) / S3) * sp; o.tx = N[k][0] * w; o.ty = N[k][1] * w;
};

// ---- the sheet
const cache = new Map(), keyOf = (P, px) => (P.id ? `${P.id}-${px}` : null);
// at once (about a second at 2048), or in slices of `ms` so that the page goes on: a promise of the same sheet
export function drawSheet(P, { px = 2048 } = {}) { const g = bake(P, px); let r; do r = g.next(); while (!r.done); return r.value; }
export function drawSheetLater(P, { px = 2048, ms = 7 } = {}) { const key = keyOf(P, px) + '-later'; if (P.id && cache.has(key)) return cache.get(key);
  const g = bake(P, px), p = new Promise((ok, no) => { const go = () => { try { const t = performance.now(); let r; do r = g.next(); while (!r.done && performance.now() - t < ms); if (r.done) ok(r.value); else setTimeout(go, 4); } catch (e) { no(e); } }; setTimeout(go, 0); }); if (P.id) cache.set(key, p); return p; }
function* bake(P, px) {
  const key = keyOf(P, px); if (key && cache.has(key)) return cache.get(key);
  const s = px / max(P.hw, P.hh), W = round(P.hw * s), H = round(P.hh * s), N = W * H, names = Object.keys(P.glass), G = Object.fromEntries(names.map((n, i) => [n, i])), cut = P.barCut ?? 118;
  const reg = new Uint8Array(N), nets = [P.ground, ...P.shapes.map((q) => q.net)];
  for (const [i, q] of P.shapes.entries()) { yield; const L = q.path; for (let j = 0; j < H; j++) { const y = (j + 0.5) / s, X = []; for (let a = 0, b = L.length - 1; a < L.length; b = a++) if ((L[a][1] > y) !== (L[b][1] > y)) X.push(L[a][0] + (y - L[a][1]) * (L[b][0] - L[a][0]) / (L[b][1] - L[a][1])); X.sort((m, n) => m - n); for (let c = 0; c + 1 < X.length; c += 2) reg.fill(i + 1, j * W + max(0, min(W, Math.ceil(X[c] * s - 0.5))), j * W + max(0, min(W, Math.ceil(X[c + 1] * s - 0.5)))); } }
  // bars, balls and drops: how far outside (negative: inside), and which piece
  const sd = new Float32Array(N).fill(D_MM), who = new Uint32Array(N), end = new Float32Array(N).fill(D_MM), gl = new Uint8Array(N).fill(G.bar);
  const stamp = (x0, y0, x1, y1, f) => { for (let j = max(0, floor(y0 * s)); j <= min(H - 1, y1 * s); j++) for (let i = max(0, floor(x0 * s)); i <= min(W - 1, x1 * s); i++) f((i + 0.5) / s, (j + 0.5) / s, j * W + i); };
  for (const [n, { path, w }] of P.bars.entries()) { yield; let run = 0; const r = w / 2 + D_MM, all = path.reduce((q, p, i) => q + (i ? hypot(p[0] - path[i - 1][0], p[1] - path[i - 1][1]) : 0), 0); for (let i = 0; i + 1 < path.length; i++) { const [ax, ay] = path[i], [bx, by] = path[i + 1], ex = bx - ax, ey = by - ay, L = hypot(ex, ey); if (!L) continue; const r0 = run; run += L; if (max(ax, bx) < -r || max(ay, by) < -r) continue;
    stamp(min(ax, bx) - r, min(ay, by) - r, max(ax, bx) + r, max(ay, by) + r, (x, y, k) => { const t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey) / (L * L))), d = hypot(x - ax - ex * t, y - ay - ey * t) - w / 2; if (d < sd[k]) { sd[k] = d; const u = (r0 + t * L) / cut, c = (floor(u) + 1) * cut > all - 8 && floor(u) * cut > all - 8 && u >= 1 ? floor(u) - 1 : floor(u); who[k] = h32(n, c, 77); end[k] = min(c > 0 ? u - c : 9, (c + 1) * cut < all - 8 ? c + 1 - u : 9) * cut + 0.8; } }); } }
  P.balls.forEach(([bx, by, r, g], n) => stamp(bx - r - D_MM, by - r - D_MM, bx + r + D_MM, by + r + D_MM, (x, y, k) => { const d = hypot(x - bx, y - by) - r, id = h32(n, 3, 99); if (sd[k] < 0 && d < 0) { end[k] = D_MM; } else if (d < 0) { who[k] = id; end[k] = D_MM; gl[k] = G[g ?? 'bar']; } sd[k] = min(sd[k], d); }));
  (P.drops ?? []).forEach(({ path, glass }, n) => { const X = path.map((p) => p[0]), Y = path.map((p) => p[1]); stamp(min(...X) - 2, min(...Y) - 2, max(...X) + 2, max(...Y) + 2, (x, y, k) => { let e = 1e9, inn = false; for (let i = 0, l = path.length - 1; i < path.length; l = i++) { const [ax, ay] = path[l], ex = path[i][0] - ax, ey = path[i][1] - ay, t = max(0, min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); e = min(e, hypot(x - ax - ex * t, y - ay - ey * t)); if ((path[i][1] > y) !== (ay > y) && x < ex * (y - ay) / ey + ax) inn = !inn; }
    if (inn) { sd[k] = -e; who[k] = h32(n, 5, 41); end[k] = D_MM; gl[k] = G[glass]; } else sd[k] = sd[k] < 0 ? sd[k] : min(sd[k], e); }); });
  const wob = (x, y) => 0.45 * sin(x * 0.11 + 1.7 * sin(y * 0.043)) + 0.3 * sin(y * 0.19 + x * 0.027), o = { a: 0, b: 0, c: 0, d: 0, g: '', tx: 0, ty: 0 }, A = new Uint8Array(N * 4), q8 = (v) => max(0, min(255, round(127.5 + v / LEAN * 127.5)));
  for (let j = 0, k = 0; j < H; j++) { if (j % 8 === 0) yield; for (let i = 0; i < W; i++, k++) {
    let id, d, g, tx = 0, ty = 0;
    if (sd[k] < 0) { id = who[k]; d = min(-sd[k], end[k]); g = gl[k]; } else { const x = (i + 0.5) / s, y = (j + 0.5) / s; nets[reg[k]](x + wob(x, y), y + wob(y + 91, x), o); id = h32(o.a, o.b, o.c + reg[k] * 4096); d = min(o.d, sd[k]); g = G[o.g]; tx = o.tx; ty = o.ty; }
    const m = k * 4; A[m] = q8(tx + ((id & 1023) / 1023 - 0.5) * 0.06); A[m + 1] = q8(ty + (((id >>> 10) & 1023) / 1023 - 0.5) * 0.06); A[m + 2] = g * 16 + ((id >>> 20) & 15); A[m + 3] = max(0, min(255, round(d / D_MM * 255)));
  } }
  const map = new DataTexture(A, W, H, RGBAFormat); map.colorSpace = NoColorSpace; map.magFilter = map.minFilter = NearestFilter; map.wrapS = map.wrapT = ClampToEdgeWrapping; map.needsUpdate = true;
  // from afar: the mean colour of the glass, the joints in it, a quarter as fine, with mip levels; the pieces a little dimmer than the bars, or the drawing is lost
  const q = 4, w = floor(W / q), h = floor(H / q), M = new Uint8Array(w * h * 4), col = names.map((n) => P.glass[n]), dim = names.map((n) => P.glass[n].map((v) => v * 0.6)), pl = P.joint ?? [0.55, 0.52, 0.45], enc = (v) => round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
  for (let j = 0; j < h; j++) { if (j % 16 === 0) yield; for (let i = 0; i < w; i++) { let r = 0, g = 0, b = 0, t = 0; for (let y = 0; y < q; y++) for (let x = 0; x < q; x++) { const m = ((j * q + y) * W + i * q + x) * 4, e = A[m + 3] / 255 * D_MM, n = A[m + 2] >> 4, c = n === G.bar ? (e < 0.6 ? [0.2, 0.26, 0.28] : [0.98, 1, 0.97]) : e < 0.45 ? pl : dim[n]; t += c === pl ? 1 : 0; r += c[0]; g += c[1]; b += c[2]; } const m = (j * w + i) * 4, n = q * q; M[m] = enc(min(1, r / n)); M[m + 1] = enc(min(1, g / n)); M[m + 2] = enc(min(1, b / n)); M[m + 3] = round(255 * (1 - t / n)); } }
  const mean = new DataTexture(M, w, h, RGBAFormat); mean.colorSpace = SRGBColorSpace; mean.magFilter = LinearFilter; mean.minFilter = LinearMipmapLinearFilter; mean.generateMipmaps = true; mean.anisotropy = 8; mean.needsUpdate = true;
  const out = { map, mean, W, H, s, colours: col, names, bytes: N * 4 + w * h * 5.33 }; if (key) cache.set(key, out); return out;
}
