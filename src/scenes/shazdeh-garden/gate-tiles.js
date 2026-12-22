// The gatehouse's tilework (r69-r71, r74, r76, r78, r80, r85), drawn in code: small square tiles (7.5 cm) laid with brick into lozenge chains and
// stepped diamonds, chevrons in the blind arches with a cypress and a vase, rope bands round the arches, turquoise
// arabesque panels over the garden side's niches; and the lunette over the door with the garden's name. Two drawings, each
// half a front (the other half is the mirror image): `front` runs from the axis out, `garden` along the garden face from
// its end to the axis. Metres, 140 pixels each.
import { CanvasTexture, SRGBColorSpace, MirroredRepeatWrapping, RepeatWrapping } from 'three';
import { rng } from '../../tex.js';

const PX = 140, T = 0.075, K = { tq: '#2f9fa6', nv: '#1c2f55', wh: '#e8e2cf', bk: '#2c211a', ye: '#d9ae4a', br: '#c99a68' };
const HL = 4.95;
export const FRONT_W = 10.85, GARDEN = [3.05, 0.45, 1.91, 1.9, 1.91, 1.93, 1.35], GARDEN_W = GARDEN.reduce((a, b) => a + b, 0);

function board(w, seed) {
  const c = document.createElement('canvas'); c.width = Math.round(w * PX); c.height = Math.round(HL * PX); const g = c.getContext('2d'), r = rng(seed), H = c.height;
  // bricks first
  g.fillStyle = '#b0906e'; g.fillRect(0, 0, c.width, H);
  for (let y = 0, j = 0; y < HL; y += 0.0625, j++) for (let x = -(j % 2) * 0.11; x < w; x += 0.22) { const L = 0.86 + r() * 0.26; g.fillStyle = `rgb(${Math.round(212 * L)},${Math.round(176 * L)},${Math.round(136 * L)})`; g.fillRect(x * PX + 0.7, H - (y + 0.0625) * PX + 0.7, 0.22 * PX - 1.4, 0.0625 * PX - 1.4); }
  const X = (x) => x * PX, Y = (y) => H - y * PX;
  const sq = (x, y, col, s = T) => { const L = 0.86 + r() * 0.24; g.fillStyle = col; g.globalAlpha = 1; g.fillRect(X(x) + 0.6, Y(y + s) + 0.6, s * PX - 1.2, s * PX - 1.2); g.fillStyle = L > 1 ? 'rgba(255,255,255,.13)' : 'rgba(0,0,0,.13)'; g.fillRect(X(x) + 0.6, Y(y + s) + 0.6, s * PX - 1.2, s * PX - 1.2); };
  // cells of a rectangle, colour by fn(i from the middle, j from the foot)
  const cells = (x0, y0, w1, h1, fn, s = T) => { const n = Math.max(1, Math.round(w1 / s)), m = Math.round(h1 / s), sx = w1 / n; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const col = fn(i - (n - 1) / 2, j); if (col) sq(x0 + i * sx, y0 + j * s, col, s); } };
  const clip = (path, f) => { g.save(); g.beginPath(); path(); g.clip(); f(); g.restore(); };
  // stepped lozenges in a chain (the narrow panels), and a lattice of them (the dense ones)
  const chain = (p = 14, a = K.tq, b = K.bk, c1 = K.nv, c2 = K.wh) => (i, j) => { const d = Math.round(Math.abs(i) + Math.abs(((j + 1) % p) - p / 2)); return d === p / 2 ? b : d === p / 2 - 1 ? a : d === 0 ? c2 : d === 1 ? c1 : d === p / 2 - 3 && p > 10 ? K.ye : null; };
  const lattice = (p = 10, a = K.tq, b = K.bk) => (i, j) => { const u = Math.abs((((Math.round(i + 60)) % p) + p) % p - p / 2), v = Math.abs((j % p) - p / 2), d = u + v; return d === p / 2 ? b : d === p / 2 - 1 || d === p / 2 + 1 ? a : d <= 1 ? K.wh : d === 2 ? K.nv : null; };
  const chevron = (q = 5) => (i, j) => { const t = (j + Math.abs((((Math.round(i) + 60) % 12)) - 6)) % q; return t === 0 ? K.nv : t === 2 ? '#d8c49c' : t === 1 && (j + Math.round(i)) % 3 === 0 ? K.tq : null; };
  const rope = (cx, y0, sp, r0, r1, n = 30) => { const seg = (px, py, qx, qy, col) => { g.fillStyle = col; g.beginPath(); px.forEach((v, k) => (k ? g.lineTo(X(v), Y(py[k])) : g.moveTo(X(v), Y(py[k])))); g.closePath(); g.fill(); void qx; void qy; };
    g.fillStyle = '#caa06e'; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI, b = ((k + 0.55) / n) * Math.PI, sk = 0.09; seg([cx + Math.cos(a) * r0, cx + Math.cos(b) * r0, cx + Math.cos(b + sk) * r1, cx + Math.cos(a + sk) * r1], [sp + Math.sin(a) * r0, sp + Math.sin(b) * r0, sp + Math.sin(b + sk) * r1, sp + Math.sin(a + sk) * r1], 0, 0, k % 2 ? K.nv : K.tq); }
    for (const s of [1, -1]) for (let y = y0, k = 0; y < sp; y += 0.13, k++) seg([cx + s * r0, cx + s * r0, cx + s * r1, cx + s * r1], [y, y + 0.075, y + 0.075 + 0.07, y + 0.07], 0, 0, k % 2 ? K.nv : K.tq); };
  const line = (col, wd, pts, close) => { g.strokeStyle = col; g.lineWidth = wd * PX; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); if (close) g.closePath(); g.stroke(); };
  const band = (x0, y0, w1, h1) => cells(x0, y0, w1, h1, (i, j) => ((Math.round(i * 2) + j) % 2 ? K.tq : j % 4 === 1 ? K.wh : K.nv), 0.045);
  const cypress = (cx, y, h) => { g.fillStyle = K.nv; g.beginPath(); g.moveTo(X(cx), Y(y + h)); g.bezierCurveTo(X(cx + h * 0.22), Y(y + h * 0.5), X(cx + h * 0.16), Y(y + h * 0.18), X(cx), Y(y + h * 0.16)); g.bezierCurveTo(X(cx - h * 0.16), Y(y + h * 0.18), X(cx - h * 0.22), Y(y + h * 0.5), X(cx), Y(y + h)); g.fill();
    for (let k = 0; k < 8; k++) { const f = 0.24 + k * 0.085, q = 0.11 * h * Math.sin(Math.min(1, (1 - f) * 1.6) * 1.57) * 0.9; line(k % 2 ? K.tq : K.wh, 0.018, [[cx - q, y + h * (f + 0.05)], [cx, y + h * f], [cx + q, y + h * (f + 0.05)]]); } g.fillStyle = K.tq; g.beginPath(); g.moveTo(X(cx - 0.11), Y(y + h * 0.14)); g.lineTo(X(cx + 0.11), Y(y + h * 0.14)); g.lineTo(X(cx + 0.06), Y(y)); g.lineTo(X(cx - 0.06), Y(y)); g.fill(); };
  const arabesque = (x0, y0, w1, h1) => { g.fillStyle = '#d9bf90'; g.fillRect(X(x0), Y(y0 + h1), w1 * PX, h1 * PX); line(K.tq, 0.05, [[x0 + 0.03, y0 + 0.03], [x0 + w1 - 0.03, y0 + 0.03], [x0 + w1 - 0.03, y0 + h1 - 0.03], [x0 + 0.03, y0 + h1 - 0.03]], true); line(K.nv, 0.014, [[x0 + 0.08, y0 + 0.08], [x0 + w1 - 0.08, y0 + 0.08], [x0 + w1 - 0.08, y0 + h1 - 0.08], [x0 + 0.08, y0 + h1 - 0.08]], true);
    const cx = x0 + w1 / 2, cy = y0 + h1 / 2; for (const s of [1, -1]) for (const t of [1, -1]) { const a = []; for (let k = 0; k <= 30; k++) { const f = k / 30, th = f * 4.6, q = (1 - f * 0.72) * Math.min(w1, h1 * 1.3) * 0.24; a.push([cx + s * (w1 * 0.24 - Math.cos(th) * q), cy + t * (h1 * 0.2 + Math.sin(th) * q * 0.85 - 0.1)]); } line('#27808a', 0.036, a); line(K.tq, 0.02, a); }
    line(K.nv, 0.03, [[cx, y0 + 0.12], [cx, y0 + h1 - 0.12]]); g.fillStyle = K.nv; g.beginPath(); g.ellipse(X(cx), Y(cy), 0.075 * PX, 0.13 * PX, 0, 0, 6.28); g.fill(); g.fillStyle = K.ye; g.beginPath(); g.arc(X(cx), Y(cy), 0.035 * PX, 0, 6.28); g.fill(); };
  const tex = () => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = MirroredRepeatWrapping; t.wrapT = RepeatWrapping; t.repeat.set(1 / w, 1 / HL); t.anisotropy = 8; return t; };
  return { g, X, Y, cells, clip, chain, lattice, chevron, rope, line, band, cypress, arabesque, tex };
}
// the openings of the outer front, from the axis out (metres): used by the walls and by the drawing
export const F = { door: { c: 0, w: 2.1, y0: 0, top: 3.25 }, big: { c: 5.75, w: 3.3, y0: 0.3, top: 4.05 }, small: { c: 9.15, w: 1.15, y0: 0.55, top: 3.2 } };
export function frontTiles() {
  const B = board(FRONT_W, 71), { cells, chain, lattice, chevron, rope, band, clip, g, X, Y } = B;
  // the portal: lattice panels, the rope round the arch, a star-like mosaic in the spandrels, a border
  cells(0, 3.3, 2.5, 1.2, (i, j) => { const q = (Math.round(i + 40) % 6) + (j % 6) * 0; const d = Math.abs(q - 3) + Math.abs((j % 6) - 3); return d === 0 ? K.ye : d === 1 ? K.nv : d === 2 ? K.wh : d === 3 ? K.tq : null; });
  cells(1.68, 0.75, 0.82, 3.6, chain(14)); cells(1.68, 0.12, 0.82, 0.5, chain(6)); rope(0, 0, 2.2, 1.12, 1.55); band(2.56, 0, 0.14, 4.62); band(0, 4.5, 2.7, 0.13);
  // behind the twin columns, and their pedestals
  cells(2.8, 1.05, 1.15, 3.1, lattice(8)); cells(2.8, 4.2, 1.15, 0.42, chain(6)); cells(2.8, 0.1, 1.15, 0.85, chain(10));
  // the big blind arch: chevrons, a vase with a tall flower, a disc over it; its rope band and spandrels
  cells(4.05, 0.1, 3.45, 4.5, chevron(5)); rope(F.big.c, 0.3, F.big.top - F.big.w / 2, F.big.w / 2, F.big.w / 2 + 0.2, 34);
  clip(() => { const o = F.big, q = o.w / 2; g.arc(X(o.c), Y(o.top - q), q * PX, Math.PI, 0); g.lineTo(X(o.c + q), Y(o.y0)); g.lineTo(X(o.c - q), Y(o.y0)); }, () => { g.fillStyle = '#c69a69'; g.fillRect(X(4), 0, 4 * PX, 5 * PX); cells(4.05, 0.3, 3.45, 3.8, chevron(4)); g.fillStyle = '#d58f45'; g.beginPath(); g.arc(X(5.75), Y(3.2), 0.2 * PX, 0, 6.28); g.fill(); B.line(K.nv, 0.03, Array.from({ length: 20 }, (_, k) => [5.75 + Math.cos(k * 0.314) * 0.25, 3.2 + Math.sin(k * 0.314) * 0.25]), true); B.cypress(5.75, 0.9, 1.9); });
  cells(3.98, 0.1, 0.1, 4.5, (i, j) => (j % 2 ? K.nv : K.tq), 0.05); cells(7.5, 0.1, 0.1, 4.5, (i, j) => (j % 2 ? K.nv : K.tq), 0.05);
  // the end: lozenge bands, chevrons, the small niche with its cypress
  cells(7.68, 0.12, 0.6, 4.45, chain(10)); cells(10.15, 0.12, 0.6, 4.45, chain(10)); cells(8.35, 0.1, 1.72, 4.45, chevron(6)); rope(F.small.c, 0.55, F.small.top - F.small.w / 2, F.small.w / 2, F.small.w / 2 + 0.13, 20);
  clip(() => { const o = F.small, q = o.w / 2; g.arc(X(o.c), Y(o.top - q), q * PX, Math.PI, 0); g.lineTo(X(o.c + q), Y(o.y0)); g.lineTo(X(o.c - q), Y(o.y0)); }, () => { g.fillStyle = '#d3b78c'; g.fillRect(X(8), 0, 3 * PX, 5 * PX); B.cypress(F.small.c, 0.85, 1.9); });
  return B.tex();
}
export function gardenTiles() {
  const B = board(GARDEN_W, 72), { cells, chain, lattice, arabesque, band } = B; let s = 0;
  GARDEN.forEach((L, k) => {
    const x0 = s; s += L; if (k === 1) { cells(x0, 0, L, 4.6, chain(10)); return; }
    cells(x0, 0.03, L, 0.42, lattice(6));                                  // the plinth
    if (k === 6) { cells(x0, 4.05, L, 0.55, lattice(6)); cells(x0, 0.5, 0.26, 4.1, chain(8, K.tq, K.nv)); return; }
    const e = k === 0 ? 0.55 : 0.3; for (const x of [x0 + 0.02, x0 + L - e - 0.02]) cells(x, 0.5, e, 4.1, chain(k === 0 ? 10 : 12, K.tq, K.bk));   // the chains on the corners
    if (k === 5) { cells(x0 + 0.36, 3.65, L - 0.72, 0.95, chain(8)); band(x0 + 0.34, 0.5, 0.05, 4.1); band(x0 + L - 0.39, 0.5, 0.05, 4.1);
      B.g.fillStyle = '#d2b183'; B.g.fillRect(B.X(x0 + 0.46), B.Y(3.0), 1.0 * PX, 2.05 * PX); for (const c of [0.72, 1.21]) B.line(K.tq, 0.045, [[x0 + c - 0.2, 1.05], [x0 + c - 0.2, 2.45], [x0 + c - 0.1, 2.72], [x0 + c, 2.8], [x0 + c + 0.1, 2.72], [x0 + c + 0.2, 2.45], [x0 + c + 0.2, 1.05]], true); }
    else arabesque(x0 + e + 0.06, 3.3, L - 2 * e - 0.12, 1.3);
  });
  band(0, 4.68, GARDEN_W, 0.09); return B.tex();
}
// the lunette over the door: the garden's name and its number in the national register, as the photographs show them
export function lunette() {
  const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d');
  g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, 768, 384); g.strokeStyle = '#8a93b8'; g.lineWidth = 5; g.beginPath(); g.arc(384, 380, 362, Math.PI, 0); g.stroke(); g.fillStyle = '#26337e'; g.textAlign = 'center'; g.direction = 'rtl';
  g.font = '700 128px "Noto Nastaliq Urdu","IranNastaliq","Geeza Pro",Vazirmatn,serif'; g.textBaseline = 'middle'; g.fillText('باغ شاهزاده', 384, 210, 560); g.font = '600 38px "Geeza Pro",Vazirmatn,Tahoma,sans-serif'; g.fillText('ثبت تاریخی ۹۶۶', 384, 345, 330);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
// plain buff brickwork, 1.76 x 1 m a repeat
export function brickwork() {
  const c = document.createElement('canvas'); c.width = 704; c.height = 400; const g = c.getContext('2d'), r = rng(77); g.fillStyle = '#b89a7e'; g.fillRect(0, 0, 704, 400);
  for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const L = 0.88 + r() * 0.2, x = i * 88 + (j % 2) * 44; for (const o of [0, 704]) { g.fillStyle = `rgb(${Math.round(219 * L)},${Math.round(182 * L)},${Math.round(146 * L)})`; if (x + o < 704) g.fillRect(x + o + 1.5, j * 25 + 1.5, 85, 22); } }
  for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '90,64,44' : '240,214,180'},.06)`; g.beginPath(); g.ellipse(r() * 704, r() * 400, 10 + r() * 60, 6 + r() * 24, 0, 0, 6.28); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / 1.76, 1); t.anisotropy = 8; return t;
}
