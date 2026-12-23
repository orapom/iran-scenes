// The skin of the animals: colours from the corners times each animal's own, a fine grain of hair, and movement in the vertex shader (iW: phase, stride,
// nodding): legs swing, the head dips, the tail swishes.
import { MeshLambertMaterial } from 'three';
import { bounced } from '../../land/light.js';
import { WIND } from '../../land/plants.js';
export const meta = { id: 'shahr-e-sukhteh/hide', name: { fa: 'پوست و موی جانوران', en: 'Hide and hair' }, kind: 'material', place: 'shahr-e-sukhteh', made: 'code', sources: ['places/shahr-e-sukhteh/NOTES.md#animals'] };
export function hide() {
  const m = new MeshLambertMaterial({ vertexColors: true }); m.onBeforeCompile = (s) => {
    s.uniforms.uT = WIND; const MOVE = `{ float k = aJ.x, w = iW.x + uT * iW.y; vec2 q = vec2(0.0); float a = 0.0; if (k > 0.5 && k < 2.5) a = sin(w + (k > 1.5 ? 3.1416 : 0.0)) * min(0.42, iW.y * 0.09) * smoothstep(aJ.y, 0.0, position.y); else if (k > 4.5 && k < 5.5) a = (sin(uT * 0.7 + iW.x) + 0.5 * sin(uT * 1.9 + iW.x * 2.0)) * iW.z; else if (k > 5.5) transformed.x += sin(uT * 2.1 + iW.x) * (aJ.y - position.y) * 0.22; q = vec2(transformed.y - aJ.y, transformed.z - aJ.z); if (a != 0.0) { float c = cos(a), n = sin(a); transformed.y = aJ.y + q.x * c + q.y * n; transformed.z = aJ.z + q.y * c - q.x * n; } vH = position; }`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aJ;\n#ifdef USE_INSTANCING\nattribute vec3 iW;\n#else\nconst vec3 iW = vec3(0.0);\n#endif\nuniform float uT; varying vec3 vH;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${MOVE}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vH; float hh(vec3 p) { return fract(sin(dot(floor(p), vec3(12.99, 78.23, 37.72))) * 43758.5); }').replace('#include <color_fragment>', '#include <color_fragment>\n{ float f = 1.0 - smoothstep(3.0, 14.0, length(vViewPosition)); diffuseColor.rgb *= 1.0 + f * ((hh(vH * vec3(260.0, 45.0, 90.0)) - 0.5) * 0.22 + (hh(vH * vec3(30.0, 22.0, 26.0)) - 0.5) * 0.12); }');
  }; m.customProgramCacheKey = () => 'sokhteh-hide-2'; return bounced(m);
}
export function build() { return hide(); }
