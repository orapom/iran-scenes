// Horns, grown along a coil: horn(skin, frame, { at: [x, s, v] on the head (metres; x aside), len, r, dir, coil, rise, rings, flat, side })
//   dir: [x, s, v] the way it starts out; axis: what it turns about; turn: radians of the whole coil; tight: how the turning grows toward the tip
import { KIND } from './skin.js';
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const spin = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), x = cross(k, v), d = (k[0] * v[0] + k[1] * v[1] + k[2] * v[2]) * (1 - c); return v.map((q, i) => q * c + x[i] * s + k[i] * d); };
export const inHead = (F, x, s, v) => [x, F.p[0] - Math.sin(F.a) * s + Math.cos(F.a) * v, F.p[1] + Math.cos(F.a) * s + Math.sin(F.a) * v], dirHead = (F, x, s, v) => [x, -Math.sin(F.a) * s + Math.cos(F.a) * v, Math.cos(F.a) * s + Math.sin(F.a) * v];
export function horn(skin, F, h, lv = 0) {
  const { len, r, turn = 1, tight = 0.3, rings = 0, flat = 0.75, keel = 0, side = 1 } = h, root = inHead(F, h.at[0] * side, h.at[1], h.at[2]), n = lv ? (lv > 1 ? 4 : 8) : Math.max(18, Math.round(rings * 2.2)), m = lv ? (lv > 1 ? 4 : 6) : 14;
  let d = unit(dirHead(F, h.dir[0] * side, h.dir[1], h.dir[2])), k = unit(dirHead(F, h.axis[0], h.axis[1] * side, h.axis[2] * side)), c = root; const C = [], D = [];
  for (let i = 0; i <= n; i++) { const t = i / n; C.push(c); D.push(d); const a = turn / n * (1 - tight + 2 * tight * t); d = unit(spin(d, k, a)); c = c.map((v, q) => v + d[q] * len / n); }
  const taper = (t) => Math.pow(Math.max(0, 1 - t), h.taper ?? 0.7) * (1 - 0.1 * t) + 0.02;
  skin.net(n, m, (u, w) => {
    const i = Math.round(u * n), e = unit(cross(D[i], k)), g = cross(D[i], e), a = w * Math.PI * 2, ring = rings ? Math.abs(Math.sin(u * rings * Math.PI)) ** 0.7 : 1, R = r * taper(u) * (rings ? 0.9 + 0.13 * ring * (1 - u * 0.6) * (0.75 + 0.5 * Math.sin(u * 61 + 2 * Math.sin(u * 23))) : 1), q = Math.cos(a), z = Math.sin(a), kq = 1 + keel * Math.max(0, q) ** 3;
    return [C[i].map((v, x) => v + (e[x] * q * kq + g[x] * z * flat) * R), u, w * 2 - 1, rings && !lv ? 0.55 + 0.45 * ring : 0.95];
  }, { root, kind: KIND.horn, skin: [1, 0, 0, 0] });
}
