// The backs of the library's books (photos ap-library, ap-manuscripts): sets of one height and colour beside odd volumes, some
// leaning into a gap, white shelf-marks near the foot. Four shelves of 1.1 m on one sheet, 0.3 m high each.
import { CanvasTexture, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { roomLight } from './room-kit.js';
import { canvas } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/books-sheet', name: { fa: 'عطف کتاب‌ها', en: 'The backs of the books' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.1, d: 0, h: 1.2 }, sources: ['reference photos ap-library, ap-manuscripts (SOURCES.md)'], budget: { tris: 12, textures: 1 },
};
const COLS = ['#2f5d8a', '#2c6a4a', '#d9d3c1', '#8a3a30', '#c9b27a', '#1f3f6a', '#4f8a92', '#e4dfd0', '#3c3a40', '#7c8f52', '#a8823c', '#5b2f3a', '#b9c4c2', '#22485a'];
let KEPT = null;
export function booksSheet() {
  if (KEPT) return KEPT; const W = 1024, H = 1024, row = 256, [c, g] = canvas(W, H), R = rng(61); g.fillStyle = '#1a1410'; g.fillRect(0, 0, W, H);
  const book = (w, h, col, set) => { g.fillStyle = col; g.fillRect(0, -h, w, h); const s = g.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(0,0,0,0.42)'); s.addColorStop(0.3, 'rgba(255,255,255,0.14)'); s.addColorStop(0.7, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.5)'); g.fillStyle = s; g.fillRect(0, -h, w, h); g.fillStyle = set ? 'rgba(236,214,150,0.8)' : 'rgba(240,234,214,0.55)'; g.fillRect(w * 0.18, -h * 0.9, w * 0.64, 3); g.fillRect(w * 0.18, -h * 0.68, w * 0.64, 3); if (w > 15) for (let i = 0; i < 3; i++) g.fillRect(w * (0.28 + i * 0.16), -h * 0.86, w * 0.07, h * (0.1 + R() * 0.06)); g.fillStyle = '#e9e7de'; g.fillRect(1, -h * 0.2 - 8, w - 2, 25); g.fillStyle = 'rgba(60,60,60,0.6)'; g.fillRect(w * 0.25, -h * 0.2, w * 0.5, 2); g.fillRect(w * 0.25, -h * 0.2 + 7, w * 0.4, 2); };
  for (let r = 0; r < 4; r++) { let x = 2; const y = (r + 1) * row; while (x < W - 14) { const set = R() < 0.4, n = set ? 4 + Math.floor(R() * 7) : 1 + Math.floor(R() * 3), h0 = 138 + R() * 98, w0 = 13 + R() * 21, col = COLS[Math.floor(R() * COLS.length)];
      for (let i = 0; i < n && x < W - 14; i++) { const w = set ? w0 : 11 + R() * 26, h = Math.min(244, set ? h0 : h0 + (R() - 0.5) * 62); g.save(); g.beginPath(); g.rect(0, y - row, W, row); g.clip(); g.translate(x, y); book(w, h, set ? col : COLS[Math.floor(R() * COLS.length)], set); g.restore(); x += w + 0.7; }
      if (R() < 0.34 && x < W - 90) { const a = 0.1 + R() * 0.16, w = 14 + R() * 16, h = 160 + R() * 55; g.save(); g.beginPath(); g.rect(0, y - row, W, row); g.clip(); g.translate(x + h * Math.sin(a) * 0.02, y); g.translate(h * Math.sin(a), 0); g.rotate(-a); g.translate(-0, 0); g.translate(-0, 0); book(w, h, COLS[Math.floor(R() * COLS.length)], false); g.restore(); x += h * Math.sin(a) + w * Math.cos(a) + 2 + (R() < 0.4 ? 24 : 0); } } }
  KEPT = new CanvasTexture(c); KEPT.colorSpace = SRGBColorSpace; KEPT.wrapS = KEPT.wrapT = 1000; KEPT.anisotropy = 8; return KEPT;
}
export function build(ctx) { void shared; return roomLight(ctx, { box: [-3, 3, 0, 3, -3, 3], amb: 0.7 }).mat(booksSheet()); }
