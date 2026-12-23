// The sculpted relief in the black panel at the right end of the painted wall: a groom with his arm on the horse's flank, the crowned rider with his great
// ribbed globe and streaming ribbons, the horse, one kneeling before it with both arms held out, a bearded man in a tall cap laying a hand on that
// one's shoulder, a third in a peaked cap with raised hand, a winged figure with a ring above. Outlines traced from shapur-4 laid flat at 480 px to the
// metre; sculpted by script (sculpt/relief.py) as thin overlapping layers, 5 to 8 cm deep. What the tree and the photo's grain hide is a guess.
import { shared, matt } from './context.js';
import { sculpted } from './sculpted.js';
import { SRGBColorSpace, TextureLoader } from 'three';

export const meta = {
  id: 'bagh-e-nazar/relief', name: { fa: 'نقش‌برجستهٔ سوار', en: 'Relief of the rider' }, kind: 'relief', place: 'bagh-e-nazar', made: 'blender', generator: 'sculpt/relief.py',
  size: { w: 3.2, d: 0.09, h: 2.05 }, sources: ['places/bagh-e-nazar/NOTES.md#the-relief-on-the-black-panel-c-shapur-4-laid-flat'], budget: { tris: 52000 },
};
export function build(ctx) {
  const S = shared(ctx), mat = matt(S, 'relief', { grain: 0.3, size: 0.35, map: '{ float k = texture2D(uNoise, vec2(vWp.x + vWp.z, vWp.y) * 0.9).b; diffuseColor.rgb = mix(diffuseColor.rgb * 1.35, vec3(0.70, 0.62, 0.46), 0.35 * smoothstep(0.58, 0.7, k)); }' });
  const G = sculpted(S, import('./sculpt/relief-mesh.js'), mat, () => [1, 0.87, 0.62], [0, 11], { name: 'relief', room: [5.7, 8.9, 0.5, 2.5, 0, 0.09] });
  // the finest work lies in a picture of light and shade computed with the mesh, laid flat over it
  G.userData.ready = Promise.all([G.userData.ready, import('./sculpt/relief-shade.js')]).then(([l, { default: src, AT }]) => { const t = new TextureLoader().load(src, () => { S.shadowDirty = true; }); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; mat.map = t; mat.needsUpdate = true; for (const { object: m } of l.levels) { const p = m.geometry.attributes.position, u = m.geometry.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) - AT[0]) / AT[2], 1 - (AT[1] - p.getY(i)) / AT[3]); u.needsUpdate = true; } return l; });
  return G;
}
