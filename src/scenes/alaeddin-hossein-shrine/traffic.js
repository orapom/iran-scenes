// Every car of the scene: the car parks' rows, those parked along the kerbs before the square and in Hosseini street, and a dozen that drive
// slowly through Sheikh Ruzbehan and Astaneh streets and round the roundabout (numbers by the satellite picture and v-209IE-87..114).
import { rng } from '../../tex.js';
import { anyCar, fleet } from './cars.js';
import { parkedCars, parkedSouth } from './car-parks.js';
import { along, shift } from './yard-kit.js';
import { KERB_E, KERB_W } from './precinct-plan.js';
import { ASTANEH, HOSSEINI, ROUND } from './streets.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/traffic', name: { fa: 'خودروهای پارک‌شده و گذری', en: 'Parked and passing cars' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 210, d: 260, h: 1.5 },
  sources: ['satellite picture, winter (SOURCES.md)', 'reference frames v-209IE-* (SOURCES.md)'],
  budget: { tris: 220000 },
};
export function build(ctx) {
  const r = rng(91), P = [...parkedCars(), ...parkedSouth()], line = (L, step, keep, from) => along(L, step, (x, z, a) => { if (r() < keep) P.push(anyCar(r, { x, z, yaw: a + (r() < 0.12 ? Math.PI : 0), y: -0.06 })); }, from);
  line(shift(HOSSEINI, -5.6).slice(1), 5.6, 0.78, 12); line([[-14.6, 98.6], [-6, 101.4], [6, 102]], 5.4, 0.8, 1); line([[8.6, 100.6], [35, 100.8]], 5.3, 0.9, 1); line(shift(KERB_E, -1.1).slice(0, 4), 5.6, 0.86, 3); line([[64, 105.4], [88, 110], [118, 116]], 5.8, 0.7, 2);
  const back = (L) => [...L].reverse(), mid = (a, b, k) => a.map(([x, z], i) => [x + (b[i][0] - x) * k, z + (b[i][1] - z) * k]), up = mid(KERB_W, KERB_E, 0.72), down = mid(KERB_W, KERB_E, 0.27), A1 = shift(ASTANEH, 3.6), A2 = shift(ASTANEH, -4), D = [];
  const ring = Array.from({ length: 13 }, (_, i) => { const a = -0.4 - i * 0.36; return [ROUND[0] + Math.cos(a) * (ROUND[2] + 3.2), ROUND[1] + Math.sin(a) * (ROUND[2] + 3.2)]; }); void ring;
  const run = (L, n, v) => { for (let i = 0; i < n; i++) D.push(anyCar(r, { line: L, at: i * 230 / n + r() * 16, speed: v, y: -0.06 })); };
  run(up, 3, 6.4); run(back(down), 3, 5.8); run(back(A1).slice(0, 6), 3, 6.6); run(A2.slice(2), 3, 6); return fleet(ctx, P, D);
}
