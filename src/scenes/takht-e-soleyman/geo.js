// The lay of the land at Takht-e Soleyman, in site metres: x east, z south, y up, the spring lake's middle at the
// origin and its water at y = 0. Taken from the excavation plans: the lake ~80 m east-west by ~100 m north-south,
// tipped a little NNE; the oval ring wall (38 round towers) ~310 x 400 m, its middle ~20 m west and ~50 m north of the
// lake; the platform of travertine laid down by the spring stands ~20 m over the valley; Zendan-e Soleyman, the hollow
// cone of an older spring, rises ~100 m from the plain 2.4 km to the west-north-west.
import { simplex2, fbm2, ridged, smooth, softRidged } from './noise.js';

export const LAKE = { a: 40, b: 50, rot: 0.26 };
export const RING = { cx: -21, cz: -47, A: 152, B: 198 };
export const ZENDAN = { x: -2260, z: -930, base: -46, h: 104, r0: 170, r1: 40 };
// the view: from raised ground on the south-south-east shore, across the lake to the north-west
export const CAM_SITE = { x: 30, z: 61 }, LOOK_SITE = { x: -60, z: -38 };
// turn the site so the view looks down -z (the engine's flock and the sky expect that)
export const ROT = -Math.atan2(-(LOOK_SITE.x - CAM_SITE.x), -(LOOK_SITE.z - CAM_SITE.z));
const cR = Math.cos(ROT), sR = Math.sin(ROT);
export const toWorld = (x, z) => [x * cR + z * sR, -x * sR + z * cR];
export const toSite = (x, z) => [x * cR - z * sR, x * sR + z * cR];

const n1 = simplex2(31), n2 = simplex2(32), n3 = simplex2(33), n4 = simplex2(34);

// the lake's edge: distance from the middle at angle th (site), an ellipse with soft lobes
export function lakeR(th) {
  const c = Math.cos(th - LAKE.rot), s = Math.sin(th - LAKE.rot);
  const e = 1 / Math.sqrt((c * c) / (LAKE.a * LAKE.a) + (s * s) / (LAKE.b * LAKE.b));
  return e * (1 + 0.045 * Math.sin(3 * th + 1.1) + 0.03 * Math.sin(5 * th + 2.3) + 0.018 * Math.sin(9 * th + 0.4) + 0.012 * n4(Math.cos(th) * 3, Math.sin(th) * 3));
}
// signed distance (m, approximate) from the lake's edge: < 0 in the water
export function lakeD(x, z) { const r = Math.hypot(x, z); return r - lakeR(Math.atan2(z, x)); }
export function lakeOutline(n = 256, grow = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const th = (i / n) * Math.PI * 2, r = lakeR(th) + grow; pts.push([Math.cos(th) * r, Math.sin(th) * r]); }
  return pts;
}
// the ring wall: e = 1 on its line
export const ringE = (x, z) => Math.hypot((x - RING.cx) / RING.A, (z - RING.cz) / RING.B);
export function ringPoint(t) { return [RING.cx + Math.cos(t) * RING.A, RING.cz + Math.sin(t) * RING.B]; }

// the outflow channel: from the lake's south shore toward the south, past the left of the view
export const CHANNEL = [[-8, 44], [-10, 56], [-6, 70], [-9, 86], [-4, 104], [-6, 130], [2, 175]];
export function channelD(x, z) {
  let best = 1e9;
  for (let i = 0; i < CHANNEL.length - 1; i++) {
    const [ax, az] = CHANNEL[i], [bx, bz] = CHANNEL[i + 1], dx = bx - ax, dz = bz - az;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
  }
  return best;
}

// the hills round the valley: low rolling steppe near, the green hill with its rocky crown to the north-east, the
// long ranges far off to the west and north (all heights relative to the lake)
export function valley(x, z) {
  const r = Math.hypot(x, z);
  let y = -24 - 18 * smooth(300, 2500, r);
  y += fbm2(n1, x * 0.0009, z * 0.0009, 4) * 30 * smooth(250, 900, r);
  y += fbm2(n2, x * 0.004, z * 0.004, 3) * 6 * smooth(200, 500, r);
  // the steppe hills: rounded ridges with gullies cut down their flanks, ridges and creases running every way
  const hm = smooth(450, 1300, r);
  if (hm > 0) {
    y += hm * 46 * (softRidged(n3, x * 0.0011 + 3, z * 0.0011 - 2, 4) - 0.35);
    const gx = x * 0.0055 + 0.6 * n4(x * 0.001, z * 0.001), gz = z * 0.0055;
    y -= hm * 15 * Math.pow(Math.max(0, 1 - Math.abs(n1(gx, gz))), 6) * smooth(-0.2, 0.3, n2(x * 0.0008, z * 0.0008));
    y += hm * 3 * fbm2(n4, x * 0.012, z * 0.012, 2);
  }
  // the hill north-east
  const hx = (x - 1100) / 1300, hz = (z + 1700) / 1100, hd = hx * hx + hz * hz;
  y += 270 * Math.exp(-hd * 1.6) * (0.85 + 0.25 * ridged(n3, x * 0.002, z * 0.002, 3));
  // the ranges: rising beyond ~4 km
  const m = smooth(3500, 9500, r);
  if (m > 0) y += m * (150 + 330 * ridged(n3, x * 0.00016, z * 0.00016, 4) + 90 * fbm2(n4, x * 0.0004, z * 0.0004, 3));
  return y;
}

// the ground everywhere (not Zendan, which is its own mesh): the platform inside the wall, the slope outside it
export function groundY(x, z) {
  const e = ringE(x, z);
  const out = smooth(0.985, 1.2, e);
  // the platform: higher to the south-east, low mounds over buried walls, the travertine lip round the lake
  let p = 0.9 + 0.012 * (x * 0.4 + z * 0.6) * smooth(-60, 120, x + z) + fbm2(n2, x * 0.03, z * 0.03, 3) * 0.55 + Math.max(0, fbm2(n1, x * 0.012, z * 0.012, 3)) * 1.6;
  p += fbm2(n4, x * 0.25, z * 0.25, 2) * 0.08;
  const d = lakeD(x, z);
  // the shelf of travertine at the water: a lip ~0.5 m over the water, slabs and steps
  const lip = 0.45 + 0.18 * fbm2(n3, x * 0.2, z * 0.2, 2);
  p = d < 10 ? lip + (p - lip) * smooth(1.5, 10, d) : p;
  // the crust ridge: a raised, lumpy rim of travertine a metre or two back from the water, broken in places, its
  // lake side a low eroded step
  if (d > -0.2 && d < 6) {
    const rn = fbm2(n2, x * 0.35, z * 0.35, 3), bk = smooth(-0.35, 0.1, fbm2(n1, x * 0.09, z * 0.09, 2));
    const w = 0.9 + 0.5 * fbm2(n3, x * 0.05, z * 0.05, 2), c0 = 1.3 + 0.6 * fbm2(n4, x * 0.07, z * 0.07, 2);
    p += (0.28 + 0.16 * rn) * Math.exp(-Math.pow((d - c0) / w, 2)) * bk * smooth(-0.2, 0.35, d)
      + 0.06 * fbm2(n4, x * 1.4, z * 1.4, 2) * (1 - smooth(3, 6, d));
  }
  // the raised ground the view is taken from, south-south-east of the lake
  const cd = Math.hypot(x - CAM_SITE.x, z - CAM_SITE.z);
  p += 2.6 * Math.exp(-(cd * cd) / 260) ;
  if (d < 0) p = -0.45 - Math.min(14, -d * 0.9);   // the lake's steep sides
  // the channel: a narrow cut with a bed a little under its banks
  const ch = channelD(x, z);
  if (d > 0 && ch < 1.6) p -= (0.55 + 0.004 * Math.max(0, z - 44)) * (1 - smooth(0.5, 1.6, ch));
  const v = valley(x, z) + 22 * (1 - smooth(1.0, 1.5, e));     // the hill's foot spreads into the valley
  const vv = Math.min(p, v) + (v - Math.min(p, v)) * smooth(1.4, 1.9, e);
  return p * (1 - out) + vv * out;
}
