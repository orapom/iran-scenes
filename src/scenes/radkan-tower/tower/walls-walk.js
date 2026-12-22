// For explore mode only, never drawn: the walls as low upright faces. The real doors are 2.0 m high with a flat arch, a little
// less than the walker's headroom, so the true walls would shut the doorways; these stand just as high as the shoulders.
import { MeshBasicMaterial } from 'three';
import { Geo, pt, lines } from './geo.js';
import { DOOR_AZ } from '../frame.js';
import { DOORS, PLINTH_R, PLINTH_HALF, IN_R, IN_HALF, DOOR } from './plan.js';
import { CLEAR } from './doors.js';
import { mesh } from './parts.js';

export function wallsWalk() {
  const G = new Geo(200), H = 1.6, wall = (az, r, a, b) => G.quad(pt(az, a, 0, r), pt(az, b, 0, r), pt(az, b, H, r), pt(az, a, H, r), pt(az, 0, 0, 1)), side = (az, r, half, open) => { if (open) { wall(az, r, -half, -DOOR.half); wall(az, r, DOOR.half, half); } else wall(az, r, -half, half); };
  for (let k = 0; k < 12; k++) side(k * 30, PLINTH_R, PLINTH_HALF, DOORS.includes(k * 30));
  for (let k = 0; k < 8; k++) side(DOOR_AZ + k * 45, IN_R, IN_HALF, DOORS.includes((DOOR_AZ + k * 45) % 360));
  for (const az of DOORS) for (const s of [-1, 1]) for (const r of lines(IN_R, PLINTH_R, 0.6).slice(0, -1)) { const x = s * (CLEAR + 0.04), q = r + 0.6; G.quad(pt(az, x, 0, r), pt(az, x, 0, Math.min(q, PLINTH_R)), pt(az, x, H, Math.min(q, PLINTH_R)), pt(az, x, H, r), pt(az, -s, 0, 0)); }
  const m = mesh(G, new MeshBasicMaterial({ colorWrite: false, depthWrite: false }), 'walls for walking', { cast: false }); m.receiveShadow = false; m.renderOrder = -1; return m;
}
