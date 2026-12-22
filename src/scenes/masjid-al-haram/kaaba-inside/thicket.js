// The ornament that stands where the kiswa names people (the dedication panel, the two fields at the curtain's foot): a
// thicket of scrolls as full as the writing beside it, so that from afar the piece has the same weight. Broad spirals in
// three rows turn against each other, a palmette at the heart of each, leaves in the gaps. It is no writing and has none of its letters.
import { Mesh, PlaneGeometry, MeshBasicMaterial, CanvasTexture } from 'three';
import { rng } from '../../../tex.js';
import { leafAt } from './scrolls.js';

export const meta = {
  id: 'masjid-al-haram/kiswa-thicket', name: { fa: 'اسلیمی پر به‌جای نام‌ها', en: 'Dense scrollwork in place of names' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 4.4, d: 0.01, h: 0.46 }, sources: ['places/masjid-al-haram/notes/kiswa2.md#ornament'], budget: { tris: 2 },
};
const T = Math.PI * 2;
// a tapering spiral stroke, thick outside and thin at its eye, ending in a bud
function spiral(g, x, y, r, a, dir, lw, turns = 1.25) {
  const N = 30, L = [], R = [];
  for (let i = 0; i <= N; i++) { const t = i / N, q = a + dir * t * turns * T, k = r * (1 - 0.76 * t), w = lw * (0.62 - 0.3 * t) * Math.min(1, t * 5 + 0.35), c = Math.cos(q), s = Math.sin(q); L.push([x + c * (k + w), y + s * (k + w)]); R.push([x + c * (k - w), y + s * (k - w)]); }
  g.beginPath(); [...L, ...R.reverse()].forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.fill();
  const q = a + dir * turns * T; g.beginPath(); g.arc(x + Math.cos(q) * r * 0.2, y + Math.sin(q) * r * 0.2, lw * 0.72, 0, T); g.fill();
}
// fills x, y, w, h with rows of scrolls, each turning against its neighbours; lw: the stroke's breadth (part of a row); round: the field ends in half circles
export function thicket(g, x, y, w, h, ink, { rows = 3, lw = 0.12, seed = 5, round = false } = {}) {
  const R = rng(seed); g.save(); g.translate(x, y); g.fillStyle = g.strokeStyle = ink; g.lineCap = 'round';
  const rh = h / rows, b = rh * lw, r = rh * 0.42, n = Math.max(2, Math.round(w / (rh * 1.02))), P = w / n, q = h / 2;
  const fits = (cx, cy) => cx >= r && cx <= w - r && (!round || Math.hypot(Math.max(0, q - cx, cx - w + q), cy - q) <= q - r * 0.8);   // whole scrolls only, inside the rounded ends
  for (let j = 0; j < rows; j++) for (let i = 0; i < n + (j % 2); i++) {
    const cx = (i + (j % 2 ? 0 : 0.5)) * P, cy = (j + 0.5) * rh, d = (i + j) % 2 ? 1 : -1, a = (d > 0 ? 0.2 : 2.9) + (R() - 0.5) * 0.5; if (!fits(cx, cy)) continue;
    spiral(g, cx, cy, r, a, d, b);
    // a three-leaved palmette at the heart of the scroll, leaves breaking from its back into the gaps
    for (const q of [-0.8, 0, 0.8]) leafAt(g, cx - Math.cos(a) * r * 0.1, cy, a + d * 2.2 + q, r * (q ? 0.42 : 0.56), b * 0.42, 0.1 * d);
    for (const q of [0.9, 2.45, 4.0, 5.5]) { const e = a + d * q, k = r * 0.93; leafAt(g, cx + Math.cos(e) * k, cy + Math.sin(e) * k, e + d * 0.9, rh * 0.24, b * 0.5, 0.2 * d); }
    // the stem to the next scroll
    if (!fits(cx + P, cy)) continue; g.lineWidth = b * 0.75; g.beginPath(); g.moveTo(cx + r * 0.72, cy + d * r * 0.66); g.quadraticCurveTo(cx + P * 0.5, cy + d * r * 1.12, cx + P - r * 0.72, cy + d * r * 0.66); g.stroke();
  }
  g.restore();
}
export function build() {
  const c = document.createElement('canvas'); c.width = 1536; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#08080a'; g.fillRect(0, 0, 1536, 160); thicket(g, 8, 6, 1520, 148, '#e2b659', { round: true });
  const m = new Mesh(new PlaneGeometry(4.4, 0.46), new MeshBasicMaterial({ map: new CanvasTexture(c) })); m.position.y = 1; return m;
}
