// The form of the two bronze boots, worked out from boots-statue-002, 015, 018, 027, 029: every surface is a sheet wound
// round the leg, given by an angle u (0 = towards the toes, + = the statue's right) and a height: trouser cloth, straight
// leather shaft with its flat cuff, shoe, sole and heel. The folds are single creases laid by hand, each from one point of
// the sheet to another, with the cloth swelling beside it. Normals come from the exact surface, not from the triangles;
// the fine grain of the casting is a normal map drawn from the same height function. Metres; the toes point to +x.
import { BufferGeometry, Float32BufferAttribute, DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter } from 'three';
import { noise2 } from '../../tex.js';

const n = noise2(77, 64), n8 = noise2(78, 8), n32 = noise2(79, 32), TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const table = (T) => (y) => { let i = 0; while (i < T.length - 2 && y > T[i + 1][0]) i++; const [a, b] = [T[i], T[i + 1]], p = T[i - 1] || a, q = T[i + 2] || b, t = clamp((y - a[0]) / (b[0] - a[0])), h = b[0] - a[0];
  return a.slice(1).map((v, k) => { const m0 = (b[k + 1] - p[k + 1]) / (b[0] - p[0]) * h, m1 = (q[k + 1] - v) / (q[0] - a[0]) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * v + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * b[k + 1] + (t3 - t2) * m1; }); };
export const CUFF = 1.47, ANKLE = 0.47;
// height: centre x, centre z (+ = away from the other leg), half depth, half width
const SHAFT = table([[0.40, 0.0, 0, 0.200, 0.178], [0.55, -0.005, 0, 0.197, 0.178], [0.8, -0.012, 0, 0.212, 0.194], [1.1, -0.018, 0, 0.234, 0.220], [1.3, -0.012, 0, 0.240, 0.230], [1.5, 0.0, 0, 0.243, 0.236]]);
const CLOTH = table([[1.40, 0.0, 0, 0.222, 0.214], [1.50, 0.004, 0, 0.228, 0.222], [1.60, 0.014, 0.002, 0.252, 0.246], [1.74, 0.026, 0.004, 0.272, 0.262], [1.95, 0.03, 0.002, 0.286, 0.276], [2.2, 0.03, -0.004, 0.326, 0.330], [2.45, 0.03, -0.004, 0.352, 0.372], [2.7, 0.03, 0.0, 0.366, 0.398]]);
// creases: [from angle, height, to angle, height, width, depth]; angles in degrees, + = the OUTER side of that leg
const FOLDS = {
  right: [[-72, 2.60, 40, 2.29, 0.074, 0.026], [-40, 2.27, 92, 2.02, 0.070, 0.030], [-70, 2.10, 22, 1.83, 0.056, 0.018], [44, 1.87, 118, 1.77, 0.056, 0.028], [-34, 1.75, 44, 1.63, 0.044, 0.014], [40, 2.52, 100, 2.38, 0.056, 0.018], [-112, 2.45, -84, 1.85, 0.06, 0.026], [120, 2.5, 160, 1.95, 0.066, 0.03], [150, 1.88, 235, 1.76, 0.046, 0.034], [160, 1.67, 220, 1.63, 0.034, 0.018], [200, 2.55, 215, 1.98, 0.06, 0.022]],
  left: [[5, 2.80, -3, 1.52, 0.014, 0.010], [-32, 2.80, -20, 1.84, 0.060, 0.013], [38, 2.80, 26, 1.90, 0.064, 0.015], [74, 2.66, 56, 1.98, 0.060, 0.018], [-68, 2.72, -50, 2.02, 0.060, 0.018], [62, 1.80, 128, 1.75, 0.056, 0.024], [16, 1.74, 78, 1.64, 0.050, 0.013], [-108, 1.83, -44, 1.72, 0.056, 0.022], [-110, 2.3, -66, 2.04, 0.052, 0.018], [112, 2.55, 146, 1.95, 0.060, 0.026], [145, 1.88, 230, 1.76, 0.046, 0.032], [160, 1.67, 215, 1.63, 0.034, 0.018], [200, 2.5, 225, 1.95, 0.060, 0.022]],
};
function crease(list, u, y) {                                    // sum of the creases at a point: sharp in the valley, swelling on its upper side
  let d = 0; const a = u * 57.2958;
  for (const [a0, y0, a1, y1, w, h] of list) { const m = (a0 + a1) / 2, aa = a - Math.round((a - m) / 360) * 360, px = (aa - a0) * 0.0052, py = y - y0, dx = (a1 - a0) * 0.0052, dy = y1 - y0, L2 = dx * dx + dy * dy, t = (px * dx + py * dy) / L2; if (t < -0.35 || t > 1.35) continue;
    const L = Math.sqrt(L2), s = (dx * py - dy * px) / L * Math.sign(dx || 1) + 0.022 * Math.sin(t * 3.4 + a0) * Math.min(1, L * 2), e = ss(-0.25, 0.18, t) * (1 - ss(0.78, 1.25, t)), q = s / w;
    d += h * e * (-1.0 / (1 + q * q * 2.4) ** 2 + 0.55 * Math.exp(-((q - 1.75) ** 2) / 1.5)); }
  return d;
}
const cut = (leg, u) => (leg === 'right' ? 2.565 - 0.055 * Math.sin(u) : 2.625 - 0.012 * Math.sin(u)) + 0.022 * Math.sin(u * 2 + 1) + 0.026 * (n8(u / TAU * 8, leg === 'right' ? 3.5 : 6.5) - 0.5) + 0.016 * (n32(u / TAU * 32, 9.5) - 0.5);
const ring = (R, u, o, d) => { const c = Math.cos(u), s = Math.sin(u), k = 1 / Math.hypot(c / (R[2] + d), s / (R[3] + d)); return [R[0] + c * k, s * k + R[1] * o]; };
// the shoe's outline on the ground: broad blunt toe, narrow waist, round heel
export function sole(u, d = 0) { const c = Math.cos(u), s = Math.sin(u), x = 0.275 + (0.515 + d) * Math.sign(c) * Math.abs(c) ** 0.86, w = 0.166 - 0.018 * Math.exp(-(((x - 0.12) / 0.14) ** 2)) + 0.036 * ss(0.15, 0.48, x); return [x, Math.sign(s) * Math.abs(s) ** 0.68 * (w + d)]; }
export const under = (x) => 0.042 * (1 - ss(0.12, 0.36, x)) + 0.012 * ss(0.6, 0.82, x);   // the sole's lower face: raised on the heel and at the arch, a little toe spring
// each sheet: f(u, t in 0..1) -> [x, y, z]; o = +1 / -1 is the leg's outer side on z
function sheets(leg, o) {
  const F = FOLDS[leg], list = o > 0 ? F : F.map(([a, b, c, ...r]) => [-a, b, -c, ...r]), put = (R, u, y, d) => { const [x, z] = ring(R, u, o, d); return [x, y, z]; };
  const lea = (u, y) => { let d = 0; for (const [y0, a, w, k] of [[0.575, 0.020, 0.016, 0.011], [0.520, -0.014, 0.014, 0.015], [0.462, 0.018, 0.016, 0.013], [0.655, -0.02, 0.013, 0.004]]) { const q = (y - y0 - a * Math.sin(u * 1 + y0 * 30) - 0.006 * Math.sin(u * 3 + y0 * 50)) / w; d += k * (0.65 + 0.35 * Math.sin(u * 2 + y0 * 70)) * (-Math.exp(-q * q) + 0.6 * Math.exp(-((q - 1.9) ** 2) / 1.2)); }
    return d + 0.008 * (n8(u / TAU * 8, y * 4 + 7) - 0.5) - 0.006 * Math.exp(-(((y - CUFF + 0.028) / 0.006) ** 2)) + 0.004 * ss(CUFF - 0.026, CUFF - 0.02, y); };
  const shaft = (u, t) => { const y = mix(0.44, CUFF, t); return put(SHAFT(y), u, y, lea(u, y)); };
  const lip = (u, t) => { const R = SHAFT(CUFF), d = lea(u, CUFF); return put(R, u, CUFF + 0.006 * Math.sin(t * Math.PI), d - 0.034 * t); };
  const cl = (u, y) => crease(list, u, y) + 0.016 * (n8(u / TAU * 8, y * 3) - 0.5) * ss(1.5, 1.8, y);
  const cloth = (u, t) => { const y = mix(1.45, cut(leg, u), t); return put(CLOTH(y), u, y, cl(u, y)); };
  const rim = (u, t) => { const y = cut(leg, u); return put(CLOTH(y), u, y + 0.006 * Math.sin(t * Math.PI), cl(u, y) - 0.034 * t); };
  const inner = (u, t) => { const y = cut(leg, u) - 0.75 * t; return put(CLOTH(y), u, y, cl(u, y) * 0.8 - 0.034 - 0.1 * t * t); };
  const floor = (u, t) => { const p = inner(u, 1); return [p[0] * (1 - t), p[1], p[2] * (1 - t)]; };
  const shoe = (u, t) => { const S = sole(u), A = put(SHAFT(ANKLE), u, ANKLE, lea(u, ANKLE)), b = 1 - t, y0 = under(S[0]) + 0.036, far = ss(0.06, 0.4, Math.hypot(S[0] - A[0], S[1] - A[2])), k = b * b * b + 3 * b * b * t;
    const y = b * b * b * y0 + 3 * b * b * t * mix(0.20, 0.265, far) + 3 * b * t * t * mix(0.33, 0.135, far) + t * t * t * ANKLE, x = mix(A[0], S[0], k), z = mix(A[2], S[1], k);
    // the vamp's seam before the ankle and soft creases where the foot bends
    const v = -0.006 * Math.exp(-(((x - 0.30 - 0.02 * Math.cos(z * 14)) / 0.012) ** 2)) - 0.005 * Math.exp(-(((x - 0.43 + z * 0.12) / 0.016) ** 2)) + 0.006 * (n(x * 7 + 9, z * 7 + 9) - 0.5); return [x, y + v * ss(0.1, 0.2, y) * far, z]; };
  const welt = (u, t) => { const q = [[-0.004, 0.040], [0.017, 0.038], [0.020, 0.020], [0.017, 0.0], [-0.03, -0.002]], i = Math.min(3, Math.floor(t * 4)), f = t * 4 - i, d = mix(q[i][0], q[i + 1][0], f), S = sole(u, d); return [S[0], under(S[0]) + mix(q[i][1], q[i + 1][1], f), S[1]]; };
  const heel = (u, t) => { const c = Math.cos(u), S = sole(u, 0.008); return [c > 0 ? Math.min(S[0], 0.06) : S[0], mix(0.045, -0.01, t), S[0] > 0.06 ? sole(Math.acos(-0.32) * Math.sign(Math.sin(u) || 1), 0.008)[1] * clamp((0.79 - S[0]) / 0.5) : S[1]]; };
  // name, sheet, rings, atlas v0..v1, normal faces inwards?
  return [['shoe', shoe, 20, 0, 0.27, 1], ['shaft', shaft, 26, 0.27, 0.60, 1], ['lip', lip, 2, 0.60, 0.61, 1], ['cloth', cloth, 50, 0.61, 1, 1], ['rim', rim, 2, 0.97, 0.98, 1], ['inner', inner, 6, 0.7, 0.96, 1], ['floor', floor, 1, 0.7, 0.72, 1], ['welt', welt, 4, 0, 0.02, -1], ['heel', heel, 1, 0, 0.02, -1]].map(([name, f, r, a, b, s]) => ({ f, r, a, b, s, name }));
}
const NU = 84;
export function bootGeometry(leg, o) {
  const P = [], N = [], C = [], T = [], I = [], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  for (const { f, r, a, b, s, name } of sheets(leg, o)) { const base = P.length / 3, hard = name === 'welt' || name === 'heel', eu = 0.012, ev = hard ? 0.02 : 0.0035;
    for (let j = 0; j <= r; j++) for (let i = 0; i <= NU; i++) { const u = i / NU * TAU, t = j / r, p = f(u, t), du = sub(f(u + eu, t), f(u - eu, t)), dv = sub(f(u, Math.min(1, t + ev)), f(u, Math.max(0, t - ev)));
      let q = [dv[1] * du[2] - dv[2] * du[1], dv[2] * du[0] - dv[0] * du[2], dv[0] * du[1] - dv[1] * du[0]], L = Math.hypot(...q); q = L > 1e-12 ? q.map((v) => v / L * s) : [0, 1, 0];
      P.push(...p); N.push(...q); T.push(i / NU, mix(a, b, t));
      // light kept out of the creases, from between the legs, from inside the cut; the ground's shade under the arch
      let k = 1; if (name === 'cloth') { const F = o > 0 ? FOLDS[leg] : FOLDS[leg].map(([A, B, D, ...e]) => [-A, B, -D, ...e]); k = clamp(1 + crease(F, u, p[1]) * 15, 0.5, 1.12) * (1 - 0.35 * clamp(-Math.sin(u) * o) * ss(1.7, 2.5, p[1])); if (p[1] < 1.5) k *= 0.5; }
      if (name === 'inner' || name === 'floor') k = name === 'floor' ? 0.1 : mix(0.6, 0.12, t); if (name === 'shoe') k = 0.55 + 0.45 * ss(0.05, 0.13, p[1]); if (name === 'heel') k = 0.5;
      const gold = name === 'shoe' ? ss(0.10, 0.50, p[0]) * ss(0.075, 0.13, p[1]) * (1 - ss(0.31, 0.40, p[1])) : name === 'welt' ? 0.22 * ss(0.3, 0.6, p[0]) : 0, w = clamp(gold * (0.55 + 0.9 * n(p[0] * 16 + 5, p[2] * 16 + 8)));
      const D = [0.106, 0.108, 0.098], G = [0.62, 0.42, 0.23]; C.push(...D.map((c, m) => mix(c, G[m], w) * k)); }
    for (let j = 0; j < r; j++) for (let i = 0; i < NU; i++) { const q = base + j * (NU + 1) + i, e = q + NU + 1; if (s > 0) I.push(q, e, q + 1, q + 1, e, e + 1); else I.push(q, q + 1, e, q + 1, e + 1, e); } }
  const G = new BufferGeometry(); G.setAttribute('position', new Float32BufferAttribute(P, 3)); G.setAttribute('normal', new Float32BufferAttribute(N, 3)); G.setAttribute('color', new Float32BufferAttribute(C, 3)); G.setAttribute('uv', new Float32BufferAttribute(T, 2)); G.setIndex(I); return G;
}
// the casting's skin: pits, hammer marks, thin upright runs of patina. One map for both legs: normal, and a tone (also the roughness)
export function skin() {
  const W = 512, H = 1024, h = new Float32Array(W * H), A = new Uint8Array(W * H * 4), B = new Uint8Array(W * H * 4), wrap = (f) => (x, y) => n(x / W * f, y);
  const a = wrap(64), b = wrap(192), c = wrap(64);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, p = a(x, y * 0.11), q = b(x, y * 0.36), r = c(x + 40, y * 0.018); h[i] = 0.8 * p + 0.5 * q - 1.1 * ss(0.78, 0.95, q) * ss(0.45, 0.8, p); const t = clamp(0.62 + 0.28 * (p - 0.5) + 0.30 * (q - 0.5) + 0.42 * ss(0.62, 0.95, r) * (0.4 + q)); B[i * 4] = B[i * 4 + 1] = B[i * 4 + 2] = t * 255; B[i * 4 + 3] = 255; }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, dx = h[y * W + (x + 1) % W] - h[y * W + (x + W - 1) % W], dy = h[Math.min(H - 1, y + 1) * W + x] - h[Math.max(0, y - 1) * W + x], L = 1 / Math.hypot(dx * 0.7, dy * 0.7, 1); A.set([127.5 - dx * 0.7 * L * 127, 127.5 - dy * 0.7 * L * 127, 127.5 + L * 127, 255], i * 4); }
  return [A, B].map((d) => { const t = new DataTexture(d, W, H); t.wrapS = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; });
}
