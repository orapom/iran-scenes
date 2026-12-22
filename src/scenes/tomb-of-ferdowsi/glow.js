// The light inside the tomb, worked out once per vertex: the chandelier, the wall lamps, the cool glow of the lit
// reliefs, daylight from the high windows and the sunken stairs. Inside nothing depends on the sun outside, so the
// rooms are drawn with plain materials and this baked light (day and night differ only by the windows' share).
import { MeshBasicMaterial, Mesh, Float32BufferAttribute, Group, DoubleSide } from 'three';
import { FLOOR, HALL } from './plan.js';

const W = HALL.half;
// [x, y, z, r, g, b, reach]
const LAMPS = [[0, 0.3, 0, 2.6, 2.1, 1.5, 5.5], [0, 7.5, 0, 0.9, 0.72, 0.5, 5]];
for (const [x, z] of [[W, 3.9], [W, -3.9], [W, 7.8], [W, -7.8]]) LAMPS.push([x - 0.5, FLOOR + 3.4, z, 0.7, 0.52, 0.3, 2.0]);
for (const s of [-1, 1]) for (const x of [-8, -2.7, 2.7, 8]) LAMPS.push([x, FLOOR + 3.4, s * (W - 0.5), 0.7, 0.52, 0.3, 2.0]);
const COOL = [];
for (const z of [-4.1, 4.1]) COOL.push([W - 1.0, FLOOR + 1.7, z, 0.75, 1.0, 1.08, 2.6]);
for (const s of [-1, 1]) for (const x of [-3, 0, 3]) COOL.push([x, FLOOR + 1.7, s * (W - 1.0), 0.6, 0.82, 0.9, 2.6]);
const DAY = [[-W + 0.4, FLOOR + 1.6, 4.6, 1.1, 1.15, 1.2, 3], [-W + 0.4, FLOOR + 1.6, -4.6, 1.1, 1.15, 1.2, 3]];
for (const s of [-1, 1]) for (const z of [-11, -6.8, 6.8, 11]) DAY.push([s * (W - 0.4), 0.4, z, 0.5, 0.56, 0.62, 3]);
const ALL = [...LAMPS, ...COOL, ...DAY];

export function light(x, y, z, nx, ny, nz) {
  const up = y > 1.2, amb = up ? 0.16 : 0.34; let r = amb * 1.04, g = amb, b = amb * 0.95;
  if (ny < -0.5) { r *= 1.15; g *= 1.15; b *= 1.15; }                       // ceilings take the floor's bounce
  for (const [lx, ly, lz, cr, cg, cb, reach] of ALL) {
    if (up !== (ly > 1.2) && !(lx === 0 && lz === 0)) continue;             // the rooms do not light each other but round the well
    const dx = lx - x, dy = ly - y, dz = lz - z, d = Math.hypot(dx, dy, dz) + 0.05, c = (nx * dx + ny * dy + nz * dz) / d;
    const k = Math.max(0, c * 0.75 + 0.25) / (1 + (d / reach) * (d / reach) * 2.2);
    r += cr * k; g += cg * k; b += cb * k;
  }
  return [r, g, b];
}
// darken toward corners given as extra factor per vertex: ao(x, y, z) -> 0..1
export function bake(geo, ao = null, k = 1) {
  const p = geo.attributes.position, n = geo.attributes.normal, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = light(x, y, z, n.getX(i), n.getY(i), n.getZ(i)), a = (ao ? ao(x, y, z) : 1) * k; c[i * 3] = l[0] * a; c[i * 3 + 1] = l[1] * a; c[i * 3 + 2] = l[2] * a; }
  geo.setAttribute('color', new Float32BufferAttribute(c, 3)); return geo;
}
export const lit = (o = {}) => new MeshBasicMaterial({ vertexColors: true, fog: false, ...o });
export const litMesh = (geo, mat, ao, k) => new Mesh(bake(geo, ao, k), mat);
