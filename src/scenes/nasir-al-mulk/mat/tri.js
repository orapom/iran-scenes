// A material of the Nasir al-Mulk parts laid on in world space (triplanar: no uvs needed, no stretching or seams), lit
// by ../light.js (the glass-lit sun inside the prayer hall, the plain sun and the sky outside).
import { MeshStandardMaterial, Color } from 'three';
import { glassPatch, lightUniforms } from '../light.js';

export const meta = {
  id: 'nasir-al-mulk/mat-tri', name: { fa: 'مادهٔ سه‌سویه', en: 'Triplanar material (helper)' }, kind: 'material',
  place: 'nasir-al-mulk', made: 'code', size: null, sources: ['NOTES.md#light'], budget: {},
};

// tex: a repeating texture; s: metres per repeat; o: { color, roughness, metalness, sky, out, key, tint (a shader
// expression on c, the sampled colour, run after sampling), vertexColors }
export function triMat(tex, s, o = {}) {
  const m = new MeshStandardMaterial({ map: tex, color: new Color(o.color ?? 0xffffff), roughness: o.roughness ?? 0.85, metalness: o.metalness ?? 0, vertexColors: !!o.vertexColors });
  return glassPatch(m, o.U || lightUniforms(), {
    key: 'tri-' + (o.key || ''), sky: o.sky ?? 1, out: o.out ?? 'auto', uniforms: o.uniforms, decl: o.decl,
    map: `#include <map_fragment>
      { vec3 wn = normalize(vWn); vec3 w = pow(abs(wn), vec3(6.0)); w /= w.x + w.y + w.z;
        vec3 c = texture2D(map, vWp.zy / ${s.toFixed(3)}).rgb * w.x + texture2D(map, vWp.xz / ${s.toFixed(3)}).rgb * w.y + texture2D(map, vWp.xy / ${s.toFixed(3)}).rgb * w.z;
        ${o.tint || ''}
        diffuseColor.rgb = diffuse * c${o.vertexColors ? ' * vColor' : ''}; }`,
  });
}
export function build() { return null; }
