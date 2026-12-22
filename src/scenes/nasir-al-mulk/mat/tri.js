// A material of the Nasir al-Mulk parts laid on in world space (triplanar: no uvs needed, no stretching or seams), lit
// by ../light.js (the glass-lit sun inside the prayer hall, the plain sun and the sky outside).
import { MeshStandardMaterial, Color } from 'three';
import { glassPatch, lightUniforms } from '../light.js';

export const meta = {
  id: 'nasir-al-mulk/mat-tri', name: { fa: 'مادهٔ سه‌سویه', en: 'Triplanar material (helper)' }, kind: 'material',
  place: 'nasir-al-mulk', made: 'code', size: null, sources: ['NOTES.md#light'], budget: {},
};

// tex: a repeating texture; s: metres per repeat (o.sy: metres per repeat up the walls, if not s); o: { color, roughness, metalness, sky, out, key, tint (a shader
// expression on c, the sampled colour, run after sampling), vertexColors, wall (for flat walls at any angle: the courses follow each wall) }
export function triMat(tex, s, o = {}) {
  const m = new MeshStandardMaterial({ map: tex, color: new Color(o.color ?? 0xffffff), roughness: o.roughness ?? 0.85, metalness: o.metalness ?? 0, vertexColors: !!o.vertexColors });
  return glassPatch(m, o.U || lightUniforms(), {
    key: 'tri-' + (o.key || ''), sky: o.sky ?? 1, out: o.out ?? 'auto', rough: o.rough, uniforms: o.uniforms, decl: o.decl,
    map: `#include <map_fragment>
      { vec3 wn = normalize(vWn); vec3 w = pow(abs(wn), vec3(6.0)); w /= w.x + w.y + w.z;
        float tw = vWp.z; vec2 sc = vec2(${s.toFixed(3)}, ${(o.sy ?? s).toFixed(3)});
        ${o.wall ? `if (abs(wn.y) < 0.2) { vec2 h = normalize(wn.xz); tw = h.x * vWp.z - h.y * vWp.x; w = vec3(1.0, 0.0, 0.0); }      // an upright wall, whichever way it faces: courses run true along it` : ''}
        vec3 c = texture2D(map, vec2(tw, vWp.y) / sc).rgb * w.x + texture2D(map, vWp.xz / ${s.toFixed(3)}).rgb * w.y + texture2D(map, vec2(vWp.x, vWp.y) / sc).rgb * w.z;
        ${o.tint || ''}
        diffuseColor.rgb = diffuse * c; }`,   // (vertex colours, if any, are multiplied in after this by three.js)
  });
}
export function build() { return null; }
