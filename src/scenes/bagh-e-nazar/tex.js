// The drawn textures, no photo anywhere: the three slab patterns (one slab each: lines cut into pale concrete), bark by species,
// brick, tiles and cobbles. Each is grey about its middle (the vertex colour or the shader gives the hue) so it serves as relief too.
import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping, SRGBColorSpace } from 'three';
import { rng } from '../../tex.js';

const cv = (w, h, fill) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = fill; g.fillRect(0, 0, w, h); return [c, g]; };
const done = (c, srgb = true) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; return t; };
const speck = (g, r, w, h, n, a = 0.1) => { for (let i = 0; i < n; i++) { const L = r() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${L},${L},${L},${a * r()})`; const s = 0.6 + r() * 2.2; g.fillRect(r() * w, r() * h, s, s); } };

// one 0.5 m slab; the joint round it is part of the picture
export function slab(kind) {
  const N = 256, [c, g] = cv(N, N, '#cfcfcf'), r = rng(kind.length * 31), T = Math.PI * 2; speck(g, r, N, N, 5200, 0.16);
  const cut = (w, f) => { for (const [dx, s, a] of [[1.4, '255,255,255', 0.35], [0, '86,82,74', 0.42]]) { g.save(); g.translate(dx, dx); g.strokeStyle = `rgba(${s},${a})`; g.lineWidth = w; f(); g.restore(); } };
  const line = (...p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x * N, y * N) : g.moveTo(x * N, y * N))); g.stroke(); };
  if (kind === 'fan') {
    // four slabs of 0.4 m make one circle: a quarter of six rings on each, small square setts in the corner left over (commons-04, -05); drawn at 0.8 m
    const M = N * 2, [d, q] = cv(M, M, '#cfcfcf'), R = 0.49 * M; speck(q, r, M, M, 9000, 0.16);
    const arcs = () => { for (let k = 1; k <= 6; k++) { const R1 = R * k / 6, R0 = R * (k - 1) / 6, n = [6, 14, 22, 28, 34, 40][k - 1]; q.beginPath(); q.arc(M / 2, M / 2, R1, 0, T); q.stroke(); for (let i = 0; i < n; i++) { const a = (i + (k % 2) * 0.5) / n * T, e = a + 0.1 * (1 - k / 9); q.beginPath(); q.moveTo(M / 2 + Math.cos(a) * R0, M / 2 + Math.sin(a) * R0); q.lineTo(M / 2 + Math.cos(e) * R1, M / 2 + Math.sin(e) * R1); q.stroke(); } } };
    const setts = () => { q.save(); q.beginPath(); q.rect(0, 0, M, M); q.arc(M / 2, M / 2, R, 0, T, true); q.clip('evenodd'); for (let k = 0; k <= 5; k++) for (const e of [k * 0.037 * M, M - k * 0.037 * M]) { q.beginPath(); q.moveTo(e, 0); q.lineTo(e, M); q.moveTo(0, e); q.lineTo(M, e); q.stroke(); } q.restore(); };
    for (const [o, c, w] of [[1.5, 'rgba(255,255,255,.25)', 3], [0, 'rgba(67,63,56,.54)', 3.6]]) { q.save(); q.translate(o, o); q.strokeStyle = c; q.lineWidth = w; arcs(); setts(); q.restore(); }
    // the joints between the slabs, 6 mm, dark and a little uneven
    for (const e of [0, M / 2, M]) for (let i = 0; i < 32; i++) { q.fillStyle = `rgba(45,40,34,${(0.44 + 0.3 * r()).toFixed(2)})`; const w = 3.4 + r() * 2, o = (r() - 0.5) * 1.6; q.fillRect(e - w / 2 + o, i * M / 32, w, M / 32 + 1); q.fillRect(i * M / 32, e - w / 2 + o, M / 32 + 1, w); }
    return done(d);
  } else if (kind === 'strap') {
    // two octagons and squares across a slab
    const q = 0.147; cut(4, () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i / 2, y = j / 2, h = 0.5; line([x + q, y], [x + h - q, y], [x + h, y + q], [x + h, y + h - q], [x + h - q, y + h], [x + q, y + h], [x, y + h - q], [x, y + q], [x + q, y]); } });
    g.globalAlpha = 0.5; cut(1.6, () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse((i / 2 + 0.25) * N, (j / 2 + 0.25) * N, 0.15 * N, 0.045 * N, k * T / 8, 0, T); g.stroke(); } }); g.globalAlpha = 1;
  } else {
    // a moulded square: a sunk field with clipped corners, a line from each corner of it to the slab's
    const a = 0.13, b = 0.27; cut(3.6, () => { line([b, a], [1 - b, a], [1 - a, b], [1 - a, 1 - b], [1 - b, 1 - a], [b, 1 - a], [a, 1 - b], [a, b], [b, a]); for (const [x, y, X, Y] of [[a, b, 0, b - 0.09], [b, a, b - 0.09, 0], [1 - b, a, 1 - b + 0.09, 0], [1 - a, b, 1, b - 0.09], [1 - a, 1 - b, 1, 1 - b + 0.09], [1 - b, 1 - a, 1 - b + 0.09, 1], [b, 1 - a, b - 0.09, 1], [a, 1 - b, 0, 1 - b + 0.09]]) line([x, y], [X, Y]); });
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0.2 * N, 0.2 * N, 0.6 * N, 0.6 * N);
  }
  g.strokeStyle = `rgba(84,78,68,${kind === 'square' ? 0.2 : 0.45})`; g.lineWidth = 3; g.strokeRect(0, 0, N, N); return done(c);
}
// bark, 1 across the trunk by about 1 m up, as heights first (so that it serves as relief too), then as colour: orange (smooth grey-brown, shallow cracks, pale blots), cypress (long
// fibrous strips), pine (plates between deep furrows), eucalyptus (pale, peeling in sheets), palm (fibres), broadleaf (net of ridges)
export function bark(kind) {
  const W = 256, H = 512, r = rng(kind.length * 77 + 5), P = { orange: [[118, 109, 96], 150, 1.6, 70, 5], cypress: [[112, 98, 84], 420, 2.4, 190, 4], pine: [[114, 104, 94], 150, 2.2, 70, 5], eucalyptus: [[172, 158, 140], 46, 9, 200, 10], broadleaf: [[104, 94, 80], 260, 4, 84, 12], palm: [[176, 166, 150], 160, 1.6, 120, 4], oldorange: [[126, 118, 104], 70, 1.4, 46, 16] }[kind], [c, g] = cv(W, H, '#8c8c8c');
  const wrap = (f, m) => { for (const o of [-W, 0, W]) for (const q of [-H, 0, H]) { g.save(); g.translate(o, q); f(m); g.restore(); } }, blot = (x, y, a, b, col) => wrap(() => { const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, col); G.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.translate(x, y); g.scale(a, b); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); });
  for (let i = 0; i < 60; i++) { const L = r() < 0.5 ? 0 : 255; blot(r() * W, r() * H, 14 + r() * 40, 20 + r() * 70, `rgba(${L},${L},${L},${(0.1 + 0.14 * r()).toFixed(2)})`); }
  // pine: long upright plates, ragged at their ends, some flaked paler, between dark furrows that run into each other
  if (kind === 'pine') { g.fillStyle = 'rgba(30,24,19,.8)'; g.fillRect(0, 0, W, H); for (let c = 0; c < 8; c++) for (let y = -r() * 60; y < H; ) { const l = 70 + r() * 110, x = (c + 0.5) * W / 8 + (r() - 0.5) * 9, w = W / 16 - 1 + r() * 4, n = 9, L = 112 + Math.floor(r() * 62), e = Array.from({ length: n + 1 }, () => [r() * 5, r() * 5]); for (const [k, v] of [[1, L], [0.6, L + 22 * r()]]) wrap(() => { g.fillStyle = `rgba(${v | 0},${v | 0},${v | 0},${k === 1 ? 1 : 0.5})`; g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, h = w * k * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.1 - 0.05)))); g[i ? 'lineTo' : 'moveTo'](x - h + e[i][0] + 3 * Math.sin((y + t * l) * 0.03), y + l * (0.5 + (t - 0.5) * k)); } for (let i = n; i >= 0; i--) { const t = i / n, h = w * k * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, Math.max(0, t * 1.1 - 0.05)))); g.lineTo(x + h - e[i][1] + 3 * Math.sin((y + t * l) * 0.03), y + l * (0.5 + (t - 0.5) * k)); } g.fill(); }); y += l * (0.86 + 0.16 * r()); } }
  for (let i = 0; i < P[1]; i++) { const x = r() * W, y = r() * H, l = P[3] * (0.5 + r()), d = r() < 0.6, w = P[2] * (0.4 + r() * 0.8), b1 = (r() - 0.5) * P[4] * 2, b2 = (r() - 0.5) * P[4] * 2; const deep = kind === 'palm' ? 0.3 + r() * 0.45 : 0.07 + r() * 0.13; g.strokeStyle = d ? `rgba(18,14,10,${deep.toFixed(2)})` : `rgba(240,232,216,${(0.12 + r() * 0.26).toFixed(2)})`; g.lineCap = 'round'; wrap(() => { for (const f of kind === 'palm' || !d ? [1] : [2.6, 1.5, 0.7]) { g.lineWidth = w * f; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + b1, y + l * 0.33, x + b2, y + l * 0.66, x + (b1 + b2) / 2, y + l); g.stroke(); } }); }
  if (kind === 'orange' || kind === 'broadleaf') for (let i = 0; i < 46; i++) blot(r() * W, r() * H, 5 + r() * 13, 5 + r() * 18, `rgba(236,236,222,${(0.12 + 0.2 * r()).toFixed(2)})`);
  // an old orange's bark (kitlv-81839): grey, cracks that wander and part, no two alike, scars of cut limbs, lichen
  if (kind === 'oldorange') { for (let i = 0; i < 90; i++) { let x = r() * W, y = r() * H, a = 1.57 + (r() - 0.5) * 0.9; const n = 3 + Math.floor(r() * 9), P = [[x, y]]; for (let k = 0; k < n; k++) { a += (r() - 0.5) * 1.1; a += (1.57 - a) * 0.25; x += Math.cos(a) * 11; y += Math.sin(a) * 11; P.push([x, y]); } const w = 0.7 + 2.1 * r() * r(), d = 0.2 + 0.4 * r(), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, y0 = Math.min(...ys) - 6, y1 = Math.max(...ys) + 6, tiled = (f) => { for (const o of [-W, 0, W]) for (const q of [-H, 0, H]) if (x1 + o > 0 && x0 + o < W && y1 + q > 0 && y0 + q < H) { g.save(); g.translate(o, q); f(); g.restore(); } }; tiled(() => { for (const [f, c] of [[2.4, `rgba(16,13,10,${(d * 0.3).toFixed(2)})`], [1, `rgba(16,13,10,${d.toFixed(2)})`]]) { g.strokeStyle = c; g.lineWidth = w * f; g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach(([u, v], q) => g[q ? 'lineTo' : 'moveTo'](u, v)); g.stroke(); } }); }
    for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * H, s = 7 + 9 * r(); wrap(() => { for (let k = 4; k > 0; k--) { g.strokeStyle = k % 2 ? 'rgba(20,16,12,.4)' : 'rgba(226,220,204,.35)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, s * k / 4, s * k / 5, 0.3, 0, 7); g.stroke(); } }); } for (let i = 0; i < 30; i++) blot(r() * W, r() * H, 5 + r() * 18, 4 + r() * 14, `rgba(232,234,220,${(0.1 + 0.2 * r()).toFixed(2)})`); }
  speck(g, r, W, H, 6000, 0.2); const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const v = 0.35 + 0.65 * D[i + 1] / 140; for (let k = 0; k < 3; k++) D[i + k] = Math.min(255, P[0][k] * v); } g.putImageData(im, 0, 0); return done(c);
}
// brick courses: 1 m by 1 m, bricks 0.2 x 0.05 (the yellow facing brick of the town)
export function brick(joint = 'rgba(120,96,60,.8)', low = 205, span = 45) {
  const N = 512, [c, g] = cv(N, N, '#e2e2e2'), r = rng(91), bw = N / 5, bh = N / 20;
  for (let j = 0; j < 20; j++) for (let i = -1; i < 5; i++) { const L = low + r() * span; g.fillStyle = `rgb(${L},${L * 0.985},${L * 0.96})`; g.fillRect((i + (j % 2) / 2) * bw, j * bh, bw, bh); }
  speck(g, r, N, N, 7000, 0.12); g.strokeStyle = joint; g.lineWidth = 2; for (let j = 0; j <= 20; j++) { g.beginPath(); g.moveTo(0, j * bh); g.lineTo(N, j * bh); g.stroke(); for (let i = 0; i < 6 && j < 20; i++) { const x = (i + (j % 2) / 2) * bw; g.beginPath(); g.moveTo(x, j * bh); g.lineTo(x, (j + 1) * bh); g.stroke(); } } return done(c);
}
// river cobbles bedded in earth, 2 m by 2 m
export function cobble(base = '#8f8270') {
  const N = 512, [c, g] = cv(N, N, base), r = rng(1310), P = []; speck(g, r, N, N, 6000, 0.25);
  for (let i = 0; i < 3000 && P.length < 330; i++) { const x = r() * N, y = r() * N, s = 7 + r() * 12; if (P.some(([a, b, q]) => Math.hypot(Math.min(Math.abs(a - x), N - Math.abs(a - x)), Math.min(Math.abs(b - y), N - Math.abs(b - y))) < (q + s) * 0.86)) continue; P.push([x, y, s]); }
  for (const [x, y, s] of P) { const L = 125 + r() * 80, a = r() * 3, e = 0.7 + r() * 0.3; for (const o of [0, -N, N]) for (const q of [0, -N, N]) { if (x + o < -30 || x + o > N + 30 || y + q < -30 || y + q > N + 30) continue; g.fillStyle = 'rgba(40,32,24,.5)'; g.beginPath(); g.ellipse(x + o + 1.5, y + q + 2, s, s * e, a, 0, 7); g.fill(); g.fillStyle = `rgb(${L},${L * 0.96},${L * 0.88})`; g.beginPath(); g.ellipse(x + o, y + q, s * 0.92, s * e * 0.9, a, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.ellipse(x + o - s * 0.2, y + q - s * 0.2, s * 0.5, s * e * 0.45, a, 0, 7); g.fill(); } }
  return done(c);
}
export { cv, done, speck };
