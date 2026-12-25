// Relief II of Tang-e Chogan, S bank: Shapur I on horseback, a fallen emperor under the horse, one kneeling before it, one held by the wrist
// behind; two courtiers and a winged child with a diadem; two rows of riders on the left, five fields of men on foot on the right.
// Today's face is not modelled by eye: it was measured in eighteen visitors' photos, a height every 4 mm (../reliefs/measured/, survey/README.md); its colours are
// laid on by hand after the photos. The year 270 is a carving of our own, whole (relief-2-whole.js; NOTES.md "Relief II").
import { Group } from 'three';
import { RELIEFS } from './plan.js';
import { loadRelief } from '../../../lib/relief/relief.js';
import { light, face, noBounce } from '../reliefs/drawn-stone.js';
import { rock } from './relief-2-rock.js';
import { whole as entire } from './relief-2-whole.js';
import { groundY } from '../site.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { cliffMat, build as rockMat } from './cliff-material.js';

export const meta = {
  id: 'bishapur/relief-2', name: { fa: 'نقش‌برجستهٔ دوم: پیروزی شاپور یکم بر رومیان', en: 'Relief II: triumph of Shapur I' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/measured/build.py', size: { w: 12.46, d: 0.25, h: 4.52 },
  sources: ['places/bishapur/NOTES.md#relief-ii', 'rel2-hk39', 'rel2-hk40', 'rel2-hk41', 'rel2-hk42', 'rel2-hk43', 'rel2-aj3', 'rel2-aj6', 'rel2-aj9', 'rel2-cc0', 'rel2-ar', 'b083', 'b091', 'f163'], budget: { tris: 560000 },
};
const DATA = {
  today: { far: () => import('../reliefs/measured/relief-2-today-far.js'), near: () => import('../reliefs/measured/relief-2-today-near.js') },
};
export async function mount(open, mat, era, ctx = {}) {
  const whole = era === 'complete', { r, t, y0 } = open, G = new Group(), bounce = noBounce();
  G.name = 'relief-2';   // (no rim of its own: the measured rock closes on the face all round)
  const at = (u, v, d) => { const x = r.w / 2 - u, o = open.out(Math.max(-r.w / 2, Math.min(r.w / 2, x))) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  if (whole) { const F = await entire(r, at, [-t[0], -t[1]], ctx); G.add(F, await rock({ at, right: [-t[0], -t[1]], out: r.n }, bounce, -r.sill, open.base != null ? (x, z) => groundY(x, z) - y0 : null)); G.userData = { near: F.userData.near, load: async () => {}, mats: [F.userData.mat, { userData: { bounce } }] }; return G; }
  const F = loadRelief(DATA.today, { from: 400, close: 26, place: at, grain: 0.25, levels: [0.014, 0.034, 0.09], reach: [9, 24], inset: false, onReady: (R) => {
    light(R.userData.material, bounce, false, -1, 2.5, 2.2); const step = R.userData.update;
    const fit = () => { for (const m of R.children) if (m.visible && m.geometry.attributes.position && !m.geometry.attributes.aDeep) face(m.geometry, at(0, 0, 0), r.n); };
    R.userData.update = (...a) => { step(...a); fit(); }; fit(); } });
  F.name = 'relief-2-face'; await F.userData.load('far'); G.add(F, await rock({ at, right: [-t[0], -t[1]], out: r.n }, bounce, -r.sill, open.base != null ? (x, z) => groundY(x, z) - y0 : null));
  G.userData = { near: (cam) => F.userData.update(0, 0, cam), load: () => F.userData.load('near'), mats: [{ userData: { bounce } }] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const src = RELIEFS[1], r = { ...src, at: [0, 0], n: [0, -1] }, out = (u) => -r.hollow * (1 - (u / (r.w / 2)) ** 2);
  const G = new Group(), detail = stoneDetail(512), noise = noiseTex(512); G.rotation.y = Math.PI;
  G.add(await mount({ r, t: [1, 0], y0: r.sill, y1: r.sill + r.h, out }, ctx.era === 'complete' ? cliffMat(detail, noise, true) : rockMat(), ctx.era, { detail, noise })); await G.children[0].userData.load(); return G;
}
