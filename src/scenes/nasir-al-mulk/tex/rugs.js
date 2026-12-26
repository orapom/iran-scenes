// The prayer hall's hand-knotted rugs and runners (drawn, refs r01, r04, r07, r08, r11, r15).
import { rng } from "../../../noise.js";
import { canvas, tex, flower } from "./sheet.js";
const TAU = Math.PI * 2;

// ---- the rugs: seven different ones (r08, r11). Each a quarter drawn and mirrored: a field dense with vines and small
// flowers, lobed cream or navy corner pieces, a lobed medallion with pendants (or an all-over field, or a lozenge
// medallion), a broad border of palmettes between narrow guards. 1088 x 1632 px for about 2.6 x 3.9 m.
const NAVY = '#1b2140', CREAM = '#e2d3b0', RED = '#a3161f';
const STYLES = [
  // field, corner ground, medallion (rim, inside), core, border, guard; med: [reach across, along, lobes, squareness (1 a lozenge, 2 an oval)]
  { field: '#84161f', corner: '#bba888', med: NAVY, inn: '#d8c9a8', core: '#7d1722', border: '#1f1f3a', guard: '#b3937a', shape: [0.50, 0.30, 12, 1.25], bay: 5 },   // r11's nearest: an open red field, a navy lozenge with a cream heart
  { field: '#741722', corner: '#2a2440', med: '#33243a', inn: '#8f1c2a', core: '#c9a98c', border: '#5e1622', guard: '#9c7f58', shape: [0.46, 0.36, 16, 2], bay: 4 },
  { field: '#86141f', corner: '#c2b192', med: '#3a2a4c', inn: '#d6c7a6', core: '#7f1a25', border: '#6a1620', guard: '#c0a684', shape: [0.45, 0.33, 16, 1.8], bay: 6 },   // r08's nearest
  { field: '#8f7a4c', corner: '#76202a', med: '#4a2438', inn: '#b8a06c', core: '#76202a', border: '#561722', guard: NAVY, shape: [0.44, 0.30, 12, 1.5], bay: 4 },      // the gold-ground one (r02, r08)
  { field: '#65141d', corner: '#23233f', med: null, inn: null, core: CREAM, border: NAVY, guard: '#b3937a', shape: null, bay: 5 },                                     // all over scrolls (r02's nearest)
  { field: '#7c1a25', corner: '#a98468', med: '#2c3d5e', inn: '#c2ae88', core: '#701a26', border: '#701a26', guard: '#a98468', shape: [0.52, 0.40, 8, 1.7], bay: 5 },
  { field: '#23253f', corner: '#801c28', med: '#801c28', inn: '#c2ae88', core: NAVY, border: '#701a24', guard: '#b3937a', shape: [0.48, 0.32, 12, 1.4], bay: 4 },
];
// a rug is a quarter drawn and mirrored: a clear field with a few long stems, scalloped corner pieces, a lobed medallion with a
// pendant, straight guards and a border of palmettes (r08, r11, r15)
export const RUGS = STYLES.length;
export function rugTexture(n) {
    const st = STYLES[n];
    const W = 640, H = 960, w = W / 2, h = H / 2, Z = 1.9, [c, g] = canvas(W * Z, H * Z), [qc, q] = canvas(w * Z, h * Z), R = rng(101 + n * 7); g.scale(Z, Z); q.scale(Z, Z);
    const light = ['#d8c6a0', '#c0808a', '#b8924e', '#7d8ea6', '#cfae98'], dark = ['#4a0a14', NAVY, '#3f5a44', '#6d1a22'], B = 92;   // B: the border's width
    q.lineCap = q.lineJoin = 'round';
    // a stem: a curve that winds in on itself, leaves along it in pairs, a blossom at its end and a bud or two on the way
    const stem = (x, y, a, L, curl, r, ink, blooms, lw = 1.5) => {
      const pts = []; let px = x, py = y, d = a; const N = 26; for (let i = 0; i <= N; i++) { pts.push([px, py, d]); d += curl * (0.35 + 1.5 * i / N) / N; px += Math.cos(d) * L / N; py += Math.sin(d) * L / N; }
      q.strokeStyle = ink; q.lineWidth = lw; q.beginPath(); for (const [X, Y] of pts) q.lineTo(X, Y); q.stroke();
      for (let i = 4; i < N - 1; i += 5) { const [X, Y, D] = pts[i]; for (const s of [-1, 1]) { q.fillStyle = i % 2 ? dark[2] : ink; q.beginPath(); q.ellipse(X + Math.cos(D + s) * r * 0.6, Y + Math.sin(D + s) * r * 0.6, r * 0.55, r * 0.2, D + s * 0.8, 0, TAU); q.fill(); } }
      const [ex, ey] = pts[N]; flower(q, ex, ey, r * 1.25, 8, blooms[1], blooms[0], a); flower(q, ex, ey, r * 0.8, 6, blooms[0], blooms[2], a + 0.3); const [bx, by] = pts[12]; flower(q, bx, by, r * 0.62, 5, blooms[2], blooms[1], a);
    };
    const inks = st.field === '#8f7a4c' ? ['#5a2a24', '#2c3d5e'] : ['#c2a26a', '#8a9a86'];
    // a closed curve round (w, h): a superellipse with cusps between its lobes; k its size
    const ring = (rx, ry, m, lob, amp, k = 1) => { q.beginPath(); for (let i = 0; i <= 260; i++) { const a = i / 260 * TAU, C = Math.abs(Math.cos(a)), S = Math.abs(Math.sin(a)), f = k * (1 - amp + amp * Math.sqrt(Math.abs(Math.sin(lob / 2 * a)))) / Math.pow(Math.pow(C, m) + Math.pow(S, m), 1 / m); q.lineTo(w + Math.cos(a) * rx * f, h + Math.sin(a) * ry * f); } q.closePath(); };
    const edge = (o, i) => { q.strokeStyle = o; q.lineWidth = 5; q.stroke(); q.strokeStyle = i; q.lineWidth = 1.8; q.stroke(); };
    // the corner's ground with its own scrolls, then over it the field, its edge scalloped
    const fw = w - B, fh = h - B; q.fillStyle = st.corner; q.fillRect(0, 0, w, h);
    const pale = parseInt(st.corner.slice(1, 3), 16) > 140, cInk = pale ? ['#7d2a34', '#4a5a4c'] : ['#b8965a', '#8a5a5c'];
    for (let i = 0; i < 260; i++) stem(B + R() * fw * 0.9, B + R() * fh * 0.75, R() * TAU, 13 + R() * 9, (i % 2 ? 1 : -1) * 3.4, 2.0, cInk[i % 2], pale ? ['#a02a38', '#d3b48e', '#2c3d5e'] : ['#d8c6a0', '#a8455c', '#b8924e'], 1.2);
    if (st.shape) { ring(fw * 1.0, fh * 0.93, 2.7, st.bay * 4, 0.17); q.fillStyle = st.field; q.fill(); edge(st.med, CREAM); q.save(); q.clip(); } else { q.fillStyle = st.field; q.fillRect(B, B, w, h); q.save(); }
    // the field's stems: few and long round the medallion; over the whole of the one that has none, row on row
    if (st.shape) { const rx = st.shape[0] * fw, ry = st.shape[1] * fh; for (let i = 0; i < 16; i++) { const a = Math.PI + (i + 0.5) / 16 * Math.PI / 2, x = w + Math.cos(a) * rx * 1.12, y = h + Math.sin(a) * ry * 1.16; stem(x, y, a + (i % 2 ? 0.5 : -0.5), 50 + R() * 40, (i % 2 ? -1 : 1) * 3.0, 4.2, inks[i % 2], [light[i % 5], dark[1], light[(i + 2) % 5]]); }
      // between them small sprays, row on row to the edge, close as on the real ones (r11, r39): a flower to every hand's breadth
      for (let j = 0, i = 0; j * 15 < fh; j++) for (let k = 0; k * 16 < fw; k++, i++) { const x = B + (k + (j % 2) / 2 + (R() - 0.5) * 0.5) * 16, y = B + (j + (R() - 0.5) * 0.5) * 15; stem(x, y, R() * TAU, 11 + R() * 8, (i % 2 ? 1 : -1) * 3.0, 1.9, inks[i % 2], [light[(i + 1 + j) % 5], dark[(i + j) % 2], light[(i * 3) % 5]], 0.85); }
    } else for (let i = 0; i < 12; i++) for (let j = 0; j < 18; j++) stem(B + 8 + i * 21 + (j % 2) * 10, B + 8 + j * 23, (i + j) * 1.3, 24, ((i + j) % 2 ? 1 : -1) * 3.8, 3.3, inks[(i + j) % 2], [light[(i * 2 + j) % 5], dark[(i + j) % 2], light[(i + j + 2) % 5]], 1.3);
    q.restore();
    // pointed leaf-shaped blossoms where the scallops meet, on the long and the short side (r08)
    if (st.shape) for (const [x, y, a] of [[w, B + 34, 0], [B + 30, h, -Math.PI / 2], [B + fw * 0.33, B + fh * 0.42, -0.75]]) { q.save(); q.translate(x, y); q.rotate(a); for (let k = 0; k < 9; k++) flower(q, Math.cos(k / 9 * TAU) * 15, Math.sin(k / 9 * TAU) * 13 + 1, 4, 5, light[k % 5], '#a3303a', k); for (const [k, col] of [[0.6, st.med], [0.5, '#b8736a'], [0.36, st.med], [0.2, CREAM]]) { q.fillStyle = col; q.beginPath(); q.moveTo(0, 34 * k); q.bezierCurveTo(30 * k, 14 * k, 26 * k, -20 * k, 0, -24 * k); q.bezierCurveTo(-26 * k, -20 * k, -30 * k, 14 * k, 0, 34 * k); q.fill(); } q.restore(); }
    if (st.shape) {
      const [ax, ay, lob, m] = st.shape, rx = ax * fw, ry = ay * fh;
      // the pendant, then the medallion: a dark rim full of small blossoms, a paler lobed inside, a core
      q.save(); q.translate(w, h - ry * 1.17); for (const [k, col] of [[0.7, st.med], [0.56, st.inn], [0.36, st.med], [0.18, st.core]]) { q.fillStyle = col; q.beginPath(); q.moveTo(0, -26 * k); q.bezierCurveTo(12 * k, -12 * k, 26 * k, -10 * k, 22 * k, 6 * k); q.bezierCurveTo(16 * k, 16 * k, 8 * k, 14 * k, 0, 24 * k); q.bezierCurveTo(-8 * k, 14 * k, -16 * k, 16 * k, -22 * k, 6 * k); q.bezierCurveTo(-26 * k, -10 * k, -12 * k, -12 * k, 0, -26 * k); q.fill(); } q.restore();
      ring(rx, ry, m, lob, 0.13); q.fillStyle = st.med; q.fill(); edge(dark[0], CREAM);
      for (const [n2, k2, r2] of [[24, 0.9, 3.6], [20, 0.78, 5], [18, 0.69, 3.2]]) for (let i = 0; i <= n2; i++) { const a = Math.PI + i / n2 * Math.PI / 2, f = k2 / Math.pow(Math.pow(Math.abs(Math.cos(a)), m) + Math.pow(Math.abs(Math.sin(a)), m), 1 / m); flower(q, w + Math.cos(a) * rx * f, h + Math.sin(a) * ry * f, i % 2 ? r2 * 0.7 : r2, i % 2 ? 5 : 8, light[i % 5], i % 2 ? '#c79a4c' : '#a8303c', i); }
      ring(rx, ry, m, lob, 0.13, 0.64); q.fillStyle = st.inn; q.fill(); edge(st.core, CREAM); q.save(); q.clip(); for (let i = 0; i < 60; i++) { const a = Math.PI + R() * Math.PI / 2, t = 0.28 + R() * 0.36; stem(w + Math.cos(a) * rx * t, h + Math.sin(a) * ry * t, R() * TAU, 13, i % 2 ? 3 : -3, 2.2, '#7d2a34', ['#a02a38', '#2c3d5e', '#b8924e'], 1); } q.restore();
      ring(rx, ry, m, lob, 0.13, 0.32); q.fillStyle = st.core; q.fill(); edge(st.med, CREAM); for (let i = 0; i < 12; i++) flower(q, w + Math.cos(i / 12 * TAU) * rx * 0.2, h + Math.sin(i / 12 * TAU) * ry * 0.2, 3.4, 5, i % 2 ? CREAM : '#b8924e', st.med, i); flower(q, w, h, 9, 10, CREAM, st.med, 0.13);
    }
    // a palmette of the border: a fan of narrow leaves in a pointed calyx, tendrils at its sides
    const palm = (x, y, vert, i) => {
      q.save(); q.translate(x, y); q.rotate((vert ? Math.PI / 2 : 0) + (i % 2 ? Math.PI : 0)); q.scale(0.66, 0.66); const a = light[(i + n) % 5], b = dark[(i + n + 1) % 4];
      q.fillStyle = b; q.beginPath(); q.moveTo(0, -18); q.bezierCurveTo(14, -8, 15, 8, 0, 15); q.bezierCurveTo(-15, 8, -14, -8, 0, -18); q.fill(); q.strokeStyle = a; q.lineWidth = 1.6; q.stroke();
      for (let k = -3; k <= 3; k++) { q.fillStyle = k % 2 ? a : '#a3303a'; q.beginPath(); q.ellipse(k * 2.6, -2 - 3 * Math.cos(k * 0.5), 1.5, 7, k * 0.2, 0, TAU); q.fill(); }
      q.strokeStyle = a; for (const s of [-1, 1]) { q.beginPath(); q.arc(s * 17, 6, 7, 0, 4.2); q.stroke(); q.fillStyle = '#c79a4c'; q.beginPath(); q.arc(s * 17, 6, 2.4, 0, TAU); q.fill(); }
      q.restore();
    };
    // the border: guards, then palmettes and rosettes on a winding stem
    const strip = (o, wd, cl) => { q.fillStyle = cl; q.fillRect(o, o, w, wd); q.fillRect(o, o, wd, h); };
    strip(0, 9, dark[0]); strip(9, 14, st.guard); strip(23, 46, st.border); strip(69, 14, st.guard); strip(83, 5, dark[1]); strip(88, 4, CREAM);
    for (const vert of [false, true]) {
      const L = vert ? h : w, at = (t, o) => (vert ? [o, t] : [t, o]);
      for (const o of [16, 76]) for (let t = 14; t < L; t += 9) { const [x, y] = at(t, o); flower(q, x, y, 2.9, 5, (t / 9 | 0) % 2 ? '#a3303a' : '#5a5a72', CREAM, t); }
      q.strokeStyle = st.border === CREAM ? dark[2] : '#c79a4c'; q.lineWidth = 1.8; for (const ph of [0, Math.PI]) { q.beginPath(); for (let t = 23; t <= L; t += 3) q.lineTo(...at(t, 46 + Math.sin(t / 34 * Math.PI + ph) * 15)); q.stroke(); }
      for (let t = 46, i = 0; t <= L + 20; t += 34, i++) { const [x, y] = at(t, 46); palm(x, y, vert, i); for (const e of [-1, 1]) { flower(q, ...at(t + 17, 46 + e * 14), 3.8, 6, light[(i + 2 + e) % 5], '#6d1a22'); flower(q, ...at(t + 9 * e, 46 + 17 * e), 2.4, 5, light[(i + e + 5) % 5], dark[1]); } flower(q, ...at(t + 17, 46), 3.2, 5, '#c79a4c', CREAM); }
    }
    for (const [sx, sy, dx, dy] of [[1, 1, 0, 0], [-1, 1, W, 0], [1, -1, 0, H], [-1, -1, W, H]]) { g.save(); g.translate(dx, dy); g.scale(sx, sy); g.drawImage(qc, 0, 0, w, h); g.restore(); }
    // abrash (bands of a slightly different dye), wear, the knots' grain, fringes at the ends
    for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,220,190' : '30,0,10'},${0.03 + R() * 0.05})`; g.fillRect(0, R() * H, W, 20 + R() * 90); }
    for (let k = 0; k < 6000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,235,220'},${R() * 0.06})`; g.fillRect(R() * W, R() * H, 2, 2); }
    // the pile: worn paler along the middle where people walk, each row of knots catching the light a little differently
    for (let y = 0; y < H; y += 1.5) { g.fillStyle = `rgba(${R() < 0.5 ? '20,4,8' : '235,205,190'},${R() * 0.09})`; g.fillRect(0, y, W, 0.8); }
    for (let k = 0; k < 26; k++) { const x = R() * W, y = R() * H, r = 40 + R() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r), t = k % 3 ? '205,170,155' : '30,6,12'; gr.addColorStop(0, `rgba(${t},0.10)`); gr.addColorStop(1, `rgba(${t},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.fillStyle = '#d8cbb0'; g.fillRect(0, 0, W, 9); g.fillRect(0, H - 9, W, 9); g.fillStyle = 'rgba(90,70,50,0.5)'; for (let x = 0; x < W; x += 5) { g.fillRect(x + R() * 2, 0, 1.5, 9); g.fillRect(x + R() * 2, H - 9, 1.5, 9); }
    return tex(c, true, false);
}

// ---- the runners along the rows of columns, one from each column to the next (r02, r15): a madder-red field in a close lozenge
// net, a small flower in every mesh, and round it three borders, cream, navy with a zigzag, cream; fringes at the ends.
// 0.96 x 3.05 m (u across, v along)
export function runnerTexture() {
  const W = 420, H = 1334, [c, g] = canvas(W, H), R = rng(77), F = 22;
  g.fillStyle = '#8e1a28'; g.fillRect(0, 0, W, H);
  const n = 12, s = W / n; for (let j = -1; j < H / s * 2 + 1; j++) for (let i = 0; i <= n; i++) {
    const x = (i + (j & 1) / 2) * s, y = j * s / 2; g.fillStyle = (i + (j >> 1)) % 2 ? '#a8263a' : '#7d1322'; g.beginPath(); g.moveTo(x, y - s * 0.46); g.lineTo(x + s * 0.46, y); g.lineTo(x, y + s * 0.46); g.lineTo(x - s * 0.46, y); g.fill();
    g.strokeStyle = '#d39a92'; g.lineWidth = 1.6; g.stroke(); flower(g, x, y, 6.5, 4, '#e2c4b0', '#33243a', 0); for (const q of [-1, 1]) { g.fillStyle = '#33243a'; g.fillRect(x - 1.5, y + q * 9 - 1.5, 3, 3); }
  }
  let o = 0; const frame = (w, k) => { g.fillStyle = k; g.fillRect(o, F + o, w, H - 2 * F - 2 * o); g.fillRect(W - o - w, F + o, w, H - 2 * F - 2 * o); g.fillRect(o, F + o, W - 2 * o, w); g.fillRect(o, H - F - o - w, W - 2 * o, w); o += w; };
  const chain = (w, step, f) => { const m = o - w / 2; for (let y = F + o; y < H - F - o + 1; y += step) { f(m, y, 0); f(W - m, y, 0); } for (let x = m; x < W - m + 1; x += step) { f(x, F + m, 1); f(x, H - F - m, 1); } };
  frame(7, '#2a1020'); frame(20, CREAM); chain(20, 17, (x, y) => flower(g, x, y, 7.5, 4, '#8e1a28', '#2c3d5e', 0.78)); frame(4, '#2a1020');
  frame(30, NAVY); chain(30, 24, (x, y, h) => { g.fillStyle = '#b8323e'; g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x, y - 11); g.lineTo(x + 11, y); g.lineTo(x, y + 11); g.fill(); flower(g, x, y, 7, 6, CREAM, '#c79a4c', h); });
  frame(4, '#2a1020'); frame(16, '#c8b08c'); chain(16, 14, (x, y) => { g.fillStyle = '#701622'; g.fillRect(x - 3, y - 3, 6, 6); }); frame(5, '#2a1020');
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,232,214'},${R() * 0.1})`; g.fillRect(R() * W, F + R() * (H - 2 * F), 2, 2); }
  for (const y of [0, H - F]) { g.fillStyle = '#d8cbb0'; g.fillRect(0, y, W, F); g.fillStyle = 'rgba(70,50,36,0.6)'; for (let x = 0; x < W; x += 6) g.fillRect(x + R() * 2, y, 2, F); }
  return tex(c, true, false);
}
