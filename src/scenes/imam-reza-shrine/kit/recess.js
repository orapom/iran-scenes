// The rear wall of the great tiled iwans, each court's its own: a marble dado, large panels of flowers round a big
// rosette on both sides of a framed door, a band above them, and over the band a window between tall panels
// (photos holy-shrine-of-imam-reza-mashad, mashhad-imam-reza-shrine-2020). The band is scrollwork: no text is confirmed.
import { Group, Mesh, PlaneGeometry } from 'three';
import { archPts, painter, persianArch, rectPts } from '../paint.js';
import { mats } from './mats.js';
import { deep, planarUV } from './geo.js';
import { PAL } from './pishtaq.js';
export const meta = {
  id: 'imam-reza-shrine/iwan-recess', name: { fa: 'دیوار پشت ایوان‌ها', en: 'Rear wall of the iwans' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans', 'places/imam-reza-shrine/SOURCES.md'],
};
// how each look differs: ground and flowers of the panels, how many stand on each side, what fills the upper storey
const KIND = {
  abbasi: { bg: '#2f4c92', fl: '#d9bd58', n: 1, up: 'window' }, tile: { bg: '#2b3f86', fl: '#58a3b4', n: 1, up: 'arches' },
  mosaic: { bg: '#1f4f8c', fl: '#d0a94c', n: 2, up: 'arches' }, brick: { bg: '#35507c', fl: '#a9bcc4', n: 2, up: 'rose' }, pale: { bg: '#3f5f96', fl: '#e6d9a8', n: 1, up: 'arches' },
};
// w x h metres, x from the middle; door: [width, spring] of its arch, or null
export function recessSheet(K, look, w, h, door) {
  const Q = KIND[look] || KIND.tile, L = PAL[look] || PAL.tile;
  return K.frontFrom(() => {
    const p = painter(1024, 1024, w, h, -w / 2, 211 + look.length), a = p.a, b = w / 2, D = 1.6, G = 0.3, mid = Math.max(D + 2, h * 0.56), bh = 0.8, d = door ? door[0] / 2 + 0.55 : 0;
    p.fill(rectPts(-b, b, 0, h), L.out, G);
    const rose = (x, y, R, col) => { for (const [n, q, r, c] of [[20, 0.88, 0.085, L.rope], [16, 0.7, 0.12, col], [12, 0.5, 0.1, L.panel[1]], [8, 0.3, 0.13, L.rim]]) for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2; a.fillStyle = c; a.beginPath(); a.ellipse(p.X(x + Math.cos(t) * R * q), p.Y(y + Math.sin(t) * R * q), R * r * p.P, R * r * 0.55 * p.P, -t, 0, 7); a.fill(); } a.fillStyle = L.rope; a.beginPath(); a.arc(p.X(x), p.Y(y), R * 0.16 * p.P, 0, 7); a.fill(); };
    const panel = (x0, x1, y0, y1) => { const q = rectPts(x0 + 0.12, x1 - 0.12, y0 + 0.12, y1 - 0.12), R = Math.min(x1 - x0, y1 - y0) * 0.5 - 0.3; p.arabesque(q, { bg: Q.bg, S: 0.6, style: 1, borderCol: L.rim, bw: 0.08, glow: G }); p.stroke(rectPts(x0, x1, y0, y1), L.rope, 0.1, 0.7); if (R < 0.4) return; const n = Math.max(1, Math.floor((y1 - y0) / (R * 2.3))); for (let i = 0; i < n; i++) rose((x0 + x1) / 2, y0 + (y1 - y0) * (i + 0.5) / n, R, Q.fl); };
    const niche = (x0, x1, y0, y1, dark) => { const m = (x0 + x1) / 2, aw = (x1 - x0) * 0.68, sp = y0 + (y1 - y0) * 0.5, q = persianArch(m - aw / 2, m + aw / 2, y0 + 0.2, sp, Math.min(aw * 0.5, y1 - sp - 0.3)); p.arabesque(rectPts(x0 + 0.08, x1 - 0.08, y0 + 0.08, y1 - 0.08), { bg: L.span, S: 0.5, style: 3, borderCol: L.rim, bw: 0.07, glow: G }); p.fill(q, dark ? '#1b2130' : '#b8b39c', dark ? 0.12 : 0.6, 0.4, 0.2); p.stroke(q, L.rope, 0.16, 0.85); p.stroke(q, L.rim, 0.05, 0.85); };
    // below: the big panels, the door in its own frame
    const n = door ? Q.n : Math.max(1, Math.round(w / 3.4)); for (const s of door ? [-1, 1] : [0]) for (let i = 0; i < n; i++) { const e = door ? b - d : w, x = door ? (s < 0 ? -b : d) : -b; panel(x + e * i / n, x + e * (i + 1) / n, D, mid); }
    if (door) { p.arabesque(rectPts(-d, d, 0, mid), { bg: L.span, S: 0.5, style: 3, borderCol: L.rim, bw: 0.1, glow: G }); const q = archPts(-door[0] / 2, door[0] / 2, 0, door[1], 10, 0.15); p.stroke(q, L.rim, 0.5, 0.7); p.stroke(q, L.rope, 0.32, 0.85); }
    p.arabesque(rectPts(-b, b, mid + 0.05, mid + bh), { bg: L.band, S: 0.5, style: 0, borderCol: L.rim, bw: 0.08, glow: G });
    // above: a window between tall panels, three arches, or one great rosette
    const y0 = mid + bh + 0.08, y1 = h - 0.05; if (y1 - y0 > 1.2) {
      if (!door) { const k = Math.max(1, Math.round(w / 2.6)); for (let i = 0; i < k; i++) niche(-b + w * i / k, -b + w * (i + 1) / k, y0, y1, false); }
      else if (Q.up === 'rose') { panel(-b * 0.4, b * 0.4, y0, y1); niche(-b, -b * 0.4, y0, y1, true); niche(b * 0.4, b, y0, y1, true); }
      else if (Q.up === 'window') { panel(-b, -b * 0.3, y0, y1); panel(b * 0.3, b, y0, y1); p.fill(rectPts(-b * 0.3, b * 0.3, y0, y1), L.strip, G); const q = rectPts(-b * 0.2, b * 0.2, y0 + 0.2, y1 - 0.3); p.fill(q, '#191c28', 0.15, 0.3, 0.2); p.stroke(q, '#6a4a30', 0.14, 0.8); p.stroke([[0, y0 + 0.2], [0, y1 - 0.3]], '#6a4a30', 0.08, 0.8, true); }
      else for (let i = 0; i < 3; i++) niche(-b + w * i / 3, -b + w * (i + 1) / 3, y0, y1, i === 1);
    }
    // the dado, except in the doorway's frame
    for (const [x0, x1] of door ? [[-b, -d], [d, b]] : [[-b, b]]) { p.fill(rectPts(x0, x1, 0, D), L.dado, 0.1, 0.35, 0.62); for (let x = x0; x < x1; x += 1.1) p.stroke([[x, 0], [x, D]], '#9d8f86', 0.02, 0.5, true); p.stroke([[x0, D], [x1, D]], L.rim, 0.1, 0.7, true); }
    return p;
  }, `recess-${look}-${w.toFixed(1)}-${h.toFixed(1)}-${door ? 1 : 0}`);
}
export function build(ctx) { const G = new Group(), g = deep(planarUV(new PlaneGeometry(9, 8.5).translate(0, 4.25, 0), -4.5, 9, 8.5), 0.55); G.add(new Mesh(g, recessSheet(mats(ctx), 'abbasi', 9, 8.5, [3.6, 3.4]))); G.name = meta.id; return G; }
