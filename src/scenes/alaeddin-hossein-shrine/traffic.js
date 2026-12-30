// Every car of the scene: the car parks' rows, those parked along the kerbs before the square and in Hosseini street, and a dozen that drive
// slowly through Sheikh Ruzbehan and Astaneh streets and round the roundabout (numbers by the satellite picture and v-209IE-87..114).
import { sliced } from './slices.js';
import { Group, Sphere, Vector3 } from 'three';
import { rng } from '../../tex.js';
import { anyCar, fleet } from './cars.js';
import { parkedCars, parkedSouth } from './car-parks.js';
import { along, shift } from './yard-kit.js';
import { KERB_E, KERB_W } from './precinct-plan.js';
import { ASTANEH, HOSSEINI, ROUND } from './streets.js';
import { SOUTH_ST } from './lanes-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/traffic', name: { fa: 'خودروهای پارک‌شده و گذری', en: 'Parked and passing cars' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 210, d: 260, h: 1.5 },
  sources: ['satellite picture, winter (SOURCES.md)', 'reference frames v-209IE-* (SOURCES.md)'],
  budget: { tris: 220000 },
};
export const build = sliced(function* (ctx) {
  const r = rng(91), east = parkedCars(), P = [...east, ...parkedSouth()], cut = [0, east.length, P.length], line = (L, step, keep, from) => along(L, step, (x, z, a) => { if (r() < keep) P.push(anyCar(r, { x, z, yaw: a + (r() < 0.12 ? Math.PI : 0), y: -0.06 })); }, from), end = () => cut.push(P.length);
  line(shift(HOSSEINI, -5.6).slice(1), 5.6, 0.78, 12); end(); line([[-14.6, 98.6], [-6, 101.4], [6, 102]], 5.4, 0.8, 1); line([[8.6, 100.6], [35, 100.8]], 5.3, 0.9, 1); end(); line(shift(KERB_E, -1.1).slice(0, 4), 5.6, 0.86, 3); end(); line([[64, 105.4], [88, 110], [118, 116]], 5.8, 0.7, 2); end();
  const back = (L) => [...L].reverse(), mid = (a, b, k) => a.map(([x, z], i) => [x + (b[i][0] - x) * k, z + (b[i][1] - z) * k]), up = mid(KERB_W, KERB_E, 0.72), down = mid(KERB_W, KERB_E, 0.27), A1 = shift(ASTANEH, 3.6), A2 = shift(ASTANEH, -4), D = [];
  const ring = Array.from({ length: 13 }, (_, i) => { const a = -0.4 - i * 0.36; return [ROUND[0] + Math.cos(a) * (ROUND[2] + 3.2), ROUND[1] + Math.sin(a) * (ROUND[2] + 3.2)]; }); void ring;
  const run = (L, n, v) => { for (let i = 0; i < n; i++) D.push(anyCar(r, { line: L, at: i * 230 / n + r() * 16, speed: v, y: -0.06 })); };
  run(up, 3, 6.4); run(back(down), 3, 5.8); run(back(A1).slice(0, 6), 3, 6.6); run(A2.slice(2), 3, 6);
  // in the lane by the shopping building nose to the wall, a few before the pink building; along both kerbs of the street going south (v-209IE-117, -123)
  // (four common kinds and one fleet for both, for each kind of each fleet is a shape of its own on the card)
  { const from = P.length, few = ['small', 'saloon', 'l90', 'hatch']; for (let x = -47; x > -114; x -= 2.75) if (r() < 0.72) P.push(anyCar(r, { x, z: 116 + (r() - 0.5) * 0.7 + (x + 47) * 0.012, yaw: Math.PI + (r() - 0.5) * 0.12, y: -0.05 })); for (const x of [-57, -63.4, -84, -90.5]) P.push(anyCar(r, { x, z: 130 + (x + 57) * 0.045, yaw: Math.PI / 2 - 0.06, y: -0.05 })); for (const s of [5.3, -5.3]) line(shift(SOUTH_ST.slice(1, 6), s), 5.9, 0.6, s > 0 ? 8 : 16); P.push(anyCar(r, { x: -28.2, z: 139.5, yaw: 0.04, y: 0.02, paint: 'white' })); P.slice(from).forEach((c, i) => { if (c.kind !== 'taxi' || i % 3) c.kind = few[(i * 7 + (i >> 2)) % 4]; }); end(); }
 
  // the parked ones by place, each place a fleet of its own that is left out when it lies outside the picture; those that drive together
  const G = new Group(), sets = []; G.name = 'traffic';
  for (let i = 0; i < cut.length - 1; i++) { const L = P.slice(cut[i], cut[i + 1]); if (!L.length) continue; const f = fleet(ctx, L), X = L.map((c) => c.x), Z = L.map((c) => c.z), a = new Vector3(Math.min(...X), 0, Math.min(...Z)), b = new Vector3(Math.max(...X), 1.6, Math.max(...Z)), ball = new Sphere(a.clone().add(b).multiplyScalar(0.5), a.distanceTo(b) / 2 + 3.2); f.userData.ball = ball; sets.push(f); hold(f, SPOTS[i], L.map((c) => [c.x, c.z])); yield; }
  { const f = fleet(ctx, [], D); sets.push(f); hold(f, 'driving', D.flatMap((c) => { const O = []; along(c.line, 3, (x, z) => O.push([x, z])); return O; })); }
  function hold(f, name, at) { const h = new Group(); h.name = `cars-${name}`; h.userData.stands = at; h.add(f); G.add(h); }
  const bound = (f) => { const B = f.userData.ball; if (!B || f.userData.had === f.children.length) return; f.userData.had = f.children.length; for (const m of f.children) if (m.isInstancedMesh) { m.boundingSphere = B; m.frustumCulled = true; } };
  G.userData.update = (t, dt, cam) => { for (const f of sets) { if (G.userData.eye) f.userData.eye = G.userData.eye; f.userData.move(t, dt, cam); bound(f); } }; G.userData.applyColors = (...q) => { for (const f of sets) f.userData.paint(...q); };
  G.userData.posts = sets.flatMap((f) => f.userData.posts); for (const f of sets) { f.userData.move = f.userData.update; f.userData.paint = f.userData.applyColors; delete f.userData.update; delete f.userData.applyColors; bound(f); } return G;
});
const SPOTS = ['east-park', 'south-park', 'hosseini', 'square', 'ruzbehan', 'astaneh', 'lanes'];
