// Wool and short hair as shells: the body's surface again and again, a little further out each time; the shader keeps of every layer only the points where a
// strand is that tall, so that together they stand as a closed, soft coat with a broken outline. Ribbons (locks.js) are for hair one can follow with the eye.
//   shells(skin, mesh, { n: layers, top: how much of the height they share out, thin: layers where the hair is short, fur, place, legs })
//   fur({ p, n, ...place }) → { len: metres, wool: 0 (short straight hair) .. 1 (wool), flow: [x, y, z], lean: how far the tips lie over, in lengths, fall }
import { KIND } from './skin.js';
const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function shells(skin, M, { n, fur, place, legs, top = 1, thin = 0 }) {
  const { pos, nrm, ao, idx } = M, N = M.n, V = (a, i) => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], F = [], L = [];
  for (let i = 0; i < N; i++) { const p = V(pos, i), q = V(nrm, i), w = place(p, q), g = fur(w), t = Math.max(0, Math.min(1, (w.eye - 1.35) / 1.1)), f = g && { ...g, len: g.len * t * t * (3 - 2 * t) }, d = f ? f.flow[0] * q[0] + f.flow[1] * q[1] + f.flow[2] * q[2] : 0; F.push(f && { ...f, flow: unit(f.flow.map((v, k) => v - d * q[k])) }); L.push(legs(p)); }
  const long = (t) => Math.max(F[idx[t]]?.len || 0, F[idx[t + 1]]?.len || 0, F[idx[t + 2]]?.len || 0), layer = (h, mine) => {
    const at = new Int32Array(N).fill(-1), put = (i) => {
      if (at[i] >= 0) return at[i]; const p = V(pos, i), q = V(nrm, i), f = F[i] || { len: 0, wool: 0, flow: [0, 0, 0], lean: 0 }, w = f.len * h, o = (f.lean ?? 1) * w * (0.35 + 0.65 * h);
      return (at[i] = skin.point([p[0] + q[0] * w + f.flow[0] * o, p[1] + q[1] * w + f.flow[1] * o - (f.fall || 0) * w * h, p[2] + q[2] * w + f.flow[2] * o], q, p, [h, f.wool, 0, KIND.shell], [0.25 + 0.75 * ao[i], L[i][0], L[i][1], Math.min(1, f.len / 0.003)]));
    };
    for (let t = 0; t < idx.length; t += 3) if (mine(long(t))) skin.tri(put(idx[t]), put(idx[t + 1]), put(idx[t + 2]));
  };
  for (let j = 1; j <= n; j++) layer(j / n * top, (l) => l >= SHORT);
  if (thin) for (let j = 1; j <= thin; j++) layer(j / thin, (l) => l > 0.0004 && l < SHORT);   // short hair needs fewer
}
const SHORT = 0.012;
