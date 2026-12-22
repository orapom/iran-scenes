// The carved stone foot of the courtyard's piers (r14, r38): a cusped niche in a plain frame, in it a bush of roses and long leaves in low
// relief. Drawn as a height picture, blurred a little; the colour is the pale stone with its hollows darkened. 0.72 x 1.03 m.
import { rng } from "../../../tex.js";
import { canvas, tex } from "./canvas.js";
const TAU = Math.PI * 2;
export function dadoTex() {
  const W = 512, H = 736, [hc, h] = canvas(W, H), R = rng(53), grey = (v) => `rgb(${v},${v},${v})`;
  h.fillStyle = grey(170); h.fillRect(0, 0, W, H); h.lineJoin = 'round';
  // the field, sunk; its cusped head
  const field = (i) => { h.beginPath(); h.moveTo(58 + i, H - 52 - i); h.lineTo(58 + i, 200); h.bezierCurveTo(58 + i, 150, 96 + i, 150, 104 + i, 118); h.bezierCurveTo(130 + i, 110, 178, 104 + i, 190, 78 + i); h.bezierCurveTo(210, 40 + i, W - 210, 40 + i, W - 190, 78 + i); h.bezierCurveTo(W - 178, 104 + i, W - 130 - i, 110, W - 104 - i, 118); h.bezierCurveTo(W - 96 - i, 150, W - 58 - i, 150, W - 58 - i, 200); h.lineTo(W - 58 - i, H - 52 - i); h.closePath(); };
  field(0); h.fillStyle = grey(96); h.fill(); h.strokeStyle = grey(215); h.lineWidth = 10; h.stroke(); h.save(); field(8); h.clip();
  const leaf = (x, y, l, a, w = 0.3) => { for (const [k, v] of [[1, 150], [0.72, 205]]) { h.save(); h.translate(x, y); h.rotate(a); h.fillStyle = grey(v); h.beginPath(); h.moveTo(0, 0); h.quadraticCurveTo(l * 0.5, -l * w * k, l * k, 0); h.quadraticCurveTo(l * 0.5, l * w * k, 0, 0); h.fill(); h.restore(); } h.save(); h.translate(x, y); h.rotate(a); h.strokeStyle = grey(120); h.lineWidth = 2; h.beginPath(); h.moveTo(4, 0); h.lineTo(l * 0.8, 0); h.stroke(); h.restore(); };
  const rose = (x, y, r) => { for (const [n, q, s, v] of [[7, 0.62, 0.44, 170], [6, 0.4, 0.36, 205], [4, 0.18, 0.26, 235]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + n; h.fillStyle = grey(v); h.beginPath(); h.arc(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q, r * s, 0, TAU); h.fill(); h.strokeStyle = grey(v - 60); h.lineWidth = 2.4; h.stroke(); } };
  h.strokeStyle = grey(175); h.lineCap = 'round';
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = H - 70 - i * 78, x = W / 2 + s * (70 + 60 * Math.sin(i * 1.7 + 0.6)); h.lineWidth = 9; h.beginPath(); h.moveTo(W / 2, y + 40); h.quadraticCurveTo(W / 2 + s * 30, y - 30, x, y - 20); h.stroke(); for (let k = 0; k < 4; k++) leaf(W / 2 + (x - W / 2) * (0.3 + k * 0.2), y + 14 - k * 11, 52 + R() * 18, (s > 0 ? 0 : Math.PI) + s * (k % 2 ? -0.95 : 0.55)); }
  h.lineWidth = 12; h.beginPath(); h.moveTo(W / 2, H - 50); h.lineTo(W / 2, 150); h.stroke();
  for (const [x, y, r] of [[0, 170, 50], [-92, 262, 36], [92, 262, 36], [0, 330, 44], [-104, 420, 38], [104, 420, 38], [0, 500, 46], [-88, 590, 34], [88, 590, 34]]) rose(W / 2 + x, y, r);
  h.restore();
  const [bc, b] = canvas(W, H); b.filter = 'blur(2.2px)'; b.drawImage(hc, 0, 0); b.filter = 'none';
  // the colour: warm pale stone, the hollows darker, old stains toward the foot
  const [mc, m] = canvas(W, H), d = b.getImageData(0, 0, W, H).data, o = m.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, k = 0.6 + 0.4 * Math.min(1, Math.max(0, (d[i] - 70) / 110)), n = 0.955 + R() * 0.07, f = 1 - 0.1 * Math.pow(y / H, 3); o.data[i] = 232 * k * n * f; o.data[i + 1] = 222 * k * n * f; o.data[i + 2] = 203 * k * n * f; o.data[i + 3] = 255; }
  m.putImageData(o, 0, 0); return { map: tex(mc, true, false), bump: tex(bc, false, false) };
}
