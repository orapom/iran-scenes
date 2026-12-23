// The flowers of the wide border, each drawn once, in millimetres round its own middle (from the flat photo): the wheel between two sickle leaves, the palmette with its white branches, the half flower, buds.
const turn2 = (c, f) => { f(); c.at({ turn: 180 }, f); };
export function flower(c, r, K, n = 7, from = 0) { c.petals(0, 0, n, r * 0.12, r * 1.08, r * 0.86, K.ink, from); c.petals(0, 0, n, r * 0.2, r, r * 0.62, K.white, from); c.petals(0, 0, n, r * 0.2, r * 0.62, r * 0.24, K.blue, from); c.disc(0, 0, r * 0.3, K.rose); c.disc(0, 0, r * 0.13, K.yellow); }
export function bud(c, r, K, turn = 0) { c.at({ turn }, () => { c.leaf([0, r], [0, -r * 1.35], r * 2, K.ink, 0.4); c.leaf([0, r * 0.7], [0, -r], r * 1.3, K.white, 0.4); c.disc(0, r * 0.3, r * 0.26, K.blue); }); }
export function wheel(c, K) {
  turn2(c, () => {
    c.at({ x: 38, y: -68, turn: 28 }, () => { for (let i = -3; i <= 3; i++) { const a = i * 0.42, s = Math.sin(a), k = Math.cos(a); c.leaf([s * 3, 6 - k * 3], [s * 21, 6 - k * 21], 8.6, K.ink, 0.62); c.leaf([s * 5, 6 - k * 5], [s * 19.4, 6 - k * 19.4], 6, K.white, 0.62); c.line([[s * 7, 6 - k * 7], [s * 12, 6 - k * 12]], 1.3, K.blue); } });
    const O = [[-9, -46], [2, -56], [18, -61.5], [36, -59], [52, -46], [64, -27], [66, -9]], I = [[-9, -46], [8, -44.5], [24, -41], [37, -31], [47, -18], [53, -5]], m = (t) => { const g = (L) => { const q = t * (L.length - 1), i = Math.min(L.length - 2, Math.floor(q)), f = q - i; return [0, 1].map((j) => L[i][j] + (L[i + 1][j] - L[i][j]) * f); }; return [g(O), g(I)]; }, band = (a, b, col) => { const A = [], B = []; for (let i = 0; i <= 20; i++) { const [o, n] = m(i / 20), f = (q) => [o[0] + (n[0] - o[0]) * q, o[1] + (n[1] - o[1]) * q]; A.push(f(a)); B.unshift(f(b)); } c.area([...A, ...B], col); };
    band(-0.14, -0.02, K.white); band(-0.02, 0.26, K.rust); band(0.2, 0.62, K.yellow); band(0.58, 0.95, K.blue); band(0.93, 1.06, K.ink);
    for (let i = 1; i < 9; i++) { const [o, n] = m(i / 9.4), f = (q) => [o[0] + (n[0] - o[0]) * q, o[1] + (n[1] - o[1]) * q], a = f(0.26), b = f(0.46); c.disc(...a, 2.3, K.rust); c.disc(...b, 1.5, K.ink); }
    c.at({ x: 64, y: 3 }, () => flower(c, 8, K, 5));                                                            // the bud where the leaf ends
    c.leaf([-41, -10], [-46, -62], 13, K.brown, 0.45, -0.18); c.leaf([-43, -13], [-47, -58], 9.5, K.yellow, 0.45, -0.18); c.at({ x: -29, y: -57 }, () => bud(c, 5.5, K, 20));
  });
  c.petals(0, 0, 12, 16, 44, 17, K.brown, 0, 0.7); c.petals(0, 0, 12, 16, 42.6, 14, K.white, 0, 0.7); c.petals(0, 0, 12, 22, 33, 3.2, K.yellow, 0, 0.6); c.disc(0, 0, 26, K.brown); c.petals(0, 0, 8, 8, 26, 12, K.pale, 22.5, 0.65); c.petals(0, 0, 8, 12, 21, 3.6, K.blue, 22.5); 
  for (const b of [1, -1]) { c.leaf([0, b * 7], [0, b * 27], 12, K.rust, 0.6); c.leaf([0, b * 10], [0, b * 25], 8.4, K.white, 0.6); c.disc(0, b * 18.5, 2.3, K.rust, 3); }
  c.disc(0, 0, 8.4, K.white); c.disc(0, 0, 6.6, K.rust); c.disc(0, 0, 2.6, K.yellow);
}
export function tendrils(c, K) { for (const s of [1, -1]) for (const t of [1, -1]) c.at({ sx: s, sy: t }, () => { c.line([[70, 78], [58, 74], [54, 64], [62, 58], [70, 64]], 1.8, K.brown); c.leaf([74, 80], [88, 72], 7, K.brown); c.leaf([75, 79.4], [86, 73], 4, K.yellow); c.disc(78, 60, 3.2, K.brown); c.disc(78, 60, 2, K.white); c.leaf([20, 80], [32, 74], 6, K.brown); c.leaf([21, 79.6], [30, 75], 3.4, K.rosy); }); }
// what fills the ground between them: thin stems with small leaves and buds, never twice alike
export function filler(c, K, i) { for (let x = 0; x < 6; x++) for (let y = 0; y < 7; y++) { const h = (Math.sin((x + i * 6) * 12.9 + y * 78.2) * 43758.5) % 1, s = h > 0 ? 1 : -1, k = Math.abs(h); c.at({ x: -65 + x * 26 + (y & 1 ? 13 : 0), y: -78 + y * 26, sx: s, turn: k * 50 - 25 }, () => { c.line([[-11, 4], [-3, -3], [5, -2], [11, 5]], 1.5, K.brown); c.leaf([-4, -3], [-8, -11], 5.4, K.brown); c.leaf([-4.4, -4], [-7.4, -10], 2.8, k > 0.5 ? K.yellow : K.cream); c.leaf([4, -1], [10, -8], 5.4, K.brown); c.leaf([4.6, -1.8], [9.2, -7.2], 2.8, k > 0.7 ? K.rose : K.pale); c.disc(10.6, 6.5, 3, K.brown, 3, 6); c.disc(10.6, 6.5, 1.7, k > 0.3 ? K.white : K.rust, 1.7, 6); }); } }
export function branch(c, K, s = 1) {   // the white branch at the palmette's foot
  const P = [[s * 36, 30], [s * 52, 27], [s * 66, 19], [s * 78, 27], [s * 92, 44], [s * 104, 63]], Q = [[s * 64, 22], [s * 60, 8], [s * 53, -2], [s * 52, -17]];
  c.line(P, [5, 10, 12, 11, 8.6, 3], K.ink); c.line(Q, [10, 10, 9, 3], K.ink); c.leaf([s * 70, 22], [s * 84, 12], 9, K.ink); c.leaf([s * 57, 24], [s * 44, 12], 9, K.ink);
  c.line(P, [2.6, 7.2, 9, 8, 5.8, 1.5], K.white); c.line(Q, [7.4, 7, 6, 1.5], K.white); c.leaf([s * 70, 22], [s * 82, 13], 5.6, K.white); c.leaf([s * 57, 24], [s * 46, 14], 5.6, K.white); c.line(P.slice(1, 5), 2, K.blue); c.line(Q.slice(0, 3), 1.7, K.blue);
}
export function palmette(c, K, { arms = true, rose = false } = {}) {
  if (arms) { branch(c, K, 1); branch(c, K, -1); }
  for (const s of [1, -1]) { c.at({ x: s * 51, y: -61, turn: s * 12 }, () => flower(c, 18, K, 8)); c.line([[s * 34, -44], [s * 40, -52]], 2, K.brown); c.at({ x: s * 30, y: 57, turn: 180 - s * 38 }, () => bud(c, 7, K)); c.line([[s * 46, 54], [s * 58, 50], [s * 72, 56], [s * 76, 66], [s * 66, 71], [s * 60, 64]], 2.4, K.cream); c.at({ x: s * 50, y: 63 }, () => flower(c, 8.5, K, 5)); c.at({ x: s * 32, y: -33, turn: s * 40 }, () => bud(c, 8, K)); c.at({ x: s * 30, y: 38, turn: 180 - s * 40 }, () => bud(c, 7, K)); }
  c.line([[0, -50], [0, -62]], 2, K.brown); c.at({ x: 0, y: -68 }, () => flower(c, 9.5, K, 6)); c.line([[0, 46], [0, 60]], 2, K.brown); c.at({ x: 0, y: 66, turn: 180 }, () => bud(c, 8.5, K));
  const E = [[0, -55], [7, -47], [18, -42], [21, -33], [32, -29], [36, -18], [43, -11], [41, 0], [43, 11], [36, 19], [32, 29], [21, 34], [16, 44], [6, 48], [0, 52]], R = [...E, ...E.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
  c.at({ size: 1.06 }, () => c.area(R, K.brown)); c.area(R, K.rosy); c.at({ size: 0.93 }, () => c.area(R, K.ink)); c.at({ size: 0.89 }, () => c.area(R, rose ? K.rose2 : K.pale));
  c.petals(0, 0, 10, 14, 37, 15, K.ink, 18, 0.62); c.petals(0, 0, 10, 15, 35.6, 11.6, rose ? K.rose2 : K.white, 18, 0.62); c.petals(0, 0, 10, 20, 30, 3.4, K.blue, 18); c.leaf([0, -18], [0, -47], 25, K.ink, 0.45); c.leaf([0, -20], [0, -45], 20, rose ? K.rose2 : K.cream, 0.45); c.line([[-7, -29], [0, -33], [7, -29]], 2.2, K.rust); c.leaf([0, 20], [0, 45], 21, K.ink, 0.45); c.leaf([0, 21], [0, 43], 16, K.white, 0.45); c.disc(0, 32, 2.5, K.blue);
  c.disc(0, 0, 19, K.ink); c.petals(0, 0, 8, 6, 19, 8.6, K.cream, 0); c.disc(0, 0, 10.6, K.brown); c.area([[-9, -9], [9, -9], [9, 9], [-9, 9]], K.yellow); c.disc(0, 0, 4, K.orange); c.disc(0, 0, 1.6, K.rust);
}
