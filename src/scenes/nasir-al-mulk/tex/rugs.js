// The prayer hall's hand-knotted rugs and runners (drawn, refs r01, r04, r07, r08, r11, r15).
import { rng } from "../../../tex.js";
import { canvas, tex, flower } from "./canvas.js";
const TAU = Math.PI * 2;

// ---- the rugs: seven different ones (r08, r11). Each a quarter drawn and mirrored: a field dense with vines and small
// flowers, lobed cream or navy corner pieces, a lobed medallion with pendants (or an all-over field, or a lozenge
// medallion), a broad border of palmettes between narrow guards. 1088 x 1632 px for about 2.6 x 3.9 m.
const NAVY = '#1b2140', CREAM = '#e2d3b0', RED = '#a3161f';
const STYLES = [
  { field: '#9c1626', corner: '#b08a78', med: NAVY, core: CREAM, border: '#1f1f3a', guard: '#a9826a', kind: 'lozenge', dens: 0.7 },   // r11's nearest: an open red field, a navy medallion with a cream heart
  { field: '#8f1c2a', corner: '#33243a', med: '#33243a', core: '#c9a98c', border: '#5e1622', guard: '#9c7f58', kind: 'lobed', dens: 1.1 },
  { field: '#8c1826', corner: NAVY, med: '#a27a5c', core: '#7f1520', border: '#23233f', guard: '#b3937a', kind: 'lobed', dens: 1.3 },
  { field: '#8f7a55', corner: '#76202a', med: '#76202a', core: '#c9b48c', border: '#561722', guard: NAVY, kind: 'lobed', dens: 1.2 },  // a gold-ground one (r08, r11 behind)
  { field: '#701622', corner: '#701622', med: null, core: CREAM, border: NAVY, guard: '#b3937a', kind: 'allover', dens: 1.5 },
  { field: '#94202e', corner: '#a98468', med: '#2c3d5e', core: '#c9b48c', border: '#701a26', guard: '#a98468', kind: 'star', dens: 1.1 },
  { field: '#23253f', corner: '#801c28', med: '#801c28', core: '#c9b48c', border: '#701a24', guard: '#b3937a', kind: 'lozenge', dens: 1.2 },
];
export function rugTextures() {
  return STYLES.map((st, n) => {
    const W = 640, H = 960, w = W / 2, h = H / 2, Z = 1.7, [c, g] = canvas(W * Z, H * Z), [qc, q] = canvas(w * Z, h * Z), R = rng(101 + n * 7); g.scale(Z, Z); q.scale(Z, Z);
    const light = ['#cdb894', '#b8606c', '#a8824a', '#73879a', '#c9a698'], dark = ['#4a0a14', NAVY, '#3f5a44', '#6d1a22'];
    q.lineCap = 'round';
    const sprays = (N, x0, y0, x1, y1) => {   // short curling stems, each with leaves and a flower or two
      for (let k = 0; k < N * 2.2; k++) {
        const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), a = R() * TAU, L = 6 + R() * 9, s = R() < 0.5 ? 1 : -1;
        q.strokeStyle = dark[k % 4]; q.lineWidth = 0.8; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * L * 0.6 + Math.cos(a + 1.57) * s * 9, y + Math.sin(a) * L * 0.6 + Math.sin(a + 1.57) * s * 9, x + Math.cos(a) * L, y + Math.sin(a) * L); q.stroke();
        for (let i = 0; i < 3; i++) { q.fillStyle = [dark[2], '#7f97a8', '#c79a4c'][i]; q.beginPath(); q.ellipse(x + Math.cos(a) * L * (0.3 + i * 0.2) + 2.4 * s, y + Math.sin(a) * L * (0.3 + i * 0.2), 2.1, 0.9, a + s * 0.8, 0, TAU); q.fill(); }
        flower(q, x + Math.cos(a) * L, y + Math.sin(a) * L, 1.5 + R() * 2.1, 5 + (k % 3), light[k % 5], k % 2 ? '#c79a4c' : dark[k % 4], R() * 6);
      }
    };
    const B = 92;                                           // the border's width
    q.fillStyle = st.field; q.fillRect(0, 0, w, h); sprays(780 * st.dens, B, B, w, h);
    // a lobed edge between two points round a centre, in polar form about (cx, cy)
    const lobes = (cx, cy, rx, ry, k, amp, cl, line) => { q.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU, f = 1 - amp * Math.abs(Math.sin(k / 2 * a)) - amp * 0.4 * Math.abs(Math.sin(k * a)); q.lineTo(cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f); } q.closePath(); q.fillStyle = cl; q.fill(); q.strokeStyle = line; q.lineWidth = 3; q.stroke(); };
    if (st.kind !== 'allover') {
      lobes(B, B, w * 0.52, h * 0.5, 12, 0.2, st.corner, st.core);                     // the corner piece
      q.save(); q.beginPath(); q.ellipse(B, B, w * 0.4, h * 0.38, 0, 0, TAU); q.clip(); sprays(260, B, B, w * 0.75, h * 0.7); q.restore();
      const mx = w * (st.kind === 'lozenge' ? 0.56 : 0.5), my = h * (st.kind === 'lozenge' ? 0.4 : 0.44);
      const med = (k, cl, ln) => { if (st.kind === 'lozenge') { q.beginPath(); const S = 7; for (let i = 0; i <= S; i++) { const t = i / S; q.lineTo(w - mx * k * (1 - t), h - my * k * t + (i < S ? 0 : 0)); if (i < S) q.lineTo(w - mx * k * (1 - (i + 1) / S), h - my * k * t); } q.lineTo(w, h); q.closePath(); q.fillStyle = cl; q.fill(); q.strokeStyle = ln; q.lineWidth = 3; q.stroke(); } else lobes(w, h, mx * k, my * k, st.kind === 'star' ? 8 : 16, st.kind === 'star' ? 0.3 : 0.13, cl, ln); };
      med(1, st.med, st.core); q.save(); q.globalAlpha = 0.95; sprays(180, w * 0.5, h * 0.6, w, h); q.restore();
      med(0.72, st.field, CREAM); sprays(90, w * 0.68, h * 0.72, w, h); med(0.4, st.core, st.med); med(0.2, st.med, st.field);
      flower(q, w, h - my * 1.22, 24, 9, st.med, st.core); q.fillStyle = st.med; q.beginPath(); q.moveTo(w - 13, h - my * 1.02); q.lineTo(w, h - my * 1.45); q.lineTo(w + 13, h - my * 1.02); q.fill();   // the pendant
      flower(q, w, h - my * 1.2, 15, 8, st.core, st.med);
    } else for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) flower(q, B + 20 + i * 52 + (j % 2) * 26, B + 24 + j * 56, 15, 8, light[(i + j) % 5], dark[(i * 2 + j) % 4], i);
    // a palmette of the border: a fan of narrow leaves in a pointed calyx, tendrils at its sides
    const palm = (x, y, vert, i) => {
      q.save(); q.translate(x, y); q.rotate((vert ? Math.PI / 2 : 0) + (i % 2 ? Math.PI : 0)); const a = light[(i + n) % 5], b = dark[(i + n + 1) % 4];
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
      for (const o of [16, 76]) for (let t = 14; t < L; t += 13) { const [x, y] = at(t, o); flower(q, x, y, 3.6, 5, (t / 13 | 0) % 2 ? '#a3303a' : '#5a5a72', CREAM, t); }
      q.strokeStyle = st.border === CREAM ? dark[2] : '#c79a4c'; q.lineWidth = 3; q.beginPath(); for (let t = 23; t <= L; t += 4) q.lineTo(...at(t, 46 + Math.sin(t / 54 * Math.PI) * 13)); q.stroke();
      for (let t = 46, i = 0; t <= L + 20; t += 54, i++) { const [x, y] = at(t, 46); palm(x, y, vert, i); const [x2, y2] = at(t + 27, 46 + (i % 2 ? 11 : -11)); flower(q, x2, y2, 5, 6, light[(i + 2) % 5], '#6d1a22'); }
    }
    for (const [sx, sy, dx, dy] of [[1, 1, 0, 0], [-1, 1, W, 0], [1, -1, 0, H], [-1, -1, W, H]]) { g.save(); g.translate(dx, dy); g.scale(sx, sy); g.drawImage(qc, 0, 0, w, h); g.restore(); }
    // abrash (bands of a slightly different dye), wear, the knots' grain, fringes at the ends
    for (let k = 0; k < 9; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,220,190' : '30,0,10'},${0.03 + R() * 0.05})`; g.fillRect(0, R() * H, W, 20 + R() * 90); }
    for (let k = 0; k < 8000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,235,220'},${R() * 0.1})`; g.fillRect(R() * W, R() * H, 2, 2); }
    // the pile: worn paler along the middle where people walk, each row of knots catching the light a little differently
    for (let y = 0; y < H; y += 1.5) { g.fillStyle = `rgba(${R() < 0.5 ? '20,4,8' : '235,205,190'},${R() * 0.09})`; g.fillRect(0, y, W, 0.8); }
    for (let k = 0; k < 26; k++) { const x = R() * W, y = R() * H, r = 40 + R() * 110, gr = g.createRadialGradient(x, y, 0, x, y, r), t = k % 3 ? '205,170,155' : '30,6,12'; gr.addColorStop(0, `rgba(${t},0.10)`); gr.addColorStop(1, `rgba(${t},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    g.fillStyle = '#d8cbb0'; g.fillRect(0, 0, W, 9); g.fillRect(0, H - 9, W, 9); g.fillStyle = 'rgba(90,70,50,0.5)'; for (let x = 0; x < W; x += 5) { g.fillRect(x + R() * 2, 0, 1.5, 9); g.fillRect(x + R() * 2, H - 9, 1.5, 9); }
    return tex(c, true, false);
  });
}

// ---- the runners along the rows of columns (r01, r08): a bright red field with a small regular net of white-dotted
// lozenges, a narrow dark border each side. 1.05 m wide; repeats every 1.05 m (u across, v along)
export function runnerTexture() {
  const S = 512, [c, g] = canvas(S, S), R = rng(77); g.fillStyle = '#971a28'; g.fillRect(0, 0, S, S);
  const n = 24, s = S / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i + 0.5) * s, y = (j + 0.5) * s; if ((i + j) % 2) { g.fillStyle = '#7d1019'; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); g.fill(); g.fillStyle = '#c9a08e'; g.fillRect(x - 1.5, y - 1.5, 3, 3); } else { g.fillStyle = '#b85a66'; g.fillRect(x - 1, y - 4, 2, 8); g.fillRect(x - 4, y - 1, 8, 2); } }
  for (const m of [0, 1]) for (const [x, w, cl] of [[0, 9, '#3a1018'], [9, 26, '#6d1a22'], [35, 7, CREAM], [42, 14, NAVY], [56, 5, CREAM]]) { g.fillStyle = cl; g.fillRect(m ? S - x - w : x, 0, w, S); }
  for (const x of [22, S - 22]) for (let y = 16; y < S; y += 32) flower(g, x, y, 7, 6, '#c9a98a', '#a3303a', y);
  for (let k = 0; k < 5000; k++) { g.fillStyle = `rgba(0,0,0,${R() * 0.12})`; g.fillRect(R() * S, R() * S, 2, 2); }
  return tex(c);
}
