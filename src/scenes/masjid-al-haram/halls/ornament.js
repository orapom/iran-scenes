// The prayer carpets of the halls, drawn at start-up on canvas (nothing loaded, no photo used). The halls' carving: carving.js.
import { CanvasTexture, SRGBColorSpace, LinearMipmapLinearFilter } from 'three';
import { rng } from '../../../tex.js';

const tex = (c) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter; return t; };

// a prayer carpet 4.0 x 1.24 m: a dark field of small flowers in a double border (green since about 2015, red before)
export function carpet({ field, mid, border, spot, seed = 3 }) {
  const W = 1024, H = 320, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = border; g.fillRect(0, 0, W, H);
  const flower = (x, y, s, a, b) => { g.fillStyle = a; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.047) * s, y + Math.sin(k * 1.047) * s, s * 0.7, s * 0.4, k * 1.047, 0, 7); g.fill(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, s * 0.45, 0, 7); g.fill(); };
  for (let x = 12; x < W; x += 24) for (const y of [16, H - 16]) flower(x, y, 6, spot, mid);
  for (let y = 40; y < H - 30; y += 24) for (const x of [16, W - 16]) flower(x, y, 6, spot, mid);
  g.fillStyle = spot; g.fillRect(32, 32, W - 64, H - 64); g.fillStyle = field; g.fillRect(36, 36, W - 72, H - 72);
  for (let i = 0; i < 1500; i++) { const x = 44 + r() * (W - 88), y = 44 + r() * (H - 88); flower(x, y, 1.6 + r() * 2.6, r() < 0.6 ? mid : spot, border); }
  g.strokeStyle = mid; g.lineWidth = 1.5; for (let i = 0; i < 260; i++) { let x = 46 + r() * (W - 92), y = 46 + r() * (H - 92); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 14, x + 30, y + 8); g.stroke(); }
  return tex(c);
}
export const CARPETS = { green: { field: '#1f3324', mid: '#5f7a4c', border: '#17271c', spot: '#a89a66' }, red: { field: '#7c1b22', mid: '#c2705a', border: '#4e1420', spot: '#d9b98a' } };
