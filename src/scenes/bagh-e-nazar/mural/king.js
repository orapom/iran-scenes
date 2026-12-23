// The painted stone king at the left of the wall (shapur-4 at 3024 px, enlarged; coordinates are that enlargement's pixels): seen to the hips, turned a little to
// the right, a crown of two broken blocks, the left one dark, over a black band; dark hair with rows of drawn curls, a lock of the same before the breast; the right arm
// broken off above the elbow, its end black; an open coat, the hand and a gathered cloth at the hip, a pleated skirt. Laid down as the painter did: a flat tone
// for each piece, over it strokes in four or five tones that follow the folds, dark lines where one piece lies on another. P(px, py) takes the
// picture's pixels (480 to the metre) to the canvas.
import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'bagh-e-nazar/painted-king', name: { fa: 'شاه سنگی نقاشی‌شده', en: 'Painted stone king' }, kind: 'relief', place: 'bagh-e-nazar', made: 'code',
  size: { w: 1.3, d: 0.01, h: 2.2 }, sources: ['places/bagh-e-nazar/NOTES.md#the-painted-wall-laid-flat-23-dec-2026-c-shapur-3-and--4'], budget: { tris: 2 },
};
const STONE = ['#4f4026', '#8a7346', '#b59d66', '#d0bb80', '#e8d9a6'], DULL = ['#231b10', '#4b3c24', '#77643e', '#9a8658', '#b7a474'], DARK = ['#0d0b08', '#1d1710', '#3a2d1a', '#5b482a', '#7a6440'], GREY = ['#15130e', '#38341f', '#6d6945', '#97936a', '#bdb98f'];
// outline; tones; which way the strokes run (degrees, 90 is down); where the light lies on it (x, y); how strongly; strokes
const PARTS = [
  { at: [[415, 925], [480, 972], [545, 1030], [560, 1130], [430, 1130], [420, 1000]], c: DARK, a: 88, l: [0.3, -0.5], n: 60 },
  { at: [[375, 838], [400, 868], [415, 930], [388, 990], [352, 992], [338, 962], [358, 890]], c: GREY, a: 108, l: [-0.7, 0.2], n: 90 },
  { at: [[520, 898], [600, 868], [688, 866], [700, 940], [712, 1030], [720, 1130], [560, 1130], [545, 1030], [482, 975], [415, 920], [430, 888]], c: STONE, a: 82, l: [0.15, -0.35], n: 260 },
  { at: [[540, 425], [585, 445], [630, 530], [665, 635], [670, 680], [710, 740], [700, 820], [688, 865], [640, 845], [560, 790], [500, 762], [440, 740], [405, 690], [420, 600], [440, 545], [520, 490]], c: STONE, a: 80, l: [0.55, -0.3], n: 520 },
  { at: [[408, 690], [420, 600], [440, 545], [492, 512], [482, 600], [468, 690], [470, 752], [440, 740]], c: DARK, a: 92, l: [0.7, 0], n: 110 },
  { at: [[715, 550], [745, 610], [758, 650], [745, 710], [710, 742], [675, 680], [668, 635], [690, 590]], c: STONE, a: 62, l: [0.1, -0.7], n: 130 },
  { at: [[590, 420], [612, 410], [660, 470], [690, 520], [716, 550], [682, 610], [668, 635], [640, 560], [602, 480], [580, 445]], c: STONE, a: 58, l: [0.4, -0.6], n: 130 },
  { at: [[430, 752], [520, 774], [600, 810], [640, 850], [600, 882], [520, 900], [450, 850], [425, 812]], c: STONE, a: 34, l: [0, -0.8], n: 150 },
  { at: [[375, 690], [400, 700], [446, 755], [432, 800], [440, 826], [410, 834], [370, 800], [348, 765], [365, 735]], c: STONE, a: 118, l: [-0.4, -0.5], n: 110 },
  { at: [[470, 300], [520, 268], [612, 268], [628, 330], [612, 400], [592, 440], [545, 440], [500, 400], [440, 376], [430, 342]], c: ['#080706', '#0f0d0a', '#16130e', '#1d1912', '#262118'], a: 70, l: [0, 0], n: 60 },
  { at: [[300, 508], [330, 503], [346, 550], [372, 580], [342, 622], [325, 590], [298, 545]], c: ['#0a0908', '#14120e', '#1c1914', '#3d3a30', '#75715f'], a: 60, l: [-0.8, -0.5], n: 26 },
  { at: [[430, 380], [470, 375], [515, 410], [536, 440], [520, 490], [440, 560], [380, 596], [350, 560], [330, 510], [340, 480], [380, 420]], c: STONE, a: 128, l: [-0.35, -0.75], n: 260 },
  { at: [[720, 400], [745, 395], [770, 430], [782, 470], [766, 505], [770, 532], [720, 542], [690, 512], [675, 480], [700, 455]], c: ['#0b0a08', '#14110d', '#211c14', '#342d20', '#4b4230'], a: 70, l: [0, 0], n: 40 },
  { at: [[630, 285], [690, 275], [735, 275], [752, 300], [741, 330], [739, 355], [726, 385], [716, 400], [712, 430], [690, 460], [668, 476], [640, 455], [612, 415], [608, 370], [620, 320]], c: STONE, a: 76, l: [0.75, -0.55], n: 210, fine: 0.6 },
  { at: [[612, 392], [650, 400], [672, 390], [712, 402], [712, 430], [690, 460], [668, 476], [640, 455]], c: DULL, a: 74, l: [0.6, -0.2], n: 130, fine: 0.5 },
  { at: [[470, 186], [500, 175], [515, 150], [555, 126], [600, 114], [640, 118], [655, 160], [665, 195], [682, 212], [600, 242], [490, 252], [464, 215]], c: DARK, a: 40, l: [0.35, 0.2], n: 170 },
  { at: [[690, 118], [760, 112], [785, 150], [804, 195], [780, 250], [745, 256], [690, 232], [672, 215], [680, 160]], c: STONE, a: 74, l: [0.35, -0.5], n: 170 },
  { at: [[488, 246], [600, 233], [700, 232], [772, 250], [766, 282], [690, 268], [600, 276], [500, 280]], c: ['#070605', '#0b0a08', '#100e0b', '#16130f', '#1d1913'], a: 6, l: [0, 0], n: 20 },
];
// [points], colour, width: the edges and folds drawn over the pieces
const D = 'rgba(28,20,10,.66)', B = 'rgba(52,39,20,.5)', L = 'rgba(222,208,160,.34)';
const LINES = [
  [[[582, 445], [630, 530], [664, 632], [672, 682], [710, 742]], D, 6], [[[716, 552], [688, 592], [668, 634]], D, 5], [[[590, 462], [636, 545], [660, 610]], L, 5], [[[500, 762], [560, 790], [640, 846], [688, 866]], D, 7], [[[710, 742], [702, 820], [690, 864]], D, 5],
  [[[536, 442], [522, 490], [440, 560]], D, 7], [[[430, 752], [470, 800], [530, 850], [600, 882]], B, 6], [[[440, 760], [510, 800], [580, 830], [636, 852]], B, 5], [[[438, 800], [480, 850], [520, 896]], D, 7], [[[452, 772], [520, 812], [600, 858]], L, 4], [[[446, 790], [500, 840], [560, 876]], L, 4],
  [[[430, 888], [482, 972], [545, 1028]], D, 7], [[[385, 705], [380, 760], [402, 812]], B, 5], [[[402, 715], [412, 762], [426, 808]], B, 5], [[[370, 740], [380, 780], [400, 822]], L, 4], [[[372, 860], [362, 920], [356, 980]], B, 5], [[[390, 880], [390, 930], [376, 984]], B, 5],
  // face: brow running into the nose, eyes, nostril, mouth, cheek, jaw
  [[[656, 300], [676, 289], [700, 292], [714, 306], [708, 330], [698, 352], [702, 364], [714, 362]], D, 4.5], [[[726, 300], [740, 298], [748, 304]], D, 4], [[[672, 378], [690, 374], [712, 379]], D, 5], [[[680, 389], [698, 391]], B, 4], [[[640, 326], [650, 345], [664, 362]], B, 5], [[[614, 380], [634, 440], [668, 474]], 'rgba(20,15,8,.7)', 7], [[[716, 316], [710, 336], [704, 350]], L, 4], [[[668, 366], [684, 366]], L, 3],
  // the crown's broken upper edges catch the light; the crack between its blocks
  [[[556, 124], [570, 134], [580, 142]], 'rgba(236,232,212,.9)', 7], [[[600, 118], [622, 113], [642, 118], [648, 136]], 'rgba(236,232,212,.8)', 6], [[[690, 116], [730, 110], [760, 112]], 'rgba(240,232,196,.8)', 5], [[[655, 160], [664, 196], [682, 212]], '#0b0906', 9], [[[760, 114], [786, 150], [804, 195], [782, 248]], B, 6], [[[590, 239], [612, 234], [628, 233]], 'rgba(206,202,184,.75)', 4],
];
// skirt and body folds: many long strokes from top to foot
for (let i = 0; i < 15; i++) { const n = (s) => { const q = Math.sin(i * 12.99 + s * 78.2) * 43758.5; return q - Math.floor(q) - 0.5; }, x = 440 + i * 18 + n(1) * 13, t = Math.max(882, 905 - i * 2 + (i < 5 ? 12 * (i - 1) : 30)) + n(2) * 36, e = 1128 - (n(3) > 0.15 ? 90 * n(4) + 50 : 0), y = (s) => t + (e - t) * s; LINES.push([[[x, t], [x + 5 + 12 * n(5), y(0.33)], [x + 12 + 12 * n(6), y(0.66)], [x + 20 + 14 * n(7), e]], i % 3 ? B : D, 5 + 9 * (n(8) + 0.5)]); if (n(9) > -0.1) LINES.push([[[x + 11, y(0.1)], [x + 17 + 8 * n(5), y(0.4)], [x + 27 + 10 * n(7), y(0.8)]], L, 4 + 5 * (n(10) + 0.5)]); }
for (let i = 0; i < 6; i++) LINES.push([[[486 + i * 27, 530 + 14 * Math.sin(i * 2)], [494 + i * 25, 640], [512 + i * 27, 742 + i * 13]], i % 2 ? 'rgba(74,58,32,.38)' : 'rgba(96,78,46,.3)', 9]);
const CURLS = [[478, 312, 17], [530, 292, 19], [582, 296, 18], [503, 348, 20], [551, 366, 18], [455, 356, 12], [577, 332, 14], [527, 322, 11], [598, 366, 9], [722, 430, 11], [752, 448, 12], [728, 470, 12], [757, 486, 11], [712, 500, 12], [744, 514, 11]];
export function king(g, r, P0, k) {
  const P = (x, y) => P0(1.02 * x + 55.4, 0.98 * y - 15.8), trace = (A) => { const n = A.length, m = (i) => P((A[i % n][0] * 0.5 + A[(i + 1) % n][0] * 0.5), (A[i % n][1] + A[(i + 1) % n][1]) / 2); g.beginPath(); g.moveTo(...m(0)); for (let i = 1; i <= n; i++) { const a = A[i % n], q = 0.45, u = A[(i + n - 1) % n], v = A[(i + 1) % n]; g.lineTo(...P(a[0] + (u[0] - a[0]) * q * 0.4, a[1] + (u[1] - a[1]) * q * 0.4)); g.quadraticCurveTo(...P(...a), ...P(a[0] + (v[0] - a[0]) * q * 0.4, a[1] + (v[1] - a[1]) * q * 0.4)); } g.closePath(); };
  const wobble = (A, w, col) => { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; for (let pass = 0; pass < 2; pass++) { g.lineWidth = w * k * (pass ? 0.55 : 1); g.beginPath(); g.moveTo(...P(A[0][0] + (r() - 0.5) * 2, A[0][1])); if (A.length < 3) g.lineTo(...P(...A[1])); else { for (let i = 1; i < A.length - 1; i++) { const e = i === A.length - 2 ? A[i + 1] : [(A[i][0] + A[i + 1][0]) / 2, (A[i][1] + A[i + 1][1]) / 2]; g.quadraticCurveTo(...P(A[i][0] + (r() - 0.5) * 3, A[i][1] + (r() - 0.5) * 3), ...P(...e)); } } g.stroke(); } };
  // the dark edge that sets him off from sky and shrubs: narrow and firm, brushed, not a glow
  g.lineJoin = 'round'; for (const p of PARTS) { trace(p.at); g.strokeStyle = 'rgba(8,16,20,.55)'; g.lineWidth = 24 * k; g.stroke(); trace(p.at); g.strokeStyle = '#0b1114'; g.lineWidth = 9 * k; g.stroke(); }
  for (const p of PARTS) {
    const xs = p.at.map((q) => q[0]), ys = p.at.map((q) => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), f = p.fine || 1; g.save(); trace(p.at); g.fillStyle = p.c[2]; g.fill(); g.clip();
    for (let i = 0; i < p.n * 1.5; i++) {
      const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), u = (x - x0) / (x1 - x0) * 2 - 1, v = (y - y0) / (y1 - y0) * 2 - 1, patch = 0.42 * Math.sin(x * 0.047 + 2.1 * Math.sin(y * 0.021)) * Math.sin(y * 0.034 + 1.3 * Math.sin(x * 0.03)), t = 2.05 + 1.15 * (u * p.l[0] + v * p.l[1]) + 2.1 * patch + (r() - 0.5) * 1.2, c = p.c[Math.max(0, Math.min(4, Math.round(t)))], a = (p.a + (r() - 0.5) * 26 + 10 * Math.sin(y * 0.02)) / 57.3, l = (20 + 46 * r()) * f, w = (5 + 9 * r()) * f;
      g.strokeStyle = c; g.globalAlpha = 0.34 + 0.4 * r(); g.lineCap = 'round'; g.lineWidth = w * k; const e = [x + Math.cos(a) * l, y + Math.sin(a) * l], m = [(x + e[0]) / 2 + (r() - 0.5) * 9, (y + e[1]) / 2 + (r() - 0.5) * 9]; g.beginPath(); g.moveTo(...P(x, y)); g.quadraticCurveTo(...P(...m), ...P(...e)); g.stroke();
    }
    // each piece is round: its rim goes dark by broad soft strokes, the side to the light is dragged over with the palest tone
    for (const [w, a] of [[64, 0.16], [40, 0.2], [20, 0.26]]) { g.globalAlpha = a; g.lineJoin = 'round'; trace(p.at); g.strokeStyle = p.c[0]; g.lineWidth = w * k * f; g.stroke(); }
    { const cx = (x0 + x1) / 2 + p.l[0] * (x1 - x0) * 0.24, cy = (y0 + y1) / 2 + p.l[1] * (y1 - y0) * 0.24; for (let i = 0; i < p.n * 0.5; i++) { const q = Math.sqrt(-Math.log(1 - r() * 0.98)) * 0.3, t = r() * 6.283, x = cx + Math.cos(t) * q * (x1 - x0) * 0.6, y = cy + Math.sin(t) * q * (y1 - y0) * 0.8, a = (p.a + (r() - 0.5) * 30) / 57.3, l = (14 + 34 * r()) * f; g.globalAlpha = 0.16 + 0.34 * r(); g.strokeStyle = p.c[r() < 0.6 ? 4 : 3]; g.lineWidth = (2.5 + 6 * r()) * k * f; g.beginPath(); g.moveTo(...P(x, y)); g.lineTo(...P(x + Math.cos(a) * l, y + Math.sin(a) * l)); g.stroke(); } }
    // the edge turned from the light, and a little dry paint dragged over the weave of the render
    g.globalAlpha = 0.45; trace(p.at); g.strokeStyle = p.c[0]; g.lineWidth = 9 * k * f; g.stroke(); for (let i = 0; i < p.n; i++) { g.globalAlpha = 0.25 * r(); g.fillStyle = r() < 0.5 ? p.c[4] : p.c[0]; const [X, Y] = P(x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)); g.fillRect(X, Y, (3 + 6 * r()) * k, 2.5 * k); } g.restore();
  }
  g.globalAlpha = 1; for (const [x, y, a, b] of [[681, 309, 19, 11], [739, 313, 9, 9]]) { g.fillStyle = 'rgba(60,46,24,.85)'; g.beginPath(); g.ellipse(...P(x, y), a * k, b * k, 0.08, 0, 7); g.fill(); g.fillStyle = 'rgba(178,158,104,.9)'; g.beginPath(); g.ellipse(...P(x + 1, y + 1), a * 0.62 * k, b * 0.42 * k, 0.08, 0, 7); g.fill(); g.fillStyle = '#1a130a'; g.beginPath(); g.ellipse(...P(x + 2, y), 4.6 * k, 4.4 * k, 0, 0, 7); g.fill(); }
  for (const [A, c, w] of LINES) wobble(A, w, c);
  // the curls: each a spiral in one turn and a half of the brush
  CURLS.forEach(([x, y, s], n) => { const a0 = n * 2.1, d = n % 2 ? 1 : -1; for (const [c, w, o] of [['#0b0a08', 9, 0], [n % 3 ? '#a9a68a' : '#c3c0a4', 4.6, 0]]) { g.strokeStyle = c; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26, a = a0 + d * t * 9.2, q = s * (1 - 0.86 * t) + o; g[i ? 'lineTo' : 'moveTo'](...P(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.95)); } g.stroke(); } });
}
export function build() { const c = document.createElement('canvas'); c.width = 620; c.height = 1120; const g = c.getContext('2d'); g.fillStyle = '#4487b4'; g.fillRect(0, 0, 620, 1120); king(g, rng(3), (x, y) => [x - 300, y], 1); return new Mesh(new PlaneGeometry(1.29, 2.33), new MeshBasicMaterial({ map: new CanvasTexture(c) })); }
