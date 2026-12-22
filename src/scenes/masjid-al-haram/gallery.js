// The depth behind the expansion's arches as seen from across the mataf: a band just inside every tier's railing, whose shader
// follows each line of sight on into the halls behind: rows of people close together at the rail and thinning inward, piers with
// arches, chandeliers, coffered ceilings with their lamps, a wall far in (arcades-22, -23, f01-327266). It is real space that
// shifts as the eye moves and darkens inward by day; at night every bay has its own light. Near a visitor it gives way to the halls'
// real interior (the lower balcony only at 26 m, where mezz-people.js has figures); the far side of the court keeps it.
import { Mesh, Object3D, ShaderMaterial, UniformsLib, UniformsUtils, Matrix4, Vector2 } from 'three';
import { RING } from './plan.js';
import { sweep } from './arcade-path.js';

export const meta = {
  id: 'masjid-al-haram/ring-gallery', name: { fa: 'ژرفای شبستان‌های پشت مطاف', en: 'The depth of the galleries behind the mataf' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 169, d: 171, h: 23 }, sources: ['places/masjid-al-haram/notes/fronts.md#depth'], budget: { tris: 280 },
};
export const MEZZ = 6.5;   // the lower balcony's floor (seen in arcades-23; walked on: halls/index.js, level 'm')
const F1 = RING.floors[1].toFixed(1), F0 = MEZZ.toFixed(1);

const VERT = `varying vec3 vP; varying vec3 vN; varying float vS; varying vec3 vRay; uniform mat4 uInv;
  #include <fog_pars_vertex>
  void main(){ vP = position; vN = normal; vS = uv.x; vRay = position - (uInv * vec4(cameraPosition, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }`;
const FRAG = `varying vec3 vP; varying vec3 vN; varying float vS; varying vec3 vRay; uniform float uLamp, uBay; uniform vec2 uOpen;
  #include <common>
  #include <fog_pars_fragment>
  float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
  float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // the light of the bay at x along the ring: colour and strength, passing into its neighbours over a few metres
  vec4 bayTone(float k){ float a = h1(k + 3.0), b = h1(k * 1.7 + 11.0); vec3 c = a < 0.4 ? vec3(1.0, 0.8, 0.53) : a < 0.78 ? vec3(0.96, 0.97, 0.94) : a < 0.9 ? vec3(1.0, 0.86, 0.78) : vec3(0.93, 0.95, 0.68); return vec4(c, 0.42 + 0.95 * b * b + 0.25 * step(0.86, b)); }
  vec4 toneAt(float x, float st){ float u = x / uBay - 0.5, k = floor(u); return mix(bayTone(k + st * 57.0), bayTone(k + 1.0 + st * 57.0), smoothstep(0.3, 0.7, u - k)); }
  vec3 lightAt(float x, float d, float st){
    vec4 t = toneAt(x, st); vec3 day = vec3(1.0, 0.97, 0.92) * (0.8 * exp(-d / (st > 1.5 ? 6.5 : 4.2)) * (st > 1.5 ? 1.0 : 0.72) + 0.03) + vec3(1.0, 0.84, 0.62) * 0.075;
    return mix(day, t.rgb * t.a * (0.88 + 0.34 * exp(-d / 5.0)) * mix(1.0, 0.6, clamp(d / 34.0, 0.0, 1.0)), uLamp); }
  void main(){
    float y0 = vP.y, f, c, st;
    if (y0 > ${F1}) { f = ${F1}; c = 22.4; st = 2.0; } else if (y0 > ${F0} - 0.2) { f = ${F0}; c = 12.3; st = 1.0; } else { f = 0.0; c = 5.8; st = 0.0; }
    if (length(vRay) < (st == 1.0 ? uOpen.y : uOpen.x)) discard;                      // the real halls show here
    vec3 n = -normalize(vN), t = vec3(-n.z, 0.0, n.x), rd = normalize(vRay);   // n: inward to the halls
    float dn = max(dot(rd, n), 0.03), k = 1.0 / dn; vec3 v = vec3(dot(rd, t) * k, rd.y * k, 1.0), o = vec3(vS, y0, 0.0);   // per metre of depth: along, up, in
    float px = max(length(fwidth(vP)) * 0.7, 0.004), T = 1.0; vec3 col = vec3(0.0);                       // T: what still shows through
    float dz = v.y < 0.0 ? (f - y0) / v.y : (v.y > 0.0 ? (c - y0) / v.y : 1e3);           // floor or ceiling
    float back = 15.0 + 13.0 * h1(floor(vS / uBay) * 3.3 + st), end = min(dz, back);
    // ---- people, row behind row: heads on shoulders, white ihram and robes, black and coloured abayas; fuller at the rail
    float full = 0.62 + 0.36 * h1(floor(vS / uBay + 0.0) + st * 13.0);
    for (int i = 0; i < 9; i++) {
      float fi = float(i), zi = 0.12 + fi * 0.82 + fi * fi * 0.05; if (zi > dz || T < 0.03) break; vec2 q = (o + v * zi).xy; q.y -= f; if (q.y > 1.95) continue;
      float w = 0.5 + 0.04 * fi, g = q.x / w + fi * 0.37, ci = floor(g), r = h2(vec2(ci, fi + st * 17.0)); if (r > full * (1.0 - 0.055 * fi)) continue;
      float r2 = fract(r * 71.3), sit = step(0.93, r2), top = mix(1.5 + 0.28 * fract(r * 19.7), 0.95, sit), x = (fract(g) - 0.5) * w + (r2 - 0.5) * 0.14, hy = q.y - top + 0.12;
      float wide = 0.23 - 0.07 * smoothstep(top - 0.42, top - 0.2, q.y) + 0.03 * smoothstep(0.8, 0.0, q.y);
      float body = smoothstep(px, -px, abs(x) - wide) * smoothstep(px, -px, q.y - top + 0.22), head = smoothstep(px, -px, length(vec2(x, hy * 0.82)) - 0.105), a = max(body, head); if (a < 0.02) continue;
      float s = fract(r * 37.0); vec3 cloth = s < 0.55 ? vec3(0.8, 0.78, 0.73) : s < 0.8 ? vec3(0.035) : s < 0.87 ? vec3(0.45, 0.38, 0.29) : s < 0.94 ? vec3(0.2, 0.25, 0.33) : vec3(0.21, 0.12, 0.11);
      vec3 hair = s < 0.8 && s >= 0.55 ? vec3(0.04) : r2 < 0.35 ? vec3(0.75, 0.73, 0.69) : r2 < 0.8 ? vec3(0.07, 0.055, 0.045) : vec3(0.3, 0.19, 0.12);
      vec3 alb = mix(cloth * (0.95 + 0.05 * sin(x * 31.0 + r * 30.0) + 0.05 * sin(x * 17.0 + q.y * 5.0)), hair, head * step(top - 0.27, q.y)); alb *= mix(0.4, 1.0, smoothstep(0.1, 1.25, q.y)) * (0.8 + 0.2 * smoothstep(-0.2, 0.12, x));
      col += T * a * alb * lightAt(q.x, zi, st) * 1.08; T *= 1.0 - a;
    }
    // ---- square piers with a gilt band carrying arches, seen from the front and along their sides
    float hang = c - (st > 1.5 ? 3.3 : 1.9), bw = uBay * 0.5;
    for (int i = 0; i < 4; i++) {
      float zi = 5.6 + float(i) * 7.2;
      // a chandelier in the middle of each bay before this row: gilt rings, small lamps, their glow
      { float zc = zi - 3.2; if (zc < end) { vec2 q = (o + v * zc).xy; float x = mod(q.x, uBay) - uBay * 0.5, y = q.y - hang, ring = max(smoothstep(0.09 + px, 0.09, abs(y)) * smoothstep(0.85 + px, 0.85, abs(x)) * (0.45 + 0.55 * step(0.35, fract(x * 3.5))), smoothstep(0.06 + px, 0.06, abs(y - 0.4)) * smoothstep(0.5 + px, 0.5, abs(x)));
          float stem = smoothstep(0.03 + px, 0.03, abs(x)) * step(0.4, y) * min(1.0, 0.03 / px), on = 0.5 + 0.5 * toneAt(q.x, st).a; float a = max(ring, stem);
          col += T * a * vec3(0.8, 0.56, 0.24) * mix(0.42, 1.5 * on, uLamp); T *= 1.0 - a; float g = length(vec2(x, y * 1.6 - 0.2)); col += T * vec3(1.0, 0.86, 0.6) * uLamp * on * (0.13 * exp(-g * g * 0.35) + 0.6 * exp(-g * g * 6.0)); } }
      if (zi > end || T < 0.03) break; vec2 q = (o + v * zi).xy; float x = abs(mod(q.x, bw) - bw * 0.5), hw = bw * 0.5 - 0.5, sp = mix(f, c, 0.5), ap = c - 0.8, u = clamp(x / hw, 0.0, 1.0);
      float arch = sp + (ap - sp) * pow(max(0.0, 1.0 - pow(u, 2.2)), 0.62), a = max(smoothstep(-px, px, x - hw), smoothstep(-px, px, q.y - arch));
      if (a > 0.01) { vec3 alb = vec3(0.76, 0.72, 0.65) * (x > hw ? 0.72 + 0.28 * smoothstep(0.0, 0.25, x - hw) : 0.62 + 0.38 * smoothstep(0.0, 0.7, q.y - arch)); alb *= 0.9 + 0.1 * step(0.06, abs(fract(q.y / 1.4) - 0.5)); if (x > hw && abs(q.y - sp) < 0.2) alb *= vec3(1.0, 0.78, 0.42);
        col += T * a * alb * lightAt(q.x, zi, st); T *= 1.0 - a; }
    }
    // ---- what ends the sight: carpet, coffers with their lamps, or the wall with its lit openings
    if (T > 0.02) {
      vec2 q = (o + v * end).xy; vec3 alb = vec3(0.6), em = vec3(0.0);
      if (end < dz) { float x = abs(mod(q.x, bw * 0.5) - bw * 0.25), y = q.y - f, door = smoothstep(px, -px, abs(y - 2.9) - 0.75) * smoothstep(0.05, 0.05 + px, abs(fract(q.x / 1.3) - 0.5) * 1.3) * smoothstep(0.3, 0.3 + px, x), b = h1(floor(q.x / uBay) + st * 5.0); alb = mix(vec3(0.72, 0.68, 0.61) * (0.85 + 0.15 * step(0.08, fract(y / 1.2))), vec3(0.22, 0.24, 0.23), door);
        em = uLamp * (door * vec3(0.95, 0.88, 0.5) * step(0.55, b) * 0.55 + smoothstep(0.3 + px, 0.3, abs(y - 4.6)) * vec3(1.0, 0.97, 0.9) * step(b, 0.45) * 0.55); }
      else if (v.y < 0.0) { float row = fract(end / 1.3); alb = mix(vec3(0.62, 0.6, 0.56), vec3(0.27, 0.11, 0.09), step(3.0, end) * smoothstep(0.1, 0.16, row)) * 0.8; }
      else { vec2 cs = vec2(uBay * 0.25, 3.6), g = fract(vec2(q.x, end) / cs) - 0.5; float b = max(abs(g.x), abs(g.y)), aa = clamp(px * k * 0.12, 0.01, 0.4); alb = vec3(0.7, 0.67, 0.61) * mix(0.55, 1.0, smoothstep(0.36 - aa, 0.36 + aa, b)); em = vec3(1.0, 0.94, 0.8) * smoothstep(0.16, 0.1, length(g * cs / 3.0)) * step(0.45, h2(floor(vec2(q.x, end) / cs) + st)) * mix(0.3, 1.6, uLamp); }
      col += T * (alb * lightAt(q.x, end, st) + em);
    }
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function build(M, grow = 11.6, bay = RING.bay) {
  const make = () => new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, fog: true, uniforms: { ...UniformsUtils.clone(UniformsLib.fog), uInv: { value: new Matrix4() }, uLamp: M.U.uLamp, uOpen: { value: new Vector2() }, uBay: { value: bay } } }), mat = make(), deep = make();
  const m = new Mesh(sweep(grow, [[1.75, 0], [1.75, 5.9]], [[1.2, MEZZ], [1.2, 12.4]], [[2.75, RING.floors[1] + 0.02], [2.75, 22.6]]), mat); m.name = 'gallery-depth';
  // halls/index.js switches `stand` off while its real interior shows: then only the part near the eye opens
  const stand = new Object3D(); stand.name = 'gallery-stand-in'; m.add(stand); m.userData.stand = stand;
  // on the lower balcony real figures stand near the eye, the same depth beginning again behind them
  const d = new Mesh(sweep(grow, [[4.3, MEZZ], [4.3, 12.4]]), deep); d.name = 'gallery-depth-near'; d.onBeforeRender = (r, s, c) => { const y = c.matrixWorld.elements[13], up = !stand.visible && y > MEZZ + 0.8 && y < RING.floors[1] - 0.6; deep.uniforms.uOpen.value.set(up ? 60 : 0, up ? 26 : 0);   // from the balcony itself the halls behind are seen as they are
    deep.uniforms.uInv.value.copy(mat.uniforms.uInv.value); }; m.add(d);
  m.onBeforeRender = () => { mat.uniforms.uOpen.value.set(stand.visible ? 0 : 60, 26); mat.uniforms.uInv.value.copy(m.matrixWorld).invert(); };
  return m;
}
