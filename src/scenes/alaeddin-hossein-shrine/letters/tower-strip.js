// The strip under the clock on the tower's south face: the blessing in one even white line of square letters, as on the photos (left half dh-tower-strip-left, right half c. os1987, whole os1355; laid flat over one another).
// Units: 1880 x 400 for the whole field; every stroke under its word and letter. x from the left, y from the top. The line is 15 units broad, its corners sharp.
// Of «على» only the upper arm of the ayn and the turned-back ya were made out from the shadows beside them. One more short upright (x 1105, y 30 to 150) is seen on one photo alone, belongs to no letter we can name, and is left out.
export const SIZE = [1880, 400], PEN = 15;
export const WORDS = [
  ['اللهم', { 'ا': [[1755, 62, 1755, 292]], 'ل': [[1822, 62, 1822, 322, 1786, 360, 1692, 360]], 'ل2': [[1692, 367, 1692, 62]], 'ه': [[1692, 288, 1580, 288], [1580, 240, 1638, 240, 1638, 342, 1580, 342, 1580, 240], [1609, 262, 1609, 318]], 'م': [[1580, 288, 1424, 288, 1424, 366], [1464, 288, 1464, 244, 1510, 244, 1510, 288]] }],
  ['صل', { 'ص': [[1512, 150, 1574, 84, 1624, 84, 1624, 160, 1500, 160, 1466, 148, 1466, 76]], 'ل': [[1466, 148, 1420, 172, 1354, 104], [1354, 70, 1354, 296, 1298, 362, 1166, 362, 1166, 318]] }],
  ['على', { 'ع': [[1290, 82, 1240, 82, 1240, 168], [1290, 168, 1172, 168]], 'ل': [[1172, 62, 1172, 176]], 'ى': [[1172, 170, 1134, 204, 1090, 256, 1296, 256]] }],
  ['محمد', { 'م': [[1040, 150, 980, 150, 980, 96, 1040, 96, 1040, 150]], 'ح': [[1040, 96, 934, 96, 820, 240, 972, 240, 1034, 322]], 'م2': [[1034, 322, 756, 322], [756, 322, 756, 380, 806, 380, 806, 322]], 'د': [[806, 322, 560, 322], [614, 322, 644, 264, 598, 204, 562, 204]] }],
  ['و', { 'و': [[800, 100, 746, 100, 746, 40, 800, 40, 800, 186, 668, 186]] }],
  ['آل', { 'ا': [[690, 44, 690, 254]], 'ل': [[490, 70, 490, 306, 446, 372, 296, 372, 296, 314]] }],
  ['محمد', { 'م': [[424, 108, 368, 108, 368, 56, 424, 56, 424, 108]], 'ح': [[424, 56, 334, 56, 208, 186, 306, 186, 388, 264]], 'م2': [[388, 264, 176, 264], [176, 264, 176, 326, 232, 326, 232, 264]], 'د': [[232, 264, 40, 264], [86, 264, 112, 230, 112, 188, 72, 148, 42, 160]] }],
];
export const strokes = () => WORDS.flatMap(([, L]) => Object.values(L).flat()).map((s) => Array.from({ length: s.length / 2 }, (_, i) => [s[2 * i], s[2 * i + 1]]));
// tops of the uprights carry a small slanting foot to the left, as a chisel leaves them
export const TIPS = [[1755, 62], [1822, 62], [1692, 62], [1354, 70], [1172, 62], [690, 44], [490, 70], [1466, 76]];
export function paintStrip(g, W, H, R) {
  const s = W / SIZE[0], t = H / SIZE[1]; g.save(); g.scale(s, t); g.fillStyle = '#5b9fa6'; g.fillRect(0, 0, ...SIZE);
  // the ground: cut pieces in blues, patches of yellow where no letter stands
  const L = strokes(), far = (x, y) => { let m = 1e9; for (const P of L) for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); m = Math.min(m, Math.hypot(x - a - u * (c - a), y - b - u * (d - b))); } return m; };
  const q = 20; for (let j = 0; j < SIZE[1] / q; j++) for (let i = 0; i < SIZE[0] / q; i++) { const x = (i + 0.5) * q, y = (j + 0.5) * q, d = far(x, y), n = Math.sin(i * 0.55 + j * 0.2) + Math.sin(j * 0.9 - i * 0.23 + 1.3); g.fillStyle = d > 34 && n > -0.5 ? ['#b9a13e', '#c5ae4c', '#ab9438'][R() * 3 | 0] : ['#5b9fa6', '#6aaeb2', '#4b8f9c', '#7ab8b6'][R() * 4 | 0]; g.fillRect(i * q, j * q, q - 1, q - 1); }
  const run = (col, w, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.lineCap = 'square'; for (const P of L) { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.stroke(); } g.fillStyle = col; for (const [x, y] of TIPS) { g.beginPath(); g.moveTo(x + dx + w / 2, y + dy + 12); g.lineTo(x + dx - w / 2 - 14, y + dy - 22); g.lineTo(x + dx - w / 2, y + dy + 12); g.fill(); } };
  run('#2f6c90', PEN + 26); run('#24506e', PEN + 9, 3, 3); run('#eef0f4', PEN); g.restore();
}
