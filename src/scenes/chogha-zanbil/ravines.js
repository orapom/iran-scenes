// The broken ground north-east of the holy quarter: steep, folded ravines whose heads reach the foot of the temenos wall, and the long low bank
// outside its north-west side. Their lines are traced from the shading of the excavation plan (NOTES.md#ravines); photo w36 shows the ravines
// beginning just behind the wall. How deep they are is judged by eye, not measured.
import { nearest } from './plan.js';
import { smooth, simplex2 } from './noise.js';

export const meta = {
  id: 'chogha-zanbil/ravines', name: { fa: 'آبکندهای پشت حصار شمال‌خاوری', en: 'The ravines behind the north-east wall' }, kind: 'terrain', place: 'chogha-zanbil', made: 'code',
  size: { w: 230, d: 130, h: 9 }, sources: ['NOTES.md#ravines'], budget: { tris: 0 },
};
const n = simplex2(5519);
const BEDS = [
  [[-131, -189], [-136, -200], [-148, -213], [-157, -228], [-163, -248], [-168, -300]],
  [[-184, -178], [-181, -192], [-190, -206], [-184, -222], [-166, -238], [-163, -248]],
  [[-66, -205], [-84, -205], [-102, -208], [-112, -220], [-124, -230], [-129, -252], [-131, -305]],
  [[-18, -211], [-34, -215], [-46, -222], [-64, -224], [-80, -233], [-92, -246], [-100, -310]],
  [[-62, -212], [-76, -219], [-88, -231], [-92, -246]],
];
// the outer foot of the wall there: how far beyond it a point lies
export const beyond = (x, z) => -202.5 + 0.225 * Math.min(210, Math.max(0, -x)) - z;
export function ravines(x, z) {
  if (x > 10 || x < -215 || z > -165 || z < -320) return 0;
  const b = beyond(x, z); if (b < 3) return 0;
  const wx = x + 2.6 * n(x * 0.05, z * 0.05) + 0.9 * n(x * 0.21, z * 0.21), wz = z + 2.6 * n(x * 0.05 + 9, z * 0.05) + 0.9 * n(x * 0.21 + 5, z * 0.21); let h = 0;
  for (const P of BEDS) { const e = nearest(P, wx, wz), w = 8 + Math.min(9, e.t * 0.1), k = Math.max(0, 1 - e.d / w); h = Math.max(h, (1.6 + 6.6 * smooth(0, 90, e.t)) * (0.55 * k + 0.45 * k * k * (3 - 2 * k)) * smooth(-1, 5, e.t + 5)); }
  return h * smooth(3, 9, b) * smooth(-320, -285, z);
}
const BANKS = [[[-228, -133], [-238, -118]], [[-235, -98], [-238, -50], [-240.5, 14]], [[-237, 22], [-242, 60], [-245, 110], [-246, 160]]];
export function bank(x, z) {
  if (x > -215 || x < -262 || z < -150 || z > 178) return 0; let h = 0;
  for (const P of BANKS) { const e = nearest(P, x + 1.2 * n(x * 0.1, z * 0.1), z); h = Math.max(h, 1.15 * Math.exp(-((e.d / 3.4) ** 2)) * (0.75 + 0.4 * n(z * 0.05, 3))); } return h;
}
