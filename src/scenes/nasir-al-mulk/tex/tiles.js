// Glazed brick (banna'i) nets and framed tile panels of the prayer hall vaults (drawn, refs r01, r03, r05, r08, r11, r12).
import { rng } from "../../../tex.js";
import { canvas, tex, wrap, flower } from "./canvas.js";

// ---- banna'i (refs r01, r03, r08): square glazed brick ends (~3 cm) in a grid, laid as big stepped lozenges (~0.6 m)
// outlined in cobalt and black with turquoise, each holding a square-kufic knot, on the buff ground. 1.2 m per repeat.
const KUFIC = [   // two square-kufic knots, 11 x 11 (1 = glazed)
  ['11111111111', '10000000001', '10111111101', '10100000101', '10101110101', '10101010101', '10100010101', '10111110101', '10000000101', '11111111101', '00000000001'],
  ['11111011111', '10001010001', '10101010101', '10100000101', '11101110111', '00001010000', '11101110111', '10100000101', '10101010101', '10001010001', '11111011111'],
];
// variant 1, the side aisles' bay vaults (r05, r11): a net of cobalt lozenges outlined in black on the buff, a
// turquoise stepped star with a white heart in each, small black crosses between.
export function bannaiTexture(S = 1024, variant = 0) {
  const [c, g] = canvas(S, S), R = rng(7 + variant), N = 40, s = S / N;
  const col0 = (i, j) => {
    const a = ((i % 20) + 20) % 20 - 10, b = ((j % 20) + 20) % 20 - 10, d = Math.abs(a) + Math.abs(b);
    const cell = (Math.floor(i / 20) + Math.floor(j / 20)) % 2;
    if (d === 10 || d === 9) return '#1d2f7a';                         // the lozenge's double outline, cobalt
    if (d === 7) return cell ? '#2a2a30' : '#2f9db3';                    // inner ring, black or turquoise
    if (Math.abs(a) <= 5 && Math.abs(b) <= 5) {                         // the kufic knot in the middle
      const K = KUFIC[cell], v = K[b + 5][a + 5];
      return v === '1' ? (cell ? '#1d2f7a' : '#202026') : null;
    }
    // between the lozenges: small stepped crosses in turquoise
    const a2 = ((i + 10) % 20) - 10, b2 = ((j + 10) % 20) - 10;
    if (Math.abs(a2) + Math.abs(b2) <= 1) return '#2f9db3';
    return null;
  };
  const col1 = (i, j) => {
    const a = ((i % 10) + 10) % 10 - 5, b = ((j % 10) + 10) % 10 - 5, d = Math.abs(a) + Math.abs(b);
    if (d === 5) return null;                                            // buff between the lozenges
    if (d === 4) return '#1c1c24';                                       // black outline
    if (d <= 1 || (d === 2 && (a === 0 || b === 0))) return d === 0 ? '#e8e2d2' : '#2f9db3';   // star with a white heart
    return '#1f3378';                                                    // cobalt field
  };
  const col = variant ? col1 : col0;
  g.fillStyle = '#b9a47c'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const k = col(i, j), x = i * s, y = j * s, v = 0.93 + R() * 0.1;
    g.fillStyle = k ?? `rgb(${Math.round(214 * v)},${Math.round(192 * v)},${Math.round(150 * v)})`; g.fillRect(x + 1.5, y + 1.5, s - 3, s - 3);
    g.fillStyle = `rgba(255,255,255,${0.04 + 0.08 * R()})`; g.fillRect(x + 3, y + 3, s - 7, (s - 6) * 0.35);
  }
  return tex(c);
}

// ---- the side-aisle vaults (refs r01, r08, r12): a diagonal net of framed tile panels (~0.4 m lozenges) with white and
// cobalt straps; the panels alternate rose-pink flowers on cream and yellow eight-point stars on turquoise, small
// cut-tile stars at the crossings. Two variants side by side (u 0-0.5 and 0.5-1), 1.2 m per repeat of each.
export function panelTexture(S = 1024) {
  const [c, g] = canvas(2 * S, S);
  for (let v = 0; v < 2; v++) {
    const R = rng(31 + v), ox = v * S, n = 3, cs = S / n;   // 3 lozenges across per repeat
    g.save(); g.beginPath(); g.rect(ox, 0, S, S); g.clip();
    g.fillStyle = v ? '#e9dcc0' : '#efe4cc'; g.fillRect(ox, 0, S, S);
    for (let i = -1; i <= n; i++) for (let j = -1; j <= n * 2; j++) {
      const cx = ox + (i + (j % 2) * 0.5 + 0.5) * cs, cy = (j * 0.5 + 0.5) * cs, h = cs * 0.5;
      const kind = (i + j + v) % 2;
      g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx + h, cy); g.lineTo(cx, cy + h); g.lineTo(cx - h, cy); g.closePath();
      g.fillStyle = kind ? (v ? '#e7cf8c' : '#f2e6cf') : (v ? '#3fa0b0' : '#5aa9c4'); g.fill();
      g.save(); g.clip();
      if (kind) {          // pink flowers, green leaves, blue scroll
        g.strokeStyle = '#2d5fb0'; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, h * 0.5, 0, 6.3); g.stroke();
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillStyle = '#4f8a4a'; g.beginPath(); g.ellipse(cx + Math.cos(a) * h * 0.62, cy + Math.sin(a) * h * 0.62, 16, 6, a + 0.8, 0, 6.3); g.fill(); }
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; flower(g, cx + Math.cos(a) * h * 0.5, cy + Math.sin(a) * h * 0.5, 22, 6, '#d65a7c', '#f0c419', a); }
        flower(g, cx, cy, 44, 8, '#c8436a', '#f3d24a'); flower(g, cx, cy, 20, 6, '#f08aa6', '#7b2d52');
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; flower(g, cx + Math.cos(a) * h * 0.8, cy + Math.sin(a) * h * 0.8, 14, 5, '#e3a03a', '#2d5fb0'); }
      } else {             // an eight-point star of yellow on the turquoise, a white outline, a pink rosette inside
        const star = (r, cl) => { g.fillStyle = cl; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? r * 0.62 : r; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); };
        star(h * 0.8, '#f3efe4'); star(h * 0.72, v ? '#e0b12e' : '#f0c419'); star(h * 0.42, '#1d3f8a'); flower(g, cx, cy, 28, 8, '#e06d8e', '#f6eed8');
        for (let k = 0; k < 30; k++) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(cx - h + R() * 2 * h, cy - h + R() * 2 * h, 3, 3); }
      }
      g.restore();
      // the frame: a cobalt strap between two white lines
      g.lineJoin = 'round';
      g.strokeStyle = '#f4f0e6'; g.lineWidth = 18; g.beginPath(); g.moveTo(cx, cy - h); g.lineTo(cx + h, cy); g.lineTo(cx, cy + h); g.lineTo(cx - h, cy); g.closePath(); g.stroke();
      g.strokeStyle = '#1d3f8a'; g.lineWidth = 9; g.stroke();
    }
    // small star at each crossing
    for (let i = -1; i <= n; i++) for (let j = -1; j <= n * 2; j++) {
      const cx = ox + (i + (j % 2) * 0.5 + 0.5) * cs, cy = (j * 0.5 + 0.5) * cs - cs * 0.5;
      g.fillStyle = '#f0c419'; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, rr = k % 2 ? 8 : 20; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill();
    }
    // glaze: fine crazing and sheen
    for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(${R() < 0.5 ? '255,255,255' : '60,40,30'},${0.03 + R() * 0.05})`; g.fillRect(ox + R() * S, R() * S, 2 + R() * 4, 2); }
    g.restore();
  }
  return tex(c);
}
