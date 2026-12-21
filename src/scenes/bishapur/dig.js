// The excavations round the columns (city part). The digs took the ground down to the Sasanian floors: the open
// street round the monument and the blocks of narrow rooms E, N and SW of it lie ~1.4 m under the unexcavated field,
// whose edge stands against the outer walls of each block and falls in short grassed slopes into the street
// (b041, b023, b010: the walls rise 2-2.5 m from the floors, the field's grass is level with their tops or a little
// under them, and the vault's back is flush with the field). site.js lays this on the ground; city.js builds the
// walls on the floors; landscape.js keeps the loose stones off the swept street.
const D2R = Math.PI / 180;

// the room blocks as city.js builds them: corner, rooms along bearing 160 at a 3 m pitch, each `len` long along 70
export const BLOCKS = [
  { x: 9.6, z: -11.2, n: 7, len: 7.5 },     // E
  { x: 1.6, z: 3.4, n: 3, len: 7.2 },        // S, right behind the monument (the vault in its first room)
  { x: -1.0, z: -19.5, n: 4, len: 8 },       // NE, between the street and the N blocks (b010: rooms up to the monument)
  { x: 1.5, z: -41, n: 6, len: 8 },          // N, inner row
  { x: 10.6, z: -44.5, n: 5, len: 8.5 },     // N, outer row
  { x: -17.5, z: 5.5, n: 4, len: 6 },        // SW, outer row
  { x: -11.2, z: 3.2, n: 4, len: 6.5 },      // SW, inner row
];
const U = [Math.sin(70 * D2R), -Math.cos(70 * D2R)], V = [Math.sin(160 * D2R), -Math.cos(160 * D2R)];

// the open street round the columns, inside the edge walls (city.js) and the blocks; a convex polygon, clockwise
// seen from above (x east, z south)
// (b041, b010: 3-5 m of trodden floor round the base, walls close N and S of it)
export const STREET = [[-13.6, -8.6], [10.6, -5.6], [9.8, 0.2], [1.6, 2.9], [-10.8, 6.2], [-14.2, -1.5]];

// which way round the polygon runs (worked out once, so the sign is right whatever the order)
const STREET_SIGN = (() => { let s = 0; for (let k = 0; k < STREET.length; k++) { const [ax, az] = STREET[k], [bx, bz] = STREET[(k + 1) % STREET.length]; s += ax * bz - bx * az; } return s > 0 ? 1 : -1; })();
function streetDist(x, z) {
  // the largest signed distance to the edges' lines (negative inside)
  let d = -1e9;
  for (let k = 0; k < STREET.length; k++) {
    const [ax, az] = STREET[k], [bx, bz] = STREET[(k + 1) % STREET.length], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez);
    d = Math.max(d, STREET_SIGN * ((x - ax) * ez - (z - az) * ex) / l);
  }
  return d;
}
function blockDist(b, x, z) {
  const u = (x - b.x) * U[0] + (z - b.z) * U[1], v = (x - b.x) * V[0] + (z - b.z) * V[1];
  const du = Math.max(-u, u - b.len), dv = Math.max(-v, v - b.n * 3);
  return du > 0 && dv > 0 ? Math.hypot(du, dv) : Math.max(du, dv);
}
// the distance outside the excavated ground (negative inside), metres
export function digDist(x, z) {
  if (Math.abs(x - 2) > 112 || Math.abs(z + 15) > 112) return 99;
  let d = streetDist(x, z);
  for (const b of BLOCKS) d = Math.min(d, blockDist(b, x, z));
  return d;
}

export const FIELD_RISE = 1.4;
// how much higher the unexcavated field stands (0 on the floors; the slope starts at the outer face of the walls)
// the mound of unexcavated ground round the digs dies out into the general field 70-110 m off
export function digRise(x, z, d = digDist(x, z)) {
  const r = Math.hypot(x - 2, z + 15); if (r > 110) return 0;
  const f = r < 70 ? 1 : 1 - (r - 70) / 40, fade = f * f * (3 - 2 * f);
  if (d <= 0.45) return 0; if (d >= 2.7) return FIELD_RISE * fade;
  const t = (d - 0.45) / 2.25; return FIELD_RISE * t * t * (3 - 2 * t) * fade;
}
export function inStreet(x, z) { return streetDist(x, z) < -0.6; }
