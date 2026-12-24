// The glazed lower bays of the west face (photos dh-west-near, dh-west-day): great panes without frames, held by small steel plates; in them, over the pale curtains and the green light of the room behind, stands the
// seminary's wall opposite with its arches and white grilles, for the glass gives back the court more than it lets one see in. Over the southern one a head of turquoise sheet with «دار القرآن الكريم» in raised letters of the same green.
import { canvas, tex } from './sheets.js';
import { rng } from '../../tex.js';
import { withWords } from './written.js';
import { roomLight } from './room-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/west-glass', name: { fa: 'طاقنماهای شیشه‌ای نمای غربی', en: 'The glazed bays of the west face' },
  kind: 'material', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 3.4, d: 0, h: 3 },
  sources: ['reference photos dh-west-near, dh-west-day (SOURCES.md)'], budget: { tris: 0, textures: 3 },
};
// one front, 0..1 by 0..1 (3.4 x 2.9 m); curtains: drawn halfway from both sides (the northern bay)
function pane(curtains) {
  const W = 680, H = 580, [c, g] = canvas(W, H), q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#5c6a62'); q.addColorStop(0.5, '#3f4d46'); q.addColorStop(1, '#2c3a33'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  // the room: a lit back wall, a green board and chairs low down
  g.fillStyle = 'rgba(214,212,188,0.34)'; g.fillRect(W * 0.06, H * 0.12, W * 0.88, H * 0.44); g.fillStyle = 'rgba(46,140,104,0.55)'; g.fillRect(W * 0.24, H * 0.42, W * 0.36, H * 0.36); g.fillStyle = 'rgba(74,170,84,0.5)'; for (let i = 0; i < 5; i++) g.fillRect(W * (0.12 + i * 0.17), H * 0.74, W * 0.1, H * 0.14);
  if (curtains) for (const s of [0, 1]) for (let i = 0; i < 26; i++) { const x = (s ? W - i * 8.4 - 8 : i * 8.4), v = 0.72 + 0.28 * Math.abs(Math.sin(i * 1.7)); g.fillStyle = `rgba(${226 * v | 0},${216 * v | 0},${188 * v | 0},0.92)`; g.fillRect(x, H * 0.04, 8.6, H * 0.94); }
  // the court in the glass
  g.globalAlpha = 0.46; g.fillStyle = '#cfe0ee'; g.fillRect(0, 0, W, H * 0.1); g.fillStyle = '#cbb68c'; g.fillRect(0, H * 0.1, W, H * 0.66); g.fillStyle = '#d9cfbf'; g.fillRect(0, H * 0.76, W, H * 0.24); g.globalAlpha = 0.42;
  for (const x of [0.2, 0.62, 1.02]) { const a = x * W, w = W * 0.17, t = H * 0.2, b = H * 0.74; g.fillStyle = '#5a6a6a'; g.beginPath(); g.moveTo(a - w, b); g.lineTo(a - w, t + 90); g.quadraticCurveTo(a - w * 0.8, t + 30, a, t); g.quadraticCurveTo(a + w * 0.8, t + 30, a + w, t + 90); g.lineTo(a + w, b); g.fill(); g.strokeStyle = '#f2efe4'; g.lineWidth = 5; for (const e of [-1, 0, 1]) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(a + e * w * 0.66, t + 100); g.quadraticCurveTo(a + e * w * 0.66 + s * 14, t + 50, a + (e + s) * w * 0.4, t + 14); g.stroke(); } for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(a + i * w * 0.28, t + 120); g.lineTo(a + i * w * 0.28, b); g.stroke(); } g.fillStyle = '#f2efe4'; g.fillRect(a - w, t + 100, 2 * w, 10); }
  g.globalAlpha = 1; for (const [x, w, a] of [[0.12, 40, 0.12], [0.55, 18, 0.1], [0.8, 60, 0.08]]) { g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(x * W, 0); g.lineTo(x * W + w, 0); g.lineTo(x * W + w - 120, H); g.lineTo(x * W - 120, H); g.fill(); }
  // joints of the panes, plates, the door's pulls
  g.fillStyle = 'rgba(214,226,220,0.85)'; for (const x of [0.24, 0.5, 0.76]) g.fillRect(x * W - 1, H * (x === 0.5 ? 0.27 : 0), 2, H); g.fillRect(W * 0.24, H * 0.27, W * 0.52, 2); g.fillStyle = '#c9cdc8'; for (const x of [0.24, 0.5, 0.76]) g.fillRect(x * W - 13, H * 0.27 - 6, 26, 13); g.fillStyle = '#b9bfba'; for (const s of [-1, 1]) g.fillRect(W * 0.5 + s * 14 - 3, H * 0.52, 6, H * 0.2); return tex(c, false);
}
// the turquoise head, 3.4 x 2 m: sheets with a seam, screw heads, streaks; the words in its own green, a light edge above and a shade below
function head() { const W = 850, H = 500, [c, g] = canvas(W, H), R = rng(403); g.fillStyle = '#3aa99a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const x = R() * W, w = 6 + R() * 60, q = g.createLinearGradient(0, 0, 0, H), k = R() < 0.5 ? '20,96,90' : '120,208,196'; q.addColorStop(0, `rgba(${k},${R() * 0.12})`); q.addColorStop(1, `rgba(${k},0)`); g.fillStyle = q; g.fillRect(x, 0, w, H); } g.fillStyle = 'rgba(12,70,64,0.55)'; g.fillRect(W / 2 - 1, 0, 2.5, H); g.fillRect(W * 0.18, H * 0.42, W * 0.3, 2); g.fillStyle = 'rgba(30,60,54,0.6)'; for (const [x, y] of [[0.46, 0.3], [0.54, 0.3], [0.46, 0.8], [0.54, 0.8]]) { g.beginPath(); g.arc(x * W, y * H, 4, 0, 7); g.fill(); }
  const t = tex(c, false); withWords(c, t, (_, say) => { say('dar', W / 2 + 2, H * 0.72 + 3, W * 0.62, H * 0.24, 'rgba(14,84,78,0.7)'); say('dar', W / 2 - 1, H * 0.72 - 2, W * 0.62, H * 0.24, 'rgba(150,222,210,0.8)'); say('dar', W / 2, H * 0.72, W * 0.62, H * 0.24, '#2f9a8c'); }, () => import('./letters/boards/lines.js')); return t; }
export const WEST_SHEETS = { westPaneS: () => pane(false), westPaneN: () => pane(true), westHead: head };
export function build(ctx) { return roomLight(ctx, { box: [-3, 3, 0, 3, -3, 3], amb: 0.8 }).mat(pane(true)); }
