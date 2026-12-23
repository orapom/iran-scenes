// The guardians of the gates: a humped bull of glazed terracotta was found in pieces at the north-east gate, and parts of
// griffins (winged, beaked) at others (NOTES.md#guardians); their setting in pairs before all four gates is inferred. About
// 1.3 m high; the bull's hump, dewlap and short thick legs are the found one's; its inscription along the back is not drawn.
import { Mason, M } from './mason.js';
import { SIDES, PLINTH, LEAN, lean } from './ziggurat-measures.js';
import { leaning } from './footing.js';
import { masonry } from './masonry-material.js';

export const meta = {
  id: 'chogha-zanbil/guardians', name: { fa: 'گاو و شیردال لعابی نگهبان', en: 'Glazed guardian bulls and griffins' }, kind: 'statue', place: 'chogha-zanbil', made: 'code',
  size: { w: 0.7, d: 1.5, h: 1.35 }, sources: ['NOTES.md#guardians'], budget: { tris: 26000 },
};
// a tube through stations [x, y, z, half-width, half-height], rounded, its direction from the first to the last
function tube(m, S, n = 14, o = {}) {
  const T = S.map((s, i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return d.map((v) => v / l); });
  const ring = S.map((s, i) => { const t = T[i], h = Math.hypot(t[0], t[2]), side = h > 0.05 ? [-t[2] / h, 0, t[0] / h] : [0, 0, 1], up = [t[1] * side[2] - t[2] * side[1], t[2] * side[0] - t[0] * side[2], t[0] * side[1] - t[1] * side[0]].map((v) => -v); return Array.from({ length: n + 1 }, (_, k) => { const a = k / n * 6.28319, c = Math.cos(a), q = Math.sin(a), N = side.map((v, j) => v * c / Math.max(0.01, s[3]) + up[j] * q / Math.max(0.01, s[4])), l = Math.hypot(...N); return { p: [0, 1, 2].map((j) => s[j] + side[j] * c * s[3] + up[j] * q * s[4]), n: N.map((v) => v / l), u: k / n }; }); });
  let run = 0; for (let i = 0; i + 1 < S.length; i++) { const l = Math.hypot(S[i + 1][0] - S[i][0], S[i + 1][1] - S[i][1], S[i + 1][2] - S[i][2]); for (let k = 0; k < n; k++) { const a = ring[i][k], b = ring[i + 1][k], c = ring[i + 1][k + 1], d = ring[i][k + 1]; m.quad([a.p, d.p, c.p, b.p], [a.n, d.n, c.n, b.n], [[a.u, run], [d.u, run], [c.u, run + l], [b.u, run + l]], o); m.quad([a.p, b.p, c.p, d.p], [a.n, b.n, c.n, d.n], [[a.u, run], [b.u, run + l], [c.u, run + l], [d.u, run]], o); } run += l; }
}
export function bull(m) {
  const o = { mat: M.glazeG };   // faces +x
  tube(m, [[-0.62, 0.78, 0, 0.02, 0.02], [-0.6, 0.78, 0, 0.17, 0.2], [-0.42, 0.79, 0, 0.23, 0.26], [-0.1, 0.77, 0, 0.24, 0.27], [0.18, 0.8, 0, 0.25, 0.3], [0.36, 0.86, 0, 0.22, 0.31], [0.5, 0.94, 0, 0.17, 0.26], [0.62, 1.02, 0, 0.13, 0.2], [0.7, 1.06, 0, 0.12, 0.16]], 16, o);
  tube(m, [[0.62, 1.12, 0, 0.1, 0.12], [0.74, 1.13, 0, 0.13, 0.135], [0.84, 1.08, 0, 0.11, 0.11], [0.97, 1.0, 0, 0.08, 0.08], [1.03, 0.96, 0, 0.075, 0.07], [1.05, 0.95, 0, 0.02, 0.02]], 14, o);
  tube(m, [[0.02, 1.0, 0, 0.05, 0.02], [0.12, 1.06, 0, 0.12, 0.13], [0.22, 1.12, 0, 0.13, 0.17], [0.32, 1.09, 0, 0.11, 0.13], [0.42, 1.03, 0, 0.04, 0.03]], 12, o);   // the hump
  tube(m, [[0.46, 0.55, 0, 0.03, 0.05], [0.56, 0.68, 0, 0.045, 0.12], [0.68, 0.84, 0, 0.04, 0.1], [0.78, 0.95, 0, 0.03, 0.05]], 8, o);   // dewlap
  for (const [x, z] of [[-0.44, 0.14], [-0.44, -0.14], [0.32, 0.14], [0.32, -0.14]]) tube(m, [[x, 0.9, z * 0.6, 0.02, 0.02], [x, 0.86, z * 0.75, 0.1, 0.13], [x, 0.7, z * 0.95, 0.115, 0.145], [x + 0.01, 0.48, z, 0.09, 0.1], [x, 0.28, z, 0.068, 0.07], [x, 0.1, z, 0.066, 0.068], [x + 0.02, 0.09, z, 0.085, 0.095], [x + 0.02, 0, z, 0.09, 0.1]], 10, o);
  for (const g of [-1, 1]) { tube(m, [[0.72, 1.22, g * 0.09, 0.035, 0.035], [0.72, 1.29, g * 0.17, 0.032, 0.032], [0.76, 1.36, g * 0.19, 0.02, 0.02], [0.8, 1.41, g * 0.16, 0.004, 0.004]], 8, { mat: M.gold }); tube(m, [[0.7, 1.17, g * 0.12, 0.02, 0.03], [0.69, 1.16, g * 0.2, 0.02, 0.045], [0.69, 1.14, g * 0.25, 0.004, 0.01]], 6, o); }
  tube(m, [[-0.6, 0.92, 0, 0.025, 0.025], [-0.67, 0.84, 0, 0.022, 0.022], [-0.68, 0.5, 0, 0.02, 0.02], [-0.67, 0.36, 0, 0.035, 0.035], [-0.67, 0.27, 0, 0.004, 0.004]], 7, o);
  m.box(-0.8, 0.8, -0.24, 0, -0.32, 0.32, { mat: M.brick, solid: false });
}
export function griffin(m) {
  const o = { mat: M.glazeB };
  tube(m, [[-0.6, 0.62, 0, 0.02, 0.02], [-0.56, 0.62, 0, 0.13, 0.17], [-0.36, 0.64, 0, 0.16, 0.19], [0, 0.66, 0, 0.15, 0.17], [0.26, 0.74, 0, 0.17, 0.23], [0.4, 0.88, 0, 0.15, 0.2], [0.5, 1.04, 0, 0.11, 0.14], [0.55, 1.14, 0, 0.1, 0.11]], 14, o);
  tube(m, [[0.46, 1.2, 0, 0.05, 0.05], [0.54, 1.23, 0, 0.11, 0.115], [0.66, 1.21, 0, 0.09, 0.09], [0.76, 1.17, 0, 0.05, 0.06], [0.84, 1.1, 0, 0.022, 0.03], [0.85, 1.04, 0, 0.004, 0.005]], 12, o);
  for (const [x, z] of [[-0.44, 0.1], [-0.44, -0.1], [0.3, 0.11], [0.3, -0.11]]) tube(m, [[x, 0.74, z * 0.6, 0.02, 0.02], [x, 0.7, z * 0.75, 0.08, 0.11], [x, 0.58, z * 0.95, 0.088, 0.12], [x + 0.02, 0.4, z, 0.06, 0.07], [x, 0.2, z, 0.045, 0.05], [x + 0.01, 0.07, z, 0.05, 0.055], [x + 0.06, 0.03, z, 0.06, 0.035], [x + 0.13, 0.02, z, 0.03, 0.02]], 9, o);
  for (const g of [-1, 1]) { tube(m, [[0.3, 0.86, g * 0.16, 0.03, 0.06], [0.1, 1.02, g * 0.21, 0.025, 0.15], [-0.14, 1.1, g * 0.23, 0.022, 0.16], [-0.38, 1.1, g * 0.22, 0.018, 0.11], [-0.56, 1.05, g * 0.2, 0.004, 0.02]], 10, { mat: M.glazeG }); tube(m, [[0.5, 1.3, g * 0.06, 0.02, 0.025], [0.47, 1.4, g * 0.08, 0.018, 0.03], [0.46, 1.47, g * 0.08, 0.003, 0.004]], 6, o); }
  tube(m, [[-0.58, 0.72, 0, 0.025, 0.025], [-0.74, 0.76, 0, 0.022, 0.022], [-0.82, 0.92, 0, 0.02, 0.02], [-0.76, 1.05, 0, 0.004, 0.004]], 7, o); m.box(-0.8, 0.8, -0.24, 0, -0.3, 0.3, { mat: M.brick, solid: false });
}
export function makeGuardians(c) {
  const m = new Mason(leaning(c.feet, LEAN), 9);
  for (const [k, deg] of Object.entries(SIDES)) for (const g of [-1, 1]) { m.at(0, 0, deg); m.at(g * 3.35, PLINTH.half + 1.6, 90); m.dy = 1.9 + 0.24; (k === 'NE' || k === 'SW' ? bull : griffin)(m); m.back(); m.back(); }
  m.dy = 0; return lean(m.mesh(c.brick, 'guardians'));
}
export function build() { const m = new Mason({}); m.dy = 0.24; bull(m); m.at(0, 1.6); griffin(m); return m.mesh(masonry({ age: 0 })); }
