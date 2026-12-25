// The goat of Iran's villages and nomads, doe 0.68 m at the withers, buck larger: long hair falling from the back over flank and thigh, long lop ears,
// horns sweeping back, a beard, a short tail carried upright. Coats: black, socks (black with white feet and marks), brown, grey, pied.
import { fauna } from './herd.js';
import { sink } from './sheep.js';
import { inHead, dirHead } from './horn.js';
export const meta = {
  id: 'shared/goat', name: { fa: 'بز موبلند', en: 'Long-haired goat' },
  kind: 'animal', place: 'shared', made: 'code', generator: 'src/lib/animals/sculpt/ruminants.mjs',
  size: { w: 1.9, d: 1.35, h: 1.25 }, sources: ['src/lib/animals/README.md', 'src/lib/animals/SOURCES.md'], budget: { tris: 82000 },
};
const EYE = { at: [0.0412, 0.073, 0.0025], r: 0.0126, look: [1, 0.36, 0.16] }, D = 0.315, legs = (P, x, r = [0.04, 0.028, 0.028]) => ({ P: P.map(([y, z, a = 0]) => [x + a, y, z]), r });
const stand = {
  mesh: 'goat', size: 1, eye: EYE, lip: [0.062, 0.027, 0.045], nostril: [0.016, 0.222, -0.0065, 0.013], head: { p: [0.93, 0.4], a: 0.86 }, muzzle: 0.231, chin: 0.052, foot: [0.55, 1.05],
  fore: { top: [0.55, 0.19], elbow: [0.4, 0.168], knee: [0.238, 0.196], fet: [0.094, 0.187], reach: 0.07, x: 0.075 }, hind: { top: [0.56, -0.24], elbow: [0.41, -0.25], knee: [0.277, -0.35], fet: [0.1, -0.316], reach: 0.08, x: 0.078 },
  walk: { reach: 0.175, duty: 0.61, bob: 0.005, soft: 0.028 }, tail: { z: -0.385, y: 9, sway: 0 },
  neck: { c: [0.565, 0.17], poll: [0.915, 0.392], head: { p: [0.9, 0.392], n: [-0.05, 0.999], w: 0.04 }, under: 0.45, over: 0.55, pose: { level: [0.72, 0.3], low: [1.5, 0.65] }, low: 0.3, nod: 0.03, face: 1.12, bow: 0.3, reach: 0.5 },
  legs: [1, -1].flatMap((s) => [legs([[0.43, 0.172], [0.238, 0.196], [0.094, 0.187], [0, 0.216]], s * 0.075), legs([[0.415, -0.245], [0.277, -0.35], [0.1, -0.316], [0, -0.283]], s * 0.078)]),
};
const lie = { ...sink(stand, D), mesh: 'goatLie', foot: [0.66, 1.05], legs: [
  legs([[0.11, 0.12], [0.039, 0.305], [0.028, 0.14], [0.028, 0.05]], 0.095), legs([[0.11, 0.12], [0.039, 0.295], [0.028, 0.13], [0.028, 0.04]], -0.095),
  legs([[0.1, -0.16, 0.035], [0.046, -0.3, 0.045], [0.029, -0.08, 0.05], [0.028, 0.012, 0.05]], 0.115), legs([[0.085, -0.17], [0.044, -0.29], [0.029, -0.08, 0.015], [0.028, 0.012, 0.015]], -0.105)] };
const EAR = { at: [0.045, 0.008, -0.004], dir: [1, 0.15, -0.4], open: [0.1, 0.9, -0.45], len: 0.17, w: 0.039, bend: 1.9, cup: 1.1, tip: 0.5 };
export const GOAT = {
  id: 'goat', pelt: true, foot: stand.foot, rig: stand, load: 'none', loads: ['none'], lod: { close: 7, near: 26 },
  sexes: { doe: 5, buck: 1 }, habits: { stand: 4, graze: 4, lie: 2 },
  forms: {
    doe: { id: 'doe', stand, lie, ear: EAR, bags: [{ at: [0.375, -0.2], r: [0.055, 0.065, 0.06], teats: 0.0095 }], horns: [{ at: [0.02, 0.004, 0.026], dir: [0.28, -0.8, 0.62], axis: [-1, 0, 0], len: 0.25, r: 0.0145, turn: 1.25, tight: 0, rings: 13, flat: 0.72, taper: 0.7 }] },
    buck: { id: 'buck', size: 1.12, stand, lie, ear: { ...EAR, len: 0.16 }, bags: [{ at: [0.4, -0.3], r: [0.033, 0.06, 0.036], n: 2, hair: 1 }], horns: [{ at: [0.021, 0.004, 0.028], dir: [0.4, -0.62, 0.72], axis: [-1, 0.25, 0.1], len: 0.44, r: 0.0235, turn: 2.0, tight: 0.25, rings: 24, flat: 0.5, keel: 0.75, taper: 0.72 }],
      warp: (p) => { const k = Math.max(0, 1 - Math.abs(p[2] - 0.3) / 0.2); return [p[0] * (1 + 0.2 * k * k), p[1], p[2]]; } },
  },
  wool: { n: 8800, share: 0.13, wide: 1.9, len: 0.12, clump: 0.03, puff: [0.001, 0.007, 0.014], shells: [0, 0, 0] },
  style({ p, n, x, y, z, s, v, nk, leg, lie: down, form }) {
    const sd = p[0] > 0 ? 1 : -1, top = Math.max(0, n[1]), under = Math.max(0, -n[1]);
    if (nk > -0.03) { if (s > 0.02 || v < 0) return s > 0.208 ? null : { sparse: true, segs: 1, rho: 5.6, len: 0.016, w: 0.003, round: 0.1, lift: 0.13, droop: 0, stray: 0.3, flow: [sd * 0.3, -0.7, 0.7], clump: 0, wave: 0, ao: 1 }; return { rho: 1.6, len: form === 'buck' ? 0.075 : 0.045, w: 0.003, lift: 0.35, droop: 0.9, flow: [sd * 0.15, 1, 0.1], clump: 0.5, wave: 0.002, segs: 3 }; }
    const back = n[2] < -0.1; if (leg > (down ? 0.2 : z < 0 ? 0.56 : 0.47) + (back ? 0.06 : 0)) return leg > 0.85 ? null : { sparse: true, segs: 1, rho: 1.6, len: 0.02, w: 0.0036, lift: 0.12, droop: 0, stray: 0.25, flow: [0, -1, -0.15], clump: 0, wave: 0, ao: 1 }; const thigh = z < -0.16 && y < 0.56, tail = y > 0.6 && z < -0.385, neck = nk > -0.26, k = 1 - Math.max(0, leg - 0.1) / 0.5;
    if (tail) return { rho: 5, len: 0.08, w: 0.004, lift: 0.35, droop: 0.9, fall: 0.35, vary: 0.45, flow: [sd * 0.4, 0.75, -0.6], clump: 0.35, wave: 0.002, segs: 3, stray: 0.25 };
    const flank = 1 - top, L = neck ? (form === 'buck' ? 0.1 : 0.062) : (0.092 + 0.045 * Math.min(1, flank * 1.2)) * (z > 0.17 ? 0.72 : 1) * (thigh ? 1.05 : 1) - 0.045 * under - (z < -0.35 && y > 0.5 ? 0.075 : 0);
    return { rho: (neck ? 1.7 : z > 0.05 ? 2.3 : 1) * (1 + 1.1 * top * top), len: L * (0.3 + 0.7 * k) * (leg > 0.05 ? (back ? 0.95 : 0.7) : 1), w: 0.0062, round: 0.16, vary: 0.42, lift: (down && p[1] < 0.07) ? 0.05 : (z > 0.05 ? 0.27 : 0.17) + 0.12 * top, droop: 1, press: 0.03, fall: 0.7, flow: [sd * (0.12 + 1.1 * top), -1 + 0.55 * top, -0.42 - 0.35 * top], clump: 0.5, wave: 0.0045, turns: 0.7, stray: 0.34, segs: 2 };
  },
  tufts(form, R) {   // the beard, hanging from the chin whichever way the head is held
    const F = R.head, b = form.id === 'buck' ? 1 : 0.55; return [{ n: b === 1 ? 170 : 80, seed: 11, from: [inHead(F, 0, 0.212, -0.046), inHead(F, 0, 0.165, -0.058)], r: 0.009, taper: 0.45, style: { len: 0.16 * b, w: 0.0022, vary: 0.4, flow: dirHead(F, 0, 0.72, -0.69), lift: 0.05, wave: 0.004, stray: 0.12, segs: 4 } }];
  },
  look: { slit: 1, grain: 7, nose: [0.022, 0.35, 0.7], root: [0.84, 0.3], rough: 0.55, sheen: 0.024, gloss: 0.06, soft: [1.25, 0.03], split: 0.5, shell: [0.5, 0.4], ground: [900, 60, 0.2, 0.66], fray: [7.5, 0.12, 0.8, 5] },
  // num: [share of white, its size (per metre), white feet], num2: [the head's colour down the neck (m), a white blaze, dark horn tips]
  glsl: `
  float edge = -num2.x * (0.7 + 0.6 * seed), hm = smoothstep(edge - 0.02, edge + 0.02, nk + 0.06 * wob); c = mix(c, PAL(2) * (0.85 + 0.3 * n2), hm);
  float lm = smoothstep(0.02, 0.35, l + 0.14 * wob); c = mix(c, PAL(3) * (0.85 + 0.3 * n3), lm);
  float f = 0.65 * gN3(q * num.y) + 0.35 * gN3(q * num.y * 2.3 + 4.0), th = 1.0 - num.x; c = mix(c, PAL(4) * (0.85 + 0.25 * n2), smoothstep(th - 0.015, th + 0.015, f + 0.05 * wob) * step(0.001, num.x) * (1.0 - 0.8 * hm));
  c = mix(c, PAL(4), num.z * smoothstep(0.42 + 0.2 * seed, 0.5 + 0.2 * seed, l + 0.16 * wob));
  float face = step(-0.06, nk); c *= 1.0 + face * (1.1 * smoothstep(0.13, 0.205, s) + 0.35 * (n3 - 0.5) + 0.35 * smoothstep(0.03, 0.012, length(vec2(s - 0.092, v + 0.017)))); float bl = num2.y * face * smoothstep(0.004, 0.018, v); c = mix(c, PAL(4), bl * smoothstep(0.006, -0.006, ax - 0.006 - 0.02 * n1 - 0.012 * wob - 0.006 * (gN3(vec3(r.x * 500.0, s * 70.0, 1.0)) - 0.5) - 0.02 * smoothstep(0.13, 0.2, s)) * smoothstep(0.0, 0.03, s));
  if (kind > 4.5 && kind < 5.5) c = mix(c, PAL(4), num2.y * 0.75 * 0.8 * smoothstep(0.2, 0.62, 0.3 * (gN3(vec3(vLk.x * 90.0, vLk.z * 60.0, 1.0)) - 0.5) + 0.35 * fract(seed * 5.7) + 0.7 * gN3(vec3(vLk.x * 34.0, vLk.z * 13.0, seed * 9.0))));`,
  coats: {
    black: { body: [0.006, 0.0065, 0.0082], tip: [0.019, 0.0195, 0.0225], head: [0.0068, 0.0068, 0.008], legs: [0.0075, 0.007, 0.0078], patch: [0.6, 0.55, 0.47], skin: [0.03, 0.024, 0.025], horn: [0.2, 0.155, 0.11], hoof: [0.03, 0.026, 0.023], iris: [0.34, 0.2, 0.075], num: [0, 3, 0], num2: [0.05, 0, 0.5] },
    socks: { body: [0.0065, 0.0066, 0.008], tip: [0.02, 0.0195, 0.021], head: [0.0075, 0.0072, 0.008], legs: [0.009, 0.0082, 0.0085], patch: [0.72, 0.65, 0.55], skin: [0.05, 0.038, 0.036], horn: [0.3, 0.24, 0.165], hoof: [0.1, 0.08, 0.055], iris: [0.34, 0.2, 0.075], num: [0, 3, 1], num2: [0.05, 1, 0.5] },
    brown: { body: [0.075, 0.031, 0.0145], tip: [0.175, 0.083, 0.038], head: [0.05, 0.021, 0.011], legs: [0.022, 0.012, 0.008], patch: [0.6, 0.53, 0.44], skin: [0.04, 0.028, 0.026], horn: [0.24, 0.18, 0.12], hoof: [0.035, 0.028, 0.024], iris: [0.34, 0.2, 0.075], num: [0, 3, 0], num2: [0.03, 0, 0.5] },
    grey: { body: [0.17, 0.155, 0.135], tip: [0.6, 0.55, 0.47], head: [0.32, 0.3, 0.28], legs: [0.36, 0.33, 0.29], patch: [0.66, 0.61, 0.54], skin: [0.05, 0.043, 0.043], horn: [0.3, 0.25, 0.19], hoof: [0.07, 0.06, 0.05], iris: [0.34, 0.2, 0.075], num: [0, 3, 0], num2: [0.04, 1, 0.5] },
    pied: { body: [0.0075, 0.007, 0.0078], tip: [0.022, 0.0195, 0.02], head: [0.0085, 0.0078, 0.0083], legs: [0.012, 0.01, 0.009], patch: [0.72, 0.65, 0.55], skin: [0.05, 0.038, 0.036], horn: [0.26, 0.2, 0.14], hoof: [0.06, 0.05, 0.04], iris: [0.34, 0.2, 0.075], num: [0.48, 3.4, 0.7], num2: [0.05, 1, 0.5] },
  }, weights: { black: 6, socks: 2, brown: 3, grey: 1, pied: 1.5 },
};
export const build = () => fauna('goat', meta.id, [{ form: 'doe', coat: 'black', rot: 0.5 }, { form: 'buck', coat: 'brown', rot: -0.45 }], 0.95);
