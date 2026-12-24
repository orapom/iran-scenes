// Relief IV of Tang-e Chogan, N bank: Bahram II (274-293) on horseback, winged crown, three arrows held up; before him an officer with both hands on his long
// sword brings three men in bound headcloths with two horses, behind them three more and two dromedaries. Drawn line by line after thirteen photos bent onto
// one another (../reliefs/drawn/relief_4.py, baked with src/lib/relief/). Today the water channel of later centuries runs through its middle. In the year 270 the
// rock is still bare, as the cliff leaves it; as it was cut, whole, it stands in the part viewer only (relief-4-cut.js). The rock round it: relief-4-rock.js.
import { Group } from 'three';
import { panel } from './panel.js';
import { RELIEFS, sm } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { light, face, noBounce } from '../reliefs/drawn-stone.js';
import { rock, bare, edgeAt } from './relief-4-rock.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { build as rockMat } from './cliff-material.js';

export const meta = {
  id: 'bishapur/relief-4', name: { fa: 'نقش‌برجستهٔ چهارم: بهرام دوم و فرستادگان عرب', en: 'Relief IV: Bahram II and the Arab envoys' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build_4.py', size: { w: 7.45, d: 0.45, h: 3.4 },
  sources: ['places/bishapur/NOTES.md#relief-iv', 'rel4-pan7', 'rel4-f1', 'rel4-f2', 'rel4-f3', 'rel4-f4', 'rel4-wide', 'rel4-1877', 'g1-pl16', 'g1-pl18'], budget: { tris: 380000 },
};
const DATA = {
  today: { far: () => import('../reliefs/drawn/relief-4-today-far.js'), near: () => import('../reliefs/drawn/relief-4-today-near.js') },
  complete: { far: () => import('../reliefs/drawn/relief-4-complete-far.js'), near: () => import('../reliefs/drawn/relief-4-complete-near.js') },
};
const TALL = 0.944;   // the photos gave 3.6 m from the ledge to the frame, the published height is 3.40 m: the drawing is laid that much lower
export async function mount(open, mat, era) {
  const whole = era === 'complete', { r, t, y0 } = open, G = panel(open, null, mat, era), bounce = noBounce();
  const at = (u, v, d) => { const x = u - r.w / 2, o = open.out(Math.max(-r.w / 2, Math.min(r.w / 2, x))) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v * TALL, r.at[1] + t[1] * x + r.n[1] * o]; };
  const lay = (u, v, d) => at(u, v, d - 0.62 * sm(0.02, 0.22, v - edgeAt(u)) * sm(2.75, 2.35, u) * sm(0.3, 0.75, u));   // over the king's back the rock behind the slab lies deeper
  const F = loadRelief(DATA[whole ? 'complete' : 'today'], { from: 400, close: 26, place: lay, grain: whole ? 0.45 : 0.9, levels: [0.015, 0.034, 0.09], reach: [9, 24], onReady: (R) => {
    light(R.userData.material, bounce, whole, 1); const step = R.userData.update, fit = () => { for (const m of R.children) if (m.visible && m.geometry.attributes.position && !m.geometry.attributes.aDeep) face(m.geometry, at(0, 0, 0), r.n); };
    R.userData.update = (...a) => { step(...a); fit(); }; fit(); } });
  F.name = 'relief-4-face'; await F.userData.load('far'); G.add(F, await rock({ at, right: t, out: r.n }, bounce, -r.sill / TALL));
  G.userData = { near: (cam) => F.userData.update(0, 0, cam), load: () => F.userData.load('near'), mats: [{ userData: { bounce } }] }; return G;
}
// the year 270: nothing carved yet, the rock as it stood
export async function uncut(open) {
  const { r, t, y0 } = open, bounce = noBounce(), at = (u, v, d) => { const x = u - r.w / 2, o = open.plane + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  const G = await bare({ at, right: t, out: r.n }, bounce, -r.sill); G.userData = { mats: [{ userData: { bounce } }] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const r = { ...RELIEFS[3], at: [0, 0], n: [0, 1] }, W = r.w / 2, line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), pt = (u, v) => ({ p: [u, r.sill + v, 0.1], u, y: r.sill + v, s: u });
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k)), east: line(16, (k) => pt(W, r.h * k)) }; stoneDetail(512); noiseTex(512);
  const M = await mount({ r, t: [1, 0], y0: r.sill, y1: r.sill + r.h, out: () => 0, rim }, rockMat(), ctx.era); await M.userData.load(); return M;
}
