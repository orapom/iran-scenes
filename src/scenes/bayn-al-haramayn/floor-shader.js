// The polished marble floor: slabs with veins and joints, faint reflections, and at night the pools of light under the masts. All of it is
// computed in the floor's own material: the reflections are of simple stand-ins (rows of masts and palms, the shrine fronts, the domes
// as soft shapes), so no mirror pass and no real lights are needed. Used by the floor and by the green ornament.
import { AXIS, HALLS, PAVING, ROWS } from './plaza-plan.js';

const f = (v) => Number(v).toFixed(4), P = (HALLS[0].u1 - HALLS[0].u0) / Math.round((HALLS[0].u1 - HALLS[0].u0) / ROWS.masts);
export const night = { value: 0 };
const HEAD = `
varying vec3 vW; uniform float uN;
float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float vn(vec2 p) { vec2 i = floor(p), q = fract(p); q = q * q * (3.0 - 2.0 * q); return mix(mix(h2(i), h2(i + vec2(1, 0)), q.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), q.x), q.y); }
float mastAt(float u, float w) { float k = clamp(floor((u - ${f(HALLS[0].u0)}) / ${f(P)} + 0.5), 0.0, ${f((HALLS[0].u1 - HALLS[0].u0) / P)}), e = (u - ${f(HALLS[0].u0)} - k * ${f(P)}) / w; return exp(-e * e); }
vec2 bhTilt = vec2(0.0); float bhWear = 1.0;
vec3 mirrored(vec2 q, vec3 V) {                      // what the floor mirrors at q = (u, d), seen along V; everything softens with its distance
  vec3 R = vec3(${f(AXIS.c)} * V.x - ${f(AXIS.s)} * V.z + bhTilt.x, -V.y, -${f(AXIS.s)} * V.x - ${f(AXIS.c)} * V.z + bhTilt.y);
  vec3 col = mix(mix(vec3(0.80, 0.86, 0.92), vec3(0.46, 0.60, 0.82), clamp(R.y * 2.2, 0.0, 1.0)), vec3(0.012, 0.013, 0.018), uN);
  float tw = (R.x < 0.0 ? -110.0 - q.x : 101.0 - q.x) / R.x, y = tw * R.y, d = q.y + tw * R.z, soft = 1.6 + 0.03 * tw;
  if (R.x < 0.0) {                                   // the dome and the minarets, as long soft columns of gold
    float tg = (-190.0 - q.x) / R.x, yg = tg * R.y, dg = q.y + tg * R.z, a = (dg - 17.2) / 6.0, m = (dg - 4.2) / 2.6, n = (dg + 5.5) / 2.6;
    float g = exp(-a * a * a * a) * exp(-pow(max(yg - 13.0, 0.0) / 8.0, 2.0)) + (exp(-m * m) + exp(-n * n)) * exp(-pow(max(yg - 18.0, 0.0) / 10.0, 2.0));
    col = mix(col, mix(vec3(0.80, 0.62, 0.34), vec3(1.05, 0.56, 0.16), uN), 0.75 * min(g, 1.0));
  }
  vec3 wc = R.x < 0.0 ? mix(vec3(0.70, 0.62, 0.50), vec3(0.80, 0.64, 0.42) * (0.35 + 0.5 * exp(-max(y, 0.0) / 3.0)), uN) : mix(vec3(0.42, 0.47, 0.50), vec3(0.16, 0.44, 0.44), uN);
  wc *= 1.0 - 0.6 * (1.0 - uN) * exp(-max(y, 0.0) / 1.6);        // people, doors and shade at the foot
  col = mix(col, wc, (1.0 - smoothstep(11.0 - soft, 11.0 + soft, y)) * step(0.0, tw));
  float ts = (sign(R.z) * 19.0 - q.y) / R.z, us = q.x + ts * R.x, ys = ts * R.y, inU = smoothstep(-96.0, -78.0, us) * (1.0 - smoothstep(62.0, 78.0, us)) * smoothstep(0.0, 6.0, tw - ts);
  if (ts > 0.0) {
    float sf = 1.5 + 0.05 * ts, leaf = 1.0 - smoothstep(8.0 - sf, 10.5 + sf, ys);
    col = mix(col, mix(vec3(0.30, 0.31, 0.22), vec3(0.03, 0.24, 0.08) * (0.55 + 0.9 * vn(vec2(us * 0.35, 1.0))), uN), leaf * inU * 0.8);
    col += uN * inU * vec3(2.0, 2.3, 2.6) * mastAt(us, 0.8 + 0.045 * ts) * exp(-pow((ys - 13.0) / (4.0 + 0.10 * ts), 2.0)) / (1.0 + 0.018 * ts);
  }
  return col;
}
vec3 pools(vec2 q) {                                 // the light on the floor at night
  vec3 e = vec3(0.0); float du = mod(q.x - ${f(HALLS[0].u0)} + ${f(P / 2)}, ${f(P)}) - ${f(P / 2)}, on = smoothstep(-100.0, -84.0, q.x) * (1.0 - smoothstep(68.0, 86.0, q.x));
  for (int s = -1; s <= 1; s += 2) for (int k = 0; k <= 1; k++) { vec2 r = vec2(du - float(k) * (du < 0.0 ? -1.0 : 1.0) * ${f(P)}, q.y - float(s) * 14.5); float a = 1.0 + dot(r, r) / 30.0; e += vec3(0.80, 0.90, 1.0) * 0.95 / (a * a) * on; }
  e += vec3(0.05, 0.62, 0.24) * exp(-pow(max(18.5 - abs(q.y), 0.0) / 5.5, 2.0)) * exp(-max(abs(q.y) - 18.5, 0.0) / 5.0) * on * (0.72 + 0.34 * cos(q.x * 0.8267));      // green spilling from the ribs, one pool every second rib
  e += vec3(0.9, 0.88, 0.78) * 0.4 * exp(-pow((abs(q.y) - 29.0) / 5.0, 2.0)) * on;
  e += vec3(1.0, 0.78, 0.50) * 0.7 * exp(-max(0.0, q.x + 110.0) / 9.0) + vec3(0.35, 0.8, 0.75) * 0.5 * exp(-max(0.0, 99.0 - q.x) / 7.0);
  return e + vec3(0.25, 0.27, 0.30);
}`;
const SLABS = `{
  vec2 q = vec2(${f(AXIS.c)} * (vW.x - ${f(AXIS.O[0])}) - ${f(AXIS.s)} * (vW.z - ${f(AXIS.O[1])}), -${f(AXIS.s)} * (vW.x - ${f(AXIS.O[0])}) - ${f(AXIS.c)} * (vW.z - ${f(AXIS.O[1])}));
  const vec2 SL = vec2(${PAVING.slab.map(f).join()}); vec2 cell = floor(q / SL.x), p = q - cell * SL.x, w = max(fwidth(q), vec2(1e-4)); bool turn = h2(cell + 200.0) > 0.5;
  vec2 sz = turn ? SL.yx : SL, k = floor(p / sz), fr = p / sz - k, id = cell * 2.0 + k + 500.0, dd = min(fr, 1.0 - fr) * sz; vec2 pf = fract(q / ${f(PAVING.panel)}), pd = min(pf, 1.0 - pf) * ${f(PAVING.panel)};
  float far = max(w.x, w.y), near = clamp(0.25 / far, 0.0, 1.0), t = h2(id), t2 = h2(id + 71.0);
  float j = max(1.0 - smoothstep(0.002, 0.002 + w.x, dd.x), 1.0 - smoothstep(0.002, 0.002 + w.y, dd.y)) * clamp(0.010 / far, 0.0, 1.0) * 0.32;
  j = max(j, max(1.0 - smoothstep(0.006, 0.006 + w.x, pd.x), 1.0 - smoothstep(0.006, 0.006 + w.y, pd.y)) * clamp(0.022 / far, 0.0, 1.0));
  float n = 0.75; if (far < 0.06) { vec2 g = (turn ? q.yx : q) * mat2(0.8, 0.6, -0.6, 0.8) + id * 3.7; n = vn(g * vec2(0.8, 4.2)) + 0.5 * vn(g * vec2(3.0, 14.0)); }
  float vein = (1.0 - smoothstep(0.0, 0.13, abs(n - 0.75))) * clamp(0.05 / far, 0.0, 1.0) * smoothstep(0.06, 0.03, far) * step(0.25, t2);
  float dirt = vn(q * 0.23) * 0.6 + vn(q * 0.9) * 0.4;
  #ifndef BH_ORNAMENT
    diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.90, 0.92, 0.95), vec3(1.0, 0.99, 0.97), t), near) * (1.0 - 0.11 * vein) * (0.86 + 0.18 * dirt);
  #else
    diffuseColor.rgb *= 0.98 + 0.28 * (n - 0.43) * near * smoothstep(0.06, 0.03, far);
  #endif
  { float c0 = clamp(normalize(cameraPosition - vW).y, 0.0, 1.0); diffuseColor.rgb *= 1.0 - (1.0 - uN) * 0.85 * (0.035 + 0.75 * pow(1.0 - c0, 5.0)); }
  diffuseColor.rgb *= 1.0 - mix(0.55, 0.38, uN) * j; if (uN < 0.99) bhTilt = (vec2(vn(q * 3.1), vn(q * 3.1 + 40.0)) - 0.5) * 0.010 * (1.0 - uN) * near; bhWear = (0.62 + 0.5 * dirt) * (1.0 - j) * mix(1.0, 0.86 + 0.2 * t, near);
}`;
const LIGHT = `{
  vec2 q = vec2(${f(AXIS.c)} * (vW.x - ${f(AXIS.O[0])}) - ${f(AXIS.s)} * (vW.z - ${f(AXIS.O[1])}), -${f(AXIS.s)} * (vW.x - ${f(AXIS.O[0])}) - ${f(AXIS.c)} * (vW.z - ${f(AXIS.O[1])}));
  vec3 V = normalize(vW - cameraPosition); float fr = 0.035 + 0.75 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 5.0);
  reflectedLight.directSpecular *= 0.05; reflectedLight.indirectSpecular *= 0.3;
  #ifdef BH_ORNAMENT
  fr *= mix(0.6, 1.0, uN);
  #endif
  if (V.y < -0.001) totalEmissiveRadiance += mirrored(q, V) * fr * bhWear * mix(0.95, 0.55, uN);
  if (uN > 0.0) totalEmissiveRadiance += diffuseColor.rgb * pools(q) * uN;
}`;
export function polished(m, ornament = false) {
  if (ornament) m.defines = { ...m.defines, BH_ORNAMENT: 1 };
  m.onBeforeCompile = (s) => {
    s.uniforms.uN = night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>' + HEAD).replace('#include <color_fragment>', '#include <color_fragment>\n' + SLABS).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + LIGHT);
  };
  m.customProgramCacheKey = () => 'bh-floor' + ornament; return m;
}
// night light by height on a wall, trunk or frond: `glsl` gives a vec3 from y (metres above the paving) that multiplies the emission
export function uplit(m, key, glsl) {
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 w = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nw = instanceMatrix * w;\n#endif\nvUp = (modelMatrix * w).y; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vUp;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{ float y = max(vUp, 0.0); totalEmissiveRadiance *= ${glsl}; }`);
  };
  m.customProgramCacheKey = () => 'bh-up-' + key; return m;
}
