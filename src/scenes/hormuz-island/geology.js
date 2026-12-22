// What the ground is made of, place by place: the coloured rocks and soils of the salt dome. Zones and their colours were
// read off the satellite view and the photos (places/hormuz-island/NOTES.md#geology): a red-brown core, rings of maroon,
// ochre and grey-brown round it, cream and white gypsum and salt cliffs, tan plains with scrub, and the red ochre of the
// beach on the south shore. paint() gives a point's colour and how much salt, soil and scrub it carries.
import { Color } from 'three';
import { simplex2, smooth } from './noise.js';

const H = (h) => new Color(h);
export const C = {
  red: H('#a8604f'), blood: H('#a55045'), slope: H('#9c7468'), maroon: H('#77534f'), purple: H('#8a6b68'), brown: H('#846c5d'), dark: H('#65564e'),
  ochre: H('#ab9069'), yellow: H('#bfa678'), cream: H('#cfc0a2'), white: H('#ddd6ca'), grey: H('#92897d'), green: H('#918d76'),
  pink: H('#b98f84'), tan: H('#b39a75'), plain: H('#a88a69'), sand: H('#d8b29b'), sandPale: H('#e2c6af'), sandGrey: H('#857a74'), sandWet: H('#8a5a4a'), shelf: H('#544943'), mud: H('#7d7560'), core: H('#94695c'), road: H('#a5806f'), asphalt: H('#7d7671'), track: H('#b58372'),
};
// e, n, radius along, across, turn, colour, strength, salt
const Z = [
  // round the red beach
  [58, 6, 90, 34, 0.15, 'blood', 1, 0], [170, 62, 120, 15, 0.42, 'red', 0.95, 0], [40, -34, 60, 22, 0, 'blood', 0.75, 0.1], [90, -25, 26, 9, 0.2, 'red', 1, 0],
  [250, -20, 260, 45, 0, 'slope', 0.85, 0.22], [290, 45, 95, 42, 0, 'maroon', 0.95, 0.12], [250, 16, 15, 9, 0.5, 'white', 0.9, 0.8], [300, 36, 13, 5, 0.3, 'white', 1, 0.9], [262, 44, 9, 4, -0.6, 'white', 1, 0.9], [215, -14, 40, 12, 0, 'cream', 0.5, 0.5], [330, -14, 34, 14, 0, 'cream', 0.5, 0.6],
  [400, -10, 80, 34, 0, 'purple', 0.85, 0.35], [470, 86, 26, 40, 0, 'white', 1, 1], [560, 92, 70, 18, 0, 'cream', 0.8, 0.5],
  [540, 25, 48, 60, 0.2, 'dark', 0.75, 0], [596, -6, 34, 58, 0, 'yellow', 1, 0.08], [606, 46, 22, 30, 0, 'ochre', 1, 0], [585, -46, 90, 14, 0, 'yellow', 0.9, 0], [660, 10, 36, 60, 0, 'maroon', 0.9, 0],
  [805, 52, 100, 34, -0.1, 'white', 1, 1], [1010, 66, 170, 32, 0.22, 'white', 0.95, 0.9], [1230, 120, 160, 40, 0.3, 'white', 0.8, 0.85], [1100, -30, 160, 75, 0.2, 'purple', 0.95, 0.1], [1180, -75, 90, 30, 0.3, 'cream', 0.55, 0.3], [1060, 0, 90, 34, 0.3, 'dark', 0.7, 0],
  [-214, -12, 88, 58, 0, 'yellow', 0.95, 0.05], [-300, 40, 150, 42, -0.3, 'maroon', 0.9, 0.05], [-390, 0, 90, 60, -0.3, 'purple', 0.9, 0.1], [-210, 140, 130, 22, -0.35, 'red', 0.6, 0.1], [-75, 72, 26, 13, -0.3, 'white', 0.8, 0.9],
  [-330, 270, 190, 130, -0.5, 'tan', 1, 0], [-160, 440, 170, 170, 0, 'tan', 1, 0], [60, 270, 80, 90, 0, 'tan', 0.9, 0],
  [318, 363, 62, 72, 0, 'white', 1, 1], [400, 360, 40, 60, 0, 'cream', 0.8, 0.4], [1000, 492, 70, 55, 0.6, 'white', 0.9, 0.9], [850, 252, 130, 32, 0.2, 'white', 0.9, 0.9], [1190, 300, 180, 34, 0.35, 'cream', 0.85, 0.7], [860, 545, 130, 42, 0.5, 'ochre', 0.7, 0.3],
  // the south-west cliffs: cream marl
  [-2000, 440, 900, 130, -0.42, 'cream', 0.9, 0.1], [-3000, 1020, 520, 170, -0.65, 'cream', 0.85, 0.1], [-1480, 640, 280, 220, 0, 'green', 0.5, 0],
  // white salt and gypsum inland
  [-1530, 1300, 420, 70, -0.52, 'white', 1, 1], [-2820, 2290, 170, 90, -0.7, 'white', 0.95, 1], [-3130, 2600, 160, 60, -0.8, 'white', 0.8, 0.9], [-3900, 2030, 110, 50, -0.3, 'white', 0.9, 0.9], [-3050, 1560, 160, 60, 0.1, 'white', 0.8, 0.8], [-2230, 1900, 150, 60, -0.3, 'green', 0.7, 0.4],
  [500, 2790, 190, 150, 0.6, 'white', 1, 1], [980, 1850, 150, 60, 0.4, 'white', 1, 1], [140, 1760, 130, 50, 0, 'yellow', 1, 0.3], [1430, 1540, 150, 60, 0.4, 'green', 0.5, 0.3], [2170, 3260, 70, 260, 0.1, 'white', 1, 1], [1480, 3400, 80, 330, 0.15, 'white', 0.8, 0.8], [2330, 2830, 70, 220, -0.15, 'white', 0.8, 0.9],
  [820, 4960, 150, 120, -0.5, 'white', 1, 1], [2790, 4450, 330, 90, -0.55, 'white', 0.95, 0.9], [540, 5700, 90, 100, 0, 'red', 0.8, 0], [-1150, 2670, 90, 60, 0, 'white', 0.9, 0.9],
  // the rainbow valley: every colour in bands
  [-2560, 1870, 260, 190, -0.5, 'red', 0.55, 0.2], [-2420, 1720, 90, 60, -0.5, 'yellow', 0.7, 0.2], [-2480, 1980, 80, 60, 0.3, 'purple', 0.8, 0.1],
  [-1095, 7390, 95, 130, 0.15, 'pink', 1, 0], [-1085, 7430, 28, 34, 0.15, 'blood', 0.7, 0], [-1105, 7350, 40, 12, 0.4, 'red', 0.5, 0], [-1060, 7520, 40, 60, 0.2, 'red', 0.7, 0],   // the castle's court and the boatyard
  [1728, 6087, 330, 260, 0, 'mud', 0.9, 0],   // the mangrove lagoon
  // the east: black hill, saffron valley
  [3630, 3225, 160, 130, 0, 'dark', 0.9, 0], [1860, 3800, 220, 160, 0.4, 'ochre', 0.7, 0.1],
];
const zones = Z.map(([e, n, a, b, t, c, k, salt]) => ({ e, n, a, b, c: Math.cos(t), s: Math.sin(t), col: C[c], k, salt, R: Math.max(a, b) * 1.4 }));
const ZC = new Map();
zones.forEach((z) => { for (let i = Math.floor((z.e - z.R) / 256); i <= Math.floor((z.e + z.R) / 256); i++) for (let j = Math.floor((z.n - z.R) / 256); j <= Math.floor((z.n + z.R) / 256); j++) { const q = i * 4096 + j; if (!ZC.has(q)) ZC.set(q, []); ZC.get(q).push(z); } });

export const CORE = [-610, 3760];   // the middle of the dome's rings
export function makeGeology() {
  const n1 = simplex2(301), n2 = simplex2(302), n3 = simplex2(303);
  // paint(o, y, ny, c, m): o from terrain.land, y the height, ny the upward part of the normal; c: Color out;
  // m: [salt 0..1, rock 0..1 (else soil), scrub 0..1, beach 0..1]
  return function paint(o, y, ny, c, m) {
    const { e, n, d, bw, rk } = o;
    const v1 = n1(e * 0.012, n * 0.012), v2 = n2(e * 0.045, n * 0.045), v3 = n3(e * 0.16, n * 0.16);
    const ce = e - CORE[0], cn = (n - CORE[1]) * 1.12, rho = Math.hypot(ce, cn);
    const core = smooth(1450, 1150, rho + 80 * v1), ring = smooth(2700, 2200, rho) * (1 - core);
    // the plains: tan silt with pinker washes; the hills: brown and maroon, banded round the dome
    c.copy(C.plain).lerp(C.tan, 0.5 + 0.5 * v1).lerp(C.grey, 0.25 * smooth(0.1, 0.7, v2));
    let salt = 0.05, scrub = smooth(0.25, 0, rk) * smooth(-0.4, 0.5, v1 + v2) * 0.8;
    const hill = smooth(0.08, 0.45, rk);
    if (hill > 0) {
      const th = Math.atan2(cn, ce), b = n3(rho * 0.018 + 0.6 * v1, th * 2.2), b2 = n1(rho * 0.05, th * 5 + 9), s = n2(e * 0.004, n * 0.004);
      let q = T.copy(C.brown).lerp(C.dark, smooth(0, 0.6, v2) * 0.5).lerp(C.maroon, smooth(0.05, 0.5, s + 0.3 * v1) * 0.6);
      q.lerp(C.ochre, smooth(0.25, 0.6, v1 - 0.4 * s) * 0.5).lerp(C.cream, smooth(0.62, 0.8, v2 * 0.6 + v1 * 0.5) * 0.7);
      if (ring > 0) q.lerp(b > 0.35 ? C.ochre : b > 0 ? C.core : b > -0.4 ? C.maroon : C.brown, ring * 0.6).lerp(C.red, ring * 0.4 * smooth(0.4, 0.7, b2));
      if (core > 0) { q.lerp(C.core, core * 0.85).lerp(C.maroon, core * 0.4 * smooth(0, 0.6, v2)); }
      salt += 0.25 * smooth(0.55, 0.8, v1 * 0.5 + v2 * 0.6);
      c.lerp(q, hill); scrub = Math.max(scrub, 0.35 * core, 0.25 * smooth(0.75, 0.95, ny) * hill * smooth(-0.2, 0.4, v2));
    }
    const L = ZC.get(Math.floor(e / 256) * 4096 + Math.floor(n / 256));
    if (L) for (const z of L) {
      const x = e - z.e, w = n - z.n, r = Math.hypot((x * z.c + w * z.s) / z.a, (w * z.c - x * z.s) / z.b) + 0.2 * v2 + 0.12 * v3;
      const k = smooth(1.12, 0.82, r) * z.k; if (k <= 0) continue;
      c.lerp(z.col, k); salt += (z.salt - salt) * k; scrub *= 1 - 0.9 * k * (z.col === C.tan ? 0 : 1);
    }
    if (e > -120 && e < 560 && n < 120 && rk > 0.2) {   // the slope over the beach is no one colour: mauve-grey rock, dark outcrops, pink dust (x62)
      const p1 = n1(e * 0.05 + 7, n * 0.07), p2 = n3(e * 0.021, n * 0.035 + 3); c.lerp(C.purple, 0.6 * smooth(0.12, 0.5, p1)).lerp(C.dark, 0.6 * smooth(0.25, 0.55, p2 + 0.4 * v3)).lerp(C.pink, 0.45 * smooth(0.2, 0.6, -p1 + 0.3 * v3));
      if (p2 < -0.35) salt += 0.12;
    }
    c.multiplyScalar(1 - 0.12 * Math.min(1, o.gully));
    // the washed-down foot of the slope and the beach: pale pink-tan sand, grey-brown where the black iron sand gathers
    const beach = d < 1e9 ? smooth(bw + 5, bw - 1, d) * (1 - o.shelf) : 0;
    if (beach > 0) {
      const redB = smooth(-140, -20, e) * smooth(700, 520, e) * (n < 60 ? 1 : 0), S = T.copy(C.tan).lerp(C.sand, 0.35 + 0.65 * redB).lerp(C.sandPale, 0.5 * smooth(10, 20, d) * (0.5 + 0.5 * v2));
      S.lerp(C.sandGrey, (0.12 + 0.5 * smooth(0.15, 0.6, v2 * 0.7 + 0.5 * v1)) * smooth(5, 10, d));
      c.lerp(S, beach);
      if (o.rocky > 0.5) c.lerp(C.shelf, 0.35 * beach);
    }
    if (d < 1) c.lerp(C.sandWet, smooth(1, -3, d) * 0.7);
    if (o.shelf) c.copy(C.shelf).lerp(C.maroon, 0.25 + 0.2 * v2);
    if (o.road) { c.lerp(o.road === 2 ? T.copy(C.road).lerp(C.asphalt, 0.85 * smooth(250, 900, Math.hypot(e - 60, n - 30))) : T.copy(C.track).lerp(C.plain, 0.6 * smooth(400, 1500, Math.hypot(e, n))), 0.85 * smooth(0.9, -0.4, o.rd)); salt *= 0.2; scrub = 0; }
    m[0] = salt * (1 - beach); m[1] = Math.min(1, (rk * 0.7 + smooth(0.9, 0.6, ny) * 0.6) * (1 - beach) * (o.road ? 0.1 : 1) + o.shelf); m[2] = scrub * (1 - beach); m[3] = beach;
  };
}
const T = new Color();
