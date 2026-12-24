// Relief I of Tang-e Chogan, S bank: on the left Ahura Mazda on horseback hands Shapur I the ring of kingship, Ahriman under his horse's hooves; under the
// king's horse the dead Gordian III; between them Philip on one knee, both arms held out (AD 244-260). Drawn line by line after nine photos laid flat
// (../reliefs/drawn/, baked with src/lib/relief/). Today the upper half has fallen back to bedded rock; in 270 it stands whole, its lost
// half after relief V, the same scene, and without colour, as no source for paint was found. The rock round it: relief-1-rock.js.
import { Group } from 'three';
import { panel } from './panel.js';
import { RELIEFS } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { light, face, noBounce } from '../reliefs/drawn-stone.js';
import { rock } from './relief-1-rock.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { cliffMat, build as rockMat } from './cliff-material.js';

export const meta = {
  id: 'bishapur/relief-1', name: { fa: 'نقش‌برجستهٔ یکم: تاج‌گیری شاپور یکم', en: 'Relief I: investiture of Shapur I' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/drawn/build.py', size: { w: 9.2, d: 1.2, h: 5.7 },
  sources: ['places/bishapur/NOTES.md#relief-i', 'rel1-wide', 'rel1-gordian', 'rel1-god-horse', 'rel5-front', 'g1-pl11', 'g1-pl12', 'b073', 'b100', 'f160', 'u-map-77'], budget: { tris: 420000 },
};
const DATA = {
  today: { far: () => import('../reliefs/drawn/relief-1-today-far.js'), near: () => import('../reliefs/drawn/relief-1-today-near.js') },
  complete: { far: () => import('../reliefs/drawn/relief-1-complete-far.js'), near: () => import('../reliefs/drawn/relief-1-complete-near.js') },
};
export async function mount(open, mat, era, ctx = {}) {
  const whole = era === 'complete', { r, t, y0 } = open, G = panel(open, null, mat, era), bounce = noBounce(), at = (u, v, d) => { const x = r.w / 2 - u, o = open.out(x) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  const F = loadRelief(DATA[whole ? 'complete' : 'today'], { from: 400, close: 26, place: at, grain: whole ? 0.45 : 0.9, levels: [0.016, 0.034, 0.09], reach: [9, 24], onReady: (R) => {
    light(R.userData.material, bounce, whole); const step = R.userData.update, fit = () => { for (const m of R.children) if (m.visible && m.geometry.attributes.position && !m.geometry.attributes.aDeep) face(m.geometry, at(0, 0, 0), r.n); };   // (the library makes each level when it is first shown)
    R.userData.update = (...a) => { step(...a); fit(); }; fit(); } });
  F.name = 'relief-1-face'; await F.userData.load('far'); G.add(F, await rock(open, whole, bounce)); G.userData = { near: (cam) => F.userData.update(0, 0, cam), load: () => F.userData.load('near'), mats: [{ userData: { bounce } }] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const src = RELIEFS[0], r = { ...src, at: [0, 0], n: [0, -1] }, W = r.w / 2, line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), pt = (u, v) => ({ p: [u, r.sill + v, -r.back], u, y: r.sill + v, s: u });
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k)), east: line(16, (k) => pt(W, r.h * k)) }, G = new Group(), detail = stoneDetail(512), noise = noiseTex(512); G.rotation.y = Math.PI;
  const M = await mount({ r, t: [1, 0], y0: r.sill, y1: r.sill + r.h, out: () => 0, rim }, ctx.era === 'complete' ? cliffMat(detail, noise, true) : rockMat(), ctx.era, { detail, noise }); await M.userData.load(); G.add(M); return G;
}
