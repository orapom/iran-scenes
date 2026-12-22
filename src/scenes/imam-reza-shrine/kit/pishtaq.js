// The tile sheet of a pishtaq, painted once per look and proportion, as the photos show the courts' iwans: a strapwork
// edge, a broad band where an inscription runs, a rosette strip, a long frieze panel over the arch, arabesque spandrels,
// a rope moulding round the arch, tall panels or slim niches up the sides, a pale stone dado.
// The inscription bands stay scrollwork until their texts are confirmed (project rule).
import { archPts, painter, persianArch, rectPts } from '../paint.js'; import { mats } from './mats.js';
import { SCROLL, scrolls } from './scrolls.js';
export const meta = {
  id: 'imam-reza-shrine/pishtaq-tile', name: { fa: 'کاشی پیش‌طاق', en: 'Pishtaq tilework' }, kind: 'material', place: 'imam-reza-shrine', made: 'code',
  sources: ['src/scenes/imam-reza-shrine/PLAN.md#iwans'],
};
export const PAL = {
  tile: { out: '#6f7da0', c: ['#e6e2d6', '#2c3a72', '#4b8fa6'], band: '#1f2d68', rim: '#e4e0d4', strip: '#8792ad', frieze: '#c9b477', span: '#2a3a7c', panel: ['#34557f', '#6f7da0', '#2c3c7c'], rope: '#3b9aa8', dado: '#cbb9ac' },
  gold: { out: '#8a97ae', c: ['#efeadd', '#2f3d78', '#5aa0b0'], band: '#5d6fa0', rim: '#efeadd', strip: '#7f8cab', frieze: '#31407c', span: '#4a4478', panel: ['#2c3568', '#8792ad', '#2c3568'], rope: '#d7a548', dado: '#d3c3b8', slim: true },
  abbasi: { out: '#a9adae', c: ['#ece6cf', '#4a6394', '#cfb35e'], band: '#b5ad86', rim: '#f0ead6', strip: '#6a83ab', frieze: '#5f7ba6', span: '#e2decb', panel: ['#44609a', '#bda75e', '#6f8fa8'], rope: '#d9c072', dado: '#c9b4a4' },
  mosaic: { out: '#3f7b8e', c: ['#eadfbf', '#1d3a78', '#d0a94c'], band: '#1a2f6c', rim: '#eadfbf', strip: '#b98f58', frieze: '#1f3f86', span: '#1f5f92', panel: ['#23507f', '#2b6680', '#23457c'], rope: '#2c94a4', dado: '#c9c2ae' },
  pale: { out: '#a3abb0', c: ['#f0ece0', '#33447c', '#4f93a2'], band: '#304384', rim: '#efebdf', strip: '#6f86a4', frieze: '#2f4580', span: '#5b6ea0', panel: ['#4a8494', '#9aa0a0', '#3f558c'], rope: '#4aa0a8', dado: '#d5d2ca' },
  brick: { out: '#6f7690', c: ['#efece4', '#2f3a5c', '#5f9aa2'], band: '#66758f', rim: '#f0ede4', strip: '#6b7391', frieze: '#46568c', span: '#5d5f8a', panel: ['#5d6a8c', '#5a7f96', '#5d6a8c'], rope: '#8fb0b4', dado: '#1f5148' },
};
export function sheet(K, look, I, { aw, sp, rise }) {
  const { w, h } = I, L = PAL[look] || PAL.tile;
  return K.frontFrom(() => {
    const H = w > 20 ? 1792 : 1536, p = painter(Math.round(H * w / h / 128) * 128, H, w, h, -w / 2, 91 + Math.round(w * 7)), b = w / 2, D = 1.4, m = Math.min(1.0, w * 0.062), frame = (i) => rectPts(-b + i, b - i, D, h - i), ring = (i, f, wd) => { f(frame(i)); p.stroke(frame(i + wd), L.rim, 0.07, 0.7); };
    p.fill(rectPts(-b, b, 0, h), L.out); ring(0, (q) => p.strap(q, { s: 0.2, bg: L.out, c1: L.c[0], c2: L.c[1], c3: L.c[2] }), 0.34);
    ring(0.38, (q) => p.arabesque(q, { bg: L.band, S: m * 0.62, style: 0, border: false }), m); ring(0.42 + m, (q) => p.strap(q, { s: 0.26, bg: L.strip, c1: L.c[0], c2: L.c[1], c3: L.c[2] }), 0.28);
    const i0 = 0.76 + m, x1 = b - i0, y1 = h - i0, ap = sp + rise, fh = Math.max(0.7, (y1 - ap) * 0.42); p.fill(frame(i0), L.strip);
    // the long frieze panel over the arch, in its own frame
    p.arabesque(rectPts(-x1 + 0.15, x1 - 0.15, y1 - fh, y1 - 0.12), { bg: L.frieze, S: fh * 0.5, style: 1, borderCol: L.rim, bw: 0.08 });
    // the spandrels
    const s1 = Math.min(x1 - 0.12, aw / 2 + Math.max(0.5, (x1 - aw / 2) * 0.35)), y2 = y1 - fh - 0.2; scrolls(p, -s1, s1, sp - 0.4, y2, { bg: L.span, seed: Math.round(w * 7 + h), ...(SCROLL[look] || SCROLL.tile) }); p.stroke(rectPts(-s1, s1, sp - 0.4, y2), L.rim, 0.07, 0.7);
    // the sides: framed panels one over the other, or slim dark niches between them (the gold iwans)
    const c = (aw / 2 + 0.3 + x1) / 2, hw = Math.max(0.3, (x1 - aw / 2 - 0.3) / 2 - 0.08); for (const s of [-1, 1]) for (let y = D + 0.15, j = 0; y < y1 - fh - 0.6; j++) { const slim = false, e = Math.min(y + (slim ? 3 : 2.2), y1 - fh - 0.2), q = rectPts(s * c - hw, s * c + hw, y, e - 0.12); if (Math.abs(s * c) + 0.1 < s1 && y > sp - 0.6) break; p.arabesque(q, { bg: L.panel[slim ? 1 : 0], v: 0, S: Math.min(0.5, hw), style: 0, borderCol: L.rim, bw: 0.05 }); const a = archPts(s * c - hw * 0.55, s * c + hw * 0.55, y + 0.15, e - 0.45 - hw * 0.5, 8, 0.2); if (slim) { p.fill(a, '#141a2c', 0.4, 0.3, 0.3); p.stroke(a, L.rim, 0.06, 0.7); } y = e; }
    // the gold iwans: four slim niches up each side, shorter the higher they stand (photo emam-reza-2020)
    if (L.slim) for (const s of [-1, 1]) for (const [f0, f1] of [[0.085, 0.315], [0.39, 0.6], [0.64, 0.775], [0.83, 0.92]]) { const x = s * b * 0.84, q = 0.3, y0 = f0 * h, y1 = f1 * h; p.fill(rectPts(x - q * 1.75, x + q * 1.75, y0 - 0.25, y1 + 0.25), L.out); p.stroke(rectPts(x - q * 1.75, x + q * 1.75, y0 - 0.25, y1 + 0.25), L.rim, 0.07, 0.7); const a = archPts(x - q, x + q, y0, y1 - q * 1.5, 8, 0.2); p.fill(a, '#1a2136', 0.3, 0.3, 0.2); p.stroke(a, L.c[2], 0.12, 0.8); p.stroke(a, L.rim, 0.05, 0.85); }
    const ar = persianArch(-aw / 2, aw / 2, 0, sp, rise); p.stroke(ar, L.rim, 0.78, 0.6); p.stroke(ar, L.rope, 0.6, 0.85); p.stroke(ar, L.rim, 0.14, 0.8);
    p.fill(rectPts(-b, b, 0, D), L.dado, 0, 0.35, 0.62); for (let x = -b; x < b; x += 1.1) p.stroke([[x, 0], [x, D]], '#9d8f86', 0.02, 0.5, true); p.stroke([[-b, D], [b, D]], L.rim, 0.1, 0.7, true); p.weather(-b, b, h, 2); return p;
  }, `iwan-${look}-${w}-${h}`);
}
export function build(ctx) { return sheet(mats(ctx), 'tile', { w: 14, h: 18 }, { aw: 9, sp: 9, rise: 4 }); }
