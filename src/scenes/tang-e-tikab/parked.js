// The cars parked in the car park and along the boulevard, from the shared library (src/lib/cars.js): the places as photographs and satellite show them
// (west-plan.js), which car stands where is by chance.
import { makeCars } from '../../lib/cars.js';
import { CARS } from './west-plan.js';
import { floorY } from './field.js';
import { U } from './light.js';
export const meta = {
  id: 'tang-e-tikab/parked', name: { fa: 'خودروهای پارک‌شده', en: 'Parked cars' }, kind: 'prop', place: 'tang-e-tikab', made: 'code',
  size: { w: 82, d: 189, h: 3 }, sources: ['abshar-street-of-kazerun-2.jpg', 'taleghani-park-of-kazerun.jpg', 'src/lib/cars/README.md'], budget: { tris: 260000 },
};
const KIND = [['small', 'small', 'old', 'small'], ['hatch', 'modern', 'pickup'], ['saloon', 'saloon', 'modern']], PAINT = ['white', 'silver', 'grey', 'beige', 'black', 'red'];
export function build(ctx) {
  const n = [0, 0, 0], parked = CARS.map(([x, z, t, k, c], i) => { const kind = KIND[k][n[k]++ % KIND[k].length]; return { x, z, yaw: t + Math.PI, kind, paint: kind === 'pickup' ? 'blue' : PAINT[c], seed: (i * 0.37) % 1, dust: 0.35 + 0.4 * ((i * 0.61) % 1) }; });
  const cars = makeCars({ parked, near: 13, mid: 38, cap: 5, ground: ctx.standalone ? null : floorY, camera: ctx.camera, mirror: { ground: '#8d8272', dust: '#b39a78' } }), g = cars.group; let night = -1;
  g.userData.update = (t, dt, cam) => { if (Math.abs(U.uNight.value - night) > 0.01) { night = U.uNight.value; cars.applyColors(null, night, null); } cars.update(t, dt, cam); };
  return g;
}
