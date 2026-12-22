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
    // rings of setts about the middle, small square setts in the corners
    cut(2.6, () => { for (let k = 1; k <= 5; k++) { g.beginPath(); g.arc(N / 2, N / 2, k * 0.093 * N, 0, T); g.stroke(); const n = 4 + k * 5, a0 = k * 0.7; for (let i = 0; i < n; i++) { const a = a0 + i / n * T, R0 = (k - 1) * 0.093 * N, R1 = k * 0.093 * N; g.beginPath(); g.moveTo(N / 2 + Math.cos(a) * R0, N / 2 + Math.sin(a) * R0); g.lineTo(N / 2 + Math.cos(a) * R1, N / 2 + Math.sin(a) * R1); g.stroke(); } }
      for (const [x, y, sx, sy] of [[0, 0, 1, 1], [1, 0, -1, 1], [1, 1, -1, -1], [0, 1, 1, -1]]) { line([x + sx * 0.075, y], [x + sx * 0.075, y + sy * 0.23]); line([x, y + sy * 0.075], [x + sx * 0.23, y + sy * 0.075]); line([x + sx * 0.15, y], [x + sx * 0.15, y + sy * 0.12]); line([x, y + sy * 0.15], [x + sx * 0.12, y + sy * 0.15]); } });
  } else if (kind === 'strap') {
    // two octagons and squares across a slab
    const q = 0.147; cut(4, () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = i / 2, y = j / 2, h = 0.5; line([x + q, y], [x + h - q, y], [x + h, y + q], [x + h, y + h - q], [x + h - q, y + h], [x + q, y + h], [x, y + h - q], [x, y + q], [x + q, y]); } });
    g.globalAlpha = 0.5; cut(1.6, () => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse((i / 2 + 0.25) * N, (j / 2 + 0.25) * N, 0.15 * N, 0.045 * N, k * T / 8, 0, T); g.stroke(); } }); g.globalAlpha = 1;
  } else {
    // a moulded square: a sunk field with clipped corners, a line from each corner of it to the slab's
    const a = 0.13, b = 0.27; cut(3.6, () => { line([b, a], [1 - b, a], [1 - a, b], [1 - a, 1 - b], [1 - b, 1 - a], [b, 1 - a], [a, 1 - b], [a, b], [b, a]); for (const [x, y, X, Y] of [[a, b, 0, b - 0.09], [b, a, b - 0.09, 0], [1 - b, a, 1 - b + 0.09, 0], [1 - a, b, 1, b - 0.09], [1 - a, 1 - b, 1, 1 - b + 0.09], [1 - b, 1 - a, 1 - b + 0.09, 1], [b, 1 - a, b - 0.09, 1], [a, 1 - b, 0, 1 - b + 0.09]]) line([x, y], [X, Y]); });
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0.2 * N, 0.2 * N, 0.6 * N, 0.6 * N);
  }
  g.strokeStyle = 'rgba(84,78,68,.45)'; g.lineWidth = 3; g.strokeRect(0, 0, N, N); return done(c);
}
// bark, 1 across the trunk by about 1 m up: orange (smooth grey-brown, long shallow cracks), cypress (fibrous strips), pine (plates), eucalyptus (pale, peeling), palm (diamond stubs)
export function bark(kind) {
  const W = 128, H = 256, P = { orange: ['#75685a', 90, 1.2, 60], cypress: ['#80664f', 210, 1.6, 120], pine: ['#77675a', 60, 3.4, 34], eucalyptus: ['#a99b88', 26, 5, 120], broadleaf: ['#6f6456', 130, 2.4, 50], palm: ['#a0968a', 0, 0, 0] }[kind], r = rng(kind.length * 77 + 5), [c, g] = cv(W, H, P[0]);
  if (kind === 'palm') { for (let j = 0; j < 9; j++) for (let i = -1; i < 5; i++) { const x = (i + (j % 2) / 2) * W / 4, y = j * H / 8, L = 0.8 + r() * 0.5; g.fillStyle = `rgb(${190 * L},${178 * L},${158 * L})`; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + 16, y - 9); g.lineTo(x + 32, y + 8); g.lineTo(x + 24, y + 24); g.lineTo(x + 8, y + 24); g.fill(); g.fillStyle = 'rgba(40,32,24,.5)'; g.fillRect(x + 6, y + 23, 21, 5); } }
  for (let i = 0; i < P[1]; i++) { const x = r() * W, y = r() * H, l = P[3] * (0.5 + r()), d = r() < 0.55; g.strokeStyle = d ? `rgba(28,22,16,${0.25 + r() * 0.45})` : `rgba(225,205,175,${0.12 + r() * 0.25})`; g.lineWidth = P[2] * (0.5 + r()); for (const o of [0, -W, W]) for (const q of [0, -H]) { g.beginPath(); g.moveTo(x + o, y + q); g.quadraticCurveTo(x + o + (r() - 0.5) * 10, y + q + l / 2, x + o + (r() - 0.5) * 8, y + q + l); g.stroke(); } }
  if (kind === 'pine') for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(26,20,16,.45)'; g.fillRect(r() * W, r() * H, 8 + r() * 14, 2); }
  speck(g, r, W, H, 1800, 0.22); return done(c);
}
// brick courses: 1 m by 1 m, bricks 0.2 x 0.05 (the yellow facing brick of the town)
export function brick(joint = 'rgba(120,96,60,.8)') {
  const N = 512, [c, g] = cv(N, N, '#e2e2e2'), r = rng(91), bw = N / 5, bh = N / 20;
  for (let j = 0; j < 20; j++) for (let i = -1; i < 5; i++) { const L = 205 + r() * 45; g.fillStyle = `rgb(${L},${L * 0.985},${L * 0.96})`; g.fillRect((i + (j % 2) / 2) * bw, j * bh, bw, bh); }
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
