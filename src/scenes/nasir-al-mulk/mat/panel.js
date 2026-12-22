// A drawn tile panel (Nasir al-Mulk): one picture fitted to one panel by its uvs (../panel.js), or run along a strip or band.
// `mirror`: the picture is the right half, the left its mirror image (u = 0 on the axis).
import { MeshStandardMaterial } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { squarePanel } from '../tex/panels.js';

export const meta = {
  id: 'nasir-al-mulk/mat-panel', name: { fa: 'قاب کاشی هفت‌رنگ', en: 'Drawn tile panel' }, kind: 'material', place: 'nasir-al-mulk', made: 'code',
  size: null, sources: ['SOURCES.md r14 r19 r23 r30 r35 r37 r38', 'NOTES.md#tiles'], budget: { textures: '1 canvas a panel, 0.05 to 0.6 Mpx' },
};
// the old glazes are dusty: the drawings' colours are drawn in toward a warm grey (r30, r35, r37)
const DUSTY = '\n{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15)); diffuseColor.rgb = mix(vec3(l) * vec3(1.06, 1.0, 0.92), diffuseColor.rgb, 0.7); }';
const cache = new Map();
export function build(ctx = {}, key = 'sample', draw = () => squarePanel(1.2, 1.2), { mirror = false, sky = 0.95, bump = false } = {}) {
  const k = key + '|' + sky; if (cache.has(k)) return cache.get(k);
  const d = draw(), m = glassPatch(new MeshStandardMaterial(bump ? { map: d.map, bumpMap: d.bump, bumpScale: 6, roughness: 0.8 } : { map: d, roughness: 0.52 }), lightUniforms(), { key: 'panel11' + (mirror ? 'M' : '') + (bump ? 'B' : ''), sky, out: 'auto',
    map: (mirror ? '{ vec2 q = vec2(abs(vMapUv.x), vMapUv.y); diffuseColor.rgb *= textureGrad(map, q, dFdx(vMapUv), dFdy(vMapUv)).rgb; }' : '#include <map_fragment>') + DUSTY });
  m.userData.panel = true; cache.set(k, m); return m;
}
