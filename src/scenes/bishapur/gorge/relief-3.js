// Relief III of Tang-e Chogan, N bank: Shapur I's great triumph on a hollow face, in five rows. Left, one behind another, some seventy
// horsemen; right, men with tribute, a led horse, an elephant, lions and a chariot; in the middle the king on horseback, Valerian held by the wrist,
// one emperor under the hooves, one on his knee. Modelled by script in metres, each figure at its place on photos unrolled from the hollow
// (../reliefs/sculpt/: small.py, left3.py, right3.py, king3.py; damage3.py for today). In 270 the same carving whole, with the ledge and the
// riders of the fifth row that the water channel cut away; without colour, as no source for paint was found. Rock round it: relief-3-rock.js.
import { Group } from 'three';
import { panel } from './panel.js';
import { RELIEFS, hollowAt } from './plan.js';
import { unpack, carved } from '../reliefs/relief-mesh.js';
import { rock } from './relief-3-rock.js';
import { stoneDetail, noiseTex } from '../tex.js';
import { cliffMat, build as rockMat } from './cliff-material.js';

export const meta = {
  id: 'bishapur/relief-3', name: { fa: 'نقش‌برجستهٔ سوم: پیروزی شاپور یکم در پنج ردیف', en: 'Relief III: triumph of Shapur I, five rows' },
  kind: 'relief', place: 'bishapur', made: 'code', generator: 'src/scenes/bishapur/reliefs/sculpt/build3.py', size: { w: 9.2, d: 2.2, h: 7.3 },
  sources: ['places/bishapur/NOTES.md#relief-iii', 'w01-w14', 't01-t09', 'b120', 'b130', 'f150', 'f164'], budget: { tris: 600000 },
};
const DATA = {};
export async function ready(era, pause) { const k = era === 'complete' ? 'complete' : 'today'; return (DATA[k] ??= (k === 'complete' ? import('../reliefs/relief-3-complete.js') : import('../reliefs/relief-3-today.js')).then((D) => unpack(D, pause))); }
// the way along the hollow: share of its unrolled length -> metres from the chord's middle, and the direction there
const way = (r) => {
  const n = 400, X = [], S = [0]; for (let i = 0; i <= n; i++) { X.push([-r.w / 2 + r.w * i / n, hollowAt(r, -r.w / 2 + r.w * i / n)]); if (i) S.push(S[i - 1] + Math.hypot(X[i][0] - X[i - 1][0], X[i][1] - X[i - 1][1])); }
  return { length: S[n], at(a) { const s = Math.min(1, Math.max(0, a)) * S[n]; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; S[m] <= s ? lo = m : hi = m; } const k = (s - S[lo]) / (S[hi] - S[lo]), i0 = Math.max(0, lo - 3), i1 = Math.min(n, hi + 3), dx = X[i1][0] - X[i0][0], dy = X[i1][1] - X[i0][1], l = Math.hypot(dx, dy); return { x: X[lo][0] + (X[hi][0] - X[lo][0]) * k, z: X[lo][1] + (X[hi][1] - X[lo][1]) * k, tx: dx / l, tz: dy / l }; } };
};
export async function mount(open, mat, era, ctx = {}, pause) {
  const D = await ready(era, pause), whole = era === 'complete', { r, t, y0, plane } = open, W = way(r), L = W.length, G = panel({ ...open, rim: { bottom: open.rim.bottom } }, null, mat, era), memo = new Map(), q = (a) => { let v = memo.get(a); if (!v) memo.set(a, v = W.at(a)); return v; };
  const world = (x, o) => [r.at[0] + t[0] * x + r.n[0] * o, r.at[1] + t[1] * x + r.n[1] * o];
  const place = (u, v, d) => { const c = q(u / L), x = c.x - c.tz * d, o = plane + c.z + c.tx * d + open.lean * (v - r.h / 2), p = world(x, o); return [p[0], y0 + v, p[1]]; };
  const turn = (a) => { const c = q(a); return [t[0] * c.tx + r.n[0] * c.tz, t[1] * c.tx + r.n[1] * c.tz]; };
  const F = carved(D, { w: L, h: r.h, place, turn, T: [t[0], 0, t[1]], N: [r.n[0], 0, r.n[1]], detail: ctx.detail, noise: ctx.noise, whole, name: 'relief-3' }); G.add(F, rock(open, ctx.rawRock || mat, whole)); G.userData = { near: F.userData.near, mats: [F.userData.mat] }; return G;
}
// by itself, for the part viewer
export async function build(ctx = {}) {
  const r = { ...RELIEFS[2], at: [0, 0], n: [0, 1] }, W = r.w / 2, out = (u) => hollowAt(r, u), line = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), pt = (u, v, e = 0) => ({ p: [u + e, r.sill + v, r.back], u, y: r.sill + v, s: u + e }), detail = stoneDetail(512), noise = noiseTex(512);
  const rim = { bottom: line(30, (k) => pt(-W + r.w * k, 0)), top: line(30, (k) => pt(-W + r.w * k, r.h)), west: line(16, (k) => pt(-W, r.h * k, -r.wide[0])), east: line(16, (k) => pt(W, r.h * k, r.wide[1])) };
  return mount({ r, t: [1, 0], plane: 0, lean: r.lean, y0: r.sill, y1: r.sill + r.h, out, rim }, ctx.era === 'complete' ? cliffMat(detail, noise, true) : rockMat(), ctx.era, { detail, noise });
}
