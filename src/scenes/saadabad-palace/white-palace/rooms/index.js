// The built rooms of the White Palace together: loaded by ../interior.js when the visitor comes near. Each room or prop is a
// file of its own; this one only sets them in place and joins what shares a material.
import { Group } from 'three';
import { roomMaterials, hallEnv, vestEnv, stairEnv } from './index-light.js';
import { Room } from './soup.js';
import { eye, day } from './light.js';
import { H, ALC, HX } from './plan.js';
import { hallShell } from './hall-shell.js';
import { hallCeiling } from './hall-ceiling.js';
import { column } from './marble-column.js';
import { vestibule } from './vestibule.js';
import { stairHall } from './stair-hall.js';
import { furnish } from './furnish.js';

export const light = { eye, day };
export function rooms() {
  const g = new Group(), Mh = roomMaterials(hallEnv()), Mv = roomMaterials(vestEnv()), Ms = roomMaterials(stairEnv()); g.name = 'white-palace-rooms-built';
  const c = new Room(); for (const x of H.colX) for (const z of H.colZ) column(c, x, z, H.colR, H.top);
  for (const k of [-1, 1]) for (const q of [-1, 1]) column(c, HX + q * ALC.colU, (k > 0 ? H.z1 : H.z0) + k * ALC.colD, ALC.colR, H.mouthH, ALC.plinth);
  g.add(...hallShell(Mh), hallCeiling(Mh), c.mesh(Mh.onyx, 'hall-columns'), ...vestibule(Mv), ...stairHall(Ms), ...furnish(Mh, Mv, Ms));
  return g;
}
