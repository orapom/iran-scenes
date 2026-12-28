// The shop of a maleki maker in the 1920s, after the makers of Kazerun themselves (NOTES.md#maleki-makers): the master works at the mouth of the shop
// on a four-legged stool with a cushion, a small low table with his tools before him, a squared stone and a trunk to beat on beside it. Soles come
// tied in pairs from the sole makers, uppers from the women who knit them; what is finished hangs on cords or lies folded, blue soles outwards.
// Six shops, none laid out like another; how the stock was put up is INFERRED from giveh shops elsewhere.
import { viewer, box, shelves, at, turned, basket, ground } from './kit.js';
import { maleki, folded, pair, sole, WHITE, HIDE, INDIGO } from './maleki-shoe.js';
export const meta = {
  id: 'kazerun-bazaar/maleki-shop', name: { fa: 'دکان ملکی‌دوزی', en: 'Shop of a maleki maker' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 2.6, d: 4.4, h: 2.6 }, sources: ['places/kazerun-bazaar/NOTES.md#maleki-makers'], budget: { tris: 45000 },
};
export const variants = 6;
const F = 0.16, WOOD = [0.5, 0.38, 0.27], IRON = [0.16, 0.16, 0.17], any = (r, a) => a[Math.floor(r() * a.length)], coat = (r) => ({ col: any(r, WHITE), hide: any(r, HIDE) });

function stool(B, x, z) {   // four legs, a cushion worn hollow
  const w = B.of('wood'), o = { col: WOOD, ...at(z) }; for (const a of [-1, 1]) for (const b of [-1, 1]) w.bar([x + a * 0.17, F, z + b * 0.17], [x + a * 0.13, F + 0.3, z + b * 0.13], 0.045, o); for (const a of [-1, 1]) { w.bar([x + a * 0.155, F + 0.12, z - 0.155], [x + a * 0.155, F + 0.12, z + 0.155], 0.025, o); }
  w.box(x, F + 0.29, z, 0.34, 0.035, 0.34, o); turned(B, 'cloth', x, F + 0.325, z, [[0.15, 0], [0.185, 0.02], [0.17, 0.05], [0.08, 0.04], [0.002, 0.038]], [0.25, 0.09, 0.07], 14); ground(B, x, z, 0.3, F + 0.006);
}
function moshteh(B, x, y, z) { turned(B, 'metal', x, y, z, [[0.036, 0], [0.038, 0.012], [0.02, 0.05], [0.017, 0.1], [0.026, 0.14], [0.03, 0.158], [0.016, 0.17], [0.002, 0.171]], [0.42, 0.4, 0.36], 12); }   // the steel beater, a bell with a knob
function awl(B, x, y, z, yaw, L = 0.15) { const c = Math.cos(yaw), s = Math.sin(yaw), o = at(z), q = (d) => [x + s * d, y + 0.012, z + c * d]; B.of('wood').bar(q(0), q(0.09), 0.022, { col: [0.55, 0.36, 0.2], ...o }); B.of('metal').bar(q(0.09), q(0.09 + L), 0.005, { col: IRON, ...o }); }
function last(B, x, y, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw), w = B.of('wood'), o = at(z); w.sheet(6, 5, (u, v) => { const d = -0.12 + u * 0.25, a = v * Math.PI, W = 0.034 + 0.011 * Math.sin(u * 5) - 0.035 * u ** 6, h = 0.07 - 0.045 * u; return { p: [x - Math.cos(a) * W * c + d * s, y + Math.sin(a) * h, z + Math.cos(a) * W * s + d * c], uv: [u, v], ...o }; }, { col: [0.62, 0.45, 0.28] }); }
function bench(B, r, x, z, e) {   // the low table before the master; e: which wall he sits by
  const y = F + 0.27, w = B.of('wood'), o = { col: [0.42, 0.31, 0.22], ...at(z) }; w.box(x, y - 0.03, z, 0.5, 0.03, 0.36, { ...o, skip: '' }); for (const a of [-1, 1]) for (const b of [-1, 1]) w.bar([x + a * 0.21, F, z + b * 0.14], [x + a * 0.21, y - 0.03, z + b * 0.14], 0.04, o); ground(B, x, z, 0.34, F + 0.006);
  moshteh(B, x - 0.17 * e, y, z + 0.06); for (let i = 0; i < 4; i++) awl(B, x + 0.02 + i * 0.045, y, z - 0.13 + r() * 0.03, (r() - 0.5) * 0.7, 0.07 + i * 0.025); box(B, 'metal', x + 0.05, y, z + 0.14, 0.2, 0.004, 0.032, IRON, 0.25); box(B, 'wood', x + 0.17, y, z + 0.11, 0.1, 0.02, 0.028, WOOD, 0.25);   // awls, needles, the broad knife
  turned(B, 'paint', x - 0.2 * e, y, z - 0.11, [[0.035, 0], [0.038, 0.012], [0.02, 0.026], [0.002, 0.027]], [0.55, 0.4, 0.13], 9); turned(B, 'cloth', x - 0.08 * e, y, z - 0.1, [[0.012, 0], [0.026, 0.015], [0.026, 0.04], [0.012, 0.055]], [0.72, 0.66, 0.5], 9); maleki(B, x - 0.03, y, z + 0.08, 1.2, { col: WHITE[0], bare: true });   // wax, a ball of thread, the shoe in hand
}
function floor(B, r, e) {   // the beating stone, the trunk, clay and indigo, a jar in the dark at the back, scraps
  box(B, 'stone', -0.42 * e, F, -0.72, 0.27, 0.24, 0.26, [0.9, 0.86, 0.78], 0.2); maleki(B, -0.42 * e, F + 0.24, -0.72, 0.6, { col: WHITE[1], bare: true, flat: 0.5 }); ground(B, -0.42 * e, -0.72, 0.26, F + 0.006);
  turned(B, 'wood', -0.88 * e, F, -1.08, [[0.135, 0], [0.13, 0.05], [0.125, 0.3], [0.13, 0.34], [0.1, 0.345], [0.002, 0.34]], [0.5, 0.4, 0.3], 14); moshteh(B, -0.88 * e, F + 0.343, -1.08);
  for (const [x, z, c] of [[0.28 * e, -1.2, [0.86, 0.84, 0.78]], [0.5 * e, -1.32, INDIGO]]) { turned(B, 'paint', x, F, z, [[0.06, 0], [0.1, 0.05], [0.12, 0.1], [0.11, 0.1], [0.1, 0.075], [0.002, 0.07]], [0.4, 0.2, 0.11], 14); turned(B, 'paint', x, F + 0.076, z, [[0.1, 0], [0.002, 0.004]], c, 12); }
  turned(B, 'paint', 0.86 * e, F, -3.75, [[0.1, 0], [0.2, 0.14], [0.24, 0.32], [0.2, 0.5], [0.1, 0.6], [0.12, 0.66], [0.09, 0.66], [0.08, 0.58]], [0.45, 0.25, 0.14], 16);
  B.of('mat').quad([-1.1, F + 0.008, -0.55], [1.1, F + 0.008, -0.55], [1.1, F + 0.008, -2.5], [-1.1, F + 0.008, -2.5], { col: [0.62, 0.5, 0.33], ...at(-1), uv: [[0, 0], [2.2, 0], [2.2, 2], [0, 2]] });
  for (let i = 0; i < 16; i++) { const z = -0.5 - r() * 1.1; box(B, 'cloth', (r() - 0.5) * 1.7, F + 0.009, z, 0.02 + r() * 0.07, 0.003, 0.015 + r() * 0.03, any(r, [HIDE[0], HIDE[2], WHITE[1], [0.3, 0.33, 0.4]]), r() * 3); }
}
// pairs tied to a cord, one below another, from a peg
function string(B, r, x, z, y1, n, yaw) { const o = at(z), P = B.of('paint'); P.bar([x, y1, z], [x, y1 - n * 0.17 - 0.05, z], 0.007, { col: [0.5, 0.43, 0.3], ...o }); for (let i = 0; i < n; i++) { const k = coat(r), y = y1 - 0.2 - i * 0.17; for (const e of [-1, 1]) maleki(B, x + e * 0.05 * Math.cos(yaw), y, z - e * 0.05 * Math.sin(yaw), yaw + (r() - 0.5) * 0.5, { ...k, pitch: 1.2 + (r() - 0.5) * 0.25 }); } }
function rail(B, r, z, y, xs, n) { B.of('wood').bar([-1.2, y, z], [1.2, y, z], 0.045, { col: WOOD, ...at(z) }); for (const x of xs) string(B, r, x, z, y, n(), (r() - 0.5) * 0.8); }
function stack(B, r, x, y, z, yaw, n) { for (let i = 0; i < n; i++) folded(B, x + (r() - 0.5) * 0.012, y + i * 0.082, z + (r() - 0.5) * 0.02, yaw + (r() - 0.5) * 0.12 + (i % 2 ? Math.PI : 0), coat(r)); }
function soles(B, r, x, z, w, n) { for (let i = 0; i < w; i++) for (let j = 0; j < n - Math.floor(r() * 3); j++) sole(B, x + i * 0.125, F + j * 0.029, z + (r() - 0.5) * 0.02, (r() - 0.5) * 0.1 + (j % 2 ? Math.PI : 0), 2); }
function uppers(B, x, z) { basket(B, x, F, z, 0.27, 0.24, [0.84, 0.81, 0.72], 0.14); }
function niche(B, x, y, w, h) { const o = { col: [0.2, 0.155, 0.105], sky: 0.14, lamp: 0.5 }, z = -4.18; B.of('paint').quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], o); box(B, 'wood', x, y - 0.03, z + 0.09, w + 0.06, 0.03, 0.2, WOOD); }

export function stock(B, r, old, v = 0) {
  const e = v % 2 ? 1 : -1, sh = { col: WOOD, step: 0.17, depth: 0.32 }; floor(B, r, e); stool(B, 0.74 * e, -0.72); bench(B, r, 0.3 * e, -0.42, e); for (let i = 0; i < 3 + (v % 3); i++) last(B, -0.2 * e + i * 0.11, F, -1.5 - (i % 2) * 0.1, 0.3 + i * 0.5);
  maleki(B, 0.47 * e, 0.735, -0.5, 0.5 * e, { ...coat(r), over: v % 3 === 1, bare: true, pitch: 0.15 });   // the shoe in his hands
  for (let i = 0; i < 34; i++) box(B, 'cloth', (r() - 0.5) * 1.7, F + 0.008 + r() * 0.004, -0.3 - r() * 1.9, 0.015 + r() * 0.05, 0.004, 0.04 + r() * 0.13, i % 3 ? [0.62, 0.57, 0.46].map((c) => c * (0.6 + r() * 0.5)) : HIDE[i % 2], r() * 3);   // strips of rag and scraps of hide
  for (let i = 0; i < 12; i++) maleki(B, -0.72 * e + (r() - 0.5) * 0.4, F + Math.floor(i / 5) * 0.055, -1 + (r() - 0.5) * 0.4, r() * 6.28, { ...coat(r), over: r() < 0.4, flat: 0.6 });   // a heap waiting for heels
  if (v === 0) { rail(B, r, -0.06, 2.3, [-1, -0.62, -0.2, 0.24, 0.66, 1.02], () => 2 + Math.floor(r() * 3)); shelves(B, -e, 4, (x, y, z, w, yaw) => stack(B, r, x, y, z, yaw, 1 + Math.floor(r() * 3)), { ...sh, y0: 0.62, dy: 0.44, from: -1.3 }); soles(B, r, 0.5 * e, -2.4, 3, 9); uppers(B, 0.62 * e, -3); }
  if (v === 1) { shelves(B, 0, 5, (x, y, z, w, yaw) => stack(B, r, x, y, z, yaw, 2 + Math.floor(r() * 2)), { ...sh, y0: 0.6, dy: 0.4 }); for (const z of [-1.5, -2.1, -2.7, -3.3]) for (const s of [-1, 1]) string(B, r, s * 1.08, z, 2.25, 4 + Math.floor(r() * 3), s * 1.4); uppers(B, -0.6 * e, -2.9); }
  if (v === 2) { rail(B, r, -1.7, 2.35, [-0.9, -0.5, 0, 0.45, 0.92], () => 3 + Math.floor(r() * 2)); soles(B, r, -0.95, -3.1, 7, 14); uppers(B, 0.55 * e, -2.2); uppers(B, 0.7 * e, -2.75); for (let i = 0; i < 6; i++) pair(B, -0.8 * e + (i % 2) * 0.16, F + 0.012, -1.7 - i * 0.19, e * 1.5 + (r() - 0.5) * 0.4, coat(r)); }
  if (v === 3) { for (const [x, y] of [[-0.75, 0.75], [0, 0.8], [0.75, 0.74], [-0.38, 1.5], [0.4, 1.47]]) { niche(B, x, y, 0.52, 0.52); for (let i = 0; i < 3; i++) stack(B, r, x - 0.15 + i * 0.15, y, -4.02, 0, 2 + Math.floor(r() * 3)); } shelves(B, e, 2, (x, y, z, w, yaw) => pair(B, x, y, z, yaw, coat(r)), { ...sh, step: 0.26, y0: 1.2, dy: 0.5, from: -1.4 }); rail(B, r, -0.06, 2.28, [-1.02, -0.8, 0.82, 1.04], () => 5); }
  if (v === 4) { for (const x of [-0.9, -0.55, 0.5, 0.88]) for (let i = 0; i < 2; i++) string(B, r, x, -2 - i, 2.4, 3 + Math.floor(r() * 3), r()); soles(B, r, -0.9 * e, -2.1, 2, 16); for (let i = 0; i < 5; i++) box(B, 'cloth', -0.5 * e, F + i * 0.014, -3.5 + r() * 0.06, 0.9, 0.013, 0.6, HIDE[i % 3].map((c) => c * 1.1), (r() - 0.5) * 0.4); shelves(B, 0, 2, (x, y, z, w, yaw) => { if (r() > 0.3) stack(B, r, x, y, z, yaw, 1 + Math.floor(r() * 4)); }, { ...sh, y0: 1.3, dy: 0.5 }); }
  if (v === 5) { box(B, 'wood', -0.68 * e, F, -2.7, 0.62, 0.5, 1.05, [0.36, 0.25, 0.17]); for (const z of [-2.35, -3.05]) box(B, 'metal', -0.68 * e, F + 0.2, z, 0.63, 0.05, 0.06, IRON); stack(B, r, -0.68 * e, F + 0.5, -2.5, 1.2, 4); stack(B, r, -0.62 * e, F + 0.5, -2.9, 1.7, 2); shelves(B, e, 3, (x, y, z, w, yaw) => { if (r() > 0.45) folded(B, x, y, z, yaw, coat(r)); }, { ...sh, y0: 0.9, dy: 0.45, from: -1.4 }); string(B, r, -1 * e, -0.05, 2.3, 6, 0.4); string(B, r, -0.72 * e, -0.05, 2.3, 3, -0.4); }
  if (v === 0 || v === 2 || v === 5) for (const [x, y, w, h] of [[-0.78, 0.7, 0.5, 0.62], [0, 0.66, 0.56, 0.7], [0.78, 0.72, 0.5, 0.6], [-0.4, 1.62, 0.46, 0.44], [0.42, 1.6, 0.46, 0.46]]) {   // niches in the mud plaster of the back wall (a maker's shop at Dehaqan)
    niche(B, x, y, w, h); if (r() < 0.12) continue; const n = Math.floor(w / 0.15); for (let i = 0; i < n; i++) if (r() > 0.15) stack(B, r, x - w / 2 + (i + 0.5) * w / n, y, -4.04, (r() - 0.5) * 0.2, 1 + Math.floor(r() * 4)); }
  if (v % 2 === 0) for (let i = 0; i < 5; i++) string(B, r, e * 1.12, -1.4 - i * 0.5, 2.3 - (i % 2) * 0.12, 3 + Math.floor(r() * 4), e * 1.45);
  // a few pairs laid out on the ledge for those who pass
  box(B, 'wood', -0.55 * e, 0, 0.26, 1.15, 0.36 + 0.04 * (v % 3), 0.42, [0.5, 0.4, 0.31]); const y = 0.36 + 0.04 * (v % 3); for (let i = 0; i < 4 + (v % 3); i++) (i + v) % 3 ? pair(B, -0.95 * e + i * 0.17 * e, y, 0.26 + (r() - 0.5) * 0.05, (r() - 0.5) * 0.3, coat(r)) : stack(B, r, -0.95 * e + i * 0.17 * e, y, 0.25, 0.1, 2);
}
export const build = viewer((B, r) => stock(B, r, true, 0));
