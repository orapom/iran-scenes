import { coping, cutout, FOOTING_FLOOR, retaining, steps } from '../footing-layout.js';

// Sculta Y points west. Both formats follow the same trench edge and plaza level.
export function footing({ part, put, list }) {
  function slab(name, surface, points, bottom, top) {
    const outline = list(points.map(([x, z]) => [x, -z]));
    part(name, surface, `extrude2d(${outline},${bottom},${top})`);
    put(name, 0, 0);
  }
  slab('foundationBed', 'footbed', cutout, -.96, FOOTING_FLOOR);
  slab('retainingWall', 'footstone', retaining, -.95, -.024);
  slab('retainingCoping', 'limestone', coping, -.024, .012);
  for (const [i, {outline, top}] of steps.entries()) {
    slab(`footingStep${i}`, 'footbed', outline, FOOTING_FLOOR, top);
  }
}
