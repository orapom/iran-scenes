// The height of the land under the castles, anywhere: the real floor and ramps (plan.js), and on them what the
// elevation data is too coarse to show: silt ledges where the beds crop out, rills, mounds, low streaks, talus at the
// castles' feet, wind-laid swells of sand. `ground(x, z, o)` also says what lies there, for the material:
//   o.rock 0 sand floor .. 1 clay-silt; o.salt; o.ledge how broken; o.d metres inside the silt ground
import { simplex2, fbm2, smooth } from './noise.js';
import { road } from './road-line.js';

export function makeGround(P) {
  const n1 = simplex2(7), n2 = simplex2(19), n3 = simplex2(31), n4 = simplex2(43), n5 = simplex2(59);
  const o0 = {};
  // beds: the silt breaks into steps along level beds; f = a height, st = the bed's thickness, k = how sharp
  function terrace(h, st, k, wob) { const q = (h + wob) / st, i = Math.floor(q), f = q - i; return h + (smooth(0.5 - 0.5 * (1 - k), 0.5 + 0.5 * (1 - k), f) - f) * st * k; }
  // small forms fade out where the land is drawn too coarsely to hold them (`cell`: the mesh's spacing)
  return function ground(x, z, o = o0, cell = 0.5) {
    const inn = P.inside(x, z, 60);
    let edge = 1; if (!inn) edge = 0; else { const [x0, z0, x1, z1] = P.BOX; edge = smooth(60, 260, Math.min(x - x0, x1 - x, z - z0, z1 - z)); }
    let h = 0, rock = 0, salt = 0, d = -30, A = 6, led = 0;
    if (edge < 1) {
      // beyond the traced ground: the elevation data, its kaluts sharpened and cut into rows along the wind
      const fh = P.far(x, z), lo = P.farLow(x, z), up = fh - lo, along = fbm2(n3, x * 0.011, z * 0.0022, 3);
      const r = smooth(1.5, 8, up + along * 7); h = lo + Math.max(up, 0) * (0.75 + 0.5 * r) + r * (5 + 9 * along) * 0.8 - 1.0; rock = r; d = r * 30 - 6; A = 9;
    }
    if (edge > 0) {
      const wx = n2(x * 0.05, z * 0.05) * 1.6 + n3(x * 0.19, z * 0.19) * 0.5;
      const dd = P.rock(x, z) + wx, r = smooth(-1.5, 3.5, dd), a = P.rough(x, z), b = P.base(x, z);
      let g = b - 0.7 + smooth(-4, 16, dd) * 2.0;                                                  // the ramp's foot
      g += smooth(1, 14, dd) * Math.min(1, a / 9) * 2.2 * (0.5 + 0.5 * n1(x * 0.021, z * 0.012));  // mounds
      h = h * (1 - edge) + g * edge; rock = rock * (1 - edge) + r * edge; d = d * (1 - edge) + dd * edge; A = A * (1 - edge) + a * edge;
      salt = P.salt(x, z) * edge;
      const cd = P.castleDist(x, z);
      if (cd < 45) { const k = P.K[P.castleId(x, z)]; if (k) { const e = Math.max(0, 1 - cd / (k.H * 1.15)); h += k.H * 0.24 * e * e * edge; } }   // talus: fallen silt, concave
    }
    if (rock > 0.02) {
      const m = Math.min(1, A / 10), broad = fbm2(n4, x * 0.012, z * 0.009, 2);
      if (cell < 9) {
        led = smooth(-0.35, 0.1, broad + (m - 0.5) * 0.8) * smooth(1.5, 6, d) * rock;              // where beds crop out as ledges
        if (led > 0.01) h = h * (1 - led) + led * terrace(terrace(h, 2.9, cell < 2.5 ? 0.82 : 0.6, n1(x * 0.03, z * 0.03) * 1.2 + n3(x * 0.16, z * 0.16) * 0.4), 0.83, cell < 1.2 ? 0.4 : 0, n2(x * 0.08, z * 0.08) * 0.3 + n5(x * 0.4, z * 0.4) * 0.1);
        const rill = 1 - Math.abs(n2(x * 0.062 + n1(x * 0.02, z * 0.02) * 1.2, z * 0.05)); h -= rill * rill * rill * rill * 1.0 * m * rock * smooth(3, 12, d);
      }
      if (cell < 3) h += (n5(x * 0.11, z * 0.09) * 0.22 + n3(x * 0.34, z * 0.3) * 0.09) * rock * (0.4 + m) * (1 - led * 0.5);
    }
    // the floor: sand in long low swells across the wind, and thin tongues of drift
    const fl = 1 - rock;
    if (fl > 0.01) h += fl * (0.22 * n1(x * 0.018, z * 0.03) + (cell < 5 ? 0.07 * n2(x * 0.05, z * 0.13) : 0));
    // the road's bank
    if (edge > 0) { const q = road.at(x, z); if (q.d < 26) { const w = 1 - smooth(5.5, 20, q.d); h = h * (1 - w) + (road.level(q.s) ?? h) * w; rock *= 1 - w; salt *= 1 - w; led *= 1 - w; } }
    o.rock = rock; o.salt = salt; o.ledge = led; o.d = d; o.rough = A;
    return h;
  };
}
