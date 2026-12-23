// The painted stone king at the left of the wall (shapur-4 laid flat at 480 px to the metre, drawn anew from its outlines): seen to the hips, turned to
// the right, a broad crown of three battlements, rows of curls behind the ear, short beard, the right arm broken off above the elbow, the hand at the
// belt, a pleated skirt. P(px, py) takes that picture's pixels to the canvas.
const V = (g, P, L, close = true) => { g.beginPath(); L.forEach(([x, y], i) => (i ? g.lineTo(...P(x, y)) : g.moveTo(...P(x, y)))); if (close) g.closePath(); };
const soft = (g, P, L) => { const n = L.length, m = (i) => P((L[i % n][0] + L[(i + 1) % n][0]) / 2, (L[i % n][1] + L[(i + 1) % n][1]) / 2); g.beginPath(); g.moveTo(...m(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(...P(...L[i % n]), ...m(i)); g.closePath(); };
export const meta = {
  id: 'bagh-e-nazar/painted-king', name: { fa: 'شاه سنگی نقاشی‌شده', en: 'Painted stone king' }, kind: 'relief', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.3, d: 0.01, h: 2.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-wall-laid-flat-23-dec-2026-c-shapur-3-and--4'], budget: { tris: 2 },
};
export function king(g, r, P, k) {
  const px = (v) => v * k, line = (L, c, w) => { g.strokeStyle = c; g.lineWidth = px(w); g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...P(...L[0])); for (let i = 1; i < L.length - 1; i++) g.quadraticCurveTo(...P(...L[i]), ...P((L[i][0] + L[i + 1][0]) / 2, (L[i][1] + L[i + 1][1]) / 2)); g.lineTo(...P(...L[L.length - 1])); g.stroke(); };
  // brushed strokes along a way, inside the outline just drawn
  const brush = (x0, x1, y0, y1, n, dx, dy, cols, w, a) => { for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), l = 0.4 + r(); g.strokeStyle = cols[Math.floor(r() * cols.length)]; g.globalAlpha = a * (0.4 + 0.6 * r()); g.lineWidth = px(w * (0.4 + r())); g.lineCap = 'round'; g.beginPath(); g.moveTo(...P(x, y)); g.quadraticCurveTo(...P(x + dx * l * 0.5 + (r() - 0.5) * 8, y + dy * l * 0.5 + (r() - 0.5) * 8), ...P(x + dx * l, y + dy * l)); g.stroke(); } g.globalAlpha = 1; };
  const part = (L, base, edge, marks) => { g.save(); soft(g, P, L); g.fillStyle = base; g.fill(); g.clip(); marks?.(); soft(g, P, L); g.strokeStyle = edge; g.lineWidth = px(7); g.stroke(); g.restore(); };
  const lit = ['#cdb98a', '#dccb9d', '#b9a272', '#e4d6ac'], mid = ['#94805a', '#ab9566', '#7b6747', '#c0ab7c'], dark = ['#4a3c2a', '#5d4c35', '#362a1c'];
  // dark behind him: the painter set him off with a soft black edge
  g.save(); g.filter = 'none'; soft(g, P, [[455, 120], [560, 40], [870, 40], [890, 160], [850, 260], [895, 440], [860, 560], [880, 680], [830, 780], [860, 1100], [370, 1100], [360, 960], [420, 860], [370, 780], [430, 690], [270, 520], [390, 360], [440, 300]]); g.fillStyle = 'rgba(12,14,14,.62)'; g.fill(); g.restore();
  // the hair behind: a dark mass with rows of curls; at the right a wavy lock
  part([[520, 225], [660, 225], [690, 300], [670, 420], [600, 410], [440, 350], [450, 270]], '#14110e', '#0c0a08');
  part([[790, 400], [825, 385], [870, 440], [880, 500], [830, 540], [770, 500]], '#1c1712', '#0c0a08', () => { for (let i = 0; i < 6; i++) line([[790 + i * 9, 390 + i * 8], [810 + i * 10, 420 + i * 6], [800 + i * 11, 455 + i * 8], [830 + i * 8, 490 + i * 6]], 'rgba(178,164,134,.75)', 3.5); });
  for (const [x, y, s] of [[487, 275, 20], [545, 255, 21], [610, 258, 21], [525, 316, 24], [585, 338, 23], [622, 298, 18], [470, 322, 16], [575, 290, 14]]) for (const [w, c] of [[9, '#6f6552'], [4, '#c9bfa3']]) { g.strokeStyle = c; g.lineWidth = px(w); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 18; i++) { const a = i / 18 * 8.2 - 1, q = s * (1 - i / 23), p = P(x + Math.cos(a) * q, y + Math.sin(a) * q); if (i) g.lineTo(...p); else g.moveTo(...p); } g.stroke(); }
  // the crown: a dark band, three battlements, the one before him pale
  part([[470, 130], [500, 120], [560, 60], [600, 50], [690, 55], [715, 110], [720, 195], [500, 205]], '#5b4a33', '#171109', () => { brush(520, 700, 70, 190, 90, 20, 10, ['#8a7350', '#6d5a3d', '#3a2e1f', '#a08a62'], 12, 0.6); });
  line([[570, 60], [605, 80], [625, 60], [665, 52], [685, 90]], '#d9d2c0', 6); g.fillStyle = '#0e3f5e'; V(g, P, [[705, 50], [742, 50], [728, 130], [712, 135]]); g.fill();
  part([[745, 55], [790, 45], [835, 60], [888, 155], [860, 215], [735, 200], [722, 150]], '#c3aa68', '#3d3018', () => { brush(740, 870, 60, 205, 120, 14, -8, ['#d8c284', '#b0954f', '#e2d29a', '#92783e'], 13, 0.55); });
  part([[495, 185], [700, 190], [850, 215], [850, 245], [690, 238], [505, 232]], '#1b150f', '#0b0806'); line([[520, 196], [680, 200], [835, 222]], '#4a3b28', 5);
  // the face, three quarters: brow, nose, lids, moustache, a short beard darker than the skin
  part([[690, 240], [800, 235], [832, 265], [822, 310], [812, 350], [800, 400], [765, 460], [715, 445], [670, 380], [665, 300]], '#cdb88a', '#2a2015', () => { brush(680, 760, 340, 460, 110, 10, 26, ['#8c7650', '#6f5b3c', '#a89067', '#57452c'], 6, 0.75); brush(690, 820, 245, 330, 40, 14, 8, ['#e0d0a4', '#bfa878', '#d5c293'], 10, 0.5); });
  line([[722, 268], [752, 258], [782, 275]], '#2b1f13', 6); line([[806, 268], [822, 266], [830, 274]], '#2b1f13', 5); for (const [x, y, w] of [[742, 281, 19], [812, 283, 11]]) { g.fillStyle = '#b8a679'; g.beginPath(); g.ellipse(...P(x, y), px(w), px(8), 0.1, 0, 7); g.fill(); g.fillStyle = '#251b11'; g.beginPath(); g.arc(...P(x + 3, y), px(6), 0, 7); g.fill(); line([[x - w, y], [x, y - 10], [x + w, y + 2]], '#33271a', 3.5); }
  line([[790, 270], [786, 305], [775, 330], [795, 338]], '#6b5838', 5); line([[735, 345], [765, 338], [780, 348], [800, 342], [812, 352]], '#4b3a24', 7); line([[752, 360], [785, 362]], '#7a4a36', 5); line([[697, 262], [690, 320], [712, 332]], '#7b6644', 6);
  // the body in its close tunic: a slanting seam, folds drawn down, the breast at the right
  part([[575, 405], [650, 400], [720, 470], [800, 560], [868, 650], [858, 735], [815, 765], [812, 890], [700, 860], [560, 790], [490, 775], [440, 680], [450, 600], [540, 500]], '#ad9563', '#241b10', () => { brush(470, 640, 470, 800, 240, 6, 70, dark.concat(mid), 9, 0.42); brush(600, 850, 440, 860, 330, 24, 60, lit.concat(mid), 11, 0.42); brush(740, 850, 580, 760, 60, 10, 40, lit, 12, 0.5); brush(560, 800, 760, 880, 90, 40, 20, dark, 9, 0.4); });
  part([[640, 400], [690, 420], [745, 480], [805, 560], [752, 640], [712, 560], [660, 470]], '#cbb98c', '#3b2e1c', () => brush(650, 800, 420, 620, 80, 26, 44, lit, 9, 0.5)); line([[585, 410], [650, 470], [700, 540], [755, 645], [812, 760]], '#33271a', 7); line([[805, 565], [775, 605], [755, 640]], '#33271a', 6); line([[480, 560], [478, 640], [505, 760]], '#d4c396', 4);
  // the stump of the arm, its broken end black
  part([[450, 350], [530, 350], [580, 410], [565, 480], [470, 570], [390, 590], [300, 490], [380, 420]], '#c5b17d', '#231a10', () => { brush(320, 560, 370, 570, 220, -36, 34, lit.concat(['#a28c5c']), 14, 0.5); brush(420, 570, 480, 580, 40, -30, 26, mid, 12, 0.5); });
  part([[295, 490], [330, 510], [390, 570], [380, 610], [345, 630], [320, 590], [285, 540]], '#15110d', '#0a0806'); line([[310, 515], [335, 545], [360, 575]], '#8a8676', 5);
  // the hand at the belt, a sleeve end hanging at its left; the skirt's pleats
  part([[490, 960], [560, 880], [700, 870], [800, 910], [830, 1040], [845, 1095], [480, 1095]], '#9a8558', '#1d150c', () => { for (let i = 0; i < 26; i++) { const x = 560 + i * 11; line([[x, 900 + r() * 30], [x + 12 + i * 0.4, 990], [x + 16 + i, 1090]], i % 2 ? 'rgba(52,40,26,.75)' : 'rgba(214,198,152,.7)', 4 + r() * 3); } brush(500, 640, 980, 1090, 60, 40, 60, dark, 12, 0.6); });
  part([[430, 860], [470, 930], [455, 1010], [410, 1045], [380, 1020], [410, 940]], '#8d8468', '#17110a', () => { for (let i = 0; i < 6; i++) line([[430 + i * 5, 870], [420 + i * 5, 950], [392 + i * 9, 1035]], i % 2 ? '#c9bf9e' : '#55492f', 4); });
  part([[405, 710], [440, 715], [490, 775], [600, 810], [660, 850], [670, 920], [600, 945], [530, 900], [470, 860], [380, 800]], '#c0ab78', '#231a10', () => brush(390, 660, 720, 930, 150, 46, 30, lit.concat(mid), 7, 0.5));
  for (const L of [[[500, 800], [570, 850], [640, 925]], [[520, 790], [590, 835], [665, 890]], [[490, 830], [540, 880], [590, 940]]]) line(L, '#3a2c1b', 6); line([[395, 750], [420, 790], [455, 830]], '#4d3d27', 6); line([[415, 735], [450, 775]], '#dfd0a0', 5); line([[445, 850], [470, 835], [490, 815]], '#e4dcc4', 7);
}
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';
export function build() { const c = document.createElement('canvas'); c.width = 620; c.height = 1120; const g = c.getContext('2d'); g.fillStyle = '#156da9'; g.fillRect(0, 0, 620, 1120); king(g, rng(3), (x, y) => [x - 270, y], 1); return new Mesh(new PlaneGeometry(1.29, 2.33), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
