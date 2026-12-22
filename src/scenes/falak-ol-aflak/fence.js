// The fence at the park's edge below the castle (itto-ghaleye): low brick piers with a stone cap and a black lantern,
// and between them a wrought-iron railing with a row of rings under its top rail.
import { Vector3 } from 'three';
import { Geo } from './geo.js';
import { show } from './part.js';

export const meta = {
  id: 'falak-ol-aflak/fence', name: { fa: 'نردهٔ پارک', en: 'Park fence' }, kind: 'prop', place: 'falak-ol-aflak', made: 'code',
  size: { w: 68, d: 0.5, h: 2.2 }, sources: ['SOURCES.md (itto-ghaleye)'], budget: { tris: 9000 },
};
export function parkFence({ z, x0, x1, y, step = 3.1, gap = [-24, -19] }) {
  const iron = new Geo(), brick = new Geo(), glass = new Geo(), lamps = [], R = new Vector3(1, 0, 0), U = new Vector3(0, 1, 0), F = new Vector3(0, 0, 1);
  const uv = (f, x, yy, zz) => [(f === 'l' || f === 'r' ? zz : x) * 1.3, (yy + (f === 't' ? zz : 0)) * 1.1], uz = () => [0, 0], k = () => [0.07, 0.07, 0.08];
  let i = 0;
  for (let x = x0; x <= x1; x += step, i++) {
    const g = y(x, z); if (x > gap[0] + 1 && x < gap[1] - 1) continue;
    brick.setFrame(new Vector3(x, g, z), R, U, F);
    brick.box(-0.24, 0.24, -0.4, 0.82, -0.24, 0.24, 'flrb', uv, () => [1.0, 0.74, 0.52]); brick.box(-0.31, 0.31, 0.82, 0.92, -0.31, 0.31, 'flrbtd', uv, () => [1.1, 1.05, 0.98]);
    if (i % 2 === 0) {
      iron.setFrame(new Vector3(x, g + 0.92, z), R, U, F); const b = (w, a, c, col = k) => iron.box(-w, w, a, c, -w, w, 'flrbt', uz, col);
      b(0.09, 0, 0.06); b(0.035, 0.06, 0.3); b(0.07, 0.3, 0.34); glass.setFrame(new Vector3(x, g + 0.92, z), R, U, F); glass.box(-0.085, 0.085, 0.36, 0.62, -0.085, 0.085, 'flrb', uz, () => [1, 0.9, 0.7]); b(0.12, 0.62, 0.66); b(0.07, 0.66, 0.74); b(0.02, 0.74, 0.84);
      for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) iron.box(a * 0.095 - 0.012, a * 0.095 + 0.012, 0.34, 0.62, c * 0.095 - 0.012, c * 0.095 + 0.012, 'flrb', uz, k);
      lamps.push({ x, y: g + 1.42, z, I: 2.6, L: 4 });
    }
    if (x + step > x1 || (x > gap[0] - step && x < gap[1])) continue;
    iron.setFrame(new Vector3(x, g, z), R, U, F);
    iron.box(0.2, step - 0.2, 0.78, 0.82, -0.02, 0.02, 'fbtd', uz, k); iron.box(0.2, step - 0.2, 0.6, 0.625, -0.015, 0.015, 'fbtd', uz, k); iron.box(0.2, step - 0.2, 0.08, 0.11, -0.015, 0.015, 'fbtd', uz, k);
    const n = 18; for (let q = 1; q < n; q++) { const u = 0.24 + (step - 0.48) * q / n; iron.box(u - 0.009, u + 0.009, 0.1, 0.78, -0.009, 0.009, 'fb', uz, k); if (q % 2) { iron.box(u - 0.05, u + 0.05, 0.63, 0.65, -0.008, 0.008, 'f', uz, k); iron.box(u - 0.05, u + 0.05, 0.74, 0.76, -0.008, 0.008, 'f', uz, k); iron.box(u + 0.045, u + 0.06, 0.64, 0.76, -0.008, 0.008, 'f', uz, k); iron.box(u - 0.06, u - 0.045, 0.64, 0.76, -0.008, 0.008, 'f', uz, k); } }
  }
  return { iron, brick, glass, lamps };
}
// alone, for the part viewer
export function build() { return show(parkFence({ z: 0, x0: -10, x1: 10, y: () => 0 })); }
