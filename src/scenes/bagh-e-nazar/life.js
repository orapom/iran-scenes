// People and birds (src/lib/people.js, src/lib/birds.js). Today: a few walkers on the avenues, families sitting on the grass in the shade
// (spring-00), someone on a bench; bulbuls are not in the library yet, so sparrows, pigeons, mynas and swifts of its city set. In
// 1891 a gardener or two and a man in a robe at the crossing (kitlv-81839); the pack animals are beasts.js.
import { Vector3 } from 'three';
import { rng } from '../../tex.js';
import { OUTFITS } from '../../lib/people.js';
import { CROSS, MANSION, PATHS } from './layout.js';
import { resampleLine } from './lamps-plan.js';

// the man of the print: a pale robe, an open dark cloak, a white turban (the library's pieces, put together here)
OUTFITS.cloakTurban ??= { bodies: { man: 1 }, parts: ['robe', 'aba', 'turban'] };
const PRINTED = { outfit: 'cloakTurban', colors: { top: '#ddd6c5', acc: '#3b3128', acc2: '#f0ede4', shoe: '#2a221b' } };

export function people(S, st, heightAt) {
  const r = rng(515), pts = [], cam = new Vector3(0, 1.55, -18.5);
  if (S.era === 'complete') {
    const { x, z } = CROSS; pts.push({ x: x + 0.6, y: 0.04, z: z + 1.4, pose: 'stand', ...PRINTED, rot: Math.PI }, { x: MANSION.x + 3.6, y: 0, z: MANSION.z - 3.2, pose: 'sitCross', outfit: 'robe', rot: 2.6 }, { x: MANSION.x + 2.5, y: 0, z: MANSION.z - 3.9, pose: 'sitCross', outfit: 'robe', rot: 0.4 }, { x: MANSION.x - 2.5, y: 0, z: MANSION.z - 1.6, pose: 'stand', outfit: 'robe', rot: 3 }, { x: 1.5, y: -0.06, z: 29, pose: 'walk', outfit: 'thobeTurban', colors: { top: '#b9ad94', acc2: '#e4dfd0' }, rot: Math.PI });
    return { points: pts, palette: 'village', seed: 1306, camera: cam, move: false, still: S.still };
  }
  // picnics on the lawn, each a ring of sitters
  for (const [x, z, n] of [[-20.3, 16.9, 5], [25, -14.4, 5], [15, 27, 6], [-13.5, -37, 4], [22, -33, 5], [-26, -51, 5], [52, 8, 4]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.4, R = 0.95 + r() * 0.25, X = x + Math.sin(a) * R, Z = z + Math.cos(a) * R; pts.push({ x: X, y: heightAt(X, Z) + 0.02, z: Z, pose: 'sitCross', rot: a + Math.PI + (r() - 0.5) * 0.4, ...(i === n - 1 ? { outfit: r() < 0.5 ? 'girl' : 'boy' } : {}) }); }
  for (const [x, z, rot, , y] of st.benches) if (r() < 0.24) { const c = Math.cos(rot), s = Math.sin(rot); for (const o of r() < 0.5 ? [0] : [-0.33, 0.35]) pts.push({ x: x + o * c, y: 0.46 + y, z: z - o * s, pose: 'sitLedge', rot }); }
  for (const p of PATHS) if (p.id !== 'avenue-mouth') for (const [x, z, nx, nz] of resampleLine(p.line, p.id.includes('avenue') ? 23 : 34, 13)) { if (r() < 0.45 || Math.hypot(x, z) < 9) continue; const o = (r() - 0.5) * p.w * 0.6, back = r() < 0.5 ? 0 : Math.PI, rot = Math.atan2(nz, -nx) + back; pts.push({ x: x + nx * o, y: 0.02, z: z + nz * o, pose: r() < 0.85 ? 'walk' : 'phone', rot }); if (r() < 0.45) pts.push({ x: x + nx * o + 0.7 * nx, y: 0.02, z: z + nz * o + 0.7 * nz, pose: 'walk', rot }); }
  pts.push({ x: 2.4, y: 0.02, z: 8.1, pose: 'stand', rot: 3.6 }, { x: 3.2, y: 0.02, z: 7.7, pose: 'phone', rot: 3.9 }, { x: 80.2, y: 0.02, z: -74.6, pose: 'stand', rot: 0.4 }, { x: 81.1, y: 0.02, z: -74.8, pose: 'stand', rot: 0.2 });
  // nobody stands where the site map sets a visitor down, nor before the opening view's lens
  const spots = [[0, -78], [1.4, 20], [-40, 50.1], [44, -69], [0, -9.6], [0, -18.5], [31, -69], [15, 96.6], [36, -70.2], [52, -72.2], [-22.2, 5.4], [85.6, -73.6], [79, -73.8]], clear = pts.filter((p) => p.pose.startsWith('sit') || !spots.some(([x, z]) => Math.hypot(p.x - x, p.z - z) < 4.5));
  return { points: S.phone ? clear.filter((_, i) => i % 3 !== 1) : clear, palette: 'city', seed: 1403, camera: cam, move: false, still: S.still, mix: { manteau: 0.3, chador: 0.2, shirt: 0.22, tshirt: 0.12, jacket: 0.12, girl: 0.02, boy: 0.02 }, groups: {} };
}
export const birds = (S, ctx) => ({ sky: { x: [-70, 80], y: [16, 42], z: [-60, 130] }, ground: { area: { x: [-9, 9], z: [-13, 14] }, y: () => (S.era === 'complete' ? -0.05 : 0.02) }, perches: [[2.2, 0.47, -5.2], [-1.3, 0.95, 0.2]], density: S.phone ? 0.3 : 0.55, seed: 7, still: ctx.STILL, camera: new Vector3(0, 1.55, -18.5) });
