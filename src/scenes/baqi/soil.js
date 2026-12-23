// The cemetery's materials, drawn in the shader from world position so nothing tiles: the tan to reddish soil with its grit
// and trodden patches, the grey block paving, the pale stone of kerbs and wall, the dark basalt.
import { POLES } from './plan.js';
import { Color, Vector3, MeshLambertMaterial, Mesh, PlaneGeometry } from 'three';
export const meta = {
  id: 'baqi/soil', name: { fa: 'خاک و سنگ بقیع', en: 'Soil and stone' }, kind: 'material', place: 'baqi', made: 'code', size: { w: 20, d: 20, h: 0 },
  sources: ['src/scenes/baqi/PLAN.md#25-ground-and-grave-fields'], budget: { tris: 2 },
};
const N = `varying vec3 vWp, vLoc; varying float vIns; varying vec2 vId;
float h21(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.31 + p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
float fade(float s){ return 1.0 - smoothstep(0.25, 0.9, (0.45 * sqrt(length(dFdx(vWp)) * length(dFdy(vWp))) + 0.55 * max(length(dFdx(vWp)), length(dFdy(vWp)))) * s); }`;
const CODE = {
  soil: `vec2 p = mat2(0.8, 0.6, -0.6, 0.8) * (vWp.xz + vWp.y * 0.7); float a = vn(p * 0.045) * 0.7 + vn(p * 0.21 + 9.0) * 0.3;
    float g = vn(p * 13.0), s = vn(p * 47.0), w = vn(p * 1.7);
    vec3 c = mix(vec3(0.262, 0.182, 0.126), vec3(0.392, 0.300, 0.218), smoothstep(0.25, 0.75, a)); float big = vn(p * 0.12 + 31.0); c = mix(c, c * vec3(1.05, 0.95, 0.86), smoothstep(0.55, 0.2, big));
    c *= 1.0 + (w - 0.5) * 0.10 + (g - 0.5) * 0.18 * fade(13.0) + (s - 0.5) * 0.50 * fade(47.0) + (h21(floor(p * 90.0)) - 0.5) * 0.45 * fade(90.0);
    float pb = vn(p * 26.0 + 5.0); c = mix(c, vec3(0.13, 0.115, 0.10), 0.75 * smoothstep(0.78, 0.88, pb) * fade(26.0)); c = mix(c, c * 1.45, smoothstep(0.80, 0.90, vn(p * 31.0 + 17.0)) * fade(31.0));
    float cr = 1.0 - smoothstep(0.0, 0.03, abs(vn(p * 2.4 + 0.25 * vn(p * 9.0)) - 0.5)); c *= 1.0 - 0.32 * cr * smoothstep(0.5, 0.75, vn(p * 0.33 + 3.0)) * fade(9.0);
    c *= 1.0 - 0.26 * smoothstep(0.62, 0.80, big); if (vIns > 0.5) c *= 1.0 - 0.55 * (1.0 - smoothstep(0.10, 0.34, length(vLoc.xz)));   // the heap: dark where the stone stands in it
    diffuseColor.rgb = c * diffuse;`,
  paving: `// interlocking pavers, their long joints in zigzag (today-commons-2019, today-commons-ibrahim)
    vec2 p = vWp.xz * vec2(4.6, 9.0); p.y += 0.27 * (abs(fract(p.x) - 0.5) * 2.0 - 0.5); p.x += 0.5 * mod(floor(p.y), 2.0); vec2 f = fract(p), i = floor(p); float k = fade(10.0);
    float j = smoothstep(0.0, 0.07, min(f.x, 1.0 - f.x)) * smoothstep(0.0, 0.13, min(f.y, 1.0 - f.y));
    vec3 c = vec3(0.45, 0.405, 0.35) * (0.80 + 0.36 * vn(vWp.xz * 0.35)) * (1.0 + (h21(i) - 0.5) * 0.24 * k); c = mix(c, vec3(0.40, 0.32, 0.245), 0.55 * smoothstep(0.55, 0.85, vn(vWp.xz * 0.8 + 7.0)));   // earth trodden over it
    diffuseColor.rgb = c * mix(0.93, mix(0.55, 1.0, j), k) * (0.9 + 0.2 * vn(vWp.xz * 2.3)) * diffuse;`,
  stone: `vec2 sp = vec2(vWp.x * 0.8 + vWp.y * 0.6, vWp.z * 0.8 - vWp.y * 0.6); float a = vn(sp * 0.9), g = vn(sp * 26.0);
    diffuseColor.rgb *= (0.88 + 0.2 * a) * (1.0 + (g - 0.5) * 0.22 * fade(24.0));`,
  // kerb blocks 0.8 m long: worn arrises, dark joints, soil splashed up the foot
  kerb: `vec2 fp = vec2(vLoc.x, vLoc.y + vLoc.z) + vId; vec2 fq = mat2(0.8, 0.6, -0.6, 0.8) * fp; float a = vn(fq * 5.0), g = 0.6 * vn(fq * 57.0) + 0.4 * h21(floor(fp * 190.0)), e = 0.395 - abs(vLoc.x), y = vLoc.y;
    diffuseColor.rgb *= (0.78 + 0.32 * a) * (0.9 + 0.2 * h21(floor(vId * 7.0))) * (1.0 + (g - 0.5) * 0.34 * fade(31.0));
    diffuseColor.rgb *= mix(0.42, 1.0, smoothstep(0.004, 0.022, e)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.27, 0.21, 0.155), 0.6 * (1.0 - smoothstep(0.02, 0.14 + 0.08 * a, y)));`,
  // the stones of the rubble walls: each its own tone, the pale mortar smeared over their edges in patches
  field: `vec2 q = vec2(vWp.x * 0.8 + vWp.y * 0.6, vWp.z * 0.8 - vWp.y * 0.6); float a = vn(q * 6.0), g = vn(q * 43.0), s = 0.6 * vn(q * 4.3 + 11.0) + 0.4 * vn(q * 15.0 + 5.0);
    diffuseColor.rgb = vec3(vColor.r, vColor.g, vColor.b) * (0.72 + 0.5 * a) * (1.0 + (g - 0.5) * 0.5 * fade(43.0)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.44, 0.35, 0.265) * (0.8 + 0.4 * g), 0.85 * smoothstep(0.56, 0.68, s));`,
  // dust on the stones, and dark at their foot, where they stand in the heap
  basalt: `float a = vn(vWp.xz * 5.0 + vWp.y * 7.0), g = vn(vWp.xz * 38.0 + vWp.y * 31.0);
    diffuseColor.rgb *= (0.62 + 0.72 * a) * (1.0 + (g - 0.5) * 0.6 * fade(38.0));
    if (vIns > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.20, 0.155, 0.115), 0.35 * smoothstep(0.55, 0.8, vn(vWp.xz * 9.0 + 3.0))) * mix(0.45, 1.0, smoothstep(-0.13, 0.03, vLoc.y));`,
};
// the even light of the sky on dull stone and earth, by day and (faint, with the town's) by night: cheaper than the
// environment map the polished marble needs, whose shader parts are left out here
export const FILL = { value: 0 }, NIGHT = { value: 0 }, MOON = { value: new Vector3(0, 1, 0) };   // night 0..1; the way to the moon
export function material(kind, opt = {}, U = null, edge = false) {
  const m = new MeshLambertMaterial(opt);
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '').replace('#include <envmap_fragment>', '');
    Object.assign(s.uniforms, { uFill: FILL, uNight: NIGHT, uMoon: MOON }); if (U) Object.assign(s.uniforms, { uLamp: U.uLamp });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp, vLoc; varying float vIns; varying vec2 vId;').replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq = vec4(transformed, 1.0); vLoc = position; vIns = 0.0; vId = vec2(0.0);
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq; vIns = 1.0; vId = fract(instanceMatrix[3].xz * 0.137) * 20.0;
      #endif
      vWp = (modelMatrix * wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFill, uNight; uniform vec3 uMoon;\n' + (U ? 'uniform float uLamp;\n' : '') + N).replace('#include <map_fragment>', `#include <map_fragment>\n{ ${CODE[kind]} }`); if (opt.vertexColors) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '');
    // No lamp stands on the wall or at its foot (no photograph shows one, by day or by night): by night it has only the light of the tall poles outside,
    // of the mosque's court and of the moon, each from its own side; on the ground the court's light comes through the grilles near the wall.
    if (edge) {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aEdge; varying float vEdge;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEdge = aEdge;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vEdge;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.80, 0.56) * uLamp * 0.16 * exp(-vEdge / 5.0) * exp(-max(vWp.x - 242.0, 0.0) / 90.0);`);
    }
    s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { vec3 nw = inverseTransformDirection(normal, viewMatrix); float pl = 0.0, side = 0.0; ${POLES.map(([x, z]) => `{ vec2 d = vWp.xz - vec2(${x.toFixed(1)}, ${z.toFixed(1)}); float q = 1.0 / (1.0 + dot(d, d) / 900.0); pl += q; side += q * max(dot(nw, normalize(vec3(-d.x, 21.8 - vWp.y, -d.y))), 0.0); }`).join(' ')}
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.03, 1.0, 0.98) * uFill * (0.75 + 0.25 * nw.y);
        // by night the moon's cool side, and the warm light over the wall from the mosque's court (x 242), fading eastward;
        // white light from the tall poles along the north wall (night-commons-2007), on the ground and the paths under them
        float ms = max(dot(nw, uMoon), 0.0), far = max(vWp.x - 242.0, 0.0);
        totalEmissiveRadiance += uNight * diffuseColor.rgb * (vec3(0.62, 0.76, 1.0) * 0.17 * ms * ms + vec3(1.0, 0.76, 0.50) * (0.07 + 0.34 * exp(-far / 120.0)) * ${U && !edge ? '(0.16 + 0.95 * max(-nw.x, 0.0) + 0.45 * max(nw.y, 0.0))' : '(0.65 + 0.35 * max(-nw.x, 0.0) + 0.1 * nw.y)'} + vec3(0.90, 0.95, 1.0) * ${U && !edge ? '0.95 * side' : '0.55 * pl * pl / (0.35 + pl) * (0.55 + 0.45 * nw.y)'}); }`);
    // by day a shadow takes part of the sky's fill as well, so stones, kerbs and visitors stand on the ground
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `{ float full = 0.0;
      #if NUM_DIR_LIGHTS > 0
        for (int i = 0; i < NUM_DIR_LIGHTS; i++) full += directionalLights[i].color.g * max(dot(normal, directionalLights[i].direction), 0.0);
      #endif
      full *= 0.31831 * diffuseColor.g; float lit = clamp(reflectedLight.directDiffuse.g / max(full, 1e-4), 0.0, 1.0); outgoingLight *= mix(1.0, mix(0.55, 1.0, lit), smoothstep(0.002, 0.012, full) * (1.0 - uNight)); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'baqi-' + kind + (opt.vertexColors ? 'V' : '') + (U ? 'L' : '') + (edge ? 'E' : ''); return m;
}
export function shared(ctx) {
  return ctx.baqi || (ctx.baqi = (() => { const U = { uLamp: { value: 0 } }; return { U, soil: material('soil'), land: material('soil', {}, U, true), paving: material('paving'),
    kerb: material('kerb', { color: '#c9bda8' }), wall: material('stone', { color: '#d2b9a6' }, U), basalt: material('basalt', { color: '#5c5956' }), rubble: material('basalt', { color: '#7d7268', flatShading: true }), mortar: material('stone', { color: '#bba892', flatShading: true }), field: material('field', { color: '#ffffff', vertexColors: true, flatShading: true }), sand: material('stone', { color: '#d3b795' }), pale: material('paving', { color: new Color(1.32, 1.36, 1.38) }), slab: material('stone', { color: '#cfc4ae' }) }; })());
}
export function build(ctx) { const m = new Mesh(new PlaneGeometry(20, 20).rotateX(-Math.PI / 2), shared(ctx).soil); m.receiveShadow = true; return m; }
