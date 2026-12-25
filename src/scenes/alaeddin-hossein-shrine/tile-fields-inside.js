// The tile inside the side iwans and their upper galleries (photo c2017-4 at 8320 px, bl18), field by field, darker and bluer than the
// faces outside. The iwan's back wall: iwan-wall.js; its vault: iwan-vault.js; its arch's underside: iwan-jamb.js. The galleries: dark panels
// of golden scrolls round a turquoise medallion, rows of white dots along the edges, a green field with a golden drop over the door.
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, shamsa, shamsaPts } from '../../lib/shrine/ornament.js';
import { arch } from './kit.js';
import { shared } from './context.js';
import { spiral } from './tile-fields-side.js';
import { draw } from '../../lib/script/ink.js';
import SALAM from './letters/salam-door.js';
import { nameLines } from './medallions.js';
import { canvas, tex } from './sheets.js';
import { tileMaterial } from '../../lib/shrine/tiles.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tile-fields-inside', name: { fa: 'کاشی درون ایوان‌ها و غرفه‌های کناری', en: 'Tile inside the side iwans and galleries' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 3.36, d: 0.02, h: 3.92 },
  sources: ['reference photos c2017-4, bl18 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#sides'],
  budget: { tris: 0, textures: 6 },
};
const GOLD = '#d9b050', IV = '#e8e4d8', path = (P, L) => { P.g.beginPath(); L.forEach(([x, y], i) => P.g[i ? 'lineTo' : 'moveTo'](P.X(x), P.Y(y))); P.g.closePath(); };
const stroke = (P, L, w, col, dash) => { const { g, X, Y } = P, u = X(1) - X(0); g.save(); g.strokeStyle = col; g.lineWidth = Math.max(0.8, w * u); g.lineJoin = 'round'; if (dash) { g.lineCap = 'round'; g.setLineDash([0.01, dash * u]); } g.beginPath(); L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); g.restore(); };
// the greeting in that panel, one line of ochre nastaliq drawn stroke by stroke after the original (4996-1 of the shrine's channel; letters/salam-door.draw, read back blind), cut out so that the panel's flowers stand between
// the letters; WORDS metres. On the east face only: the other iwan's panel has the same words in another drawing (336-1).
export const WORDS = [3.5, 0.35];
export function iwanWords(k = 1) { const W = Math.round(4096 * Math.max(0.5, k)), H = Math.round(W / 10), [c, g] = canvas(W, H), T = nameLines(SALAM), l = T.LINES['salam-door']; draw(g, T, 'salam-door', 0, 0, W, H, { ink: '#f6dfb2' }); void l; const t = tex(c, false); t.anisotropy = 8; return t; }
export const GAL = { w: 3.36, h: 3.92, y0: 6.2, door: { w: 1.24, spring: 1.62, apex: 2.12 } };
export function galleryBack(k = 1) {
  const { w, h, door } = GAL, P = tilePainter({ W: Math.round(700 * k), H: Math.round(816 * k), w, h, seed: 84 }), R = P.rect, c = w / 2; arab(P, R(0, 0, w, h), { ground: '#2f525c', line: '#6a8c8c', cols: ['#c8c4a8', '#8a7440', '#4a7a8c'], rep: 0.5, weight: 0.8, grid: false });
  for (const s of [-1, 1]) { const x0 = c + s * 0.72, x1 = c + s * (w / 2), a = Math.min(x0, x1), b = Math.max(x0, x1), m = (a + b) / 2, r = R(a, 0, b, 2.75); P.fill(r, '#17171f'); P.g.save(); P.g.beginPath(); P.g.rect(P.X(a), P.Y(2.75), P.X(b) - P.X(a), P.Y(0) - P.Y(2.75)); P.g.clip(); arab(P, r, { ground: '#1b1c28', line: '#6a5430', cols: ['#8a6a38', '#50586a', '#7a4a38'], rep: 0.34, weight: 0.8, grid: false });
    for (const [dx, y, q, t] of [[0.22, 0.3, 0.17, 1], [0.24, 0.85, 0.16, 4], [0.24, 1.75, 0.17, 1], [0.22, 2.3, 0.17, 4], [0.08, 2.62, 0.1, 2], [0.08, 0.06, 0.09, 5]]) for (const e of [-1, 1]) spiral(P, m + e * dx, y, q, e > 0 ? t : Math.PI - t, e * (t % 2 ? 1 : -1), 0.024, '#b98d4c', '#a8503a', '#2a1c14'); shamsa(P, m, 1.3, 0.2, 0.42, { ground: '#4f8a88', line: '#d8d4b8', cols: [GOLD, '#a8503a'], edge: '#c8a050', n: 8, rep: 0.24, w: 0.018 }); P.g.restore(); stroke(P, [[x0, 0], [x0, 2.75]], 0.028, IV, 0.055); stroke(P, [[a, 2.75], [b, 2.75]], 0.022, IV, 0.055); }
  const tym = arch({ x: c, w: 1.4, y0: 0, spring: 1.75, apex: 2.95 }, 12); P.fill(R(0, 0, w, h), '#3d6a72', tym); arab(P, R(0, 0, w, h), { ground: '#3d6a72', line: '#8fb4ac', cols: ['#e8e4d8', GOLD, '#4a8a9c'], rep: 0.5, weight: 0.8, pts: tym, grid: false }); const drop = shamsaPts(c, 2.45, 0.1, 0.2, 6); P.fill(R(0, 0, w, h), '#b88a34', drop); P.outline(drop, '#f0e8c8', 0.014); stroke(P, tym, 0.028, IV, 0.055);
  for (const s of [-1, 1]) { shamsa(P, c + s * 0.62, 3.0, 0.13, 0.13, { ground: '#d8d4b8', line: '#7a5a78', edge: '#2a4a54', n: 6, rep: 0.14, w: 0.012 }); stroke(P, [[c + s * 1.62, 3.25], [c + s * 0.95, 2.95], [c + s * 0.4, 3.35], [c, 3.0]], 0.024, IV, 0.055); } P.fill(R(0, 0, w, h), '#c9a868', arch({ x: c, w: door.w + 0.2, y0: 0, spring: door.spring, apex: door.apex + 0.12 }, 12)); return tex(P.cv, false);
}
export function galleryVault(k = 1) { const S = Math.round(420 * k), P = tilePainter({ W: S, H: S, w: 1.2, h: 1.2, seed: 85 }), R = P.rect; arab(P, R(0, 0, 1.2, 1.2), { ground: '#1e2230', line: '#7a6a48', line2: '#3a4a5c', cols: ['#a88a50', '#8a4a38', '#5a7a80'], rep: 0.6, weight: 1.0, grid: false }); stroke(P, [[0, 0.3], [0.3, 0.6], [0.6, 0.3], [0.9, 0.6], [1.2, 0.3]], 0.02, IV, 0.05); return P.texture(true); }
export function build(ctx) { const C = shared(ctx); return tileMaterial(C.S, galleryBack(), null); }
