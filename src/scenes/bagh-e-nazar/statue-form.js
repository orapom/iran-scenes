// The figure of the statue as one smooth body: soft-joined round forms (a distance field) turned into a mesh by surface nets, measured on
// shapur-2 (2.6 m from the soles to the top of the globe = 1110 pixels). Facing +z, the soles at y = 0; +x is the viewer's right.
import { BufferGeometry, Float32BufferAttribute } from 'three';

export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const cap = (x, y, z, ax, ay, az, bx, by, bz, ra, rb, sq = 1) => { const vx = bx - ax, vy = by - ay, vz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy + (z - az) * vz) / (vx * vx + vy * vy + vz * vz))), dx = x - ax - vx * t, dy = y - ay - vy * t, dz = (z - az - vz * t) / sq; return (Math.sqrt(dx * dx + dy * dy + dz * dz) - ra - (rb - ra) * t) * Math.min(1, sq); };
export const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { const X = (x - cx) / rx, Y = (y - cy) / ry, Z = (z - cz) / rz, k = Math.sqrt(X * X + Y * Y + Z * Z); return (k - 1) * Math.min(rx, ry, rz); };
const box = (x, y, z, cx, cy, cz, w, h, d, r) => { const X = Math.max(Math.abs(x - cx) - w + r, 0), Y = Math.max(Math.abs(y - cy) - h + r, 0), Z = Math.max(Math.abs(z - cz) - d + r, 0); return Math.sqrt(X * X + Y * Y + Z * Z) - r; };

export function field(x, y, z) {
  let d = 9; const S = Math.sin;
  if (y < 1.5) {
    // trousers with long folds, joined at the back by the cloth the sculptor left between the legs; shoes
    for (const s of [-1, 1]) { const cx = s * 0.118, f = 0.007 * S(Math.atan2(z, x - cx) * 7 + y * 5) * Math.min(1, Math.max(0, 1.1 - y)); d = smin(d, cap(x, y, z, s * 0.125, 1.02, 0, s * 0.125, 0.5, 0.012, 0.135, 0.1) + f, 0.03); d = smin(d, cap(x, y, z, s * 0.125, 0.5, 0.012, s * 0.128, 0.12, -0.005, 0.1, 0.094) + f, 0.008); d = smin(d, cap(x, y, z, s * 0.135, 0.055, 0.0, s * 0.165, 0.045, 0.2, 0.072, 0.052), 0.035); }
    d = smin(d, box(x, y, z, 0.02, 0.45, -0.1, 0.22, 0.45, 0.02, 0.02) + 0.008 * S(x * 48 + y * 3), 0.03);
    // the skirt of the tunic
    if (y > 0.9) { const R = 0.235 + 0.055 * Math.min(1, Math.max(0, (1.42 - y) / 0.36)), a = Math.atan2(z, x); d = smin(d, Math.max((Math.hypot(x, z / 0.7) - R) * 0.75 + 0.005 * S(a * 13 + y * 6) * Math.min(1, (1.42 - y) * 4), 1.035 - y, y - 1.45), 0.02); }
  }
  if (y > 1.1 && y < 2.02) {
    d = smin(d, cap(x, y, z, 0, 1.42, 0, 0, 1.66, 0.01, 0.215, 0.245, 0.74), 0.05); d = smin(d, ell(x, y, z, 0, 1.7, 0.01, 0.285, 0.2, 0.185), 0.07);
    for (const s of [-1, 1]) { d = smin(d, ell(x, y, z, s * 0.13, 1.7, 0.1, 0.13, 0.11, 0.075), 0.06); d = smin(d, ell(x, y, z, s * 0.29, 1.79, -0.005, 0.125, 0.115, 0.12), 0.07); }
    d += 0.004 * S(y * 46 + S(x * 9) * 2.4) * Math.max(0, 1 - Math.abs(y - 1.5) * 6);
  }
  // the neck, the arms: the viewer's left one with its hand on the hip, the other on the hilt
  if (y > 1.15 && y < 2.05) {
    d = smin(d, cap(x, y, z, 0, 1.8, -0.01, 0, 2.05, 0.005, 0.105, 0.085), 0.05); const w = 0.004 * S(y * 60 + x * 30);
    d = smin(d, cap(x, y, z, -0.325, 1.77, 0, -0.365, 1.52, -0.03, 0.098, 0.078) + w, 0.045); d = smin(d, cap(x, y, z, -0.365, 1.52, -0.03, -0.25, 1.33, 0.115, 0.078, 0.052) + w, 0.025);
    d = smin(d, cap(x, y, z, 0.325, 1.77, 0, 0.375, 1.545, 0.01, 0.098, 0.078) + w, 0.045); d = smin(d, cap(x, y, z, 0.375, 1.545, 0.01, 0.315, 1.4, 0.17, 0.076, 0.052) + w, 0.025);
    d = smin(d, ell(x, y, z, -0.225, 1.305, 0.15, 0.045, 0.055, 0.032), 0.02); for (let i = 0; i < 4; i++) d = smin(d, cap(x, y, z, -0.222 + i * 0.012, 1.315 - i * 0.021, 0.165, -0.155 + i * 0.004, 1.275 - i * 0.021, 0.182, 0.0125, 0.0105), 0.008); d = smin(d, cap(x, y, z, -0.235, 1.34, 0.15, -0.185, 1.352, 0.17, 0.014, 0.011), 0.01);
    d = smin(d, ell(x, y, z, 0.298, 1.375, 0.195, 0.052, 0.062, 0.05), 0.02); for (let i = 0; i < 4; i++) d = smin(d, cap(x, y, z, 0.335, 1.415 - i * 0.027, 0.215, 0.262, 1.41 - i * 0.027, 0.243, 0.0145, 0.0135), 0.007);
  }
  // sword: pommel, grip, sheath down the leg
  d = Math.min(d, cap(x, y, z, 0.29, 1.5, 0.2, 0.296, 1.3, 0.195, 0.021, 0.024)); d = smin(d, ell(x, y, z, 0.29, 1.51, 0.2, 0.034, 0.026, 0.034), 0.01); d = smin(d, box(x, y, z, 0.297, 1.295, 0.195, 0.06, 0.017, 0.026, 0.01), 0.01); if (y < 1.35) d = smin(d, cap(x, y, z, 0.3, 1.27, 0.185, 0.315, 0.27, 0.06, 0.036, 0.03, 0.7), 0.02);
  if (y > 1.05 && y < 1.95) {
    const a = Math.atan2(z / 0.74, x), rr = Math.hypot(x, z / 0.74);
    d = smin(d, Math.hypot((rr - 0.236) * 0.8, Math.max(0, Math.abs(y - 1.415) - 0.014)) - 0.013, 0.008);
    if (z > 0) { // the sagging second belt with its tabs, and the crossed straps
      const by = 1.315 + 0.055 * (x / 0.25) * (x / 0.25) - x * 0.1, R = 0.262; d = smin(d, Math.hypot((rr - R) * 0.8, Math.max(0, Math.abs(y - by) - 0.013)) - 0.012, 0.008);
      for (const [tx, l] of [[-0.075, 0.1], [-0.02, 0.09], [0.055, 0.15], [0.12, 0.14]]) { const tz = Math.sqrt(Math.max(0, 1 - (tx / 0.272) ** 2)) * 0.272 * 0.74, ty = 1.315 - tx * 0.1 - l * 0.5 - 0.012; d = smin(d, box(x, y, z, tx, ty, tz, 0.019, l / 2, 0.016, 0.008) - 0.003 * S(y * 260), 0.008); }
      for (const [ax, ay, bx, by2] of [[-0.12, 1.88, 0.08, 1.47], [0.13, 1.88, -0.02, 1.66]]) { const vx = bx - ax, vy = by2 - ay, t = Math.min(1, Math.max(0, ((x - ax) * vx + (y - ay) * vy) / (vx * vx + vy * vy))), e = Math.hypot(x - ax - vx * t, y - ay - vy * t); if (e < 0.05) { const q = Math.min(1, Math.max(0, (0.038 - e) / 0.022)); d -= 0.013 * q * q * (3 - 2 * q); } }
    }
    if (y > 1.8) d = smin(d, Math.hypot(Math.hypot(x, z) - 0.115, y - 1.9 - z * -0.25) - 0.014, 0.012); void a;
  }
  if (y > 1.8) {
    // the head: skull, jaw, sockets with heavy-lidded eyes under a strong brow, long nose, waved moustache, the curled beard tied at its tip
    let h = smin(ell(x, y, z, 0, 2.13, 0.0, 0.112, 0.145, 0.125), ell(x, y, z, 0, 2.045, 0.035, 0.092, 0.095, 0.095), 0.05); const X = Math.abs(x);
    h = smin(h, ell(x, y, z, 0, 2.185, 0.045, 0.1, 0.05, 0.08), 0.03);
    h = smin(h, cap(X, y, z, 0.012, 2.166, 0.128, 0.05, 2.176, 0.119, 0.011, 0.01), 0.01); h = smin(h, cap(X, y, z, 0.05, 2.176, 0.119, 0.092, 2.156, 0.083, 0.01, 0.008), 0.01);
    h = -smin(-h, ell(X, y, z, 0.047, 2.139, 0.128, 0.033, 0.022, 0.022), 0.012); h = smin(h, ell(X, y, z, 0.047, 2.137, 0.103, 0.028, 0.0155, 0.0175), 0.003); h = smin(h, cap(X, y, z, 0.022, 2.144, 0.112, 0.074, 2.14, 0.099, 0.0045, 0.004), 0.003); h = smin(h, cap(X, y, z, 0.024, 2.124, 0.113, 0.07, 2.126, 0.102, 0.004, 0.0035), 0.003);
    h = smin(h, ell(X, y, z, 0.066, 2.085, 0.088, 0.026, 0.028, 0.024), 0.025);
    h = smin(h, cap(x, y, z, 0, 2.165, 0.119, 0, 2.094, 0.15, 0.0115, 0.0155), 0.01); h = smin(h, ell(X, y, z, 0.017, 2.09, 0.136, 0.0125, 0.01, 0.013), 0.007);
    // the beard covers the jaw in small round curls
    const bd = smin(ell(x, y, z, 0, 2.0, 0.062, 0.094, 0.062, 0.071), ell(X, y, z, 0.082, 2.05, 0.035, 0.026, 0.055, 0.05), 0.02), tip = smin(cap(x, y, z, 0, 1.955, 0.112, 0, 1.9, 0.122, 0.036, 0.031), ell(x, y, z, 0, 1.893, 0.125, 0.036, 0.018, 0.034), 0.008);
    h = smin(h, smin(bd, tip, 0.012) + 0.0035 * S(x * 230) * S(y * 230 + S(x * 115) * 1.5), 0.008);
    h = smin(h, ell(x, y, z, 0, 2.032, 0.128, 0.027, 0.0085, 0.013), 0.004); h = smin(h, cap(X, y, z, 0.004, 2.066, 0.141, 0.048, 2.054, 0.125, 0.0125, 0.0105) + 0.0012 * S(X * 260 + y * 400), 0.004); h = smin(h, cap(X, y, z, 0.048, 2.054, 0.125, 0.082, 2.064, 0.094, 0.0105, 0.0055), 0.005); d = smin(d, h, 0.02);
    // the hair: to each side a full mass of waved locks springing from under the crown, each lock ending in a rolled curl
    { const u = Math.min(1, Math.max(0, (X - 0.1) / 0.2)); let m = 9; for (let i = 0; i < 5; i++) { const y0 = 2.188 - i * 0.043, y1 = 2.13 - i * 0.044, w = 0.0135 * S(X * 58 + i * 0.7), xe = [0.285, 0.312, 0.3, 0.316, 0.29][i], yy = y0 + (y1 - y0) * Math.min(1, u * 1.5) + w, dz = -0.02 + 0.012 * (i % 2) + 0.012 * S(X * 62 + i), e = X < 0.1 ? 0.1 - X : X > xe - 0.01 ? X - xe + 0.01 : 0; m = smin(m, Math.hypot(e, y - yy, (z - dz) * 0.62) - 0.0275 - 0.003 * S((y - yy) * 420), 0.007); m = smin(m, Math.hypot(X - xe, (y - y1) * 1.12, z - 0.014) - 0.0285 - 0.0035 * S(Math.atan2(y - y1, X - xe) * 2 + Math.hypot(X - xe, y - y1) * 190), 0.003); m = smin(m, Math.hypot(X - xe + 0.01, y - y1, z + 0.05) - 0.03, 0.01); } d = smin(d, m, 0.008); }
    if (y > 2.12) {
      // the crown: a band, stepped points flaring outwards, the fluted globe over it
      const rr = Math.hypot(x, z), a = Math.atan2(x, z), pt = Math.abs(((a / (Math.PI * 2) * 5 + 2.5) % 1) - 0.5) * 2, top = 2.285 + 0.08 * Math.min(0.85, Math.max(0, 1.25 - pt * 1.9)) + 0.008 * S(a * 31), Rf = 0.122 + Math.max(0, y - 2.24) * 0.42;
      d = smin(d, Math.max(Math.abs(rr - Rf) - 0.017, 2.2 - y, y - top) * 0.8, 0.008); d = Math.min(d, Math.hypot((rr - 0.128) * 1, Math.max(0, Math.abs(y - 2.225) - 0.012)) - 0.012);
      const gl = Math.hypot(x, y - 2.44, z) - 0.157 + 0.011 * (1 - Math.pow(Math.abs(S(a * 8)), 0.6)) * Math.min(1, rr * 9); d = smin(d, gl, 0.01); d = Math.min(d, Math.hypot(Math.hypot(x, y - 2.6) - 0.022, z) - 0.006);
    }
  }
  return Math.min(d, box(x, y, z, 0.02, -0.012, 0.03, 0.42, 0.022, 0.24, 0.01));
}
// surface nets over the box; the grid is read coarse first, fine only near the surface. It works in short steps (a generator), so a scene
// can make it a little in each frame; `figure()` does it all at once.
export const figure = (step) => { const w = figureSteps(step); let q; do q = w.next(); while (!q.done); return q.value; };
export function* figureSteps(step = 0.0165) {
  const a = yield* net(step, [-0.52, -0.05, -0.26], [1.04, 1.94, 0.6]), b = yield* net(step * 0.6, [-0.4, 1.875, -0.24], [0.8, 0.78, 0.48]), g = new BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const p = a.attributes[k].array, q = b.attributes[k].array, m = new Float32Array(p.length + q.length); m.set(p); m.set(q, p.length); g.setAttribute(k, new Float32BufferAttribute(m, n)); }
  const o = a.attributes.position.count; g.setIndex([...a.index.array, ...Array.from(b.index.array, (i) => i + o)]); return g;
}
// form: another distance field than the statue's (cat.js)
export function* net(step, [x0, y0, z0], [w, tall, deep], form = field) {
  return yield* mesh(step, [x0, y0, z0], [w, tall, deep], form);
}
function* mesh(step, [x0, y0, z0], [w, tall, deep], field) {
  const nx = Math.ceil(w / step / 4) * 4 + 1, ny = Math.ceil(tall / step / 4) * 4 + 1, nz = Math.ceil(deep / step / 4) * 4 + 1, D = new Float32Array(nx * ny * nz).fill(9), at = (i, j, k) => i + nx * (j + ny * k), X = (i) => x0 + i * step, Y = (j) => y0 + j * step, Z = (k) => z0 + k * step;
  for (let k = 0; k < nz - 1; k += 4) for (let j = 0; j < ny - 1; j += 4) { yield; for (let i = 0; i < nx - 1; i += 4) { const c = field(X(i + 2), Y(j + 2), Z(k + 2)); if (Math.abs(c) > step * 6.5) { if (c < 0) for (let a = 0; a <= 4; a++) for (let b = 0; b <= 4; b++) for (let e = 0; e <= 4; e++) { const q = at(i + a, j + b, k + e); if (D[q] === 9) D[q] = c; } continue; } for (let e = 0; e <= 4; e++) for (let b = 0; b <= 4; b++) for (let a = 0; a <= 4; a++) { const q = at(i + a, j + b, k + e); if (D[q] === 9 || D[q] < -step * 5) D[q] = field(X(i + a), Y(j + b), Z(k + e)); } } }
  const id = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++, yield) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let c = 0; c < 8; c++) { v[c] = D[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (v[c] < 0) m |= 1 << c; } if (m === 0 || m === 255) continue; let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) { if ((v[a] < 0) === (v[b] < 0)) continue; const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    id[at(i, j, k)] = P.length / 3; P.push(X(i + sx / n), Y(j + sy / n), Z(k + sz / n));
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (f) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const s = D[at(i, j, k)] < 0;
    if (s !== D[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], s); if (s !== D[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], s); if (s !== D[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], s); }
  const N = new Float32Array(P.length), C = new Float32Array(P.length), e = 0.004; for (let i = 0; i < P.length; i += 3) { if (i % 900 === 0) yield; const [x, y, z] = [P[i], P[i + 1], P[i + 2]], a = field(x + e, y, z) - field(x - e, y, z), b = field(x, y + e, z) - field(x, y - e, z), c = field(x, y, z + e) - field(x, y, z - e), l = Math.hypot(a, b, c) || 1; N[i] = a / l; N[i + 1] = b / l; N[i + 2] = c / l; const o = Math.min(1, Math.max(0.35, 0.4 + field(x + a / l * 0.045, y + b / l * 0.045, z + c / l * 0.045) / 0.045 * 0.6)); C.fill(o, i, i + 3); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
