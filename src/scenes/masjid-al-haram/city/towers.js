// A tower on any mapped outline: an arcaded foot, its fronts in one of the sheets, piers standing out of the wall,
// mouldings every few storeys, corner bays of glass, a storey of tall arches under a deep cornice, the parapet, and the
// lift houses, cooling plant and masts on the roof (city-11, 15, 16, 30; gates-22). Used by houses.js and near-hotels.js.
import { orient, offset } from './kit.js';
import { rng } from '../../../tex.js';
import { inside } from '../gates/bounds.js';
import { hookNight } from '../gates/materials.js';
import { Group } from 'three';
import { cityMaterial } from './material.js';
import { CityKit } from './kit.js';

export const meta = {
  id: 'masjid-al-haram/city-tower', name: { fa: 'برج هتل', en: 'A hotel tower' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 46, d: 32, h: 100 }, sources: ['places/masjid-al-haram/notes/city.md#towers'], budget: { tris: 2500 },
};
const CELL = { grid: 2.1, glass: 2.1, beige: 3.4, marble: 3.8, ribbed: 3.8, west: 3.6, fins: 3.6, balconies: 3.5, small: 3.4, strip: 3.5 };
export function tower(k, outline, y0, y1, o = {}) {
  const p = orient(outline), { rows = false, sheet = 'beige', tint = '#ffffff', trim = '#e6d8c0', light = 'street', lit = 0.25, low = false, arcade = false, crown = !low, sink = 0, seed = 0.5, pier = 0, step = 27.2 } = o, r = rng(Math.floor(seed * 1e6) + 7);
  k.seed(seed); let y = y0 + sink; const f = y;
  if (arcade) { k.set('arches', light, 0.75).walls(p, y0, f + 9.5, '#f4ead8', 4.2, -sink); k.set('plain', light, 0).band(p, [[0, f + 9.3], [0.7, f + 9.6], [0.7, f + 10.4], [0, f + 10.8]], trim); y = f + 9.5; } else y = y0;
  const top = crown ? y1 - 9.5 : y1; k.set(sheet, light, lit).walls(p, y, top, tint, CELL[sheet] || 3.4, y - f);
  if (pier) k.set('plain', light, 0).piers(p, y, top, pier, 0.9, 0.55, trim);
  k.set('plain', light, 0); if (y1 - f > 45) for (let q = f + step + (arcade ? 6 : 0); q < top - 10; q += step) { k.band(p, [[0, q - 0.3], [0.5, q], [0.5, q + 0.5], [0, q + 0.6]], trim); if (rows) { k.set('arches', light, 0.45).walls(offset(p, 0.12), q + 0.5, q + 6.9, '#f6ead6', 3.4); k.set('plain', light, 0).band(p, [[0.1, q + 6.8], [0.45, q + 7], [0.45, q + 7.4], [0, q + 7.6]], trim); } }
  if (crown) { k.band(p, [[0, top - 0.4], [0.7, top], [0.7, top + 0.7], [0.1, top + 1]], trim); k.set('arches', light, 0.6).walls(p, top + 0.9, y1 - 1.6, '#fbf0de', 3.4);
    k.set('plain', light, 0).band(p, [[0, y1 - 1.8], [0.9, y1 - 1.2], [1.0, y1 - 0.5], [1.9, y1], [1.9, y1 + 0.6], [0.4, y1 + 0.9], [0.4, y1 + 2.1], [0, y1 + 2.1], [0, y1 + 0.4]], [trim, '#c9b79c', trim, trim, trim, trim, trim, trim]); }
  else k.band(p, [[0, y1 - 0.8], [0.5, y1 - 0.5], [0.5, y1 + 0.2], [0, y1 + 0.3], [0, y1 + 1.2], [-0.4, y1 + 1.2], [-0.4, y1]], trim);
  k.roof(p, y1 + 0.2, '#cfc6b6');
  const n = p.length, cx = p.reduce((a, q) => a + q[0], 0) / n, cz = p.reduce((a, q) => a + q[1], 0) / n, a = Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]); const R = p.reduce((m, q) => Math.max(m, Math.hypot(q[0] - cx, q[1] - cz)), 0);
  k.set('plain', 'dark', 0); if (inside(offset(p, -4), cx, cz)) { const H = low ? 3 : 4 + r() * 4; k.block(cx, cz, Math.min(16, R * 0.55), Math.min(10, R * 0.35), y1 + 0.2, H, '#d6cab6', -a); if (!low) { k.block(cx, cz, Math.min(9, R * 0.3), Math.min(6, R * 0.22), y1 + H, 2.5, '#c3b7a3', -a); k.block(cx + 1, cz, 0.35, 0.35, y1 + H + 2.5, 6 + r() * 5, '#8d8a84'); } }
  for (let i = 0, t = 0; i < 40 && t < (low ? 12 : 6); i++) { const b = r() * 6.28, d = r() * R * 0.8, x = cx + Math.cos(b) * d, z = cz + Math.sin(b) * d; if (!inside(offset(p, -3), x, z)) continue; t++; k.block(x, z, 1.6 + r() * 2.4, 1.4 + r() * 1.6, y1 + 0.2, 1.2 + r() * 1.3, ['#dcd8ce', '#a9a59b', '#c8c1b2'][r() * 3 | 0], -a); }
  return k;
}
export function build(ctx) { const k = new CityKit(), g = new Group(); tower(k, [[-23, -16], [23, -16], [23, 16], [-23, 16]], 0, 100, { sheet: 'west', arcade: true }); k.into(g, { fronts: cityMaterial(ctx) }, { name: 'tower', shadow: false }); return hookNight(g, ctx); }
