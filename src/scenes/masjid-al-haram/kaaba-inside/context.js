// So that each part here also builds on its own (the part viewer gives only the scene context): asM() hands back the
// shared materials it was given, or makes them once; asEnv() does the same for the parts of the room.
import { Vector3 } from 'three';
import { materials as shared } from '../mats.js';
import * as plan from '../plan.js';
import { materials as roomMats } from './room.js';
import { weave } from './textures.js';
import { lightUniforms } from './light.js';

const made = new WeakMap();
export function asM(x) {
  if (x.marble && x.env) return x;
  if (x.M) return x.M;
  if (!made.has(x)) made.set(x, shared(x.renderer, new Vector3(-0.5, 0.75, 0.3).normalize()));
  return made.get(x);
}
export function asEnv(x) {
  if (x.mats) return x;
  const M = asM(x); lightUniforms.uDoor.value = 1;
  if (!M.roomSet) { M.roomSet = roomMats(M, weave()); for (const m of M.roomMats) { m.envMap = M.env.day; m.envMapIntensity = 0.5; } }
  return { M, mats: M.roomSet, ctx: x, plan };
}
