// Ears: a leaf rolled at its foot, thin, bending down along its length. ear(skin, frame, { at: [x, s, v], dir, up, len, w, bend, cup, side }, lv)
//   dir: [x, s, v] the way it grows; open: [x, s, v] the way its hollow looks; bend: how much it sinks along the way (radians)
import { KIND } from './skin.js';
import { inHead, dirHead } from './horn.js';
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function ear(skin, F, e, lv = 0) {
  const { side = 1, len, w, bend = 0.5, cup = 0.9, tip = 0.5, thick = 0.006 } = e, root = inHead(F, e.at[0] * side, e.at[1], e.at[2]), n = [e.rows || 13, 4, 2][lv], m = [8, 4, 2][lv];
  let d = unit(dirHead(F, e.dir[0] * side, e.dir[1], e.dir[2])), o = dirHead(F, e.open[0] * side, e.open[1], e.open[2]), c = root; const k = o[0] * d[0] + o[1] * d[1] + o[2] * d[2]; o = unit(o.map((v, i) => v - d[i] * k)); const C = [], O = [], S = [], Q = 48, along = (u) => 1 - (1 - u) ** 1.7;   // rows closer toward the round tip
  for (let i = 0; i <= Q; i++) { C.push(c); O.push(o); S.push(cross(d, o)); const a = bend / Q, down = [0, -1, 0]; d = unit(d.map((v, q) => v + down[q] * a)); const j = o[0] * d[0] + o[1] * d[1] + o[2] * d[2]; o = unit(o.map((v, q) => v - d[q] * j)); c = c.map((v, q) => v + d[q] * len / Q); }
  const wide = (t) => w * Math.min(1, 0.26 + 2.6 * t - 1.2 * t * t) * Math.max(0, 1 - Math.max(0, (t - tip) / (1 - tip)) ** 2) ** 0.52 + 0.0008;
  for (const inn of [0, 1]) skin.net(n, m, (v, u) => {
    const t = along(v), i = Math.round(t * Q), x = u * 2 - 1, W = wide(t), roll = cup * (1.5 - 1.2 * Math.min(1, t * 1.6)), a = x * roll, R = W / Math.max(0.2, roll), th = (inn ? -1 : 1) * thick * (1 - x ** 6) * (1 - 0.6 * t);
    const lat = Math.sin(a) * R, dep = (1 - Math.cos(a)) * R - th;   // the rim comes forward round the hollow
    return [C[i].map((v, q) => v + S[i][q] * lat + O[i][q] * dep), t, inn, inn ? 0.55 + 0.45 * Math.min(1, t * 1.5) : 1, u];
  }, { root, kind: KIND.ear, closed: false, flip: !inn, skin: [1, 0, 0, side > 0 ? 1 : 0] });
}
