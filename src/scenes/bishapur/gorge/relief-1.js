// Relief I of Tang-e Chogan, S bank: on the left Ahura Mazda on horseback hands Shapur I the ring of kingship, Ahriman under his horse's hooves; under the
// king's horse the dead Gordian III; between them Philip on his knees, both arms held out (AD 244-260). Today's face is not modelled by eye: it was measured in 17
// visitors' photos, a height every 4 mm (../reliefs/measured/build1.py, survey1/README.md), its colours laid on by hand after the photos. In 270 it stands whole (../reliefs/sculpt/relief1.py):
// what is left on its measured places, the lost half after relief V, the same scene, and without colour, as no source for paint was found. The rock round it: relief-1-rock.js.
import { Group } from 'three';
import { RELIEFS } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { lit, noBounce } from '../reliefs/drawn-stone.js';
import { rock } from './relief-1-rock.js';
import { groundY } from '../site.js';

export const meta = {
  id: 'bishapur/relief-1', name: { fa: 'نقش‌برجستهٔ یکم: تاج‌گیری شاپور یکم', en: 'Relief I: investiture of Shapur I' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/build1.py', size: { w: 9.2, d: 0.8, h: 5.4 },
  sources: ['places/bishapur/NOTES.md#relief-i', 'rel1-wide', 'rel1-gordian', 'rel1-god-horse', 'rel1-hd3', 'rel1-hk36', 'rel1-aj10', 'rel5-front', 'g1-pl11', 'g1-pl12', 'b073', 'b100', 'f160', 'u-map-77'], budget: { tris: 560000 },
};
const DATA = {
  today: { far: () => import('../reliefs/measured/relief-1-today-far.js'), near: () => import('../reliefs/measured/relief-1-today-near.js') },
  complete: { far: () => import('../reliefs/relief-1-complete-far.js'), near: () => import('../reliefs/relief-1-complete-near.js') },
};
const LEAN = -0.0531, U0 = -0.12, V0 = -0.12;   // how far the panel leans back a metre up; where the sheets begin
export async function mount(open, mat, era, ctx = {}) {
  const whole = era === 'complete', { r, t, y0, plane } = open, G = new Group(), bounce = noBounce(); G.name = 'relief-1';
  const at = (u, v, d) => { const x = r.w / 2 - u, o = plane + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; }, right = [-t[0], -t[1]];
  const o0 = at(0, 0, 0), inv = (x, y, z) => [(x - o0[0]) * right[0] + (z - o0[2]) * right[1], y - y0, (x - o0[0]) * r.n[0] + (z - o0[2]) * r.n[1]];
  const stone = await rock({ at, right, out: r.n, join: open.cliff ? { cliff: open.cliff, inv } : null }, bounce, -r.sill, open.base != null ? (x, z) => groundY(x, z) - y0 : null);
  const place = (u, v, d) => at(u + U0, v + V0, d + LEAN * (v + V0));
  const F = loadRelief(DATA[whole ? 'complete' : 'today'], { from: 400, close: 26, place, grain: whole ? 0.6 : 0.3, levels: [0.015, 0.034, 0.09], reach: [10, 24], inset: false, onReady: (R) => lit(R, bounce, place, whole, -1, 1.25, 1, 0.7) });
  F.name = 'relief-1-face'; await F.userData.load('far'); G.add(F, stone); G.userData = { near: (cam) => { F.userData.update(0, 0, cam); stone.userData.update(0, 0, cam); }, load: () => Promise.all([F.userData.load('near'), stone.userData.load()]), mats: [{ userData: { bounce } }] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const r = { ...RELIEFS[0], at: [0, 0], n: [0, -1] }, G = new Group(); G.rotation.y = Math.PI; const M = await mount({ r, t: [1, 0], plane: 0, y0: r.sill, y1: r.sill + r.h, out: () => 0 }, null, ctx.era, {}); await M.userData.load(); G.add(M); return G;
}
