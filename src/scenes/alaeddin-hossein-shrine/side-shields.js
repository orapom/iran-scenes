// The twelve shields in the corners over the arches of the west face: «يا» and a name of God in each, no two alike, drawn after near pictures of September 2022 (letters/west-shields.draw);
// two readers who were not told the words read the same names from the pictures or from the drawing. Of the east face's twelve, the two that every reader reads alike are drawn after c2017-4 (letters/east-shields-trace.py); the others stay plain navy.
import { Group } from 'three';
import { inscription } from '../../lib/script/inscription.js';
import { SIDE } from './plan.js';
import { NIGHT } from './side-band.js';
import { shaped } from './shaped.js';
import FAR from './letters/west-shields.far.js';
import FARE from './letters/east-shields.far.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/side-shields', name: { fa: 'دوازده سپر با نام‌های خدا، نمای غربی', en: 'Twelve shields with names of God, west face' },
  kind: 'inscription', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.35, d: 0, h: 0.35 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#the-west-face-after-the-near-pictures-of-2022-pass-29', 'reference photos hel-52451237926, -52451237391, -52450716077, -52450714412, -52451505729, -52451232011 (SOURCES.md)'], budget: { tris: 400 },
};
// how far a shield's middle stands from the outer edge of its field and from the top, half its breadth: over the bays, over the east and the west blind panel
export const SHIELD = { b: [0.52, 0.42, 0.175], e: [0.36, 0.32, 0.135], w: [0.235, 0.235, 0.11] };
// its outline, a left corner's, the mean of the twelve; -1..1
export const RIM = '-0.921,-0.000 -0.939,-0.082 -0.951,-0.168 -0.960,-0.257 -0.966,-0.352 -0.965,-0.450 -0.956,-0.552 -0.935,-0.654 -0.888,-0.745 -0.806,-0.806 -0.698,-0.832 -0.584,-0.834 -0.485,-0.840 -0.398,-0.855 -0.319,-0.877 -0.242,-0.904 -0.165,-0.933 -0.084,-0.958 0.000,-0.976 0.086,-0.987 0.174,-0.989 0.263,-0.982 0.351,-0.965 0.438,-0.938 0.522,-0.904 0.603,-0.861 0.679,-0.810 0.749,-0.749 0.813,-0.683 0.869,-0.608 0.914,-0.528 0.949,-0.442 0.971,-0.353 0.982,-0.263 0.981,-0.173 0.971,-0.085 0.954,0.000 0.933,0.082 0.909,0.160 0.883,0.237 0.859,0.313 0.843,0.393 0.837,0.483 0.839,0.587 0.840,0.704 0.817,0.817 0.740,0.882 0.641,0.916 0.540,0.936 0.442,0.947 0.344,0.946 0.248,0.927 0.157,0.893 0.075,0.856 0.000,0.828 -0.071,0.816 -0.145,0.825 -0.229,0.853 -0.325,0.894 -0.435,0.933 -0.553,0.958 -0.684,0.977 -0.816,0.972 -0.902,0.902 -0.923,0.774 -0.915,0.641 -0.905,0.522 -0.897,0.418 -0.890,0.324 -0.887,0.238 -0.890,0.157 -0.902,0.079'.split(' ').map((q) => q.split(',').map(Number));
const TOP = [10.42, 5.55];
const EAST = ['min-up-r', 'mid-lo-r'];   // «يا حنان», «يا خبير»: the only two that every reader reads alike (NOTES.md, P29-125); the others stay plain
export function build(ctx) {
  const G = new Group(); G.name = 'side-shields';
  for (const e of [-1, 1]) for (const [n, z, half, [a, b, r]] of [['halls', SIDE.bays[1], 1.7, SHIELD.b], ['mid', SIDE.bays[0], 1.7, SHIELD.b], e < 0 ? ['min', SIDE.panelW.z, SIDE.panelW.w / 2, SHIELD.w] : ['min', SIDE.panel.z, SIDE.panel.w / 2, SHIELD.e]]) for (const [k, row] of ['up', 'lo'].entries()) for (const s of [-1, 1]) {   // s: left and right as one looks at the wall (west: left is north, east: left is south)
    const at = `${n}-${row}-${s < 0 ? 'l' : 'r'}`; if (e > 0 && !EAST.includes(at)) continue;
    const m = inscription(ctx, { from: e < 0 ? () => import('./letters/west-shields.js') : () => import('./letters/east-shields.js'), far: e < 0 ? FAR : FARE, id: `${e < 0 ? 'shield' : 'eshield'}-${at}`, look: 'tile', ink: '#eceef4', ground: '#12229a', width: 2 * r, height: 2 * r, frame: [], near: 25, calm: 0.16, rough: 0.32, env: 0.4, lit: NIGHT });
    shaped(m, RIM.map(([x, y]) => [s < 0 ? x * r : -x * r, y * r]), 2 * r, 2 * r); m.rotation.y = e * Math.PI / 2; m.position.set(e * (SIDE.x + 0.012), TOP[k] - b, z - e * s * (half - a)); G.add(m); }
  return G;
}
