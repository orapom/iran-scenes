// The tall painted-tile panels of the courtyard's niches and iwans (drawn, after r23, r35, r37, r38): a field of rose and cream
// scrolls on dusk blue under a cusped pointed head, in it a cream eight-sided cartouche with a bouquet of roses and irises
// in a small vase, a pointed medallion over and under it; a gold and turquoise border. One panel per repeat, 1.1 x 1.65 m.
import { rng } from "../../../tex.js";
import { canvas, tex, flower } from "./canvas.js";
const TAU = Math.PI * 2;
export function vasePanelTexture() {
  const PX = 620, W = Math.round(1.1 * PX), H = Math.round(1.65 * PX), cx = W / 2, [c, g] = canvas(W, H), [hc, q] = canvas(cx, H), R = rng(53);
  const BL = '#3a4a74', CR = '#e0d0a8', RO = '#a2566a', PK = '#c98a96', GO = '#c39a4a', TU = '#4d8a8c', GR = '#50704e', WI = '#7c3450';
  // the field, a half drawn and mirrored
  q.fillStyle = BL; q.fillRect(0, 0, cx, H);
  const curl = (x, y, r, a, s, cl, w) => { q.strokeStyle = cl; q.lineWidth = w; q.beginPath(); for (let t = 0; t <= 14; t++) { const k = r * (1 - t / 14 * 0.8); q.lineTo(x + Math.cos(a + s * t * 0.4) * k, y + Math.sin(a + s * t * 0.4) * k); } q.stroke(); };
  for (let k = 0; k < 420; k++) { const x = R() * cx, y = R() * H, r = 12 + R() * 20; curl(x, y, r, R() * TAU, R() < 0.5 ? 1 : -1, [CR, GO, TU][k % 3], 2.2); flower(q, x, y, 6 + R() * 8, 6, [RO, PK, CR, RO, GO][k % 5], [CR, WI, RO][k % 3], k); q.fillStyle = GR; q.beginPath(); q.ellipse(x + r, y, 8, 3, R() * 6, 0, TAU); q.fill(); }
  // outside the cusped head: rose ground
  const b = 0.075 * PX, sp = H * 0.3, head = (e) => { q.beginPath(); q.moveTo(b + e, H); q.lineTo(b + e, sp); const n = 5; for (let k = 0; k < n; k++) { const t = (k + 1) / n, m = (k + 0.5) / n, f = (v) => [b + e + (cx - b - e) * v, sp - (sp - b * 1.6 - e) * Math.pow(Math.sin(v * Math.PI / 2), 0.9)], [mx, my] = f(m), [x1, y1] = f(t); q.quadraticCurveTo(mx - 10, my - 16, x1, y1); } };
  q.save(); head(0); q.lineTo(cx, 0); q.lineTo(0, 0); q.lineTo(0, H); q.closePath(); q.clip(); q.fillStyle = '#b8a070'; q.fillRect(0, 0, cx, H);
  for (let k = 0; k < 160; k++) { const x = R() * cx, y = R() * sp * 1.1, r = 10 + R() * 14; curl(x, y, r, R() * TAU, R() < 0.5 ? 1 : -1, [BL, TU, WI][k % 3], 2); flower(q, x, y, 5 + R() * 7, 6, [RO, BL, CR][k % 3], CR, k); } q.restore();
  for (const [e, cl, w] of [[0, CR, 9], [0, TU, 4], [12, CR, 2.5]]) { head(e); q.strokeStyle = cl; q.lineWidth = w; q.stroke(); }
  g.drawImage(hc, 0, 0); g.save(); g.translate(W, 0); g.scale(-1, 1); g.drawImage(hc, 0, 0); g.restore();
  // the pointed medallions over and under the cartouche
  const med = (y, w, h, f) => { g.save(); g.beginPath(); g.moveTo(cx, y - h); g.bezierCurveTo(cx + w * 0.3, y - h * 0.6, cx + w, y - h * 0.5, cx + w, y); g.bezierCurveTo(cx + w, y + h * 0.5, cx + w * 0.3, y + h * 0.6, cx, y + h); g.bezierCurveTo(cx - w * 0.3, y + h * 0.6, cx - w, y + h * 0.5, cx - w, y); g.bezierCurveTo(cx - w, y - h * 0.5, cx - w * 0.3, y - h * 0.6, cx, y - h); g.fillStyle = f; g.fill(); g.strokeStyle = CR; g.lineWidth = 6; g.stroke(); g.clip(); for (let k = 0; k < 40; k++) flower(g, cx - w + R() * 2 * w, y - h + R() * 2 * h, 7 + R() * 9, 6, [PK, CR, GO, RO][k % 4], WI, k); g.restore(); };
  med(H * 0.335, 62, 84, WI); med(H * 0.88, 62, 74, TU);
  // the cartouche and its bouquet
  const y0 = H * 0.44, y1 = H * 0.79, w = W * 0.25, k8 = 44; g.beginPath(); for (const [x, y] of [[-w + k8, y0], [w - k8, y0], [w, y0 + k8], [w, y1 - k8], [w - k8, y1], [-w + k8, y1], [-w, y1 - k8], [-w, y0 + k8]]) g.lineTo(cx + x, y); g.closePath(); g.fillStyle = CR; g.fill(); g.strokeStyle = GO; g.lineWidth = 14; g.stroke(); g.strokeStyle = WI; g.lineWidth = 4; g.stroke();
  const vy = y1 - 40; g.fillStyle = BL; g.beginPath(); g.moveTo(cx - 16, vy - 62); g.bezierCurveTo(cx - 52, vy - 40, cx - 40, vy, cx - 14, vy + 8); g.lineTo(cx + 14, vy + 8); g.bezierCurveTo(cx + 40, vy, cx + 52, vy - 40, cx + 16, vy - 62); g.fill(); g.fillStyle = GO; g.fillRect(cx - 24, vy - 68, 48, 9); g.fillRect(cx - 20, vy + 6, 40, 8);
  for (let k = 0; k < 34; k++) { const a = -Math.PI / 2 + (k / 33 - 0.5) * 2.5, L = 60 + ((k * 37) % 100) * 1.35, x = cx + Math.cos(a) * L * 0.86, y = vy - 70 + Math.sin(a) * L; if (y < y0 + 26 || Math.abs(x - cx) > w - 26) continue; g.strokeStyle = GR; g.lineWidth = 2.4; g.beginPath(); g.moveTo(cx, vy - 66); g.quadraticCurveTo(cx + (x - cx) * 0.3, y + 30, x, y); g.stroke(); g.fillStyle = GR; g.beginPath(); g.ellipse((x + cx) / 2 + 6, (y + vy - 66) / 2, 12, 4, a, 0, TAU); g.fill(); const r = 11 + (k * 13) % 9; flower(g, x, y, r, 7, [RO, PK, RO, '#5a5f96', GO][k % 5], [PK, CR, WI][k % 3], k); flower(g, x, y, r * 0.5, 5, [PK, RO, WI][k % 3], CR, k + 1); }
  // the border: gold with a chain of small flowers between turquoise lines; the tiles' joints; the glaze
  g.strokeStyle = GO; g.lineWidth = b * 0.9; g.strokeRect(b * 0.45, b * 0.45, W - b * 0.9, H - b * 0.9); g.strokeStyle = TU; g.lineWidth = 6; g.strokeRect(b - 3, b - 3, W - 2 * b + 6, H - 2 * b + 6); g.strokeStyle = BL; g.lineWidth = 7; g.strokeRect(3, 3, W - 6, H - 6);
  for (let t = 22; t < H; t += 30) for (const x of [b * 0.5, W - b * 0.5]) flower(g, x, t, 11, 6, (t / 30 | 0) % 2 ? RO : BL, CR, t); for (let t = 22; t < W; t += 30) for (const y of [b * 0.5, H - b * 0.5]) flower(g, t, y, 11, 6, (t / 30 | 0) % 2 ? RO : BL, CR, t);
  g.strokeStyle = 'rgba(40,34,40,0.35)'; g.lineWidth = 1.6; for (let x = 0; x <= W; x += 0.22 * PX) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 0.22 * PX) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,255,255,${R() * 0.09})`; g.fillRect(R() * W, R() * H, 2, 2); }
  return tex(c);
}
