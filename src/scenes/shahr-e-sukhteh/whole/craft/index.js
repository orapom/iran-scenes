// The crafts of the city, each in its place: the potter west of Building 1, weavers on its east, and in the north-west, the craftsmen's quarter, cutters of alabaster, makers of
// beads, mats and combs along the street. That these crafts were at home in these parts is known (NOTES.md, "Crafts"); the yards' exact spots and furniture are ours.
import { DoubleSide, Group, Mesh, MeshLambertMaterial } from 'three';
import { Mud, Stuff } from '../mesh.js';
import { kiln } from './kiln.js';
import { stoneYard } from './stone-yard.js';
import { beadYard } from './bead-yard.js';
import { weaving } from './weaving.js';
import { reedYard } from './reed-yard.js';
import { woodYard } from './wood-yard.js';
// [id, maker, x, z, facing, names, outline, where a jump lets one down if not before it]; the map takes its places from here
export const YARDS = [['kiln', kiln, 197.6, -461.4, 0, 'کورهٔ سفال و کارگاه سفالگر', 'Pottery kiln and potter', [-1.6, 9, -2, 2.6], [193.9, -459.9, -1.45]], ['weaving', weaving, 281.6, -467.5, 0, 'بافندگان، شرق ساختمان ۱', 'Weavers, east of Building 1', [-2.7, 3.2, -1.5, 3.2]], ['stone', stoneYard, -128.5, -785.2, 0, 'مرمرتراشان', 'Alabaster cutters', [-3.6, 2.4, -1.8, 1.8]], ['beads', beadYard, -88, -776.9, Math.PI, 'مهره‌سازان: لاجورد و فیروزه', 'Bead makers: lapis and turquoise', [-2.4, 2.4, -1.8, 1.8]], ['reed', reedYard, -66, -783.4, 0, 'حصیربافان و سبدبافان', 'Mat and basket makers', [-2.4, 2.9, -1.9, 1.7]], ['wood', woodYard, -104.5, -776.6, Math.PI, 'شانه‌تراش و درودگر', 'Comb and wood maker', [-2.2, 2.1, -1.6, 1.5]]];
export function crafts(H, mats) {
  const k = { M: new Mud(), S: new Stuff(), R: new Stuff(), H, folk: [], roof: [] }, group = new Group(), out = {}; group.name = 'crafts'; for (const [id, f, x, z, t] of YARDS) out[id] = f(k, x, z, t);
  // (merged by quarter of the city they would be six small draws more; one mesh each is enough)
  for (const [B, m, cast] of [[k.M, mats.mud, 1], [k.S, mats.stuff, 1], [k.R, mats.reed, 1], [k.S.shade, mats.shade, 0]]) { const o = new Mesh(B.geometry(), m); o.castShadow = !!cast; o.receiveShadow = !!cast; group.add(o); } return { group, folk: k.folk, fire: out.kiln.fire };
}
export function alone(f) { const k = { M: new Mud(), S: new Stuff(), R: new Stuff(), H: () => 0, folk: [], roof: [] }, g = new Group(); f(k, 0, 0, 0); const m = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide }); if (k.M.n) g.add(new Mesh(k.M.geometry(), new MeshLambertMaterial({ color: '#b8a283' }))); for (const B of [k.S, k.R]) if (B.n) g.add(new Mesh(B.geometry(), m)); return g; }
