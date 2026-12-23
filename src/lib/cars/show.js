// one vehicle of a kind on its own, for the part viewer (/parts/) and for a scene that wants a single car
import { makeCars } from '../cars.js';
export const one = (kind, o = {}) => { const c = makeCars({ parked: [{ x: 0, z: 0, yaw: 0, kind, dust: 0.35, seed: 0.4, lamps: 1, ...o }], shade: false }); c.group.userData.update = c.update; c.group.userData.applyColors = c.applyColors; return c.group; };
