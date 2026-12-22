// What a part needs from the scene, or stand-ins for it when the part is shown on its own (the part viewer).
import { Group } from 'three';
import { U } from './materials.js';
export function standalone(c, era = 'complete') { return c?.u ? c : { ctx: { STILL: false, ...c }, era, u: U(), ground: () => 0, upd: [], night: [], solids: [], floors: [], posts: [], windows: [], root: new Group(), cam: c?.camera }; }
