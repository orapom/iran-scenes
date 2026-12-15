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
  // the beach is ~21 m wide where we stand, narrowing ahead to a strip under the headland
  const beachW = (s) => 4.5 + 16.5 * Math.exp(-Math.max(0, s) / 210) + 2.2 * n1(s * 0.012, 3.1) - 2.5 * smooth(560, 720, s);
  // the slope's height: 26-34 m where we stand (a rubble apron, then broken rock in ledges), the headland rising to ~62 m
  const cliffH = (s) => 23 + 4 * n2(s * 0.006, 1.7) + 3 * n2(s * 0.03, 5.2) + 12 * smooth(150, 450, s) + 26 * smooth(480, 690, s) * (1 - smooth(800, 840, s)) - 10 * smooth(-60, -220, s);
  // the pinnacle on the headland's crest (a tower of dark rock, as in the photos from the beach)
  const SPIRE = { s: 708, d: 70, r: 7, h: 22 };

  // land(x, z, o): the height; o gets what the colouring needs (d, cliff mask, layers)
  function land(x, z, o = {}) {
    const s = -z;
    let d = dist(x, z);
    const bw = beachW(s);
    // gullies and buttresses: the slope foot steps in and out, the face is cut by sharp V ravines every 10-25 m
    const rid = ridged(n3, s * 0.035, 0.37, 3), g = rid * 4.0 + n3(s * 0.05, x * 0.02) * 1.2;
    const dw = d + fbm2(n4, x * 0.05, z * 0.05, 3) * 2.2;            // wobble of the face in plan
    const foot = bw + 2.5 - g * 0.6;
    let y;
    if (d < 0) {
      // the sea floor: shelves out gently, a bit steeper under the headland
      y = d * (0.05 + 0.06 * smooth(500, 760, s)) - 0.15 * smooth(0, -3, d) - 1.2 * smooth(-1, -12, d);
    } else {
      // the beach: a gentle rise, a step at the swash line and a low berm where the bigger waves leave the shingle
      y = d * 0.05 + 0.18 * smooth(1.0, 2.2, d) + 0.3 * smooth(4.5, 8.0, d) + 0.05 * n1(x * 0.4, z * 0.4) + 0.02 * n2(x * 2.3, z * 2.3);
    }
    const yb = Math.max(0, bw) * 0.05 + 0.48;
    // talus: a cone of fallen rubble at the foot, lumpy with blocks
    const tal = smooth(foot - 6.5, foot + 0.5, dw) * (1.4 + 2.2 * (0.5 + 0.5 * n2(s * 0.07, 9.0))) + smooth(foot - 4, foot, dw) * 0.5 * ridged(n1, x * 0.35, z * 0.35, 2);
    // the slope: a rubble apron at ~35 deg, then broken rock at 55-70 deg in ledges, cut by gullies, up to the crest
    const H = cliffH(s) - g * 1.6, run = 6 + H * (0.85 + 0.3 * n2(s * 0.02, 3.3));
    const u = (dw - foot) / run;
    let c = 0, hC = 0, rough = 0;
    if (u > 0) {
      const v = Math.min(1, u);
      // profile: concave apron (to ~30% of the height), then the steeper rock, easing off at the crest
      c = v < 0.38 ? 0.3 * Math.pow(v / 0.38, 1.25) : 0.3 + 0.7 * smooth(0.38, 1.0, v) ** 0.8;
      hC = H * c;
      // V gullies: narrow, sharp-floored ravines, deeper up the face; the ribs between them stand proud
      const gq = n1(s * 0.028 + dw * 0.02, 4.4) + 0.25 * n3(s * 0.09, dw * 0.05), gully = Math.pow(Math.max(0, 1 - Math.abs(gq) * 2.6), 2.0);
      hC -= gully * (1.2 + 0.08 * H) * smooth(0.15, 0.6, v) * (1 - smooth(0.92, 1.0, v));
      // strata: beds dipping gently ahead; each harder bed holds a ledge, the softer ones between erode to risers
      const tilt = s * 0.035 + x * 0.01;
      const bedH = 2.6 + 1.2 * (0.5 + 0.5 * n2(s * 0.01, 7.7));
      const yt = hC + tilt, f = yt / bedH - Math.floor(yt / bedH);
      const terr = (Math.floor(yt / bedH) + smooth(0.45, 1.0, f)) * bedH - tilt;
      const rocky = smooth(0.3, 0.5, v) * (1 - smooth(0.95, 1.05, v));
      hC = hC + (terr - hC) * 0.6 * rocky;
      // broken rock: angular knobs and blocks on the face, gravel lumps on the apron
      rough = fbm2(n1, s * 0.04, hC * 0.06 + 7.0, 2) * 2.6 * smooth(0.2, 0.5, v) + (fbm2(n4, s * 0.1, hC * 0.13 + dw * 0.05, 3) * 1.4 + (ridged(n3, s * 0.3, hC * 0.3 + dw * 0.1, 2) - 0.3) * 0.6) * rocky + fbm2(n2, x * 0.6, z * 0.6 + hC * 0.5, 2) * 0.35 * smooth(0, 0.3, v);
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
    o.H = H; o.top = smooth(0.95, 1.05, u) * smooth(0, 1, back); o.yb = yb; o.u = u; o.far = smooth(420, 620, s);
    return y;
  }
  return { land, dist, beachW, cliffH };
}
