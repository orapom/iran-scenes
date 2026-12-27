// Where the first part of an early build is enough to stand on: the plaza before the Great Stairway (slices.js, FIRST). A jump there waits for nothing (persepolis-site.js, arriving).
import { Vector3 } from 'three';
import { toTerrace } from './frame.js';
const v = new Vector3();
export const onPlaza = (x, y, z) => { const p = toTerrace(x, y, z, v); return p.x < 4 && Math.abs(p.z) < 60; };
