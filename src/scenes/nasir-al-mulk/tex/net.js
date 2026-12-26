import { rng } from "../../../noise.js";
import { canvas, tex, flower } from "./sheet.js";
import { TAU, BLK, TUR, glaze, rose } from "./vault-kit.js";

// ---- the net's panels, 4 x 2 in one picture, each a square that the vault material lays as a lozenge between ribs (r01, r02, r05,
// r10, r11, r13): above, the middle aisle's four (blue and gold grounds with yellow scrolls and roses, the ribs black with a yellow wave); below, the side aisles' four (cut-tile stars, ten- and eight-pointed, in
// turquoise, buff, blue and white on black, the ribs buff brick)
let net = null;   // (shared by the west hall's vaults and the side rooms')
export const netTexture = () => (net ||= drawNet());
function drawNet(Q = 512) {
  const [c, g] = canvas(4 * Q, 2 * Q), R = rng(31), rib = Q * 0.085, m = Q / 2;
  for (let v = 0; v < 8; v++) {
    const mid = v < 4, i = (mid ? rib * 0.72 : rib) + 6, w = Q - 2 * i; g.save(); g.translate((v % 4) * Q, mid ? 0 : Q); g.beginPath(); g.rect(0, 0, Q, Q); g.clip();
    if (mid) {
      // blue and gold grounds in turn (r02, r13): the rib black with a yellow wave, two narrow borders, yellow scrolls that run out from
      // the middle in four mirrored quarters, a rose in every bend, a larger one in the heart
      const [bg, sc, bd, ln] = [['#27418c', '#d6ae48', '#c8dbe0', '#2f8f9c'], ['#bf9436', '#2c4a86', '#e9dcc0', '#a23f5c'], ['#7d3152', '#dcb65c', '#c8dbe0', '#27418c'], ['#c7a04a', '#1f5f6a', '#e9dcc0', '#27418c']][v];
      g.fillStyle = '#17161c'; g.fillRect(0, 0, Q, Q);
      for (const t of [0, 1]) for (const q of [rib * 0.36, Q - rib * 0.36]) { g.strokeStyle = '#d2ab4a'; g.lineWidth = 4; g.beginPath(); for (let k = 0; k <= 160; k++) { const p = k / 160 * Q, o = Math.sin(k / 160 * TAU * 16) * 6; g.lineTo(t ? q + o : p, t ? p : q + o); } g.stroke(); }
      g.fillStyle = bd; g.fillRect(i, i, w, w); g.fillStyle = ln; g.fillRect(i + 9, i + 9, w - 18, w - 18); for (let k = 0; k < 24; k++) for (const q of [i + 21, Q - i - 21]) for (const t of [0, 1]) { const p = i + 14 + (k + 0.5) / 24 * (w - 28); flower(g, t ? q : p, t ? p : q, 7.5, 5, k % 2 ? '#efe2c2' : '#d98a9d', k % 2 ? '#d98a9d' : '#efe2c2', k); }
      const j = i + 34; g.fillStyle = bd; g.fillRect(j - 4, j - 4, Q - 2 * j + 8, Q - 2 * j + 8); g.fillStyle = bg; g.fillRect(j, j, Q - 2 * j, Q - 2 * j);
      const [qc, q] = canvas(m, m), L = m - j; q.save(); q.translate(j, j); q.beginPath(); q.rect(0, 0, L, L); q.clip(); q.lineCap = 'round';
      for (let k = 0; k < 130; k++) { const x = R() * L, y = R() * L, r = 5 + R() * 8, o = R() * TAU; q.strokeStyle = k % 2 ? 'rgba(20,24,52,0.55)' : 'rgba(236,222,190,0.6)'; q.lineWidth = 1.5; q.beginPath(); q.arc(x, y, r, o, o + 3.6); q.stroke(); }
      const curls = [[0.62, 0.40, 0.24, 0.6, 1], [0.34, 0.66, 0.21, 3.4, -1], [0.27, 0.27, 0.17, 1.2, 1], [0.86, 0.72, 0.15, 5.0, -1], [0.75, 0.13, 0.12, 2.2, 1], [0.12, 0.83, 0.12, 0.4, -1]];
      for (const [lw, st] of [[8.5, '#17162a'], [4.6, sc]]) for (const [x, y, r, o, s] of curls) { q.strokeStyle = st; q.lineWidth = lw; q.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40, e = r * L * (1.25 - t); q.lineTo(x * L + Math.cos(o + s * t * 6) * e, y * L + Math.sin(o + s * t * 6) * e); } q.stroke(); }
      for (const [x, y, r] of curls) { for (const s of [-1, 1]) { q.fillStyle = '#2f7a68'; q.beginPath(); q.ellipse(x * L + s * r * L * 0.55, y * L + r * L * 0.3, r * L * 0.32, r * L * 0.14, s * 0.7, 0, TAU); q.fill(); } rose(q, x * L, y * L, r * L * 0.46, R, (x * 10) | 0); }
      for (let k = 0; k < 16; k++) rose(q, R() * L, R() * L, 5 + R() * 4, R, k); q.restore();
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { g.save(); g.translate(m, m); g.scale(sx, sy); g.translate(-m, -m); g.drawImage(qc, 0, 0); g.restore(); }
      g.fillStyle = bd; g.beginPath(); for (let k = 0; k <= 80; k++) { const t = k / 80 * TAU, r = 58 * (1 - 0.16 * Math.abs(Math.sin(t * 4))); g.lineTo(m + Math.cos(t) * r, m + Math.sin(t) * r); } g.fill(); g.strokeStyle = sc; g.lineWidth = 5; g.stroke(); rose(g, m, m, 38, R, 0);
    } else {
      g.fillStyle = '#cdb68c'; g.fillRect(0, 0, Q, Q); for (let k = 0; k < 20; k++) { const f = 0.9 + R() * 0.16; g.fillStyle = `rgb(${214 * f | 0},${192 * f | 0},${150 * f | 0})`; for (const q of [0, Q - rib]) { g.fillRect(q, k * Q / 20 + 1.5, rib, Q / 20 - 3); g.fillRect(k * Q / 20 + 1.5, q, Q / 20 - 3, rib); } }
      const V = v - 4, BU = '#dcc68f', PK = '#a8455c', gr = [BLK, BU, TUR, BLK][V];   // turquoise, black and buff, a red speck here and there (r11, r25, r39)
      g.fillStyle = [TUR, BLK, BLK, TUR][V]; g.fillRect(rib, rib, Q - 2 * rib, Q - 2 * rib); g.fillStyle = gr; g.fillRect(rib + 13, rib + 13, Q - 2 * rib - 26, Q - 2 * rib - 26);
      const n = v % 2 ? 8 : 10, A = [TUR, BLK, BU, BU][V], B = [BU, TUR, BLK, TUR][V], D = [TUR, BLK, BLK, '#2f6f9c'][V], IV = [BU, TUR, BU, PK][V];
      const jit = (k) => { const f = 0.8 + R() * 0.34, p = parseInt(k.slice(1), 16); return `rgb(${Math.min(255, (p >> 16) * f) | 0},${Math.min(255, (p >> 8 & 255) * f) | 0},${Math.min(255, (p & 255) * f) | 0})`; };   // every cut piece its own tone
      const po = (x, y, pts, k) => { g.fillStyle = jit(k); g.beginPath(); for (const [r, a] of pts) g.lineTo(x + Math.cos(a) * r + (R() - 0.5) * 2, y + Math.sin(a) * r + (R() - 0.5) * 2); g.closePath(); g.fill(); };
      // a star of cut pieces: the pointed core, its kites, small pentagons, darts, an outer ring
      const star = (x, y, r) => { const d = Math.PI / n; po(x, y, Array.from({ length: 2 * n }, (_, q) => [q % 2 ? r * 0.13 : r * 0.26, q * d]), D); for (let q = 0; q < n; q++) { const a = q / n * TAU;
        po(x, y, [[r * 0.2, a + d], [r * 0.34, a + d * 0.45], [r * 0.52, a + d], [r * 0.34, a + d * 1.55]], A); po(x, y, [[r * 0.34, a], [r * 0.5, a - d * 0.5], [r * 0.66, a], [r * 0.5, a + d * 0.5]], IV);
        po(x, y, [[r * 0.6, a + d * 0.62], [r * 0.6, a + d * 1.38], [r * 0.74, a + d * 1.5], [r * 0.84, a + d], [r * 0.74, a + d * 0.5]], B); po(x, y, [[r * 0.73, a], [r * 0.84, a - d * 0.42], [r * 1.0, a], [r * 0.84, a + d * 0.42]], D); po(x, y, [[r * 0.94, a + d * 0.55], [r * 1.06, a + d], [r * 0.94, a + d * 1.45]], IV); } };
      g.beginPath(); g.rect(i, i, w, w); g.clip(); for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) star(i + cx * w, i + cy * w, 128); star(m, m, 176);
      for (const [cx, cy] of [[0.5, 0], [0.5, 1], [0, 0.5], [1, 0.5]]) for (let q = 0; q < 8; q++) po(i + cx * w, i + cy * w, [[12, q / 8 * TAU], [30, q / 8 * TAU - 0.24], [44, q / 8 * TAU], [30, q / 8 * TAU + 0.24]], q % 2 ? A : IV);
    }
    glaze(g, Q, Q, R); g.restore();
  }
  return tex(c, true, false);
}
