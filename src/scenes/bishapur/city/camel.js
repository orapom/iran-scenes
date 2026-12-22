// A one-humped camel of the complete city, sandy with darker wool on the hump, crown and throat; some carry two bales under a striped cloth.
// One-humped camels appear in Persia from the Sasanian period (Encyclopaedia Iranica, "Camel"); that some stood in this square is an assumption.
import { herd, strap, pad } from './animal.js';
export const meta = {
  id: 'bishapur/city-camel', name: { fa: 'شتر یک‌کوهان بارکش', en: 'Pack camel (one-humped)' },
  kind: 'animal', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/sculta/gen-animals.mjs',
  size: { w: 1.5, d: 3.0, h: 2.28 }, sources: ['places/bishapur/NOTES.md#people-and-animals'], budget: { tris: 8000 },
};
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BASE = [0.55, 0.41, 0.265], WOOL = [0.33, 0.215, 0.125], PALE = [0.66, 0.53, 0.38], ROPE = [0.42, 0.34, 0.23], BALE = [0.6, 0.53, 0.4];
export function paint(x, y, z) {
  let c = BASE; const X = Math.abs(x);
  if (z < 0.6) { c = mix(c, WOOL, sm(1.72, 1.98, y) * 0.9); c = mix(c, PALE, sm(1.2, 1.04, y) * sm(0.85, 1.0, y) * 0.6); }
  if (z > 0.75) { const u = 1.24 + Math.max(0, z - 1.05) * 1.1; c = mix(c, WOOL, sm(0.03, -0.08, y - u) * (z < 1.45 ? 0.75 : 0)); }
  if (z > 1.38 && y > 2.17 && z < 1.62) c = mix(c, WOOL, 0.85); if (z > 1.8) c = mix(c, PALE, 0.5);
  c = mix(c, [0.03, 0.022, 0.018], sm(0.032, 0.022, Math.hypot(X - 0.087, y - 2.135, z - 1.68)));
  if (y < 0.03) c = mix(c, WOOL, 0.6); if (z < -0.8 && y < 0.95) c = WOOL; if (Math.abs(y - 0.8) < 0.05 && z > 0.3 && z < 0.7) c = mix(c, WOOL, 0.35);
  return c;
}
export function load(G, on, lv) {
  strap(G, 2.075, 1.8, 0.083, 0.088, 0.013, ROPE, -0.2); if (!lv) strap(G, 2.1, 1.53, 0.102, 0.14, 0.013, ROPE, 0.25);
  if (!on) return;
  // the bales: long sacks, one each side, lashed together across the hump over a striped cloth
  pad(G, -0.5, 0.36, (z) => { const h = Math.exp(-(((z + 0.06) / 0.3) ** 2)); return [1.36, 0.315 - 0.02 * h, 0.36 + 0.375 * h]; }, 0.36, [0.19, 0.205, 0.245], [0.62, 0.52, 0.36], lv ? 5 : 12, lv ? 6 : 14);
  const n = lv ? 7 : 18, m = lv ? 4 : 14; for (const s of [-1, 1]) {
    const pt = (i, j) => { const u = Math.sin((i / m - 0.5) * Math.PI), r = 0.235 * Math.pow(1 - Math.min(1, Math.abs(u)) ** 4, 0.4) * (1 - (Math.abs(Math.abs(u) - 0.36) < 0.12 && !lv ? 0.1 : 0)), t = j / n * 6.2832; return [s * 0.5 + r * 0.82 * Math.cos(t), 1.36 + r * 1.2 * Math.sin(t) - 0.03 * (1 - u * u), -0.07 + u * 0.56]; };
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const t = (j + 0.5) / n * 6.2832, u = (i + 0.5) / m * 2 - 1; G.quad(pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j), [Math.cos(t), Math.sin(t), u * 0.4], BALE.map((v) => v * (s > 0 ? 1 : 0.86) * (0.93 + 0.07 * Math.sin(i * 1.9 + s)))); }
    if (!lv) for (const z of [-0.3, 0.17]) { G.frame(0, 0, 0, 0); for (let j = 0; j < 12; j++) { const a = j / 12 * 6.2832, b = (j + 1) / 12 * 6.2832, P = (t, e) => [s * 0.5 + 0.2 * Math.cos(t), 1.34 + 0.29 * Math.sin(t), z + e]; G.quad(P(a, -0.014), P(b, -0.014), P(b, 0.014), P(a, 0.014), [Math.cos((a + b) / 2), Math.sin((a + b) / 2), 0], ROPE); } }
  }
  for (const z of [-0.3, 0.17]) for (const s of [-1, 1]) G.quad([0, 2.0 - (z > 0 ? 0.13 : 0.12), z - 0.015], [s * 0.42, 1.6, z - 0.015], [s * 0.42, 1.6, z + 0.015], [0, 2.0 - (z > 0 ? 0.13 : 0.12), z + 0.015], [s * 0.6, 1, 0], ROPE);
}
// it looks about slowly, chews, swings its tail
const move = `float nk = smoothstep(0.66, 1.5, transformed.z), lk = sin(t * 0.21) + 0.6 * sin(t * 0.37 + 1.3);
  if (transformed.z > 1.62) transformed.x += 0.012 * smoothstep(2.09, 2.02, transformed.y) * sin(t * 4.4) * smoothstep(-0.1, 0.4, sin(t * 0.31));
  if (nk > 0.0) { turnX(transformed, vec2(1.42, 0.66), 0.045 * nk * sin(t * 0.27 + 2.0)); turnY(transformed, 0.66, 0.16 * nk * nk * lk); }
  if (transformed.z < -0.76 && transformed.y < 1.52) transformed.x += 0.13 * (1.5 - transformed.y) * sin(t * 1.5) * smoothstep(0.0, 0.7, sin(t * 0.43));`;
export const CAMEL = { near: 'camel', far: 'camelFar', paint, load, move, foot: [1.1, 2.9] };
export function build() { return herd(CAMEL, [[-1.2, 0, 0, 0, 1, 1], [1.2, 0, 0, 0.2, 0.97, 0, 0.88]]); }
