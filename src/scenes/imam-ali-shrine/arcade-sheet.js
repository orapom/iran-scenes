// The painted tile of the courtyard: sheets shared by every bay. Read from the close photos (e05, e06, e13, c08 and
// full-size crops of a02, a07, n13 in SOURCES.md): haft-rang tile on a tan and ochre ground: white-ground arabesque in
// the spandrels with a yellow border round each arch, narrow panels of grey-blue knot-work between the bays (tall
// turquoise ones on the shrine's own faces, a07), a cobalt strip between the storeys and a broad cobalt band along the
// top (suras, HAYD p.3: the text is not confirmed, so the band carries scrolls and no letters), a marble dado.
// Inside the ground-storey iwans: white plaster with painted medallions (n13); in the galleries: ochre arabesque.
import { tilePainter, TILE } from '../../lib/shrine/tiles.js';
import { archPts } from '../../lib/shrine/arch.js';
import { ARC } from './plan.js';
import { shared } from './context.js';

export const SHEET_W = 5.25, SHEET_H = ARC.top;

export const meta = {
  id: 'imam-ali-shrine/arcade-tile', name: { fa: 'کاشی صحن', en: 'Courtyard arcade tile' },
  kind: 'material', place: 'imam-ali-shrine', made: 'code',
  sources: ['places/imam-ali-shrine/NOTES.md#materials', 'reference photos e05, e06, a02, a07, n13 (SOURCES.md)'],
};

const TAN = '#b99a5c', OCHRE = '#c4983e', CREAM = '#ded4b8', GREY = '#76837f';

// the painted front of a bay: x from 0 to SHEET_W (bay centre at SHEET_W / 2), y from 0 to SHEET_H
export function paintBay(px = 1024, block = false) {
  const W = SHEET_W, H = SHEET_H, cx = W / 2, L = ARC.low, U = ARC.up, pil = 0.34;
  const P = tilePainter({ W: px, H: Math.round(px * H / W), w: W, h: H, seed: block ? 57 : 41 }), { rect, field, border, fill } = P;
  fill(rect(0, 0, W, H), TAN);
  field(rect(0, ARC.dado, W, H), { ground: TAN, cols: [TILE.cobalt, TILE.white, TILE.green], stem: '#6d5a33', scale: 0.3, heart: TILE.red });
  // the marble dado, slab by slab
  for (let x = 0; x < W - 0.01; x += W / 5) { const v = 200 + Math.round(P.R() * 26); fill(rect(x + 0.006, 0, x + W / 5 - 0.006, ARC.dado - 0.03), `rgb(${v},${v - 4},${v - 14})`); }
  // the narrow panels between the bays (half at each edge, so neighbours make one)
  for (const x0 of [0, W - pil]) for (const [a, b] of [[ARC.dado + 0.05, ARC.band[0] - 0.12], [ARC.band[1] + 0.1, ARC.frieze[0] - 0.12]]) {
    fill(rect(x0, a - 0.05, x0 + pil, b + 0.05), OCHRE);
    const r = x0 ? rect(x0 + 0.05, a, W, b) : rect(0, a, pil - 0.05, b);
    if (block) { fill(r, '#2f8f96'); field(r, { ground: '#2f8f96', cols: ['#7fd0d0', TILE.white, TILE.cobalt], stem: '#1d5f6b', scale: 0.2 }); }
    else field(r, { ground: GREY, cols: [CREAM, TILE.cobalt, TILE.yellow], stem: CREAM, scale: 0.24 });
  }
  const storey = (o, y0, y1, ground, cols) => {
    const fw = W / 2 - pil - 0.04, F = rect(cx - fw, o.spring - 0.9, cx + fw, y1);
    field(rect(cx - fw, y0, cx + fw, y1), { ground: TAN, cols: [TILE.cobalt, CREAM, TILE.green], stem: '#5c4a2a', scale: 0.26 });
    field(F, { ground, cols, stem: block ? TILE.navy : TILE.cobalt, scale: 0.34, heart: TILE.red });
    for (const r of [rect(cx - fw, y0, cx - fw + 0.07, y1), rect(cx + fw - 0.07, y0, cx + fw, y1), rect(cx - fw, y1 - 0.07, cx + fw, y1)]) fill(r, OCHRE);
    // round the arch: a tan strip and a thin twisted edge
    const a = (g) => archPts(cx - o.w / 2 - g, cx + o.w / 2 + g, y0, o.spring, o.apex + g * 1.1, 14);
    P.outline(a(0.12), '#d7b765', 0.13); P.outline(a(0.05), TILE.navy, 0.03); P.outline(a(0.2), '#4d4a45', 0.025);
  };
  storey(L, ARC.dado, ARC.band[0] - 0.08, CREAM, [TILE.cobalt, TILE.turq, OCHRE, TILE.green]);
  storey(U, ARC.band[1], ARC.frieze[0] - 0.08, block ? '#a18f58' : CREAM, [TILE.cobalt, TILE.turq, OCHRE, TILE.green]);
  // the strip between the storeys
  field(rect(0, ARC.band[0], W, ARC.band[1]), { ground: '#2b3350', cols: [CREAM, OCHRE, TILE.turq], stem: CREAM, scale: 0.3 });
  fill(rect(0, ARC.band[0], W, ARC.band[0] + 0.05), OCHRE); fill(rect(0, ARC.band[1] - 0.05, W, ARC.band[1]), OCHRE);
  // the crowning band: cobalt with white scrolls, no letters; a tan coping
  field(rect(0, ARC.frieze[0], W, ARC.frieze[1]), { ground: '#262f63', cols: [TILE.white, TILE.white, TILE.turqL], stem: TILE.white, scale: 0.42, weight: 2.2 });
  fill(rect(0, ARC.frieze[0], W, ARC.frieze[0] + 0.07), OCHRE); fill(rect(0, ARC.frieze[1] - 0.07, W, ARC.frieze[1]), OCHRE);
  field(rect(0, ARC.frieze[1], W, H - 0.2), { ground: CREAM, cols: [TILE.cobalt, TILE.turq], stem: TILE.cobalt, scale: 0.2 });
  fill(rect(0, H - 0.2, W, H), '#a08a62');
  return P;
}

// the galleries' lining: ochre-ground arabesque, repeating every 2 m
export function paintNiche(px = 512) {
  const P = tilePainter({ W: px, H: px, w: 2, h: 2, seed: 77 });
  P.field(P.rect(0, 0, 2, 2), { ground: '#b98f3c', cols: [TILE.cobalt, CREAM, TILE.green, TILE.turq], stem: '#3b3a4a', scale: 0.4, heart: TILE.red });
  return P;
}
// the ground-storey iwans' lining: white plaster, thin dark ribs and grey-blue medallions, a white marble dado
export function paintPlaster(px = 512) {
  const P = tilePainter({ W: px, H: px, w: 1.9, h: 1.9, seed: 78 }), { g, X, Y } = P;
  P.fill(P.rect(0, 0, 1.9, 1.9), '#ddd8cb');
  g.strokeStyle = '#8d8a80'; g.lineWidth = 2; for (const x of [0.02, 1.88]) { g.beginPath(); g.moveTo(X(x), 0); g.lineTo(X(x), px); g.stroke(); }
  for (const [y, r] of [[1.0, 0.3], [0.15, 0.13], [1.75, 0.13]]) {
    g.save(); g.translate(X(0.95), Y(y)); g.fillStyle = '#5d6c70'; g.beginPath();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2, k = (0.82 + 0.18 * Math.cos(a * 8)) * X(r), px1 = Math.cos(a) * k * 0.8, py1 = Math.sin(a) * k * 1.15; i ? g.lineTo(px1, py1) : g.moveTo(px1, py1); }
    g.fill(); g.strokeStyle = '#e8e2d2'; g.lineWidth = 2; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.ellipse(X(r) * 0.4, 0, X(r) * 0.28, X(r) * 0.12, 0, 0, 7); g.stroke(); }
    g.fillStyle = '#b08a3c'; g.beginPath(); g.arc(0, 0, X(r) * 0.18, 0, 7); g.fill(); g.restore();
  }
  return P;
}
// a blind arched panel of the shrine's faces (a07, a11): a wide border, ochre scrolls, a vase and a medallion
export function paintPanel(px = 512) {
  const P = tilePainter({ W: px, H: Math.round(px * 1.15), w: 3.8, h: 4.4, seed: 79 }), { rect, field } = P;
  field(rect(0, 0, 3.8, 4.4), { ground: '#6a6282', cols: [CREAM, OCHRE, TILE.turq], stem: CREAM, scale: 0.26 });
  const inner = archPts(0.38, 3.42, 0.35, 2.5, 3.95, 12);
  field(rect(0.38, 0.35, 3.42, 3.95), { ground: '#a08a4c', cols: [TILE.navy, CREAM, TILE.green, TILE.turq], stem: TILE.navy, scale: 0.42, pts: inner, heart: TILE.red });
  P.outline(inner, CREAM, 0.07);
  for (const [y, r, c] of [[3.0, 0.36, TILE.cobalt], [1.9, 0.5, '#a8505a'], [1.05, 0.32, TILE.cobalt]]) { P.star(1.9, y, r, 8, c, CREAM); P.star(1.9, y, r * 0.55, 8, CREAM, OCHRE); }
  return P;
}

export function build(ctx) { return shared(ctx).M.bay; }

// the sheets, painted once per context, on first use
const CACHE = new WeakMap();
export function sharedFor(ctx) {
  let c = CACHE.get(ctx); if (c) return c;
  const phone = Math.min(innerWidth, innerHeight) < 600, memo = (f) => { let v; return () => (v ||= f()); };
  c = { bay: memo(() => paintBay(phone ? 512 : 1024)), block: memo(() => paintBay(phone ? 512 : 1024, true)), niche: memo(() => paintNiche(phone ? 256 : 512)), plaster: memo(() => paintPlaster(phone ? 256 : 512)), panel: memo(() => paintPanel(phone ? 256 : 512)) };
  CACHE.set(ctx, c);
  return c;
}
