// The prayer hall's walls (Nasir al-Mulk): pale buff brick, a plain grey stone dado flush with the wall, round the
// piers and into the window recesses (r01, r05); the west and end walls' niches lined with framed tile panels.
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { brickTexture, panelTexture } from '../tex.js';
import { WIN } from '../layout.js';

export const meta = {
  id: 'nasir-al-mulk/mat-hall-wall', name: { fa: 'دیوار شبستان', en: 'Prayer hall walls' }, kind: 'material', place: 'nasir-al-mulk',
  made: 'code', size: null, sources: ['SOURCES.md r01 r05 r08'], budget: { textures: '2 canvases 1024' },
};
export function build(ctx = {}) {
  const brick = brickTexture(), panel = panelTexture();
  brick.repeat.set(1 / 2.2, 1 / 2.2);
  return glassPatch(new MeshStandardMaterial({ map: brick, vertexColors: true, roughness: 0.85 }), ctx.U || lightUniforms(), {
    key: 'wall', uniforms: { tPanel: { value: panel } }, decl: 'uniform sampler2D tPanel;', sky: 0.8,
    map: `#include <map_fragment>
      { bool inner = abs(vWp.z) < ${(WIN.y - 0.05).toFixed(2)} && abs(vWp.x) < 12.65;
        bool niche = (vWp.z > 5.63 || abs(vWp.x) > 12.63) && vWp.y > 0.38 && vWp.y < 4.6 && vWp.z < 5.9 && abs(vWp.x) < 12.9;
        if (niche) { vec2 q = (vWp.z > 5.63 ? vWp.xy : vWp.zy) / 1.2; diffuseColor.rgb = diffuse * texture2D(tPanel, vec2(fract(q.x) * 0.5 + 0.5, q.y)).rgb; }
        else if (vWp.y < 0.78 && inner) diffuseColor.rgb = (vWp.y > 0.73 ? vec3(0.36, 0.35, 0.32) : vec3(0.5, 0.49, 0.45)) * (0.94 + 0.06 * sin(vWp.x * 7.0 + vWp.z * 7.0)); }`,
  });
}
