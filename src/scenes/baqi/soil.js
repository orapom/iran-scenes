// The cemetery's materials, drawn in the shader from world position so nothing tiles: the tan to reddish soil with its grit
// and trodden patches, the grey block paving, the pale stone of kerbs and wall, the dark basalt.
import { Vector3, MeshLambertMaterial, Mesh, PlaneGeometry } from 'three';
export const meta = {
  id: 'baqi/soil', name: { fa: 'خاک و سنگ بقیع', en: 'Soil and stone' }, kind: 'material', place: 'baqi', made: 'code', size: { w: 20, d: 20, h: 0 },
  sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 2 },
};
const N = `varying vec3 vWp;
float h21(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fade(float s){ return 1.0 - smoothstep(0.25, 0.9, (0.45 * sqrt(length(dFdx(vWp)) * length(dFdy(vWp))) + 0.55 * max(length(dFdx(vWp)), length(dFdy(vWp)))) * s); }`;
const CODE = {
  soil: `vec2 p = mat2(0.8, 0.6, -0.6, 0.8) * (vWp.xz + vWp.y * 0.7); float a = vn(p * 0.045) * 0.7 + vn(p * 0.21 + 9.0) * 0.3;
    float g = vn(p * 13.0), s = vn(p * 47.0), w = vn(p * 1.7);
    vec3 c = mix(vec3(0.245, 0.185, 0.138), vec3(0.375, 0.300, 0.232), smoothstep(0.25, 0.75, a));
    c *= 1.0 + (w - 0.5) * 0.10 + (g - 0.5) * 0.18 * fade(13.0) + (s - 0.5) * 0.50 * fade(47.0) + (h21(floor(p * 90.0)) - 0.5) * 0.45 * fade(90.0);
    float pb = vn(p * 26.0 + 5.0); c = mix(c, vec3(0.13, 0.115, 0.10), 0.75 * smoothstep(0.78, 0.88, pb) * fade(26.0)); c = mix(c, c * 1.45, smoothstep(0.80, 0.90, vn(p * 31.0 + 17.0)) * fade(31.0));
    float cr = 1.0 - smoothstep(0.0, 0.03, abs(vn(p * 2.4 + 0.25 * vn(p * 9.0)) - 0.5)); c *= 1.0 - 0.32 * cr * smoothstep(0.5, 0.75, vn(p * 0.33 + 3.0)) * fade(9.0);
    c *= 1.0 - 0.26 * smoothstep(0.62, 0.80, vn(p * 0.12 + 31.0)); diffuseColor.rgb = c * diffuse;`,
  paving: `vec2 p = vWp.xz * vec2(5.0, 10.0); p.x += 0.5 * mod(floor(p.y), 2.0); vec2 f = fract(p), i = floor(p); float k = fade(10.0);
    float j = smoothstep(0.0, 0.07, min(f.x, 1.0 - f.x)) * smoothstep(0.0, 0.13, min(f.y, 1.0 - f.y));
    vec3 c = vec3(0.47, 0.42, 0.36) * (0.84 + 0.30 * vn(vWp.xz * 0.35)) * (1.0 + (h21(i) - 0.5) * 0.22 * k);
    diffuseColor.rgb = c * mix(0.93, mix(0.55, 1.0, j), k) * (0.9 + 0.2 * vn(vWp.xz * 2.3));`,
  stone: `float a = vn(vec2(vWp.x + vWp.z, vWp.y) * 0.9), g = vn(vec2((vWp.x - vWp.z) * 24.0, vWp.y * 24.0 + vWp.x * 9.0));
    diffuseColor.rgb *= (0.88 + 0.2 * a) * (1.0 + (g - 0.5) * 0.22 * fade(24.0));`,
  basalt: `float a = vn(vWp.xz * 5.0 + vWp.y * 7.0), g = vn(vWp.xz * 38.0 + vWp.y * 31.0);
    diffuseColor.rgb *= (0.7 + 0.6 * a) * (1.0 + (g - 0.5) * 0.5 * fade(38.0));`,
};
// the even light of the sky on dull stone and earth, by day and (faint, with the town's) by night: cheaper than the
// environment map the polished marble needs, whose shader parts are left out here
export const FILL = { value: 0 }, NIGHT = { value: 0 }, MOON = { value: new Vector3(0, 1, 0) };   // night 0..1; the way to the moon
export function material(kind, opt = {}, U = null, edge = false) {
  const m = new MeshLambertMaterial(opt);
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '').replace('#include <envmap_fragment>', '');
    Object.assign(s.uniforms, { uFill: FILL, uNight: NIGHT, uMoon: MOON }); if (U) Object.assign(s.uniforms, { uLamp: U.uLamp });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq;
      #endif
      vWp = (modelMatrix * wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFill, uNight; uniform vec3 uMoon;\n' + (U ? 'uniform float uLamp;\n' : '') + N).replace('#include <map_fragment>', `#include <map_fragment>\n{ ${CODE[kind]} }`);
    // warm light spilling from the arcade over the ground beside it (aEdge: metres to the wall, on the terrain only)
    if (edge) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEdge; varying float vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = aEdge;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEdge;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.74, 0.46) * uLamp * (0.42 * exp(-vEdge / 7.0) + 0.05 * exp(-vEdge / 40.0));`);
    } else
    // the lamps at the foot of the arcade wash the stone from below
    if (U) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * uLamp * (0.10 + 0.5 * pow(0.5 + 0.5 * cos((vWp.x + vWp.z) * 0.37), 3.0));`);
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 nw = inverseTransformDirection(normal, viewMatrix);
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.03, 1.0, 0.98) * uFill * (0.75 + 0.25 * nw.y);
        // by night the moon's cool side, and the warm light over the wall from the mosque's court (x 242), fading eastward
        float ms = max(dot(nw, uMoon), 0.0), far = max(vWp.x - 242.0, 0.0);
        totalEmissiveRadiance += uNight * diffuseColor.rgb * (vec3(0.62, 0.76, 1.0) * 0.17 * ms * ms + vec3(1.0, 0.76, 0.50) * (0.07 + 0.34 * exp(-far / 120.0)) * (0.65 + 0.35 * max(-nw.x, 0.0) + 0.1 * nw.y)); }`);
  };
  m.customProgramCacheKey = () => 'baqi-' + kind + (U ? 'L' : '') + (edge ? 'E' : ''); return m;
}
export function shared(ctx) {
  return ctx.baqi || (ctx.baqi = (() => { const U = { uLamp: { value: 0 } }; return { U, soil: material('soil'), land: material('soil', {}, U, true), paving: material('paving'),
    kerb: material('stone', { color: '#d6c3a6' }), wall: material('stone', { color: '#d2b9a6' }, U), basalt: material('basalt', { color: '#5c5956' }), rubble: material('basalt', { color: '#7d7268', flatShading: true }), mortar: material('stone', { color: '#8d7b66' }) }; })());
}
export function build(ctx) { const m = new Mesh(new PlaneGeometry(20, 20).rotateX(-Math.PI / 2), shared(ctx).soil); m.receiveShadow = true; return m; }
