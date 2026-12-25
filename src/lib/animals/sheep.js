// The fat-tailed sheep of Iran's villages and nomads, ewe 0.73 m at the withers in her wool, ram a little larger, with coiled horns: a broad tail hanging in
// two lobes, long hanging ears, a bowed nose. Coats: white (dark face and spotted legs), redneck (white, head and neck red-brown), brown, black, grey.
import { fauna } from './herd.js';
export const meta = {
  id: 'shared/sheep', name: { fa: 'گوسفند دنبه‌دار', en: 'Fat-tailed sheep' },
  kind: 'animal', place: 'shared', made: 'code', generator: 'src/lib/animals/sculpt/ruminants.mjs',
  size: { w: 2.0, d: 1.35, h: 1.0 }, sources: ['src/lib/animals/README.md', 'src/lib/animals/SOURCES.md'], budget: { tris: 82000 },
};
const EYE = { at: [0.0455, 0.079, 0.0015], r: 0.0134, look: [1, 0.34, 0.16] }, D = 0.27, legs = (P, x, r = [0.045, 0.03, 0.03]) => ({ P: P.map(([y, z, a = 0]) => [x + a, y, z]), r });
const stand = {
  mesh: 'sheep', size: 1, eye: EYE, lip: [0.068, 0.031, 0.045], nostril: [0.017, 0.236, -0.0065, 0.0135], head: { p: [0.862, 0.462], a: 0.8 }, muzzle: 0.246, chin: 0.06, foot: [0.62, 1.15],
  fore: { top: [0.54, 0.2], elbow: [0.385, 0.18], knee: [0.232, 0.206], fet: [0.094, 0.197], reach: 0.075, x: 0.085 }, hind: { top: [0.56, -0.28], elbow: [0.385, -0.285], knee: [0.262, -0.372], fet: [0.098, -0.34], reach: 0.085, x: 0.09 },
  walk: { reach: 0.17, duty: 0.62, bob: 0.005, soft: 0.03 }, tail: { z: -0.43, y: 0.6, sway: 0.06 },
  neck: { c: [0.555, 0.2], poll: [0.845, 0.46], head: { p: [0.83, 0.455], n: [-0.1, 0.995], w: 0.045 }, under: 0.5, over: 0.55, pose: { level: [0.62, 0.3], low: [1.35, 0.6] }, low: 0.35, nod: 0.03, face: 1.12, bow: 0.3, reach: 0.45 },
  legs: [1, -1].flatMap((s) => [legs([[0.42, 0.185], [0.232, 0.206], [0.094, 0.197], [0, 0.225]], s * 0.085), legs([[0.4, -0.28], [0.262, -0.372], [0.098, -0.34], [0, -0.305]], s * 0.09)]),
};
export const sink = (R, d) => ({ ...R, head: { ...R.head, p: [R.head.p[0] - d, R.head.p[1]] }, neck: { ...R.neck, c: [R.neck.c[0] - d, R.neck.c[1]], poll: [R.neck.poll[0] - d, R.neck.poll[1]], head: { ...R.neck.head, p: [R.neck.head.p[0] - d, R.neck.head.p[1]] } }, tail: { ...R.tail, sway: 0, z: -9 }, drop: d, lie: true });
const lie = { ...sink(stand, D), mesh: 'sheepLie', foot: [0.72, 1.15], legs: [
  legs([[0.13, 0.15, 0.015], [0.042, 0.34, 0.025], [0.031, 0.19, 0.042], [0.03, 0.1, 0.045]], 0.1), legs([[0.13, 0.15, -0.015], [0.042, 0.32, -0.025], [0.031, 0.17, -0.042], [0.03, 0.08, -0.045]], -0.1),
  legs([[0.1, -0.2, 0.035], [0.048, -0.325, 0.045], [0.031, -0.12, 0.05], [0.03, -0.025, 0.05]], 0.13), legs([[0.09, -0.2], [0.046, -0.315], [0.031, -0.12, 0.015], [0.03, -0.025, 0.015]], -0.12)] };
const EAR = { at: [0.05, 0.012, -0.004], dir: [1, 0.12, -0.4], open: [0.1, 0.9, -0.45], len: 0.15, w: 0.042, bend: 1.7, cup: 1.05, tip: 0.45 }, RAM = 1.1;
export const SHEEP = {
  id: 'sheep', pelt: true, foot: stand.foot, rig: stand, load: 'none', loads: ['none'], lod: { close: 7, near: 26 },
  sexes: { ewe: 6, ram: 1 }, habits: { stand: 3, graze: 5, lie: 2 },
  forms: {
    ewe: { id: 'ewe', stand, lie, ear: EAR, bags: [{ at: [0.35, -0.2], r: [0.045, 0.045, 0.055], teats: 0.008 }] },
    ram: { id: 'ram', size: RAM, stand, lie, ear: { ...EAR, len: 0.14, at: [0.05, 0.022, -0.012] }, bags: [{ at: [0.36, -0.355], r: [0.036, 0.062, 0.042], n: 2, hair: 1 }],
      horns: [{ at: [0.028, 0.02, 0.026], dir: [0.4, -0.9, -0.05], axis: [-1, 0.05, -0.1], len: 0.54, r: 0.031, turn: 6.0, tight: 0.12, rings: 26, flat: 0.8, keel: 0.12, taper: 0.62 }],
      warp: (p, R) => { const k = Math.max(0, 1 - Math.abs(p[2] - 0.32) / 0.2); return [p[0] * (1 + 0.16 * k * k), p[1], p[2]]; } },
  },
  wool: { n: 1200, share: 0.12, wide: 1.6, len: 0.05, clump: 0.03, puff: [0, 0.012, 0.03], shells: [8, 2, 0], sink: 0 },
  // the fleece and the short hair of face and legs (shell.js)
  fur({ p, n, x, y, z, s, v, nk, leg, lie: down }) {
    const sd = p[0] > 0 ? 1 : -1, top = Math.max(0, n[1]), low = down ? Math.min(1, Math.max(0.12, (p[1] - 0.015) / 0.09)) : 1, m = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
    const crown = m(0.075, 0.03, s) * m(-0.03, 0.0, v), neck = m(0.012, -0.045, nk), body = Math.max(neck, 0.62 * crown) * m(down ? 0.3 : 0.5, 0.06, leg), wool = body > 0.02 ? 1 : 0;
    if (!wool) return s > 0.226 && nk > -0.03 ? null : leg > 0.9 ? null : { len: 0.0045 * (nk > -0.03 ? m(0.224, 0.17, s) : m(0.9, 0.8, leg)), wool: 0, lean: 1.8, flow: nk > -0.05 ? [sd * 0.3, -0.7, 0.7] : [0, -1, -0.12] };
    const tail = z < -0.36 ? 1 - 0.55 * Math.exp(-(((z + 0.415) / 0.022) ** 2)) * (y < 0.6 ? 1 : 0) - (z < -0.43 ? 0.6 * Math.exp(-((x / 0.022) ** 2)) * m(0.62, 0.5, y) : 0) : 1;   // it parts from the thigh and in its cleft
    return { len: 0.006 + 0.044 * tail * body * low * (z < -0.42 ? 0.8 : 1) * (1 - 0.25 * Math.max(0, -n[1])), wool, lean: 0.22, fall: 0.22, flow: [sd * (0.25 + 0.9 * top), -1 + 0.5 * top, -0.16 - 0.3 * top] };
  },
  // a few loose ends over it
  style({ p, n, nk, leg, lie: down }) {
    if (leg > 0.2 || nk > -0.04 || (down && p[1] < 0.08)) return null; const sd = p[0] > 0 ? 1 : -1, top = Math.max(0, n[1]);
    return { len: 0.05, w: 0.0042, edge: 1, lift: 1.05, droop: 0.9, fall: 0.35, flow: [sd * (0.25 + 0.9 * top), -1 + 0.5 * top, -0.16 - 0.3 * top], clump: 0.5, wave: 0.006, turns: 1.1, stray: 0.8, segs: 1, ao: 0.95 };
  },
  look: { slit: 1, grain: 7, nose: [0.03, 0.35, 0.75], root: [0.7, 0.32], rough: 0.9, sheen: 0.018, gloss: 0.035, soft: [0.7, 0.12], shell: [0.34, 0.7], ground: [640, 110, 0.6, 0.82], fray: [9, 0.95, 1.7, 10] },
  // num: [how much of the legs is spotted, -, -], num2: [how far the head's colour goes down the neck (m), a pale blaze, dark horn tips]
  glsl: `
  float edge = -num2.x * (0.75 + 0.5 * seed) , hm = smoothstep(edge - 0.02, edge + 0.02, nk + 0.05 * wob);
  c = mix(c, PAL(2) * (0.85 + 0.35 * n2) * mix(1.0, 1.25, lock * T), hm);
  float lm = smoothstep(0.12, 0.42, l + 0.2 * wob + 0.12 * (vSk.w - 0.5) * lock); vec3 lg = mix(PAL(3), PAL(2), smoothstep(-0.08, 0.1, num.x - 0.5 + (gN3(q * vec3(13.0, 9.0, 13.0)) - 0.5) * 0.9 + 0.25 * (l - 0.5) + 0.35 * (gN3(q * vec3(210.0, 40.0, 210.0)) - 0.5)));
  c = mix(c, lg * (0.85 + 0.3 * n3), lm);
  c = mix(c, PAL(4), num2.y * step(0.55, fract(seed * 7.3)) * smoothstep(0.005, -0.005, ax - 0.004 - 0.02 * n2 - 0.006 * wob) * smoothstep(0.03, 0.05, s) * smoothstep(0.24, 0.12, s + 0.1 * (n1 - 0.5)) * step(-0.06, nk) * smoothstep(0.004, 0.016, v));
  float fa = step(-0.05, nk); c *= 1.0 + fa * (1.3 * smoothstep(0.15, 0.225, s) + 0.35 * (n3 - 0.5) + 0.35 * smoothstep(0.03, 0.012, length(vec2(s - 0.1, v + 0.018))) - 0.25 * smoothstep(0.03, 0.0, abs(s - 0.15)) * step(v, 0.0));
  c *= mix(vec3(1.0), vec3(0.8, 0.7, 0.55), 0.6 * smoothstep(0.62, 0.35, r.y) * n1 * (1.0 - hm) * (1.0 - lm));   // dust and lanolin low on the fleece`,
  coats: {
    white: { body: [0.58, 0.49, 0.36], tip: [0.78, 0.69, 0.53], head: [0.02, 0.0155, 0.0145], legs: [0.5, 0.42, 0.33], skin: [0.05, 0.035, 0.032], horn: [0.42, 0.32, 0.21], hoof: [0.09, 0.07, 0.05], iris: [0.2, 0.105, 0.03], num: [0.62, 0, 0], num2: [0.045, 0, 0.3] },
    redneck: { body: [0.6, 0.51, 0.38], tip: [0.8, 0.71, 0.55], head: [0.13, 0.05, 0.023], legs: [0.55, 0.47, 0.37], skin: [0.27, 0.14, 0.11], horn: [0.45, 0.33, 0.21], hoof: [0.12, 0.08, 0.05], iris: [0.2, 0.105, 0.03], num: [0.4, 0, 0], num2: [0.2, 0, 0.3] },
    brown: { body: [0.062, 0.03, 0.0175], tip: [0.165, 0.075, 0.036], head: [0.016, 0.011, 0.01], legs: [0.022, 0.014, 0.011], patch: [0.5, 0.42, 0.32], skin: [0.028, 0.022, 0.022], horn: [0.3, 0.22, 0.14], hoof: [0.04, 0.032, 0.027], iris: [0.18, 0.09, 0.025], num: [1, 0, 0], num2: [0.06, 0, 0.3] },
    black: { body: [0.0105, 0.0092, 0.0092], tip: [0.05, 0.031, 0.022], head: [0.0085, 0.008, 0.0088], legs: [0.012, 0.01, 0.01], patch: [0.6, 0.54, 0.46], skin: [0.024, 0.02, 0.021], horn: [0.26, 0.2, 0.14], hoof: [0.035, 0.03, 0.026], iris: [0.18, 0.09, 0.025], num: [1, 0, 0], num2: [0.05, 0.9, 0.3] },
    grey: { body: [0.085, 0.08, 0.075], tip: [0.36, 0.34, 0.31], head: [0.013, 0.012, 0.013], legs: [0.016, 0.014, 0.014], skin: [0.03, 0.027, 0.028], horn: [0.3, 0.24, 0.17], hoof: [0.04, 0.035, 0.03], iris: [0.18, 0.09, 0.025], num: [1, 0, 0], num2: [0.09, 0, 0.3] },
  }, weights: { white: 5, redneck: 3, brown: 3, black: 2, grey: 1 },
};
export const build = () => fauna('sheep', meta.id, [{ form: 'ewe', coat: 'white', rot: 0.5 }, { form: 'ram', coat: 'redneck', rot: -0.45 }], 0.98);
