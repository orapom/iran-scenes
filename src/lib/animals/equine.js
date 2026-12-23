// What the donkey and the mule share: the coat's painter in the donkey's own measures, the mule's stretched onto them (sculpt/gen.mjs).
const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const cap = (c) => { const k = Math.min(1, 0.78 / Math.max(...c)); return c.map((v) => v * k); };   // no lighter than wool, and the hue kept
// one coat from another: every hair colour times m; the hooves are horn and keep their own (a tint over the whole animal turned them blue)
export const dye = (C, m, over = {}) => ({ ...C, ...Object.fromEntries(['base', 'pale', 'dark', 'muzzle', 'mane', 'legs'].map((k) => [k, cap(C[k].map((v, i) => v * m[i]))])), ...over });
// o: { leg, neck } as in the generator; C: { base, pale, dark, muzzle, mane, stripe: 0..1 the shoulder cross, legs }
export function equinePaint(C, { leg = 1, neck = 1, ear = 1 } = {}) {
  const U = 0.7 * (leg - 1);
  return (x0, y0, z0) => {
    let x = Math.abs(x0), y = y0 < 0.7 * leg ? y0 / leg : y0 - U, z = z0;
    if (z0 > 0.42 && y > 0.92) { const k = neck, w = sm(0.42, 0.55, z0); y = y + ((0.98 + (y - 0.98) / k) - y) * w; z = z + ((0.42 + (z0 - 0.42) / k) - z) * w; }
    let c = C.base;
    if (z < 0.6) c = mix(c, C.pale, sm(0.7, 0.57, y) * sm(0.44, 0.52, y) * sm(0.19, 0.1, x) * 0.9);   // belly
    if (y < 0.56) c = mix(c, C.legs, sm(0.58, 0.4, y)); if (Math.abs(y - 0.42) < 0.05) c = mix(c, C.dark, 0.18);
    c = mix(c, C.dark, 0.25 * sm(0.93, 1.03, y) * (z < 0.4 ? 1 : 0));
    if (z > 0.7) {
      const e = Math.hypot(x - 0.062, y - 1.206, z - 0.838); c = mix(c, C.pale, 0.75 * sm(0.052, 0.026, e));   // the pale ring round the eye
      const m = z * 0.72 - y * 0.69; c = mix(c, C.muzzle, sm(-0.075, -0.015, m) * (y < 1.0 ? 0.55 : 1)); if (y < 1.045 && z > 1.0) c = mix(c, C.dark, 0.45); }   // muzzle, dark round the nostrils
    if (z > 0.38 && z < 0.76 && x < 0.03 && y > 1.055 + (z - 0.42) * 1.03) c = C.mane;
    if (z < 0.4 && z > -0.57 && x < 0.024 && y > 0.9) c = mix(c, C.dark, 0.85 * C.stripe); if (Math.abs(z - 0.29) < 0.02 && y > 0.74 && x > 0.02) c = mix(c, C.dark, 0.8 * C.stripe * sm(0.74, 0.84, y));
    const E = 1.33 + (y - 1.33) / (y > 1.33 ? ear : 1); if (y > 1.34 && z < 0.8) { if (E > 1.55) c = mix(c, C.dark, 0.8); else if (z > 0.7) c = mix(c, C.pale, 0.35); }
    if (z < -0.585 && y < 0.66 && x < 0.06) c = C.mane; if (C.fullTail && z < -0.58 && x < 0.075 && y < 0.9) c = C.mane;
    if (y < 0.076) c = mix(C.hoof || [0.085, 0.075, 0.065], mix(c, C.dark, 0.3), sm(0.062, 0.076, y));   // the horn, and the darker hair of the coronet above it
    return c;
  };
}
// the joints of an equine, from the same measures (hide.js)
export function equineRig({ leg = 1, neck = 1, ear = 1 } = {}) {
  const U = 0.7 * (leg - 1), Y = (v) => (v < 0.7 ? v * leg : v + U), N = (x, y, z) => [x * (1 + (neck - 1) * 0.5), Y(0.98) + (y - 0.98) * neck, 0.42 + (z - 0.42) * neck];
  return {
    fore: { y: Y(0.7), z: 0.3, knee: [Y(0.415), 0.3] }, hind: { y: Y(0.7), z: -0.36, knee: [Y(0.45), -0.46] }, in: 0.042, reach: 0.17, blend: 0.2 * leg, knee: 0.03, fold: 0.75, swing: 0.34, order: 1.5708,
    // c: where the neck leaves the body, poll: its end, head: the plane between neck and head (a point, its normal, half the bend's width), tack: what is worn in front of this z moves with it
    neck: { c: [Y(0.95) - 0.04 * neck, 0.42 - 0.04 * neck], poll: N(0, 1.262, 0.72).slice(1), head: { p: N(0, 1.25, 0.695).slice(1), n: [0.3, 0.954], w: 0.085 * neck }, under: 0.55, tack: 0.6 + 0.3 * (neck - 1), pose: { level: [0.74, 0.34], low: [1.36, 0.74] }, low: 0.1, nod: 0.05, graze: 0.17, look: 0.15 }, ear: { y: N(0, 1.34, 0)[1], z: N(0, 0, 0.7)[2], amp: 0.45 },
    tail: { z: -0.56, y: Y(0.94), sway: 0.24 }, bob: 0.009, roll: 0.008, eye: { p: N(0.066, 1.206, 0.842), r: 0.0165 * neck }, stride: 4 * Y(0.7) * Math.sin(0.34),
  };
}
