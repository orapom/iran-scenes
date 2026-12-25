// The tiled bay on the north side of the seminary's garden court, before the room that is told of as Sheikh Ahmad Ardabili's (photo dh-seminary-corner, enlarged; near: v-N71oR-cell, whose caption places it in the north):
// no other bay of the court is like it. Corners over the arch in turquoise and ochre squares with small square Kufic pieces in white frames; a vault under a net of pale ribs, each mesh filled with
// small dark tiles, a star of dark lines at its crown; the back wall in turquoise with a pierced round-headed window between two great Kufic squares; an amber band of square Kufic; below it cream glazed brick, a brown door with white panes,
// tall lobed niches of lozenges in black, white, amber and turquoise. Writing only where it was read tile by tile (letters/seminary-kufic.js, seminary-band.js); elsewhere the pieces stay without any.
import { nicheGeometry } from '../../lib/shrine/arch.js';
import { rng } from '../../tex.js';
import { Bag, arch, box, face, moulding } from './kit.js';
import { KUFIC } from './letters/seminary-kufic.js';
import { BAND } from './letters/seminary-band.js';
import { canvas, tex } from './sheets.js';
import { shared } from './context.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/seminary-bay', name: { fa: 'طاقنمای کاشی شمال حیاط مدرسه', en: "The tiled bay of the seminary's court" },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.8, d: 1.4, h: 4.6 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-seminary', 'reference photos dh-seminary-corner, v-N71oR-cell (SOURCES.md)'], budget: { tris: 6000, textures: 5 },
};
const TQ = '#79b4b8', TQ2 = '#5f9ea6', PALE = '#cfe2df', OC = '#d2a955', INK = '#2b2a35', INK2 = '#26201c', WH = '#ece8dc', CR = '#d8c9a2', BR = '#5a5347', M4 = (a, n) => ((a % n) + n) % n;
// a canvas in metres, y upward, w x h; and a field of small square tiles, each a little off in tone
const sheet = (w, h, ppm) => { const [c, g] = canvas(Math.round(w * ppm), Math.round(h * ppm)); g.setTransform(ppm, 0, 0, -ppm, 0, c.height); return [c, g]; };
function tiles(g, x0, y0, x1, y1, q, col, seed = 5) { const R = rng(seed); for (let j = 0; y0 + j * q < y1; j++) for (let i = 0; x0 + i * q < x1; i++) { const c = col(i, j); if (!c) continue; g.fillStyle = c; g.fillRect(x0 + i * q, y0 + j * q, q * 1.02, q * 1.02); const v = R() - 0.5; g.fillStyle = v < 0 ? `rgba(20,30,40,${-v * 0.22})` : `rgba(255,255,255,${v * 0.24})`; g.fillRect(x0 + i * q, y0 + j * q, q, q); } }
// a traced piece, its rows read from the top, s metres broad, middle at x, y
export function kufic(g, piece, x, y, s, ink = INK, ground = WH, turn = 0, mirror = false) { const N = piece.rows.length, W = piece.rows[0].length, q = s / Math.max(N, W); g.save(); g.translate(x, y); g.rotate(-turn * Math.PI / 2); g.scale(mirror ? -1 : 1, 1); g.fillStyle = ground; g.fillRect(-W * q / 2, -N * q / 2, W * q, N * q); g.fillStyle = ink; piece.rows.forEach((r, j) => [...r].forEach((c, i) => { if (c === '1') g.fillRect((i - W / 2) * q, (N / 2 - 1 - j) * q, q * 1.03, q * 1.03); })); g.restore(); }
// a piece's words where they are read; of a piece read only in part, the part: the name of God
const read = (k) => { const K = KUFIC[k], p = K?.parts?.['الله']; return !K ? null : K.read ? K : p ? { rows: K.rows.slice(p[1], p[1] + p[3]).map((r) => r.slice(p[0], p[0] + p[2])) } : null; };
const frame = (g, x, y, s, t, col) => { g.fillStyle = col; for (const [a, b, c, d] of [[-s, -s, 2 * s, t], [-s, s - t, 2 * s, t], [-s, -s, t, 2 * s], [s - t, -s, t, 2 * s]]) g.fillRect(x + a, y + b, c, d); };
const poly = (g, P, fill, line, w) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = line; g.lineWidth = w; g.stroke(); } };

// the corners over the arch, 3.55 m broad: rows of Kufic squares 0.5 m apart, the two kinds by turns, small dark lozenges in the gaps
export const CORNER = [3.55, 1.95];
function cornerSheet() {
  const [W, H] = CORNER, [c, g] = sheet(W, H, 330), q = 0.0225; tiles(g, 0, 0, W, H, q, (i, j) => { const a = M4(i, 22), b = M4(j, 21), d = Math.abs(a - 11) + Math.abs(b - 10); return d === 0 ? OC : d === 1 ? INK : d < 4 ? WH : d === 4 ? OC : (i * 7 + j * 5) % 11 === 0 ? OC : (i + j) % 2 ? TQ : (i * 3 + j) % 5 === 0 ? PALE : TQ2; });
  for (const s of [-1, 1]) for (let n = 0; n < 4; n++) for (let m = 0; m < 4; m++) { const x = W / 2 + s * (W / 2 - 0.27 - n * 0.495), y = H - 0.27 - m * 0.4725, p = (n + m) % 2 ? null : read(s < 0 ? 'spandrelL1' : 'spandrelR1'); if (s * (x - W / 2) < 0.1) continue; g.fillStyle = WH; g.fillRect(x - 0.185, y - 0.185, 0.37, 0.37); g.fillStyle = INK; for (const e of [-1, 1]) for (const f of [-1, 1]) for (const [w, h] of [[0.12, 0.022], [0.022, 0.12]]) g.fillRect(Math.min(x + e * 0.165, x + e * (0.165 - w)), Math.min(y + f * 0.165, y + f * (0.165 - h)), w, h); for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { poly(g, [[x + e * 0.17 + f * 0.05, y + f * 0.17 + e * 0.05], [x + e * 0.235, y + f * 0.235], [x + e * 0.17 - f * 0.05, y + f * 0.17 - e * 0.05]], WH); g.fillRect(x + e * 0.205 - 0.011, y + f * 0.205 - 0.011, 0.022, 0.022); g.fillStyle = INK; } if (p) kufic(g, p, x, y, 0.235); else tiles(g, x - 0.135, y - 0.135, x + 0.135, y + 0.13, 0.0225, (i, j) => (Math.abs(i - 6) + Math.abs(j - 6) === 4 ? INK : null)); }
  return tex(c, false);
}
// the vault, unrolled: across the arch by its depth. Pale ribs cross in lozenges that grow toward the springing; in every mesh rows of small dark tiles; the crown a net of dark lines round stars
function vaultSheet(len, d) {
  const [c, g] = sheet(len, d, 300), R = rng(31); g.fillStyle = CR; g.fillRect(0, 0, len, d); const cell = 0.36, n = Math.ceil(len / cell) + 1;
  for (let j = -1; j < 9; j++) for (let i = -1; i <= n; i++) { const x = len / 2 + (i - n / 2 + (j & 1 ? 0.5 : 0)) * cell, y = j * 0.2, a = cell * 0.41, b = 0.2 * 0.8; g.save(); g.beginPath(); g.moveTo(x, y - b); g.lineTo(x + a, y); g.lineTo(x, y + b); g.lineTo(x - a, y); g.closePath(); g.clip(); const k = Math.floor(R() * 3); g.fillStyle = k === 1 ? '#8f8a74' : '#a79b7a'; g.fillRect(x - a, y - b, 2 * a, 2 * b);
    tiles(g, x - a, y - b, x + a, y + b, 0.02, (u, v) => { const p = u - Math.round(a / 0.02), t = v - Math.round(b / 0.02), e = Math.abs(p) + Math.abs(t); return e % 4 === 0 ? BR : e % 4 === 2 && k ? TQ2 : null; }, i * 7 + j); g.restore(); poly(g, [[x, y - b], [x + a, y], [x, y + b], [x - a, y]], null, '#4c463c', 0.007); }
  { const w = 1.5, x0 = len / 2 - w / 2; g.save(); g.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24, z = i % 2 ? 0.07 : -0.02; g.lineTo(x0 + w * t, d * 0.1 + z); } g.lineTo(x0 + w, d); g.lineTo(x0, d); g.closePath(); g.clip(); g.fillStyle = '#8b816a'; g.fillRect(x0, 0, w, d); tiles(g, x0, 0, x0 + w, d, 0.019, (i, j) => ((i + j) % 4 === 0 ? BR : (i - j) % 6 === 0 ? '#6c8f8c' : null), 9);
    for (let i = -3; i <= 3; i++) for (const y of [0.3, 0.72, 1.14]) { const x = len / 2 + i * 0.25 + (y === 0.72 ? 0.125 : 0); poly(g, [[x, y - 0.15], [x + 0.11, y], [x, y + 0.15], [x - 0.11, y]], y === 0.72 ? '#b38a4a' : '#9c9074', '#2e2a26', 0.014); poly(g, [[x, y - 0.075], [x + 0.055, y], [x, y + 0.075], [x - 0.055, y]], null, '#2e2a26', 0.011); } for (let i = -6; i <= 6; i++) for (const s of [-1, 1]) { g.strokeStyle = '#2e2a26'; g.lineWidth = 0.012; g.beginPath(); g.moveTo(len / 2 + i * 0.25, 0); g.lineTo(len / 2 + i * 0.25 + s * 0.85, d); g.stroke(); } g.restore(); }
  return tex(c, false);
}
// the back wall under the vault, 3.4 x 1.8 m, its foot at y 0: the great pointed panel, a curved one on each side with a standing lozenge, dotted seams between
export const WALL = [3.4, 1.8];
function wallSheet() {
  const [W, H] = WALL, [c, g] = sheet(W, H, 380), x0 = W / 2, q = 0.0195; g.fillStyle = CR; g.fillRect(0, 0, W, H);
  const ground = (i, j) => { const a = M4(i, 12), b = M4(j, 12), e = Math.abs(a - 6) + Math.abs(b - 6); return e === 0 ? INK : e < 3 ? OC : e === 3 ? WH : (i + j) % 3 === 0 ? '#e4dfc9' : (i * 5 + j * 3) % 7 === 0 ? PALE : TQ; }, inside = (P, f) => { g.save(); g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); f(); g.restore(); };
  const seam = (P, col = INK) => { g.save(); g.setLineDash([0.02, 0.02]); poly(g, P, null, WH, 0.05); g.setLineDash([0.018, 0.022]); poly(g, P, null, col, 0.028); g.restore(); }, big = arch({ x: x0, w: 2.02, y0: 0.02, spring: 0.34, apex: 1.17 }, 16);
  inside(big, () => { tiles(g, x0 - 1.02, 0, x0 + 1.02, 1.2, q, ground);
    /* the two great Kufic squares: only one word of each is certain and its last letter came out broken, so they carry none yet */ for (const s of [-1, 1]) { const x = x0 + s * 0.6, y = 0.42; g.fillStyle = INK; for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if (Math.abs(i) + Math.abs(j) === 9 || (Math.abs(i) + Math.abs(j) === 8 && Math.max(Math.abs(i), Math.abs(j)) > 6)) g.fillRect(x + i * 0.05 - 0.02, y + j * 0.05 - 0.02, 0.04, 0.04); g.fillStyle = WH; g.fillRect(x - 0.255, y - 0.255, 0.51, 0.51); frame(g, x, y, 0.245, 0.016, INK); tiles(g, x - 0.2145, y - 0.2145, x + 0.2145, y + 0.2145, q, (i, j) => { const e = Math.max(Math.abs(i - 10.5), Math.abs(j - 10.5)), o = Math.abs(i - 10.5) + Math.abs(j - 10.5); return e > 8 && e < 10 ? INK : o < 7 && Math.floor(o) % 3 === 0 ? INK : null; }, 12); }
    const t = read('overWindow'); g.fillStyle = WH; g.fillRect(x0 - 0.24, 0.79, 0.48, 0.24); if (t) kufic(g, t, x0, 0.91, 0.42); for (const [x, y] of [[-0.33, 0.74], [0.33, 0.74]]) tiles(g, x0 + x - 0.078, y - 0.078, x0 + x + 0.078, y + 0.078, q, (i, j) => { const e = Math.abs(i - 4) + Math.abs(j - 4); return e === 0 || e === 3 || e === 4 ? INK : e < 4 ? WH : null; }); }); seam(big);
  for (const s of [-1, 1]) { const X = (v) => x0 + s * v, P = [[X(1.1), 0.02], [X(1.62), 0.02], [X(1.6), 0.4], [X(1.45), 0.72], [X(1.24), 0.86], [X(1.1), 0.74]]; inside(P, () => { tiles(g, Math.min(X(1.08), X(1.66)), 0, Math.max(X(1.08), X(1.66)), 0.9, q, ground, 8); for (const [y, r] of [[0.14, 0.085], [0.4, 0.16], [0.64, 0.085]]) { poly(g, [[X(1.35), y - r], [X(1.35) + r, y], [X(1.35), y + r], [X(1.35) - r, y]], WH, INK, 0.018); poly(g, [[X(1.35), y - r * 0.5], [X(1.35) + r * 0.5, y], [X(1.35), y + r * 0.5], [X(1.35) - r * 0.5, y]], OC, INK, 0.014); } }); seam(P); }
  // over the panels the ribs' first meshes
  for (let i = -4; i <= 4; i++) { const x = x0 + i * 0.32, y = 1.36 - Math.abs(i) * 0.14, a = 0.13, b = 0.1, P = [[x, y - b], [x + a, y], [x, y + b], [x - a, y]]; inside(P, () => { g.fillStyle = '#948b74'; g.fillRect(x - a, y - b, 2 * a, 2 * b); tiles(g, x - a, y - b, x + a, y + b, q, (u, v) => ((u + v) % 3 === 0 ? BR : (u - v) % 4 === 0 ? TQ2 : null), i + 20); }); poly(g, P, null, '#4c463c', 0.009); }
  return tex(c, false);
}
// the lobed niches: 0.46 x 1.4 m, lozenges by steps of small tiles in black, white, amber, turquoise (v-N71oR-cell); 'zig' the broad one beside the door: standing lozenges close together
export const NICHE = [0.46, 1.4];
function nicheSheet() { const [W, H] = NICHE, [c, g] = sheet(W, H, 420), q = 0.0192, n = Math.round(W / q); tiles(g, 0, 0, W, H, q, (i, j) => { if (i < 1 || i >= n - 1) return (i + j) % 2 ? INK : WH; const a = i - (n - 1) / 2, d = M4(Math.abs(a) + Math.abs(M4(j, 24) - 12), 12); return [OC, OC, INK, WH, WH, INK, TQ, TQ, INK, WH, INK, OC][Math.floor(d)]; }); return tex(c, false); }
// the band under the vault, 0.13 m high: square Kufic of near-black tiles on amber (letters/seminary-band.js), a wall's sheet w metres long; without rows, amber only: the right side wall, where it cannot be read
function bandSheet(rows, w) { const [c, g] = sheet(w, 0.13, 640); g.fillStyle = '#cfae72'; g.fillRect(0, 0, w, 0.13); tiles(g, 0, 0, w, 0.13, 0.021, () => '#cfae72', 17); const n = rows?.[0].length, a = w / n, b = 0.0106; g.fillStyle = INK2; rows?.forEach((r, j) => { for (let i = 0; i < n; i++) if (r[i] === '1') g.fillRect(i * a, 0.0173 + (8 - j) * b, a * 1.03, b * 1.04); }); return tex(c, false); }
// cream glazed brick, 25 by 7 cm, fine joints, some tones; 1 x 0.98 m
function creamSheet() { const [c, g] = sheet(1, 0.98, 420), R = rng(44); g.fillStyle = '#b8a888'; g.fillRect(0, 0, 1, 0.98); for (let j = 0; j < 14; j++) for (let i = -1; i < 4; i++) { const v = 0.95 + R() * 0.08, x = i * 0.25 + (j & 1 ? 0.125 : 0); for (const X of [x, x + 1]) { g.fillStyle = `rgb(${228 * v | 0},${207 * v | 0},${158 * v | 0})`; g.fillRect(X + 0.004, j * 0.07 + 0.004, 0.242, 0.062); } } return tex(c); }
// the window's pierced plate: turquoise with rows of round holes
function pierceSheet() { const [c, g] = sheet(0.46, 0.72, 420); g.fillStyle = '#2f8f98'; g.fillRect(0, 0, 0.46, 0.72); for (let j = 0; j < 10; j++) for (let i = -1; i < 6; i++) { const x = 0.046 + i * 0.092 + (j & 1 ? 0.046 : 0), y = 0.04 + j * 0.078; for (const [r, k, dx] of [[0.036, '#1c6a74', 0], [0.032, '#0f1c22', 0.004]]) { g.fillStyle = k; g.beginPath(); g.arc(x + dx, y, r, 0, 7); g.fill(); } } return tex(c, false); }
export const SHEETS = { bayCorner: cornerSheet, bayVault: () => vaultSheet(LEN, 1.4), bayWall: wallSheet, bayNiche: nicheSheet, bayBand: () => bandSheet(BAND.back, 3.35), bayBandL: () => bandSheet(BAND.left, 1.4), bayBandR: () => bandSheet(null, 1.4), bayPierce: pierceSheet, creamBrick: creamSheet };
const ARCH = { w: 3.35, rise: 1.5, pow: 2.3 }, LEN = (() => { let l = 0; const g = nicheGeometry({ w: ARCH.w, spring: 0, apex: ARCH.rise, y0: -0.01, d: 1, n: 10 }), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) if (n.getZ(i) === 0 && n.getY(i) !== 0) l = Math.max(l, u.getX(i)); return l; })();

// the bay in the frame of the court's side wall (local x along it, the face at z = 0): a = { x, w, y0, spring, apex }, d deep
export function bay(S, M, a, d) {
  const yb = a.y0 + 2.27, hw = a.w / 2, [CW, CH] = CORNER, top = a.apex + 0.33;
  S.add(M.bayCorner, face([[a.x - hw - 0.1, a.spring - 0.1], [a.x + hw + 0.1, a.spring - 0.1], [a.x + hw + 0.1, top], [a.x - hw - 0.1, top]], [arch({ ...a, y0: a.spring - 0.1 })], { u0: a.x - CW / 2, su: CW, v0: top - CH, sv: CH }).translate(0, 0, 0.014));
  S.add(M.render, moulding(arch({ ...a, y0: a.spring - 0.1 }, 16), 0.09, 0.05));
  // walls up to the springing in cream glazed brick, the vault over them with its own sheet
  { const g = nicheGeometry({ w: a.w, spring: a.spring, apex: a.apex, y0: a.y0, d, n: 10, back: false }), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, side = new Bag(); const V = [[], [], []], W = [[], [], []]; for (let i = 0; i < p.count; i++) { const t = Math.abs(n.getX(i)) === 1 ? W : V; t[0].push(p.getX(i) + a.x, p.getY(i), p.getZ(i)); t[1].push(n.getX(i), n.getY(i), n.getZ(i)); t[2].push(...(t === V ? [u.getX(i) / LEN, u.getY(i) / d] : [u.getX(i), u.getY(i)])); } void side;
    for (const [t, m] of [[V, M.bayVault], [W, M.creamBrick]]) { const q = g.clone(); q.setAttribute('position', new p.constructor(new Float32Array(t[0]), 3)); q.setAttribute('normal', new p.constructor(new Float32Array(t[1]), 3)); q.setAttribute('uv', new p.constructor(new Float32Array(t[2]), 2)); S.add(m, q); } }
  S.add(M.creamBrick, box(a.x - hw, a.x + hw, a.y0, yb, -d - 0.02, -d)); S.add(M.bayWall, face(arch({ x: a.x, w: a.w + 0.02, y0: yb, spring: a.spring, apex: a.apex + 0.01, pow: ARCH.pow }, 20), [], { u0: a.x - WALL[0] / 2, su: WALL[0], v0: yb, sv: WALL[1] }).translate(0, 0, -d + 0.002));
  // the amber band with its writing round the three walls, a thin ledge over it
{ const band = (w) => face([[0, yb - 0.13], [w, yb - 0.13], [w, yb], [0, yb]], [], { u0: 0, su: w, v0: yb - 0.13, sv: 0.13 }); S.add(M.bayBand, band(a.w).translate(a.x - hw, 0, -d + 0.012)); S.add(M.bayBandL, band(d).rotateY(Math.PI / 2).translate(a.x - hw + 0.012, 0, 0)); S.add(M.bayBandR, band(d).rotateY(-Math.PI / 2).translate(a.x + hw - 0.012, 0, -d)); }
  S.add(M.render, box(a.x - hw, a.x + hw, yb, yb + 0.03, -d, -d + 0.05));
  // the pierced window; under it the brown door: two leaves, each with two white panes
  { const o = { x: a.x, w: 0.46, y0: yb + 0.03, spring: yb + 0.5, apex: yb + 0.72 }; S.add(M.bayPierce, face(arch(o), [], { u0: a.x - 0.23, su: 0.46, v0: yb + 0.03, sv: 0.72 }).translate(0, 0, -d + 0.014)); S.add(M.render, moulding(arch(o), 0.03, 0.035).translate(0, 0, -d)); }
  { const z = -d, y = a.y0, w = 0.62; S.add(M.semDoor, box(a.x - w - 0.07, a.x + w + 0.07, y, y + 2.08, z, z + 0.05)); for (const s of [-1, 1]) { S.add(M.semDoor, box(a.x + s * w / 2 - w / 2 + 0.01, a.x + s * w / 2 + w / 2 - 0.01, y + 0.02, y + 2.0, z + 0.05, z + 0.085)); for (const [q, r] of [[0.3, 1.02], [1.14, 1.9]]) for (const e of [-0.5, 0.5]) S.add(M.render, box(a.x + s * w / 2 + e * 0.25 - 0.09, a.x + s * w / 2 + e * 0.25 + 0.09, y + q, y + r, z + 0.085, z + 0.09)); } }
  // a lobed niche on each side of the door, one more on each side wall, plaster round them
  const lobes = (x, w, y0, h) => { const P = [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y0 + h * 0.74]], r = w / 2; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI; P.push([x + Math.cos(t) * r * (0.86 + 0.14 * Math.abs(Math.cos(t * 2.5))), y0 + h * 0.76 + Math.sin(t) * h * 0.24 * (0.86 + 0.14 * Math.abs(Math.cos(t * 2.5)))]); } P.push([x - w / 2, y0 + h * 0.74]); return P; }, niche = (x, w, set) => { const P = lobes(x, w, a.y0 + 0.62, 1.4); set(M.bayNiche, face(P, [], { u0: x - w / 2, su: w, v0: a.y0 + 0.62, sv: NICHE[1] })); set(M.render, moulding(P, 0.045, 0.035, true)); };
  for (const s of [-1, 1]) { niche(a.x + s * 1.2, s > 0 ? 0.62 : 0.5, (m, g) => S.add(m, g.translate(0, 0, -d + 0.006))); niche(-s * d * 0.55, 0.46, (m, g) => S.add(m, g.rotateY(-s * Math.PI / 2).translate(a.x + s * (hw - 0.006), 0, 0))); }
  S.add(M.plinth, box(a.x - hw, a.x + hw, a.y0 - 0.46, a.y0, -d, 0.12));
}
export function build(ctx) { const M = shared(ctx).M, S = new Bag('seminary-bay'); bay(S, M, { x: 0, w: ARCH.w, y0: 0.87, spring: 3.06, apex: 4.56 }, 1.4); return S.group(); }
