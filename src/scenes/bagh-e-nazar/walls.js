// The garden's walls today: rendered masonry in buff, patched and stained, behind the houses on three sides (commons-10, -20); on the
// street a low wall with a steel railing and the gate in line with the avenue.
import { Group } from 'three';
import { shared, matt } from './context.js';
import { Mould, resample } from './geom.js';
import { JUT, LAWN, OUTLINE } from './layout.js';

export const meta = {
  id: 'bagh-e-nazar/walls', name: { fa: 'دیوار و نردهٔ باغ', en: 'Garden walls and railing' }, kind: 'building-part', place: 'bagh-e-nazar', made: 'code',
  size: { w: 180, d: 238, h: 2.7 }, sources: ['places/bagh-e-nazar/NOTES.md#plan'], budget: { tris: 24000 },
};
export function build(ctx) {
  const S = shared(ctx), G = new Group(), M = new Mould(), R = new Mould(), gaps = [[0, 3.6], [-62, 2.8], [-14, 3], [61.8, 3.2]];
  OUTLINE.forEach((a, i) => {
    const b = OUTLINE[(i + 1) % OUTLINE.length], street = a[1] === -91 && b[1] === -91; if (street || JUT.slice(0, 5).includes(a)) return; /* there the neighbours' own walls stand (neighbours.js) */ const L = resample([a, b], 7);
    // on the side street the garden is open: a low kerb wall, a gap where the walk past the statue's pool comes out (commons-04, shapur-1, -4)
    if (a[0] === 101) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), rot = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const [s, e] of [[0, 0.42], [0.66, 1]]) M.turned(a[0] + (b[0] - a[0]) * (s + e) / 2, a[1] + (b[1] - a[1]) * (s + e) / 2, rot, l * (e - s), 0.26, LAWN - 0.3, 0.42, '#c0ad8e').turned(a[0] + (b[0] - a[0]) * (s + e) / 2, a[1] + (b[1] - a[1]) * (s + e) / 2, rot, l * (e - s), 0.34, 0.42, 0.5, '#cfc5b0'); return; }
    // the north-western wall, its step of 6 m too, has a pale rendered top (aerial)
    for (let k = 0; k + 1 < L.length; k++) { const [p, q] = [L[k], L[k + 1]], h = 2.35 + 0.18 * Math.sin(k * 1.7 + i * 2.1), l = Math.hypot(q[0] - p[0], q[1] - p[1]), rot = Math.atan2(q[1] - p[1], q[0] - p[0]), x = (p[0] + q[0]) / 2, z = (p[1] + q[1]) / 2, t = (k * 7 + i * 3) % 5; M.turned(x, z, rot, l + 0.02, 0.24, LAWN - 0.3, h, ['#b9a585', '#b3a081', '#c0ad8e', '#a99878', '#bda786'][t]); M.turned(x, z, rot, l + 0.02, i < 4 ? 0.38 : 0.32, h, h + 0.07, i < 4 ? '#d2c7b0' : '#a89b86', { bottom: true }); M.turned(p[0], p[1], rot, 0.36, 0.36, LAWN - 0.3, h + 0.12, '#ad9a7b'); }
  });
  // the street front
  const z = -91, stops = [-86, ...gaps.flatMap(([g, w]) => [g - w, g + w]), 70.5, 76.5, 97.5].sort((a, b) => a - b), bays = []; for (let i = 0; i < stops.length; i += 2) { const [a, b] = [stops[i], stops[i + 1]], n = Math.max(1, Math.round((b - a) / 2.9)); for (let k = 0; k < n; k++) bays.push([a + (b - a) * k / n, a + (b - a) * (k + 1) / n, k === n - 1]); }
  for (const [x, X, last] of bays) { if (last) M.box(X - 0.16, X + 0.16, LAWN - 0.3, 2.0, z - 0.17, z + 0.17, '#b09f82'); M.box(x, X, LAWN - 0.3, 0.55, z - 0.14, z + 0.14, '#b8ab94').box(x - 0.16, x + 0.16, LAWN - 0.3, 2.0, z - 0.17, z + 0.17, '#b09f82'); for (const y of [0.7, 1.75]) R.tube([[x, y, z, 0.022], [X, y, z, 0.022]], 4, '#3f6f55'); for (let k = 1; k < 16; k++) R.tube([[x + k * 0.181, 0.55, z, 0.01], [x + k * 0.181, 1.9, z, 0.01]], 3, '#3f6f55'); }
  // the main gate: two brick piers, a lintel board without writing, its leaves open
  for (const s of [-1, 1]) { M.box(s * 3.9 - 0.45, s * 3.9 + 0.45, LAWN - 0.2, 3.5, z - 0.45, z + 0.45, '#c39a58').box(s * 3.9 - 0.52, s * 3.9 + 0.52, 3.5, 3.66, z - 0.52, z + 0.52, '#cfc6b3'); for (let k = 0; k < 12; k++) R.tube([[s * 3.4, 0.1, z + 0.5 + k * 0.23, 0.014], [s * 3.4, 2.2, z + 0.5 + k * 0.23, 0.014]], 4, '#3f6f55'); for (const y of [0.15, 1.1, 2.15]) R.tube([[s * 3.4, y, z + 0.4, 0.025], [s * 3.4, y, z + 3.1, 0.025]], 4, '#3f6f55'); } M.box(-3.6, 3.6, 3.0, 3.45, z - 0.12, z + 0.12, '#7fa3a8', { bottom: true });
  const m = M.mesh(matt(S, 'gardenwall', { grain: 0.3, size: 5, stain: 0.18 }), { name: 'walls' }), r = R.mesh(matt(S, 'railing', { grain: 0.15, size: 1 }), { cast: false, name: 'railing' }); G.add(m, r); G.userData.solids = [m]; return G;
}
