// The entrance hall's plaster ceiling (white-palace-209, 210, 211, 260; h39e16n 1:18-1:42): beams from column to column and on to
// the walls carry a band of medallions; the middle square holds 4 x 4 coffers (a fluted roundel in each corner), the side bays
// long panels, the corner bays one ringed panel each; a cornice of egg-and-dart and leaves runs round every bay.
import { whole } from '../../slices.js';
import { Room } from './soup.js';
import { H } from './plan.js';
import { cellUV } from './relief.js';
import { hallEnv, roomMaterials } from './index-light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-hall-ceiling', name: { fa: 'سقف گچ‌بری سرسرای اول', en: 'White Palace: plaster ceiling of the entrance hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 16.8, d: 16.8, h: 0.42 },
  sources: ['places/saadabad-palace/NOTES.md#white-palace-rooms', 'places/saadabad-palace/refs/white-palace (209, 210, 211, 260)'], budget: { tris: 6000 },
};
export function* hallCeilingSteps(M) {
  const s = new Room(), B = H.top, C = H.ceil, bw = 0.42; s.paint(0xe6ded0);
  // faces: a panel looking down; a strip of a repeating cell along x or z; a side of a beam
  const down = (x0, x1, z0, z1, y, k, w = 1, turn = false) => { const [a, b, c, d] = cellUV(k, w), q = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]; s.quad(...q, turn ? [a, d, c, b] : [a, b, c, d], [0, -1, 0]); };
  const strip = (A, D, e0, e1, k, unit, v0 = 0, v1 = 1) => {   // from A to D (points), across from offset e0 to e1 ([dx, dy, dz])
    const L = Math.hypot(D[0] - A[0], D[1] - A[1], D[2] - A[2]), n = Math.max(1, Math.round(L / unit)), [a, , c] = cellUV(k); const P = (t, e) => [A[0] + (D[0] - A[0]) * t + e[0], A[1] + (D[1] - A[1]) * t + e[1], A[2] + (D[2] - A[2]) * t + e[2]], V0 = a[1] + (c[1] - a[1]) * v0, V1 = a[1] + (c[1] - a[1]) * v1;
    for (let i = 0; i < n; i++) s.quad(P(i / n, e0), P((i + 1) / n, e0), P((i + 1) / n, e1), P(i / n, e1), [[a[0], V0], [c[0], V0], [c[0], V1], [a[0], V1]]); };
  // a cornice round a bay (inner edge box), dropping from the ceiling to the wall or beam: a slanted egg-and-dart strip
  const cornice = (x0, x1, z0, z1, d = 0.24, lo = B, hi = C) => { s.ao = 0.92; const q = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], i = [[x0 + d, z0 + d], [x1 - d, z0 + d], [x1 - d, z1 - d], [x0 + d, z1 - d]]; for (let a = 0; a < 4; a++) { const b = (a + 1) % 4, L = Math.hypot(q[b][0] - q[a][0], q[b][1] - q[a][1]), n = Math.max(1, Math.round(L / 0.42)), [u, , w] = cellUV('egg'); for (let k = 0; k < n; k++) { const t = k / n, e = (k + 1) / n, P = (S, T, y) => [S[a][0] + (S[b][0] - S[a][0]) * T, y, S[a][1] + (S[b][1] - S[a][1]) * T]; s.quad(P(q, t, lo), P(q, e, lo), P(i, e, hi), P(i, t, hi), [[u[0], u[1]], [w[0], u[1]], [w[0], w[1]], [u[0], w[1]]]); } } s.ao = 1; };
  const [cx0, cx1] = H.colX, [cz0, cz1] = H.colZ, h = bw / 2;
  // the four beams, full length, soffit with the medallion band, plain sides
  for (const z of [cz0, cz1]) { yield; yield; strip([H.x0, B, z - h], [H.x1, B, z - h], [0, 0, 0], [0, 0, bw], 'band', bw); }
  for (const x of [cx0, cx1]) for (const [a, b] of [[H.z0, cz0 - h], [cz0 + h, cz1 - h], [cz1 + h, H.z1]]) { yield; strip([x + h, B, a], [x + h, B, b], [0, 0, 0], [-bw, 0, 0], 'band', bw); }
  const bay = (x0, x1, z0, z1) => { const [u, v] = cellUV('egg')[0], f = [u + 0.05, v + 0.246]; s.ao = 0.85; for (const q of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) { const [[a, b], [c, d]] = q; s.quad([a, B, b], [c, B, d], [c, B + 0.05, d], [a, B + 0.05, b], [f, f, f, f]); } s.ao = 1; };
  // side bays: three long panels end to end between two fillets; corner bays: one ringed panel
  const xs = [[H.x0, cx0 - h], [cx0 + h, cx1 - h], [cx1 + h, H.x1]], zs = [[H.z0, cz0 - h], [cz0 + h, cz1 - h], [cz1 + h, H.z1]];
  yield; xs.forEach(([x0, x1], i) => zs.forEach(([z0, z1], j) => {
    bay(x0, x1, z0, z1); const d = 0.24; cornice(x0, x1, z0, z1, d, B + 0.05); const X0 = x0 + d, X1 = x1 - d, Z0 = z0 + d, Z1 = z1 - d;
    if (i === 1 && j === 1) {   // the middle: ribs and coffers
      const n = 4, rib = 0.34, pw = (X1 - X0) / n, pz = (Z1 - Z0) / n, deep = 0.13; const f = cellUV('egg')[0];
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const x = X0 + a * pw, z = Z0 + b * pz, r = rib / 2, cor = (a % 3 === 0) && (b % 3 === 0), k = cor ? 'roundel' : (a % 3 === 0 || b % 3 === 0) ? ((a + b) % 2 ? 'floret' : 'shell') : 'blossom'; const p = [x + r, x + pw - r, z + r, z + pz - r];
        s.ao = 0.92; down(p[0] + 0.05, p[1] - 0.05, p[2] + 0.05, p[3] - 0.05, C + deep, k); s.ao = 0.8; const q = [[p[0], p[2]], [p[1], p[2]], [p[1], p[3]], [p[0], p[3]]], c = [[p[0] + 0.05, p[2] + 0.05], [p[1] - 0.05, p[2] + 0.05], [p[1] - 0.05, p[3] - 0.05], [p[0] + 0.05, p[3] - 0.05]]; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; const [u, v] = f; s.quad([q[e][0], C, q[e][1]], [q[g][0], C, q[g][1]], [c[g][0], C + deep, c[g][1]], [c[e][0], C + deep, c[e][1]], [[u, v + 0.2], [u + 0.24, v + 0.2], [u + 0.24, v + 0.24], [u, v + 0.24]]); } s.ao = 1; }
      for (let a = 0; a <= n; a++) { const e = a === 0 || a === n, r = rib / 2, x = X0 + a * pw, z = Z0 + a * pz, xa = a === 0 ? x : x - r, xb = a === n ? x : x + r, za = a === 0 ? z : z - r, zb = a === n ? z : z + r; for (let b = 0; b < n; b++) { const lo = Z0 + b * pz + r, hi = Z0 + (b + 1) * pz - r; strip([xb, C, lo], [xb, C, hi], [0, 0, 0], [xa - xb, 0, 0], 'band', e ? 0.5 : 0.36, e ? 0.3 : 0.08, e ? 0.7 : 0.92); } strip([X0, C, za], [X1, C, za], [0, 0, 0], [0, 0, zb - za], 'band', e ? 0.5 : 0.36, e ? 0.3 : 0.08, e ? 0.7 : 0.92); }
    } else if (i !== 1 && j !== 1) down(X0, X1, Z0, Z1, C, 'ring');
    else { const alongX = i === 1, L = alongX ? X1 - X0 : Z1 - Z0, n = 5; for (let a = 0; a < n; a++) { const t0 = a / n, t1 = (a + 1) / n; /* the long panels lie across the bay */ if (alongX) down(X0 + L * t0, X0 + L * t1, Z0, Z1, C, 'long', 2, true); else down(X0, X1, Z0 + L * t0, Z0 + L * t1, C, 'long', 2); } }
  }));
  return s.mesh(M.plaster, 'hall-ceiling');
}
export const hallCeiling = (M) => whole(hallCeilingSteps(M));
export function build() { return hallCeiling(roomMaterials(hallEnv())); }
