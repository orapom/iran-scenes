// The panels of the tomb chamber's walls, each kind with its own drawing (all-round picture pano2014, looked at piece by piece): on the piers
// of the square a pointed panel of very fine clear pieces in a guard of blue and white teeth, a lozenge of blue stars under it, a band of
// small stars with amber hearts on both sides; in the arms one broad panel of drawn vines with amber buds and lilac lobed leaves; beside
// the doors narrow panels of blue star net; over each door a low arch. The pictures are in the glass, so the light plays over them.
import { drawnMirror } from '../../lib/shrine/mirror-drawn.js';
import { scrollPattern } from '../../lib/shrine/mirror-scroll.js';
import { rng } from '../../tex.js';
import { shared } from './context.js';
import { inside } from './inside.js';
import { guard, rect, strip } from './inner-kit.js';
import { Bag, arch, box, face } from './kit.js';
import { canvas, tex } from './sheets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/tomb-panels', name: { fa: 'قاب‌های آینه‌کاری حرم', en: 'The mirror panels of the tomb chamber' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 1.85, d: 0.08, h: 2.4 },
  sources: ['reference photo pano2014 (SOURCES.md)', 'places/alaeddin-hossein-shrine/NOTES.md#inside-the-tomb-chamber'],
  budget: { tris: 700, textures: 4 },
};
const grey = (v, t = [1, 1, 1]) => `rgb(${Math.min(255, v * t[0]) | 0},${Math.min(255, v * t[1]) | 0},${Math.min(255, v * t[2]) | 0})`, TINT = [[1, 1, 1], [0.94, 1, 1.05], [1, 1, 0.97], [0.95, 1.02, 0.98]];
// the fine ground: small triangles cut by hand, no two alike, hair joints; one repeat 0.8 m
function ground(g, S, n, R, lo = 178) { const P = Array.from({ length: n * n }, () => [(R() - 0.5) * 0.5, (R() - 0.5) * 0.5]), q = S / n, at = (i, j) => { const p = P[((j + n) % n) * n + ((i + n) % n)]; return [(i + p[0]) * q, (j + p[1]) * q]; }; for (let j = -1; j < n; j++) for (let i = -1; i < n; i++) { const A = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const T of (i + j) & 1 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) { g.beginPath(); T.forEach((k, e) => g[e ? 'lineTo' : 'moveTo'](...A[k])); g.closePath(); g.fillStyle = grey(lo + R() * (255 - lo), TINT[Math.floor(R() * 4)]); g.fill(); g.strokeStyle = 'rgba(52,64,66,0.5)'; g.lineWidth = Math.max(0.5, S / 1100); g.stroke(); } } }
export function fineSheet(k = 1) { const S = Math.round(768 * k), [c, g] = canvas(S, S); ground(g, S, 34, rng(41)); return tex(c); }
export function toothSheet(k = 1) { const W = Math.round(64 * k), H = W * 2, [c, g] = canvas(W, H); g.fillStyle = '#e8ecea'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2; i++) { const y = (i + 0.5) * W; g.fillStyle = i ? '#1f2c5c' : '#26463e'; g.beginPath(); g.moveTo(W / 2, y - W * 0.46); g.lineTo(W * 0.92, y); g.lineTo(W / 2, y + W * 0.46); g.lineTo(W * 0.08, y); g.fill(); g.fillStyle = '#f4f6f2'; g.beginPath(); g.moveTo(W / 2, y - W * 0.16); g.lineTo(W * 0.66, y); g.lineTo(W / 2, y + W * 0.16); g.lineTo(W * 0.34, y); g.fill(); } for (const x of [0, W * 0.94]) { g.fillStyle = '#8f7a48'; g.fillRect(x, 0, W * 0.06, H); } return tex(c); }
// the vaults of the arms and rooms (dh-tomb-up, bl12): long dark lines of glass bars crossing into twelve-pointed stars that meet edge to edge, a small flower in each heart; one repeat 1.7 m
export function starVault(k = 1) {
  const S = Math.round(1024 * k), [c, g] = canvas(S, S), n = 12, R = rng(71), TAU = Math.PI * 2; g.fillStyle = '#b4beb6'; g.fillRect(0, 0, S, S);
  const tones = ['#e6eae2', '#b9c2ba', '#94a69a', '#d9c994', '#8fae9d', '#c9d4da'], star = (cx, cy, r, turn) => { const p = (i, q) => [cx + Math.cos(turn + i * TAU / n) * r * q, cy + Math.sin(turn + i * TAU / n) * r * q];
    for (let i = 0; i < n; i++) { g.fillStyle = tones[(i * 5) % 6]; g.beginPath(); for (const q of [p(i, 0.38), p(i + 0.5, 0.62), p(i, 1), p(i - 0.5, 0.62)]) g.lineTo(...q); g.fill(); g.fillStyle = tones[(i * 3 + 1) % 6]; g.beginPath(); for (const q of [p(i, 0.38), p(i + 1, 0.38), p(i + 0.5, 0.62)]) g.lineTo(...q); g.fill(); }
    for (const [w, col] of [[0.017, '#2c3a34'], [0.0095, '#ffffff']]) { g.strokeStyle = col; g.lineWidth = w * S; for (let i = 0; i < n; i++) { g.beginPath(); g.moveTo(...p(i, 1)); g.lineTo(...p(i + 5, 1)); g.stroke(); } } g.fillStyle = R() < 0.5 ? '#c99a42' : '#4f9a78'; g.beginPath(); for (let i = 0; i < 2 * n; i++) g.lineTo(...p(i / 2, i % 2 ? 0.1 : 0.2)); g.fill(); };
  for (const x of [0, S]) for (const y of [0, S]) star(x, y, S * 0.52, 0); star(S / 2, S / 2, S * 0.52, TAU / 24); return tex(c);
}
// the plinth under a pier's panel, 1.1 x 0.3 m: a net of small lozenges, in its middle a lozenge of blue stars
export function lozengeSheet(k = 1) {
  const W = Math.round(704 * k), H = Math.round(192 * k), [c, g] = canvas(W, H), R = rng(43); g.fillStyle = '#c4ccc8'; g.fillRect(0, 0, W, H); const q = H / 9; for (let j = -1; j < 20; j++) for (let i = -1; i < W / q + 1; i++) { const x = (i + (j % 2) / 2) * q, y = j * q / 2; g.fillStyle = grey(170 + R() * 80); g.strokeStyle = 'rgba(60,70,68,0.7)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - q / 2, y); g.lineTo(x, y - q / 2); g.lineTo(x + q / 2, y); g.lineTo(x, y + q / 2); g.closePath(); g.fill(); g.stroke(); }
  const cx = W / 2, cy = H / 2, a = H * 0.92, b = H * 0.46; g.save(); g.beginPath(); g.moveTo(cx - a, cy); g.lineTo(cx, cy - b); g.lineTo(cx + a, cy); g.lineTo(cx, cy + b); g.closePath(); g.fillStyle = '#e8ece8'; g.fill(); g.clip(); const s = H / 6.5; for (let j = -5; j < 6; j++) for (let i = -8; i < 9; i++) { const x = cx + (i + (j & 1) / 2) * s, y = cy + j * s * 0.86; g.fillStyle = (i + j) % 3 ? '#2f3f86' : '#4f8f74'; g.beginPath(); for (let e = 0; e < 12; e++) { const t = e * Math.PI / 6, r = s * (e % 2 ? 0.24 : 0.46); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.fill(); } g.restore(); g.strokeStyle = '#8f7a48'; g.lineWidth = 3 * k; g.beginPath(); g.moveTo(cx - a, cy); g.lineTo(cx, cy - b); g.lineTo(cx + a, cy); g.lineTo(cx, cy + b); g.closePath(); g.stroke(); return tex(c, false);
}
// the vines, 3.2 x 2.1 m (dh-mirror-near, pano2014): tendrils of clear glass bars, each a pale strip between two grey hair lines, spring from a lobed leaf at the foot and part into
// pointed loops; in every loop a lobed leaf set full of small six-sided pieces, amber or green, round a clear heart; small green half fans along the foot
export function vineSheet(k = 1) {
  const W = Math.round(1536 * k), H = Math.round(1008 * k), [c, g] = canvas(W, H), R = rng(47), u = W / 3.2, X = (x) => x * u, Y = (y) => H - y * u, TAU = Math.PI * 2; g.fillStyle = '#d9ddd2'; g.fillRect(0, 0, W, H);
  const bar = (P, w0) => { const w = w0 * 1.35; for (const [e, col] of [[1.7, '#4a544e'], [1.3, '#ffffff'], [0.22, '#aab4ac']]) { g.strokeStyle = col; g.lineWidth = Math.max(1, w * e * u); g.lineJoin = g.lineCap = 'round'; g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.stroke(); } };
  const shape = (x, y, r, t, n, dent, tip = 1) => Array.from({ length: 73 }, (_, i) => { const a = i / 72 * TAU, q = r * (1 - dent + dent * Math.abs(Math.cos(a * n / 2))) * (1 + 0.28 * tip * Math.pow(Math.max(0, Math.cos(a)), 7)); return [x + Math.cos(a + t) * q, y + Math.sin(a + t) * q]; });
  const bits = (P, cols) => { g.save(); g.beginPath(); P.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); g.closePath(); g.fillStyle = '#efe9d2'; g.fill(); g.clip(); const xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), q = 0.021; for (let j = 0, y = Math.min(...ys); y < Math.max(...ys) + q; y += q * 0.87, j++) for (let x = Math.min(...xs) + (j % 2) * q / 2; x < Math.max(...xs) + q; x += q) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.beginPath(); for (let e = 0; e < 6; e++) g.lineTo(X(x + Math.cos(e * TAU / 6 + 0.52) * q * 0.47), Y(y + Math.sin(e * TAU / 6 + 0.52) * q * 0.47)); g.fill(); } g.restore(); };
  const AM = ['#d39a26', '#b87a18', '#e2b346', '#8a5a14', '#f0dfa8'], GR = ['#2f7d55', '#1f5f44', '#58a37a', '#cfe0d0', '#14463a'], BL = ['#5b6fa8', '#8d9cc4', '#dfe4ee', '#3f4f86'], leaf = (x, y, r, t, C, w = 0.016) => { const o = shape(x, y, r, t, 6, 0.24), n = shape(x, y, r * 0.8, t, 6, 0.24), e = shape(x, y, r * 0.36, t, 4, 0.2, 0); bits(n, C); bar(o, w); g.fillStyle = '#f6f6ee'; g.beginPath(); e.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](X(a), Y(b))); g.fill(); bar(e, w * 0.45); };
  const loop = (x, y, r, t, w = 0.02) => bar([...shape(x, y, r, t, 2, 0.12, 1.6)], w), curl = (x, y, r, a0, d) => bar(Array.from({ length: 40 }, (_, i) => { const s = i / 39, a = a0 + d * s * 6.2, q = r * (1 - 0.78 * s); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), 0.012);
  for (const s of [-1, 1]) { const A = (x) => 1.6 + s * x, T = (t) => (s > 0 ? t : Math.PI - t);
    bar(Array.from({ length: 80 }, (_, i) => { const t = i / 79; return [A(0.06 + 1.28 * Math.sin(t * 2.75) * (1 - 0.3 * t)), 0.2 + 1.72 * t]; }), 0.022); bar(Array.from({ length: 60 }, (_, i) => { const t = i / 59; return [A(1.42 - 1.1 * Math.sin(t * 2.4)), 0.12 + 1.5 * t]; }), 0.018);
    for (const [x, y, r, t, C] of [[0.62, 0.62, 0.17, 0.9, AM], [1.15, 1.02, 0.18, 1.7, GR], [0.55, 1.2, 0.17, 2.3, AM], [1.18, 0.38, 0.14, 0.4, AM], [1.02, 1.62, 0.16, 1.2, AM], [0.4, 1.78, 0.13, 1.57, GR], [1.38, 1.5, 0.1, 0.6, BL]]) { loop(A(x), y, r * 1.34, T(t)); leaf(A(x), y, r, T(t), C); curl(A(x + r * 1.55), y - r * 0.5, r * 0.5, T(2.6), s); curl(A(x - r * 1.4), y + r * 0.9, r * 0.42, T(-0.6), -s); }
    for (const x of [0.32, 0.8, 1.3]) { const P = Array.from({ length: 24 }, (_, i) => { const a = i / 23 * Math.PI; return [A(x + Math.cos(a) * 0.12), 0.03 + Math.sin(a) * 0.12 * (1 + 0.12 * Math.cos(a * 8))]; }); bits(P, GR); bar(P, 0.012); } }
  leaf(1.6, 0.36, 0.24, Math.PI / 2, BL, 0.02); loop(1.6, 0.36, 0.32, Math.PI / 2); leaf(1.6, 1.12, 0.2, Math.PI / 2, AM, 0.02); loop(1.6, 1.12, 0.27, Math.PI / 2); leaf(1.6, 1.74, 0.14, Math.PI / 2, GR); return tex(c, false);
}
// a leaded window (pano2014): stars of red, blue and clear glass in thin dark wood; one repeat 0.7 m
export function stainedSheet(k = 1) { const S = Math.round(384 * k), [c, g] = canvas(S, S), n = 3, q = S / n, C = ['#b03a44', '#2f4f9c', '#e8eef0', '#c98a3a']; g.fillStyle = '#dfe8ee'; g.fillRect(0, 0, S, S); for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const star = (x, y, r, col) => { g.fillStyle = col; g.strokeStyle = '#2a1810'; g.lineWidth = 5 * k; g.beginPath(); for (let e = 0; e < 16; e++) { const t = e * Math.PI / 8, p = r * (e % 2 ? 0.7 : 1); g.lineTo(x + Math.cos(t) * p, y + Math.sin(t) * p); } g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#f2f4f0'; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill(); g.stroke(); }; star((i % n + (i === n ? n : 0)) * q, (j % n + (j === n ? n : 0)) * q, q * 0.42, C[(i % n + (j % n) * 2) % 2]); if (i < n && j < n) star((i + 0.5) * q, (j + 0.5) * q, q * 0.27, C[(i + j) % 2 ? 1 : 3]); } return tex(c); }

// one pier of the square, `x` its middle, 1.85 m wide: panel, plinth, the two bands
export function pier(S, M, x, y0 = 1.2, y1 = 3.5) {
  const o = { x, w: 0.92, y0: y0 + 0.44, spring: 2.92, apex: 3.24 }; S.add(M.fine, face(arch(o)).translate(0, 0, 0.012)); guard(S, M.edge, arch(o), 0.045, 0.03); guard(S, M.tooth, rect(x - 0.52, x + 0.52, y0 + 0.4, y1 - 0.08), 0.075, 0.035, true); S.add(M.fine, face(rect(x - 0.52, x + 0.52, y0 + 0.4, y1 - 0.08), [arch({ ...o, w: 1.0, apex: 3.3 })]).translate(0, 0, 0.006));
  S.add(M.lozenge, face(rect(x - 0.55, x + 0.55, y0 + 0.04, y0 + 0.33), [], { u0: x - 0.55, su: 1.1, v0: y0 + 0.04, sv: 0.29 }).translate(0, 0, 0.012)); S.add(M.edge, strip(x - 0.6, x + 0.6, y0 + 0.335, y0 + 0.385, 0.03));
  for (const s of [-1, 1]) { const a = x + s * 0.76; for (const e of [-1, 1]) S.add(M.edge, box(a + e * 0.115 - 0.02, a + e * 0.115 + 0.02, y0, y1, 0, 0.035)); }
}
// the broad panel of vines in an arm, its middle at x
export function vines(S, M, x, w, y0 = 1.32, y1 = 3.4) { const r = rect(x - w / 2, x + w / 2, y0, y1); S.add(M.vine, face(r, [], { u0: x - 1.6, su: 3.2, v0: y0, sv: 2.1 }).translate(0, 0, 0.012)); guard(S, M.tooth, r, 0.07, 0.035, true); }
// the panel of star and leaves that lines the south arm and the side arms, drawn piece by piece after dh-mirror-near and int2015-1 (src/lib/shrine/mirror-drawn.js); n of them side by side, each 1.66 x 1.71 m
const DRAWN = new WeakMap();
export function drawnPanels(ctx) {
  let P = DRAWN.get(ctx); if (P) return P; const C = shared(ctx), R = ctx.renderer;
  P = drawnMirror(ctx, C.S, { pattern: scrollPattern(), px: C.phone ? 1024 : 2048, room: { box: [[-8.12, 0, -5], [8.12, 6.4, 5.52]], lamps: [{ at: [0, 5.0, 0], r: 0.95, col: [8, 7.2, 5.8] }, { at: [0, 4.5, -4.4], r: 0.3, col: [2.6, 7.5, 4.6] }], self: false, bays: [['mirror', 'pale', 'mirror'], ['pale', 'mirror', 'mirror'], ['mirror', 'pale', 'mirror']] }, gain: 0.6 }); P.material.name = 'in-drawn';
  // the six pictures of the room come out black while the scene is still being put together, and the page never clears for others: they are taken once more with the first frames
  let n = 0; P.look = () => { if (n > 2 || ++n < 3) return; const was = R.autoClear; R.autoClear = true; P.room.take(); R.autoClear = was; }; DRAWN.set(ctx, P); return P;
}
export function star(S, M, P, x, n, y = 2.36) { const w = P.w * n, h = P.h, r = rect(x - w / 2, x + w / 2, y - h / 2, y + h / 2); S.add(P.material, face(r, [], { u0: x + (n % 2 ? 0 : P.w / 2), v0: y }).translate(0, 0, 0.012)); guard(S, M.tooth, r, 0.07, 0.035, true); }
// the wall with a door: low arch over it, star panels beside it
export function doorWall(S, M, a, dw, dh) { const o = { x: 0, w: 2 * dw + 0.7, y0: 1.2, spring: dh + 0.02, apex: dh + 0.52, pow: 2 }; guard(S, M.edge, arch(o), 0.1, 0.05); S.add(M.fine, face(arch({ ...o, y0: dh + 0.1 })).translate(0, 0, 0.008)); for (const s of [-1, 1]) { const x = s * (dw + 0.35 + (a - dw - 0.35) / 2), w = Math.max(0.2, a - dw - 0.56); guard(S, M.edge, rect(x - w / 2, x + w / 2, 1.4, 2.9), 0.05, 0.03, true); } }
export function build(ctx) { const { M } = inside(ctx), S = new Bag('tomb-panels'); pier(S, M, 0); vines(S, M, 3, 3.2); return S.group(false); }

// The dado of the tomb chamber, from near (dh-mirror-near, dh-tomb-up): whole slabs from the floor to the ledge, ivory with milk-white and pale green clouds, a few rust veins that run through a slab and fray; 3.8 x 1.2 m
export function tombOnyx(k = 1) {
  const W = Math.round(1824 * k), H = Math.round(576 * k), [c, g] = canvas(W, H), R = rng(91), T = Math.PI * 2; g.scale(W / 3.8, H / 1.2); g.lineJoin = g.lineCap = 'round'; let x = 0;
  const line = (P, lw, col) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); P.forEach(([u, v], j) => (j ? g.lineTo(u, v) : g.moveTo(u, v))); g.stroke(); };
  const walk = (X, Y, a, len, wild) => { const P = [[X, Y]], a0 = a; for (let d = 0; d < len;) { const l = 0.012 + R() * 0.03; a += (R() - 0.5) * wild + (a0 - a) * 0.25; X += Math.cos(a) * l; Y += Math.sin(a) * l; d += l; P.push([X, Y]); } return P; };
  const blot = (X, Y, r, col, al, sq = 0.5, a = R() * T) => { g.save(); g.translate(X, Y); g.rotate(a); g.scale(1, sq); const s = g.createRadialGradient(0, 0, 0, 0, 0, r); s.addColorStop(0, `rgba(${col},${al})`); s.addColorStop(0.55, `rgba(${col},${al * 0.6})`); s.addColorStop(1, `rgba(${col},0)`); g.fillStyle = s; g.beginPath(); g.arc(0, 0, r, 0, T); g.fill(); g.restore(); };
  // a rust vein: broken, thick where it runs through a flaw, thinning out; it throws off short branches
  const rust = (X, Y, a, len, t) => { const P = walk(X, Y, a, len, 0.9); line(P, t * 7, 'rgba(206,160,84,0.16)'); for (let i = 1; i < P.length; i++) { const e = t * (0.35 + 1.5 * R() ** 2) * (1 - 0.6 * i / P.length); if (R() < 0.12) continue; line([P[i - 1], P[i]], e * 2.4, 'rgba(184,116,48,0.4)'); line([P[i - 1], P[i]], e, R() < 0.5 ? 'rgba(126,62,30,0.85)' : 'rgba(158,86,34,0.8)'); if (t > 0.003 && R() < 0.1) rust(P[i][0], P[i][1], a + (R() < 0.5 ? 0.9 : -0.9), len * 0.3, t * 0.5); } };
  for (const [w, kind] of [[0.62, 1], [0.44, 2], [0.56, 0], [0.62, 3], [0.5, 1], [0.6, 0], [0.46, 2]]) { const a0 = 0.6 + R() * 1.6; g.save(); g.beginPath(); g.rect(x, 0, w, 1.2); g.clip(); g.fillStyle = ['#dfe6d6', '#d9e2cf', '#e3e6d2', '#dbe0c4'][kind]; g.fillRect(x, 0, w, 1.2);
    for (let i = 0; i < 70; i++) { const q = R(); blot(x + R() * w, R() * 1.2, 0.05 + R() * 0.2, q < 0.55 ? '240,244,234' : q < 0.88 ? '176,196,166' : '214,206,150', 0.3, 0.45, a0 + (R() - 0.5)); }
    for (let i = 0; i < (kind === 3 ? 16 : 8); i++) { const P = walk(x + R() * w, R() * 1.2, R() * T, 0.2 + R() * 0.5, 1.5); line(P, 0.006, 'rgba(140,160,132,0.16)'); line(P, 0.0018, 'rgba(96,112,92,0.5)'); }   // the fine grey crackle
    const n = [1, 3, 3, 5][kind]; for (let i = 0; i < n; i++) rust(x + R() * w, R() < 0.6 ? 0 : R() * 0.9, a0 + (R() - 0.5) * 0.7, 0.3 + R() * 0.8, 0.0035 + R() ** 2 * 0.011);
    if (kind === 3) for (let i = 0; i < 30; i++) { const X = x + R() * w, Y = R() ** 1.4 * 1.2, r = 0.008 + R() * 0.026; blot(X, Y, r * 2.2, '200,146,60', 0.35, 0.5, a0); blot(X, Y, r, '136,76,34', 0.65, 0.4, a0); }
    if (kind === 2) for (let i = 0; i < 9; i++) blot(x + w * (0.5 + 0.5 * R()), 0.03 + R() * 0.13, 0.03 + R() * 0.07, '196,132,52', 0.42, 0.6);
    g.restore(); g.fillStyle = 'rgba(96,104,88,0.75)'; g.fillRect(x, 0, 0.004, 1.2); x += w; }
  return tex(c);
}
