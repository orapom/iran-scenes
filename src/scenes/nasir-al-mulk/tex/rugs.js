// The prayer hall's hand-knotted rugs and runners (drawn, refs r07, r08, r11, r15).
import { rng } from "../../../tex.js";
import { canvas, tex, wrap, flower } from "./canvas.js";

// ---- rugs (refs r07, r08, r15): hand-knotted, crimson fields densely patterned with small flowers and vines (drawn in a
// quarter and mirrored, as rugs are), a lobed medallion with pendants, corner pieces, a cream or navy main border with a
// flowering meander between guard stripes, fringes at the ends. 512 x 768 px for a rug of about 2.3 x 3.3 m.
const RUG_STYLES = [
  { field: '#a0141f', dark: '#6a0b14', border: '#efe2c2', guard: '#1e2546', med: '#efe2c2', medIn: '#a0141f', core: '#1e2546' },
  { field: '#b21d24', dark: '#760f17', border: '#1e2546', guard: '#efe2c2', med: '#efe2c2', medIn: '#1e2546', core: '#b21d24' },
  { field: '#951422', dark: '#5e0a14', border: '#e8d6ae', guard: '#7c1018', med: '#1e2546', medIn: '#efe2c2', core: '#a0141f' },
  { field: '#c02a2b', dark: '#7d1518', border: '#efe2c2', guard: '#244064', med: '#efe2c2', medIn: '#244064', core: '#c02a2b' },
  { field: '#8c1a28', dark: '#560c16', border: '#203050', guard: '#e8d6ae', med: '#e8d6ae', medIn: '#8c1a28', core: '#203050' },
];
export function rugTextures() {
  return RUG_STYLES.map((st, n) => {
    const W = 512, H = 768, [c, g] = canvas(W, H), R = rng(101 + n);
    const pal = [st.dark, '#e46a7e', '#efe2c2', '#1e2546', '#3d6b4a', '#d9a441'];
    // the field, a quarter drawn and mirrored
    const [qc, q] = canvas(W / 2, H / 2);
    q.fillStyle = st.field; q.fillRect(0, 0, W / 2, H / 2);
    for (let k = 0; k < 140; k++) {   // vines
      q.strokeStyle = st.dark; q.lineWidth = 1.5; q.beginPath(); let x = R() * W / 2, y = R() * H / 2; q.moveTo(x, y);
      for (let i = 0; i < 5; i++) { x += (R() - 0.5) * 30; y += (R() - 0.5) * 30; q.lineTo(x, y); } q.stroke();
    }
    for (let k = 0; k < 1700; k++) {   // small flowers, leaves and dots, dense
      const x = R() * W / 2, y = R() * H / 2, t = R();
      if (t < 0.35) flower(q, x, y, 2 + R() * 2.5, 5, pal[1 + Math.floor(R() * 3)], pal[5], R() * 6);
      else if (t < 0.6) { q.fillStyle = pal[4]; q.beginPath(); q.ellipse(x, y, 4, 1.6, R() * 6, 0, 6.3); q.fill(); }
      else { q.fillStyle = pal[Math.floor(R() * 4)]; q.fillRect(x, y, 2, 2); }
    }
    for (const [sx, sy, dx, dy] of [[1, 1, 0, 0], [-1, 1, W, 0], [1, -1, 0, H], [-1, -1, W, H]]) { g.save(); g.translate(dx, dy); g.scale(sx, sy); g.drawImage(qc, 0, 0); g.restore(); }
    const cx = W / 2, cy = H / 2;
    const lobed = (rx, ry, lobes, amp, cl, stroke) => {
      g.beginPath(); for (let k = 0; k <= 160; k++) { const a = k / 160 * 6.2832, f = 1 + amp * Math.abs(Math.cos(lobes / 2 * a)); g.lineTo(cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f); }
      g.fillStyle = cl; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); }
    };
    // pendants and the medallion, small (r07, r11: the field's small pattern dominates)
    g.save(); g.translate(cx, cy); g.scale(0.62, 0.62); g.translate(-cx, -cy);
    for (const s of [-1, 1]) { g.fillStyle = st.med; g.beginPath(); g.moveTo(cx - 22, cy + s * 120); g.lineTo(cx, cy + s * 176); g.lineTo(cx + 22, cy + s * 120); g.fill(); g.fillStyle = st.core; g.beginPath(); g.arc(cx, cy + s * 182, 9, 0, 6.3); g.fill(); }
    lobed(98, 128, 16, 0.07, st.med, st.core); lobed(80, 106, 16, 0.07, st.medIn);
    for (let k = 0; k < 220; k++) { const a = R() * 6.28, rr = 0.35 + R() * 0.6; flower(g, cx + Math.cos(a) * rr * 72, cy + Math.sin(a) * rr * 96, 2.5 + R() * 3, 5, pal[1 + (k % 3)], pal[5], a); }
    lobed(42, 54, 8, 0.15, st.core, st.med); lobed(20, 26, 8, 0.2, st.med);
    flower(g, cx, cy, 14, 8, st.field, pal[5]);
    g.restore();
    // corner pieces
    for (const [x, y, a0] of [[44, 44, 0], [W - 44, 44, Math.PI / 2], [W - 44, H - 44, Math.PI], [44, H - 44, -Math.PI / 2]]) {
      g.fillStyle = st.med; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 62, a0, a0 + Math.PI / 2); g.fill();
      g.fillStyle = st.medIn; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 54, a0, a0 + Math.PI / 2); g.fill();
      for (let k = 0; k < 24; k++) { const a = a0 + R() * Math.PI / 2, rr = 10 + R() * 40; flower(g, x + Math.cos(a) * rr, y + Math.sin(a) * rr, 3 + R() * 2, 5, pal[1 + (k % 3)], pal[5]); }
    }
    // borders: outer guard, main border with a meander and flowers, inner guard
    const band = (o, w, cl) => { g.fillStyle = cl; g.fillRect(o, o, W - 2 * o, w); g.fillRect(o, H - o - w, W - 2 * o, w); g.fillRect(o, o, w, H - 2 * o); g.fillRect(W - o - w, o, w, H - 2 * o); };
    band(4, 8, st.guard); band(12, 30, st.border); band(42, 6, st.guard);
    for (let k = 0; k < 4; k++) {
      const horiz = k < 2, L = horiz ? W : H, o = 27;
      g.strokeStyle = st.field; g.lineWidth = 2.5; g.beginPath();
      for (let t = 18; t <= L - 18; t += 3) { const w = Math.sin(t / 22 * Math.PI) * 7; const [x, y] = horiz ? [t, k ? H - o + w : o + w] : [k === 2 ? o + w : W - o + w, t]; g.lineTo(x, y); }
      g.stroke();
      for (let t = 30; t < L - 20; t += 44) { const [x, y] = horiz ? [t, k ? H - o : o] : [k === 2 ? o : W - o, t]; flower(g, x, y, 8, 6, st.border === '#efe2c2' || st.border === '#e8d6ae' ? '#1e2546' : '#efe2c2', st.field); }
    }
    for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,230,220'},${R() * 0.08})`; g.fillRect(R() * W, R() * H, 2, 2); }   // the pile
    g.fillStyle = '#efe6d2'; for (let x = 2; x < W; x += 4) { g.fillRect(x, 0, 2, 4); g.fillRect(x, H - 4, 2, 4); }   // fringes
    return tex(c, true, false);
  });
}

// ---- runners laid along the rows of columns (ref r08): a red field with small repeated boteh and lozenges between
// cream guard stripes. 0.8 m wide; repeats every 0.8 m along its length (u across, v along).
export function runnerTexture() {
  const W = 256, H = 256, [c, g] = canvas(W, H), R = rng(77);
  g.fillStyle = '#a81b24'; g.fillRect(0, 0, W, H);
  for (const [x, w, cl] of [[0, 6, '#1e2546'], [6, 14, '#efe2c2'], [20, 4, '#1e2546'], [W - 24, 4, '#1e2546'], [W - 20, 14, '#efe2c2'], [W - 6, 6, '#1e2546']]) { g.fillStyle = cl; g.fillRect(x, 0, w, H); }
  for (const x of [13, W - 13]) for (let y = 0; y < H; y += 16) { g.fillStyle = '#a81b24'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5, y + 8); g.lineTo(x, y + 16); g.lineTo(x - 5, y + 8); g.fill(); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) {
    const x = 60 + i * 68, y = 32 + j * 64 + (i % 2) * 32;
    g.fillStyle = (i + j) % 2 ? '#efe2c2' : '#1e2546'; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(x + 14, y); g.lineTo(x, y + 20); g.lineTo(x - 14, y); g.fill();
    flower(g, x, y, 7, 6, '#d34a5c', '#d9a441');
  }
  for (let k = 0; k < 400; k++) { g.fillStyle = ['#6a0b14', '#e46a7e', '#efe2c2'][k % 3]; g.fillRect(26 + R() * (W - 52), R() * H, 2, 2); }
  for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(0,0,0,${R() * 0.08})`; g.fillRect(R() * W, R() * H, 2, 2); }
  return tex(c);
}
