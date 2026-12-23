// Where a flock crosses the opening view. A scene's `flock: { yMin, yMax, zMin, zMax }` was meant for a camera that looks
// along -z: the birds cross along x, between those depths. A view that looks another way (more than 45 degrees off) gets the
// same band laid across its own line of sight: the flock lives in a frame that stands at the camera and is turned with the
// view (its -z is straight ahead). `ahead: [near, far]` in `flock` gives the metres in front of the camera itself; else they
// are what the scene's zMin and zMax stand away from it, moved out far enough for the lowest birds to be in the picture.
export const BAND = { yMin: 15, yMax: 32, zMin: -80, zMax: -25 };
export function bandAhead(pos, look, fov = 42, flock = {}) {
  const b = Object.assign({}, BAND, flock), dx = look.x - pos.x, dz = look.z - pos.z, yaw = Math.atan2(dx, -dz);
  if (!b.ahead && Math.abs(yaw) <= Math.PI / 4 + 1e-3) return { turn: 0, x: 0, z: 0, camZ: pos.z, band: b };   // as it always was
  const d1 = pos.z - b.zMax, d2 = pos.z - b.zMin, across = d1 * d2 <= 0;   // across: the band lies around the camera
  let [near, far] = b.ahead || (across ? [60, 140] : [Math.min(Math.abs(d1), Math.abs(d2)), Math.max(Math.abs(d1), Math.abs(d2))]);
  if (!b.ahead) {
    const top = Math.atan2(look.y - pos.y, Math.hypot(dx, dz)) + (fov / 2) * Math.PI / 180, up = b.yMin + 8 - pos.y;
    if (up > 0 && top > 0.05) near = Math.max(near, up / Math.tan(top * 0.85));
    if (top > 0.05) b.yMax = Math.min(b.yMax, Math.max(b.yMin + 7, pos.y + near * Math.tan(top * 0.92)));   // and none above it
    far = Math.max(far, near + 40);
  }
  return { turn: -yaw, x: pos.x, z: pos.z, camZ: 0, band: { ...b, zMin: -far, zMax: -near } };
}
