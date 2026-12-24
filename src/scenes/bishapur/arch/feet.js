// The soft shade close in at the feet of the arch's piers, which the sun's shadow map starts a hand's breadth too far out.
import { Shade } from '../city/contact-shade.js';
import { PIERS, at, dir, to, inside } from './plan.js';
import { groundAt } from './ground.js';
export const meta = {
  id: 'bishapur/arch-feet', name: { fa: 'سایهٔ نرم پای پایه‌های طاق', en: 'Soft shade at the feet of the arch\'s piers' }, kind: 'material', place: 'bishapur', made: 'code',
  size: { w: 22, d: 22, h: 0 }, sources: ['Shahmohammadpour 2021, figs. 8-12'], budget: { tris: 4000 },
};
export function feet() {
  const S = new Shade((x, z) => groundAt(...to(x, z)));
  for (const { p } of Object.values(PIERS)) p.forEach((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.3) return; let n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (inside(p, m[0] + n[0] * 0.05, m[1] + n[1] * 0.05)) n = n.map((v) => -v); const o = dir(...n); S.foot(...at(a[0] - n[0] * 0.05, a[1] - n[1] * 0.05), ...at(b[0] - n[0] * 0.05, b[1] - n[1] * 0.05), ...o, 0.7, 0.6); });
  const m = S.mesh(); m.renderOrder = 3; m.name = 'arch-shade'; return m;
}
export function build() { const m = feet(), [x, z] = at(10.5, -4); m.position.set(-x, -7, -z); return m; }
