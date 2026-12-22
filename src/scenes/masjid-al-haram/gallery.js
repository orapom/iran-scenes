// The depth behind the expansion's arches as seen from across the mataf: one band round the ring, 9 m in, whose shader traces
// each line of sight on into the halls behind (rows of piers with arches, floors, ceilings with their lamps, people in
// the front rows), so the bays look into real space that shifts as the eye moves and grows dark inward by day (arcades-22,
// -23, f01-327266). When someone comes near, the halls' real interior takes its place there, and the far side of the court keeps this one.
import { Mesh, Object3D, ShaderMaterial, UniformsLib, UniformsUtils, Matrix4 } from 'three';
import { RING } from './plan.js';
import { sweep } from './arcade-path.js';

export const meta = {
  id: 'masjid-al-haram/ring-gallery', name: { fa: 'ژرفای شبستان‌های پشت مطاف', en: 'The depth of the galleries behind the mataf' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 181, d: 183, h: 23 }, sources: ['places/masjid-al-haram/notes/arcades.md#galleries'], budget: { tris: 100 },
};
export const MEZZ = 6.5;   // the lower balcony's floor (seen in arcades-23; not walkable)

const VERT = `varying vec3 vP; varying vec3 vN; varying float vS; varying vec3 vRay; uniform mat4 uInv;
  #include <fog_pars_vertex>
  void main(){ vP = position; vN = normal; vS = uv.x; vRay = position - (uInv * vec4(cameraPosition, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const FRAG = `varying vec3 vP; varying vec3 vN; varying float vS; varying vec3 vRay; uniform float uLamp, uBay, uOpen;
  #include <common>
  #include <fog_pars_fragment>
  float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  void main(){
    if (length(vRay) < uOpen) discard;                                             // the real halls show here
    vec3 n = -normalize(vN), t = vec3(-n.z, 0.0, n.x), rd = normalize(vRay);   // n: inward to the halls
    float dn = max(dot(rd, n), 0.02), sd = dot(rd, t), k = 1.0 / dn;
    vec3 v = vec3(sd * k, rd.y * k, 1.0);                                        // per metre of depth: along, up, in
    float y0 = vP.y, f, c; float storey;
    if (y0 > ${RING.floors[1].toFixed(1)}) { f = ${RING.floors[1].toFixed(1)}; c = 22.4; storey = 2.0; } else if (y0 > ${MEZZ.toFixed(1)}) { f = ${MEZZ.toFixed(1)}; c = 12.3; storey = 1.0; } else { f = 0.0; c = 5.6; storey = 0.0; }
    vec3 o = vec3(vS, y0, 0.0), col = vec3(0.0); float d = 60.0, a = 0.0, em = 0.0; vec3 alb = vec3(0.5);
    // floor or ceiling
    float dz = v.y < 0.0 ? (f - y0) / v.y : (v.y > 0.0 ? (c - y0) / v.y : 1e3);
    // people: rows across the line of sight, each a head on shoulders in ihram white, black or a quiet colour
    for (int i = 0; i < 5; i++) {
      float zi = 0.7 + float(i) * 1.9; if (zi > dz) break; vec2 q = (o + v * zi).xy; q.y -= f;
      float ci = floor(q.x / 0.62 + float(i) * 0.37), r = h2(vec2(ci, float(i) + storey * 7.0)); if (r > 0.42) continue;
      float x = (fract(q.x / 0.62 + float(i) * 0.37) - 0.5) * 0.62 + (r - 0.2) * 0.4, top = 1.42 + r * 0.35;
      float body = step(abs(x), 0.21 - 0.05 * smoothstep(top - 0.45, top - 0.2, q.y)) * step(q.y, top - 0.2), head = step(length(vec2(x, (q.y - top + 0.1) * 0.85)), 0.105);
      if (body + head > 0.5) { d = zi; float w = fract(r * 37.0); alb = head > 0.5 ? (w < 0.35 ? vec3(0.06) : vec3(0.3, 0.2, 0.14)) : (w < 0.62 ? vec3(0.78, 0.76, 0.71) : (w < 0.88 ? vec3(0.03) : vec3(0.2, 0.24, 0.3))); a = 1.0; break; }
    }
    if (a < 0.5) {
      // rows of piers carrying arches
      for (int i = 0; i < 4; i++) {
        float zi = 5.0 + float(i) * 7.2; if (zi > dz) break; vec2 q = (o + v * zi).xy; float w = uBay * 0.5, x = abs(mod(q.x, w) - w * 0.5), hw = w * 0.5 - 0.55, sp = mix(f, c, 0.52), ap = c - 0.7;
        bool pier = x > hw; float u = clamp(x / hw, 0.0, 1.0); bool above = q.y > sp + (ap - sp) * pow(1.0 - u * u, 0.6);
        if (pier || above) { d = zi; alb = vec3(0.74, 0.7, 0.62) * (pier ? 0.75 + 0.25 * smoothstep(0.0, 0.3, x - hw) : 0.9); if (pier && abs(q.y - sp) < 0.18) alb *= vec3(1.0, 0.8, 0.45); a = 1.0; break; }
      }
    }
    if (a < 0.5 && dz < 40.0) {
      d = dz; vec2 q = vec2((o + v * dz).x, dz);
      if (v.y < 0.0) { float row = fract(q.y / 1.3); alb = mix(vec3(0.62, 0.6, 0.56), vec3(0.28, 0.12, 0.1), step(3.0, q.y) * step(0.12, row)); }
      else { vec2 g = fract(q / vec2(uBay * 0.25, 3.6)) - 0.5; alb = vec3(0.7, 0.67, 0.6) * (max(abs(g.x), abs(g.y)) > 0.4 ? 0.65 : 0.95); em = smoothstep(0.17, 0.12, length(g * vec2(uBay * 0.25, 3.6) / 3.0)) * step(0.35, h2(floor(q / vec2(uBay * 0.25, 3.6)) + storey)); }
    }
    // chandeliers hanging in the middle of the bays between the rows
    for (int i = 0; i < 3; i++) { float zi = 2.6 + float(i) * 7.2; if (zi > d) break; vec2 q = (o + v * zi).xy; float x = mod(q.x, uBay) - uBay * 0.5, y = q.y - (c - (storey > 1.5 ? 3.4 : 2.1));
      float g = length(vec2(x, y * 2.2)); em += smoothstep(0.75, 0.5, g) * 0.8 + uLamp * 0.16 * exp(-g * g * 0.5); if (abs(x) < 0.03 && y > 0.0) alb *= 0.7; }
    float bay = h1(floor(vS / uBay) + storey * 17.0), deep = exp(-d / 8.0);
    vec3 day = vec3(1.0, 0.95, 0.87) * (0.62 * deep * (storey > 1.5 ? 1.0 : 0.72) + 0.035) + vec3(1.0, 0.8, 0.55) * 0.03;
    vec3 night = mix(vec3(1.0, 0.83, 0.58), vec3(0.95, 0.96, 0.95), step(0.5, fract(bay * 5.3)) * 0.7) * (0.2 + 0.34 * bay + 0.16 * deep) * mix(1.0, 0.55, clamp(d / 34.0, 0.0, 1.0));
    col = alb * mix(day, night, uLamp) + vec3(1.0, 0.84, 0.58) * em * mix(0.28, 1.5, uLamp);
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function build(M, grow = 11.6) {
  const mat = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, fog: true, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), uInv: { value: new Matrix4() }, uLamp: M.U.uLamp, uOpen: { value: 0 }, uBay: { value: RING.bay } } });
  const m = new Mesh(sweep(grow, [[8.9, 0], [8.9, 22.6]]), mat); m.name = 'gallery-depth';
  // halls/index.js switches `stand` off while its real interior shows: then only the part near the eye opens
  const stand = new Object3D(); stand.name = 'gallery-stand-in'; m.add(stand); m.userData.stand = stand;
  m.onBeforeRender = () => { mat.uniforms.uOpen.value = stand.visible ? 0 : 60; mat.uniforms.uInv.value.copy(m.matrixWorld).invert(); };
  return m;
}
