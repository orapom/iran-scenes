// The washed-out basin of the royal quarter: the rain has cut a hollow with a steep west and north-west bank between Palace I, the temple of
// Nusku and Palace III, with a trench along its foot and a second, lower floor in the south; it drains out through the line of the outer wall.
// Traced from the plan laid over the aerial view (NOTES.md#basin). `basin(x, z)` is how much lower the ground lies there, in metres.
// How old it is, is not known; it is drawn in both eras, shallower in the complete one.
import { inside, nearest } from './plan.js';
import { smooth } from './noise.js';

export const meta = {
  id: 'chogha-zanbil/basin', name: { fa: 'گودی آب‌شستهٔ محلهٔ شاهی', en: 'The washed-out basin of the royal quarter' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 250, d: 330, h: 5 }, sources: ['NOTES.md#basin'], budget: { tris: 0 },
};
// pixels of the plan → metres of the scene (the ziggurat at 597, 516; checked on Palace III)
const T = ([px, py]) => { const x = px - 597, y = py - 516; return [x * 0.7343 + y * 0.8038, y * 0.7343 - x * 0.8038]; };
// the first STEEP points run along the steep bank, the others along the gentle side
const line = (S, G) => { const P = [...S, ...G].map(T); let t = 0; for (let i = 1; i < S.length; i++) t += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return { P, steep: t }; };
const UPPER = line([[1172, 690], [1142, 706], [1128, 722], [1100, 748], [1084, 772], [1078, 806], [1082, 840], [1080, 872], [1066, 900], [1046, 926], [1044, 950], [1064, 962], [1086, 972], [1078, 996], [1076, 1016]], [[1090, 1018], [1130, 984], [1186, 930], [1226, 874], [1216, 820], [1206, 776], [1212, 730], [1200, 700]]);
const LOWER = line([[1168, 850], [1148, 858], [1120, 866], [1098, 878], [1078, 896], [1062, 920], [1058, 944]], [[1090, 962], [1110, 984], [1160, 940], [1200, 896], [1196, 866]]);
export const TRENCH = [[1168, 731], [1150, 734], [1130, 736], [1114, 748], [1098, 766], [1090, 782]].map(T);
export const FLOOR = UPPER.P;
const BB = [Math.min(...FLOOR.map((p) => p[0])) - 5, Math.max(...FLOOR.map((p) => p[0])) + 5, Math.min(...FLOOR.map((p) => p[1])) - 5, Math.max(...FLOOR.map((p) => p[1])) + 5];

// the rain has cut short side gullies into the banks: earth spurs stand out between them, uneven in width and length (on the aerial view; each one's place is invented)
// broad fronts of uneven depth, and between them narrow gullies, some short, some cut right back to the edge
const H = (i) => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
const spur = (t) => { let f = 0.55 + 0.22 * Math.sin(t * 0.052 + 1) + 0.12 * Math.sin(t * 0.17 + 2) + 0.06 * Math.sin(t * 0.53); const i0 = Math.floor(t / 17); let cut = 0; for (let i = i0 - 1; i <= i0 + 1; i++) { const c = (i + 0.15 + 0.7 * H(i)) * 17, w = 2.2 + 3.4 * H(i + 40); cut = Math.max(cut, (0.35 + 0.65 * H(i + 80)) * Math.max(0, 1 - Math.abs(t - c) / w) ** 0.8); } return Math.max(0, f * (1 - cut)); };
const step = ({ P, steep }, x, z, w0, w1) => { if (!inside(P, x, z)) return 0; const e = nearest(P, x, z, true); if (e.t < steep) return smooth(0, w0, e.d - 9 * spur(e.t) * smooth(0, 12, e.t) * smooth(0, 12, steep - e.t)); return smooth(0, w1, e.d); };
export function basin(x, z) {
  if (x < BB[0] || x > BB[1] || z < BB[2] || z > BB[3]) return 0;
  const jx = x + 0.9 * Math.sin(z * 0.9 + x * 0.3), jz = z + 0.9 * Math.sin(x * 0.8 - z * 0.25), u = step(UPPER, jx, jz, 5, 60); if (!u) return 0;
  const t = nearest(TRENCH, x, z).d; return u * 4.4 + step(LOWER, x, z, 7, 40) * 2.2 + 1.1 * smooth(9, 2, t) * u + 0.28 * u * Math.abs(Math.sin(x * 0.11 + 1.7 * Math.sin(z * 0.043) + z * 0.05)) ** 6;
}
