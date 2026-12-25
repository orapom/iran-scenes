// The rock round relief III: the great brow hanging over the hollow, the broken cheeks cut straight back at its sides, three metres deep at their foot, the cave low in the left one, and the pale trodden shelf
// before the lowest row. All of it was measured with the face in the same photos (../reliefs/measured/rock3.py): its calm form as seen from an eye before the panel (relief-3-surround.js), and on it, like a
// second relief, what is finer, with colours laid on by hand after rel3-d32, rel3-d35, w02. Beyond what the photos show it runs into a form of our own, up into the cliff and down to the road.
// The same in both states: nobody knows how the brow looked in 270.
import { sheets } from './rock-sheet.js';
import { eyeSheet } from './eye-field.js';
import { mottle } from './relief-5-rock.js';
import { f3 } from './rock-form.js';
import { sm } from './plan.js';
import { loadRelief, grainTexture } from '../../../lib/relief/relief.js';
import { lit, noBounce } from '../reliefs/drawn-stone.js';

export const meta = {
  id: 'bishapur/relief-3-rock', name: { fa: 'صخرهٔ پیرامون نقش‌برجستهٔ سوم', en: 'Brow, cheeks and shelf of relief III' }, kind: 'terrain', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/rock3.py', size: { w: 23, d: 9, h: 16 },
  sources: ['places/bishapur/NOTES.md#relief-iii', 'rel3-d32', 'rel3-d35', 'w01', 'w02', 'w08'], budget: { tris: 430000 },
};
const STONE = { far: () => import('../reliefs/measured/relief-3-rock-far.js'), near: () => import('../reliefs/measured/relief-3-rock-near.js') }, METRES = [23, 18.7];
// Walls the eye of the survey saw edge on (the cut sides of the hollow, the brow's underside, clefts) get few points of the pictures: drawn out they would be smooth or streaked. Where a point of the picture covers more
// than about one and a half times its own size, the stone's roughness is laid on by the place in the world instead, from three sides, in light and in colour.
export function unstretched(m) {
  const was = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = (s, r) => {
    was(s, r); s.uniforms.uGrain ??= { value: grainTexture() }; const swap = (a, b) => { if (!s.fragmentShader.includes(a)) console.warn('relief-3-rock: the relief library has changed:', a); s.fragmentShader = s.fragmentShader.replace(a, b); };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWp; float sT; vec3 sG;
      vec3 rough3(float m) { vec3 a = abs(cross(dFdx(vWp), dFdy(vWp))); a = pow(a / max(max(a.x, a.y), max(a.z, 1e-12)), vec3(4.)); a /= a.x + a.y + a.z; vec3 q = vWp / m; vec3 X = texture2D(uGrain, q.zy).rgb - .5, Y = texture2D(uGrain, q.xz).rgb - .5, Z = texture2D(uGrain, q.xy).rgb - .5; return vec3(X.x * a.x + Y.x * a.y + Z.x * a.z, X.y * a.x + Y.y * a.y + Z.y * a.z, X.z * a.x + Y.z * a.y + Z.z * a.z); }`);
    const i = s.fragmentShader.indexOf('varying vec3 vWp;'), g = 'uniform sampler2D uForm, uGrain; uniform float uK;'; s.fragmentShader = s.fragmentShader.replace(g, 'uniform sampler2D uForm; uniform float uK;').replace('varying vec3 vWp; float sT;', 'uniform sampler2D uGrain; varying vec3 vWp; float sT;'); void i;
    swap('vec2 sl = (rF.xy', `{ vec2 c = dFdx(vM), d = dFdy(vM); sT = smoothstep(1.35, 2.6, length(cross(dFdx(vWp), dFdy(vWp))) / max(abs(c.x * d.y - c.y * d.x), 1e-9)); vec3 A = rough3(4.7), B = rough3(1.37), C = rough3(.47); sG = (A * 1.1 + B * 1. + C * .8) * sT; diffuseColor.rgb *= 1. + sT * clamp(A.z * 1.5 + B.z * 1.1 + C.z * .8, -.55, .6); }
      vec2 sl = (rF.xy`);
    swap('vec3 toL =', 'normal = normalize(normal + (normalize(vAcross) * sG.x + normalize(vUp) * sG.y) * 1.5); vec3 toL =');
  };
  m.customProgramCacheKey = () => key + '-near3'; m.needsUpdate = true;
}
// join: the cliff it stands in (eye-field.js); at(u, v, d), right, out: as in rock-sheet.js; base: the road's height over the panel's foot; ground(x, z): the ground there
export async function rock(frame, bounce = noBounce(), base = -3.5, ground = null) {
  const field = await eyeSheet('III', () => import('../reliefs/measured/relief-3-surround.js'), frame.join), place = (x, y, d) => { const a = x / METRES[0], b = y / METRES[1]; return frame.at(...field(a, b, d, 2.6 * (1 - Math.min(sm(0, 0.04, a), sm(1, 0.96, a), sm(1, 0.96, b))))); };
  const R = loadRelief(STONE, { from: 400, close: 26, place, grain: 0.9, levels: [0.045, 0.09, 0.2], reach: [15, 30], inset: false, onReady: (r) => { lit(r, bounce, place, false, 1, 1.25, 1, 0.6); unstretched(r.userData.material); } }); R.name = 'relief-3-rock'; await R.userData.load('far');
  const G = new R.constructor(); G.name = 'relief-3-stone'; G.add(R); G.userData = { update: (...a) => R.userData.update(...a), load: () => R.userData.load('near') };
  if (!ground) return G;
  const { G: E, sheet } = await sheets(frame, { bounce, sun: 1, name: 'relief-3-earth', skin: 1 }); G.add(E);
  await sheet(130, 60, (a, b) => {   // the trodden pale earth at its foot, falling away into the road's own ground
    const u = -8 + a * 25.2, d = 3.4 + b * 7.5, p = frame.at(u, 0, d), e = sm(0, 0.12, a) * sm(1, 0.88, a) * sm(1, 0.65, b), v = Math.min(ground(p[0], p[2]), base + 0.3); return { u, d, v: v - 0.12 + e * (0.20 + (f3(u * 0.7, d * 0.7, 12, 4) - 0.5) * 0.16 + 0.35 * sm(0.45, 0, b)), c: mottle([1.05, 0.98, 0.84], u, d, 1), m: [u + 8, d], ao: 0.95 };
  }, true, 'relief-3-ground', 0.6);
  return G;
}
export async function build() { const G = await rock({ at: (u, v, d) => [u - 4.6, v + 3.5, d], right: [1, 0], out: [0, 1] }); await G.userData.load(); return G; }   // by itself: the frame of an empty hollow
