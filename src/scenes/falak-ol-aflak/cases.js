// The museum in the halls: glass show-cases on timber plinths with plain clay jars and bowls in them (types, not copies
// of any real piece), and benches of brick. Lit from inside.
import { Geo } from './geo.js';
import { S, G0 } from './plan.js';
import { F2 } from './rooms-plan.js';

import { show } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/cases', name: { fa: 'ویترین‌های موزه', en: 'Museum show-cases' }, kind: 'prop', place: 'falak-ol-aflak', made: 'code',
  size: { w: 1.4, d: 0.6, h: 1.9 }, sources: ['SOURCES.md (wm066, the halls as a museum)'], budget: { tris: 16000 },
};
const POTS = [[[0.05, 0], [0.11, 0.05], [0.14, 0.13], [0.1, 0.21], [0.05, 0.25], [0.07, 0.29]], [[0.04, 0], [0.07, 0.03], [0.13, 0.08], [0.17, 0.12], [0.16, 0.125]], [[0.06, 0], [0.09, 0.1], [0.1, 0.2], [0.07, 0.29], [0.035, 0.34], [0.04, 0.42], [0.06, 0.44]]];
// [drawing point, long side along 'x' or 'y', floor]
const AT = [
  ...[118, 157, 186.5, 215].flatMap((y) => [[320.5, y, 'y'], [372, y, 'y']]), ...[[330, 254], [366, 254], [330, 311], [366, 311], [330, 369], [366, 369]].map(([x, y]) => [x, y, 'y']),
  [417.5, 130, 'x'], [417.5, 158, 'y'], [417.5, 190, 'y'], [483, 164, 'x'], [464, 200, 'y'], [502, 200, 'y'], [548.5, 160, 'y'], [548.5, 180, 'y'], [605, 254, 'x'], [650, 254, 'x'], [615, 311.5, 'x'], [650, 311.5, 'x'], [615, 368, 'x'], [650, 368, 'x'],
  [418.5, 430, 'y'], [418.5, 455, 'y'], [464, 434, 'y'], [502, 434, 'y'], [548.5, 425, 'y'], [548.5, 445, 'y'], [600, 400, 'x'], [656, 400, 'x'], [656, 423, 'x'],
];
export function make() {
  const solid = new Geo(), glass = new Geo(); const u0 = () => [0, 0];
  AT.forEach(([x, y, ax], i) => {
    const [px, pz] = S(x, y), a = S(0, 0), b = ax === 'x' ? S(7, 0) : S(0, 7), R = { x: b[0] - a[0], y: 0, z: b[1] - a[1] }, F = { x: -R.z, y: 0, z: R.x }, U = { x: 0, y: 1, z: 0 };
    solid.setFrame({ x: px, y: G0 + F2, z: pz }, R, U, F); const c = (k) => (f) => [0.34, 0.22, 0.13].map((v) => v * k * (f === 't' ? 1.5 : f === 'f' ? 1 : 0.75));
    solid.box(-0.7, 0.7, 0, 0.8, -0.28, 0.28, 'flrb', u0, c(1)); solid.box(-0.73, 0.73, 0.8, 0.85, -0.31, 0.31, 'flrbt', u0, (f) => (f === 't' ? [0.95, 0.85, 0.68] : [0.3, 0.2, 0.12])); solid.box(-0.73, 0.73, 1.8, 1.88, -0.31, 0.31, 'flrbtd', u0, (f) => (f === 'd' ? [1.4, 1.25, 1.0] : [0.3, 0.2, 0.12]));
    for (const s of [-1, 1]) for (const t of [-1, 1]) solid.box(s * 0.715 - 0.012, s * 0.715 + 0.012, 0.85, 1.8, t * 0.295 - 0.012, t * 0.295 + 0.012, 'flrb', u0, () => [0.2, 0.14, 0.1]);
    glass.setFrame({ x: px, y: G0 + F2, z: pz }, R, U, F); glass.box(-0.71, 0.71, 0.85, 1.8, -0.29, 0.29, 'flrb', u0, () => [1, 1, 1]);
    for (let k = 0; k < 3; k++) {
      const P = POTS[(i + k) % 3], ox = (k - 1) * 0.42, tone = [[0.78, 0.5, 0.32], [0.62, 0.4, 0.28], [0.7, 0.62, 0.5]][(i * 2 + k) % 3], s = 0.85 + ((i * 7 + k * 5) % 10) / 25;
      solid.grid(12, P.length - 1, (u, v) => { const q = P[Math.round(v * (P.length - 1))], t = -u * 6.2832, cx = Math.cos(t), cz = Math.sin(t), X = ox + cx * q[0] * s, Z = cz * q[0] * s, l = 0.75 + 0.35 * (cz * 0.5 + 0.5); return { p: [px + R.x * X + F.x * Z, G0 + F2 + 0.85 + q[1] * s, pz + R.z * X + F.z * Z], n: [0, 1, 0], uv: [0, 0], c: tone.map((e) => e * l) }; });
    }
  });
  return { solid, glass };
}
// alone, for the part viewer
export function build() { return show(make()); }
