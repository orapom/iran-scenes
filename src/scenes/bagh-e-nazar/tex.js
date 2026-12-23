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
// the fibres of a date palm's trunk, 1 across by about 1 m up; the other trees' barks are drawn in barks.js
export function palmBark() {
  const W = 256, H = 512, r = rng(313), [c, g] = cv(W, H, '#8c8c8c'), wrap = (f) => { for (const o of [-W, 0, W]) for (const q of [-H, 0, H]) { g.save(); g.translate(o, q); f(); g.restore(); } };
  for (let i = 0; i < 60; i++) { const L = r() < 0.5 ? 0 : 255, x = r() * W, y = r() * H, a = 14 + r() * 40, b = 20 + r() * 70, k = (0.1 + 0.14 * r()).toFixed(2); wrap(() => { const G = g.createRadialGradient(0, 0, 0, 0, 0, 1); G.addColorStop(0, `rgba(${L},${L},${L},${k})`); G.addColorStop(1, `rgba(${L},${L},${L},0)`); g.translate(x, y); g.scale(a, b); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); }); }
  for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H, l = 120 * (0.5 + r()), w = 1.6 * (0.4 + r() * 0.8), b1 = (r() - 0.5) * 8, b2 = (r() - 0.5) * 8; g.strokeStyle = r() < 0.6 ? `rgba(18,14,10,${(0.3 + r() * 0.45).toFixed(2)})` : `rgba(240,232,216,${(0.12 + r() * 0.26).toFixed(2)})`; g.lineCap = 'round'; g.lineWidth = w; wrap(() => { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + b1, y + l * 0.33, x + b2, y + l * 0.66, x + (b1 + b2) / 2, y + l); g.stroke(); }); }
  speck(g, r, W, H, 6000, 0.2); const im = g.getImageData(0, 0, W, H), D = im.data; for (let i = 0; i < D.length; i += 4) { const v = 0.35 + 0.65 * D[i + 1] / 140; [176, 166, 150].forEach((q, k) => { D[i + k] = Math.min(255, q * v); }); } g.putImageData(im, 0, 0); return done(c);
}
// brick courses: 1 m by 1 m, bricks 0.2 x 0.05 (the yellow facing brick of the town)
export function brick(joint = 'rgba(120,96,60,.8)', low = 205, span = 45) {
  const N = 512, [c, g] = cv(N, N, '#e2e2e2'), r = rng(91), bw = N / 5, bh = N / 20;
  for (let j = 0; j < 20; j++) for (let i = -1; i < 5; i++) { const L = low + r() * span; g.fillStyle = `rgb(${L},${L * 0.985},${L * 0.96})`; g.fillRect((i + (j % 2) / 2) * bw, j * bh, bw, bh); }
  speck(g, r, N, N, 7000, 0.12); g.strokeStyle = joint; g.lineWidth = 2; for (let j = 0; j <= 20; j++) { g.beginPath(); g.moveTo(0, j * bh); g.lineTo(N, j * bh); g.stroke(); for (let i = 0; i < 6 && j < 20; i++) { const x = (i + (j % 2) / 2) * bw; g.beginPath(); g.moveTo(x, j * bh); g.lineTo(x, (j + 1) * bh); g.stroke(); } } return done(c);
}
// river cobbles half sunk in pale earth, 2 m by 2 m: [colour, relief]. Each stone is 8 to 20 cm across, of its own uneven outline, worn flat, its
// foot covered with earth on one side (kitlv-81839, the near way)
export function cobble() {
  const N = 1024, [c, g] = cv(N, N, '#b3a68f'), [d, h] = cv(N, N, '#3c3c3c'), r = rng(1310), P = []; speck(g, r, N, N, 16000, 0.2); speck(h, r, N, N, 9000, 0.1);
  for (let i = 0; i < 9000 && P.length < 260; i++) { const s = (i < 2500 ? 34 : 19) + r() * (i < 2500 ? 17 : 16), x = r() * N, y = r() * N, near = (a, b) => Math.min(Math.abs(a - b), N - Math.abs(a - b)); if (P.some(([a, b, q]) => Math.hypot(near(a, x), near(b, y)) < (q + s) * 0.9)) continue; P.push([x, y, s]); }
  const outline = (k, x, y, R) => { k.beginPath(); const n = R.length, at = (i) => [x + Math.cos(i / n * 6.283) * R[(i + n) % n], y + Math.sin(i / n * 6.283) * R[(i + n) % n]], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; k.moveTo(...mid(at(-1), at(0))); for (let i = 0; i < n; i++) k.quadraticCurveTo(...at(i), ...mid(at(i), at(i + 1))); k.closePath(); };
  for (const [x, y, s] of P) {
    const n = 6 + Math.floor(r() * 4), a = r() * 3.14, e = 0.62 + 0.34 * r(), R = Array.from({ length: n }, (_, i) => { const t = i / n * 6.283 - a; return s * (0.66 + 0.62 * r()) / Math.hypot(Math.cos(t), Math.sin(t) / e); }), L = 128 + r() * 70, w = r(), sink = r() * 6.28, deep = 0.25 + 0.65 * r(), marks = Array.from({ length: 5 }, () => [(r() - 0.5) * s, (r() - 0.5) * s, s * (0.15 + 0.3 * r()), r() < 0.5 ? 0 : 255]);
    for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) { const X = x + ox, Y = y + oy; if (X < -70 || X > N + 70 || Y < -70 || Y > N + 70) continue;
      g.save(); g.shadowColor = 'rgba(70,56,40,.6)'; g.shadowBlur = 7; outline(g, X, Y, R); g.fillStyle = `rgb(${L},${L * (0.95 + 0.02 * w)},${L * (0.86 + 0.07 * w)})`; g.fill(); g.restore();
      g.save(); outline(g, X, Y, R); g.clip(); for (const [u, v, q, l] of marks) { const G = g.createRadialGradient(X + u, Y + v, 0, X + u, Y + v, q); G.addColorStop(0, `rgba(${l},${l},${l},.13)`); G.addColorStop(1, `rgba(${l},${l},${l},0)`); g.fillStyle = G; g.fillRect(X - s * 2, Y - s * 2, s * 4, s * 4); }
      const E = [X + Math.cos(sink) * s * 1.25, Y + Math.sin(sink) * s * 1.25], G = g.createRadialGradient(...E, s * deep * 0.5, ...E, s * (0.7 + deep)); G.addColorStop(0, 'rgba(176,162,138,1)'); G.addColorStop(1, 'rgba(176,162,138,0)'); g.fillStyle = G; g.fillRect(X - s * 2, Y - s * 2, s * 4, s * 4); g.restore();
      h.save(); outline(h, X, Y, R); h.clip(); const H = h.createRadialGradient(X, Y, 0, X, Y, s * 1.12), top = Math.round(135 + 60 * w); H.addColorStop(0, `rgb(${top},${top},${top})`); H.addColorStop(0.6, `rgb(${top - 14},${top - 14},${top - 14})`); H.addColorStop(1, 'rgb(66,66,66)'); h.fillStyle = H; h.fillRect(X - s * 2, Y - s * 2, s * 4, s * 4); const K = h.createRadialGradient(...E, s * deep * 0.5, ...E, s * (0.7 + deep)); K.addColorStop(0, 'rgba(66,66,66,1)'); K.addColorStop(1, 'rgba(66,66,66,0)'); h.fillStyle = K; h.fillRect(X - s * 2, Y - s * 2, s * 4, s * 4); h.restore(); }
  }
  // earth washed over the stones in broad patches: there only the highest of them look out
  for (let i = 0; i < 34; i++) { const x = r() * N, y = r() * N, q = 50 + r() * 100, a = 0.5 + 0.45 * r(); for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) for (const [k, col] of [[g, '176,162,138'], [h, '70,70,70']]) { const X = x + ox, Y = y + oy, G = k.createRadialGradient(X, Y, 0, X, Y, q); G.addColorStop(0, `rgba(${col},${a})`); G.addColorStop(0.55, `rgba(${col},${a * 0.8})`); G.addColorStop(1, `rgba(${col},0)`); k.fillStyle = G; k.fillRect(X - q, Y - q, q * 2, q * 2); } }
  speck(g, r, N, N, 9000, 0.16); return [done(c), done(d, false)];
}
export { cv, done, speck };
