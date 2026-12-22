// The drawn ornament of the halls, made at start-up on canvas (nothing loaded, no photo used): the face of an arch bay
// (mouldings that follow the arch, a framed spandrel full of scrolling leaves, a gilt roundel on each side) and the
// carpets. The roundels in the mosque carry writing; here they are plain gilt flowers (no text is drawn anywhere).
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../../tex.js';

const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };

// the arch bay's face: u across the bay, v from the springing block's foot to the ceiling. `arch` is arcade.js's curve in 0..1
export function archFace(arch, { ground, leaf, line, gold, seed = 5 }) {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(seed);
  const Y = (v) => S - v * S, path = (d) => { g.beginPath(); arch(d).forEach(([u, v], i) => (i ? g.lineTo(u * S, Y(v)) : g.moveTo(u * S, Y(v)))); };
  g.fillStyle = ground; g.fillRect(0, 0, S, S);
  // scrolling stems with leaves, mirrored left and right
  const half = document.createElement('canvas'); half.width = S / 2; half.height = S; const h = half.getContext('2d');
  h.lineCap = 'round';
  for (let k = 0; k < 64; k++) {
    let x = r() * S / 2, y = r() * S * 0.8, a = r() * 6.28; const turn = (r() < 0.5 ? -1 : 1) * (0.05 + r() * 0.05), n = 40 + r() * 30;
    h.strokeStyle = leaf; h.fillStyle = leaf; h.lineWidth = 4.5; h.beginPath(); h.moveTo(x, y);
    const L = []; for (let i = 0; i < n; i++) { a += turn * (1 + i * 0.045); x += Math.cos(a) * 7; y += Math.sin(a) * 7; h.lineTo(x, y); if (i % 7 === 3) L.push([x, y, a]); }
    h.stroke();
    for (const [lx, ly, la] of L) for (const s of [-1, 1]) { h.save(); h.translate(lx, ly); h.rotate(la + s * 0.9); h.beginPath(); h.ellipse(11, 0, 12, 5, 0, 0, 7); h.fill(); h.restore(); }
  }
  g.save(); g.drawImage(half, 0, 0); g.translate(S, 0); g.scale(-1, 1); g.drawImage(half, 0, 0); g.restore();
  // the frame of the spandrel and the springing blocks
  const bar = (x, y, w, hh, col) => { g.fillStyle = col; g.fillRect(x, y, w, hh); };
  for (const x of [0, S - 96]) { bar(x, 0, 96, S, ground); bar(x + (x ? 0 : 84), 0, 12, S, line); bar(x + 36, 60, 24, S * 0.52, line); }
  bar(0, 0, S, 58, ground); bar(84, 46, S - 168, 12, line); for (let i = 0; i < 40; i++) bar(i * S / 40 + 5, 10, 14, 22, leaf);
  // mouldings round the arch
  for (const [d, w, col] of [[0.05, 104, ground], [0.095, 8, line], [0.062, 10, line], [0.03, 14, leaf], [0.012, 16, ground]]) { g.strokeStyle = col; g.lineWidth = w; path(d); g.stroke(); }
  for (const x of [0.2, 0.8]) {
    const cx = x * S, cy = S * 0.205; g.fillStyle = line; g.beginPath(); g.arc(cx, cy, 52, 0, 7); g.fill(); g.fillStyle = gold; g.beginPath(); g.arc(cx, cy, 44, 0, 7); g.fill();
    g.strokeStyle = ground; g.lineWidth = 4; for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(cx + Math.cos(k * 0.785) * 19, cy + Math.sin(k * 0.785) * 19, 17, 7, k * 0.785, 0, 7); g.stroke(); }
  }
  return tex(c);
}

// a prayer carpet 4.0 x 1.24 m: a dark field of small flowers in a double border (green since about 2015, red before)
export function carpet({ field, mid, border, spot, seed = 3 }) {
  const W = 1024, H = 320, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = border; g.fillRect(0, 0, W, H);
  const flower = (x, y, s, a, b) => { g.fillStyle = a; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.047) * s, y + Math.sin(k * 1.047) * s, s * 0.7, s * 0.4, k * 1.047, 0, 7); g.fill(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, s * 0.45, 0, 7); g.fill(); };
  for (let x = 12; x < W; x += 24) for (const y of [16, H - 16]) flower(x, y, 6, spot, mid);
  for (let y = 40; y < H - 30; y += 24) for (const x of [16, W - 16]) flower(x, y, 6, spot, mid);
  g.fillStyle = spot; g.fillRect(32, 32, W - 64, H - 64); g.fillStyle = field; g.fillRect(36, 36, W - 72, H - 72);
  for (let i = 0; i < 420; i++) { const x = 46 + r() * (W - 92), y = 46 + r() * (H - 92); flower(x, y, 3 + r() * 5, r() < 0.6 ? mid : spot, border); }
  g.strokeStyle = mid; g.lineWidth = 2; for (let i = 0; i < 90; i++) { let x = 46 + r() * (W - 92), y = 46 + r() * (H - 92); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 14, x + 30, y + 8); g.stroke(); }
  return tex(c);
}
export const CARPETS = { green: { field: '#1f3324', mid: '#5f7a4c', border: '#17271c', spot: '#a89a66' }, red: { field: '#7c1b22', mid: '#c2705a', border: '#4e1420', spot: '#d9b98a' } };
