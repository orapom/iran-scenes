// The season from the clock's date: what is green, what is dry, whether leaves are on the trees, how far down the snow lies.
// The plain is green in April and May, dry from June, bare in winter (photos c16, c31 spring; o08, o11 summer; c05, c12 winter).
export const now = { green: { value: 0 }, dry: { value: 0.6 }, leaf: { value: 0 }, gold: { value: 0 }, snow: { value: 2200 }, winter: 1, day: 356, blossom: 0 };
const DAYS = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
const curve = (P, d) => { for (let i = 1; i < P.length; i++) if (d <= P[i][0]) { const [a, u] = P[i - 1], [b, v] = P[i], k = (d - a) / (b - a); return u + (v - u) * k; } return P[P.length - 1][1]; };
let last = '';
export function setSeason(date) { // 'YYYY-MM-DD'; true when it changed
  date = date || '2026-12-22'; if (date === last) return false; last = date;
  const [, m, q] = date.split('-').map(Number), d = DAYS[m - 1] + q; now.day = d;
  now.green.value = curve([[0, 0.1], [50, 0.15], [80, 0.55], [105, 1], [140, 0.95], [165, 0.35], [190, 0.12], [290, 0.08], [320, 0.12], [366, 0.1]], d);
  now.dry.value = curve([[0, 0.55], [70, 0.4], [100, 0.1], [140, 0.1], [170, 0.8], [240, 1], [300, 0.85], [366, 0.55]], d);
  now.leaf.value = curve([[0, 0], [84, 0], [112, 0.9], [130, 1], [290, 1], [315, 0.55], [330, 0.06], [340, 0], [366, 0]], d);
  now.gold.value = curve([[0, 0], [270, 0], [300, 0.7], [320, 1], [366, 1]], d);
  now.snow.value = curve([[0, 2050], [55, 1900], [85, 2300], [120, 2800], [160, 4000], [300, 4000], [325, 2700], [366, 2050]], d);
  now.blossom = curve([[0, 0], [76, 0], [84, 1], [98, 0.8], [106, 0], [366, 0]], d); now.winter = d > 315 || d < 82 ? 1 : 0;
  return true;
}
setSeason('2026-12-22');
