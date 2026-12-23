// The light of the old hall as two small pictures. The floor's map: red, how much of the light reaches the carpet beside columns, walls and furniture (the dark at the foot of things);
// green, how near the lamps are. And the hall as gilding and polished marble mirror it: carpet below, rose columns, rows of white strip lights and lanterns, gold beams, dark domes.
import { MeshStandardMaterial, LinearFilter } from 'three';
import { sheet, texture, rect, disc } from './canvas.js';
import { FRAME } from './surface.js';
import { POSTS, ARCHES, LANTERNS, CHANDELIERS, CH, PLATFORMS, RAWDAH_MIHRAB, SULEYMANI, MINBAR, BOOKSTANDS, ZQ, XW, EASTPIERS, WEST, HALL } from './layout.js';
export const meta = {
  id: 'prophets-mosque/old-light-map', name: { fa: 'نقشهٔ نور تالار کهن', en: 'Light of the old hall' }, kind: 'material', place: 'prophets-mosque', made: 'code', size: { w: 96, d: 60, h: 0 },
  sources: ['places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 2, textures: '768x480, 512x256' },
};
export function* floorMap() {
  const W = 768, H = 480, k = W / FRAME[2], X = (x) => (x - FRAME[0]) * k, Y = (z) => H - (z - FRAME[1]) * k, R = sheet(W, H, '#fff'), L = sheet(W, H, '#000');
  const soft = (g, x, z, r, c, a, sx = 1) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r * k); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(0.45, `rgba(${c},${a * 0.55})`); q.addColorStop(1, `rgba(${c},0)`); g.save(); g.translate(X(x), Y(z)); g.scale(sx, 1); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r * k, 0, 7); g.fill(); g.restore(); };
  const block = (x0, x1, z0, z1, a = 0.55, b = 0.5) => { R.save(); R.filter = `blur(${b * k}px)`; R.fillStyle = `rgba(0,0,0,${a})`; R.fillRect(X(Math.min(x0, x1)), Y(Math.max(z0, z1)), Math.abs(x1 - x0) * k, Math.abs(z1 - z0) * k); R.restore(); };
  for (const q of POSTS) { soft(R, q.x, q.z, 2.0, '0,0,0', 0.5); soft(R, q.x, q.z, 1.2, '0,0,0', 0.85); } for (const q of [...WEST.map((w) => [w.x, w.z]), ...EASTPIERS]) soft(R, q[0], q[1], 1.4, '0,0,0', 0.6);
  yield; block(FRAME[0], HALL.x1 + 6, ZQ + 0.1, ZQ + 6, 0.7); block(FRAME[0], XW - 0.05, ZQ, HALL.z1, 0.7); block(CH.x0, CH.x1, CH.z0, CH.z2, 0.75); for (const [x, z] of [RAWDAH_MIHRAB, SULEYMANI]) block(x - 1.3, x + 1.3, z - 0.6, z + 0.6); block(MINBAR[0] - 0.7, MINBAR[0] + 0.7, MINBAR[1] - 2.2, MINBAR[1] + 2.3);
  yield; for (const [x, z] of PLATFORMS) block(x - 1.7, x + 1.7, z - 1.7, z + 1.7, 0.35, 0.8); for (const [x, z] of BOOKSTANDS) block(x - 0.5, x + 0.5, z - 0.2, z + 0.2, 0.55, 0.25);
  yield; for (const a of ARCHES) if (a.ew) soft(L, a.x, a.z, 3.6, '255,255,255', 0.52, 1.25); for (const [x, z] of LANTERNS) soft(L, x, z, 2.2, '255,255,255', 0.30); for (const [x, z] of CHANDELIERS) soft(L, x, z, 2.6, '255,255,255', 0.22);
  yield; const a = R.getImageData(0, 0, W, H), b = L.getImageData(0, 0, W, H); for (let i = 0; i < a.data.length; i += 4) { a.data[i + 1] = b.data[i]; a.data[i + 2] = 0; a.data[i + 3] = 255; } R.putImageData(a, 0, 0); return texture(R, { srgb: false, an: 4 });
}
export function hallEnv() {
  const W = 512, H = 256, g = sheet(W, H, '#8a6a58'), y = (e) => H / 2 - e / 90 * (H / 2);   // e: degrees above the eye
  const up = g.createLinearGradient(0, 0, 0, H / 2); up.addColorStop(0, '#2c4444'); up.addColorStop(0.45, '#3c4a48'); up.addColorStop(0.75, '#866653'); up.addColorStop(1, '#8a6a58'); g.fillStyle = up; g.fillRect(0, 0, W, H / 2); const lo = g.createLinearGradient(0, H / 2, 0, H); lo.addColorStop(0, '#8f7260'); lo.addColorStop(0.16, '#a08878'); lo.addColorStop(0.24, '#5c1d1e'); lo.addColorStop(1, '#4a1316'); g.fillStyle = lo; g.fillRect(0, H / 2, W, H / 2);
  for (let i = 0; i < 20; i++) { const x = (i * 53 + 9) % W, w = 5 + (i * 7) % 15, t = 24 + w; rect(g, x, y(t), w, y(-10 - w) - y(t), i % 3 ? '#b18773' : '#c69c86'); rect(g, x + w * 0.72, y(t), w * 0.28, y(-10 - w) - y(t), '#6b4a3c'); rect(g, x - 2, y(t + 5), w + 4, y(t) - y(t + 5), '#d0922c'); }
  for (let i = 0; i < 8; i++) rect(g, 0, y(12 + i * i * 1.25), W, 1 + i * 0.5, i % 2 ? '#c08a30' : '#5a3a18');
  for (let j = 0; j < 7; j++) { const e = 9 + j * j * 1.35, n = 26 - j * 3, w = W / n * 0.62; for (let i = 0; i < n; i++) rect(g, (i + (j % 2) * 0.5) * W / n, y(e), w, 2.2 + j * 1.3, '#ffffff'); }
  for (let i = 0; i < 40; i++) disc(g, (i * 89) % W, y(6 + (i * 5) % 15), 1.4 + (i % 4) * 0.7, '#fffdf4', 2 + (i % 4));
  for (let i = 0; i < 30; i++) disc(g, (i * 67) % W, y(-9), 3, i % 3 ? '#cfcac0' : '#2c2a2a', 6);
  const t = texture(g, { u: true, an: 1 }); t.magFilter = LinearFilter; return t;
}
// the white glass of the lamps: a plain band (lettered in truth) and rows of small blue and orange ornaments; below, half the sheet for the great bowls
export function enamelSheet() {
  const g = sheet(512, 512, '#ece9e1');
  for (const [y0, h] of [[0, 256], [256, 256]]) { rect(g, 0, y0, 512, 5, '#2d4a86'); rect(g, 0, y0 + h * 0.44, 512, 4, '#7d8896'); rect(g, 0, y0 + h * 0.08, 512, 4, '#7d8896');
    for (let i = 0; i < 16; i++) { const x = (i + 0.5) * 32, y = y0 + h * 0.6; disc(g, x, y, 14, '#5d6c86'); disc(g, x, y, 10, '#efece4'); disc(g, x, y, 5, i % 2 ? '#c5732f' : '#2c4f9c'); disc(g, x + 16, y0 + h * 0.78, 9, '#8a94a4', 14); disc(g, x + 16, y0 + h * 0.78, 5, '#efece4', 9); disc(g, x + 16, y0 + h * 0.78, 2.5, '#c5732f', 5); } rect(g, 0, y0 + h * 0.9, 512, 4, '#7d8896'); rect(g, 0, y0 + h * 0.95, 512, h * 0.05, '#c9cdd2'); }
  return texture(g, { u: true });
}
// alone: the hall as a mirror sees it
export function build() { return new MeshStandardMaterial({ map: hallEnv() }); }
