// The surfaces of the rooms: wall marble in 20 x 50 cm slabs, the floor's 90 x 90 and 40 x 90 cm marble, the columns'
// marble staves, and the mosaic tile of the gallery and the shaft: rows of paired spirals in near-black and white that
// leave a white star between them, with palm-stem borders in teal and ochre on cream (r070, s34, r066, r011).
import { CanvasTexture, SRGBColorSpace, RepeatWrapping, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../tex.js';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = (c, w, h) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; t.repeat.set(1 / w, 1 / h); return t; };
const veins = (g, r, x, y, w, h, n, col) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); for (let k = 0; k < n; k++) { g.strokeStyle = `rgba(${col},${0.04 + r() * 0.15})`; g.lineWidth = 0.8 + r() * 4; let a = x + r() * w, b = y - 4; const s = (r() - 0.5) * 2.4; g.beginPath(); g.moveTo(a, b); while (b < y + h + 4) { a += s * 9 + (r() - 0.5) * 16; b += 7 + r() * 9; g.lineTo(a, b); } g.stroke(); } g.restore(); };

export function wallMarble() {   // 4 x 2.4 m: twelve courses of 20 cm
  const P = 256, W = 4 * P, H = Math.round(2.4 * P), [c, g] = mk(W, H), r = rng(2050);
  g.fillStyle = '#a9a8a4'; g.fillRect(0, 0, W, H);
  for (let j = 0; j < 12; j++) { const o = (j % 2) * 0.25 * P + r() * 8; for (let i = -1; i < 8; i++) { const L = 196 + r() * 28, t = r(), col = t < 0.3 ? [L + 4, L - 3, L - 6] : [L - 4, L - 1, L], x = i * 0.5 * P + o, y = j * 0.2 * P; const w = 0.5 * P, h = 0.2 * P; g.fillStyle = `rgb(${col.map(Math.round)})`; g.fillRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6); veins(g, r, x + 1, y + 1, w - 2, h - 2, 3 + (r() * 4 | 0), '84,88,92'); } }
  return tex(c, 4, 2.4);
}
export function floorMarble() {   // 3.9 x 3.6 m: rows of 90 cm squares and 40 x 90 cm strips
  const P = 256, W = Math.round(3.9 * P), H = Math.round(3.6 * P), [c, g] = mk(W, H), r = rng(9090);
  g.fillStyle = '#6d7070'; g.fillRect(0, 0, W, H);
  for (let j = 0; j < 4; j++) { let x = 0; const cells = j % 2 ? [0.9, 0.4, 0.9, 0.4, 0.9, 0.4] : [0.4, 0.9, 0.4, 0.9, 0.4, 0.9]; for (const w of cells) { const L = 150 + r() * 52, t = r(), col = t < 0.15 ? [L + 2, L - 5, L - 14] : [L - 7, L - 2, L]; g.fillStyle = `rgb(${col.map(Math.round)})`; g.fillRect(x * P + 1, j * 0.9 * P + 1, w * P - 2, 0.9 * P - 2); veins(g, r, x * P + 1, j * 0.9 * P + 1, w * P - 2, 0.9 * P - 2, 5, '62,70,76'); veins(g, r, x * P + 1, j * 0.9 * P + 1, w * P - 2, 0.9 * P - 2, 2, '225,228,226'); x += w; } }
  return tex(c, 3.9, 3.6);
}
export function columnMarble() {   // one column unrolled: twenty staves of 11 cm, joints at changing heights, 4.6 m high
  const W = 20 * 40, H = 1472, P = H / 4.6, [c, g] = mk(W, H), r = rng(204);
  g.fillStyle = '#b5ac98'; g.fillRect(0, 0, W, H);
  const pal = [[214, 202, 176], [206, 196, 172], [222, 212, 190], [196, 188, 168], [210, 194, 164], [190, 180, 160], [212, 198, 176]];
  for (let i = 0; i < 20; i++) { let y = -r() * 0.4 * P; while (y < H) { const h = (0.32 + r() * 0.3) * P, q = pal[r() * pal.length | 0], k = 0.94 + r() * 0.12; g.fillStyle = `rgb(${q.map((v) => Math.round(v * k))})`; g.fillRect(i * 40 + 0.8, y + 0.8, 38.4, h - 1.6); veins(g, r, i * 40 + 1, y + 1, 38, h - 2, 1 + (r() * 2 | 0), r() < 0.3 ? '184,130,90' : '120,112,96'); y += h; } }
  const t = tex(c, 1, 1); return t;
}
// the mosaic: cells of 0.32 m; each holds a dark four-lobed rosette of spirals, white showing between
export function tileField() {
  const S = 512, [c, g] = mk(S, S), n = 4, q = S / n, r = rng(34);
  g.fillStyle = '#d9d0b8'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * q, y = (j + 0.5) * q;
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const dark = (a * b > 0) ? '#12161c' : '#262b31', cx = x + a * q * 0.245, cy = y + b * q * 0.245, R = q * 0.245;
      g.fillStyle = dark; g.beginPath(); g.moveTo(cx - R, cy - R * 0.5); g.arcTo(cx - R, cy - R, cx, cy - R, R * 0.55); g.arcTo(cx + R, cy - R, cx + R, cy, R * 0.55); g.arcTo(cx + R, cy + R, cx, cy + R, R * 0.55); g.arcTo(cx - R, cy + R, cx - R, cy, R * 0.55); g.closePath(); g.fill();
      // the spiral's white eye and its curl, opening toward the cell's side
      g.strokeStyle = '#e4dcc6'; g.lineWidth = q * 0.03; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t < 26; t++) { const an = t / 26 * 5.2, rr = R * (0.18 + 0.62 * t / 26); const px = cx + a * Math.cos(an) * rr, py = cy + b * Math.sin(an) * rr; if (t) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke();
      g.fillStyle = '#e8e0ca'; g.beginPath(); g.arc(cx, cy, R * 0.16, 0, 6.3); g.fill();
    }
    g.fillStyle = '#e8e1cd'; g.beginPath(); for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4, rr = q * (k % 2 ? 0.05 : 0.17); g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } g.fill();
  }
  // the tesserae: fine cuts
  g.strokeStyle = 'rgba(120,110,90,.18)'; g.lineWidth = 1; for (let k = 0; k < S; k += 16) { g.beginPath(); g.moveTo(k + r() * 3, 0); g.lineTo(k + r() * 3, S); g.moveTo(0, k + r() * 3); g.lineTo(S, k + r() * 3); g.stroke(); }
  return tex(c, 1.28, 1.28);
}
export function tileBorder() {   // 0.36 m wide, 0.72 m of the stem: crescent leaves climbing in pairs, teal and ochre by turns
  const W = 192, H = 384, [c, g] = mk(W, H); g.fillStyle = '#ddd4bb'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#20262c'; g.fillRect(0, 0, 10, H); g.fillRect(W - 10, 0, 10, H);
  for (let k = 0; k < 9; k++) { const y = H - k * 48 + 24; for (const s of [-1, 1]) for (const yy of [y, y + H, y - H]) { g.fillStyle = k % 2 ? '#1f6d70' : k % 4 ? '#b58a3c' : '#262c33'; g.beginPath(); g.moveTo(W / 2, yy); g.quadraticCurveTo(W / 2 + s * 56, yy - 6, W / 2 + s * 66, yy - 50); g.quadraticCurveTo(W / 2 + s * 34, yy - 22, W / 2, yy - 26); g.closePath(); g.fill(); } }
  return tex(c, 0.36, 0.72);
}
export function tileCeiling() {   // the square at the top: a rosette of ten petals in a ring, stems running out from it to all sides
  const S = 512, [c, g] = mk(S, S); g.fillStyle = '#d8cfb6'; g.fillRect(0, 0, S, S);
  for (let q = 0; q < 4; q++) { g.save(); g.translate(S / 2, S / 2); g.rotate(q * Math.PI / 2); for (let i = -5; i <= 5; i++) { const x = i * 23, y0 = 26 + Math.abs(i) * 23; for (let y = y0; y < S / 2; y += 17) for (const s of [-1, 1]) { g.fillStyle = (i & 1) ? '#1d2730' : '#22666a'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 9, y, x + s * 10, y + 13); g.quadraticCurveTo(x + s * 4, y + 7, x, y + 8); g.fill(); } } g.restore(); }
  g.fillStyle = '#d8cfb6'; g.beginPath(); g.arc(S / 2, S / 2, 62, 0, 6.3); g.fill(); g.strokeStyle = '#1d2730'; g.lineWidth = 7; g.beginPath(); g.arc(S / 2, S / 2, 58, 0, 6.3); g.stroke();
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; g.fillStyle = k % 2 ? '#1f6d70' : '#262c33'; g.beginPath(); g.moveTo(S / 2, S / 2); g.quadraticCurveTo(S / 2 + Math.cos(a - 0.35) * 40, S / 2 + Math.sin(a - 0.35) * 40, S / 2 + Math.cos(a) * 52, S / 2 + Math.sin(a) * 52); g.quadraticCurveTo(S / 2 + Math.cos(a + 0.35) * 40, S / 2 + Math.sin(a + 0.35) * 40, S / 2, S / 2); g.fill(); }
  g.fillStyle = '#b58a3c'; g.beginPath(); g.arc(S / 2, S / 2, 11, 0, 6.3); g.fill();
  return tex(c, 1, 1);
}
