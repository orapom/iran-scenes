// The shoulders of a shirt, coat or gown as one skin: trunk and sleeve are lofts of their own (figure.js), and where they meet both sink below a
// third piece, a net laid over the smooth union of the two (trunkField in cloth.js): no edge, no ridge, whichever way the arm goes. Its border
// lies where trunk and sleeve are on that same surface, so nothing shows where one passes into the other.
import { Vector3 } from 'three';
import { sm } from './mesh.js';

const OUT = 0.07;   // how far from the sleeve the net reaches over the trunk
export function shoulderZone(b, field, to, top = 9) {   // how deep a point lies in the net's reach, in metres (negative: outside it); to: how far down the arm
  const end = b.upper * to;
  return (p) => { const A = field.arm[1](p), B = field.arm[-1](p), m = A[0] < B[0] ? A : B; const e = end - m[1]; const z = Math.min(OUT * b.H / 1.75 - m[0], e < 0 && to < 0.4 ? e * 3 : e); return top < 1 ? Math.min(z, (top - field.where(p)[1]) * b.T) : z; };
}
// a point of trunk or sleeve: on the common skin at the net's border, below it within
export function sink(field, zone, p) {
  const z = zone(p); if (z < -0.09) return p;
  const x = field.d(p); if (z <= 0) { if (Math.abs(x) < 0.025) { const w = sm(-0.09, -0.02, z); field.snap(p, w, 2); p.nrm = field.normal(p); p.nw = w; } return p; }
  const want = -0.013 * sm(0.004, 0.03, z); if (x > want || z < 0.012) { const n = field.normal(p); p.addScaledVector(n, Math.max(-0.05, Math.min(0.02, want - x))); if (z < 0.012) p.nrm = n; } return p;
}
// o: { cell, slot, to, top (where a wide neckline begins, as a fraction of the trunk), trunkFeat(p), armFeat(p, s), sw(p) }
export function shoulderNet(g, b, sk, field, o) {
  const h = o.cell * b.H / 1.75, zone = shoulderZone(b, field, o.to, o.top), lim = h * (o.to < 0.4 ? 3.9 : 1.3), B = 4, q = new Vector3();
  for (const s of [1, -1]) {
    const dir = sk.elbow[s].clone().sub(sk.sh[s]).normalize(), P = [sk.sh[s], sk.sh[s].clone().addScaledVector(dir, b.upper * o.to)], r = 0.175 * b.H / 1.75;
    const lo = P[0].clone().min(P[1]).addScalar(-r), N = P[0].clone().max(P[1]).addScalar(r).sub(lo).divideScalar(h * B).ceil().multiplyScalar(B), nx = N.x + 1, ny = N.y + 1, D = new Float32Array(nx * ny * (N.z + 1)).fill(9), id = (i, j, k) => i + nx * (j + ny * k), cells = new Map(), used = [];
    const at = (i, j, k) => q.set(lo.x + i * h, lo.y + j * h, lo.z + k * h);
    for (let I = 0; I < N.x; I += B) for (let J = 0; J < N.y; J += B) for (let K = 0; K < N.z; K += B) {
      at(I + B / 2, J + B / 2, K + B / 2); if (Math.abs(field.d(q)) > h * B * 1.7 || zone(q) < -h * B * 1.4) continue;
      for (let i = I; i <= I + B; i++) for (let j = J; j <= J + B; j++) for (let k = K; k <= K + B; k++) { const n = id(i, j, k); if (D[n] === 9) { D[n] = field.d(at(i, j, k)); if (i && j && k && i < N.x && j < N.y && k < N.z) used.push(i, j, k); } }
    }
    const V = (i, j, k) => {   // the net's point in a cell, or null
      const key = id(i, j, k); if (cells.has(key)) return cells.get(key);
      let n = 0, x = 0, y = 0, z = 0; const C = []; for (let c = 0; c < 8; c++) { const d = D[id(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]; if (d === 9) { cells.set(key, null); return null; } C.push(d); }
      for (let c = 0; c < 8; c++) for (const e of [1, 2, 4]) if (!(c & e) && (C[c] < 0) !== (C[c | e] < 0)) { const f = C[c] / (C[c] - C[c | e]); x += (c & 1) + (e === 1 ? f : 0); y += (c >> 1 & 1) + (e === 2 ? f : 0); z += (c >> 2) + (e === 4 ? f : 0); n++; }
      if (!n) { cells.set(key, null); return null; }
      const p = new Vector3(lo.x + (i + x / n) * h, lo.y + (j + y / n) * h, lo.z + (k + z / n) * h); field.snap(p, 1, 1);
      const zp = zone(p), over = o.top < 1 ? (field.where(p)[1] - o.top) / 0.045 : 0; if (zp < -lim || over > 1 || (s > 0) !== (field.arm[1](p)[0] < field.arm[-1](p)[0])) { cells.set(key, null); return null; }
      const side = (p) => field.arm[s](p)[0] - field.trunk(p); p.nrm = field.normal(p); let arm = side(p);
      if (Math.abs(arm) < h * 1.1) {   // points near the seam are moved onto it: a clean line, no saw's teeth
        const e = 0.003, t = new Vector3(side(q.copy(p).setX(p.x + e)) - arm, side(q.copy(p).setY(p.y + e)) - arm, side(q.copy(p).setZ(p.z + e)) - arm).divideScalar(e); t.addScaledVector(p.nrm, -t.dot(p.nrm)); const l = t.lengthSq(); if (l > 0.2 && Math.abs(arm) / Math.sqrt(l) < h * 0.52) { const n = p.nrm; p.addScaledVector(t, -arm / l); field.snap(p, 1, 1); p.nrm = n; arm = 0; }
      }
      p.addScaledVector(p.nrm, 0.0007 - 0.0045 * Math.max(sm(-lim * 0.15, -lim * 0.8, zp), sm(0.1, 0.8, over)));   // its border dives under trunk and sleeve
      const v = { p, arm, ids: {} }; cells.set(key, v); return v;
    };
    const put = (v, sleeve) => (v.ids[sleeve] ??= g.v(v.p, o.slot, 1 - 0.16 * Math.exp(-((v.arm / 0.007) ** 2)), sleeve ? o.armFeat(v.p, s) : o.trunkFeat(v.p), o.sw(v.p))), ab = new Vector3(), ac = new Vector3();
    const tri = (a, c, d) => { const sl = a.arm + c.arm + d.arm < 0 ? 1 : 0, n = ab.copy(c.p).sub(a.p).cross(ac.copy(d.p).sub(a.p)); if (n.dot(a.p.nrm) >= 0) g.t(put(a, sl), put(c, sl), put(d, sl)); else g.t(put(a, sl), put(d, sl), put(c, sl)); };
    for (let u = 0; u < used.length; u += 3) {
      const i = used[u], j = used[u + 1], k = used[u + 2], d = D[id(i, j, k)];
      for (const [e, a, c] of [[1, [0, 1, 0], [0, 0, 1]], [2, [1, 0, 0], [0, 0, 1]], [4, [1, 0, 0], [0, 1, 0]]]) {
        const d2 = D[id(i + (e & 1), j + (e >> 1 & 1), k + (e >> 2))]; if (d2 === 9 || (d < 0) === (d2 < 0)) continue;
        const W = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([m, n]) => V(i - m * a[0] - n * c[0], j - m * a[1] - n * c[1], k - m * a[2] - n * c[2])); if (W.some((v) => !v)) continue;
        tri(W[0], W[1], W[2]); tri(W[0], W[2], W[3]);
      }
    }
  }
}
