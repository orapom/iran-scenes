// The Persian court dress, after the glazed guards of Susa (refs c028, c133): the pleated robe with its wide hanging sleeves,
// woven squares and roundel borders, the twisted headband or the fluted tiara, bow and quiver. Worn over the shared people.
import { BufferGeometry, BufferAttribute, InstancedMesh, Matrix4, Color } from 'three';
import { surf } from './materials.js';
import { standalone } from './env.js';
import { Vector3 } from 'three';
import { skeleton, POSES } from '../../lib/people/pose.js';
import { BODIES } from '../../lib/people/body.js';
export const meta = { id: 'apadana-of-susa/persian-dress', name: { fa: 'جامهٔ پارسی', en: 'Persian court dress' }, kind: 'prop', place: 'apadana-of-susa', made: 'code', size: { w: 0.75, d: 0.5, h: 1.85 }, sources: ['NOTES.md#people', 'NOTES.md#friezes'], budget: { tris: 3200 } };
const WHITE = [0.86, 0.79, 0.66], OCHRE = [0.72, 0.47, 0.18], DARK = [0.26, 0.15, 0.10], GREEN = [0.36, 0.40, 0.17], HAIR = [0.045, 0.036, 0.032], SHOE = [0.62, 0.40, 0.16], GOLD = [0.8, 0.58, 0.22];
// a pose of this scene's own: both hands round the shaft of a spear that stands before the body, one above the other (ref c133)
export const SPEAR = 0.37;
POSES.susaSpear = { torso: () => ({ head: [0.03, 0, 0] }), limbs: (b, sk) => ({ legs: POSES.stand.limbs(b, sk, {}).legs, arms: Object.fromEntries([1, -1].map((s) => [s, { wrist: new Vector3(s * 0.052, s > 0 ? 1.20 : 1.08, SPEAR - 0.085), pole: new Vector3(s, -0.9, -0.5), dir: new Vector3(-s * 0.30, 0.02, 1).normalize(), n: new Vector3(-s, 0, -0.25).normalize(), curl: 1.25, still: true }])) }) };
class Cloth {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  /** a surface f(a 0..1, t 0..1) -> [x, y, z]; look(a, t) -> [colour, weave: 0 plain, 1 squares, 2 roundels]; metres: [round, down] */
  sheet(f, nu, nv, look, metres, shade) {
    const b = this.p.length / 3, e = 1e-3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu, t = j / nv, q = f(a, t), d = f(a + e, t), s = f(a, Math.min(1, t + e)), r = t + e > 1 ? f(a, t - e) : null, U = [d[0] - q[0], d[1] - q[1], d[2] - q[2]], V = r ? [q[0] - r[0], q[1] - r[1], q[2] - r[2]] : [s[0] - q[0], s[1] - q[1], s[2] - q[2]]; const n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], l = Math.hypot(...n) || 1, [c, w] = look(a, t); this.p.push(...q); this.n.push(n[0] / l, n[1] / l, n[2] / l); { const q = shade ? shade(a, t) : 1; this.c.push(c[0] * q, c[1] * q, c[2] * q); } this.u.push(a * metres[0] + w * 10, t * metres[1]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = b + j * (nu + 1) + i, m = k + nu + 1; this.i.push(k, k + 1, m, m, k + 1, m + 1); }
    // normals point away from the middle of each round (flat ends: upward), whichever way the sheet was drawn
    let out = 0, up = 0; for (let j = 0; j <= nv; j++) { const m = [0, 0, 0]; for (let i = 0; i < nu; i++) for (let k = 0; k < 3; k++) m[k] += this.p[(b + j * (nu + 1) + i) * 3 + k] / nu; for (let i = 0; i < nu; i++) { const o = (b + j * (nu + 1) + i) * 3; up += this.n[o + 1]; for (let k = 0; k < 3; k++) out += this.n[o + k] * (this.p[o + k] - m[k]) * 10; } }
    if (Math.abs(out) > 0.02 * nu * nv ? out < 0 : up < 0) for (let o = b * 3; o < this.n.length; o++) this.n[o] *= -1; return this;
  }
  build() { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(this.n), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(this.c), 3)); g.setAttribute('uv', new BufferAttribute(new Float32Array(this.u), 2)); g.setIndex(this.i); return g; }
}
const T = Math.PI * 2, mix = (a, b, t) => a + (b - a) * t, ease = (t) => t * t * (3 - 2 * t);
/** one figure's clothes, facing +z, for the library's man of 1.75 m; kind: 'guard', 'noble' (fluted tiara), 'court' (bareheaded with a
 *  twisted band) or 'town'; pose: the library's, so that the sleeves lie on the arms */
export function dress(kind = 'guard', pose = 'stand') {
  const g = new Cloth(), town = kind === 'town', sheet = g.sheet; if (town) g.sheet = function (f, nu, nv, look, m, shade) { return sheet.call(this, f, nu, nv, (a, t) => { const [c] = look(a, t); return [c === WHITE || c === OCHRE || c === DARK ? (c === DARK ? [0.62, 0.55, 0.45] : [0.80, 0.74, 0.62]) : c, 0]; }, m, shade); };   // plain wool, no woven squares
  const front = (a) => Math.cos((a - 0.25) * T);   // 1 at the front, -1 at the back (a = 0.25 is +z)
  // skirt: smooth at the back, folds falling aslant from a stack of pleats down the front
  g.sheet((a, t) => { const w = a * T, fr = front(a), k = ease(Math.min(1, t * 1.4)), fold = Math.sin((Math.abs(a - 0.25) * 26 + t * 1.3) * 3.14) * 0.05 * k * (0.35 + 0.65 * Math.max(0, fr + 0.5)), st = Math.abs(a - 0.25) < 0.035 ? 0.10 * k : 0, r = 1 + fold + st; return [-Math.cos(w) * mix(0.198, 0.262, k) * r * -1, mix(1.05, 0.09 + 0.05 * Math.max(0, fr) ** 3, t), Math.sin(w) * (mix(0.158, 0.232, k) * r + (fr > 0 ? 0.02 * fr * k : 0))]; }, 72, 9,
    (a, t) => (t > 0.93 ? [DARK, 2] : Math.abs(a - 0.25) < 0.03 ? [DARK, 2] : [WHITE, 1]), [1.36, 0.94], (a, t) => 1 + 0.17 * Math.min(1, t * 2) * Math.sin((Math.abs(a - 0.25) * 26 + t * 1.3) * 3.14) * (0.35 + 0.65 * Math.max(0, front(a) + 0.5)));
  // the upper part, bloused over the belt
  g.sheet((a, t) => { const w = a * T, r = t < 0.12 ? mix(0.9, 1.13, t / 0.12) : 1.13 - 0.05 * t, x = t < 0.86 ? mix(0.19, 0.228, t) : mix(0.224, 0.07, (t - 0.86) / 0.14), z = t < 0.86 ? mix(0.15, 0.135, t) : mix(0.133, 0.07, (t - 0.86) / 0.14); return [Math.cos(w) * x * r * (1 + 0.02 * Math.sin(a * 90) * (1 - t)), 1.02 + 0.485 * t - (t > 0.86 ? 0 : 0.0), Math.sin(w) * z * r]; }, 36, 9, (a, t) => (t < 0.1 ? [OCHRE, 0] : t > 0.95 ? [DARK, 2] : t < 0.2 ? [OCHRE, 0] : [WHITE, 1]), [1.3, 0.5]);
  // the wide sleeves: a tube round the arm that opens into a deep pleated fall below the forearm, bordered at the hem and the wrist
  if (!town) { const k0 = skeleton(BODIES.man, pose, {}); for (const e of [-1, 1]) {
    const A = k0.sh[e], B = k0.elbow[e], C = k0.wrist[e], at = (t) => { const p = [0, 1, 2].map((i) => { const n = 'xyz'[i], a = A[n] * (n === 'x' ? 0.86 : 1) + (n === 'y' ? 0.012 : 0), b = B[n], c = C[n]; return t < 0.5 ? a + (b - a) * t * 2 : b + (c - b) * (t * 2 - 1); }); return p; };
    const mid = (t) => { const a = at(Math.max(0, t - 0.05)), b = at(t), c = at(Math.min(1, t + 0.05)); return [0, 1, 2].map((i) => (a[i] + 2 * b[i] + c[i]) / 4); }, hang = Math.max(0, C.y - B.y + 0.16) / 0.25, fall = Math.min(1, hang);   // 0: the arm hangs, 1: the forearm is raised
    const point = (a, t) => { const c = mid(t), n = mid(Math.min(1, t + 0.02)), m = mid(Math.max(0, t - 0.02)), l = Math.hypot(n[0] - m[0], n[1] - m[1], n[2] - m[2]) || 1, d = [0, 1, 2].map((i) => (n[i] - m[i]) / l); let q = [d[1] * d[0], -1 + d[1] * d[1], d[1] * d[2] - 0.5 * (1 - fall)]; const h = Math.hypot(...q) || 1; q = q.map((v) => v / h);
      const p = [q[1] * d[2] - q[2] * d[1], q[2] * d[0] - q[0] * d[2], q[0] * d[1] - q[1] * d[0]], w = a * T, sn = Math.sin(w), cs = Math.cos(w), o = ease(Math.min(1, Math.max(0, (t - 0.12) / 0.6))), R = mix(0.070, 0.080, o) + 0.016 * Math.exp(-(((t - 0.5) / 0.13) ** 2)) + 0.020 * ease(Math.min(1, t * 5)) * (1 - ease(Math.min(1, Math.max(0, t - 0.42) * 5))), drop = sn > 0 ? mix(R, mix(0.135, 0.36, fall) * (1 - 0.12 * Math.max(0, t - 0.8) * 5), o) : R, wide = R * (sn > 0 ? 1 - 0.55 * sn * fall * Math.min(1, Math.max(0, (t - 0.35) * 5)) * 0.8 : 1), pl = 0.020 * o * Math.max(0, sn) * Math.sin(t * 46 + sn * 1.5);
      return [0, 1, 2].map((i) => c[i] + p[i] * (cs * wide + pl) + q[i] * sn * drop); };
    g.sheet((a, t) => { const u = a * T, v = 0.05 + t * 2.7; const k = 1 + 0.26 * Math.min(1, Math.max(0, C.z - 0.12) * 8); return [A.x * (0.95 + 0.10 * (k - 1)) + Math.cos(u) * Math.sin(v) * 0.092 * k, A.y - 0.028 + Math.cos(v) * 0.104 * (1 + (k - 1) * 0.5), A.z + 0.004 + 0.07 * (k - 1) + Math.sin(u) * Math.sin(v) * 0.098 * k]; }, 16, 8, () => [WHITE, 1], [0.55, 0.30]);   // the cloth over the shoulder's joint
    g.sheet(point, 24, 21, (a, t) => { const sn = Math.sin(a * T); return t > 0.955 || (sn > 0.965 && t > 0.3) ? [DARK, 2] : t > 0.52 && sn > 0.25 ? [OCHRE, 0] : [WHITE, 1]; }, [0.8, 0.62], (a, t) => 1 + 0.2 * Math.max(0, Math.sin(a * T)) * Math.sin(t * 46 + 1.2) * Math.min(1, t * 2));
  } }
  const ring = (y, x, z, r, n, m, c, w = 0) => g.sheet((a, t) => { const u = a * T, v = t * T, q = r * (1 + 0.16 * Math.sin(m * u + v)); return [Math.cos(u) * (x + q * Math.cos(v)), y + q * Math.sin(v) * 1.25, Math.sin(u) * (z + q * Math.cos(v)) + 0.008]; }, n, 6, () => [c, w], [0.6, 0.1]);
  ring(1.045, 0.185, 0.145, 0.017, 32, 0, DARK);
  const ball = (x, y, z, a0, b0, c0, c) => g.sheet((a, t) => { const u = a * T, v = t * Math.PI, bump = 1 + 0.05 * Math.sin(u * 7) * Math.sin(v * 9); return [x + Math.cos(u) * Math.sin(v) * a0 * bump, y + Math.cos(v) * b0, z + Math.sin(u) * Math.sin(v) * c0 * bump]; }, 16, 8, () => [c, 0], [0.3, 0.3]);
  // the hair, combed from the crown to a mass of small curls that stands out over the nape, from ear to ear
  g.sheet((a, t) => { const u = mix(-0.10, 1.10, a) * Math.PI, side = Math.min(1, Math.min(a, 1 - a) * 7), k = ease(Math.min(1, t * 1.25)), roll = t > 0.8 ? (t - 0.8) * 5 : 0, curl = 0.006 * k * Math.sin(u * 13 + Math.floor(t * 8) * 1.6) * Math.sin(t * 25), out = (mix(0.0, 0.040, k) - 0.075 * roll * roll + curl) * side; return [Math.cos(u) * (0.082 + out), mix(1.655, 1.540 + 0.03 * (1 - side), Math.min(1, t * 1.12)) - 0.012 * roll, -Math.sin(u) * (0.099 + out * 1.15) - 0.004]; }, 30, 12, () => [HAIR, 0], [0.4, 0.2]);
  // the beard in rows of curls, squared below; long for the great, short for the guards; curls beside the neck
  { const L = kind === 'guard' ? 0.075 : 0.15; g.sheet((a, t) => { const u = a * T, v = Math.min(1, t / 0.9), c = 1 + 0.07 * Math.sin(v * L * 260) + 0.05 * Math.sin(u * 9), q = t > 0.9 ? (1 - t) * 10 : 1, w = Math.sin(Math.min(1, v * 3 + 0.25) * 1.57); return [Math.cos(u) * mix(0.058, 0.050, v) * w * c * q, 1.556 - v * L, mix(0.074, 0.112, Math.min(1, v * 1.6)) + Math.sin(u) * mix(0.036, 0.026, v) * w * c * q]; }, 22, 14, () => [HAIR, 0], [0.3, 0.2]); }
  for (const s of [-1, 1]) g.sheet((a, t) => { const u = a * T, v = t * Math.PI; return [s * 0.075 + Math.cos(u) * Math.sin(v) * 0.05, 0.05 + Math.cos(v) * 0.045, 0.045 + Math.sin(u) * Math.sin(v) * 0.13]; }, 10, 6, () => [SHOE, 0], [0.3, 0.3]);
  if (kind === 'court') { ring(1.668, 0.083, 0.099, 0.014, 40, 11, GOLD); ring(1.492, 0.088, 0.072, 0.009, 24, 0, GOLD); return g.build(); }
  if (kind === 'guard') {
    ring(1.668, 0.083, 0.099, 0.017, 40, 11, GREEN);
    // the quiver and the strung bow behind the left shoulder
    const Q = (u, v, w) => { const y = 1.03 + v * 0.60, x = 0.10 + v * 0.10; return [x + u * mix(0.055, 0.10, v), y, -0.185 - v * 0.02 + w * 0.05]; };
    g.sheet((a, t) => { const u = Math.cos(a * T), w = Math.sin(a * T), m = Math.max(Math.abs(u), Math.abs(w)) ** 0.6; return Q(u / m, t, w / m); }, 16, 5, (a, t) => (t > 0.85 ? [DARK, 2] : [DARK, 1]), [0.5, 0.6]); g.sheet((a, t) => { const p = Q(0, 1, 0), u = Math.cos(a * T) * (1 - t), w = Math.sin(a * T) * (1 - t); return [p[0] + u * 0.1, p[1] + 0.03 * t, p[2] + w * 0.05]; }, 12, 2, () => [DARK, 0], [0.2, 0.2]);
    g.sheet((a, t) => { const u = a * T, v = (t - 0.5) * 2, y = 1.32 + v * 0.50, x = 0.235 + 0.09 * (1 - v * v) - (Math.abs(v) > 0.85 ? (Math.abs(v) - 0.85) * 0.25 : 0), r = 0.013 * (1.15 - 0.5 * v * v); return [x + Math.cos(u) * r - 0.05, y, -0.13 + Math.sin(u) * r]; }, 6, 18, () => [OCHRE, 0], [0.1, 1]);
    for (let k = 0; k < 3; k++) g.sheet((a, t) => { const u = a * T; return [0.02 + k * 0.035 + Math.cos(u) * (0.004 + 0.008 * t), 1.12 - t * 0.34, -0.235 + Math.sin(u) * (0.004 + 0.008 * t)]; }, 5, 2, () => [WHITE, 0], [0.1, 0.3]);
  } else {
    // the fluted tiara, flaring a little to its top
    if (town) { ball(0, 1.668, 0.0, 0.101, 0.088, 0.119, WHITE); ring(1.662, 0.094, 0.111, 0.011, 32, 7, DARK); return g.build(); }   // a soft cap
    const FELT = [0.70, 0.58, 0.40], fl = (a) => Math.abs(Math.sin(a * T * 13)); g.sheet((a, t) => { const u = a * T, v = Math.min(1, t / 0.86), q = 1 - ease(Math.max(0, (t - 0.86) / 0.14)) * 0.34, r = mix(1, 1.09, v) * (0.955 + 0.075 * fl(a) ** 0.6 * Math.min(1, v * 8)); return [Math.cos(u) * 0.091 * r * q, 1.643 + v * 0.150 + 0.010 * Math.max(0, t - 0.86) / 0.14, Math.sin(u) * 0.107 * r * q + 0.004]; }, 104, 6, (a, t) => (t < 0.1 ? [GOLD, 0] : [FELT, 0]), [0.6, 0.2], (a, t) => 0.62 + 0.42 * fl(a) ** 0.6);
    g.sheet((a, t) => [Math.cos(a * T) * 0.066 * (1 - t), 1.803 - 0.008 * t, Math.sin(a * T) * 0.077 * (1 - t) + 0.004], 26, 2, () => [FELT, 0], [0.1, 0.1], () => 0.8);
    ring(1.492, 0.088, 0.072, 0.009, 24, 0, GOLD);
  }
  return g.build();
}
/** list: [{ x, y, z, rot, scale, tint }] -> one instanced mesh of clothes */
export function clothe(env, kind, list, pose = 'stand') {
  const m = surf(env.u, { tex: 'plaster', tile: [0.35, 0.35], stain: 0.05, bump: 0.5, side: 2 }), was = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { was(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWv = uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWv;').replace('float roughnessFactor = roughness * gN.b;', `{ float kind = floor(vWv.x / 10. + .05); vec2 p = vec2(vWv.x - kind * 10., vWv.y); float fw = max(fwidth(vWv.y), 1e-5);
      if (kind == 1.) { vec2 q = abs(fract(p / vec2(.0755, .078)) - .5); float m = max(q.x, q.y), k = 1. - smoothstep(.02, .06, fw), a = smoothstep(.36, .32, m), b = 0.; { vec2 f = fract(p / vec2(.0755, .078)) - .5; float r = length(f), th = atan(f.y, f.x); b = smoothstep(.02, -.02, r - .13 - .11 * cos(th * 4.)) * smoothstep(.03, .05, r); } vec3 c = mix(vec3(1.), vec3(.32, .20, .15), a * .92); c = mix(c, vec3(.95, .62, .24), b); diffuseColor.rgb *= mix(vec3(.62, .52, .42), c, k); }
      else if (kind == 2.) { vec2 q = vec2(fract(p.x / .042) - .5, fract(p.y / .042) - .5); float k = 1. - smoothstep(.012, .035, fw), r = length(q); diffuseColor.rgb *= mix(vec3(1.7), mix(vec3(1.), vec3(3.1, 4.6, 5.4), smoothstep(.34, .28, r) * smoothstep(.10, .15, r)), k); } }
      float roughnessFactor = .92;`); };
  m.customProgramCacheKey = () => 'susa-dress'; const im = new InstancedMesh(dress(kind, pose), m, list.length), M = new Matrix4(), S = new Matrix4(), C = new Color();
  list.forEach((p, k) => { const s = p.scale || 1; M.makeRotationY(p.rot).multiply(S.makeScale(s, s, s)).setPosition(p.x, p.y, p.z); im.setMatrixAt(k, M); im.setColorAt(k, C.set(...(p.tint || [1, 1, 1]))); });
  im.castShadow = im.receiveShadow = true; im.userData.noCollide = true; im.name = 'dress-' + kind; im.computeBoundingSphere(); return im;
}
export function build(env) { env = standalone(env, 'complete'); return clothe(env, env.kind || 'guard', [{ x: 0, y: 0, z: 0, rot: 0 }]); }
