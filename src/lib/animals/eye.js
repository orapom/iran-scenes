// Eyes: a ball in the sculpted socket, its pupil drawn by the shader (a, b on its face), and the two lids round it.
//   eye(skin, frame, { at: [x, s, v], r, look: [x, s, v], side }, lv)
import { KIND } from './skin.js';
import { inHead, dirHead } from './horn.js';
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function eye(skin, F, e, lv = 0) {
  const { side = 1, r } = e, c = inHead(F, e.at[0] * side, e.at[1], e.at[2]), N = unit(dirHead(F, e.look[0] * side, e.look[1], e.look[2])), f = [0, 0, 1], k = N[2], H = unit(f.map((v, q) => v - N[q] * k)), U = unit(cross(N, H)).map((v, _, a) => (a[1] < 0 ? -v : v));   // H: level, forward; U: up on the face of the ball
  const on = (R, a, b) => { const q = Math.max(0, 1 - a * a - b * b); return c.map((v, i) => v + R * (H[i] * a + U[i] * b + N[i] * Math.sqrt(q))); }, m = lv ? 8 : 18, n = lv ? 2 : 5;
  skin.net(n, m, (t, u) => { const R = t * 0.985, a = R * Math.cos(u * 6.2832), b = R * Math.sin(u * 6.2832); return [on(r, a, b), a, b]; }, { root: c, kind: KIND.eye, flip: side < 0 ? false : true });
  if (lv) return;
  for (const up of [1, 0]) skin.net(4, 14, (t, u) => {   // lids: strips of a slightly larger ball, from the almond's edge out to the socket
    const x = (u * 2 - 1) * 0.98, open = up ? 0.56 : -0.58, edge = open * Math.pow(Math.max(0, 1 - x * x), 0.75) + (up ? 0.05 : 0.05) * x, out = (up ? 1 : -1) * Math.sqrt(Math.max(0, 1 - x * x)) , b = edge + (out - edge) * t, R = r * (1.03 + 0.13 * Math.sin(Math.min(1, t * 2.2) * 1.57) + 0.05 * (1 - t) * 0);
    return [on(R, x * 0.99, Math.max(-0.99, Math.min(0.99, b))), 0, t, 0.35 + 0.65 * Math.min(1, t * 1.6)];
  }, { root: c, kind: KIND.skin, closed: false, flip: (up === 1) === (side > 0), skin: [1, 0, 0, 1] });
}
