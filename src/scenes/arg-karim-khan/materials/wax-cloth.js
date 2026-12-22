// The cloths of the wax figures (r0228), each one tile of 16 cm: a plain weave and a self-patterned damask that take the garment's
// colour, red and ochre stripes, navy with gold and teal boteh, a black print on white, and gold braid. Drawn, never photographed.
import { MeshStandardMaterial } from 'three';
import { rng } from '../../../tex.js';
import { canvas, texture } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/wax-cloth', name: { fa: 'پارچه‌های پیکره‌های مومی', en: 'Cloths of the wax figures' },
  kind: 'material', place: 'arg-karim-khan', made: 'code', size: { w: 0.16, d: 0, h: 0.16 }, sources: ['inventory #44: r0228'], budget: { tris: 2 },
};
const N = 256;
function weave(g, w = N, h = N, k = 16) {
  const im = g.getImageData(0, 0, w, h), r = rng(77);
  for (let i = 0; i < w * h; i++) { const x = i % w, y = (i / w) | 0, d = k * ((((x >> 1) + (y >> 1)) % 2 ? .5 : -.5) + (r() - .5) * .9); for (let c = 0; c < 3; c++) im.data[i * 4 + c] += d; }
  g.putImageData(im, 0, 0);
}
// a boteh: a drop with a curled tip, at x, y, height h
function boteh(g, x, y, h, fill, line, flip = 1) {
  g.save(); g.translate(x, y); g.scale(flip * h / 100, h / 100); g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(-42, 44, -40, -8, -8, -26); g.bezierCurveTo(8, -36, 14, -46, 4, -52); g.bezierCurveTo(34, -44, 26, -20, 30, 2); g.bezierCurveTo(36, 30, 24, 48, 0, 48);
  g.fillStyle = fill; g.fill(); g.strokeStyle = line; g.lineWidth = 7; g.stroke(); g.fillStyle = line; g.save(); g.translate(-3, 14); g.scale(.42, .42); g.beginPath(); g.moveTo(0, 48); g.bezierCurveTo(-42, 44, -40, -8, -8, -26); g.bezierCurveTo(8, -36, 14, -46, 4, -52); g.bezierCurveTo(34, -44, 26, -20, 30, 2); g.bezierCurveTo(36, 30, 24, 48, 0, 48); g.fill(); g.restore(); for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 5, 50); g.lineTo(i * 11, 66); g.lineTo(i * 5 + 5, 50); g.fill(); } g.restore();
}
const flower = (g, x, y, r, c, d) => { g.fillStyle = c; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; g.beginPath(); g.ellipse(x + r * .62 * Math.cos(a), y + r * .62 * Math.sin(a), r * .42, r * .26, a, 0, 7); g.fill(); } g.fillStyle = d; g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill(); };
const DRAW = {
  plain: (g) => { g.fillStyle = '#efefef'; g.fillRect(0, 0, N, N); },
  damask: (g) => { g.fillStyle = '#e2e0dd'; g.fillRect(0, 0, N, N); for (const [x, y] of [[64, 64], [192, 192], [320, 64], [-64, 192], [64, 320], [192, -64]]) { boteh(g, x, y, 76, '#cfcac4', '#b1aba4', y > 100 ? -1 : 1); } for (const [x, y] of [[192, 64], [64, 192]]) flower(g, x, y, 22, '#bdb7b0', '#e9e4dd'); },
  stripe: (g) => { const c = ['#7d4c4a', '#a99069', '#7d4c4a', '#523f40', '#9b7a60', '#523f40']; let x = 0; for (const [i, w] of [56, 40, 32, 48, 48, 32].entries()) { g.fillStyle = c[i]; g.fillRect(x, 0, w, N); g.fillStyle = i % 2 ? '#644041' : '#bda784'; for (let y = 16; y < N; y += 32) { g.beginPath(); g.moveTo(x + w / 2, y - 9); g.lineTo(x + w / 2 + 6, y); g.lineTo(x + w / 2, y + 9); g.lineTo(x + w / 2 - 6, y); g.fill(); } g.fillStyle = '#2f1b20'; g.fillRect(x, 0, 2, N); x += w; } },
  boteh: (g) => { g.fillStyle = '#3c435a'; g.fillRect(0, 0, N, N); for (const [x, y, f] of [[64, 60, 1], [192, 188, -1], [320, 60, 1], [-64, 188, -1], [192, -68, -1], [64, 316, 1]]) boteh(g, x, y, 92, '#536a72', '#a8956a', f); for (const [x, y] of [[192, 60], [64, 188]]) flower(g, x, y, 24, '#8d7a4e', '#744a4a'); },
  print: (g) => { g.fillStyle = '#d9d3c8'; g.fillRect(0, 0, N, N); g.strokeStyle = '#26221f'; g.lineWidth = 5; for (const y of [10, 118, 138, 246]) { g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke(); } for (let i = 0; i < 4; i++) { boteh(g, 32 + i * 64, 64, 78, '#35302c', '#26221f', i % 2 ? 1 : -1); flower(g, 32 + i * 64, 192, 30, '#35302c', '#d9d3c8'); } },
  braid: (g) => { g.fillStyle = '#3b2b22'; g.fillRect(0, 0, N, N); g.strokeStyle = '#b8a273'; g.lineWidth = 20; for (const s of [0, 128]) { g.beginPath(); for (let y = -32; y <= N + 32; y += 32) g.lineTo(128 + ((y / 32) % 2 ? 66 : -66) * (s ? -1 : 1), y); g.stroke(); } g.lineWidth = 26; for (const x of [14, 242]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, N); g.stroke(); } },
  hair: (g) => { const r = rng(41); g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, N, N); for (let i = 0; i < 900; i++) { const x = r() * N, l = 110 + 145 * r(); g.strokeStyle = `rgba(${l},${l},${l},.55)`; g.lineWidth = .8 + r(); for (const o of [-N, 0, N]) { g.beginPath(); g.moveTo(x + o, 0); g.bezierCurveTo(x + o + 5, 80, x + o - 5, 170, x + o, N); g.stroke(); } } },
};
export const CLOTHS = Object.keys(DRAW);
export function waxCloth(name) {
  const g = canvas(N, N); DRAW[name](g); if (name !== 'hair') weave(g); const map = texture(g); map.anisotropy = 4;
  // `fill`: a little light of the cloth's own colour, for the lamps of the display that the scene has no real light for
  const m = new MeshStandardMaterial({ map, vertexColors: true, roughness: name === 'hair' ? .62 : name === 'braid' ? .55 : .92, side: 2 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3(.3, .27, .23);'); };
  return m;
}
export function build() { return waxCloth('boteh'); }
