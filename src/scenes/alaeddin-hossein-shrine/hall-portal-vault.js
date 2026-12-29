// The vault in the niche of the halls' two middle entrances, as measured (NOTES.md, P29-101 to 107): three tiers of navy cells with cream kites between them, turquoise ribs, a flat star of eight points in each back corner and half a
// dark star at the arch's tip. The corners of the cells were traced on 52451710190 (from below) and 52451256711 and laid into space with both cameras solved (their lenses are given on the photos' pages). In the second tier a cell
// stands on the axis of the west entrance, a rib on that of the east one. Left half here, [x, height over the foot of the navy fields, distance before the back wall], metres; the right half is its mirror image.
import { BufferGeometry, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import { shared } from './context.js';
import { Bag, arch } from './kit.js';
import { bloom, leaf } from './side-motifs.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hall-portal-vault', name: { fa: 'مقرنس درگاه‌های میانی شبستان‌ها', en: "The muqarnas of the halls' middle entrances" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.72, d: 1.05, h: 1.98 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-middle-entrances-vault-measured-on-three-photos-at-once-pass-29', 'reference photos 52451710190, 52451256711, 52451529059 (SOURCES.md)'], budget: { tris: 5000, textures: 1 },
};
export const RISE = 1.98, POST = 0.46, GABLE = 0.69;   // from the foot of the navy fields: the arch's tip, the posts between the fields, the outer fields' gable
const D = 1.05;
// n navy cell, N the same on the axis (half of it), k cream kite, K on the axis, C the star at the tip; e...: east entrance only, w...: west only
const CELLS = {
  c1: ['n', [-1.229,0.969,0.383], [-1.262,0.687,0.141], [-1.32,0.646,0.244], [-1.335,0.658,0.379], [-1.318,0.744,0.457]],
  c2: ['n', [-1.065,1.014,0.196], [-0.962,0.875,0.106], [-0.98,0.733,0.027], [-1.125,0.723,0.043], [-1.233,0.696,0.117], [-1.221,0.84,0.189], [-1.165,0.949,0.205]],
  c3: ['n', [-0.813,0.998,0.226], [-0.697,0.892,0.223], [-0.68,0.722,0.175], [-0.782,0.656,0.104], [-0.936,0.718,0.035], [-0.918,0.888,0.125]],
  k12: ['k', [-1.218,0.881,0.211], [-1.205,1,0.355], [-1.097,1.036,0.228]],
  k23: ['k', [-0.948,0.915,0.129], [-1.044,1.048,0.217], [-0.863,1.038,0.22]],
  k3: ['k', [-0.814,1.065,0.294], [-0.729,1.075,0.35], [-0.685,0.942,0.235]],
  k0: ['k', [-1.197,1.08,0.501], [-1.203,1.03,0.394], [-1.285,0.835,0.482]],
  k4: ['k', [-1.144,0.822,0.704], [-1.02,1.042,0.626], [-1.123,0.82,0.639]],
  k5: ['k', [-1.096,1.044,0.78], [-1.127,0.873,0.713], [-1.021,1.054,0.645]],
  k6: ['k', [-1.158,0.945,0.838], [-1.11,1.033,0.808], [-1.151,0.866,0.74]],
  g1: ['k', [-1.335,0.601,0.341], [-1.335,0.462,0.004], [-1.003,0.69,0.004], [-1.266,0.655,0.121]],
  g2: ['k', [-0.859,0.638,0.034], [-0.69,0.623,0.139], [-0.673,0.461,0.004]],
  g3: ['k', [-0.637,0.492,0.004], [-0.618,0.599,0.082], [-0.579,0.644,0.025]],
  s1: ['n', [-1.335,0.981,0.844], [-1.191,0.924,0.846], [-1.192,0.683,0.65], [-1.273,0.658,0.669], [-1.335,0.72,0.717], [-1.335,0.886,0.797]],
  s2: ['n', [-1.041,1.177,0.877], [-0.88,1.518,0.781], [-0.828,1.418,0.632], [-0.819,1.16,0.575], [-0.923,1.152,0.58], [-1.025,1.099,0.692], [-1.073,1.117,0.792]],
  t1: ['n', [-1.235,0.99,0.959], [-1,1.3,1.004], [-1.07,1.11,0.858], [-1.165,1.05,0.867]],
  t2: ['n', [-0.939,1.488,0.95], [-0.532,1.638,1.004], [-0.623,1.543,0.887], [-0.65,1.487,0.825], [-0.745,1.537,0.796], [-0.859,1.548,0.831]],
  k7: ['k', [-1.019,1.227,0.914], [-0.977,1.411,0.924], [-0.93,1.484,0.832]],
  k8: ['k', [-0.845,1.539,0.753], [-0.682,1.516,0.758], [-0.798,1.452,0.63]],
  k9: ['k', [-0.645,1.51,0.743], [-0.535,1.434,0.606], [-0.759,1.402,0.616]],
  n1: ['n', [-0.782,1.236,0.586], [-0.757,1.33,0.602], [-0.536,1.424,0.585], [-0.657,1.181,0.506], [-0.703,1.08,0.421], [-0.747,1.013,0.502]],
  k10: ['k', [-0.642,1.203,0.497], [-0.51,1.45,0.561], [-0.467,1.462,0.474]],
  e1: ['n', [-0.649,1.169,0.46], [-0.437,1.458,0.445], [-0.43,1.323,0.296], [-0.445,1.122,0.195], [-0.58,1.114,0.226], [-0.669,1.129,0.336]],
  e2: ['n', [-0.403,1.257,0.251], [-0.157,1.437,0.289], [-0.022,1.226,0.199], [-0.024,1.023,0.123], [-0.199,1.026,0.134], [-0.395,1.12,0.186]],
  ek1: ['k', [-0.407,1.454,0.425], [-0.303,1.451,0.399], [-0.39,1.338,0.3]],
  ek2: ['k', [-0.268,1.459,0.385], [-0.184,1.461,0.311], [-0.378,1.312,0.279]],
  ek3: ['k', [-0.109,1.439,0.292], [-0.011,1.452,0.329], [-0.007,1.279,0.222]],
  w1: ['n', [-0.659,1.177,0.505], [-0.46,1.437,0.434], [-0.455,1.142,0.205], [-0.56,1.103,0.215], [-0.624,1.123,0.264], [-0.668,1.136,0.38]],
  w2: ['n', [-0.374,1.311,0.278], [-0.187,1.429,0.291], [-0.169,1.286,0.224], [-0.19,1.094,0.157], [-0.336,1.125,0.183], [-0.376,1.148,0.195]],
  w3: ['N', [0,1.428,0.308], [-0.088,1.335,0.243], [-0.098,1.084,0.147], [0,1.078,0.143]],
  wk1: ['k', [-0.415,1.448,0.42], [-0.329,1.454,0.411], [-0.399,1.34,0.303]],
  wk2: ['k', [-0.283,1.457,0.396], [-0.2,1.462,0.32], [-0.36,1.343,0.298]],
  wk3: ['k', [-0.154,1.444,0.292], [-0.066,1.44,0.304], [-0.142,1.323,0.236]],
  u1: ['n', [-0.592,1.56,0.852], [-0.464,1.778,0.813], [-0.5,1.489,0.633], [-0.581,1.51,0.702], [-0.6,1.523,0.803]],
  u2: ['n', [-0.461,1.552,0.641], [-0.313,1.762,0.645], [-0.29,1.501,0.452], [-0.352,1.489,0.452], [-0.471,1.497,0.553]],
  u3: ['n', [-0.235,1.614,0.514], [-0.118,1.757,0.582], [-0.017,1.644,0.489], [-0.016,1.502,0.376], [-0.14,1.5,0.331], [-0.225,1.505,0.408]],
  q1: ['k', [-0.581,1.613,0.895], [-0.483,1.81,0.966], [-0.427,1.908,0.901], [-0.452,1.822,0.835]],
  q2: ['k', [-0.452,1.618,0.68], [-0.423,1.823,0.793], [-0.342,1.895,0.77], [-0.317,1.82,0.689]],
  q3: ['k', [-0.285,1.805,0.657], [-0.194,1.871,0.676], [-0.136,1.804,0.618], [-0.261,1.615,0.524]],
  q0: ['K', [0,1.837,0.652], [-0.082,1.791,0.606], [0,1.621,0.471]],
  cr: ['C', [0,1.93,0.985], [-0.414,1.895,0.966], [-0.378,1.953,0.914], [-0.412,1.874,0.824], [-0.304,1.947,0.79], [-0.288,1.853,0.694], [-0.175,1.919,0.713], [-0.106,1.837,0.644], [0,1.882,0.695]],
  m0: ['N', [0,0.96,0.101], [-0.123,0.95,0.102], [-0.232,0.845,0.076], [-0.22,0.716,0.027], [0,0.732,0.019]],
  m1: ['n', [-0.514,0.725,0.02], [-0.514,0.823,0.098], [-0.45,1.03,0.159], [-0.303,0.869,0.085], [-0.277,0.714,0.029]],
  m2: ['n', [-0.59,0.669,0.101], [-0.593,0.862,0.17], [-0.477,1.008,0.159], [-0.528,0.83,0.115], [-0.545,0.709,0.028]],
  k11: ['k', [-0.337,1.004,0.135], [-0.163,0.959,0.109], [-0.253,0.869,0.085]],
  k12b: ['k', [-0.6,1.015,0.207], [-0.501,1.042,0.18], [-0.595,0.943,0.189]],
  st: ['n', [-0.645,1.029,0.242], [-0.653,0.728,0.168], [-0.608,0.708,0.137], [-0.6,1.045,0.215]],
  f1: ['k', [-1.335,0.663,0.678], [-1.267,0.69,0.602], [-1.335,0.571,0.572]],
  f2: ['k', [-1.335,0.565,0.518], [-1.335,0.662,0.529], [-1.335,0.62,0.424]],
};
const STAR = { x: 0.985, h: 1.055, d: 0.415, r: 0.235 };
const LIPS = [[[-1.231, 0.696, 0.114], [-0.947, 0.7, 0.024], [-0.8, 0.7, 0.07], [-0.676, 0.702, 0.172], [-0.592, 0.702, 0.124], [-0.552, 0.7, 0.026], [0, 0.7, 0.022]], [[-1.345, 0.707, 0.709], [-1.183, 0.71, 0.607]], [[-1.272, 1.055, 0.95], [-1.087, 1.07, 0.817], [-1.03, 1.09, 0.67], [-0.929, 1.095, 0.563], [-0.778, 1.095, 0.564], [-0.701, 1.089, 0.394], [-0.595, 1.086, 0.223], [-0.43, 1.08, 0.18], [-0.2, 1.07, 0.13], [0, 1.065, 0.12]],
  [[-0.97, 1.46, 0.96], [-0.86, 1.48, 0.84], [-0.745, 1.485, 0.8], [-0.631, 1.485, 0.825], [-0.62, 1.485, 0.697], [-0.499, 1.475, 0.609], [-0.493, 1.475, 0.531], [-0.359, 1.475, 0.437], [-0.281, 1.475, 0.428], [-0.153, 1.475, 0.316], [0, 1.475, 0.363]]];
const EYE = [0, -5.16, 2.88], CP = Math.cos(1.18), SP = Math.sin(1.18);   // seen from here, below and in front, no part of the vault hides another
const flat2 = ([x, h, d]) => { const y = h - EYE[1], z = EYE[2] - d, f = y * SP + z * CP; return new Vector2(x / f, (y * CP - z * SP) / f); };
const mid = (P) => P.reduce((a, p) => a.map((v, i) => v + p[i] / P.length), [0, 0, 0]), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sub = (a, b) => a.map((v, i) => v - b[i]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
class Tris {   // corners [x, h, d] with uv, each turned to the eye; z is the distance before the back wall
  constructor() { this.P = []; this.N = []; this.U = []; }
  add(a, b, c, ua = [0, 0], ub = [0, 0], uc = [0, 0]) { let n = unit(cross(sub(b, a), sub(c, a))), q = [a, b, c], u = [ua, ub, uc]; const m = mid(q); if (n[0] * (EYE[0] - m[0]) + n[1] * (EYE[1] - m[1]) + n[2] * (EYE[2] - m[2]) < 0) { n = n.map((v) => -v); q = [a, c, b]; u = [ua, uc, ub]; } for (let i = 0; i < 3; i++) { this.P.push(...q[i]); this.N.push(...n); this.U.push(...u[i]); } }
  geo() { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.N, 3)); g.setAttribute('uv', new Float32BufferAttribute(this.U, 2)); return g; }
}
const inset = (P, w) => { const c = mid(P); return P.map((p) => mix(p, c, Math.min(0.6, w * 1.35 / (Math.hypot(...sub(p, c)) || 1)))); };
const toEye = (p, w) => { const e = unit(sub(EYE, p)); return p.map((v, i) => v + e[i] * w); };
const flip = (P) => P.map(([x, h, d]) => [-x, h, d]);
// `east`: which second tier; y0: height of the fields' foot, z: of the back wall; o: the niche's arch (kit.js `arch`)
export function vault(S, M, { y0, z, o, east }) {
  const T = { rib: new Tris(), cream: new Tris(), rust: new Tris(), line: new Tris(), art: new Tris() }, holes = [];
  const TURN = Math.PI * 2;
  const bar = (p, q, r, n = 5) => { if (Math.hypot(...sub(p, q)) < 1e-4) return; const e = unit(sub(q, p)), a = unit(cross(e, Math.abs(e[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0])), b = cross(a, e), at = (m, i) => m.map((v, k) => v + r * (a[k] * Math.cos(i / n * TURN) + b[k] * Math.sin(i / n * TURN))); for (let i = 0; i < n; i++) { T.rib.add(at(p, i), at(q, i), at(q, i + 1)); T.rib.add(at(p, i), at(q, i + 1), at(p, i + 1)); } };
  const ring = (t, A, B) => A.forEach((a, i) => { const j = (i + 1) % A.length; t.add(a, A[j], B[j]); t.add(a, B[j], B[i]); });
  // a cell's picture lies in one quarter of the sheet; its own upright: from the middle of the foot to the highest corner
  const paint = (P, [q, r], push, up) => { const c = mid(P), n = unit(P.reduce((a, p, i) => { const k = cross(sub(p, c), sub(P[(i + 1) % P.length], c)); return a.map((v, m) => v + k[m]); }, [0, 0, 0])), s = n[0] * (EYE[0] - c[0]) + n[1] * (EYE[1] - c[1]) + n[2] * (EYE[2] - c[2]) < 0 ? 1 : -1, back = n.map((v) => v * s);
    let v = up || unit(sub(P.reduce((a, p) => (p[1] > a[1] ? p : a)), P.reduce((a, p) => (p[1] < a[1] ? p : a)))); const k = v[0] * back[0] + v[1] * back[1] + v[2] * back[2]; v = unit(v.map((e, i) => e - back[i] * k)); const u = cross(back, v), at = (p) => { const e = sub(p, c); return [e[0] * u[0] + e[1] * u[1] + e[2] * u[2], e[0] * v[0] + e[1] * v[1] + e[2] * v[2]]; }, A = P.map(at), X = Math.max(...A.map((a) => Math.abs(a[0]))), Y0 = Math.min(...A.map((a) => a[1])), Y1 = Math.max(...A.map((a) => a[1]));
    const uv = (a) => [(q + 0.5 + a[0] / X * 0.48) / 2, (r + 0.02 + (a[1] - Y0) / (Y1 - Y0) * 0.96) / 2], deep = (p, t, h) => mix(p, c, t).map((e, i) => e + back[i] * h * push), R0 = P, R1 = P.map((p) => deep(p, 0.3, 0.6)), R2 = P.map((p) => deep(p, 0.65, 0.92)), C = c.map((e, i) => e + back[i] * push), UV = (L) => L.map((p) => uv(at(p)));
    if (!push) { P.forEach((p, i) => { const j = (i + 1) % P.length; T.art.add(p, P[j], c, uv(A[i]), uv(A[j]), uv([0, 0])); }); return; }
    for (const [a, b] of [[R0, R1], [R1, R2]]) { const ua = UV(a), ub = UV(b); a.forEach((p, i) => { const j = (i + 1) % a.length; T.art.add(p, a[j], b[j], ua[i], ua[j], ub[j]); T.art.add(p, b[j], b[i], ua[i], ub[j], ub[i]); }); } const u2 = UV(R2); R2.forEach((p, i) => { const j = (i + 1) % R2.length; T.art.add(p, R2[j], C, u2[i], u2[j], uv(at(C))); }); };
  const cell = (t, P0) => { const c0 = mid(P0), P = t === 'C' ? P0 : P0.map((p) => { const e = sub(p, c0), l = Math.hypot(...e); return toEye(c0.map((v, i) => v + e[i] * (1 + (t === 'k' || t === 'K' ? 0.01 : 0.014) / l)), 0.005); }); holes.push(P0); const size = Math.sqrt(P.reduce((a, p) => Math.max(a, Math.hypot(...sub(p, mid(P)))), 0)); if (t === 'k' || t === 'K') { const q = inset(P, 0.011); ring(T.line, P, q); paint(q, [1, 0], 0); return; }
    if (t === 'C') { const q = P.map((p) => mix(p, [0, 1.93, 0.9], 0.05)), r = P.map((p) => mix(p, [0, 1.93, 0.9], 0.085)); ring(T.cream, P, q); ring(T.rust, q, r); const uv = ([x, , d]) => [(0.5 + x * 1.05) / 2, 0.5 + (0.04 + (0.99 - d) * 2.0) / 2], c = [0, 1.96, 0.87]; r.forEach((p, i) => { const j = (i + 1) % r.length; T.art.add(p, r[j], c, uv(p), uv(r[j]), uv(c)); }); return; }
    const a = inset(P, 0.02), b = inset(a, 0.007); P.forEach((p, i) => bar(p, P[(i + 1) % P.length], 0.008, 4)); ring(T.cream, P, a); ring(T.rust, a, b); paint(b, [0, 0], 0.13 * size, [0, 1, 0]); };
  for (const [k, [t, ...P]] of Object.entries(CELLS)) { if ((k[0] === 'e' && !east) || (k[0] === 'w' && east)) continue; if (t === 'n' || t === 'k') { cell(t, P); cell(t, flip(P)); continue; }
    const on = P.filter((p) => p[0] === 0), Q = [...P]; while (Q[0][0] !== 0 || Q[Q.length - 1][0] !== 0) Q.push(Q.shift()); cell(t, [...Q, ...flip(Q).reverse().slice(1, -1)]); if (on.length !== 2) throw new Error('axis ' + k); }
  for (const s of [-1, 1]) { const P = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, r = STAR.r * (i % 2 ? 0.765 : 1); return [s * STAR.x + r * Math.cos(a), STAR.h, STAR.d + r * Math.sin(a) * 0.93]; }), c = [s * STAR.x, STAR.h + 0.004, STAR.d], q = P.map((p) => mix(p, c, 0.05)), uv = (p) => [(1.5 + (p[0] - c[0]) * 2) / 2, (1.5 + (p[2] - c[2]) * 2.1) / 2]; holes.push(P); ring(T.rust, P, q); q.forEach((p, i) => { const j = (i + 1) % 16; T.art.add(p, q[j], c, uv(p), uv(q[j]), uv(c)); }); }
  // the ribs: all that is left between the cells
  const A = arch({ ...o, y0: o.spring }, 14).map(([x, y]) => [x, y - y0, D]), w = o.w / 2, OUT = [...A, [w, POST, 0], [0.955, GABLE, 0], [0.665, POST, 0], [0.55, 0.69, 0], [-0.55, 0.69, 0], [-0.665, POST, 0], [-0.955, GABLE, 0], [-w, POST, 0]], C2 = OUT.map(flat2), H2 = holes.map((h) => h.map(flat2)), all = [...OUT, ...holes.flat()];
  for (const [a, b, c] of ShapeUtils.triangulateShape(C2, H2)) T.rib.add(all[a], all[b], all[c]);
  // the lips under the tiers: two half rounds, one over the other
  for (const L of LIPS) for (const s of [1, -1]) for (let i = 1; i < L.length; i++) for (const [dy, r] of [[0, 0.02], [-0.03, 0.014]]) bar(...[L[i - 1], L[i]].map(([x, h, d]) => [s * x, h + dy, d + 0.006]), r);
  for (const [k, m] of [['rib', M.lwVRib], ['cream', M.lwVRim], ['rust', M.lwVRust], ['line', M.lwVInk], ['art', M.lwVault]]) S.add(m, T[k].geo().translate(0, y0, z));
}
// alone, as in the west entrance
export function build(ctx) { const S = new Bag(); vault(S, shared(ctx).M, { y0: 0, z: 0, o: { x: 0, w: 2.72, spring: 0.18, apex: RISE }, east: false }); return S.group(); }
// the painted cells, a quarter of the sheet each: below left a navy cell, below right a cream kite, above left the half star of the tip, above right the corner star
export function vaultSheet(k = 1) {
  const Q = Math.round(512 * k), [c, g] = canvas(Q * 2, Q * 2), TAU = Math.PI * 2, NAVY = '#141c55', RUST = '#b0662a', CREAM = '#ece3d2', TEAL = '#3c7f92', WINE = '#5a1f1c', quarter = (i, j, f) => { g.save(); g.setTransform(Q, 0, 0, -Q, i * Q, (2 - j) * Q); g.beginPath(); g.rect(0, 0, 1, 1); g.clip(); f(); g.restore(); };
  const vine = (L, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...L[0]); for (let i = 1; i < L.length; i += 3) g.bezierCurveTo(...L[i], ...L[i + 1], ...L[i + 2]); g.stroke(); }, both = (f) => { f(1); f(-1); }, X = (s, x) => 0.5 + s * x;
  const palm = (y, q) => { both((s) => { vine([[0.5, y - 0.14 * q], [X(s, 0.2 * q), y - 0.12 * q], [X(s, 0.2 * q), y + 0.06 * q], [X(s, 0.05 * q), y + 0.13 * q], [X(s, 0.12 * q), y + 0.17 * q], [X(s, 0.03 * q), y + 0.22 * q], [0.5, y + 0.3 * q]], RUST, 0.026 * q); leaf(g, X(s, 0.13 * q), y - 0.08 * q, 0.13 * q, s > 0 ? 0.3 : Math.PI - 0.3, RUST); }); g.fillStyle = CREAM; g.beginPath(); g.moveTo(0.5, y + 0.15 * q); g.quadraticCurveTo(0.5 + 0.13 * q, y, 0.5, y - 0.11 * q); g.quadraticCurveTo(0.5 - 0.13 * q, y, 0.5, y + 0.15 * q); g.fill(); bloom(g, 0.5, y, 0.05 * q, 5, RUST, WINE); };
  quarter(0, 0, () => { g.fillStyle = NAVY; g.fillRect(0, 0, 1, 1); both((s) => { vine([[0.5, 0.05], [X(s, 0.3), 0.1], [X(s, 0.44), 0.3], [X(s, 0.33), 0.5], [X(s, 0.25), 0.66], [X(s, 0.16), 0.7], [0.5, 0.86]], TEAL, 0.012); vine([[X(s, 0.36), 0.42], [X(s, 0.2), 0.5], [X(s, 0.2), 0.62], [X(s, 0.27), 0.64]], TEAL, 0.01); for (const [x, y, r] of [[0.31, 0.16, 0.05], [0.36, 0.4, 0.055], [0.17, 0.6, 0.042], [0.25, 0.68, 0.04], [0.1, 0.78, 0.034], [0.18, 0.09, 0.038]]) bloom(g, X(s, x), y, r, 5, CREAM, WINE); for (const [x, y, a] of [[0.4, 0.27, 1.2], [0.27, 0.52, 2.2], [0.12, 0.7, 1.9], [0.22, 0.3, 0.5]]) leaf(g, X(s, x), y, 0.07, s > 0 ? a : Math.PI - a, TEAL); }); palm(0.36, 1); });
  quarter(1, 0, () => { g.fillStyle = CREAM; g.fillRect(0, 0, 1, 1); both((s) => vine([[0.5, 0.2], [X(s, 0.3), 0.36], [X(s, 0.26), 0.66], [0.5, 0.78]], WINE, 0.02)); vine([[0.5, 0.1], [0.5, 0.2], [0.5, 0.3], [0.5, 0.4]], WINE, 0.018); bloom(g, 0.5, 0.52, 0.11, 4, RUST, '#3b4a24'); leaf(g, 0.5, 0.6, 0.13, Math.PI / 2, RUST); });
  quarter(0, 1, () => { g.fillStyle = '#17163f'; g.fillRect(0, 0, 1, 1); both((s) => { vine([[0.5, 0.3], [X(s, 0.1), 0.1], [X(s, 0.3), 0.1], [X(s, 0.32), 0.26], [X(s, 0.33), 0.4], [X(s, 0.12), 0.42], [X(s, 0.1), 0.62]], RUST, 0.02); vine([[X(s, 0.1), 0.2], [X(s, 0.2), 0.34], [X(s, 0.4), 0.3], [X(s, 0.45), 0.12]], TEAL, 0.012); for (const [x, y, r] of [[0.19, 0.2, 0.052], [0.38, 0.17, 0.034], [0.08, 0.42, 0.036], [0.27, 0.42, 0.034], [0.1, 0.12, 0.03]]) bloom(g, X(s, x), y, r, 6, CREAM, WINE); leaf(g, X(s, 0.3), 0.3, 0.12, s > 0 ? 2.4 : 0.74, RUST); leaf(g, X(s, 0.14), 0.52, 0.1, s > 0 ? 1.2 : Math.PI - 1.2, RUST); }); g.save(); g.translate(0, 0.08); palm(0.42, 0.6); g.restore(); });
  quarter(1, 1, () => { g.fillStyle = '#120d14'; g.fillRect(0, 0, 1, 1); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = a + TAU / 16, p = (r, q) => [0.5 + Math.cos(q) * r, 0.5 + Math.sin(q) * r]; bloom(g, ...p(0.3, a), 0.05, 6, i % 2 ? '#c9a62c' : CREAM, WINE); bloom(g, ...p(0.31, b), 0.036, 6, i % 2 ? CREAM : '#c9a62c', WINE); bloom(g, ...p(0.15, a), 0.052, 7, '#33809c', '#d9b030'); leaf(g, ...p(0.21, b), 0.08, b, RUST); for (const e of [-1, 1]) vine([p(0.24, a), p(0.32, a + e * 0.12), p(0.38, a + e * 0.12), p(0.42, a)], '#8f8a2c', 0.007); } g.strokeStyle = CREAM; g.lineWidth = 0.008; g.beginPath(); for (let i = 0; i <= 16; i++) g.lineTo(0.5 + Math.cos(i * TAU / 16) * (i % 2 ? 0.06 : 0.1), 0.5 + Math.sin(i * TAU / 16) * (i % 2 ? 0.06 : 0.1)); g.stroke(); });
  return tex(c, false);
}
