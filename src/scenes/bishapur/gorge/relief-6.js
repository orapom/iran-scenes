// Relief VI of Tang-e Chogan, N bank, the highest and the youngest: a king, commonly read as Shapur II (309-379), enthroned and facing us in the middle of the upper row, lance
// and sword in his hands; at the left nobles with a raised finger, at the right captives led by guards under a standard; below, guards, the king's horse and its groom at the
// left, at the right the bringer of a severed head, a child, captives, bearers and a small elephant. Never finished: the ground is sunk 5-6 cm round flat bodies. Drawn line by
// line after a dozen photos bent onto one another (../reliefs/drawn/relief_6.py, baked with src/lib/relief/). In the year 270 the rock is still bare; as the work was left,
// without the later wear, it stands in the part viewer only (relief-6-cut.js).
import { Group } from 'three';
import { panel } from './panel.js';
import { RELIEFS } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { light, face, noBounce } from '../reliefs/drawn-stone.js';
import { rock, bare } from './relief-6-rock.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { build as rockMat } from './cliff-material.js';

export const meta = {
  id: 'bishapur/relief-6', name: { fa: 'نقش‌برجستهٔ ششم: شاپور دوم بر تخت', en: 'Relief VI: Shapur II enthroned' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build_6.py', size: { w: 11, d: 0.1, h: 4.6 },
  sources: ['places/bishapur/NOTES.md#relief-vi', 'rel6-front-24mp', 'rel6-front-square', 'rel6-front-shade', 'rel6-king-24mp', 'rel6-lower-left', 'rel6-left-half', 'rel6-right-half', 'rel6-prisoners-a', 'b110', 'g1-pl19', 'g1-pl20', 'g1-pl21', 'u-map-79'], budget: { tris: 420000 },
};
const DATA = {
  today: { far: () => import('../reliefs/drawn/relief-6-today-far.js'), near: () => import('../reliefs/drawn/relief-6-today-near.js') },
  complete: { far: () => import('../reliefs/drawn/relief-6-complete-far.js'), near: () => import('../reliefs/drawn/relief-6-complete-near.js') },
};
const place = ({ r, t, y0, out, plane }) => (u, v, d) => { const x = u - r.w / 2, o = (out ? out(Math.max(-r.w / 2, Math.min(r.w / 2, x))) : plane) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
export async function mount(open, mat, era) {
  const whole = era === 'complete', { r, t, y0 } = open, G = panel(open, null, mat, era), bounce = noBounce(), at = place(open);
  const F = loadRelief(DATA[whole ? 'complete' : 'today'], { from: 400, close: 26, place: at, grain: whole ? 0.45 : 0.9, levels: [0.016, 0.034, 0.09], reach: [9, 24], onReady: (R) => {
    light(R.userData.material, bounce, whole, 1, 2); const step = R.userData.update;
    const fit = () => { for (const m of R.children) if (m.visible && m.geometry.attributes.position && !m.geometry.attributes.aDeep) face(m.geometry, at(0, 0, 0), r.n); };
    R.userData.update = (...a) => { step(...a); fit(); }; fit(); } });
  F.name = 'relief-6-face'; await F.userData.load('far'); G.add(F, await rock({ at, right: t, out: r.n }, bounce, -r.sill, whole));
  G.userData = { near: (cam) => F.userData.update(0, 0, cam), load: () => F.userData.load('near'), mats: [{ userData: { bounce } }] }; return G;
}
// the year 270: nothing carved yet, the rock as it stood
export async function uncut(open) { const bounce = noBounce(), G = await bare({ at: place({ ...open, out: null }), right: open.t, out: open.r.n }, bounce, -open.r.sill); G.userData = { mats: [{ userData: { bounce } }] }; return G; }
// by itself, for the part viewer
export async function build(ctx = {}) {
  const r = { ...RELIEFS[5], at: [0, 0], n: [0, 1] }, W = r.w / 2, line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), pt = (u, v) => ({ p: [u, r.sill + v, 0.1], u, y: r.sill + v, s: u });
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k)), east: line(16, (k) => pt(W, r.h * k)) }; stoneDetail(512); noiseTex(512);
  const M = await mount({ r, t: [1, 0], y0: r.sill, y1: r.sill + r.h, out: () => 0, rim }, rockMat(), ctx.era); await M.userData.load(); return M;
}
