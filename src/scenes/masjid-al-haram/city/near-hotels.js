// The hotels and the palace that stand round the plazas, on their surveyed outlines (gates/survey.js BUILDINGS), each with its own
// front as photos show it (city-06, 08, 30; gates-15, 22; halls-31, 33): the beige hotel with blue windows and rows of
// arches on the south, the white marble ones hung with brown wooden bays on the south-west, the grey-brown ribbed block
// before the King Fahd gate, the striped tower and the palace on its rock on the south-east. No names, no signs.
import { Group, Mesh } from 'three';
import { BUILDINGS } from '../gates/survey.js';
import { hookNight } from '../gates/materials.js';
import { CityKit, orient, offset } from './kit.js';
import { cityMaterial } from './material.js';
import { tower } from './towers.js';

export const meta = {
  id: 'masjid-al-haram/near-hotels', name: { fa: 'هتل‌های کنار میدان‌ها', en: 'The hotels round the plazas' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 830, d: 470, h: 160 }, sources: ['places/masjid-al-haram/notes/city.md#hotels'], budget: { tris: 45000 },
};
const HOW = {
  210564288: { sheet: 'beige', tint: '#fff6ea', trim: '#e9d6b8', arcade: true, lit: 0.3, light: 'flood', step: 41, rows: true, pier: 13.6 },
  210564287: { sheet: 'beige', tint: '#fff2e2', trim: '#e6d2b4', arcade: true, lit: 0.3, light: 'flood', step: 41, rows: true, pier: 13.6 },
  142133165: { sheet: 'ribbed', tint: '#fff6ea', trim: '#c6b69e', arcade: true, lit: 0.3 },
  142133172: { sheet: 'ribbed', tint: '#ffeacb', trim: '#ecdcc0', lit: 0.3 }, 663986640: { sheet: 'beige', low: true, arcade: true, tint: '#fff6ea' }, 187609534: { sheet: 'beige', low: true },
  142133166: { sheet: 'beige', tint: '#fff3dc', trim: '#ecdcbf', low: true, arcade: true, lit: 0.12, light: 'flood' }, 671335646: { sheet: 'grid', low: true, arcade: true, lit: 0.35, light: 'flood', trim: '#ecd9c2' },
};
const MARBLE = new Set([539477577, 660801228, 660801229, 660801979, 660801980]), OF_COMPLEX = new Set([958867184, 958867189, 457669754, 457669755, 457669758, 457669759]);

export function build(ctx) {
  const k = new CityKit(), g = new Group(); g.name = 'near-hotels'; let i = 0;
  for (const [id, , y1, p] of BUILDINGS) {
    if (OF_COMPLEX.has(id)) continue; const seed = 0.13 + (i++ * 0.619) % 0.8;
    if (!MARBLE.has(id)) { tower(k, p, 0, y1, { seed, ...HOW[id] }); continue; }
    // white marble: an arcaded podium of two tall storeys, the shaft, a top storey of small arches under a pierced parapet
    const q = orient(p); k.seed(seed).set('arches', 'flood', 0.8).walls(offset(q, 1.2), 0, 10, '#f1ece4', 4.2); k.set('marble', 'flood', 0.3).walls(offset(q, 1.2), 10, 23.4, '#f6e6d6', 3.8); k.set('plain', 'flood', 0).band(offset(q, 1.2), [[0, 9.7], [0.7, 10], [0.7, 10.8], [0, 11.2]], '#e9e3d8').band(offset(q, 1.2), [[0, 23], [0.8, 23.6], [0.8, 24.4], [-1.2, 24.8]], '#e9e3d8');
    k.set('marble', 'flood', 0.24).walls(q, 23, y1 - 9, '#ffffff', 3.8); k.set('arches', 'flood', 0.4).walls(q, y1 - 9, y1 - 4.4, '#e9e6e0', 2.1); k.set('plain', 'flood', 0).band(q, [[0, y1 - 9.3], [0.4, y1 - 9], [0.4, y1 - 8.5], [0, y1 - 8.3]], '#e6e0d4').band(q, [[0, y1 - 4.6], [0.6, y1 - 4.2], [0.6, y1 - 3.5], [0.1, y1 - 3.2], [0.1, y1 + 0.8], [0.4, y1 + 0.9], [0.4, y1 + 1.5], [-0.5, y1 + 1.5], [-0.5, y1]], '#e2dcd0').piers(q, 24, y1 - 9, 15.2, 1.4, 0.5, '#dfd8cb', 11).roof(q, y1 + 0.1, '#cbc5b9');
    const c = q.reduce((a, r) => [a[0] + r[0] / q.length, a[1] + r[1] / q.length], [0, 0]); k.set('plain', 'dark', 0).block(c[0], c[1], 9, 7, y1, 6, '#ddd6c9', 0.5); k.block(c[0] + 6, c[1] - 5, 4, 3, y1, 3, '#b9b3a7', 0.5);
  }
  const m = new Mesh(k.geometry('fronts'), cityMaterial(ctx)); m.castShadow = true; m.name = 'near-hotels:fronts'; g.add(m); return hookNight(g, ctx);
}
