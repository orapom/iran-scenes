// The row of small fenced courts between Salman Park's lawns and the earth track: a play court under a blue roof, one with a white hut, one with exercise
// machines, one with a white canopy; and the park's two other small huts. All from the satellite picture alone: what stands under and beside the roofs is
// inference.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { closed } from './drape.js';
import { groundY } from './field.js';
import { COURTS, HUTS } from './salman-plan.js';
export const meta = {
  id: 'tang-e-tikab/salman-courts', name: { fa: 'محوطه‌های کوچک و کلبه‌ها', en: 'Small courts and huts' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 176, d: 142, h: 3.3 }, sources: ['places/tang-e-tikab/NOTES.md#salman-park'], budget: { tris: 16000 },
};
// roofs on posts: middle, size, turn, height, colour
const ROOFS = [[-8.6, 337.2, 10.4, 5.4, 0.64, 2.9, '#2443b8'], [21.4, 380.6, 8.6, 8, 0.44, 3, '#eceae4']];
export const RAILS = COURTS.map(closed);
export function build(ctx) {
  const g = new Group(), k = new Kit(), s = new Kit();
  for (const [x, z, w, d, t, h, col] of ROOFS) { const y = groundY(x, z) + 0.1; k.at(x, y, z, t).of(0).color('#7b8084'); for (const a of [-1, 1]) for (const b of [-1, 0, 1]) k.tube([[b * (w / 2 - 0.3), 0, a * (d / 2 - 0.3), 0.05], [b * (w / 2 - 0.3), h, a * (d / 2 - 0.3), 0.05]], 7); k.color(col); for (const a of [-1, 1]) { const e = a * d / 2; k.quad([-w / 2, h, e], [w / 2, h, e], [w / 2, h + 0.45, 0], [-w / 2, h + 0.45, 0]); k.quad([w / 2, h - 0.03, e], [-w / 2, h - 0.03, e], [-w / 2, h + 0.42, 0], [w / 2, h + 0.42, 0]); } for (let i = 0; i <= 16; i++) for (const a of [-1, 1]) k.tube([[-w / 2 + i * w / 16, h + 0.01, a * d / 2, 0.02], [-w / 2 + i * w / 16, h + 0.46, 0, 0.02]], 4, false); }
  // a low rail round each court: posts and two pipes, open for a gate on the side of the way
  for (const R of RAILS) R.slice(1).forEach((b, i) => { const a = R[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 2.2)); k.m = null; k.of(0); for (let j = 0; j < n; j++) { const p = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], A = p(j / n), B = p((j + 1) / n), ya = groundY(...A) + 0.1, yb = groundY(...B) + 0.1; k.color('#5f7d8c').tube([[A[0], ya - 0.2, A[1], 0.035], [A[0], ya + 1.05, A[1], 0.035]], 6); if (i === (R.length > 6 ? 4 : 3) && j === n >> 1) continue; for (const h of [0.5, 1]) k.tube([[A[0], ya + h, A[1], 0.024], [B[0], yb + h, B[1], 0.024]], 5, false); } });
  // slides and a climbing frame in pink and red beside the blue roof; exercise machines in blue and yellow
  { const y = groundY(-8, 344) + 0.1; k.at(-7, y, 344.6, 0.6).of(0); for (const [a, c] of [[-2, '#d2559a'], [0.2, '#c9382c'], [2.2, '#5a55b8']]) { for (const e of [-0.6, 0.6]) for (const f of [-0.6, 0.6]) k.color('#3c5f9e').tube([[a + e, 0, f, 0.045], [a + e, 2.6, f, 0.045]], 7); k.color('#6a6d70').box(a, 1.2, 0, 1.2, 0.06, 1.2); k.color(c).box(a, 1.62, -0.6, 1.1, 0.7, 0.05); k.quad([a - 0.8, 2.5, 0.8], [a + 0.8, 2.5, 0.8], [a, 3.2, 0], [a, 3.2, 0]); k.quad([a + 0.8, 2.5, -0.8], [a - 0.8, 2.5, -0.8], [a, 3.2, 0], [a, 3.2, 0]); k.quad([a + 0.8, 2.5, 0.8], [a + 0.8, 2.5, -0.8], [a, 3.2, 0], [a, 3.2, 0]); k.quad([a - 0.8, 2.5, -0.8], [a - 0.8, 2.5, 0.8], [a, 3.2, 0], [a, 3.2, 0]); for (const e of [-0.27, 0.27]) k.box(a + e, 0.72, 1.55, 0.05, 0.16, 2.2); k.quad([a - 0.27, 0.1, 2.9], [a + 0.27, 0.1, 2.9], [a + 0.27, 1.24, 0.6], [a - 0.27, 1.24, 0.6]); } }
  for (const [x, z, t] of [[10.6, 369.4, 0.2], [13.4, 367, 1.3], [16.6, 368.8, 2], [13.6, 372, 0.8], [2.4, 357.6, 0.4], [7.4, 360.4, 1.9]]) { const y = groundY(x, z) + 0.11; k.at(x, y, z, t).of(0).color('#2f62a3').tube([[0, 0, 0, 0.06], [0, 1.5, 0, 0.055]], 8); k.tube([[0, 1.35, 0, 0.035], [0.5, 1.4, 0, 0.03]], 6); k.color('#e0b12a').tube([[-0.45, 0.35, 0.22, 0.03], [0.45, 0.35, 0.22, 0.03]], 6); k.tube([[0, 0.9, 0, 0.035], [-0.45, 0.35, 0.22, 0.03]], 6); k.tube([[0, 0.9, 0, 0.035], [0.45, 0.35, 0.22, 0.03]], 6); k.color('#26292b').box(-0.45, 0.33, 0.34, 0.18, 0.04, 0.34); k.box(0.45, 0.33, 0.34, 0.18, 0.04, 0.34); }
  // huts: plastered walls, a door and a window, a flat roof with a rim
  HUTS.forEach(({ x, z, w, d, turn, h }, i) => { const y = groundY(x, z); for (const q of [s, k]) q.at(x, y, z, turn); s.of(5).color(i === 2 ? '#8fa9cc' : '#fbf6ea').box(0, h / 2 - 0.2, 0, w, h + 0.4, d); s.color('#e9e5da').box(0, h + 0.05, 0, w + 0.3, 0.16, d + 0.3); k.of(0).color('#3e5a74').box(-w * 0.2, 1.02, d / 2 + 0.01, 0.92, 2.04, 0.06); k.color('#24292d').box(w * 0.24, 1.55, d / 2 + 0.01, 0.9, 0.8, 0.05); k.color('#d9d6cc'); for (const e of [-0.45, 0, 0.45]) k.box(w * 0.24 + e, 1.55, d / 2 + 0.04, 0.04, 0.84, 0.04); });
  g.add(s.mesh(stone(ctx), 'salman-huts'), k.mesh(plain(ctx), 'salman-courts')); return g;
}
