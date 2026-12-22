// The shape of an umbrella's membrane, shared by the picture and the shadow pass (GLSL): uv.x runs round the square rim
// (0..1, sixteen arms: four to the corners, four to the sides' middles, eight between), uv.y from the neck to the rim.
// Open (umbd01, umbd02, p2-lmp01): a trumpet that rises steeply from the gilded neck at 9.9 m and flattens to the rim at
// 14.4 m, the rim hanging in scallops between the arm tips. Folded (min02, umb02): an eight-lobed column 2.6 m thick from
// the neck up to a crown of rounded lobes at 21 m.
export const meta = {
  id: 'prophets-mosque/umbrella-shape', name: { fa: 'شکل پارچهٔ چتر', en: "The umbrella membrane's shape" }, kind: 'material', place: 'prophets-mosque', made: 'code',
  size: { w: 25.5, d: 25.5, h: 21.7 }, sources: ['places/prophets-mosque/NOTES.md#umbrellas'], budget: { tris: 2 },
};
export const UMB_GLSL = `
  uniform float uOpen;
  vec3 umb(vec2 uv, float o){
    float q = fract(uv.x) * 4.0, f = floor(q), t = (q - f) * 2.0 - 1.0, s = clamp(uv.y, 0.0, 1.0);
    vec2 rim = vec2(t, 1.0); float a = f * 1.5707963, ca = cos(a), sa = sin(a);
    vec2 d = vec2(rim.x * ca + rim.y * sa, -rim.x * sa + rim.y * ca) * 12.7;
    float tip = abs(fract(uv.x * 16.0) - 0.5) * 2.0;           // 1 at an arm, 0 between two
    float sag = 1.0 - tip * tip;
    vec2 dn = normalize(d);
    float neck = 0.62, e = pow(s, 1.35);
    vec2 pO = mix(dn * neck, d * (1.0 - 0.085 * sag * smoothstep(0.55, 1.0, s)), e);
    float yO = 9.9 + 4.5 * pow(s, 0.52) - 0.5 * sag * s * s;
    float lobe = 0.74 + 0.26 * pow(abs(cos(uv.x * 25.13274)), 0.7);
    float prof = mix(0.72, 1.0, smoothstep(0.0, 0.12, s)) * (1.0 - 0.75 * smoothstep(0.93, 1.0, s));
    vec2 pC = dn * 1.32 * lobe * prof; float yC = 9.9 + 11.0 * s;
    return vec3(mix(pC.x, pO.x, o), mix(yC, yO, o) + sin(3.14159 * o) * 2.0 * s, mix(pC.y, pO.y, o));
  }`;
export function build() { return new Group(); }   // nothing to see alone: umbrellas.js draws it
import { Group } from 'three';
