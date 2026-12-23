// Visitors, small and far, and a few pigeons on the ground. Nobody ever stands or walks on a grave, a kerb or an enclosure: those who walk keep to
// lines down the middle of the paved ways (ROUTES), those who stand have a place on open paving (PLACES); none within 25 m of the opening view, nor within
// 6 m of the way from the gate to the Imams' graves. Checked over an hour of walking against graves, kerbs and walls (places/baqi/NOTES.md, "Visitors").
import { Group } from 'three';
import { makePeople } from '../../lib/people.js';
import { makeBirds } from '../../lib/birds.js';
import { MEDINA, MEDINA2 } from '../prophets-mosque/life.js';
import { height } from './plan.js';
import { standing } from '../medina/cast.js';
import { rng } from '../../tex.js';
export const meta = {
  id: 'baqi/life', name: { fa: 'زائران و کبوترها', en: 'Visitors and pigeons' }, kind: 'person', place: 'baqi', made: 'code', size: { w: 300, d: 60, h: 2 },
  sources: ['src/lib/people/README.md', 'src/lib/birds/README.md'], budget: { tris: 60000 },
};
// [how many, how far they keep to the right of the line, the line]: middle lines of the ways in plan.js, ending short of their crossings
export const ROUTES = [
  [12, 0.6, [[453, -38.22], [537, -42.78]]],
  [7, 0.75, [[481, 31.87], [541, -30.8]]],
  [8, 0.9, [[277.2, -13.6], [278.2, -20], [280, -24.5], [292, -25], [318, -19.43]]],
  [8, 0.7, [[293, 38.87], [311, 47.09]]],
];
// [x, z, which way they look (compass degrees)]: alone, in twos and threes
const PLACES = [[543.4, -32.6, 150], [544.2, -32.3, 160], [546.3, -32.9, 180], [547.9, -32.2, 200], [548.6, -32.7, 215], [545.3, -29.6, 175],
  [460.5, -38.0, 95], [461.3, -38.2, 275], [476, -38.6, 10], [499, -41.4, 185], [500, -41.2, 200], [521, -41.0, 20],
  [494.6, 16.4, 130], [495.4, 15.9, 300], [514.5, -4.2, 60],
  [275.8, -16.4, 80], [275.9, -17.4, 85], [276.4, -20.6, 75], [275.3, -13.4, 95],
  [300.4, 43.2, 160], [301.2, 43.4, 200], [306.8, 44.3, 20]];
const alone = (P) => ({ ...P, mix: { ...P.mix, boy: 0, girlScarf: 0 } });   // no child by itself

// where someone at x, z on a line is: metres along it
function along(L, x, z) { let best = 1e9, at = 0, s = 0; for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], u = L[i][0] - a, v = L[i][1] - b, l = Math.hypot(u, v), t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (l * l))), d = Math.hypot(x - a - u * t, z - b - v * t); if (d < best) { best = d; at = s + l * t; } s += l; } return at; }
// the point s metres along it, `side` metres to the right of someone walking in direction dir
function spot(L, s, dir, side) { for (let i = 1; i < L.length; i++) { const [a, b] = L[i - 1], u = L[i][0] - a, v = L[i][1] - b, l = Math.hypot(u, v); if (s > l && i < L.length - 1) { s -= l; continue; } const t = s / l; return [a + u * t - v / l * side * dir, b + v * t + u / l * side * dir]; } }
const length = (L) => L.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - L[i][0], p[1] - L[i][1]), 0);
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a));

function walkers([n, side, L], seed, opts) {
  const r = rng(seed), len = length(L), who = Array.from({ length: n }, (_, i) => { const dir = r() < 0.5 ? -1 : 1, s = (i + 0.2 + 0.6 * r()) / n * len, own = side + (r() - 0.5) * 0.25, [x, z] = spot(L, s, dir, own), [u, v] = spot(L, s + dir * 0.5, dir, own); return { dir, own, x, z, rot: Math.atan2(u - x, v - z) }; });
  const c = makePeople({ ...opts, palette: alone(seed % 2 ? MEDINA : MEDINA2), seed, points: who.map(({ x, z, rot }) => ({ x, z, rot, pose: 'walk' })) }), go = c.update;
  // each looks a little way ahead along its lane and turns toward it, at the ends round to the other lane; the library moves the feet
  c.update = (t, dt, cam) => { if (!opts.still) c.people.forEach((p, i) => { const w = who[i], s = along(L, p.x, p.z); if (w.dir > 0 ? s > len - 1 : s < 1) w.dir = -w.dir; const [x, z] = spot(L, Math.max(0, Math.min(len, s + w.dir * 1.5)), w.dir, w.own), want = turn(Math.atan2(x - p.x, z - p.z) - p.rot), most = 2.6 * Math.min(dt, 0.1); p.rot += Math.max(-most, Math.min(most, want)); }); go(t, dt, cam); };
  return c;
}
export function build(ctx, cam) {
  const G = new Group(), still = ctx.STILL, camera = cam || ctx.camera.position, ground = (x, z) => height(x, z) + 0.05, opts = { ground, camera, still, lod: { near: 12, far: 45 } };
  const all = [...ROUTES.map((q, i) => walkers(q, 4 + i, opts)), makePeople({ ...opts, palette: alone(MEDINA2), seed: 3, points: PLACES.map(([x, z, h]) => ({ x, z, rot: Math.PI - h * Math.PI / 180, pose: 'stand' })) }),
    makeBirds({ species: 'rockPigeon', mode: 'ground', count: 16, area: { center: [548, -58], r: 7 }, ground: height, camera, still, seed: 5 })];
  for (const a of all) G.add(a.group); G.add(standing(all)); G.userData.crowds = all;
  G.userData.update = (t, dt, c) => all.forEach((a) => a.update(t, dt, c)); G.userData.applyColors = (col, night) => all.forEach((a) => { if (a.applyColors) a.applyColors(col, night); if (a.setFill) a.setFill(0.17 * night, 0.15 * night, 0.13 * night); }); return G;
}
