// The square's paving, laid out per pixel so that nothing repeats: courses of 1.2 m slabs, whole or halved to 0.6 m, dark and light by turns,
// between narrow stone bands that run along the walls; and smaller slabs laid diagonally off the leaning tower's corner.
import { MeshStandardMaterial } from 'three';
import { wornFlag } from './worn-flag.js';

export const meta = {
  id: 'arg-karim-khan/plaza-slab', name: { fa: 'سنگ‌فرش میدان', en: 'Paving of the square' }, kind: 'material', place: 'arg-karim-khan', made: 'code',
  size: { w: 1.2, d: 1.2, h: 0 }, sources: ['pass 2 photos 016, 049, 017, 071 (slabs, bands, diagonal field)'],
};
// `finish`: the scene's own surface finish (surfaces.js), which gives the weathering, the night light and the hash used here
export function plazaSlab(finish) {
  const w = wornFlag([186, 173, 153], { cracks: .25, mottle: .35 }), m = finish('plaza', new MeshStandardMaterial({ map: w.map, normalMap: w.normalMap, roughness: .93 })), prev = m.onBeforeCompile;
  m.normalScale.set(.5, .5);
  m.customProgramCacheKey = () => 'arg plaza';
  m.onBeforeCompile = (s, r) => {
    prev(s, r);
    s.fragmentShader = s.fragmentShader.replace('void main() {', `
      float seam(float d, float w, float f) { return clamp((w + f * .5 - d) / f, 0., 1.) * min(1., 2. * w / f); }
      float edge(float v, float n) { return min(v, n - v); }
      void main() {`).replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 p = vSite.xz; float line, tone;
        bool diagonal = p.x < -51.6 && p.y > 70.6;
        vec2 e = max(fwidth(p), vec2(1e-4)); float fw = max(e.x, e.y), far = smoothstep(.12, .7, fw);
        if (diagonal) {
          p = mat2(.7071, .7071, -.7071, .7071) * p; vec2 c = p / .72, i = floor(c), f = (c - i) * .72;
          line = max(seam(edge(f.x, .72), .006, fw), seam(edge(f.y, .72), .006, fw)); tone = .06 * (n2(i) - .5);
        } else {
          // the bands follow the wall one stands before
          if (p.y < 62.4) p = p.yx;
          float V = 2.62, row = floor(p.y / V), v = p.y - row * V;
          if (v < .2) { float u = p.x / 1.5 + .37 * row; line = max(seam(edge(v, .2), .008, fw), seam(edge(fract(u), 1.) * 1.5, .005, fw)); tone = -.05 + .05 * (n2(vec2(floor(u), row)) - .5); }
          else {
            float k = v < 1.41 ? 0. : 1., id = row * 2. + k; v = v - .2 - 1.21 * k;
            float u = p.x / 1.24 + .5 * step(.6, n2(vec2(id, 7.))), i = floor(u); u = (u - i) * 1.24;
            float h = n2(vec2(i, id)), g = n2(vec2(id, i + 31.));
            line = max(seam(edge(u, 1.24), .006, fw), seam(edge(v, 1.21), .006, fw));
            float half_ = 0.; if (g < .34) { line = max(line, seam(abs(v - .605), .005, fw)); half_ = step(.605, v); } else if (g < .5) { line = max(line, seam(abs(u - .62), .005, fw)); half_ = step(.62, u); }
            float dark = step(.5, fract(.5 * (i + id) + .25 * step(.72, h)));
            tone = -.17 * dark + .07 + .15 * (h - .5) + .09 * half_ * (g - .2);
          }
        }
        diffuseColor.rgb *= (1. + tone * (1. - .6 * far)) * (1. - .55 * line * (1. - .35 * far));
        diffuseColor.rgb *= mix(vec3(1.), vec3(.97, .995, 1.02), clamp(-tone * 8., 0., 1.));
      }`);
  };
  return m;
}
export function build() { return wornFlag([186, 173, 153]); }
