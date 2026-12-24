// Relief V of Tang-e Chogan, N bank: Ahura Mazda on horseback, on the left, hands the ribboned ring of kingship to Bahram I on horseback (273-276), crown of rays
// under a great globe; both horses raise a foreleg. Drawn line by line after ten photos bent onto one another (../reliefs/drawn/relief_5.py, bodies rounded by
// mass.py, baked with src/lib/relief/). Later came the dead man on the ledge, and king Narseh's text at the right edge (../letters/narseh-text.js); the water channel
// of later centuries ate into the feet. In the year 270 the rock is still bare; as it was cut, whole, it stands in the part viewer only (relief-5-cut.js).
import { Group } from 'three';
import { panel } from './panel.js';
import { RELIEFS } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { light, face, noBounce } from '../reliefs/drawn-stone.js';
import { rock, bare } from './relief-5-rock.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { build as rockMat } from './cliff-material.js';
import { stone as narseh } from '../letters/narseh-text.js';

export const meta = {
  id: 'bishapur/relief-5', name: { fa: 'نقش‌برجستهٔ پنجم: تاج‌گیری بهرام یکم', en: 'Relief V: investiture of Bahram I' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build_5.py', size: { w: 9.4, d: 0.9, h: 5.0 },
  sources: ['places/bishapur/NOTES.md#relief-v', 'c63', 'rel5-front', 'rel5-front-sidelight', 'rel5-side-king', 'rel5-ahuramazda-ring', 'rel5-oblique-king', 'g1-pl17', 'g1-pl18', 'u-map-78'], budget: { tris: 420000 },
};
const DATA = {
  today: { far: () => import('../reliefs/drawn/relief-5-today-far.js'), near: () => import('../reliefs/drawn/relief-5-today-near.js') },
  complete: { far: () => import('../reliefs/drawn/relief-5-complete-far.js'), near: () => import('../reliefs/drawn/relief-5-complete-near.js') },
};
const place = ({ r, t, y0, out, plane }) => (u, v, d) => { const x = u - r.w / 2, o = (out ? out(Math.max(-r.w / 2, Math.min(r.w / 2, x))) : plane) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
export async function mount(open, mat, era) {
  const whole = era === 'complete', { r, t, y0 } = open, G = panel(open, null, mat, era), bounce = noBounce(), at = place(open); let ready = null;
  const F = loadRelief(DATA[whole ? 'complete' : 'today'], { from: 400, close: 26, place: at, grain: whole ? 0.45 : 0.9, levels: [0.016, 0.034, 0.09], reach: [9, 24], onReady: (R) => {
    light(R.userData.material, bounce, whole, 1, 2); const step = R.userData.update; let text = null;
    if (!whole) { text = narseh(R.userData.material, { at: r.at, t, y0, w: 9.02, h: 5.62 }); text.material.userData = R.userData.material.userData; ready = text.ready; }   // (Narseh's lines: from 0.9 m left of the panel's right edge, their first at 1.3 m under the globe's top)
    const fit = () => { for (const m of R.children) { if (text && m.isMesh && m.material !== text.material) m.material = text.material; if (m.visible && m.geometry.attributes.position && !m.geometry.attributes.aDeep) face(m.geometry, at(0, 0, 0), r.n); } };
    R.userData.update = (...a) => { step(...a); fit(); }; fit(); } });
  F.name = 'relief-5-face'; await F.userData.load('far'); G.add(F, await rock({ at, right: t, out: r.n }, bounce, -r.sill)); await ready;
  G.userData = { near: (cam) => F.userData.update(0, 0, cam), load: () => F.userData.load('near'), mats: [{ userData: { bounce } }] }; return G;
}
// the year 270: nothing carved yet, the rock as it stood
export async function uncut(open) { const bounce = noBounce(), G = await bare({ at: place({ ...open, out: null }), right: open.t, out: open.r.n }, bounce, -open.r.sill); G.userData = { mats: [{ userData: { bounce } }] }; return G; }
// by itself, for the part viewer
export async function build(ctx = {}) {
  const r = { ...RELIEFS[4], at: [0, 0], n: [0, 1] }, W = r.w / 2, line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), pt = (u, v) => ({ p: [u, r.sill + v, 0.1], u, y: r.sill + v, s: u });
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k)), east: line(16, (k) => pt(W, r.h * k)) }; stoneDetail(512); noiseTex(512);
  const M = await mount({ r, t: [1, 0], y0: r.sill, y1: r.sill + r.h, out: () => 0, rim }, rockMat(), ctx.era); await M.userData.load(); return M;
}
