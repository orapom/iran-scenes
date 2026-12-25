// The three wooden doorways of the mosque's court side, after photo ap-mosque-1, 132 px a metre there: standing posts between three leaves, a proud lintel, over it
// a strip of close lattice and a board pierced with flowers inside a broad bent frame. A leaf: thin stiles, one rail at half height; in either half a tall net of
// eight-rayed stars in a pale frame, dark behind, and round it fine lattice in blocks. In the upper half the fine lattice stands over the net, in the lower half under it.
// The flowers stand on a net of triangles, 0.567 m a side: twelve leaves at its points, six in each triangle; in the outer arches a great one under the tip.
// The bars throw their own shade in the picture; posts, rails, frames and lintel are solid.
import { Bag, arch, box, face, moulding } from './kit.js';
import { MASJED } from './rooms-plan.js';
import { shared } from './context.js';
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/mosque-doors', name: { fa: 'درهای مشبک چوبی مسجد', en: "The mosque's latticed wooden doors" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.45, d: 0.2, h: 4.75 },
  sources: ['reference photos ap-mosque-1, ap-mosque-2 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#pass-25'], budget: { tris: 3000, textures: 4 },
};
const J = MASJED, POST = 0.11, ST = 0.062, LH = 2.59, RAIL = [1.27, 1.36];
export const LEAF = { w: J.w / 3 - POST, h: LH }, NET = { w: LEAF.w - 2 * ST, y0: 0.09, y1: LH - 0.07 };
export const FAN = { w: J.w, y0: J.f + 2.76, h: J.apex - J.f - 2.76 };
const TAU = Math.PI * 2, grainOn = (g, W, H, R, n, up) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${R() < 0.6 ? '60,34,14' : '255,226,176'},${0.03 + R() * 0.1})`; const l = 60 + R() * 420, t = 0.8 + R() * 2; if (up) g.fillRect(R() * W, R() * H - 60, t, l); else g.fillRect(R() * W - 60, R() * H, l, t); } };
// bars (drawn white on the mask) as wood over the dark: their shade below and to the right, a lit edge above
function carve(W, H, paint, { wood, dark, seed, deep = 4, up = true, worn }) {
  const [m, a] = canvas(W, H), [c, g] = canvas(W, H), [t, q] = canvas(W, H), R = rng(seed); a.strokeStyle = a.fillStyle = '#fff'; paint(a);
  const tint = (col, dx, dy, al, blur = 0) => { q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, W, H); g.globalAlpha = al; g.filter = blur ? `blur(${blur}px)` : 'none'; g.drawImage(t, dx, dy); g.filter = 'none'; g.globalAlpha = 1; };
  g.fillStyle = dark; g.fillRect(0, 0, W, H); tint('#050403', deep, deep * 1.5, 0.85, 1.5); tint('#2a1a0e', 1.2, 1.8, 1); tint('#ffe9c4', -0.7, -1, 0.75);
  q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); q.drawImage(m, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = wood; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-atop'; grainOn(q, W, H, R, W * H / 900, up);
  for (let i = 0; i < 14; i++) { const x = R() * W, y = R() * H, r = (0.12 + R() * 0.3) * W, z = q.createRadialGradient(x, y, 0, x, y, r); z.addColorStop(0, i % 2 ? 'rgba(96,56,24,0.28)' : 'rgba(244,214,160,0.24)'); z.addColorStop(1, 'rgba(150,110,60,0)'); q.fillStyle = z; q.fillRect(0, 0, W, H); }
  worn?.(q); g.drawImage(t, 0, 0); return [c, g];
}
const fine = (g, x0, y0, x1, y1, s, w) => { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.lineWidth = w; const n = Math.max(1, Math.round((x1 - x0) / s)), m = Math.max(1, Math.round((y1 - y0) / s)), a = (x1 - x0) / n, b = (y1 - y0) / m;
  for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(x0 + i * a, y0); g.lineTo(x0 + i * a, y1); g.stroke(); } for (let j = 0; j <= m; j++) { g.beginPath(); g.moveTo(x0, y0 + j * b); g.lineTo(x1, y0 + j * b); g.stroke(); }
  g.lineWidth = w * 0.8; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const e = (i + j) & 1; g.beginPath(); g.moveTo(x0 + (i + e) * a, y0 + j * b); g.lineTo(x0 + (i + 1 - e) * a, y0 + (j + 1) * b); g.stroke(); } g.restore(); };
export function leafSheet(k = 1) {
  const u = 820 * k, W = Math.round(NET.w * u), H = Math.round((NET.y1 - NET.y0) * u), Y = (y) => (NET.y1 - y) * u, iw = 0.5, x0 = (NET.w - iw) / 2 * u, x1 = W - x0;
  const halves = [[RAIL[1], NET.y1, RAIL[1] + 0.03, NET.y1 - 0.17], [NET.y0, RAIL[0], NET.y0 + 0.2, RAIL[0] - 0.03]];
  const [c, g] = carve(W, H, (g) => {
    for (const [a, b, p, q] of halves) { const L = [[0, a, x0 / u, b], [x1 / u, a, NET.w, b], [x0 / u, q, x1 / u, b], [x0 / u, a, x1 / u, p]];
      for (const [l, d, r, t] of L) { if (t - d < 0.04) { g.fillRect(l * u, Y(t), (r - l) * u, (t - d) * u); continue; } const n = Math.max(1, Math.round((t - d) / 0.3)), m = Math.max(1, Math.round((r - l) / 0.3)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const X0 = (l + (r - l) * j / m) * u, X1 = (l + (r - l) * (j + 1) / m) * u, T = Y(d + (t - d) * (i + 1) / n), B = Y(d + (t - d) * i / n); fine(g, X0, T, X1, B, 0.034 * u, 0.0105 * u); g.lineWidth = 0.02 * u; g.strokeRect(X0, T, X1 - X0, B - T); } }
      // the net: two cells by four, each with its two diagonals and a small lozenge lattice in the middle, so that eight rays meet at every corner
      const top = Y(q), bot = Y(p), cw = (x1 - x0) / 2, ch = (bot - top) / 4; g.save(); g.beginPath(); g.rect(x0, top, x1 - x0, bot - top); g.clip(); g.lineWidth = 0.0145 * u;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const X = x0 + i * cw, T = top + j * ch, P = (a, b) => [X + a * cw, T + b * ch], ln = (a, b, e, f) => { g.beginPath(); g.moveTo(...P(a, b)); g.lineTo(...P(e, f)); g.stroke(); };
        g.strokeRect(X, T, cw, ch); ln(0, 0, 1, 1); ln(1, 0, 0, 1); const o = 0.25; ln(o, 0, 1, 1 - o); ln(0, o, 1 - o, 1); ln(1 - o, 0, 0, 1 - o); ln(1, o, o, 1); }
      g.restore(); } }, { wood: '#c09a74', dark: '#171412', seed: 41, deep: 3.6 * k });
  // the pale bars of the net: turned wood, greyer than the frame
  g.globalCompositeOperation = 'soft-light'; for (const [, , p, q] of halves) { g.fillStyle = 'rgba(222,228,246,0.95)'; g.fillRect(x0, Y(q), x1 - x0, (q - p) * u); } g.globalCompositeOperation = 'source-over'; return tex(c, false);
}
export function fanSheet(great, k = 1) {
  const { w, h, y0 } = FAN, u = 560 * k, W = Math.round(w * u), H = Math.round(h * u), X = (x) => x * u, Y = (y) => H - y * u, strip = 0.27, band = 0.27;
  const inner = arch({ x: w / 2, w: w - 2 * band, y0: strip, spring: J.spring - y0 + 0.02, apex: h - 0.3 }, 24), outer = arch({ x: w / 2, w, y0: strip, spring: J.spring - y0, apex: h }, 24);
  const path = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath(); };
  const [c] = carve(W, H, (g) => {
    fine(g, 0, Y(strip), W, H, 0.045 * u, 0.012 * u); g.lineWidth = 0.02 * u; for (let i = 0; i <= 12; i++) { g.beginPath(); g.moveTo(W * i / 12, Y(strip)); g.lineTo(W * i / 12, H); g.stroke(); }
    g.save(); path(g, outer); g.clip(); fine(g, 0, 0, W, Y(strip), 0.045 * u, 0.0125 * u); g.lineWidth = 0.022 * u; { let s = 0; for (let i = 1; i < outer.length; i++) { const [a, b] = outer[i - 1], [e, f] = outer[i], l = Math.hypot(e - a, f - b); if (l > 2.5) continue; s += l; if (s > 0.3) { s = 0; const nx = (w / 2 - e), ny = (0.75 - f), q = Math.hypot(nx, ny); g.beginPath(); g.moveTo(X(e), Y(f)); g.lineTo(X(e + nx / q * 0.36), Y(f + ny / q * 0.36)); g.stroke(); } } } g.restore();
    path(g, inner); g.fill(); g.save(); g.clip(); g.globalCompositeOperation = 'destination-out';
    const flower = (x, y, r, n) => { for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * TAU, da = Math.PI / n * 0.74, P = (q, e) => [X(x) + Math.cos(e) * q * r * u, Y(y) - Math.sin(e) * q * r * u]; g.beginPath(); g.moveTo(...P(0.2, a)); g.lineTo(...P(0.84, a - da)); g.quadraticCurveTo(...P(1.16, a), ...P(0.84, a + da)); g.closePath(); g.fill(); } };
    const dx = 0.567, dy = 0.44, yb = strip + 0.02, yt = h - 0.3 - 0.45, free = (x, y, r) => !great || Math.hypot(x - w / 2, y - yt) > 0.3 + r;
    for (let j = 0; j < 5; j++) for (let i = -4; i <= 4; i++) { const x = w / 2 + (i + (j & 1 ? 0 : 0.5)) * dx, y = yb + j * dy; if (free(x, y, 0.13)) flower(x, y, 0.142, 12); for (const s of [1, 2]) { const p = s === 1 ? [x, y + dy * 2 / 3] : [x + dx / 2, y + dy / 3]; if (free(...p, 0.08)) flower(...p, 0.086, 6); } }
    if (great) { flower(w / 2, yt, 0.29, 16); g.globalCompositeOperation = 'source-over'; g.lineWidth = 0.016 * u; for (const q of [0.12, 0.2]) { g.beginPath(); g.arc(X(w / 2), Y(yt), q * u, 0, TAU); g.stroke(); } } g.restore(); g.globalCompositeOperation = 'source-over';
  }, { wood: '#ab9270', dark: '#1b1d20', seed: great ? 5 : 6, deep: 5 * k, up: false, worn: (q) => { q.lineWidth = 0.007 * u; for (const [col, o] of [['rgba(62,38,18,0.5)', 1.5], ['rgba(238,208,156,0.6)', 0]]) { q.strokeStyle = col; for (let i = -6; i <= 6; i++) { const x = X(w / 2 + i * 0.567 / 2) + o; q.beginPath(); q.moveTo(x, Y(strip)); q.lineTo(x, 0); q.stroke(); } for (let j = 1; j < 4; j++) { q.beginPath(); q.moveTo(0, Y(strip + 0.02 + j * 0.44) + o); q.lineTo(W, Y(strip + 0.02 + j * 0.44) + o); q.stroke(); } } } });
  return tex(c, false);
}
// plain planed wood, 1.2 m a repeat, the grain along v
export function planed(k = 1) { const n = Math.round(768 * k), [c, g] = canvas(n, n), R = rng(17); g.fillStyle = '#c6a67e'; g.fillRect(0, 0, n, n); for (let i = 0; i < 700; i++) { const x = R() * n, w = 0.6 + R() * R() * 5; g.strokeStyle = `rgba(${R() < 0.6 ? '78,46,20' : '250,222,172'},${0.05 + R() * 0.13})`; g.lineWidth = w; const a = R() * 6, b = 2 + R() * 7; for (const o of [-n, 0, n]) { g.beginPath(); for (let y = 0; y <= n; y += n / 24) g.lineTo(x + o + Math.sin(y / n * TAU + a) * b, y); g.stroke(); } } for (let i = 0; i < 7; i++) { const x = R() * n, y = R() * n; for (let q = 5; q > 0; q--) { g.strokeStyle = `rgba(74,42,18,${0.12 + 0.05 * q})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(x, y, q * 2.2, q * 5, 0, 0, TAU); g.stroke(); } } const t = tex(c); t.repeat.set(1 / 1.2, 1 / 1.2); return t; }

const flat = (...q) => { const g = box(...q), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getY(i), a.getX(i)); return g; };   // a piece whose grain runs level
// one leaf, its foot at y = 0, hinged at x = 0
export function leaf(M, w = LEAF.w, h = LEAF.h) {
  const S = new Bag(), t = 0.034, f = (a, b, c, d, z = t) => S.add(M.mosqueWood, box(a, b, c, d, -z, z)); f(0, ST, 0, h); f(w - ST, w, 0, h); for (const [y0, y1, z] of [[0, NET.y0, t], [NET.y1, h, t], [...RAIL, t + 0.012]]) S.add(M.mosqueWood, flat(z > t ? 0.02 : ST, z > t ? w - 0.02 : w - ST, y0, y1, -z, z));
  for (const s of [1, -1]) { const g = face([[ST, NET.y0], [w - ST, NET.y0], [w - ST, NET.y1], [ST, NET.y1]], [], { u0: ST, su: NET.w, v0: NET.y0, sv: NET.y1 - NET.y0 }); if (s < 0) g.rotateY(Math.PI).translate(w, 0, 0); S.add(M.mosqueLeaf, g.translate(0, 0, s * 0.012));
    for (const [y0, y1] of [[RAIL[1] + 0.03, NET.y1 - 0.17], [NET.y0 + 0.2, RAIL[0] - 0.03]]) { const m = moulding([[w / 2 - 0.25, y0], [w / 2 + 0.25, y0], [w / 2 + 0.25, y1], [w / 2 - 0.25, y1]], 0.026, 0.02, true); if (s < 0) m.rotateY(Math.PI).translate(w, 0, 0); S.add(M.mosqueWood, m.translate(0, 0, s * 0.012)); } }
  S.add(M.iron, box(w - 0.045, w - 0.015, 1.05, 1.2, t, t + 0.03)); return S;
}
// the wood of one arch a = { x, w, y0, spring, apex }; z the plane of the leaves; open: the middle leaf stands open inward
export function doorway(S, M, a, z, open, great) {
  const p = a.w / 3, y1 = J.f + 2.62, L0 = a.x - a.w / 2;
  S.add(M.mosqueWood, flat(L0, L0 + a.w, y1, y1 + 0.145, z - 0.07, z + 0.1));
  for (let k = 0; k < 4; k++) { const x = L0 + k * p, w = k % 3 ? POST / 2 : POST / 2 - 0.005; S.add(M.mosqueWood, box(k === 0 ? x : x - w, k === 3 ? x : x + w, J.f, y1, z - 0.06, z + (k % 3 ? 0.075 : 0.05))); }
  for (const s of [1, -1]) { const g = face(arch({ ...a, y0: FAN.y0 }), [], { u0: L0, su: FAN.w, v0: FAN.y0, sv: FAN.h }); if (s < 0) g.rotateY(Math.PI).translate(2 * a.x, 0, 0); S.add(great ? M.mosqueFan : M.mosqueFanMid, g.translate(0, 0, z + s * 0.012));
    const m = moulding(arch({ x: a.x, w: a.w - 0.54, y0: FAN.y0 + 0.27, spring: J.spring + 0.02, apex: J.apex - 0.3 }, 24), 0.03, 0.022); if (s < 0) m.rotateY(Math.PI).translate(2 * a.x, 0, 0); S.add(M.mosqueWood, m.translate(0, 0, z + s * 0.012)); }
  S.add(M.mosqueWood, flat(L0 + 0.02, L0 + a.w - 0.02, FAN.y0 + 0.25, FAN.y0 + 0.285, z - 0.03, z + 0.035)); S.add(M.mosqueWood, moulding(arch({ ...a, w: a.w - 0.09, y0: FAN.y0, apex: a.apex - 0.05 }, 24), 0.045, 0.045).translate(0, 0, z));
  for (let k = 0; k < 3; k++) { const L = leaf(M), o = open && k === 1, x = L0 + k * p + POST / 2; for (const [m, G] of L.m) for (const g of G) S.add(m, o ? g.rotateY(Math.PI / 2).translate(x + 0.04, J.f + 0.02, z - 0.05) : g.translate(x, J.f + 0.02, z)); }
}
// the wall lamp on the piers between the arches: a slim black case with a clouded pane, 0.17 x 0.8 m, its foot 2 m over the floor (ap-mosque-1)
export function wallLamp(S, M, x) { const y = J.f + 1.95; S.add(M.iron, box(x - 0.085, x + 0.085, y, y + 0.05, 0, 0.13)); S.add(M.iron, box(x - 0.085, x + 0.085, y + 0.75, y + 0.8, 0, 0.13)); S.add(M.iron, box(x - 0.05, x + 0.05, y - 0.06, y + 0.87, 0, 0.05)); for (const e of [-1, 1]) S.add(M.iron, box(x + e * 0.075 - 0.01, x + e * 0.075 + 0.01, y, y + 0.8, 0.02, 0.12)); S.add(M.glass, box(x - 0.062, x + 0.062, y + 0.05, y + 0.75, 0.03, 0.105)); }
export function build(ctx) { const { M } = shared(ctx), S = new Bag('mosque-doors'); doorway(S, M, { x: 0, w: J.w, y0: J.f, spring: J.spring, apex: J.apex }, 0, false, false); return S.group(); }
