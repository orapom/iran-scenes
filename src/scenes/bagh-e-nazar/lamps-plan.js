// Points along the paths at an even step, each with the way across (for lamps, benches and bins).
import { PATHS } from './layout.js';
export { PATHS };
export function resampleLine(line, step, from = step * 0.45) {
  const out = []; let next = from, done = 0;
  for (let i = 0; i + 1 < line.length; i++) { const [a, b] = [line[i], line[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; while (next < done + L) { const t = next - done; out.push([a[0] + dx * t, a[1] + dz * t, -dz, dx]); next += step; } done += L; }
  return out;
}
