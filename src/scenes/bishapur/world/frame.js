// Where Shapur Cave stands in Bishapur's world. The world's frame is the city's: x east, y up, z south, metres, the origin between the two columns
// (29.778252 N, 51.570787 E, 807 m). The cave keeps the frame of its own statue (shapur-cave/plan.js: turned by 20 degrees, y 0 = 1320 m) in one group, and
// everything passes between the two here. A degree there is 96 685 m of longitude and 110 855 m of latitude: the cave's origin
// (29.80784 N, 51.61180 E) lies 3965 m east and 3280 m north of the columns, a straight 5.1 km.
import { Group } from 'three';
import { TURN, toScene, toTrue } from '../../shapur-cave/plan.js';
export const E0 = 3965, S0 = -3280, UP = 1320 - 807;
export const toWorld = (x, z) => { const [e, s] = toTrue(x, z); return [e + E0, s + S0]; };       // cave [x, z] -> world [x, z]
export const toCave = (x, z) => toScene(x - E0, z - S0);                                        // world -> cave
export const yawToWorld = (yaw) => yaw - TURN;      // a camera's turn: the cave's -z points to bearing 20
export function caveGroup() { const g = new Group(), [x, z] = toWorld(0, 0); g.name = 'shapur-cave'; g.position.set(x, UP, z); g.rotation.y = -TURN; g.updateMatrixWorld(true); return g; }
export const MOUTH = toWorld(9, 0), STATUE_AT = toWorld(0, -32);
