// The ablution rings on the west plaza (gates-22 from above; surveyed octagons): a low outer wall that is a bench, and
// round an inner screen of marble a ring of taps, each with its stone seat, under a thin steel rail with lamps.
import { Group } from 'three';
import { Kit, onWall } from './kit.js';
import { ABLUTION } from './survey.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/ablution-ring', name: { fa: 'وضوخانهٔ میدان', en: 'Ablution ring' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 20, d: 20, h: 2.5 }, sources: ['places/masjid-al-haram/notes/gates.md#plazas'], budget: { tris: 2500 },
};
export function build(ctx, { at = ctx.M ? ABLUTION : [[0, 0]] } = {}) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(), W = '#e9e5da'; G.name = 'ablution';
  const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = -(i + 0.5) * Math.PI / 4; return [r * Math.cos(a), r * Math.sin(a)]; });   // outside on (-tz, tx)
  k.sweep('trim', oct(6.7), [[0, 0], [0, 2.35], [0.12, 2.4], [0.12, 2.5], [-0.3, 2.5], [-0.3, 0]], { closed: true, col: W }); k.sweep('trim', oct(6.72), [[0.02, 0], [0.02, 0.5]], { closed: true, col: '#1d1e20' }); k.sweep('gilt', oct(6.74), [[0.02, 1.32], [0.02, 1.4]], { closed: true, col: '#c9a75a' });
  for (let e = 0; e < 8; e++) { const a = -(e + 1) * Math.PI / 4, nx = Math.cos(a), nz = Math.sin(a), tx = -nz, tz = nx;
    // the outer bench wall, a side in two parts with the way in between
    for (const s of [-1, 1]) { const c = 2.45 * s; k.at(onWall(nx * 8.7 + tx * c, nz * 8.7 + tz * c, nx, nz)); if (e % 2) k.box('trim', -1.3, 1.3, 0, 0.55, -0.35, 0.35, W, 'd'); else k.box('trim', -1.3, 1.3, 0, 1.0, -0.2, 0.2, W, 'd'); }
    for (let i = -2; i <= 2; i++) { k.at(onWall(nx * 6.2 + tx * i * 1.02, nz * 6.2 + tz * i * 1.02, nx, nz)); k.box('gilt', -0.03, 0.03, 0.95, 1.02, 0, 0.2, '#c9c9c4', 'b'); k.turn('trim', [[0.17, 0], [0.2, 0.4], [0.001, 0.42]], 8, { cz: 0.95, col: '#dad5c8' }); }
    k.at(onWall(nx * 6.35, nz * 6.35, nx, nz)); k.quad('lamp', [-1.6, 2.1, 0.02], [1.6, 2.1, 0.02], [1.6, 2.18, 0.02], [-1.6, 2.18, 0.02]);
  }
  k.at(null).into(G, mats, { list: at.map(([x, z]) => onWall(x, z, 0, 1)), name: 'ablution' }); return hookNight(G, ctx);
}
