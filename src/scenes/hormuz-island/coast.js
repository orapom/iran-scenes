// The lay of the land along the red beach on Hormuz's west coast. We stand on the beach looking north along it: the
// sea on the left, a narrow strand of red sand, and on the right a wall of cliffs 30-45 m high, fluted by gullies,
// running ahead to a higher headland that juts into the sea and fades into the haze. Beyond its tip, only sea.
// s = distance ahead (-z), d = distance inland from the water's edge, measured square to the shore.
import { simplex2, fbm2, ridged, smooth } from './noise.js';

// the water's edge, x at each s (a smooth curve through hand-placed points, read off the photos and the map)
const PTS = [[-300, 26], [-100, 3], [0, -9], [100, -20], [200, -31], [300, -41], [400, -53], [500, -69], [600, -92], [680, -113], [730, -125], [765, -124], [792, -104], [815, -52], [838, 60], [870, 400], [1400, 2000]];
const S0 = -300, S1 = 1400, NS = S1 - S0;
const shoreX = new Float32Array(NS + 1), shoreK = new Float32Array(NS + 1);
{
  const cr = (p0, p1, p2, p3, t) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
  let k = 0;
  for (let i = 0; i <= NS; i++) {
    const s = S0 + i;
    while (k < PTS.length - 2 && PTS[k + 1][0] <= s) k++;
    const a = PTS[Math.max(0, k - 1)], b = PTS[k], c = PTS[k + 1], d = PTS[Math.min(PTS.length - 1, k + 2)];
    shoreX[i] = cr(a[1], b[1], c[1], d[1], (s - b[0]) / (c[0] - b[0]));
  }
  for (let i = 0; i <= NS; i++) { const g = (shoreX[Math.min(NS, i + 1)] - shoreX[Math.max(0, i - 1)]) / 2; shoreK[i] = 1 / Math.sqrt(1 + g * g); }
}
function lookup(arr, s) {
  const f = Math.min(NS - 1e-3, Math.max(0, s - S0)), i = Math.floor(f), t = f - i;
  return arr[i] * (1 - t) + arr[i + 1] * t;
}
export const shoreAt = (s) => lookup(shoreX, s);

export function makeCoast() {
  const n1 = simplex2(11), n2 = simplex2(23), n3 = simplex2(37), n4 = simplex2(41);
  // d: inland distance from the water's edge, square to the shore (approximately)
  const dist = (x, z) => { const s = -z; return (x - lookup(shoreX, s)) * lookup(shoreK, s); };
  // the beach is ~16 m wide below us, narrowing ahead to a strip under the headland
  const beachW = (s) => 5 + 15 * Math.exp(-Math.max(0, s) / 240) + 2.2 * n1(s * 0.012, 3.1) - 2.5 * smooth(560, 720, s);
  // the slope's height: 26-34 m where we stand (a rubble apron, then broken rock in ledges), the headland rising to ~62 m
  const cliffH = (s) => 16 + 4 * n2(s * 0.006, 1.7) + 3 * n2(s * 0.03, 5.2) + 5 * smooth(150, 450, s) + 52 * smooth(470, 680, s) * (1 - smooth(800, 840, s)) - 10 * smooth(-60, -220, s);
  // the pinnacle on the headland's crest (a tower of dark rock, as in the photos from the beach)
  const SPIRE = { s: 742, d: 36, r: 10, h: 7 };                     // a knoll for the pinnacle (rocks.js) to stand on

  // land(x, z, o): the height; o gets what the colouring needs (d, cliff mask, layers)
  function land(x, z, o = {}) {
    const s = -z;
    let d = dist(x, z);
    const bw = beachW(s);
    // gullies: the soft red soil is cut by rain into branching runnels, main ones every 25-40 m and shallower ones
    // between, running straight down the slope and meandering a little; the spurs between them are rounded
    const warp = fbm2(n4, x * 0.03, z * 0.03, 2) * 6.0;
    const gq1 = n1((s + warp) * 0.028, 4.4 + d * 0.004), gq2 = n3((s + warp * 0.6) * 0.085, 1.3 + d * 0.012);
    const gm = Math.exp(-((gq1 / 0.16) ** 2)), gs = Math.exp(-((gq2 / 0.2) ** 2));
    const dw = d + fbm2(n4, x * 0.05, z * 0.05, 3) * 1.6;            // wobble of the slope foot in plan
    const foot = bw + 2.0 + gm * 2.5;                                 // the gullies' fans push the foot out onto the beach
    let y;
    if (d < 0) {
      // the sea floor: shelves out gently, a bit steeper under the headland
      y = d * (0.05 + 0.06 * smooth(500, 760, s)) - 0.15 * smooth(0, -3, d) - 1.2 * smooth(-1, -12, d);
    } else {
      // the beach: a gentle rise, a step at the swash line and a low berm where the bigger waves leave the shingle
      y = d * 0.05 + 0.18 * smooth(1.0, 2.2, d) + 0.3 * smooth(4.5, 8.0, d) + 0.05 * n1(x * 0.4, z * 0.4) + 0.02 * n2(x * 2.3, z * 2.3);
    }
    const yb = Math.max(0, bw) * 0.05 + 0.48;
    // scree: a low apron at the foot and a fan below each main gully, spilling onto the beach
    const fan = gm * smooth(foot - 9, foot + 2, dw) * (1 - smooth(foot + 2, foot + 14, dw)) * 1.8;
    const tal = smooth(foot - 5, foot + 1, dw) * (0.9 + 0.8 * (0.5 + 0.5 * n2(s * 0.07, 9.0))) + fan + smooth(foot - 3, foot, dw) * 0.25 * fbm2(n1, x * 0.4, z * 0.4, 2);
    // the slope: a concave apron, steepening up the face, easing off at the crest, all in soft weathered soil
    const H = cliffH(s), run = 8 + H * (1.0 + 0.3 * n2(s * 0.02, 3.3));
    const u = (dw - foot) / run;
    let c = 0, hC = 0, rough = 0, gully = 0;
    if (u > 0) {
      const v = Math.min(1, u);
      c = v < 0.4 ? 0.3 * Math.pow(v / 0.4, 1.4) : 0.3 + 0.7 * smooth(0.4, 1.0, v) ** 0.85;
      hC = H * c;
      gully = gm * (1.0 + 0.09 * H) + gs * (0.5 + 0.025 * H);
      hC -= gully * smooth(0.04, 0.4, v) * (1 - smooth(0.9, 1.0, v));
      // beds: the harder ones hold low steps on the upper face, the soft ones between round off
      const tilt = s * 0.035 + x * 0.01, bedH = 3.0 + 1.2 * (0.5 + 0.5 * n2(s * 0.01, 7.7));
      const yt = hC + tilt, f = yt / bedH - Math.floor(yt / bedH);
      const terr = (Math.floor(yt / bedH) + smooth(0.3, 1.0, f)) * bedH - tilt;
      const rocky = smooth(0.45, 0.7, v) * (1 - smooth(0.95, 1.05, v)) * (0.4 + 0.6 * smooth(150, 400, s));
      hC += (terr - hC) * 0.4 * rocky;
      // soft lumps: rounded hummocks of soil and buried blocks, a little finer erosion
      rough = fbm2(n1, s * 0.05, dw * 0.05 + 7.0, 3) * 1.4 * smooth(0.05, 0.4, v) + fbm2(n2, x * 0.25, z * 0.25, 2) * 0.3 * smooth(0, 0.3, v)
        + fbm2(n3, x * 0.8, z * 0.8, 2) * 0.14 * smooth(0, 0.2, v);   // rubble: small lumps
      hC += rough;
    }
    // the hills behind: rolling, gullied, rising inland
    const back = Math.max(0, dw - foot - run);
    const hill = back > 0 ? (16 * (0.5 + 0.5 * fbm2(n2, x * 0.006, z * 0.006, 4)) + 12 * ridged(n1, x * 0.012, z * 0.012, 4)) * smooth(0, 160, back) : 0;
    // the spire
    const sd = Math.hypot(s - SPIRE.s, d - SPIRE.d), spire = SPIRE.h * smooth(SPIRE.r, SPIRE.r * 0.35, sd) * (0.85 + 0.15 * n3(s * 0.3, d * 0.3));
    const yl = Math.max(y, 0) + tal + hC + hill + spire;
    y = d < 0 ? Math.min(y, yl) : yl;
    // the headland's sea front: where the beach pinches out, the cliff drops straight into the water
    o.d = d; o.s = s; o.cliff = Math.max(smooth(0.02, 0.2, u) * (d > 0 ? 1 : 0.4), smooth(0.5, 3, spire)); o.talus = tal > 0.2 ? smooth(0.2, 1.5, tal) * (1 - o.cliff) : 0;
    o.gully = gully; o.fan = fan; o.H = H; o.top = smooth(0.95, 1.05, u) * smooth(0, 1, back); o.yb = yb; o.u = u; o.far = smooth(420, 620, s);
    return y;
  }
  return { land, dist, beachW, cliffH, SPIRE };
}
