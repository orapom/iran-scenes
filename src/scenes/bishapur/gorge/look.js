// The colours of the ground in Tang-e Chogan, for every ring of land (landscape.js's groundLook asks here once the gorge's own land
// begins): the pale limestone gravel of the river, damp and dark by the water; the trodden gravel of the path and the road's
// shoulders; the green strip at the cliffs' feet (f153, b101); the orchards' tilled earth; the hill S of the mouth, buff scree
// and broken beds with grass between (b087, f156).
import { THREAD, STREAM, PATH_N, ROAD, ORCHARD, CAUSEWAY, STEPS, rockN, rockS, nearest, inPoly, sm, mix } from './plan.js';
import { onSkirt, rubbleAt, seg, inside, TERRACE } from '../fortress/plan.js';

const line = (P, x, z) => Math.abs(nearest(P, x, z).d);
const K = { gravel: [0.86, 0.79, 0.67], cobble: [0.55, 0.5, 0.42], bar: [0.3, 0.31, 0.15], damp: [0.2, 0.18, 0.13], path: [0.66, 0.59, 0.47], grass: [0.13, 0.165, 0.055], dry: [0.36, 0.31, 0.19], soil: [0.31, 0.24, 0.16], tilled: [0.24, 0.17, 0.11], buff: [0.5, 0.41, 0.28], hillgrass: [0.35, 0.315, 0.18] };
const lerp = (o, c, k) => { o.r = mix(o.r, c[0], k); o.g = mix(o.g, c[1], k); o.b = mix(o.b, c[2], k); };

// writes the colour into out, returns how much of it is bare rock (drawn by the terrain's shader)
export function gorgeLook(x, z, slope, fbm, out, whole) {
  const n = fbm(x * 0.03 + 7, z * 0.03, 3), m = fbm(x * 0.13, z * 0.13 + 5, 2), f = fbm(x * 0.5, z * 0.5, 2);
  const q = nearest(THREAD, x, z), W = mix(THREAD[q.k][q.d > 0 ? 2 : 3], THREAD[q.k + 1][q.d > 0 ? 2 : 3], q.t), a = Math.abs(q.d);
  const dN = rockN(x, z).d, dS = rockS(x, z).d;
  if (dS > 0 && onSkirt(x, z)) {   // the fortress's hill: buff earth and rubble, grass and weeds in patches, green in the hollows (q01, f248, f002; satellite picture)
    const rb = rubbleAt(x, z, fbm), on = inside(TERRACE, x, z), river = sm(75, 50, dS) * sm(880, 900, x);
    out.setRGB(0.76, 0.57, 0.37); lerp(out, [0.36, 0.335, 0.18], sm(0.45, 0.62, n) * 0.7); lerp(out, [0.24, 0.25, 0.11], sm(0.53, 0.68, m * 0.6 + n * 0.4) * 0.6); lerp(out, [1.0, 0.8, 0.56], rb * 0.75 * (0.5 + f)); { const g = fbm(x * 0.9 + 3, z * 0.9, 2); out.multiplyScalar(0.72 + 0.62 * sm(0.3, 0.7, g)); } if (on) lerp(out, [0.5, 0.41, 0.27], 0.5); if (whole) lerp(out, [0.5, 0.4, 0.27], 0.45); else { const k = sm(800, 850, x); out.r *= 1 + 0.17 * k; out.g *= 1 + 0.02 * k; out.b *= 1 - 0.13 * k; } out.multiplyScalar(0.78 + f * 0.42);
    return river * sm(0.6, 0.95, slope);
  }
  if (dN > 0 || dS > 0) {
    out.setRGB(...K.buff); lerp(out, K.soil, sm(0.45, 0.65, m) * 0.5); lerp(out, K.hillgrass, sm(0.44, 0.62, n) * (slope < 0.75 ? 0.75 : 0.2)); out.multiplyScalar(0.8 + f * 0.4);
    return dN > 0 ? 1 : mix(0.35 * sm(0.5, 0.62, m), 1, sm(0.55, 0.95, slope));
  }
  out.setRGB(...K.soil); lerp(out, K.dry, sm(0.35, 0.6, n)); lerp(out, K.grass, sm(0.42, 0.6, m + (n - 0.5) * 0.6) * 0.85);
  if (dN > -9) lerp(out, K.grass, sm(-9, -3, dN) * 0.75 * sm(0.3, 0.55, m + 0.1));
  if (inPoly(ORCHARD, x, z) && !whole) { out.setRGB(...K.tilled); lerp(out, K.grass, 0.35 + 0.4 * n); }
  const st = line(STREAM, x, z); if (st < 8) lerp(out, K.grass, sm(8, 3, st) * 0.8); if (st < 2) lerp(out, K.damp, sm(2, 1, st));
  const g = sm(W + 4, W - 2, a + (m - 0.5) * 8);
  if (g > 0) { lerp(out, K.gravel, g); lerp(out, K.cobble, g * sm(0.4, 0.62, f * 0.6 + m * 0.4) * 0.3); lerp(out, K.bar, g * sm(0.5, 0.62, n * 0.55 + m * 0.45 + 0.1 * sm(10, W, a)) * sm(9, 16, a) * 0.34); if (a < 9) lerp(out, K.damp, sm(8, 4.2, a) * 0.8); }
  // the flat between the river and the road, W of the weir: brush and dry grass (satellite picture)
  if (x < 900 && z > -470) { lerp(out, K.dry, 0.5 * sm(900, 860, x) * (1 - g)); lerp(out, K.hillgrass, sm(0.4, 0.6, m * 0.5 + n * 0.5) * 0.7 * (1 - g)); }
  const p = Math.min(line(PATH_N, x, z), line(CAUSEWAY, x, z) + 0.8, line(STEPS, x, z) + 0.9); const wide = 6.5 * sm(892, 915, x) * sm(1012, 990, x); if (p < 7 + wide) lerp(out, K.path, sm(3.6 + wide, 1.8 + wide * 0.8, p + (m - 0.5) * 1.5) * 0.92);   // (before III and IV a broad gravelled place: b101, f158)
  // the gravelled place before relief IV, where groups stop (f158), and the one before II (b095)
  const s4 = Math.hypot(x - 985, (z + 421) * 1.4), s2 = Math.hypot((x - 1054) * 0.62, z + 191); lerp(out, K.path, Math.max(sm(17, 11, s4), sm(9, 5, s2)) * 0.8 * sm(0.62, 0.45, m));
  const r = line(ROAD, x, z); if (r < 11) lerp(out, whole ? K.soil : K.path, sm(whole ? 4 : 10, whole ? 1.5 : 6, r + (m - 0.5) * 3) * 0.85);
  out.multiplyScalar(0.86 + f * 0.28);
  return 0;
}
