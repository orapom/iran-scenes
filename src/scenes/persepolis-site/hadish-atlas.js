// The relief atlas of the Hadish and the palaces G and H (part 6): the carved faces the Tachara's atlas does not have, at true size in one height texture,
// 16 x 8 m at 256 texels a metre, made the same way (tachara-atlas.js, hundred-atlas.js): figures sculpted in the shared relief workers when a visitor first comes
// near and stamped in, ornament drawn here. The stairs' servants, rosettes, palmettes and the triangles' lion and bull are read from the Tachara's atlas.
//   king    the hall's doorways: the king with staff and flower under the parasol, the towel-bearer behind (2.05 x 3.5 m)
//   guards  the guardrooms' doorways; atten the inner rooms' two attendants, bottle and towel, censer and pail
//   serv    the hall windows' three servants; ibex the southern windows' servant and the man leading an ibex
//   westF   the western stair's front, 8.4 m: guards facing three framed panels, a rosette border, over it the winged symbol between sphinxes and palmettes
//   eastC   the eastern stair's middle: two pairs of guards at the framed panel; lion  the lion on the bull either side of it; eastL the panel beside the lower flights
//   row     guards in file (the eastern stair's sides); gfac the front of palace G, its stones now at palace H; trib tribute-bearers from the older front
// Every text is left plain: a smooth panel in its frame.
import { DataTexture, RGFormat, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, ClampToEdgeWrapping, DataUtils } from 'three';
import { sculptHeight } from './apadana-sculpt.js';
import { atlasJob } from './atlas-worker.js';
import { personSolids, beastSolids } from './apadana-figures.js';
import { FIG } from './tachara-figures.js';
import { rnd, vn } from './tachara-geo.js';
import { Paint, paintStamps, wingedInk, parasol, BLANK } from './relief-paint.js';
import { ReliefPanel, PANEL as TP } from './tachara-atlas.js';

export const MX = 16, MY = 8, PPM = 256, HS = 8;
const W = MX * PPM, H = MY * PPM;
export const PANEL = {   // metres: [left, foot line (from the top), width, height]; the figures look toward +x
  westF: [0.02, 3.26, 8.4, 3.2], king: [8.5, 3.55, 2.05, 3.5], guards: [10.6, 3.45, 1.4, 3.4], atten: [12.05, 3.05, 1.4, 3.0], serv: [13.5, 1.5, 1.6, 1.46], ibex: [13.5, 3.0, 1.6, 1.46],
  eastC: [0.02, 5.9, 4.12, 2.56], lion: [4.2, 5.4, 2.0, 2.0], eastL: [6.3, 4.85, 2.12, 1.25], row: [8.5, 4.85, 4.5, 1.25], gfac: [4.2, 7.3, 4.2, 1.7], glion: [8.5, 6.6, 3.0, 1.7], trib: [0.02, 7.3, 4.1, 1.2],
};
const cap = (a, b, ra, rb, h, k = 0.004) => ({ t: 'cap', a, b, ra, rb, h, rd: Math.max(ra, rb) * 0.95, wf: 0.45, k }), ell = (c, r, h, k = 0.004) => ({ t: 'ell', c, r, h, rd: Math.min(r[0], r[1]) * 0.85, wf: 0.45, k });
const poly = (p, h, rd = 0.03, k = 0.003) => ({ t: 'poly', poly: p, h, rd, wf: 0.5, k }), seg = (a, b, w, h) => ({ t: 'seg', a, b, w, h }), ring = (c, R, w, h) => ({ t: 'ring', c, R, w, h });
// the winged symbol with the bearded figure rising from its ring (metres: 3.1 wide, 1.32 high; photographs), looking to +x
function winged() {
  const L = [], S = [];
  L.push(ell([0, 0.62], [0.17, 0.17], 0.034, 0.01)); S.push(ring([0, 0.62], 0.12, 0.016, -0.007), ring([0, 0.62], 0.075, 0.006, 0.004));
  for (const d of [-1, 1]) {
    L.push(poly([[d * 0.14, 0.74], [d * 1.0, 0.83], [d * 1.5, 0.82], [d * 1.54, 0.72], [d * 1.36, 0.6], [d * 0.9, 0.52], [d * 0.15, 0.5]], 0.03, 0.02));
    for (const [y0, y1, r] of [[0.69, 0.74, 1.46], [0.61, 0.655, 1.36]]) S.push(seg([d * 0.16, y0], [d * r, y1], 0.008, -0.009));
    for (let i = 0; i < 17; i++) { const x = 0.2 + i * 0.075; S.push(seg([d * x, 0.6 + x * 0.03], [d * (x + 0.012), 0.515 + Math.max(0, x - 0.9) * 0.14], 0.005, -0.008), seg([d * (x + 0.03), 0.69 + x * 0.034], [d * (x + 0.035), 0.625 + x * 0.03], 0.0045, -0.007)); }
    // the ribbons with their split ends
    L.push(cap([d * 0.13, 0.47], [d * 0.32, 0.3], 0.02, 0.016, 0.022), cap([d * 0.32, 0.3], [d * 0.38, 0.13], 0.016, 0.012, 0.022), cap([d * 0.36, 0.18], [d * 0.45, 0.1], 0.012, 0.007, 0.02), cap([d * 0.37, 0.16], [d * 0.32, 0.08], 0.011, 0.007, 0.02));
  }
  L.push(poly([[-0.13, 0.47], [0.13, 0.47], [0.27, 0.1], [0.12, 0.03], [-0.12, 0.03], [-0.27, 0.1]], 0.028, 0.018));   // the tail
  for (let i = 0; i < 9; i++) S.push(seg([-0.11 + i * 0.0275, 0.45], [-0.23 + i * 0.0575, 0.06], 0.005, -0.008)); for (const y of [0.34, 0.22]) S.push(seg([-0.2, y], [0.2, y], 0.006, -0.008));
  const B = ([x, y]) => [x * 1.42, 0.72 + (y - 0.74) * 1.42], bp = (P, h, rd) => poly(P.map(B), h, rd), bc = (p, q, r0, r1, h) => cap(B(p), B(q), r0 * 1.42, r1 * 1.42, h);   // the bearded figure, drawn at 1 : 1.42
  L.push(bp([[-0.1, 0.74], [0.1, 0.74], [0.12, 0.92], [0.08, 1.03], [-0.07, 1.03], [-0.13, 0.9]], 0.05, 0.03), bc([0.02, 0.95], [0.2, 0.93], 0.042, 0.03, 0.058), bc([0.2, 0.93], [0.24, 1.0], 0.026, 0.018, 0.06), bc([0.0, 0.86], [0.17, 0.83], 0.038, 0.026, 0.06));
  S.push(ring(B([0.245, 0.835]), 0.075, 0.016, 0.05)); for (let i = 0; i < 6; i++) S.push(seg(B([-0.09 + i * 0.03, 0.9]), B([-0.075 + i * 0.03, 0.76]), 0.006, -0.008));
  L.push(ell(B([0.02, 1.13]), [0.105, 0.125], 0.054, 0.006), bp([[0.0, 1.12], [0.1, 1.12], [0.115, 0.99], [0.04, 0.95]], 0.058, 0.02), ell(B([-0.065, 1.07]), [0.07, 0.08], 0.055), bp([[-0.07, 1.18], [0.085, 1.18], [0.105, 1.31], [-0.085, 1.31]], 0.058, 0.014), bc([0.09, 1.13], [0.112, 1.115], 0.014, 0.012, 0.054));
  S.push(ring(B([0.06, 1.145]), 0.017, 0.006, -0.009), seg(B([-0.07, 1.195]), B([0.09, 1.195]), 0.009, -0.01), seg(B([0.06, 1.085]), B([0.11, 1.085]), 0.006, -0.009)); for (let i = 0; i < 6; i++) S.push(seg(B([-0.06 + i * 0.026, 1.215]), B([-0.068 + i * 0.031, 1.3]), 0.006, -0.008)); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) S.push(ring(B([0.04 + i * 0.024, 1.07 - j * 0.02]), 0.011, 0.004, -0.006));
  return { L, S, inkAt: wingedInk(0.72, 1.3), box: [-1.58, 0, 1.58, 1.56] };
}
// the lion that has thrown itself on the falling bull, seen from the front face and mane, folded into a tall panel (metres, 1.9 x 1.6; the eastern stair, palace G's end)
function lionFold() {
  const L = [], S = [], B = 0.026, N = 0.04;
  L.push(poly([[0.9, 0.12], [1.55, 0.2], [1.82, 0.5], [1.86, 0.95], [1.7, 1.25], [1.45, 1.1], [1.3, 0.72], [0.85, 0.5]], B, 0.09), ell([1.62, 0.62], [0.2, 0.28], N, 0.012), cap([1.62, 0.95], [1.5, 1.36], 0.19, 0.12, N, 0.03), cap([1.5, 1.38], [1.22, 1.3], 0.11, 0.06, 0.044, 0.012), cap([1.56, 1.46], [1.68, 1.56], 0.026, 0.012, 0.036), cap([1.48, 1.48], [1.42, 1.58], 0.03, 0.012, 0.034));
  L.push(cap([1.7, 0.42], [1.4, 0.2], 0.09, 0.055, N), cap([1.4, 0.2], [1.62, 0.09], 0.05, 0.04, N), ell([1.7, 0.07], [0.08, 0.045], N), cap([1.05, 0.25], [0.75, 0.12], 0.08, 0.05, 0.026));
  S.push(ring([1.4, 1.38], 0.022, 0.007, -0.008), seg([1.17, 1.27], [1.27, 1.25], 0.006, -0.008)); for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) S.push(ring([1.5 + j * 0.05 + i * 0.018, 1.22 - i * 0.065 + j * 0.01], 0.019, 0.006, -0.007));
  for (const p of L) p.ink = 'ox';
  L.push(poly([[0.05, 0.3], [0.1, 0.72], [0.35, 0.98], [0.75, 1.02], [1.1, 0.9], [1.15, 0.6], [0.8, 0.45], [0.45, 0.42], [0.35, 0.22]], 0.05, 0.1), ell([0.24, 0.48], [0.21, 0.24], 0.056, 0.012), ell([0.98, 0.72], [0.27, 0.27], 0.066, 0.014), ell([1.0, 0.7], [0.15, 0.17], 0.09, 0.012), ell([0.86, 0.93], [0.045, 0.05], 0.094), ell([1.13, 0.93], [0.045, 0.05], 0.094), ell([1.0, 0.6], [0.08, 0.06], 0.105), ell([0.93, 0.68], [0.05, 0.045], 0.1), ell([1.08, 0.68], [0.05, 0.045], 0.1), cap([1.005, 0.82], [1.005, 0.66], 0.032, 0.04, 0.104, 0.004));
  L.push(cap([0.25, 0.3], [0.5, 0.18], 0.09, 0.055, 0.042), cap([0.5, 0.18], [0.32, 0.07], 0.05, 0.04, 0.042), ell([0.4, 0.055], [0.11, 0.045], 0.044), cap([1.15, 0.5], [1.36, 0.42], 0.07, 0.055, 0.085), ell([1.42, 0.42], [0.075, 0.055], 0.088), cap([1.15, 0.85], [1.4, 0.95], 0.065, 0.05, 0.085), ell([1.46, 0.96], [0.07, 0.055], 0.088), cap([0.08, 0.35], [0.02, 0.1], 0.03, 0.025, 0.03));
  for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) { const a = i * 0.2856 + r * 0.14, q = 0.16 + r * 0.045; S.push(seg([1 + Math.cos(a) * q, 0.71 + Math.sin(a) * q], [1 + Math.cos(a + 0.14) * (q + 0.05), 0.71 + Math.sin(a + 0.14) * (q + 0.05)], 0.012, -0.012)); }
  S.push(ring([0.94, 0.75], 0.022, 0.007, -0.007), ring([1.07, 0.75], 0.022, 0.007, -0.007), seg([1.005, 0.76], [1.005, 0.63], 0.012, -0.004), seg([0.95, 0.575], [1.06, 0.575], 0.008, -0.009), seg([0.45, 0.94], [0.5, 0.5], 0.009, -0.006)); for (let i = 0; i < 5; i++) S.push(seg([0.55 + i * 0.05, 0.92], [0.58 + i * 0.05, 0.56], 0.007, -0.005));
  for (const [x, y] of [[1.42, 0.42], [1.46, 0.96], [0.4, 0.055]]) for (let i = 0; i < 3; i++) S.push(seg([x + 0.01, y - 0.026 + i * 0.026], [x + 0.07, y - 0.03 + i * 0.026], 0.005, -0.008));
  return { L, S, ink: 'beast', box: [-0.04, 0, 1.92, 1.62] };
}
// an ibex led by the horn: the friezes' ram on longer legs, great ribbed horns swept back (0.92 = 1)
function ibex() {
  const s = beastSolids('bull'), L = [...s.L], S = [...s.S];
  for (let i = 0; i < 8; i++) { const a = 0.5 + i * 0.26, b = a + 0.26, P = (t) => [0.16 + Math.cos(t) * 0.17, 0.62 + Math.sin(t) * 0.2]; L.push(cap(P(a), P(b), 0.02 - i * 0.0014, 0.0186 - i * 0.0014, 0.024, 0.001)); S.push(seg(P(a), [P(a)[0] * 1.02, P(a)[1] + 0.012], 0.004, -0.004)); }
  return { ...s, L, S, box: [s.box[0], s.box[1], s.box[2], Math.max(s.box[3], 0.86)] };
}
const HOLD = ['bowl', 'jar', 'cloth', 'cub'], shallow = (s, k) => ({ ...s, L: s.L.map((p) => ({ ...p, h: p.h * k })), S: s.S.map((p) => ({ ...p, h: p.h * k })) }), SOL = {   // the sculptor reads heights up to 34 mm: deeper carvings go in shallow and are deepened when stamped
  winged: () => shallow(winged(), 0.5), lionFold: () => shallow(lionFold(), 0.3), ibex, pers: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear' }), pers2: () => personSolids({ hat: 'fluted', dress: 'robe', hold: 'spear', v: 1 }),
  medeR: () => personSolids({ hat: 'cap', dress: 'tunic', hold: 'staff', quiver: false }), curlyR: () => personSolids({ hat: 'bare', dress: 'long', hold: 'cloth' }), curlyT: () => personSolids({ hat: 'curly', dress: 'dhoti', hold: 'jar' }), curlyU: () => personSolids({ hat: 'curly', dress: 'dhoti', hold: 'tusk' }), ram: () => beastSolids('ram'),
};
for (let i = 0; i < 4; i++) { SOL['sP' + i] = () => personSolids({ hat: i % 2 ? 'hood' : 'fillet', dress: 'robe', hold: HOLD[i], v: i % 2 }); SOL['sM' + i] = () => personSolids({ hat: 'cap', dress: 'tunic', hold: HOLD[i], v: i % 2 }); }
const solids = (f) => (SOL[f] || FIG[f])();
const STAMPS = (() => {
  const T = [], at = (p, f, x, y, d, s, g = 1) => T.push({ f, x: PANEL[p][0] + x, foot: PANEL[p][1] - y, d, s, p, g });
  at('king', 'whisk', 0.34, 0.04, 1, 2.0); at('king', 'attendant', 0.72, 0.02, 1, 2.05); at('king', 'king', 1.3, 0.0, 1, 2.62);
  at('guards', 'shieldGuard', 0.86, 0.02, 1, 2.5); at('guards', 'guard', 0.3, 0.02, 1, 2.5); at('atten', 'bottle', 0.95, 0.02, 1, 2.2); at('atten', 'censer', 0.38, 0.02, 1, 2.2);
  at('serv', 'sP0', 1.25, 0.03, 1, 1.38); at('serv', 'sM1', 0.8, 0.03, 1, 1.38); at('serv', 'sP2', 0.34, 0.03, 1, 1.38); at('ibex', 'sP1', 1.3, 0.03, 1, 1.38); at('ibex', 'ibex', 0.82, 0.03, 1, 1.35); at('ibex', 'sM3', 0.3, 0.03, 1, 1.38);
  // the western front: four guards each side between the end panels and the middle one
  for (let i = 0; i < 5; i++) { at('westF', 'guard' + 'acbda'[i], 1.22 + i * 0.52, 0.17, 1, 1.72); at('westF', 'guard' + 'bdacb'[i], 7.18 - i * 0.52, 0.17, -1, 1.72); }
  at('westF', 'winged', 4.2, 2.17, 1, 0.56, 1.9); at('westF', 'sphinx', 2.62, 2.2, 1, 1.12); at('westF', 'sphinx', 5.78, 2.2, -1, 1.12);
  for (let i = 0; i < 2; i++) { at('eastC', 'pers', 0.5 + i * 0.62, 0.16, 1, 2.0); at('eastC', 'pers', 3.62 - i * 0.62, 0.16, -1, 2.0); }
  at('lion', 'lionFold', 0.03, 0.1, 1, 1.0, 2.6); at('glion', 'lionBull', 0.2, 0.06, 1, 0.62); at('eastL', 'pers', 0.42, 0.06, 1, 1.2); at('eastL', 'pers2', 0.86, 0.06, 1, 1.2);
  for (let i = 0; i < 8; i++) at('row', 'guard' + 'cadbacbd'[i], 0.4 + i * 0.525, 0.06, 1, 1.18); for (let i = 0; i < 6; i++) at('gfac', 'guard' + 'bacdab'[i], 0.35 + i * 0.7, 0.05, 1, 1.7);
  for (let i = 0; i < 4; i++) at('trib', i < 2 ? 'curlyT' : 'curlyU', 0.25 + i * 0.36, 0.04, 1, 1.12); at('trib', 'medeR', 1.85, 0.04, 1, 1.16); for (let i = 0; i < 2; i++) at('trib', 'curlyR', 2.95 + i * 0.75, 0.04, 1, 1.14); at('trib', 'ram', 2.5, 0.04, 1, 0.95); at('trib', 'ram', 3.32, 0.04, 1, 0.95);
  return T;
})();
// the fronts' ground as built: blue as on the Apadana's and the Tachara's stairs, thinner, for here nothing is reported; the doorways' ground bare stone (NOTES.md)
const GROUND = { westF: 0.8, eastC: 0.8, lion: 0.8, eastL: 0.8, row: 0.8, gfac: 0.7, glion: 0.7, trib: 0.7 };
const ATL = {}, RES = 0.6;
export function hadishAtlas(era = 'today') {
  if (ATL[era]) return ATL[era];
  const C = era === 'complete', D = new Uint16Array(W * H * 2), tex = new DataTexture(D, W, H, RGFormat, HalfFloatType);
  tex.wrapS = tex.wrapT = ClampToEdgeWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 8;
  const A = ATL[era] = { tex, MX, MY, HS, era, ready: false, started: false, paint: C ? new Paint(MX, MY, { ground: ['blue', 0] }) : null };
  A.start = async () => {
    if (A.started) return; A.started = true; performance.mark('reliefs-hadish-start'); if (await atlasJob('hadish', [era], A)) { A.ready = true; performance.mark('reliefs-hadish-ready'); return; }
    const F = new Float32Array(W * H), Q = new Uint8Array(W * H), LUT = new Uint16Array(4097); for (let i = 0; i < 4097; i++) LUT[i] = DataUtils.toHalfFloat(i / 4096);
    const rest = () => new Promise((r) => setTimeout(r, 0)), maps = new Map(), keys = [...new Set(STAMPS.map((t) => t.f + ':' + t.s))];
    const O = A.paint?.begin(); if (O) for (const [p, k] of Object.entries(GROUND)) { const [x, f, w, h] = PANEL[p]; O.ground(x, x + w, Math.max(0, f - h), f, 'blue', k); }
    drawn(F, O); await rest();
    await Promise.all(keys.map(async (k) => { const [f, s] = k.split(':'); maps.set(k, await sculptHeight(solids(f), 1 / (PPM * RES * s), 'hadish')); })); performance.mark('reliefs-hadish-heights');
    let n = 0; for (const t of STAMPS) { stamp(F, maps.get(t.f + ':' + t.s), t); if (++n % 10 === 0) await rest(); }
    for (const p in PANEL) { const [x, f, w, h] = PANEL[p], a = Math.round(x * PPM), e = Math.round((x + w) * PPM); for (let y = Math.max(0, (f - h) * PPM | 0); y < f * PPM; y++) for (let i = 0; i < 8; i++) { F[y * W + a + i] *= i / 8; F[y * W + e - 1 - i] *= i / 8; } }
    if (O) { await paintStamps(O, STAMPS, solids, PANEL); O.done(); } if (!C) losses(F, Q); await rest();
    for (let y0 = 0; y0 < H; y0 += 256) { for (let y = y0; y < Math.min(H, y0 + 256); y++) { const r = (H - 1 - y) * W; for (let x = 0; x < W; x++) { const i = y * W + x, k = (r + x) * 2; D[k] = LUT[Math.min(4096, F[i] * HS * 4096 | 0)]; D[k + 1] = LUT[Q[i] << 4]; } } await rest(); }
    tex.needsUpdate = true; A.ready = true; performance.mark('reliefs-hadish-ready');
  };
  return A;
}
function stamp(F, m, t) {
  const [px, pf, pw, ph] = PANEL[t.p], xa = Math.round((px + 0.01) * PPM), xb = Math.round((px + pw - 0.01) * PPM), ya = Math.max(0, Math.round((pf - ph) * PPM)), yb = Math.round(pf * PPM);
  const own = t.f === 'winged' || t.f === 'lionFold' || t.f === 'lionBull', ox = t.x * PPM + t.d * m.o[0] * t.s * PPM, oy = t.foot * PPM - m.o[1] * t.s * PPM, gain = (own ? 1 : Math.min(1.8, Math.max(1, t.s * 0.68))) * t.g;
  const nx = Math.floor((m.nx - 1) / RES), ny = Math.floor((m.ny - 1) / RES), h = m.h, w = m.nx;
  for (let j = 0; j < ny; j++) { const y = Math.floor(oy - j - 0.5); if (y < ya || y >= yb) continue; const b = j * RES, jb = b | 0, fb = b - jb;
    for (let i = 0; i < nx; i++) { const a = i * RES, ia = a | 0, fa = a - ia, k = jb * w + ia, v = ((h[k] * (1 - fa) + h[k + 1] * fa) * (1 - fb) + (h[k + w] * (1 - fa) + h[k + w + 1] * fa) * fb) * gain; if (v < 0.0006) continue; const x = Math.floor(ox + t.d * (i + 0.5)); if (x < xa || x >= xb) continue; const q = y * W + x; if (F[q] < v || t.f === 'king') F[q] = v; } }
}
// ------------------------------------------------------------------ the drawn ornament
function drawn(F, O) {
  const area = (x0, x1, y0, y1, f) => { for (let j = Math.max(0, Math.round(y0 * PPM)); j < Math.min(H, y1 * PPM); j++) for (let i = Math.round(x0 * PPM); i < x1 * PPM; i++) { const h = f((i + 0.5) / PPM, (j + 0.5) / PPM), q = j * W + i; if (h > F[q]) F[q] = h; } };
  const ros = (dx, dy, R) => { const d = Math.hypot(dx, dy); if (d > R) return 0; if (d < R * 0.24) return 0.013; const a = Math.atan2(dy, dx) / (Math.PI / 6), k = Math.abs(a - Math.round(a)), w = Math.sin(Math.min(1, d / R * 1.08) * Math.PI * 0.62); return k < 0.44 * w ? 0.0115 * Math.sqrt(1 - (k / 0.46) ** 2) : 0.002; };
  const bandH = (x0, x1, yc, h) => { const n = Math.max(1, Math.round((x1 - x0) / h)), p = (x1 - x0) / n; O?.band(x0, x1, yc - h / 2, yc + h / 2, n); area(x0, x1, yc - h / 2, yc + h / 2, (u, v) => { const c = v - yc; if (Math.abs(c) > h / 2 - 0.011) return 0.012; const k = Math.floor((u - x0) / p) + 0.5; return ros(u - x0 - k * p, c, h * 0.38); }); };
  const bandV = (xc, y0, y1, h) => { const n = Math.max(1, Math.round((y1 - y0) / h)), p = (y1 - y0) / n; O?.band(xc - h / 2, xc + h / 2, y0, y1, n, true); area(xc - h / 2, xc + h / 2, y0, y1, (u, v) => { const c = u - xc; if (Math.abs(c) > h / 2 - 0.011) return 0.012; const k = Math.floor((v - y0) / p) + 0.5; return ros(c, v - y0 - k * p, h * 0.38); }); };
  const frame = (x0, x1, y0, y1, w = 0.018) => (O?.ground(x0, x1, y0, y1, 'blue', BLANK), area)(x0, x1, y0, y1, (u, v) => (Math.min(u - x0, x1 - u, v - y0, y1 - v) < w ? 0.013 : 0));
  // palmettes on tall segmented stalks
  const palm = (x0, x1, foot, h, p = 0.17) => { const n = Math.round((x1 - x0) / p), q0 = (x1 - x0) / n; O?.palms(x0, x1, foot - h, foot, n, 0.15); area(x0, x1, foot - h, foot, (u, v) => { const k = Math.floor((u - x0) / q0) + 0.5, dx = u - x0 - k * q0, y = foot - v, top = h - 0.15; if (y > top) { const dy = y - top, d = Math.hypot(dx * 1.05, dy); if (d < 0.034) return 0.016; if (d > 0.13 || Math.abs(dx) > q0 * 0.47) return 0; const a = Math.atan2(dx, dy) / 0.4, q = Math.abs(a - Math.round(a)); return q < 0.4 ? 0.015 * Math.sqrt(1 - (q / 0.42) ** 2) : 0.002; } const s = y / 0.055, q = s - Math.floor(s), ww = q0 * (0.36 - 0.12 * q); return Math.abs(dx) < ww ? 0.007 + 0.01 * Math.sqrt(1 - (dx / ww) ** 2) * (1 - 0.6 * q) : 0; }); };
  { const [x, f, w] = PANEL.westF; for (const c of [0.62, 4.2, 7.78]) frame(x + c - 0.39, x + c + 0.39, f - 1.86, f - 0.28); bandH(x + 0.08, x + w - 0.08, f - 0.07, 0.12); bandH(x + 0.08, x + w - 0.08, f - 2.08, 0.155); for (const c of [0.075, w - 0.075]) bandV(x + c, f - 3.18, f - 0.02, 0.14);
    palm(x + 0.2, x + 2.05, f - 2.2, 0.8); palm(x + w - 2.05, x + w - 0.2, f - 2.2, 0.8); for (const c of [3.02, 5.38]) palm(x + c - 0.17, x + c + 0.17, f - 2.2, 0.42, 0.17); bandH(x + 0.08, x + w - 0.08, f - 3.12, 0.13); }
  { const [x, f, w] = PANEL.eastC; bandH(x + 0.02, x + w - 0.02, f - 0.07, 0.12); for (const c of [0.075, w - 0.075]) bandV(x + c, f - 2.3, f - 0.14, 0.14); bandH(x + 0.02, x + w - 0.02, f - 2.18, 0.14); frame(x + 1.58, x + 2.54, f - 2.0, f - 0.3); palm(x + 0.1, x + w - 0.1, f - 2.27, 0.28, 0.13); }
  { const [x, f, w] = PANEL.eastL; frame(x + 1.16, x + 2.0, f - 1.16, f - 0.12); bandV(x + 0.055, f - 1.2, f, 0.1); bandV(x + w - 0.055, f - 1.2, f, 0.1); }
  { const [x, f, w] = PANEL.trib; bandH(x + 0.02, x + w - 0.02, f - 1.14, 0.1); }
  // the parasol over the king: its pole, ribbed canopy and tassels
  { const [x, f] = PANEL.king, cx = x + 1.16, cy = f - 2.92; O?.area(x + 0.5, x + 1.84, f - 3.32, f - 1.3, parasol(cx, 0.6, cy)); area(x + 0.5, x + 1.84, f - 3.32, f - 2.8, (u, v) => { const d = (u - cx) / 0.6, y = cy - v; if (Math.abs(d) > 1) return 0; const t = 0.27 * Math.sqrt(1 - d * d) * (1 - 0.35 * Math.abs(d)); if (y > 0 && y < t) { const r = d * 6, q = Math.abs(r - Math.round(r)); return 0.036 - 0.012 * (q > 0.42 ? 1 : 0) - 0.01 * Math.abs(d); } if (y <= 0 && y > -0.055) { const r = u * 38, q = r - Math.floor(r); return q < 0.6 ? 0.028 : 0; } return 0; });
    const a = [x + 0.95, f - 1.3], b = [cx - 0.03, cy]; area(Math.min(a[0], b[0]) - 0.05, Math.max(a[0], b[0]) + 0.05, b[1], a[1], (u, v) => { const t = (v - a[1]) / (b[1] - a[1]), d = Math.abs(u - (a[0] + (b[0] - a[0]) * t)); return d < 0.022 ? 0.032 * Math.sqrt(1 - (d / 0.024) ** 2) : 0; }); }
}
// ------------------------------------------------------------------ what time took (today): the plates and the photographs
function losses(F, Q) {
  const r = rnd(3.77);
  const gone = (cx, cy, rx, ry, floor, jag = 0.5) => {
    for (let y = Math.max(0, (cy - ry * 1.6) * PPM | 0); y < Math.min(H, (cy + ry * 1.6) * PPM); y++) for (let x = Math.max(0, (cx - rx * 1.6) * PPM | 0); x < Math.min(W, (cx + rx * 1.6) * PPM); x++) {
      const u = x / PPM, v = y / PPM, d = Math.hypot((u - cx) / rx, (v - cy) / ry) + (vn(u * 6, v * 6, cx * 7) - 0.5) * jag * 1.7 + (vn(u * 17, v * 17, cx) - 0.5) * 0.35 + (vn(u * 34, v * 34, cy) - 0.5) * 0.18; if (d > 1) continue;
      const q = y * W + x, bed = Math.max(0, floor * 0.5 - 0.004 + 0.009 * vn(u * 6, v * 6, 3.3) + 0.005 * vn(u * 19, v * 19, 1.3)); if (F[q] > bed || d < 0.93) { F[q] = Math.min(F[q], bed); Q[q] = 130; } } };
  const P = (p, x, y, rx, ry, fl = 0.005, j) => gone(PANEL[p][0] + x, PANEL[p][1] - y, rx, ry, fl, j);
  // a slab put back plain by the restorers: smooth, no carving
  const plain = (p, x0, x1, y0, y1) => { const [ax, af] = PANEL[p]; for (let y = (af - y1) * PPM | 0; y < (af - y0) * PPM; y++) for (let x = (ax + x0) * PPM | 0; x < (ax + x1) * PPM; x++) if (y >= 0) { const q = y * W + x; F[q] = 0; Q[q] = 0; } };
  plain('westF', 1.0, 3.55, 1.14, 1.98); plain('westF', 1.9, 3.1, 2.62, 3.05); P('westF', 0.62, 1.2, 0.3, 0.42, 0.006, 0.8); P('westF', 5.4, 1.62, 0.5, 0.28, 0.008, 0.9); P('westF', 6.8, 1.55, 0.55, 0.3, 0.008, 0.9); P('westF', 4.7, 0.6, 0.35, 0.3, 0.007, 0.9); P('westF', 7.75, 2.75, 0.6, 0.45, 0.008, 0.9); P('westF', 3.35, 2.6, 0.18, 0.22); P('westF', 5.05, 2.5, 0.4, 0.2, 0.008, 0.9);
  P('eastC', 2.06, 0.75, 0.7, 0.5, 0.01, 0.9); P('eastC', 1.2, 0.5, 0.45, 0.32, 0.01, 0.9); P('eastC', 2.6, 1.9, 0.35, 0.25, 0.006, 0.8); plain('eastC', 2.62, 4.0, 1.45, 2.05); P('lion', 1.45, 0.5, 0.4, 0.4, 0.012, 0.9); P('lion', 0.35, 0.85, 0.22, 0.2, 0.012); P('eastL', 0.4, 0.95, 0.2, 0.2, 0.008); P('eastL', 1.55, 0.6, 0.4, 0.4, 0.006, 0.8);
  P('king', 1.4, 2.1, 0.1, 0.12, 0.014); P('king', 0.6, 0.35, 0.5, 0.2, 0.01, 0.9); P('king', 1.75, 1.6, 0.22, 0.6, 0.01, 0.8); P('king', 0.15, 1.3, 0.2, 0.8, 0.01, 0.8); P('guards', 0.6, 2.25, 0.4, 0.16, 0.01, 0.8); P('guards', 0.3, 0.5, 0.25, 0.4, 0.01, 0.9); P('atten', 0.7, 2.0, 0.5, 0.16, 0.01, 0.8); P('atten', 1.1, 0.9, 0.2, 0.4, 0.01);
  P('serv', 0.8, 1.2, 0.8, 0.2, 0.01, 0.9); P('serv', 1.3, 0.3, 0.3, 0.3, 0.01, 0.9); P('ibex', 0.9, 1.2, 0.8, 0.2, 0.01, 0.9); P('ibex', 0.4, 0.5, 0.25, 0.3, 0.01, 0.9); P('gfac', 2.0, 1.5, 1.9, 0.26, 0.01, 0.8); P('gfac', 3.6, 0.7, 0.5, 0.3, 0.01, 0.9); P('glion', 1.6, 1.4, 1.2, 0.24, 0.01, 0.8); P('trib', 0.7, 1.0, 0.8, 0.16, 0.008, 0.8);
  for (const p of Object.keys(PANEL)) { const [x, f, w, h] = PANEL[p], n = Math.round(w * h * 3.2); for (let i = 0; i < n; i++) gone(x + r() * w, f - r() * h, 0.012 + r() * r() * 0.09, 0.012 + r() * r() * 0.08, 0.004 + r() * 0.01); }
  // the fronts' block joints: the whole face stands 6 mm over the joints' beds
  for (const [p, H1, V1] of [['westF', [1.18, 2.12, 2.72], [[1.55, 3.0, 4.55, 6.1, 7.4], [0.9, 3.55, 4.62, 6.6], [1.0, 2.05, 3.62, 4.75, 5.95, 7.5], [1.9, 3.4, 5.2, 6.9]]], ['eastC', [1.24], [[1.35, 2.6], [2.02, 3.3]]], ['gfac', [0.98], [[1.4, 2.9], [0.7, 2.2, 3.7]]], ['eastL', [0.62], [[1.0], [1.35]]], ['row', [], [[1.6, 3.1]]], ['lion', [0.72], [[1.1], [0.6, 1.5]]]]) {
    const [ax, af, aw, ah] = PANEL[p]; for (let y = Math.max(0, (af - ah) * PPM | 0); y < af * PPM; y++) for (let x = ax * PPM | 0; x < (ax + aw) * PPM; x++) { const u = x / PPM - ax, v = af - y / PPM, wob = 0.006 * (vn(u * 5, v * 5, 2) - 0.5); let k = 0; while (k < H1.length && v > H1[k]) k++; let d = 9; for (const q of H1) d = Math.min(d, Math.abs(v - q + wob)); for (const q of V1[k]) d = Math.min(d, Math.abs(u - q + wob)); const ch = 0.003 + 0.02 * Math.max(0, vn(u * 7, v * 7, 6) - 0.6); F[y * W + x] = d < ch ? 0 : F[y * W + x] + 0.007; }
  }
  const row = new Float32Array(W); for (let y = 1; y < H - 1; y++) { for (let x = 1; x < W - 1; x++) { const q = y * W + x; row[x] = F[q] ? (F[q] * 4 + F[q - 1] + F[q + 1] + F[q - W] + F[q + W]) / 8 : (F[q - 1] + F[q + 1]) * 0.12; } for (let x = 1; x < W - 1; x++) F[y * W + x] = row[x] * 0.94; }
}
// the carved faces: the Tachara's builder reading this atlas' panels
export class HadishPanel extends ReliefPanel {
  add(name, o) { const own = TP[name]; TP[name] = PANEL[name]; try { super.add(name, o); } finally { if (own) TP[name] = own; else delete TP[name]; } }   // (both atlases are 16 x 8 m, so its texture coordinates hold)
}
export const meta = {
  id: 'persepolis-site/hadish-atlas', name: { fa: 'نقش‌برجسته‌های هدیش', en: 'The Hadish\'s reliefs' }, kind: 'relief', place: 'persepolis-site', made: 'code',
  size: { w: 16, d: 0.1, h: 8 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-6-the-hadish-and-the-palaces-d-g-h'],
};
// for the part viewer: the western stair's front, flat
export async function build(ctx = {}) {
  const [{ Mesh }, { stone }] = await Promise.all([import('three'), import('./hadish-stone.js')]), a = hadishAtlas(ctx.era), rp = new HadishPanel(); a.start();
  rp.add('westF', { O: [-4.2, 0, 0], T: [1, 0, 0], N: [0, 0, 1], step: 0.05 }); return new Mesh(rp.build(), stone({ fresh: ctx.era === 'complete', relief: a }));
}
