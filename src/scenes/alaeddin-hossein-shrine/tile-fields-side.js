// A guard of small squares and rosettes, and a round spiral with flowers in its turns: used by the brick's and the rooms' sheets. (The side faces' own fields, drawn here until pass 29 after one
// evening photo of 2017, stand in side-motifs.js, side-bunch.js and sheet-side.js now.)
import { tilePainter, tileMaterial } from '../../lib/shrine/tiles.js';
import { shared } from './context.js';
import { flower } from './tile-fields.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tile-fields-side', name: { fa: 'حاشیه و پیچک کاشی', en: 'A guard and a scroll of tile' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  sources: ['reference photo c2017-4 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#sides'],
};
const unit = (P) => P.X(1) - P.X(0), IVORY = '#efe8dc', PLUM = '#3f4260';
// a round spiral with a dark edge, `s` which side it winds to; small flowers in its turns
export function spiral(P, x, y, r, a0, d, w = 0.022, col = IVORY, eye = '#a8606a', edge = PLUM) {
  const { g, X, Y } = P, u = unit(P); for (const k of [0, 1]) { g.strokeStyle = k ? col : edge; g.lineWidth = Math.max(0.8, w * 0.74 * u * (k ? 1 : 1.9)); g.lineCap = 'round'; g.beginPath(); for (let t = 0; t <= 1.001; t += 0.025) { const a = a0 + d * t * 10.5, q = r * (1 - 0.82 * t); g[t ? 'lineTo' : 'moveTo'](X(x + Math.cos(a) * q), Y(y + Math.sin(a) * q)); } g.stroke(); }
  flower(P, x, y, r * 0.24, 5, '#d8b8a8', eye); for (let i = 0; i < 5; i++) { const a = a0 + d * (i * 1.3 + 0.5), q = r * 1.12; g.fillStyle = col; g.beginPath(); g.ellipse(X(x + Math.cos(a) * q), Y(y + Math.sin(a) * q), r * 0.13 * u, r * 0.055 * u, -a + 0.6, 0, 7); g.fill(); }
}
// the lilac guard round every field: a chain of grey squares and small rosettes between two white lines
export function guard(P, x0, x1, y0, y1, w, o = {}) {
  const { g, X, Y } = P, u = unit(P), run = (a, b, c, d) => { const hz = Math.abs(c - a) > Math.abs(d - b), L = hz ? c - a : d - b, n = Math.max(1, Math.round(L / (w * 1.25))); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a + (c - a) * t, y = b + (d - b) * t; if (i % 2) flower(P, x, y, w * 0.33, 4, o.b ?? '#d8c2c4', o.c ?? '#5a5570'); else { g.fillStyle = o.a ?? '#6f7690'; g.fillRect(X(x) - w * 0.34 * u, Y(y) - w * 0.34 * u, w * 0.68 * u, w * 0.68 * u); } } };
  P.fill(P.rect(x0, y0, x1, y1), IVORY); P.fill(P.rect(x0 + 0.014, y0 + 0.014, x1 - 0.014, y1 - 0.014), o.ground ?? '#a498b0'); run(x0 + w / 2, y0, x0 + w / 2, y1); run(x1 - w / 2, y0, x1 - w / 2, y1); run(x0, y0 + w / 2, x1, y0 + w / 2); run(x0, y1 - w / 2, x1, y1 - w / 2);
  P.fill(P.rect(x0 + w - 0.014, y0 + w - 0.014, x1 - w + 0.014, y1 - w + 0.014), IVORY);
}
export function build(ctx) { const C = shared(ctx), P = tilePainter({ W: 512, H: 512, w: 2, h: 2, seed: 3 }); P.fill(P.rect(0, 0, 2, 2), PLUM); guard(P, 0.1, 1.9, 0.1, 1.9, 0.1); spiral(P, 1, 1, 0.5, 0, 1); return tileMaterial(C.S, P.texture(), null); }
