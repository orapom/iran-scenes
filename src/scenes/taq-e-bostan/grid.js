// Uneven grids: fine where the eye goes, coarse elsewhere, with exact lines where the stone is cut.
import { BufferGeometry, Float32BufferAttribute, Uint32BufferAttribute } from 'three';

// from lo to hi with step(x); at every value in cuts a double line, so the surface can jump there
export function axis(lo, hi, step, cuts = []) {
  const out = [lo], C = [...cuts].sort((a, b) => a - b); let x = lo, c = 0;
  while (c < C.length && C[c] <= lo) c++;
  while (x < hi) {
    let n = x + step(x);
    if (c < C.length && n >= C[c] - step(x) * 0.4) { if (C[c] - 0.004 > x) out.push(C[c] - 0.004); out.push(C[c] + 0.004); x = C[c] + 0.004; c++; continue; }
    if (n > hi - step(x) * 0.4) n = hi; out.push(n); x = n;
  }
  return out;
}
// f(x, y) → [x, y, z, r?, g?, b?] ; keep(a, b, c, d: vertex indices, P) → is this cell there?
export function gridGeo(xs, ys, f, { flip = false, keep, colors = true } = {}) {
  const nu = xs.length, nv = ys.length, P = new Float32Array(nu * nv * 3), C = colors ? new Float32Array(nu * nv * 3) : null, I = [];
  for (let j = 0, k = 0; j < nv; j++) for (let i = 0; i < nu; i++, k += 3) { const v = f(xs[i], ys[j]); P[k] = v[0]; P[k + 1] = v[1]; P[k + 2] = v[2]; if (C) { C[k] = v[3]; C[k + 1] = v[4]; C[k + 2] = v[5]; } }
  for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
    const a = j * nu + i, b = a + 1, c = a + nu, d = c + 1; if (keep && !keep(a, b, c, d, P)) continue;
    // the diagonal follows the shorter fold
    const alt = Math.abs(P[a * 3 + 2] - P[d * 3 + 2]) + Math.abs(P[a * 3 + 1] - P[d * 3 + 1]) > Math.abs(P[b * 3 + 2] - P[c * 3 + 2]) + Math.abs(P[b * 3 + 1] - P[c * 3 + 1]);
    const T = alt ? [a, b, c, b, d, c] : [a, b, d, a, d, c]; for (let q = 0; q < 6; q += 3) flip ? I.push(T[q], T[q + 2], T[q + 1]) : I.push(T[q], T[q + 1], T[q + 2]);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); if (C) g.setAttribute('color', new Float32BufferAttribute(C, 3));
  g.setIndex(new Uint32BufferAttribute(I, 1)); g.computeVertexNormals(); return g;
}
