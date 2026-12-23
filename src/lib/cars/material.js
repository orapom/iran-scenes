// The one material of all cars and motorcycles: every vertex says what it is made of (model.js KIND, colour, roughness, metal, coat); lamps, grilles,
// plates, wheels, dust and the street mirrored in the paint are drawn here per pixel. Per car: iC paint, iA (wheel turn, steering, seed, dust), iL (lamps, brake).
import { AdditiveBlending, Color, DoubleSide, FrontSide, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, Vector3 } from 'three';

export function carUniforms() {   // what the paint and glass mirror: sky overhead, at the horizon, the street below; night 0..1
  return { uSkyT: { value: new Color('#6f97c4') }, uSkyH: { value: new Color('#dfe6ea') }, uGrd: { value: new Color('#8a8378') }, uNight: { value: 0 }, uLamp: { value: 0 }, uMir: { value: 1 }, uSun: { value: new Vector3(0.4, 0.8, 0.4) }, uDust: { value: new Color('#a59d8f') } };
}
const VERT = `
  attribute vec4 aC, aM; attribute vec3 aW, iC, iL; attribute vec4 iA; varying vec4 vC, vM; varying vec3 vL, vLn, vWh, vIC, vIL; varying vec2 vSd;`;
const MOVE = `
  vC = aC; vM = aM; vL = position; vLn = normal; vWh = aW.y < 0.0 ? vec3(position.xy - vec2(aW.x, aW.z), aW.y) : vec3(position.zy - vec2(aW.x, aW.y), aW.y); vIC = iC; vIL = iL; vSd = iA.zw;`;
const TURN = (v, pos) => `
  if (aW.y > 0.0) { float a = iA.x / aW.y, c = cos(a), s = sin(a); ${pos ? `${v}.yz -= aW.yx;` : ''} ${v}.yz = vec2(c * ${v}.y - s * ${v}.z, s * ${v}.y + c * ${v}.z); ${pos ? `${v}.yz += aW.yx;` : ''}
    if (aW.x > 0.0 && iA.y != 0.0) { float d = iA.y, e = cos(d), f = sin(d); ${pos ? `${v}.xz -= vec2(aW.z, aW.x);` : ''} ${v}.xz = vec2(e * ${v}.x + f * ${v}.z, -f * ${v}.x + e * ${v}.z); ${pos ? `${v}.xz += vec2(aW.z, aW.x);` : ''} } }`;
const FRAG = `
  varying vec4 vC, vM; varying vec3 vL, vLn, vWh, vIC, vIL; varying vec2 vSd; uniform vec3 uSkyT, uSkyH, uGrd, uDust; uniform float uNight, uMir;
  float cRough = 0.5, cMetal = 0.0, cCoat = 0.0, cMir = 1.0, cGrey = 0.0; vec3 cGlow = vec3(0.0);
  float h11(float n) { return fract(sin(n * 91.7) * 4375.5); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float n = i.x + i.y * 57.0; return mix(mix(h11(n), h11(n + 1.0), f.x), mix(h11(n + 57.0), h11(n + 58.0), f.x), f.y); }
  // a street mirrored: road, a broken line of houses and trees, the bright sky low, the blue overhead
  vec3 street(vec3 d, float r) { float a = atan(d.x, d.z), e = d.y, h = 0.1 + 0.16 * vn(vec2(a * 3.0 + 7.0, 1.0)) + 0.05 * vn(vec2(a * 13.0, 5.0)), s = 0.02 + r * 0.5; vec3 sky = mix(uSkyH, uSkyT, smoothstep(0.05, 0.75, e)), wall = mix(uGrd * 0.62, uGrd * 1.1, vn(vec2(a * 6.0, 3.0))) * (1.0 - 0.5 * uNight), g = mix(uGrd * 0.85, uGrd * 0.42, smoothstep(0.0, -0.8, e)); vec3 c = mix(wall, sky, smoothstep(h - s, h + s, e)); return mix(g, c, smoothstep(-s, s, e)) * uMir; }
  vec4 surface(inout float alpha) {
    int k = int(vM.w + 0.5); vec3 paint = vIC, c = mix(vC.rgb, vC.rgb * paint, vC.a); cRough = vM.x / 255.0; cMetal = vM.y / 255.0; cCoat = vM.z / 255.0; float px = max(length(fwidth(vL)), 0.0004), sd = vSd.x, near = 1.0 - smoothstep(0.003, 0.012, px);
    if (k == 1) { // head lamp: clear cover, bright bowls (two in a wide lamp) that turn the street upside down, the bulb's dark mouth, chrome between them
      float hx = floor(-vWh.z) * 0.01, hy = max(fract(-vWh.z), 0.02), wide = step(1.75 * hy, hx); vec2 p = vWh.xy / hy; p.x = mix(p.x, abs(p.x) - hx / hy * 0.45, wide); float r = length(p), in1 = 1.0 - smoothstep(0.86, 0.93, r), ring = smoothstep(0.07, 0.0, abs(r - 0.92)), f = 0.5 + 0.5 * sin(vL.x * 420.0);
      vec3 bowl = mix(vec3(0.8, 0.83, 0.86), vec3(0.16, 0.168, 0.176), smoothstep(-0.6, 0.6, p.y * 0.8 + 0.25 * sin(p.x * 3.0) - 0.15 * r)); bowl = mix(bowl, vec3(0.8, 0.82, 0.84), smoothstep(0.16, 0.0, length(p - vec2(-0.3, -0.42)))); bowl = mix(bowl, vec3(0.1), 0.75 * (1.0 - smoothstep(0.1, 0.24, r))); bowl *= 0.94 + 0.12 * f;
      vec3 sill = mix(vec3(0.62, 0.64, 0.66), vec3(0.24, 0.25, 0.26), smoothstep(-0.7, 0.8, p.y)) * (0.93 + 0.14 * f); c = mix(sill, bowl, in1); c = mix(c, vec3(0.7, 0.72, 0.74), ring * 0.3); c = mix(vec3(0.46, 0.48, 0.5), c, 1.0 - smoothstep(0.1 * hy, 0.4 * hy, px)); cGlow = vec3(1.0, 0.9, 0.72) * vIL.x * mix(1.2, 4.6, in1 * (1.0 - 0.6 * r)); }
    else if (k == 2 || k == 3 || k == 10) { float f = 0.5 + 0.5 * sin(vL.y * 520.0), g = 0.5 + 0.5 * sin((vL.x + vL.z) * 260.0); c *= mix(1.0, 0.62 + 0.75 * f * (0.6 + 0.4 * g), near); if (k == 2) cGlow = vec3(1.0, 0.035, 0.02) * (vIL.x * 0.55 + vIL.y * 1.8); }
    else if (k == 4) { // a plate: white (yellow on taxis and vans), the blue end, marks that cannot be read
      float o = mod(vIL.z, 2.0); c = mix(c, vec3(0.72, 0.47, 0.03), o); vec2 q = vL.xy * vec2(sign(vL.z), 1.0); float u = (q.x + 0.26) / 0.52; if (vL.z == 0.0) u = 0.5; c = mix(vec3(0.02, 0.07, 0.3), c, smoothstep(0.085, 0.09, u)); float n = (u - 0.12) / 0.84 * 8.0, ch = floor(n), gx = fract(n), yn = vWh.y / max(fract(-vWh.z), 0.02), in4 = step(0.13, u) * step(u, 0.95) * step(abs(yn), 0.66), e4 = clamp(px * 14.0, 0.03, 0.4); float m = in4 * smoothstep(0.1, 0.18, gx) * smoothstep(0.9, 0.82, gx) * smoothstep(0.13 + e4, 0.13 - e4, abs(vn(vec2(gx * 2.3 + ch * 17.0 + floor(sd * 90.0) * 5.0, yn * 1.7 + 40.0)) - 0.5)); c = mix(c, vec3(0.03), mix(0.38 * in4, m * 0.9, near)); }
    else if (k == 5) { float f = smoothstep(0.25, 0.45, abs(fract(vL.y / 0.026) - 0.5)); c = mix(vec3(0.025), mix(vec3(0.013), c * 3.0, f), near); }
    else if (k == 6) { float r = length(vWh.xy) / vWh.z, an = atan(vWh.y, vWh.x); c *= 1.0 + 0.5 * smoothstep(0.9, 0.93, r) * step(0.0, sin(an * 90.0)) * near * step(r, 0.99); if (r > 0.985) c *= mix(1.0, 0.45 + 0.75 * step(0.25, fract(vL.x * 34.0)) * (0.7 + 0.3 * step(0.0, sin(an * 70.0))), near); c = mix(c, mix(uDust, vec3(dot(uDust, vec3(0.333))), 0.6) * 0.3, 0.04 + 0.16 * vSd.y); }
    else if (k == 7 || k == 14 || k == 13) { float r = length(vWh.xy) / (vWh.z * 0.62), an = atan(vWh.y, vWh.x), hole;
      if (k == 7) { float st = floor(sd * 2.99), n = st < 1.0 ? 5.0 : st < 2.0 ? 7.0 : 6.0, w = cos(an * n); hole = smoothstep(0.36, 0.42, r) * (1.0 - smoothstep(0.82, 0.86, r)) * smoothstep(-0.05, 0.12, -w + 0.15 * (r - 0.6)); }
      else if (k == 14) { float st = floor(fract(sd * 7.3) * 3.0), w; if (st < 1.0) { w = cos(an * 5.0 + r * 2.6); hole = smoothstep(0.42, 0.46, r) * (1.0 - smoothstep(0.8, 0.84, r)) * smoothstep(0.42, 0.62, w); } else if (st < 2.0) { w = cos(an * 7.0); hole = smoothstep(0.5, 0.54, r) * (1.0 - smoothstep(0.8, 0.84, r)) * smoothstep(0.1, 0.3, w); } else { w = cos(an * 10.0); hole = smoothstep(0.62, 0.66, r) * (1.0 - smoothstep(0.82, 0.86, r)) * smoothstep(0.0, 0.25, w); }
        c *= (0.92 + 0.2 * smoothstep(-0.9, 0.9, w) * step(0.3, r)) * mix(1.12, 0.86, smoothstep(0.25, 0.6, r)) * (1.0 - 0.45 * smoothstep(0.025, 0.0, abs(r - 0.24)) - 0.5 * smoothstep(0.03, 0.0, abs(r - 0.9))) * 1.25; }
      else { float w = cos(an * 8.0); hole = smoothstep(0.66, 0.7, r) * (1.0 - smoothstep(0.82, 0.86, r)) * smoothstep(0.1, 0.25, w); float cap = step(vWh.z, 0.31) * (1.0 - smoothstep(0.5, 0.53, r)); c = mix(c * mix(1.0, 0.35, step(vWh.z, 0.31)) * (0.8 - 0.4 * smoothstep(0.03, 0.0, abs(r - 0.42))), vec3(0.68, 0.7, 0.72) * (0.75 + 0.35 * smoothstep(0.5, 0.0, r)), cap); cRough = mix(cRough, 0.16, cap); hole *= 1.0 - cap; }
      float nut = smoothstep(0.045, 0.03, length(vec2(r - 0.27, (fract(an / 6.28318 * 4.0) - 0.5) * 6.28318 / 4.0 * r))) * (k == 13 ? step(0.31, vWh.z) : 1.0); c = mix(c, c * 0.35, nut * near); c = mix(c, vec3(0.012), hole); cMetal *= 1.0 - hole; cCoat *= 1.0 - hole; c = mix(c, uDust * 0.5, 0.12 + 0.2 * vSd.y); }
    else if (k == 11) { cGlow = c * vIL.x * 0.9; }
    else if (k == 12) { vec2 q = floor(vec2(vL.z / 0.045, vL.y / 0.045)); float b = mod(q.x + q.y, 2.0); c = mix(c, vec3(0.02), mix(0.5, b, near)); }
    else if (k == 15) { float n = floor(sd * 5.99); c = n < 1.0 ? vec3(0.03, 0.035, 0.05) : n < 2.0 ? vec3(0.32, 0.33, 0.33) : n < 3.0 ? vec3(0.05, 0.09, 0.18) : n < 4.0 ? vec3(0.13, 0.12, 0.08) : n < 5.0 ? vec3(0.45, 0.42, 0.36) : vec3(0.02); c *= 0.8 + 0.4 * vn(vec2(vL.y * 30.0, (vL.x + vL.z) * 14.0)); }
    if (vC.a > 0.5 && vIL.z > 1.5) { float fl = vn(vL.zy * 900.0 + vL.x * 700.0); cMetal = 0.62; cRough = 0.4; c *= 1.12 + 0.3 * (fl - 0.5) * near; }   // metallic paint: flakes, darker where it turns away
    if (k == 0 || k == 5) { // dust: low down, behind the wheels, thinly on what faces up
      float s = vn(vec2(vL.z * 7.0 + sd * 40.0, vL.y * 9.0 + vL.x * 5.0)), t = vn(vec2(vL.z * 41.0 + vL.x * 37.0, vL.y * 33.0)), d = smoothstep(0.62, 0.18, vL.y) * (0.35 + 0.65 * s) + 0.1 * s + 0.16 * smoothstep(0.6, 1.0, vLn.y) * (0.5 + 0.5 * t); d = clamp(d * vSd.y * (0.8 + 0.4 * t) * mix(0.45, 1.0, vC.a), 0.0, 0.85); c = mix(c, uDust * (0.55 + 0.25 * t), d); cCoat *= 1.0 - d; cRough = mix(cRough, 0.9, d); }
    if (k == 8) { cGrey = 0.55; float s = vn(vec2(vL.z * 5.0 + sd * 9.0, vL.y * 6.0 + vL.x * 4.0)); c = mix(c, uDust * 0.4, 0.05 + 0.1 * s * vSd.y); }
    // sills, underside: less sky there
    if (vM.w < 5.5 || k == 14 || k == 13) c *= mix(0.55, 1.0, smoothstep(0.12, 0.42, vL.y)); return vec4(c, 1.0); }`;
export function carMaterial(U, { glass = false, near = true } = {}) {
  const m = new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.5, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: glass, depthWrite: !glass, side: !glass ? DoubleSide : FrontSide, envMapIntensity: 0 });
  m.shadowSide = DoubleSide; m.name = glass ? 'car-glass' : 'car'; m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>${VERT}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>${TURN('objectNormal', false)}`).replace('#include <begin_vertex>', `#include <begin_vertex>${MOVE}${TURN('transformed', true)}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>${FRAG}`)
      .replace('#include <color_fragment>', `{ float al = 1.0; vec4 s = surface(al); diffuseColor.rgb = s.rgb; ${!glass ? 'if (!gl_FrontFacing) { diffuseColor.rgb = vec3(0.045, 0.042, 0.04); cCoat = 0.0; cMir = 0.12; cRough = 0.95; cMetal = 0.0; cGlow = vec3(0.0); }' : ''} }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = cRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = cMetal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += cGlow;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = saturate(cCoat);')
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        { vec3 rd = inverseTransformDirection(reflect(-geometryViewDir, geometryNormal), viewMatrix); radiance = street(rd, cRough) * mix(0.55, 1.0, cMetal) * cMir; clearcoatRadiance = street(rd, 0.03); clearcoatRadiance = mix(clearcoatRadiance, vec3(dot(clearcoatRadiance, vec3(0.3, 0.5, 0.2))), cGrey); radiance = mix(radiance, vec3(dot(radiance, vec3(0.3, 0.5, 0.2))), cGrey); }`)
      .replace('#include <opaque_fragment>', `${glass ? '{ float f = pow(1.0 - saturate(dot(geometryNormal, geometryViewDir)), 4.0); diffuseColor.a = mix(0.6, 0.97, f); outgoingLight = outgoingLight / max(diffuseColor.a, 0.3) * 0.85; }' : ''}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `lib-car-7-${glass}-${near}`; return m;
}
// the shade under a car: a soft dark patch on the ground
export function shadeMaterial() {
  const m = new MeshBasicMaterial({ color: '#000000', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <color_fragment>', 'vec2 q = abs(vQ); float a = (1.0 - smoothstep(0.62, 1.0, q.x)) * (1.0 - smoothstep(0.78, 1.0, q.y)); diffuseColor.a = a * 0.62;'); }; m.customProgramCacheKey = () => 'lib-car-shade'; m.name = 'car-shade'; return m;
}
// the light of the lamps by night: a pool on the road before the car, and a glow round each lamp that is seen from the side it shines to
export function poolMaterial(U) {
  const m = new MeshBasicMaterial({ color: '#ffe2b4', transparent: true, depthWrite: false, blending: AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); m.onBeforeCompile = (sh) => { sh.uniforms.uNight = U.uLamp; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ = position.xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; uniform float uNight;').replace('#include <color_fragment>', 'float v = vQ.y * 0.5 + 0.5, w = 0.32 + 0.6 * v, b = exp(-pow((abs(vQ.x) - 0.2 * (1.0 - v)) / w, 2.0) * 3.0); diffuseColor.a = b * smoothstep(0.0, 0.07, v) * pow(1.0 - v, 1.3) * 0.5 * uNight;'); }; m.customProgramCacheKey = () => 'lib-car-pool'; m.name = 'car-pool'; return m;
}
export function glowMaterial(U) {   // instances: iP the lamp, iD the way it shines, iQ colour and size
  return new ShaderMaterial({ name: 'car-glow', transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uLamp: U.uLamp }, vertexShader: `
    attribute vec3 iP, iD; attribute vec4 iQ; varying vec2 vQ; varying vec3 vK; uniform float uLamp;
    void main() { vec3 e = cameraPosition - iP; float d = length(e), f = smoothstep(0.0, 0.7, dot(e / d, iD)); vec4 p = viewMatrix * vec4(iP + e / d * 0.12, 1.0); p.xy += position.xy * iQ.w * (0.7 + 0.012 * min(d, 120.0)); vQ = position.xy; vK = iQ.rgb * f * uLamp; gl_Position = projectionMatrix * p; if (f * uLamp < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: 'varying vec2 vQ; varying vec3 vK; void main() { float r = length(vQ); if (r > 1.0) discard; gl_FragColor = vec4(vK * (exp(-r * r * 30.0) + 0.28 * pow(1.0 - r, 2.5)), 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
}
