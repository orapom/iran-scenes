// The rock round relief I: the dark brow with its sharp cut corner at the right, broken away over the middle; the cracked pier at the left; the cut sides; the shelf, two metres and more deep, worn pale on top and
// overgrown black below; the grey streaked face that goes on at the right under a ledge. All of it was measured with the face in the same photos (../reliefs/measured/rock1.py): its calm form as seen from an eye
// before the panel (relief-1-surround.js), and on it, like a second relief, what is finer, its colours laid on by hand after rel1-hd3, rel1-hd4, rel1-hk36. Beyond what the photos show it runs into a form of our
// own, up into the cliff and down to the road. The same in both states: nobody knows how the brow looked in 270.
import { sheets } from './rock-sheet.js';
import { eyeSheet } from './eye-field.js';
import { mottle } from './relief-5-rock.js';
import { unstretched } from './relief-3-rock.js';
import { f3 } from './rock-form.js';
import { sm } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { lit, noBounce } from '../reliefs/drawn-stone.js';

export const meta = {
  id: 'bishapur/relief-1-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ یکم', en: 'Brow, pier and shelf of relief I' }, kind: 'terrain', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/rock1.py', size: { w: 22, d: 9, h: 16 },
  sources: ['places/bishapur/NOTES.md#relief-i', 'rel1-hd3', 'rel1-hd4', 'rel1-hk36', 'rel1-wide'], budget: { tris: 420000 },
};
const STONE = { far: () => import('../reliefs/measured/relief-1-rock-far.js'), near: () => import('../reliefs/measured/relief-1-rock-near.js') }, METRES = [22.48, 16.17];
// the shelf before the panel as measured: its front edge (u, metres out) and the height of its top over the panel's foot (u, metres), nearly level to within a hand of the edge
const EDGE = [[-0.9, 2.75], [0.8, 2.55], [1.4, 2.45], [2.6, 2.25], [3.8, 2.1], [5.6, 2.05], [7.4, 1.95], [8, 1.85], [8.6, 1.7], [9.2, 1.5], [9.8, 1.3], [10.4, 1.15]], TOP = [[0.4, 0.02], [1.4, 0.04], [2, -0.01], [2.6, -0.02], [3.2, 0.01], [3.8, 0.05], [4.4, 0.02], [5, 0.06], [6.2, 0.08], [7.4, 0.11], [8, 0.12], [8.6, 0.09], [9.2, 0.12], [10.4, 0.16]];
const line = (P, u) => { let i = 0; while (i < P.length - 2 && u > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], t = sm(a[0], b[0], u); return a[1] + (b[1] - a[1]) * t; };
// join: the cliff it stands in (eye-field.js); at(u, v, d), right, out: as in rock-sheet.js; base: the road's height over the panel's foot; ground(x, z): the ground there
export async function rock(frame, bounce = noBounce(), base = -1.1, ground = null) {
  const field = await eyeSheet('I', () => import('../reliefs/measured/relief-1-surround.js'), frame.join), place = (x, y, d) => { const a = x / METRES[0], b = y / METRES[1]; return frame.at(...field(a, b, d, 2.6 * (1 - Math.min(sm(0, 0.04, a), sm(1, 0.96, a), sm(1, 0.96, b))))); };
  const R = loadRelief(STONE, { from: 400, close: 26, place, grain: 0.9, levels: [0.04, 0.09, 0.2], reach: [14, 30], inset: false, onReady: (r) => { lit(r, bounce, place, false, -1, 1.25, 1, 0.6); unstretched(r.userData.material); } }); R.name = 'relief-1-rock'; await R.userData.load('far');
  const G = new R.constructor(); G.name = 'relief-1-stone'; G.add(R); G.userData = { update: (...a) => R.userData.update(...a), load: () => R.userData.load('near') };
  const { G: E, sheet } = await sheets(frame, { bounce, sun: -1, name: 'relief-1-earth', skin: 1 }); G.add(E);
  // the top of the shelf: the eye of the survey, little more than a metre over it, saw it nearly edge on, so the two pictures above would be drawn out into fur there. Here it is a sheet of its own at the
  // measured heights, its worn, trodden skin laid on by the place
  await sheet(300, 70, (a, b) => {
    const u = -0.25 + a * 10.5, d = 0.06 + b * (line(EDGE, u) - 0.32), e = Math.min(sm(0, 0.06, a), sm(1, 0.95, a), sm(1, 0.86, b)), w = f3(u * 0.8, d * 1.1, 41, 4), damp = sm(0.48, 0.64, f3(u * 1.7, d * 3.1, 17, 3)) * sm(0.6, 0.2, b), grey = sm(0.44, 0.62, f3(u * 0.6 + 3, d * 0.9, 9, 3)), dark = sm(0.58, 0.70, f3(u * 1.3, d * 2.1, 23, 3)), k = 1 - 0.25 * damp - 0.12 * grey - 0.18 * dark;
    return { u, d, v: line(TOP, u) + 0.16 * sm(0.3, -0.2, u) + 0.035 - 0.22 * (1 - e) + (w - 0.5) * 0.06 * e, c: mottle([0.80 * k, 0.87 * k, 0.98 * k], u, d, 1), m: [u + 8, d], ao: 0.55 + 0.45 * sm(0, 0.3, b) };
  }, true, 'relief-1-shelf', 0.2);
  if (!ground) return G;
  await sheet(130, 60, (a, b) => {   // gravel and dry earth at its foot, falling away into the road's own ground
    const u = -6 + a * 21.5, d = 2.2 + b * 5.5, p = frame.at(u, 0, d), e = sm(0, 0.12, a) * sm(1, 0.88, a) * sm(1, 0.6, b), v = Math.min(ground(p[0], p[2]), base + 0.3); return { u, d, v: v - 0.12 + e * (0.18 + (f3(u * 0.7, d * 0.7, 12, 4) - 0.5) * 0.14 + 0.25 * sm(0.35, 0, b)), c: mottle([1.0, 0.97, 0.90], u, d, 1), m: [u + 8, d], ao: 0.95 };
  }, true, 'relief-1-ground', 0.6);
  return G;
}
export async function build() { const G = await rock({ at: (u, v, d) => [u - 4.6, v + 1.1, d], right: [1, 0], out: [0, 1] }); await G.userData.load(); return G; }   // by itself: the frame of an empty panel
