// The head: rings laid through a profile measured on real heads (forehead, brow, nose, lips, chin; width at temples, cheekbones and jaw), with
// the features set on it, ears with a rim and a hollow, and the hair as a layer with a parting and locks. All in the head's own frame, metres on a
// man's head (k scales it): y = 0 half way between crown and chin, z forward. The colours of skin, eyes, lips, beard and hairline are drawn by
// material.js at the same places: a change here goes there too. Sources of the measures: README, "Heads and hands".
import { Vector3 } from 'three';
import { SLOT, sm, lerp, bump } from './mesh.js';

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z), TAU = Math.PI * 2;
// y: [middle of the face, half width, back, squareness of the front]
const RINGS = [
  [0.118, 0.004, 0.006, 0.01, 1], [0.1135, 0.03, 0.034, 0.04, 1], [0.104, 0.05, 0.0465, 0.062, 1], [0.09, 0.069, 0.0605, 0.08, 0.98], [0.07, 0.0855, 0.0705, 0.0945, 0.94], [0.05, 0.0935, 0.0757, 0.1015, 0.9], [0.032, 0.0948, 0.0762, 0.1035, 0.86],
  [0.018, 0.0896, 0.0752, 0.1035, 0.88], [0.0, 0.0875, 0.0732, 0.1015, 0.90], [-0.02, 0.0895, 0.0708, 0.0965, 0.92], [-0.04, 0.0905, 0.0668, 0.088, 0.92], [-0.055, 0.0915, 0.0622, 0.079, 0.90], [-0.07, 0.0888, 0.0565, 0.071, 0.88], [-0.08, 0.0865, 0.0512, 0.066, 0.86], [-0.09, 0.0868, 0.0455, 0.061, 0.86], [-0.099, 0.083, 0.0392, 0.058, 0.9], [-0.106, 0.0705, 0.0335, 0.054, 0.95], [-0.111, 0.048, 0.027, 0.05, 1], [-0.113, 0.016, 0.02, 0.044, 1],
];
function ring(y) {   // smooth between the rows (Catmull-Rom)
  let i = 0; while (i < RINGS.length - 2 && y < RINGS[i + 1][0]) i++;
  const A = RINGS[Math.max(0, i - 1)], B = RINGS[i], C = RINGS[i + 1], D = RINGS[Math.min(RINGS.length - 1, i + 2)], f = Math.min(1, Math.max(0, (B[0] - y) / (B[0] - C[0])));
  return [1, 2, 3, 4].map((q) => { const a = A[q], b = B[q], c = C[q], d = D[q]; return Math.max(0.002, 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f)); });
}
const g2 = (x, y, x0, y0, wx, wy) => Math.exp(-(((x - x0) / wx) ** 2) - ((y - y0) / wy) ** 2);

// what a head is like: from sex and age, in steps of its own for each face
export function faceOf(sex, age, n = 0) {
  const f = sex === 'f', kid = age === 'child', old = age === 'older', q = (i) => { const s = Math.sin((n + 1) * 12.9898 + i * 78.233) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
  return { f, kid, old, brow: kid ? 0 : f ? 0.0004 : 0.0036, nose: (kid ? 0.66 : f ? 0.8 : 1) * (1 + 0.1 * q(1)), noseW: (kid ? 0.98 : f ? 0.9 : 1) * (1 + 0.07 * q(2)), hump: kid ? -0.001 : (f ? 0.0002 : 0.0016) + 0.0012 * q(3), jaw: (kid ? 0.9 : f ? 0.915 : 1.02) * (1 + 0.03 * q(4)), cheek: (kid ? 0.005 : f ? 0.0035 : 0.002) + 0.0012 * q(5), hollow: kid ? -0.003 : old ? 0.0045 : f ? 0 : 0.0018, lips: (f ? 1.35 : kid ? 0.72 : old ? 0.65 : 0.95) * (1 + 0.12 * q(6)), chin: (kid ? 0.35 : f ? 0.6 : 1), fold: old ? 1 : kid ? 0 : f ? 0.1 : 0.35, sock: kid ? 0.0062 : f ? 0.0078 : 0.0112, part: q(7) };
}

// a point of the skin: y the height, th the angle round (0 = the face)
export function skinAt(y, th, S) {
  const [zf, w, zb, sq] = ring(y), s = Math.sin(th), c = Math.cos(th), jaw = lerp(1, S.jaw, sm(-0.01, -0.07, y));
  let x = w * jaw * Math.sign(s) * Math.abs(s) ** (c > 0 ? 0.98 : 0.92), z = c > 0 ? zf * c ** sq : -zb * Math.abs(c) ** 0.95;
  if (y < -0.05) { const side = 1 - sm(0.1, 0.98, c); y += 0.012 * side * sm(-0.045, -0.112, y); }   // the jaw rises to the ear, the skull ends above the nape
  const ax = Math.abs(x);
  if (c > 0) {
    const m = sm(0.0, 0.03, z);
    let d = S.brow * g2(ax, y, 0.026, 0.0305, 0.02, 0.0085) + S.brow * 0.5 * g2(ax, y, 0, 0.034, 0.014, 0.009);
    d -= S.sock * g2(ax, y, 0.0315, 0.0125, 0.0165, 0.0125) + 0.004 * g2(ax, y, 0.017, 0.0135, 0.006, 0.008);        // the sockets, deepest beside the nose
    d += (S.sock - 0.0036) * g2(ax, y, 0.0322, 0.0112, 0.0125, 0.0092);                                                        // the eyeball under the lids
    d += 0.0016 * g2(ax, y, 0.031, 0.0205, 0.014, 0.0028) - 0.0012 * g2(ax, y, 0.031, 0.0176, 0.013, 0.0013);        // the upper lid's fold
    d += (S.f || S.kid ? 0.0026 : 0.0008) * g2(ax, y, 0, 0.019, 0.0085, 0.011);                                          // the root of the nose runs into the forehead
    d -= (0.0008 + 0.0012 * S.fold) * g2(ax, y, 0.03, -0.0005, 0.014, 0.0035);
    // the nose: bridge, tip, wings, and the underside cut back to the lip
    const t = (0.021 - y) / 0.051;
    if (t > -0.3) {
      const u = Math.min(1, Math.max(0, t)), h = (0.0035 + 0.0195 * u ** 1.12) * S.nose + S.hump * Math.sin(Math.PI * Math.min(1, u * 1.15)), wd = lerp(0.0070, 0.0098, u) * S.noseW, under = sm(-0.0455, -0.029, y + 0.0028 * Math.exp(-((x / 0.0042) ** 2)) - 0.0022 * g2(ax, 0, 0.0085, 0, 0.0035, 1)), up = sm(-0.3, 0.05, t);
      d += h * up * under * (0.6 * Math.exp(-(Math.abs(x / (wd * 0.92)) ** 1.9)) + 0.4 * Math.exp(-((x / (wd * 1.75)) ** 2))) + 0.0034 * S.nose * under * up * g2(x, y, 0, -0.0275, 0.0078, 0.0078);
      d += 0.0088 * S.nose * g2(ax, y, 0.0132 * S.noseW, -0.0335, 0.0052, 0.0062) * sm(-0.0445, -0.0355, y);
      d -= 0.0022 * g2(ax, y, 0.0195 * S.noseW, -0.033, 0.0028, 0.007);                                             // the crease round the wing
    }
    d -= 0.0014 * g2(ax, y, 0, -0.0475, 0.0032, 0.006); d += 0.0007 * g2(ax, y, 0.005, -0.048, 0.002, 0.006);         // the groove below the nose
    // the lips
    const lw = 1 - sm(0.017, 0.0265, ax);
    d += S.lips * lw * (0.0042 * Math.exp(-(((y + 0.0578 + 1.6 * x * x * 4) / 0.0040) ** 2)) + 0.0052 * Math.exp(-(((y + 0.0685) / 0.0048) ** 2)) * (1 - sm(0.01, 0.024, ax) * 0.6)) - 0.0034 * lw * Math.exp(-(((y + 0.0625) / 0.0015) ** 2));
    d -= 0.0018 * g2(ax, y, 0.0275, -0.0628, 0.0045, 0.005);                                                        // the corners
    d -= 0.0022 * g2(ax, y, 0, -0.079, 0.016, 0.0045);
    d += (0.0024 * g2(ax, y, 0, -0.0935, 0.014, 0.0095) + 0.0012 * g2(ax, y, 0.012, -0.096, 0.01, 0.008)) * S.chin;
    d += S.cheek * g2(ax, y, 0.047, -0.008, 0.017, 0.013) - S.hollow * g2(ax, y, 0.047, -0.045, 0.014, 0.018) + 0.0015 * g2(ax, y, 0.03, -0.03, 0.013, 0.014);
    { const q = sm(-0.03, -0.062, y), fx = lerp(0.021, 0.034, q); d -= (0.0009 + 0.0016 * S.fold) * Math.exp(-(((ax - fx) / 0.0034) ** 2)) * sm(-0.026, -0.036, y) * sm(-0.074, -0.06, y); }
    z += d * m; x += Math.sign(x) * d * 0.25 * m * sm(0.03, 0.06, ax);
  }
  return V(x, y, z);
}

export const HAIR_FRONT = [[0, 0.074], [0.45, 0.076], [0.75, 0.070], [0.98, 0.052], [1.18, 0.036], [1.32, 0.004], [1.45, -0.012], [1.56, 0.008], [1.72, 0.022], [1.95, -0.012], [2.3, -0.052], [Math.PI, -0.066]];
export function hairline(th, long) {
  const a = Math.abs(th); let i = 0; while (i < HAIR_FRONT.length - 2 && a > HAIR_FRONT[i + 1][0]) i++;
  const [a0, y0] = HAIR_FRONT[i], [a1, y1] = HAIR_FRONT[i + 1], y = y0 + (y1 - y0) * Math.min(1, Math.max(0, (a - a0) / (a1 - a0)));
  return long ? Math.min(y, a > 1.6 ? -0.11 : y) : y;
}
// hair over the skin: thicker on top, swept from a parting, in locks, thinning to nothing at the hairline
export function hairOver(p, S, o) {   // o: { t: thickness, long, locks }
  const th = Math.atan2(p.x, p.z), hl = hairline(th, o.long), m = sm(hl - 0.002, hl + (o.long ? 0.03 : 0.045), p.y); if (m <= 0) return p;
  const top = sm(0.02, 0.095, p.y), front = Math.max(0, Math.cos(th)), px = p.x - 0.03 * Math.sign(S.part || 1), sweep = Math.sign(S.part || 1);
  let d = o.t * (0.5 + 1.0 * top + 0.2 * top * front) * m;
  if (o.long) d *= 1 - 0.97 * Math.exp(-(((Math.abs(th) - 1.64) / 0.4) ** 4) - ((p.y + 0.003) / 0.045) ** 4);   // it goes behind the ears
  if (!o.long) d -= o.t * 0.55 * top * Math.exp(-((px / 0.006) ** 2)) * sm(-0.03, 0.03, p.z) * sm(hl + 0.012, hl + 0.034, p.y);
  if (o.locks) d += o.t * 0.13 * m * (Math.sin(p.x * 190 * sweep + p.z * 70 + 2 * Math.sin(p.z * 60 + p.y * 40)) * (0.4 + 0.6 * top) + 0.6 * Math.sin(th * 23 + p.y * 90 + 1.7 * Math.sin(th * 9))) + (o.fine ? 0.0011 * m * (((Math.sin(p.x * 1271 + p.y * 3117 + p.z * 743) * 43758.5) % 1) * 0.5) * (o.long ? 0 : 1) : 0);
  const l = Math.hypot(p.x, (p.y - 0.01) * 0.9, p.z + 0.005) || 1; return p.addScaledVector(V(p.x / l, ((p.y - 0.01) * 0.9) / l, (p.z + 0.005) / l), d);
}

// the proportions of a child's or a woman's face, laid over the same skin (its own coordinates, by which it is painted, stay)
function morph(p, S) {
  const e = S.kid ? 0.27 : S.f ? 0.1 : 0, low = S.kid ? 0.13 : S.f ? 0.035 : 0; if (!e) return p; const s = Math.sign(p.x) || 1, ax = Math.abs(p.x), w = p.z > 0 ? e * Math.exp(-(((ax - 0.0318) / 0.017) ** 2) - ((p.y - 0.011) / 0.014) ** 2) : 0;
  const x = p.x + s * (ax - 0.0318) * w, y = p.y + (p.y - 0.011) * w; p.x = x; p.y = y - low * Math.min(0, y) - (S.kid ? 0.006 : 0) * sm(0.05, -0.02, y); if (S.kid && p.z > 0) {
    p.z += 0.005 * sm(0.03, 0.07, y) * (1 - sm(0.03, 0.07, ax));
    const m = Math.exp(-(((y + 0.0625) / 0.014) ** 2)) * (1 - sm(0.03, 0.05, ax)); p.x *= 1 - 0.17 * m; p.y += 0.004 * Math.exp(-(((y + 0.034) / 0.013) ** 2)) * (1 - sm(0.02, 0.04, ax)) + 0.0025 * m; p.z -= 0.0048 * Math.exp(-(((y + 0.062) / 0.022) ** 2)) * (1 - sm(0.015, 0.05, ax)); p.z -= 0.004 * sm(-0.075, -0.1, y);   // a short nose, a small mouth close under it, the chin a little back
  } else if (S.f && p.z > 0) p.x *= 1 - 0.08 * Math.exp(-(((y + 0.0625) / 0.014) ** 2)) * (1 - sm(0.03, 0.05, ax));
  return p;
}
// the part of the brow that is laid on the ground in prayer: points up its middle, in the head's own frame and size (pose.js)
export function brow(b) { const S = faceOf(b.sex, b.age), k = b.head.hh / 0.118; return [0.038, 0.044, 0.05, 0.056, 0.062].map((y) => morph(skinAt(y, 0, S), S).multiplyScalar(k)); }
// the head as a mesh. put(p) → world; o: { k, S, hair, lat, lon, sw, crop: leave out what a cloth covers }
export function buildHead(g, o) {
  const { k, S, lat, lon, put, sw } = o, n0 = g.n, rows = [];
  for (let i = 0; i <= lat; i++) rows.push(lat < 10 ? 0.0025 - 0.113 * Math.cos((Math.PI * (i + 0.5)) / (lat + 1)) : yRow(i / lat));
  for (const y of rows) for (let j = 0; j < lon; j++) {
    const th = lat < 10 ? (j / lon) * TAU : column(j / lon);
    let p = skinAt(y, th, S); if (o.hair) p = hairOver(p, S, o.hair);
    const f = [p.x, p.y, p.z]; g.v(put(morph(p, S).multiplyScalar(k)), SLOT.HEAD, 1, f, sw);
  }
  for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) { const a = n0 + i * lon + j, b = n0 + i * lon + ((j + 1) % lon), c = a + lon, d = b + lon; g.t(a, b, c); g.t(b, d, c); }
  const cap = (i, up) => { const y = rows[i] + (up ? 0.0005 : -0.0005), p = V(0, y, up ? 0 : 0.0); if (up && o.hair) hairOver(p, S, o.hair); const f = [p.x, p.y, p.z], c = g.v(put(morph(p, S).multiplyScalar(k)), SLOT.HEAD, 1, f, sw); for (let j = 0; j < lon; j++) { const a = n0 + i * lon + j, b = n0 + i * lon + ((j + 1) % lon); up ? g.t(c, a, b) : g.t(c, b, a); } };
  cap(0, false); cap(lat, true);
}
// columns: some 2 mm apart over nose and lips, 4 over the cheeks, 10 at the back
let cols = null;
function column(f) {
  if (!cols) { cols = [[0, 0]]; let s = 0; const N = 400; for (let i = 1; i <= N; i++) { const a = (i - 0.5) / N * Math.PI; s += 0.62 + 3.0 * Math.exp(-((a / 0.27) ** 4)) + 1.1 * Math.exp(-((a / 0.95) ** 4)); cols.push([i / N * Math.PI, s]); } for (const c of cols) c[1] /= s; }
  const u = f <= 0.5 ? f * 2 : 2 - f * 2; let i = 0; while (i < cols.length - 2 && cols[i + 1][1] < u) i++; const A = cols[i], B = cols[i + 1], a = lerp(A[0], B[0], (u - A[1]) / (B[1] - A[1])); return f <= 0.5 ? a : TAU - a;
}
// rows of the mesh: closest between eyes and chin
const W = [[-0.1135, 0.5], [-0.1, 1], [-0.075, 1.9], [-0.03, 2.1], [0.03, 1.5], [0.05, 0.9], [0.1, 1.05], [0.1185, 1.5]];
let table = null;
function yRow(f) {
  if (!table) { table = [[-0.1135, 0]]; let s = 0; const dens = (y) => { let i = 0; while (i < W.length - 2 && y > W[i + 1][0]) i++; return lerp(W[i][1], W[i + 1][1], (y - W[i][0]) / (W[i + 1][0] - W[i][0])); }; for (let i = 1; i <= 400; i++) { const y = lerp(-0.1135, 0.1185, i / 400); s += dens(y); table.push([y, s]); } for (const t of table) t[1] /= s; }
  let i = 0; while (i < table.length - 2 && table[i + 1][1] < f) i++; const A = table[i], B = table[i + 1]; return lerp(A[0], B[0], (f - A[1]) / (B[1] - A[1] || 1));
}

// an ear: the rim (helix) from its root over the top and down the back to the lobe, the groove inside it, the inner ridge (antihelix) with its fork, the bowl
// and the small flap before it (tragus); s = side. e = 0 at the front edge, 1 at the back
export function ear(g, { s, k, put, sw, fine, S = faceOf('m', 'adult') }) {
  const side = (y, z) => { let a = 1.2, b = 2.4; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; skinAt(y, m, S).z > z ? a = m : b = m; } return skinAt(y, a, S).x; };   // the head's own side below it: the hollow lies on it
  const R = fine === 2 ? [0, 0.16, 0.3, 0.42, 0.52, 0.61, 0.69, 0.76, 0.83, 0.9, 0.96, 1, 0.97, 0.86] : [0, 0.42, 0.64, 0.8, 0.93, 1, 0.88], N = fine === 2 ? 34 : 14, base = g.n, TOP = fine === 2 ? 11 : 5;
  R.forEach((r, i) => { for (let j = 0; j < N; j++) {
    const a = (j / N) * TAU, c = Math.cos(a), n = Math.sin(a), back = i > TOP, low = sm(-0.25, -0.95, n), w = 0.0172 * (1 - 0.3 * low - 0.1 * sm(0.4, 1, n)), h = 0.0305;
    const x = r * c, y = r * n, rear = sm(0.75, -0.25, c), top = sm(-0.1, 0.5, n);   // x: 1 at the front, -1 at the back
    const d = Math.hypot((x - 0.12) / 0.46, (y + 0.12) / 0.42), bowl = Math.exp(-(d ** 4));   // the bowl
    let q = 0.0118 * sm(0.15, 1, r) * (0.3 + 0.7 * rear);                                          // it stands off the head at the back
    q += 0.0030 * bump(r, 0.93, 0.085) * Math.max(rear, top) * (1 - low);                          // rim
    q -= 0.0024 * bump(r, 0.77, 0.07) * Math.max(rear, 0.8 * top) * (1 - low);                     // groove
    const ra = Math.hypot((x - 0.1) / 0.62, (y + 0.06) / 0.6); q += 0.0034 * bump(ra, 0.98, 0.17) * sm(0.35, -0.2, x) * sm(-0.85, -0.5, y);    // inner ridge
    q += 0.0016 * bump(y - 0.55, 0.25 * (x + 0.2), 0.09) * sm(0.6, 0.2, Math.abs(x)) ;             // its fork
    q -= 0.0052 * bowl; q += 0.0042 * bump(x, 0.6, 0.15) * bump(y, -0.1, 0.17);                   // bowl, flap
    q += 0.0014 * bump(x, 0.3, 0.2) * bump(y, -0.5, 0.12) + 0.0018 * low * bump(r, 0.6, 0.35);     // the notch's lower lip, the lobe is full
    const ez = -0.010 + w * r * c - 0.0045 * y + (n > 0 ? -0.001 * n : 0), ey = -0.004 + h * y, out = back ? (i === TOP + 1 ? q - 0.0035 : 0.002) : q;
    const ao = back ? 0.55 : Math.min(1, 1 - 0.5 * bowl - 0.22 * bump(r, 0.77, 0.07) * Math.max(rear, top) * (1 - low)), hd = back && i > TOP + 1 ? 0 : side(ey, ez) + 0.0006 + 0.004 * sm(0.55, 0.95, r);
    g.v(put(V(s * Math.max(hd, 0.0722 + 0.0007 * ey * 20 + out), ey, ez).multiplyScalar(k)), SLOT.SKIN, ao, [0, 0, 0], sw);
  } });
  for (let i = 0; i < R.length - 1; i++) for (let j = 0; j < N; j++) { const a = base + i * N + j, b = base + i * N + ((j + 1) % N), c = a + N, d = b + N; if (s > 0) { g.t(a, c, b); g.t(b, c, d); } else { g.t(a, b, c); g.t(b, d, c); } }
}

// the neck: in the head's own frame too, so that the shader paints it on with the face (stubble under the jaw, one skin); it widens into the jaw, with the two muscles
// from behind the ears to the pit of the throat and, on men, the larynx. u: 0 at the base, 1 up in the head; y: height in the head's frame
export function neckOut(th, u, y, S, open = false) {   // open: its foot is seen in a round neckline and runs out into the shoulders
  const a = Math.abs(th > Math.PI ? th - TAU : th), m = S.kid ? 0.35 : S.f ? 0.6 : 1, at = lerp(0.32, 1.75, sm(0.05, 1, u));
  let d = 0.0042 * m * Math.exp(-(((a - at) / 0.3) ** 2)) * sm(1.05, 0.7, u) - 0.003 * m * Math.exp(-(((a - at + 0.52) / 0.34) ** 2)) * sm(0.1, 0.3, a) * sm(1, 0.6, u);
  if (!S.f && !S.kid) d += 0.005 * Math.exp(-((a / 0.2) ** 2) - ((y + 0.143) / 0.011) ** 2);
  if (open) d += 0.017 * sm(0.42, 0, u);
  return d - (S.f || S.kid ? 0.003 : 0.006) * sm(0.1, 0.75, u) + 0.006 * sm(-0.128, -0.105, y) * sm(1.3, 0.6, a) + (S.old ? 0.0016 * Math.cos(a * 14) * sm(0.8, 0.2, a) : 0);
}
