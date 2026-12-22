// The plazas' tall light masts: a steel pole of 28 m with a crown of floodlights (gates-02, 23, 24), at their surveyed places,
// and at night the glare of each crown.
import { Group, Points, PointsMaterial, BufferGeometry, Float32BufferAttribute, AdditiveBlending } from 'three';
import { glowTexture } from '../../../tex.js';
import { Kit, onWall } from './kit.js';
import { MASTS } from './survey.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/light-mast', name: { fa: 'دکل روشنایی', en: 'Light mast' }, kind: 'prop', place: 'masjid-al-haram', made: 'code',
  size: { w: 3, d: 3, h: 28 }, sources: ['places/masjid-al-haram/notes/gates.md#plazas'], budget: { tris: 500 },
};
// the plan maps the western masts only; those on the north plazas and the south are placed from the photos' spacing
export const PLACES = [...MASTS, [-300, 60], [-250, 120], [-205, 140], [-110, 160], [60, -430], [-55, -430], [-160, -385], [165, -385], [5, -480], [-240, -400], [250, -405], [232, -52], [262, 40], [318, 10], [300, -112], [318, -190], [172, 88], [118, 140], [5, 168]];
export const H = 28;

export function build(ctx, { at = ctx.M ? PLACES : [[0, 0]] } = {}) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(); G.name = 'masts';
  k.turn('trim', [[0.55, 0], [0.55, 0.5], [0.3, 0.6], [0.28, 3], [0.14, H - 0.6]], 10, { flat: false, col: '#b9bdc0' });
  k.turn('trim', [[0.2, H - 0.9], [1.15, H - 0.75], [1.15, H - 0.6], [0.2, H - 0.55]], 12, { col: '#8b9094' });
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.2832; k.at(onWall(Math.sin(a) * 1.2, Math.cos(a) * 1.2, Math.sin(a), Math.cos(a))); k.box('trim', -0.27, 0.27, H - 0.95, H - 0.4, -0.2, 0.08, '#4b4f53', 'f'); k.quad('lamp', [-0.24, H - 0.92, 0.1], [0.24, H - 0.92, 0.1], [0.24, H - 0.45, 0.02], [-0.24, H - 0.45, 0.02]); }
  k.at(null).into(G, mats, { list: at.map(([x, z]) => onWall(x, z, 0, 1)), name: 'mast' });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(at.flatMap(([x, z]) => [x, H - 0.6, z]), 3));
  const glow = new Points(g, new PointsMaterial({ map: glowTexture(), size: 13, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, color: 0xf4f8ff, fog: false }));
  glow.renderOrder = 5; G.add(glow); G.userData.glow = glow; return hookNight(G, ctx);
}
