// The court between the mosque and Al-Baqi: the marble's outline, which stops at the cemetery's wall, the bounds of the two
// walking grids, which share a strip along that wall, and the umbrellas (OSM, air01-air04 and baqi/PLAN.md 2.5).
import { OUTLINE } from '../baqi/plan.js';
import { FENCE, UMBRELLAS } from '../prophets-mosque/plan.js';
// the yard and car park in the notch south-west of Al-Baqi and the street along its south wall
export const STREET = [[241.6, 67.1], [257.2, 70.5], [268.8, 73.5], [298.2, 80], [303.4, 89], [309.2, 95.4], [330.6, 139.5], [349.3, 139.2], [349.5, 167], [454.4, 168.3], [481.7, 172], [501.2, 176.5], [524.5, 191], [551.6, 212.2], [551.6, 262], [241.6, 262]];
import { BLOCKS } from './city-plan.js';
export const meta = {
  id: 'medina/court-plan', name: { fa: 'نقشهٔ صحن میان مسجد و بقیع', en: 'Plan of the court between' }, kind: 'terrain', place: 'prophets-mosque', made: 'code',
  size: { w: 700, d: 650, h: 0 }, sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields', 'places/prophets-mosque/NOTES.md#plan'], budget: { tris: 20 },
};
const W = 241.6;
// the marble: within the fence, and between it and Al-Baqi's wall (satellite: the same paving there); beyond lies open-land.js
const at = (x, z) => FENCE.findIndex((p) => p[0] === x && p[1] === z);
export const MARBLE = [...FENCE.slice(0, at(327.9, -119.3) + 1), [327.5, -97.6], [241.7, -70.7], [W, 67.1], [W, 127.8], ...FENCE.slice(at(197.7, 127.7))];
// one walks a little way out of the gates: to the street in the west, the red buildings in the south, the building site's boards in the east
export const COURT_BOUNDS = [[-345, -432], [332, -432], [332, -100], [326.7, -85], [253, -60], [253, 203], [-345, 203]];
export const BAQI_BOUNDS = OUTLINE.map(([x, z]) => (x < 242 ? [x - 12, z] : [x, z]));
// none over a building
const hit = ([x, z]) => BLOCKS.some(([a, b, w, d]) => Math.abs(a - x) < w / 2 + 12.75 && Math.abs(b - z) < d / 2 + 12.75);
export const COURT_UMBRELLAS = UMBRELLAS.filter((u) => !hit(u));

import { Shape, ShapeGeometry, Mesh, MeshStandardMaterial } from 'three';
export function build() { const g = new ShapeGeometry(new Shape(MARBLE.map(([x, z]) => ({ x, y: -z })))); g.rotateX(-Math.PI / 2); return new Mesh(g, new MeshStandardMaterial({ color: 0xd0d0cc })); }
