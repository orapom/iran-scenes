// A one-humped pack camel, 1.85 m at the shoulder, 2.1 m at the hump: sandy, with darker wool on the hump, the crown and down the
// throat. Coats: sand, brown, pale.
import { cap } from './equine.js';
import { animalAlone } from './herd.js';
export const meta = {
  id: 'shared/camel', name: { fa: 'شتر یک‌کوهان بارکش', en: 'Pack camel (one-humped)' },
  kind: 'animal', place: 'shared', made: 'code', generator: 'src/lib/animals/sculpt/gen.mjs',
  size: { w: 3.35, d: 3.0, h: 2.35 }, sources: ['src/lib/animals/README.md', 'src/lib/animals/SOURCES.md'], budget: { tris: 22000 },
};
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const BASE = [0.45, 0.3, 0.17], WOOL = [0.2, 0.115, 0.06], PALE = [0.6, 0.45, 0.3], DARK = [0.06, 0.04, 0.03];
const paint = (m) => (x, y, z) => { const c = hair(x, y, z); return y < 0.035 ? c : cap(c.map((v, i) => v * m[i])); };   // (the soles keep their own colour)
function hair(x0, y, z) {
  const x = Math.abs(x0); let c = BASE;
  if (z < 0.65) { c = mix(c, WOOL, sm(1.74, 2.0, y) * 0.85); c = mix(c, PALE, sm(1.22, 1.02, y) * sm(0.8, 0.95, y) * 0.55 * sm(0.26, 0.12, x)); }
  if (z > 0.7) { const u = 1.25 + Math.max(0, z - 1.0) * 1.05; c = mix(c, WOOL, sm(0.05, -0.08, y - u) * sm(1.5, 1.4, z) * 0.8); }
  if (y > 2.17 && z < 1.6 && z > 1.4 && x < 0.075) c = mix(c, WOOL, 0.8); if (y > 2.2 && x > 0.08) c = mix(c, WOOL, 0.35);
  if (z > 1.78) c = mix(c, PALE, sm(1.78, 1.88, z) * 0.7); if (z > 1.93 && y > 2.03) c = mix(c, DARK, 0.4);
  c = mix(c, PALE, 0.5 * sm(0.055, 0.03, Math.hypot(x - 0.08, y - 2.122, z - 1.655)));
  if (y < 0.7) c = mix(c, PALE, 0.35 * sm(0.7, 0.4, y)); if (y < 0.035) c = mix(c, DARK, 0.6);
  if (Math.hypot(y - 0.765, z - 0.48) < 0.07 || (y < 1.05 && y > 0.94 && z > 0.3 && z < 0.56 && x < 0.1)) c = mix(c, DARK, 0.45);   // the bare pads of knee and breast
  if (z < -0.76 && y < 1.0 && x < 0.07) c = WOOL; return c;
}
export const CAMEL = {
  mesh: 'camel', paint, foot: [1.2, 2.5], load: 'bales', usual: { bales: 4, sacks: 3, blankets: 1 }, loads: ['bales', 'sacks', 'blankets', 'saddle', 'none'],
  rig: { fore: { y: 1.2, z: 0.42, knee: [0.765, 0.43] }, hind: { y: 1.2, z: -0.45, knee: [0.82, -0.58] }, in: 0.05, reach: 0.26, blend: 0.3, knee: 0.05, fold: 0.62, swing: 0.3, order: 0.45,   // (it paces: the legs of one side go almost together)
    neck: { c: [1.42, 0.62], poll: [2.1, 1.51], head: { p: [2.08, 1.52], n: [0.82, 0.572], w: 0.09 }, under: 0, tack: 1.25, pose: { level: [0.5, 0.2], low: [1.1, 0.5] }, low: 0.02, nod: 0.03, graze: 0.03, look: 0.13 }, ear: { y: 2.2, z: 1.46, amp: 0.35 }, tail: { z: -0.74, y: 1.5, sway: 0.13 }, bob: 0.014, roll: 0.022,
    eye: { p: [0.084, 2.122, 1.657], r: 0.0195 }, stride: 4 * 1.2 * Math.sin(0.3) },
  coats: { sand: [1, 1, 1], brown: [0.62, 0.52, 0.45], pale: [1.45, 1.55, 1.7] }, weights: { sand: 5, brown: 3, pale: 1 },
  back: { y: 1.38, a: 0.29, h: 0.34, z0: -0.52, z1: 0.42, side: 0.52, hump: { z: -0.07, w: 0.3, h: 0.36 } }, collar: { nose: [2.085, 1.8, 0.25, 0.12], cheek: [2.11, 1.55, 0.1, 0.17] },
};
export const build = (ctx) => animalAlone('camel', meta.id, ctx);
