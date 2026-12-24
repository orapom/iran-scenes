// The open bed of a small pickup, cut into the car's own skin behind the cab: floor, inner walls, rim, tailgate seams. D: { z: [front, back], w: half width inside, y: [floor, rim], gate: half width of the tailgate }
import { MAT, mix, rect } from './model.js';
export function bed(m, { z: [f, b], w, y: [y0, y1], gate = w * 0.92 }) {
  const { q } = m; m.cut('top', rect(-1, b, w, f), null, { face: 0.5, lo: y0 }); const top = y1, n = q > 1 ? 8 : q ? 4 : 1, Z = Array.from({ length: n + 1 }, (_, i) => mix(f, b, i / n));
  m.quad([[0, y0, f], [w, y0, f], [w, y0, b], [0, y0, b]], MAT.paint2, [0, 1, 0]); for (let i = 0; i < n; i++) m.quad([[w, y0, Z[i]], [w, top(Z[i]) + 0.004, Z[i]], [w, top(Z[i + 1]) + 0.004, Z[i + 1]], [w, y0, Z[i + 1]]], MAT.paint2, [-1, 0, 0]);
  for (const [z, s] of [[f, -1], [b, 1]]) m.quad([[0, y0, z], [w, y0, z], [w, y1(z) + 0.02, z], [0, y1(z) + 0.02, z]], MAT.paint2, [0, 0, s]); if (q > 1) { for (let i = 0; i < 6; i++) m.box([w * (i + 0.5) / 6, y0 + 0.006, (f + b) / 2], [0.03, 0.012, f - b - 0.06], MAT.paint); for (const z of [mix(f, b, 0.33), mix(f, b, 0.66)]) m.box([w - 0.006, (y0 + y1(z)) / 2, z], [0.014, y1(z) - y0, 0.05], MAT.paint2); }
  if (q) m.seam('rear', [[gate, 1.1], [gate, 0.57], [-0.1, 0.57]], 0.007, MAT.seam, { hi: b + 0.1 }); return m;
}
// a rack of tubes over the cab and round the bed: X half width, z: [over the cab, bed's front, bed's back], y: [bed's rim, rail, shelf]
export function rack(m, X, [c, f, b], [y0, y1, y2], mat = MAT.black) {
  if (!m.q) { m.box([X, y1, (f + b) / 2], [0.03, 0.03, f - b], mat); m.box([0, y2, (c + f) / 2], [X * 2, 0.03, c - f], mat); return m; } const n = m.q > 1 ? 6 : 4, t = (P, r = 0.013) => m.tube(P, r, mat, n);
  for (const y of [y0 + 0.02, (y0 + y1) / 2, y1]) t([[X, y, f], [X, y, b]]); for (const z of [f, (f + b) / 2, b]) t([[X, y0, z], [X, y1, z]]); t([[X, y1, f], [X, y2, f]]); t([[0, y2, f], [X, y2, f]]); t([[0, (y0 + y2) / 2 + 0.1, f], [X, (y0 + y2) / 2 + 0.1, f]]); for (const x of [0.0, X * 0.5]) t([[x, y0, f], [x, y2, f]], 0.01);
  t([[X, y2, f], [X, y2, c + 0.1], [X - 0.1, y2, c], [0, y2, c]]); t([[X, y2 + 0.12, f], [X, y2 + 0.12, c + 0.1], [X - 0.1, y2 + 0.12, c], [0, y2 + 0.12, c]]); t([[0, y2 + 0.12, f], [X, y2 + 0.12, f]]); for (const z of [f, (c + f) / 2, c + 0.1]) t([[X, y2, z], [X, y2 + 0.12, z]], 0.01); for (const x of [0.12, X * 0.45, X * 0.75]) t([[x, y2, f], [x, y2, c]], 0.01); return m;
}
