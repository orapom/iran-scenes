// A pack donkey of the complete city, grey-brown with a pale belly and muzzle, dark mane and the dark cross on its shoulders; some with a
// cloth and two reed panniers. That donkeys carried the city's loads is an assumption; none is recorded for Bishapur.
import { herd, strap, pad } from './animal.js';
export const meta = {
  id: 'bishapur/city-donkey', name: { fa: 'خر بارکش', en: 'Pack donkey' },
  kind: 'animal', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/sculta/gen-animals.mjs',
  size: { w: 0.95, d: 1.7, h: 1.62 }, sources: ['places/bishapur/NOTES.md#people-and-animals'], budget: { tris: 7000 },
};
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BASE = [0.36, 0.315, 0.265], PALE = [0.66, 0.6, 0.52], DARK = [0.1, 0.082, 0.068], REED = [0.52, 0.43, 0.29], ROPE = [0.45, 0.37, 0.25];
export function paint(x, y, z) {
  let c = BASE; const X = Math.abs(x);
  if (z < 0.6) c = mix(c, PALE, sm(0.72, 0.56, y) * sm(0.42, 0.5, y) * sm(0.17, 0.1, X)); if (y < 0.46) c = mix(c, PALE, 0.35);
  if (z > 0.7) { c = mix(c, PALE, sm(1.12, 1.04, y - (z - 0.95) * 0.3) * sm(0.86, 0.95, z)); const e = Math.hypot(X - 0.07, y - 1.215, z - 0.835); c = mix(c, PALE, sm(0.05, 0.028, e)); c = mix(c, [0.03, 0.025, 0.02], sm(0.024, 0.018, e)); if (y < 1.0 && z > 1.02) c = mix(c, DARK, 0.4); }
  if (z > 0.38 && z < 0.78 && X < 0.032 && y > 1.02 + (z - 0.42) * 1.0) c = DARK;                                   // mane
  if (z < 0.35 && z > -0.56 && X < 0.03 && y > 0.9) c = mix(c, DARK, 0.75);                                          // the line down the back
  if (Math.abs(z - 0.27) < 0.025 && y > 0.75 && X > 0.03) c = mix(c, DARK, 0.7);                                      // and across the shoulders
  if (y > 1.34 && y > 1.5) c = mix(c, DARK, 0.7); if (z < -0.56 && y < 0.55) c = DARK; if (y < 0.052) c = [0.09, 0.08, 0.07];
  return c;
}
export function load(G, on, lv) {
  strap(G, 1.115, 0.925, 0.069, 0.083, 0.012, ROPE, -0.75); if (!lv) strap(G, 1.24, 0.765, 0.088, 0.13, 0.011, ROPE, 0.1);
  if (!on) return;
  pad(G, -0.4, 0.2, () => [0.78, 0.235, 0.265], 0.42, [0.33, 0.17, 0.12], [0.68, 0.57, 0.4]); strap(G, 0.77, -0.1, 0.243, 0.275, 0.025, ROPE, 0, 16);
  for (const s of [-1, 1]) {
    const R = [[0.17, 0.0], [0.2, 0.09], [0.215, 0.2], [0.225, 0.32], [0.235, 0.36]], n = lv ? 7 : 14;
    R.slice(1).forEach((q, i) => G.lathe(s * 0.41, -0.1, 0.6, [R[i], q], REED.map((v) => v * (i % 2 ? 0.95 : 0.72)), n)); G.lathe(s * 0.41, -0.1, 0.6, [[0.001, 0], [0.17, 0]], REED.map((v) => v * 0.5), n);
    G.lathe(s * 0.41, -0.1, 0.6, [[0.225, 0.33], [0.17, 0.42], [0.08, 0.47], [0.001, 0.48]], s > 0 ? [0.3, 0.31, 0.17] : [0.62, 0.47, 0.22], n);
    for (const z of [-0.25, 0.05]) G.box(Math.min(s * 0.22, s * 0.43), 0.94, z - 0.012, Math.max(s * 0.22, s * 0.43), 0.965, z + 0.012, ROPE, 'b');
  }
}
// it nods and looks aside, flicks its ears, switches its tail
const move = `float nk = smoothstep(0.42, 0.74, transformed.z) * smoothstep(0.7, 0.95, transformed.y), sd = transformed.x > 0.0 ? 1.0 : -1.0;
  if (transformed.y > 1.35 && transformed.z > 0.6) turnX(transformed, vec2(1.35, 0.71), smoothstep(1.35, 1.45, transformed.y) * (0.45 * gBell(fract(t * 0.13 + sd * 0.21) - 0.5, 0.035) - 0.3 * gBell(fract(t * 0.071 + sd * 0.1) - 0.5, 0.06)));
  if (nk > 0.0) { turnX(transformed, vec2(0.95, 0.42), -nk * (0.03 * sin(t * 0.6) + 0.17 * smoothstep(0.35, 0.9, sin(t * 0.19)))); turnY(transformed, 0.42, 0.17 * nk * sin(t * 0.23 + 0.7)); }
  if (transformed.z < -0.55 && transformed.y < 0.94) transformed.x += 0.24 * (0.94 - transformed.y) * sin(t * 3.1) * smoothstep(0.1, 0.8, sin(t * 0.47));`;
export const DONKEY = { near: 'donkey', far: 'donkeyFar', paint, load, move, foot: [0.75, 1.9] };
export function build() { return herd(DONKEY, [[-0.8, 0, 0, 0, 1, 1], [0.8, 0, 0, 0.3, 0.96, 0, 0.9]]); }
