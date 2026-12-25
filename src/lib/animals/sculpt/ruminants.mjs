// The sheep and the goat, each standing and lying: bodies without their wool, hair, horns, ears and eyes, which the library
// grows on them when they load (../locks.js, ../horn.js, ../ear.js, ../eye.js). Measured on photos (../SOURCES.md, .mjs of each animal).
//   node ruminants.mjs /tmp/r.glb [sheep|goat][Lie] && node convert.mjs /tmp/r.glb sculpt/ruminants.mjs
import { begin, ell, box, part, writeGLB, curve } from './field.mjs';
import { sect, limb, headPoint } from './sect.mjs';
import { sheep } from './sheep.mjs';
import { goat } from './goat.mjs';

const { sin, cos, hypot } = Math, both = (f) => { f(1); f(-1); };
// one foot: two claws from the coronet at `top` (x, y, z) along `down` (unit y, z), `L` long and `h` high; dew claws behind
function foot([x, y, z], [dy, dz], L, h, w, ground) {
  const F = ground ? [0, 1] : dz > 0 ? [-dz, -dy] : [dz, dy], at = (u, v) => [y + dy * h * u + F[0] * L * v, z + dz * h * u + F[1] * L * v];
  both((s) => { const q = (u, v, rx, rs, o = 0) => { const [a, b] = at(u, v); return [x + s * (w * 0.27 + o), a, b, rx * w, rs * L]; };
    limb([q(-0.15, -0.12, 0.2, 0.27), q(0.35, 0.02, 0.23, 0.38), q(0.85, 0.14, 0.255, 0.47, 0.02 * w), q(1.1, 0.19, 0.25, 0.49, 0.03 * w)], 0.12 * w, { n: 3, p: 2.3 }); });
  const g = (u, v, rs) => { const [a, b] = at(u, v); return [x, a, b, 0.035 * w, rs * L]; }; limb([g(0.1, 0.5, 0.3), g(1.25, 0.4, 0.75)], 0.03 * w, { n: 2, cut: true });
}
function leg(P, x, k, o, ground) {   // P: [y, z, rx, rs, aside] down to the coronet
  const Q = P.map(([y, z, rx, rs, a = 0]) => [x + a, y, z, rx, rs]); if (ground) limb(Q, k, { n: 6, p: 2.15 });
  else { limb(Q.slice(0, 2), k * 2.4, { n: 6, p: 2.15 }); limb(Q.slice(1, 4), k * 1.6, { n: 6, p: 2.15 }); limb(Q.slice(3), k * 0.4, { n: 6, p: 2.15 }); }   // folded: thigh or forearm, then the cannon lying back under it
  if (ground) { const i = P.length - 6, [k0, k1, k2] = [P[i + 1], P[i + 3], P[i + 4]], bk = (q) => q[1] - q[3] * 0.82; limb([[x, k0[0] - o.L * 0.3, bk(k0), o.w * 0.12, o.w * 0.13], [x, k1[0], bk(k1) - o.w * 0.07, o.w * 0.115, o.w * 0.12], [x, k2[0] + o.L * 0.12, bk(k2), o.w * 0.14, o.w * 0.14]], o.w * 0.12, { n: 6 }); }   // the tendon behind the cannon
  const n = P.length, a = P[n - 1], b = P[n - 2], l = hypot(a[0] - b[0], a[1] - b[1]) || 1, d = ground ? [-1, 0] : [(a[0] - b[0]) / l, (a[1] - b[1]) / l], X = x + (a[4] || 0);
  foot([X, a[0], a[1]], d, o.L, o.h, o.w, ground);
  both((s) => ell([X + s * o.w * 0.27, b[0] + (ground ? -0.12 * o.L : 0), b[1] - (ground ? 0.3 * o.L : 0)], [o.w * 0.1, o.L * 0.1, o.L * 0.09], o.w * 0.16));
}
async function sculpt(A) {
  begin(3); const g = !A.lie;
  sect(A.trunk, 0.04 * A.S, { egg: A.egg ?? 0.12, p: A.p ?? 2.1, d: A.relief }); limb(A.neck, 0.07 * A.S, { egg: 0.1, d: A.neckRelief });
  A.body?.(both); const H = (rows, k, o) => sect(rows, k, { at: A.head, ...o });
  A.face(H, (x, s, v, r, k, o = {}) => ell(headPoint(A.head, x, s, v), r, k, { rx: A.head.a, ...o }), both);   // (r: across, out of the brow, down the face)
  for (const l of A.legs) leg(l.P, l.x, l.k ?? 0.025 * A.S, l.foot || A.foot, g && !l.lie);
  if (A.tail) for (const t of A.tail) limb(t.P, t.k ?? 0.02, t);
  A.after?.(both); box([0, -0.1, 0], [1, 0.1, 2.4], 0.003, { cut: true, r: 0.002 });
  const out = await part({ name: A.name, lo: A.lo, hi: A.hi, H: A.H, tris: A.tris, grain: A.grain ?? 0.0006, maxErr: 0.2, weight: A.weight });
  if (A.after3) for (const p of out) for (let i = 0; i < p.pos.length; i += 3) p.pos[i + 2] = A.after3(p.pos[i + 1], p.pos[i + 2]);
  return out;
}
const ONLY = process.argv[3], out = [];
for (const make of [sheep, goat]) for (const lie of [false, true]) { const A = make(lie); if (ONLY && ONLY !== A.name) continue; const t = Date.now(); out.push(...await sculpt(A)); console.log(A.name, Date.now() - t, 'ms'); }
writeGLB(process.argv[2], out);
void curve; void cos; void sin;
