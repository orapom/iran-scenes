// Relief III of Tang-e Chogan, N bank: Shapur I's great triumph on a hollow face, in five rows. Left, one behind another, some seventy horsemen; right, men with tribute, a led horse, an elephant, lions and
// a chariot; in the middle the king on horseback, an emperor held by the wrist, one under the hooves, one on his knee. Today's face is not modelled by eye: the whole hollow was measured in 57
// visitors' photos, a height every 4 mm (../reliefs/measured/, survey3/README.md), its colours laid on by hand after the photos. In 270 a carving of our own on the same measured hollow
// (../reliefs/sculpt/: small.py, left3.py, right3.py, king3.py), whole, with the ledge the water channel cut away; without colour, as no source for paint was found. Rock round it: relief-3-rock.js.
import { Group } from 'three';
import { RELIEFS, hollowAt } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { lit, noBounce } from '../reliefs/drawn-stone.js';
import { unpack, carved } from '../reliefs/relief-mesh.js';
import { at as hollow, across, extent } from './relief-3-hollow.js';
import { rock } from './relief-3-rock.js';
import { groundY } from '../site.js';
import { stoneDetail, noiseTex } from '../tex.js';

export const meta = {
  id: 'bishapur/relief-3', name: { fa: 'نقش‌برجستهٔ سوم: پیروزی شاپور یکم در پنج ردیف', en: 'Relief III: triumph of Shapur I, five rows' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/build3.py', size: { w: 9.2, d: 2.2, h: 7.05 },
  sources: ['places/bishapur/NOTES.md#relief-iii', 'rel3-d2-d62', 'w01-w14', 't01-t09', 'b120', 'b130', 'f150', 'f164'], budget: { tris: 780000 },
};
const TODAY = { far: () => import('../reliefs/measured/relief-3-today-far.js'), near: () => import('../reliefs/measured/relief-3-today-near.js') };
let WHOLE = null;
export async function mount(open, mat, era, ctx = {}, pause) {
  const { r, t, y0, plane } = open, G = new Group(), bounce = noBounce(); G.name = 'relief-3';
  const at = (u, v, d) => { const x = u - r.w / 2, o = plane + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  const o0 = at(0, 0, 0), inv = (x, y, z) => [(x - o0[0]) * t[0] + (z - o0[2]) * t[1], y - y0, (x - o0[0]) * r.n[0] + (z - o0[2]) * r.n[1]];
  const stone = await rock({ at, right: t, out: r.n, join: open.cliff ? { cliff: open.cliff, inv } : null }, bounce, -r.sill, open.base != null ? (x, z) => groundY(x, z) - y0 : null);
  if (era === 'complete') {
    const D = await (WHOLE ??= import('../reliefs/relief-3-complete.js').then((M) => unpack(M, pause))), L = 10.24, H = 7.26, V0 = -0.20, turn = (a) => { const c = across(a * L - 0.04).t; return [t[0] * c[0] + r.n[0] * c[1], t[1] * c[0] + r.n[1] * c[1]]; };
    const F = carved(D, { w: L, h: H, place: (u, v, d) => at(...hollow(u - 0.04, v + V0, d - 0.02, 0)), turn, T: [t[0], 0, t[1]], N: [r.n[0], 0, r.n[1]], detail: ctx.detail, noise: ctx.noise, whole: true, name: 'relief-3' }); G.add(F, stone); G.userData = { near: (cam) => { F.userData.near(cam); stone.userData.update(0, 0, cam); }, load: stone.userData.load, mats: [F.userData.mat, { userData: { bounce } }] }; return G;
  }
  const place = (u, v, d) => at(...hollow(u + extent.u0, v + extent.v0, d));
  const F = loadRelief(TODAY, { from: 400, close: 28, place, grain: 0.25, levels: [0.017, 0.036, 0.09], reach: [11, 24], inset: false, onReady: (R) => lit(R, bounce, place, false, 1, 1.25, 1, 0.8) });
  F.name = 'relief-3-face'; await F.userData.load('far'); G.add(F, stone); G.userData = { near: (cam) => { F.userData.update(0, 0, cam); stone.userData.update(0, 0, cam); }, load: () => Promise.all([F.userData.load('near'), stone.userData.load()]), mats: [{ userData: { bounce } }] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const r = { ...RELIEFS[2], at: [0, 0], n: [0, 1] }, G = await mount({ r, t: [1, 0], plane: 0, lean: r.lean, y0: r.sill, y1: r.sill + r.h, out: (u) => hollowAt(r, u) }, null, ctx.era, { detail: stoneDetail(512), noise: noiseTex(512) }); await G.userData.load(); return G;
}
