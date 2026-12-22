// Doors and windows of the village, drawn into one sheet at start-up, front on, without their reveals (those are built):
// white metal windows, blue, brown and turquoise wooden ones, plank and lattice doors, iron doors, a shop front, a balcony
// rail. A second sheet marks the glass that glows at night. Drawn from the close-ups a-4, a-19, a-21, a-23, a-24, c25, c53.
import { CanvasTexture, SRGBColorSpace, NoColorSpace, ClampToEdgeWrapping, LinearMipmapLinearFilter, MeshStandardMaterial, Color } from 'three';
import { rng } from '../../tex.js';
import { patch, lampLit } from './mats.js';

export const CELL = { white: 0, blue: 1, wood: 2, teal: 3, small: 4, plank: 5, lattice: 6, iron: 7, tealdoor: 8, glassdoor: 9, shop: 10, rail: 11, dark: 12, curtain: 13, green: 14, stable: 15 };
export const DOORS = [5, 6, 7, 8, 9];
const CW = 192, CH = 256, COLS = 8, ROWS = 2;
export const cellUV = (k) => { const u = (k % COLS) / COLS, v = 1 - (Math.floor(k / COLS) + 1) / ROWS, a = 1.5 / (CW * COLS), b = 1.5 / (CH * ROWS); return [[u + a, v + b], [u + 1 / COLS - a, v + b], [u + 1 / COLS - a, v + 1 / ROWS - b], [u + a, v + 1 / ROWS - b]]; };

let mat = null;
export const sheet = () => openingsMaterial().map;
export function openingsMaterial() {
  if (mat) return mat;
  const W = CW * COLS, H = CH * ROWS, mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const c = mk(), g = c.getContext('2d'), e = mk(), q = e.getContext('2d'), r = rng(5401); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  const at = (k, f) => { g.save(); q.save(); for (const x of [g, q]) { x.beginPath(); x.rect((k % COLS) * CW, Math.floor(k / COLS) * CH, CW, CH); x.clip(); x.translate((k % COLS) * CW, Math.floor(k / COLS) * CH); } f(); g.restore(); q.restore(); };
  const glass = (x, y, w, h, curtain) => {
    const a = g.createLinearGradient(x, y, x + w * 0.6, y + h); a.addColorStop(0, '#5d6c78'); a.addColorStop(0.45, '#27313a'); a.addColorStop(1, '#12171c'); g.fillStyle = a; g.fillRect(x, y, w, h);
    if (curtain) { g.fillStyle = curtain; g.globalAlpha = 0.75; g.fillRect(x, y, w, h); g.globalAlpha = 1; for (let i = 0; i < w; i += 7) { g.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.2})`; g.fillRect(x + i, y, 3, h); } }
    const b = q.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, '#fff1d6'); b.addColorStop(1, '#c89a63'); q.fillStyle = b; q.fillRect(x, y, w, h); q.fillStyle = 'rgba(90,50,20,.45)'; q.fillRect(x, y, w * 0.16, h); q.fillRect(x + w * 0.86, y, w * 0.14, h);
  };
  const bar = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x, y, w > h ? w : 2, w > h ? 2 : h); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + (w > h ? 0 : w - 2), y + (w > h ? h - 2 : 0), w > h ? w : 2, w > h ? 2 : h); q.fillStyle = '#000'; q.fillRect(x, y, w, h); };
  const win = (k, col, nx, ny, top, curtain, f = 13) => at(k, () => { glass(0, 0, CW, CH, curtain); bar(col, 0, 0, f, CH); bar(col, CW - f, 0, f, CH); bar(col, 0, 0, CW, f); bar(col, 0, CH - f, CW, f); for (let i = 1; i < nx; i++) bar(col, CW * i / nx - f * 0.4, 0, f * 0.8, CH); if (top) bar(col, 0, CH * top, CW, f * 0.8); for (let i = 1; i < ny; i++) bar(col, 0, CH * (top + (1 - top) * i / ny), CW, f * 0.45); });
  const worn = (n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = r() < 0.5 ? `rgba(30,20,12,${a * r()})` : `rgba(235,215,185,${a * r() * 0.7})`; g.fillRect(r() * CW, r() * CH, 1 + r() * 2, 5 + r() * 40); } };
  const planks = (cols, n) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(i * CW / n, 0, CW / n, CH); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(i * CW / n, 0, 2.5, CH); } };
  win(CELL.white, '#dcdad3', 2, 1, 0.27); win(CELL.blue, '#3c78a6', 2, 3, 0.28); win(CELL.wood, '#6e4a2a', 3, 3, 0.3); win(CELL.teal, '#4f9a94', 2, 2, 0.3); win(CELL.small, '#5b4028', 2, 2, 0, null, 18);
  win(CELL.curtain, '#e3e0d8', 2, 1, 0.24, '#c9b48f'); win(CELL.green, '#3d6b4c', 2, 3, 0.28);
  at(CELL.plank, () => { planks(['#7d6246', '#8a6d4e', '#6f563d', '#947856'], 6); worn(130, 0.3); for (const y of [40, 128, 214]) { g.fillStyle = '#5b452f'; g.fillRect(0, y, CW, 15); for (let i = 0; i < 6; i++) { g.fillStyle = '#2a221b'; g.beginPath(); g.arc(16 + i * 32, y + 7, 3.4, 0, 7); g.fill(); } } });
  at(CELL.lattice, () => { planks(['#8b7556', '#7e694d'], 2); for (const x of [14, 108]) { g.fillStyle = '#1b1612'; g.fillRect(x, 20, 70, 130); g.strokeStyle = '#97805f'; g.lineWidth = 5; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(x + i * 11.7, 20); g.lineTo(x + i * 11.7, 150); g.stroke(); g.beginPath(); g.moveTo(x, 20 + i * 21.7); g.lineTo(x + 70, 20 + i * 21.7); g.stroke(); } g.strokeStyle = '#5d4a34'; g.lineWidth = 5; g.strokeRect(x + 6, 172, 58, 66); } worn(90, 0.25); bar('#6b563c', CW / 2 - 6, 0, 12, CH); });
  at(CELL.iron, () => { g.fillStyle = '#54697a'; g.fillRect(0, 0, CW, CH); for (const x of [12, 104]) { g.fillStyle = '#455868'; g.fillRect(x, 118, 76, 126); g.strokeStyle = '#73899a'; g.lineWidth = 4; g.strokeRect(x, 118, 76, 126); glass(x, 14, 76, 92); for (let i = 0; i < 4; i++) bar('#73899a', x + 8 + i * 19, 14, 4, 92); } bar('#3d4e5c', CW / 2 - 4, 0, 8, CH); worn(60, 0.25); });
  at(CELL.tealdoor, () => { planks(['#5aa69c', '#4f978f', '#66b1a5'], 5); worn(150, 0.34); for (const y of [30, 120, 214]) { g.fillStyle = '#3f837c'; g.fillRect(0, y, CW, 14); } });
  at(CELL.glassdoor, () => { g.fillStyle = '#8a4d22'; g.fillRect(0, 0, CW, CH); for (const x of [14, 104]) { for (let i = 0; i < 2; i++) glass(x + i * 38, 16, 32, 104); g.strokeStyle = '#643414'; g.lineWidth = 5; g.strokeRect(x, 136, 72, 46); g.strokeRect(x, 194, 72, 46); } g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(CW / 2 - 2, 0, 4, CH); worn(60, 0.2); });
  at(CELL.shop, () => { glass(0, 0, CW, CH); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) { g.fillStyle = `hsl(${r() * 48 + (r() < 0.2 ? 170 : 0)},${14 + r() * 34}%,${20 + r() * 34}%)`; const gh = 14 + r() * 20, gw = 9 + r() * 8; g.fillRect(8 + x * 20, 62 + y * 45 - gh, gw, gh); g.fillStyle = 'rgba(255,240,210,.25)'; g.fillRect(9 + x * 20, 62 + y * 45 - gh * 0.6, gw - 2, gh * 0.25); } g.fillStyle = '#6a5136'; for (let y = 0; y < 5; y++) g.fillRect(4, 62 + y * 45, CW - 8, 4); bar('#8a8c8c', 0, 0, 7, CH); bar('#8a8c8c', CW - 7, 0, 7, CH); bar('#8a8c8c', 0, 0, CW, 9); });
  at(CELL.dark, () => { const a = g.createLinearGradient(0, 0, 0, CH); a.addColorStop(0, '#080605'); a.addColorStop(1, '#2b221a'); g.fillStyle = a; g.fillRect(0, 0, CW, CH); });
  at(CELL.stable, () => { g.fillStyle = '#0c0907'; g.fillRect(0, 0, CW, CH); for (const y of [96, 140, 184, 228]) { g.fillStyle = '#a58c66'; g.fillRect(0, y, CW, 13); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, y + 9, CW, 4); } g.fillStyle = '#93794f'; g.fillRect(10, 70, 14, CH); });
  at(CELL.rail, () => { g.clearRect(0, 0, CW, CH); g.fillStyle = '#7b6447'; for (let i = 0; i < 9; i++) g.fillRect(4 + i * 22, 0, 9, CH); g.fillRect(0, 0, CW, 20); g.fillRect(0, CH - 34, CW, 18); });
  const tex = (cv, srgb) => { const t = new CanvasTexture(cv); t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };
  mat = new MeshStandardMaterial({ map: tex(c, true), emissiveMap: tex(e, true), emissive: new Color('#ffb870'), vertexColors: true, alphaTest: 0.5, roughness: 0.55, metalness: 0, side: 2 });
  // aLit: 0 dark, up to 1 warm, above 1 a cool white lamp
  patch(mat, { vHead: 'attribute float aLit; varying float vLit;', vMain: 'vLit = aLit;', fHead: 'varying float vLit;',
    emissive: 'totalEmissiveRadiance *= (vLit > 1.0 ? vLit - 1.0 : vLit) * uLamp * 1.9; if (vLit > 1.0) totalEmissiveRadiance = vec3(dot(totalEmissiveRadiance, vec3(0.4))) * vec3(0.85, 0.97, 1.15);' }, 'open');
  return lampLit(mat, 1.2);
}
