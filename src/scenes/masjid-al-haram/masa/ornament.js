// The drawn ornament of the Mas'a, made in code on canvas when first needed (nothing loaded, no photo used): the coffered
// ceilings, the inner walls with their windows, the outside bay with its striped arch, the gilt grille of the
// balustrades. Shapes and colours from the photos named in notes/masa.md. No writing anywhere: bands stay plain.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter, RepeatWrapping } from 'three';

export const meta = {
  id: 'masjid-al-haram/masa-ornament', name: { fa: 'نقش‌های مسعی', en: "Ornament of the Mas'a" }, kind: 'material', place: 'masjid-al-haram', made: 'code',
  size: { w: 9, d: 1, h: 30 }, sources: ['places/masjid-al-haram/notes/masa.md#ornament'], budget: { tris: 0 },
};
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, srgb = true) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; return t; };

// a pointed arch's path (foot at y0, spring at ys, crown at yt), in canvas pixels (y down)
function arch(g, x, w, y0, ys, yt) {
  g.beginPath(); g.moveTo(x - w, y0); g.lineTo(x - w, ys);
  g.bezierCurveTo(x - w, ys - (ys - yt) * 0.62, x - w * 0.45, yt + (ys - yt) * 0.1, x, yt); g.bezierCurveTo(x + w * 0.45, yt + (ys - yt) * 0.1, x + w, ys - (ys - yt) * 0.62, x + w, ys); g.lineTo(x + w, y0); g.closePath();
}
// a trefoil niche head
function trefoil(g, x, w, y0, ys) {
  g.beginPath(); g.moveTo(x - w, y0); g.lineTo(x - w, ys); g.arc(x - w * 0.55, ys, w * 0.45, Math.PI, Math.PI * 1.75); g.arc(x, ys - w * 0.85, w * 0.5, Math.PI * 0.95, Math.PI * 2.05); g.arc(x + w * 0.55, ys, w * 0.45, Math.PI * 1.25, 0); g.lineTo(x + w, y0); g.closePath();
}
// the star grille of the windows inside the current clip
function grille(g, x0, y0, x1, y1, step, col, lw) {
  g.strokeStyle = col; g.lineWidth = lw;
  for (let y = y0; y < y1 + step; y += step) for (let x = x0; x < x1 + step; x += step) {
    g.beginPath(); for (let k = 0; k <= 6; k++) { const a = k * Math.PI / 3; g[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * step * 0.42, y + Math.sin(a) * step * 0.42); } g.stroke();
    g.beginPath(); g.moveTo(x + step * 0.42, y); g.lineTo(x + step, y); g.moveTo(x, y + step * 0.4); g.lineTo(x, y + step); g.stroke();
  }
}
function flower(g, x, y, r, col, n = 8) {
  g.strokeStyle = col; g.lineWidth = Math.max(1, r * 0.09);
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * 0.46, r * 0.17, a, 0, 7); g.stroke(); }
  g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
}

// the halls' ceiling: one bay (9 m along u) by the hall's width (16 m along v): coffers in moulded frames, a large panel
// with an arabesque in the middle, smaller ones with a rosette round the lamps' hooks (masa-01, masa-13)
export function ceiling() {
  const W = 768, H = 1360, [c, g] = canvas(W, H), k = W / 9;
  g.fillStyle = '#efe7d6'; g.fillRect(0, 0, W, H);
  const panel = (x0, y0, x1, y1, big) => {
    const f = (d, col) => { g.fillStyle = col; g.fillRect(x0 * k + d, y0 * k + d, (x1 - x0) * k - 2 * d, (y1 - y0) * k - 2 * d); };
    f(0, '#b9a98c'); f(5, '#f8f2e6'); f(14, '#cdbd9f'); f(18, '#e2b9a0'); f(29, '#f1e8d8'); f(33, '#b6a78d'); f(37, '#f4eee1');
    const cx = (x0 + x1) / 2 * k, cy = (y0 + y1) / 2 * k;
    if (big) { g.strokeStyle = '#c9a77c'; g.lineWidth = 3; g.strokeRect(cx - 1.2 * k, cy - 1.35 * k, 2.4 * k, 2.7 * k); flower(g, cx, cy, 78, '#c2a06f', 12); flower(g, cx, cy, 46, '#b98f5c', 8); for (const a of [-1, 1]) for (const b of [-1, 1]) flower(g, cx + a * 74, cy + b * 86, 24, '#cbae84', 6); }
    else { flower(g, cx, cy, 20, '#a8714f', 8); g.fillStyle = '#a8714f'; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill(); }
  };
  for (const [t0, t1, big] of [[0.3, 2.9, 0], [3.2, 5.6, 0], [5.9, 10.1, 1], [10.4, 12.8, 0], [13.1, 15.7, 0]]) {
    if (big) { panel(0.75, t0, 2.6, t1, 0); panel(2.85, t0, 6.15, t1, 1); panel(6.4, t0, 8.25, t1, 0); } else { panel(0.75, t0, 4.4, t1, 0); panel(4.6, t0, 8.25, t1, 0); }
  }
  return tex(c);
}
// the central lanes' ceiling: small coffers in pink and cream (masa-07, masa-28), 4.5 m square a sheet
export function stripCeiling() {
  const [c, g] = canvas(512, 512); g.fillStyle = '#f1e9da'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = i * 170.7, y = j * 170.7; for (const [d, col] of [[8, '#d9a78c'], [16, '#f5efe2'], [24, '#c9b596'], [28, '#f2ebdd'], [44, '#dfb49b'], [49, '#f4eee1']]) { g.fillStyle = col; g.fillRect(x + d, y + d, 170.7 - 2 * d, 170.7 - 2 * d); } if ((i + j) % 2 === 0) flower(g, x + 85, y + 85, 26, '#cba67d', 8); }
  return tex(c);
}

// an inner wall bay, 9 m by the storey (ceilings are 8 to 10 m up): colour, and a mask of the glass (daylight comes
// through it). kind 'g': tall trefoil windows in threes over the dark dado, a diaper of plaster above (masa-13);
// '1': one great pointed window in a honey stone frame (masa-01, masa-02)
export function wallBay(kind) {
  const W = 768, H = 768, [c, g] = canvas(W, H), [m, q] = canvas(W, H), kx = W / 9, ky = H / 9;
  const X = (a) => a * kx, Y = (b) => H - b * ky;
  g.fillStyle = '#e9e2d3'; g.fillRect(0, 0, W, H); q.fillStyle = '#000'; q.fillRect(0, 0, W, H);
  const diaper = (y0, y1) => { g.strokeStyle = '#cdbfa5'; g.lineWidth = 3; for (let x = 0; x < 9.4; x += 0.45) for (let y = y0; y < y1; y += 0.45) { g.beginPath(); g.moveTo(X(x), Y(y)); g.lineTo(X(x + 0.225), Y(y + 0.225)); g.lineTo(X(x), Y(y + 0.45)); g.lineTo(X(x - 0.225), Y(y + 0.225)); g.closePath(); g.stroke(); } };
  const glass = (path, x0, y0, x1, y1, step) => {
    path(g); g.fillStyle = '#23262a'; g.fill(); path(q); q.fillStyle = '#fff'; q.fill();
    for (const [z, col, lw] of [[q, '#000', 4.5], [g, '#15171a', 4.5]]) { z.save(); path(z); z.clip(); grille(z, x0, y0, x1, y1, step, col, lw); z.lineWidth = 9; z.strokeStyle = col; for (let i = 1; i < 3; i++) { const yy = y0 + (y1 - y0) * i / 3; z.beginPath(); z.moveTo(x0, yy); z.lineTo(x1, yy); z.stroke(); } path(z); z.lineWidth = 14; z.stroke(); z.restore(); }
  };
  if (kind === '1') {
    diaper(5.2, 8.9);
    for (const [w, col] of [[3.55, '#f3ede0'], [3.4, '#c79f62'], [2.95, '#a98148'], [2.86, '#ddb87d']]) { arch(g, X(4.5), w * kx, Y(0.7), Y(3.6), Y(7.6 + (w - 2.8) * 0.9)); g.fillStyle = col; g.fill(); }
    glass((z) => arch(z, X(4.5), 2.72 * kx, Y(0.9), Y(3.6), Y(7.5)), X(1.78), Y(7.5), X(7.22), Y(0.9), 40);
  } else {
    diaper(5.4, 8.0);
    for (const x of [2.1, 4.5, 6.9]) {
      g.fillStyle = '#f7f2e7'; trefoil(g, X(x), 1.02 * kx, Y(2.7), Y(6.0)); g.fill(); g.strokeStyle = '#c4b596'; g.lineWidth = 4; g.stroke();
      glass((z) => trefoil(z, X(x), 0.8 * kx, Y(2.8), Y(5.9)), X(x - 0.85), Y(7.3), X(x + 0.85), Y(2.8), 30);
      for (const s of [-1, 1]) { g.fillStyle = '#efe8d9'; g.fillRect(X(x + s * 1.12) - 9, Y(5.7), 18, Y(2.7) - Y(5.7)); g.fillStyle = '#cbbc9e'; g.fillRect(X(x + s * 1.12) - 15, Y(5.9), 30, 16); }
    }
  }
  // a frieze under the ceiling: gilt panels with dark rosettes
  g.fillStyle = '#f2ebdc'; g.fillRect(0, Y(8.95), W, Y(8.1) - Y(8.95)); g.fillStyle = '#2b2622'; g.fillRect(X(1), Y(8.78), X(7), Y(8.28) - Y(8.78)); g.fillStyle = '#d3b27c'; g.fillRect(X(1) + 5, Y(8.78) + 5, X(7) - 10, Y(8.28) - Y(8.78) - 10);
  for (let i = 0; i < 7; i++) { g.fillStyle = '#40322a'; g.beginPath(); g.arc(X(1.9 + i * 0.87), Y(8.53), 15, 0, 7); g.fill(); flower(g, X(1.9 + i * 0.87), Y(8.53), 11, '#c79f62', 6); }
  return { map: tex(c), mask: tex(m, false) };
}

// the outside: one bay of 9 m from the plaza to the parapet at 30 m (masa-25, masa-26): barred windows, trefoil niches, a
// great arch in grey and white voussoirs, a row of small windows; and the same with lit windows for the night
export function facade() {
  const W = 576, H = 1920, [c, g] = canvas(W, H), [m, q] = canvas(W, H), k = 64, X = (a) => a * k, Y = (b) => H - b * k;
  g.fillStyle = '#ddd6c7'; g.fillRect(0, 0, W, H); { const v = q.createLinearGradient(0, 0, 0, H); for (const [a, l] of [[0, 0.5], [0.22, 0.3], [0.53, 0.2], [0.56, 0.44], [0.75, 0.24], [1, 0.16]]) v.addColorStop(a, `rgb(${Math.round(225 * l)},${Math.round(216 * l)},${Math.round(196 * l)})`); q.fillStyle = v; q.fillRect(0, 0, W, H); }
  let seed = 7; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 30; y += 0.6) for (let x = 0; x < 10; x += 1.2) { g.fillStyle = `rgba(${r() < 0.5 ? '255,252,244' : '150,138,118'},${r() * 0.13})`; g.fillRect(X(x - (y % 1.2 ? 0.6 : 0)), Y(y + 0.6), X(1.2) - 1.5, k * 0.6 - 1.5); }
  const win = (path, x0, y0, x1, y1, step, glow) => {
    path(g); g.fillStyle = '#4b4a48'; g.fill(); path(q); q.fillStyle = glow; q.fill();
    for (const [z, col] of [[g, '#8a8069'], [q, '#1a1008']]) { z.save(); path(z); z.clip(); grille(z, x0, y0, x1, y1, step, col, 2.6); path(z); z.strokeStyle = col; z.lineWidth = 8; z.stroke(); z.restore(); }
  };
  g.fillStyle = '#5d5b59'; g.fillRect(0, Y(0.8), W, k);
  const rows = (y0, ys, w, xs, frame) => { for (const x of xs) { trefoil(g, X(x), (w + 0.16) * k, Y(y0 - 0.1), Y(ys)); g.fillStyle = frame; g.fill(); win((z) => trefoil(z, X(x), w * k, Y(y0), Y(ys - 0.05)), X(x - w), Y(ys + w * 1.5), X(x + w), Y(y0), 20, '#ffd596'); } };
  for (const x of [2.1, 4.5, 6.9]) { g.fillStyle = '#eee9de'; g.fillRect(X(x - 1), Y(4.9), X(2), Y(1) - Y(4.9)); win((z) => { z.beginPath(); z.rect(X(x - 0.8), Y(4.7), X(1.6), Y(1.2) - Y(4.7)); }, X(x - 0.8), Y(4.7), X(x + 0.8), Y(1.2), 22, '#ffc77c'); }
  rows(6.4, 9.2, 0.72, [2.1, 4.5, 6.9], '#f0ebe0');
  const band = (y0, y1, col, line) => { g.fillStyle = line; g.fillRect(0, Y(y1), W, Y(y0) - Y(y1)); g.fillStyle = col; g.fillRect(0, Y(y1) + 5, W, Y(y0) - Y(y1) - 10); };
  band(5.3, 5.8, '#efe9dc', '#a59a86'); band(11.3, 11.9, '#f0ebdf', '#a59a86');
  g.fillStyle = '#8c8f92'; g.fillRect(X(1.6), Y(12.9), X(5.8), k * 0.75); g.fillStyle = '#e7dfcf'; g.fillRect(X(1.6) + 7, Y(12.9) + 7, X(5.8) - 14, k * 0.75 - 14);
  // the great arch: a carved field, alternating voussoirs, the grille
  g.strokeStyle = '#c9bfa9'; g.lineWidth = 2; for (let x = 0; x < 9.5; x += 0.42) for (let y = 13.6; y < 22.3; y += 0.42) flower(g, X(x), Y(y), 9, '#c8bda5', 5);
  arch(g, X(4.5), 3.75 * k, Y(13.4), Y(17.6), Y(22.2)); g.fillStyle = '#f2ede2'; g.fill();
  g.save(); arch(g, X(4.5), 3.6 * k, Y(13.4), Y(17.6), Y(22)); g.clip();
  for (let i = -3; i < 22; i++) { const a0 = Math.PI * (1 + i / 18), a1 = Math.PI * (1 + (i + 1) / 18), R = 6 * k; g.fillStyle = i % 2 ? '#8b8e92' : '#efeae0'; g.beginPath(); g.moveTo(X(4.5), Y(17.2)); g.lineTo(X(4.5) + Math.cos(a0) * R, Y(17.2) + Math.sin(a0) * R); g.lineTo(X(4.5) + Math.cos(a1) * R, Y(17.2) + Math.sin(a1) * R); g.fill(); }
  g.fillStyle = '#e9e3d6'; g.fillRect(0, Y(17.2), W, k * 4); g.restore();
  arch(g, X(4.5), 2.8 * k, Y(13.4), Y(17.6), Y(21)); g.fillStyle = '#77736c'; g.fill();
  win((z) => arch(z, X(4.5), 2.6 * k, Y(13.7), Y(17.6), Y(20.7)), X(1.9), Y(20.7), X(7.1), Y(13.7), 30, '#ffdb9c');
  band(22.4, 23.4, '#efe9dc', '#9a907d');
  rows(24.4, 26.8, 0.7, [2.1, 4.5, 6.9], '#f2ede2'); band(28.6, 29.9, '#e6dfd0', '#a59a86');
  return { map: tex(c), mask: tex(m) };
}
// the gilt grille of the balustrades: dark metal scrolls with a gold rosette, 1.5 x 0.75 m (masa-28, masa-10)
export function grillePanel() {
  const [c, g] = canvas(512, 256); g.fillStyle = '#17191a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#3d4245'; g.lineWidth = 7;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 27, 0, 7); g.stroke(); }
  for (const x of [128, 384]) { flower(g, x, 128, 58, '#c8993f', 8); flower(g, x, 128, 30, '#e2bb62', 6); }
  g.strokeStyle = '#c8993f'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 248);
  return tex(c);
}
