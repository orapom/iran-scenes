// The strip under the clock on the tower's south face (the other faces have none): the blessing in one even white line of square letters, drawn after the sharpest photo (eitaa-3164-1, laid flat over the frame's inner edge).
// Units: 1880 x 400 for the whole field; every stroke under its word and letter. x from the left, y from the top. The line is 15 units broad, its corners sharp, a navy edge of 10 round it.
// The alif of «آل» passes behind the tail of the waw, whose navy edge cuts it. «على» bears a small upright alif over it (x 1095). The original's ground carries a second, small text in yellow, too fine to be read on any photo: here it is plain tile in its mean colours (tower-strip-notes.txt).
export const SIZE = [1880, 400], PEN = 15;
export const WORDS = [
  ['اللهم', { 'ا': [[1755, 80, 1755, 281]], 'ل': [[1821, 84, 1822, 330, 1786, 369, 1685, 369]], 'ل2': [[1685, 369, 1685, 82]], 'ه': [[1685, 289, 1571, 289], [1571, 289, 1571, 236, 1608, 236, 1617, 248, 1617, 342, 1584, 342, 1571, 328, 1571, 289]], 'م': [[1571, 289, 1417, 289, 1417, 363], [1453, 289, 1453, 236, 1505, 236, 1505, 289]] }],
  ['صل', { 'ص': [[1498, 135, 1546, 82, 1597, 82, 1616, 119, 1616, 164, 1498, 164, 1498, 135], [1498, 135, 1431, 135], [1453, 54, 1453, 135]], 'ل': [[1431, 135, 1410, 172, 1349, 106], [1349, 90, 1349, 317, 1302, 367, 1160, 367, 1160, 322]] }],
  ['على', { 'ع': [[1288, 89, 1246, 89, 1236, 101, 1236, 185], [1288, 185, 1164, 185]], 'ل': [[1164, 66, 1164, 185]], 'ى': [[1164, 185, 1075, 263, 1288, 263]], 'ٰ': [[1095, 46, 1095, 155]] }],
  ['محمد', { 'م': [[1029, 160, 976, 160, 976, 103, 1029, 103, 1029, 160]], 'ح': [[1029, 103, 936, 103, 817, 234, 964, 234, 1032, 314, 970, 314]], 'م2': [[980, 314, 750, 314], [750, 314, 750, 369, 801, 369, 801, 314]], 'د': [[801, 314, 560, 314], [596, 314, 620, 285, 620, 243, 582, 206]] }],
  ['و', { 'و': [[795, 96, 746, 96, 746, 39, 795, 39, 795, 144, 768, 181, 668, 181]] }],
  ['آل', { 'ا': [[678, 42, 678, 156], [678, 206, 678, 235]], 'ل': [[481, 70, 481, 308, 439, 364, 296, 364, 296, 320]] }],
  ['محمد', { 'م': [[414, 107, 362, 107, 362, 51, 414, 51, 414, 107]], 'ح': [[414, 51, 314, 51, 202, 182, 316, 182, 394, 259, 330, 259]], 'م2': [[340, 259, 180, 259], [180, 259, 180, 315, 228, 315, 228, 259]], 'د': [[228, 259, 48, 259], [84, 259, 110, 230, 110, 194, 72, 152]] }],
];
export const strokes = () => WORDS.flatMap(([, L]) => Object.values(L).flat()).map((s) => Array.from({ length: s.length / 2 }, (_, i) => [s[2 * i], s[2 * i + 1]]));
// heads: a stroke's end cut aslant to a peak on one side, with a short barb on the other (1: peak left, barb right; -1: the reverse; 'd': the peak on the dal's upper arm)
export const TIPS = [[1755, 80, 1], [1821, 84, 1], [1685, 82, 1], [1453, 54, 1], [1164, 66, 1], [1095, 46, 1], [678, 42, 1], [481, 70, 1], [1160, 322, -1], [296, 320, -1], [582, 206, 'd'], [72, 152, 'd']];
// the navy edge runs out into points at the free ends and sharp corners: the two feet, then the point
const SPIKES = [[1737.5, 298.5, 1772.5, 284, 1772.5, 324], [660.5, 252.5, 695.5, 240, 695.5, 280], [50, 276.5, 30.5, 241.5, 13, 242], [562, 331.5, 542.5, 296.5, 524, 297], [44, 142, 60, 168, 18, 171], [556, 194, 572, 220, 525, 222], [1290, 71.5, 1305.5, 106.5, 1322, 106], [1290, 202.5, 1305.5, 167.5, 1322, 168], [1290, 280.5, 1305.5, 245.5, 1322, 246], [384, 270, 402, 256, 420, 275], [1022, 325, 1040, 308, 1068, 326], [1331.5, 84, 1366.5, 84, 1331.5, 52]];
// where the original's ground is yellow: middle, half breadth, half height, how much (0 to 1)
const YELLOW = [[120, 62, 130, 78, 0.9], [600, 85, 100, 90, 1], [930, 40, 125, 42, 0.8], [850, 110, 45, 58, 0.9], [1385, 65, 36, 46, 0.6], [60, 212, 26, 26, 0.35], [425, 190, 32, 66, 0.65], [540, 245, 50, 36, 0.65], [740, 235, 36, 42, 0.8], [1010, 225, 72, 36, 0.75], [1105, 325, 42, 58, 0.75], [1405, 245, 36, 36, 0.65], [1230, 312, 72, 36, 0.7], [80, 350, 98, 52, 0.9], [610, 362, 135, 42, 1], [1515, 365, 58, 42, 0.9]];
const TURQ = [123, 142, 133], OCHRE = [165, 153, 89], HALO = [116, 134, 134], EDGE = '#212c38';
const near = (P, x, y) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2 || 1))); m = Math.min(m, Math.hypot(x - a - u * (c - a), y - b - u * (d - b))); } return m; };
const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function paintStrip(g, W, H, R) {
  g.save(); g.scale(W / SIZE[0], H / SIZE[1]);
  // the ground: small plain tiles, their colour going softly from turquoise to ochre and a little bluer beside the letters; no tile stands out from its neighbours, so that nothing looks like a letter
  const L = strokes(), q = 10; g.fillStyle = '#74857d'; g.fillRect(0, 0, ...SIZE);
  for (let j = 0; j < SIZE[1] / q; j++) for (let i = 0; i < SIZE[0] / q; i++) {
    const x = (i + 0.5) * q, y = (j + 0.5) * q, d = Math.min(...L.map((P) => near(P, x, y))), v = 0.97 + R() * 0.06;
    const o = Math.max(...YELLOW.map(([a, b, w, h, k]) => k * (1 - soft(0.55, 1.45, Math.hypot(((x - a) / w) ** 2, ((y - b) / h) ** 2) ** 0.5)))) * soft(14, 40, d), b = (1 - soft(18, 58, d)) * (1 - o);
    g.fillStyle = `rgb(${TURQ.map((t, n) => { const c = t + (HALO[n] - t) * b; return Math.round((c + (OCHRE[n] - c) * o) * v); }).join(',')})`; g.fillRect(i * q, j * q, q - 0.6, q - 0.6);
  }
  // the letters: first the navy edge of all, then the white line, so that no edge cuts a letter
  const run = (col, w, e) => {
    g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.lineJoin = 'miter'; g.miterLimit = 6; g.lineCap = 'butt';
    for (const P of L) { g.beginPath(); const n = P.length - 1, shut = P[0][0] === P[n][0] && P[0][1] === P[n][1]; P.forEach(([x, y0], i) => { const y = y0 + (TIPS.some(([a, b, c]) => a === x && b === y0 && c !== 'd') ? 24 : 0); if (shut && i === n) return; if (i) g.lineTo(x, y); else g.moveTo(x, y); }); if (shut) g.closePath(); g.stroke(); }
    // free ends and tees: a square of the pen's breadth
    for (const P of L) for (const [x, y] of [P[0], P[P.length - 1]]) if (!TIPS.some(([a, b]) => a === x && b === y)) g.fillRect(x - w / 2, y - w / 2, w, w);
    const h = PEN / 2; for (const [x, y, s] of TIPS) { const T = s === 'd' ? [[-20 - e, 11 + e], [-20 - e, 0], [-10 - e * 0.6, -20 - e * 1.9], [12 + e, 2 - e * 0.4], [4, 10]] : [[-h - e, -9 - e * 2.6], [h + 8 + e, 19 + e * 0.3], [h + e, 30 + e], [-h - e, 30 + e]].map(([a, b]) => [a * s, b]); g.beginPath(); T.forEach(([a, b], i) => (i ? g.lineTo(x + a, y + b) : g.moveTo(x + a, y + b))); g.closePath(); g.fill(); }
  };
  run(EDGE, PEN + 20, 10); for (const [a, b, c, d, x, y] of SPIKES) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(x, y); g.closePath(); g.fill(); }
  run('#eef0f4', PEN, 0); g.restore();
}
