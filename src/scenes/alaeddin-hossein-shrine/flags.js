// The flags before the front (photos bl07, bl08, nd15; NOTES.md, "Flags and banners"): the national flag in the middle, on a tall pole in the court, a plain green one on
// either side. Cloth, poles and wind are the shared ones (src/lib/flags.js), the national flag the official drawing of src/lib/flag.js.
import { Group } from 'three';
import { flagpole } from '../../lib/flags.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/flags', name: { fa: 'پرچم‌ها', en: 'Flags' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 18, d: 3, h: 9.4 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#flags-and-banners', 'reference photos bl07, bl08, nd15 (SOURCES.md)', 'src/lib/flags/README.md'],
  budget: { tris: 9000, textures: 1 },
};
export function build(ctx) {
  const L = [flagpole(ctx, { design: 'iran', w: 2.6, calm: 0.35, at: [[-1.6, 0, 31.6]], pole: { h: 9, kind: 'steel', finial: 'ball' } }), flagpole(ctx, { design: 'green', w: 2, h: 1.25, calm: 0.35, at: [[-10.6, 0, 31.2], [6.2, 0, 31.4]], pole: { h: 8.2, kind: 'steel', finial: 'ball' } })];
  const G = new Group(); G.name = 'flags'; G.add(...L); return G;   // each has its own userData.update, which the scene finds
}
