// «سوراخ حلال حروم»: the hole through the west jamb of Tikab cave's mouth that people creep through. Outside a pale recess and, at waist height in its back, a hollow into which one
// goes feet first; then a bend as narrow as a body; inside a bright slanting lens beside the head of a standing person, its lower edge rubbed smooth and brown (cave.jpg,
// frames hh-a to hh-j). The shape is hole-field.js, cut out of the gorge's solid and meshed at 5 cm (bake/bake-rock.mjs hole); the main rock leaves this place open.
import { Group } from 'three';
import * as HOLE from './hole-data.js';
import { unpack } from './rock.js';
import { build as rockMaterial } from './rock-material.js';
export const meta = {
  id: 'tang-e-tikab/halal-haram-hole', name: { fa: 'سوراخ حلال حروم', en: 'Halal-Haram Hole' }, kind: 'terrain', place: 'tang-e-tikab', made: 'code',
  size: { w: 9.2, d: 8.2, h: 5 }, sources: ['places/tang-e-tikab/NOTES.md#halal-haram-hole', 'cave.jpg'], budget: { tris: 70000 },
};
export function build(ctx) { const g = new Group(); unpack(HOLE, rockMaterial(ctx), g, []); for (const m of g.children) m.userData.noCollide = true; return g; }
