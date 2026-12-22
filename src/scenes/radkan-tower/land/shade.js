// What all the land's materials share: the sun on rough ground at a grazing angle (stones and clods still catch a sun half a degree
// high), the low mist over the fields on cold still mornings, the sun's colour in the haze before it, and for the far mountains a depth of
// their own (the visitor's eye needs near = 0.1 m, the ranges stand 60 km away: one depth buffer cannot hold both).
import { ShaderChunk, MeshLambertMaterial, MeshStandardMaterial, DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, Color, Vector3, Vector4 } from 'three';
import { rng } from '../../../tex.js';
import { now } from './season.js';

export const air = { mist: { value: new Vector4(0, 4, 1 / 900, 0) }, mistCol: { value: new Color() }, sunDir: { value: new Vector3(0.86, 0.01, 0.5) }, sunHaze: { value: new Color(0, 0, 0) } };
// a tile of smooth noise in four independent layers (r coarse .. a fine)
let nt = null;
export function noiseMap() {
  if (nt) return nt; const S = 256, D = new Uint8Array(S * S * 4), r = rng(19);
  [[4, 5], [8, 4], [16, 3], [64, 2]].forEach(([p0, oct], c) => {
    const F = new Float32Array(S * S); let amp = 1, tot = 0;
    for (let o = 0, p = p0; o < oct && p <= S; o++, p *= 2) {
      const L = Float32Array.from({ length: p * p }, () => r()), q = S / p; tot += amp;
      for (let y = 0; y < S; y++) { const fy = y / q, j = fy | 0, b = fy - j, w = b * b * (3 - 2 * b), A = j * p, B = ((j + 1) % p) * p; for (let x = 0; x < S; x++) { const fx = x / q, i = fx | 0, a = fx - i, u = a * a * (3 - 2 * a), k = (i + 1) % p; F[y * S + x] += amp * ((L[A + i] * (1 - u) + L[A + k] * u) * (1 - w) + (L[B + i] * (1 - u) + L[B + k] * u) * w); } }
      amp *= 0.55;
    }
    for (let i = 0; i < S * S; i++) D[i * 4 + c] = Math.max(0, Math.min(255, ((F[i] / tot - 0.5) * 1.7 + 0.5) * 255));
  });
  nt = tex(D, S, S); return nt;
}
export function tex(data, w, h, srgb) { const t = new DataTexture(data, w, h, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = srgb; t.needsUpdate = true; return t; }

const wrapDot = (chunk, w) => chunk.replace(/float dotNL = saturate\( dot\( geometryNormal, directLight\.direction \) \);/, `float dotNL = saturate( ( dot( geometryNormal, directLight.direction ) + ${w.toFixed(3)} ) / ${(1 + w).toFixed(3)} );`);
// (the shine keeps the true angle, or wet-looking sparks appear at grazing sun)
const dull = (c) => c.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX', 'reflectedLight.directSpecular += saturate( dot( geometryNormal, directLight.direction ) ) * 0.3 * directLight.color * BRDF_GGX').replace(/(directLight\.color \* BRDF_GGX\([^;]*);/, '$1;\nreflectedLight.directSpecular = min( reflectedLight.directSpecular, vec3( 0.12 ) );');
const LAMBERT = '#include <lights_lambert_pars_fragment>', PHYS = '#include <lights_physical_pars_fragment>';
const FAR0 = 1900, FAR1 = 131000, CAM_NEAR = 0.1;
// o: { wrap, far, uniforms, vert (after begin_vertex), pars, color (after map_fragment; may use vP world position), normal, std }
export function landMaterial(o = {}, params = {}) {
  const m = o.std ? new MeshStandardMaterial({ roughness: 0.95, metalness: 0, ...params }) : new MeshLambertMaterial(params), id = `radkan-land-${o.key || 'x'}`;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uMist: air.mist, uMistCol: air.mistCol, uSunD: air.sunDir, uSunHaze: air.sunHaze, uGreen: now.green, uDry: now.dry, uSnow: now.snow, uNoise: { value: noiseMap() } }, o.uniforms || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;\n${o.vpars || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.vert || ''}`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>\n{ vec4 q = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nq = instanceMatrix * q;\n#endif\nvP = (modelMatrix * q).xyz; }${o.far ? `\n{ float d = length(mvPosition.xyz), k = clamp(log(max(d, ${FAR0}.0) / ${FAR0}.0) / ${Math.log(FAR1 / FAR0).toFixed(5)}, 0.0, 1.0); gl_Position.z = gl_Position.w * mix(${(1 - 2 * CAM_NEAR / FAR0).toFixed(9)}, 0.9999985, k); }` : ''}`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; uniform vec4 uMist; uniform vec3 uMistCol, uSunD, uSunHaze; uniform float uGreen, uDry, uSnow; uniform sampler2D uNoise;\n${o.pars || ''}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${o.color || ''}`)
      .replace(LAMBERT, wrapDot(ShaderChunk.lights_lambert_pars_fragment, o.wrap ?? 0.05)).replace(PHYS, dull(wrapDot(ShaderChunk.lights_physical_pars_fragment, o.wrap ?? 0.05)))
      .replace('#include <fog_fragment>', `{ vec3 toP = vP - cameraPosition; float dist = length(toP), top = uMist.y, lo = clamp((top - min(vP.y, cameraPosition.y)) / max(top, abs(toP.y)), 0.0, 1.0);
        float patchy = 0.55 + 0.9 * texture2D(uNoise, vP.xz * 0.0011).r; float mi = uMist.x * patchy * (1.0 - exp(-max(0.0, dist - 90.0) * uMist.z)) * lo; gl_FragColor.rgb = mix(gl_FragColor.rgb, uMistCol, clamp(mi, 0.0, 0.92)); }
      #include <fog_fragment>
      { vec3 toP = vP - cameraPosition; float dist = length(toP), c = max(0.0, dot(normalize(toP.xz + 1e-4), normalize(uSunD.xz + 1e-4))); gl_FragColor.rgb += uSunHaze * pow(c, 9.0) * (1.0 - exp(-dist * 0.00011)); }`);
    // (a bump that turns away from the eye would divide by nothing in the shine: it is bent back just into view)
    f = f.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${o.normal || ''}\n${o.std ? '{ vec3 toEye = normalize(vViewPosition); normal = normalize(normal + toEye * max(0.0, 0.04 - dot(normal, toEye))); }' : ''}`);
    if (o.rough) f = f.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${o.rough}`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => id; return m;
}
// a normal in the world's axes, put into the fragment's normal (level ground: x east, z south; n.xy from a map: x along +x, y along -z)
export const WORLD_NORMAL = (v) => `normal = normalize((viewMatrix * vec4(normalize(${v}), 0.0)).xyz);`;
