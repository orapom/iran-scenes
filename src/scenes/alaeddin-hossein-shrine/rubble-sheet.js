// Rough stone in uneven courses, as at the foot of the clock tower toward the court and of the brick building beside it (bl07, nd20, nd17: grey-buff stones of 0.2 to 0.55 m, no two courses alike, broad pale mortar).
import { rng } from '../../tex.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/rubble-sheet', name: { fa: 'سنگ لاشهٔ پای دیوار', en: 'Rough stone in uneven courses' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 2.4, d: 0, h: 2.4 },
  sources: ['reference photos bl07, nd20, nd17 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#the-clock-towers-base'], budget: { tris: 0, textures: 1 },
};
// one sheet 2.4 m square that repeats without a seam
export function rubbleSheet(px = 512, seed = 91) {
  const S = 2.4, [c, g] = canvas(px, px), R = rng(seed), u = px / S; g.fillStyle = '#b9b0a0'; g.fillRect(0, 0, px, px);
  for (let q = 0; q < 2600; q++) { g.fillStyle = R() < 0.5 ? 'rgba(90,80,66,0.16)' : 'rgba(240,232,214,0.16)'; g.fillRect(R() * px, R() * px, 1.5, 1.5); }
  const rows = []; let y = 0; while (y < S - 0.12) { let h = 0.16 + R() * 0.13; if (S - y - h < 0.16) h = S - y; rows.push([y, h]); y += h; }
  for (const [y0, h] of rows) { const cuts = [R() * 0.4]; while (cuts.at(-1) < cuts[0] + S - 0.62) cuts.push(cuts.at(-1) + 0.2 + R() * 0.34); cuts.push(cuts[0] + S);
    for (let i = 0; i + 1 < cuts.length; i++) { const a = cuts[i] + 0.011, b = cuts[i + 1] - 0.011, t = y0 + 0.01, d = y0 + h - 0.01, v = 0.8 + R() * 0.32, w = (R() - 0.5) * 20, J = Array.from({ length: 8 }, () => (R() - 0.5) * 0.022), spots = Array.from({ length: 34 }, () => [a + R() * (b - a), t + R() * (d - t), 0.008 + R() * 0.05, R()]);
      for (const o of [0, -S]) { if (b + o < 0 || a + o > S) continue; const X = (x) => (x + o) * u, Y = (q) => q * u, m = (a + b) / 2, n = (t + d) / 2; g.save(); g.beginPath(); g.moveTo(X(a + 0.02), Y(t + J[0])); g.lineTo(X(m), Y(t + J[1] * 0.6)); g.lineTo(X(b - 0.02), Y(t + J[2])); g.lineTo(X(b + J[3] * 0.4), Y(n)); g.lineTo(X(b - 0.015), Y(d + J[4])); g.lineTo(X(m), Y(d + J[5] * 0.6)); g.lineTo(X(a + 0.015), Y(d + J[6])); g.lineTo(X(a + J[7] * 0.4), Y(n)); g.closePath();
        g.fillStyle = `rgb(${[158 + w, 149 + w * 0.4, 134 - w * 0.5].map((k) => Math.round(k * v)).join(',')})`; g.fill(); g.clip(); for (const [x, q, r, k] of spots) { g.fillStyle = k < 0.5 ? 'rgba(62,54,44,0.13)' : 'rgba(236,228,210,0.13)'; g.beginPath(); g.ellipse(X(x), Y(q), r * u * 1.5, r * u, k * 3, 0, 7); g.fill(); }
        g.fillStyle = 'rgba(255,248,230,0.2)'; g.fillRect(X(a), Y(t), (b - a) * u, 0.016 * u); g.fillStyle = 'rgba(34,28,22,0.34)'; g.fillRect(X(a), Y(d) - 0.022 * u, (b - a) * u, 0.03 * u); g.restore(); } } }
  return tex(c);
}
export function build() { return rubbleSheet(); }
