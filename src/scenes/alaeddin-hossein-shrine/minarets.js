// The two minarets at the ends of the front, from the one minaret of minaret.js.
import { Group } from 'three';
import { MINARET } from './plan.js';
import { build as one } from './minaret.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/minarets', name: { fa: 'دو گلدسته', en: 'The two minarets' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 33.2, d: 5.1, h: 30 },
  sources: ['src/scenes/alaeddin-hossein-shrine/PLAN.md#minarets', 'places/alaeddin-hossein-shrine/NOTES.md#minarets'],
  budget: { tris: 80000 },
};
export function build(ctx) { const G = new Group(), a = one(ctx), b = a.clone(); G.name = 'minarets'; a.position.set(-MINARET.x, 0, MINARET.z); b.position.set(MINARET.x, 0, MINARET.z); G.add(a, b); return G; }
