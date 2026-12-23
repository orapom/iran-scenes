// Relief II of Tang-e Chogan, S bank: Shapur I on horseback, a fallen emperor under the horse, one kneeling before it, one held by the wrist
// behind; two courtiers and a winged child with a diadem; two rows of riders on the left, five fields of men on foot on the right.
// Modelled by script in metres from photos flattened onto the panel (../reliefs/sculpt/: figures, then the damage of today); in the year
// 270 the same carving whole, without colour, as no source for paint was found. Its panel's rim comes from panel.js, the brow and shelf from relief-2-rock.js.
import { Group } from 'three';
import { panel } from './panel.js';
import { RELIEFS } from './plan.js';
import { unpack, carved } from '../reliefs/relief-mesh.js';
import { rock } from './relief-2-rock.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { cliffMat, build as rockMat } from './cliff-material.js';

export const meta = {
  id: 'bishapur/relief-2', name: { fa: 'نقش‌برجستهٔ دوم: پیروزی شاپور یکم بر رومیان', en: 'Relief II: triumph of Shapur I' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/sculpt/build.py', size: { w: 12.46, d: 1, h: 4.52 },
  sources: ['places/bishapur/NOTES.md#relief-ii', 'r01-r13', 'b083', 'b091', 'b095', 'b038', 'f159', 'f163'], budget: { tris: 470000 },
};
const DATA = {};
// fetches and unpacks the carving of a state; to be awaited before mount()
export async function ready(era, pause) { const k = era === 'complete' ? 'complete' : 'today'; return (DATA[k] ??= (k === 'complete' ? import('../reliefs/relief-2-complete.js') : import('../reliefs/relief-2-today.js')).then((D) => unpack(D, pause))); }
export async function mount(open, mat, era, ctx = {}, pause) {
  const D = await ready(era, pause), whole = era === 'complete', { r, t, y0 } = open, G = panel(open, null, mat, era), at = (u, v, d) => { const x = r.w / 2 - u, o = open.out(x) + d; return [r.at[0] + t[0] * x + r.n[0] * o, y0 + v, r.at[1] + t[1] * x + r.n[1] * o]; };
  const F = carved(D, { w: r.w, h: r.h, place: at, T: [-t[0], 0, -t[1]], N: [r.n[0], 0, r.n[1]], detail: ctx.detail, noise: ctx.noise, whole, name: 'relief-2' }); G.add(F, rock(open, ctx.rawRock || mat, whole)); G.userData = { near: F.userData.near, mats: [F.userData.mat] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const src = RELIEFS[1], r = { ...src, at: [0, 0], n: [0, -1] }, out = (u) => -r.hollow * (1 - (u / (r.w / 2)) ** 2), line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), W = r.w / 2, pt = (u, v) => ({ p: [u, r.sill + v, -r.back], u, y: r.sill + v, s: u });
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k)), east: line(16, (k) => pt(W, r.h * k)) }, G = new Group(), detail = stoneDetail(512), noise = noiseTex(512); G.rotation.y = Math.PI;
  G.add(await mount({ r, t: [1, 0], y0: r.sill, y1: r.sill + r.h, out, rim }, ctx.era === 'complete' ? cliffMat(detail, noise, true) : rockMat(), ctx.era, { detail, noise })); return G;
}
