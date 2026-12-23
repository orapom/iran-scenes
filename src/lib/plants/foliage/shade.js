// How leaves take light, shared by the pictured twigs (card.js) and the real ones beside the eye (near.js): the sun on the leaf's face, the light that
// comes through it from behind, a waxy glint, darkness inside a crown, the lamps' warm light, wind. GLSL and the hook that puts it into three's matt material.
import { HEAD, TAP } from '../stage.js';

export const WIND = `uniform vec2 uBlow;
vec3 windAt(vec3 p) { float ph = p.x * 0.31 + p.z * 0.23, g = (0.55 + 0.45 * sin(uTime * 0.37 + ph)) * uWind, h = max(p.y, 0.0) * 0.1; float w = uWind - 1.0;
    return (vec3(sin(uTime * 1.1 + ph), 0.0, cos(uTime * 0.83 + ph * 1.3) * 0.6) + vec3(uBlow.x, 0.0, uBlow.y) * max(w, 0.0) * (0.9 + 0.5 * sin(uTime * 1.9 - dot(p.xz, uBlow) * 0.35))) * h * h * uSway * g; }
// how a twig's own axis moves; what hangs swings freely, its foot still and its tip farthest: a: the axis (down: hanging)
vec3 swing(vec3 p, float k, vec3 a) { float hang = smoothstep(-0.25, -0.8, a.y); return hang * (vec3(uBlow.x, 0.0, uBlow.y) * (0.1 + 0.26 * max(uWind - 1.0, 0.0)) * uWind + vec3(sin(uTime * 0.9 + k * 6.0 + p.x * 0.6), 0.0, cos(uTime * 0.75 + k * 9.0 + p.z * 0.6)) * 0.12 * uWind) * (0.6 + 0.4 * sin(uTime * 0.5 + p.x * 0.31 + p.z * 0.23)); }
vec3 stir(vec3 p, float k) { return vec3(sin(uTime * 2.3 + k * 40.0 + p.y), sin(uTime * 2.9 + k * 70.0) * 0.7, cos(uTime * 2.1 + k * 55.0 + p.x)) * 0.035 * uWind * (0.55 + 0.45 * sin(uTime * 0.37 + p.x * 0.31 + p.z * 0.23)); }
`;
// the ways three's vertex shader is told where a leaf stands: `place` (GLSL) must set wP (world), wN (world, for the shadow's offset) and may set gone = true
export const vertex = (src, head, place) => src.replace('#include <common>', `#include <common>\n${head}`).replace('#include <beginnormal_vertex>', `vec3 wP = vec3(0.0), wN = vec3(0.0, 1.0, 0.0), objectNormal = wN; bool gone = false;\n${place}`)
  .replace('#include <defaultnormal_vertex>', 'vec3 transformedNormal = normalize((viewMatrix * vec4(wN, 0.0)).xyz);').replace('#include <begin_vertex>', 'vec3 transformed = wP;')
  .replace('#include <project_vertex>', 'vec4 mvPosition = viewMatrix * vec4(wP, 1.0); gl_Position = gone ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * mvPosition;').replace('#include <worldpos_vertex>', 'vec4 worldPosition = vec4(wP, 1.0);');
// look: gloss, through (light from behind), close (1: within some ten metres of the eye less glare and no blue of the sky, commons-02). `read` (GLSL) sets diffuseColor, normalV (view), gOpen (0..1), gThin (0..1), gSun (0..1: sun kept by the crown itself)
export const fragment = (src, head, read) => src.replace('#include <common>', `#include <common>\n${HEAD}\nuniform float uGloss, uThrough, uClose; uniform vec3 uTint, uThruCol; float gOpen = 1.0, gThin = 1.0, gSun = 1.0; vec3 normalV = vec3(0.0, 0.0, 1.0);\n${head}`)
  .replace('#include <color_fragment>', `${read}
// snow lies on what looks up and is open to the sky
if (uSnow > 0.001) { float upw = (vec4(normalV, 0.0) * viewMatrix).y, n = texture2D(uNoise, vWp.xz * 0.23 + vWp.y * 0.11).g, sn = smoothstep(0.95 - 0.8 * uSnow, 1.25 - 0.8 * uSnow, 0.55 * upw + 0.5 * gOpen + 0.35 * n); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.86, 0.87), sn * min(1.0, uSnow * 1.6)); gThin *= 1.0 - sn; }
// by moonlight alone the eye sees little colour\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.15))), uNight * uPale) * (1.0 + 1.6 * uNight * uPale);`)
  .replace('#include <shadowmap_pars_fragment>', TAP).replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalV; vec3 nonPerturbedNormal = normal;')
  .replace('#include <lights_lambert_pars_fragment>', `varying vec3 vViewPosition; struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
    void RE_Direct_Lambert(const in IncidentLight l, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 cc, const in LambertMaterial m, inout ReflectedLight o) {
      float cl = uClose * (1.0 - smoothstep(6.0, 13.0, length(vViewPosition))), d = dot(gn, l.direction), k = gSun * smoothstep(0.05, 0.75, gOpen) * (1.0 - 0.25 * cl); vec3 h = normalize(l.direction + gv);
      float thru = uThrough * (1.0 - 0.55 * smoothstep(9.0, 38.0, length(vViewPosition))) * gThin * saturate(0.45 - d) * (0.35 + 0.65 * pow(saturate(dot(-gv, l.direction) * 0.5 + 0.5), 2.0));
      o.directDiffuse += l.color * k * RECIPROCAL_PI * m.diffuseColor * (saturate(d * 0.95 + 0.05) + thru * mix(uThruCol, vec3(0.9, 1.0, 0.9), min(1.0, uNight * uPale * 2.0)));
      o.directDiffuse += l.color * mix(vec3(1.0), min(vec3(1.6), m.diffuseColor * 6.5), 0.5) * k * 0.72 * (1.0 - 0.45 * cl) * uGloss * gThin * pow(saturate(dot(gn, h)), 16.0) * saturate(d * 3.0) * exp(-length(vViewPosition) * 0.014);
    }
    void RE_IndirectDiffuse_Lambert(const in vec3 i, const in vec3 gp, const in vec3 gn, const in vec3 gv, const in vec3 cc, const in LambertMaterial m, inout ReflectedLight o) { float cl = uClose * (1.0 - smoothstep(6.0, 13.0, length(vViewPosition))); o.indirectDiffuse += i * BRDF_Lambert(m.diffuseColor * mix(vec3(1.12, 1.08, 1.32), vec3(1.12, 1.08, 1.3), cl)) * (0.3 + 2.0 * gOpen) + i * mix(vec3(1.12, 1.08, 0.8), vec3(0.86, 0.84, 0.62), cl) * RECIPROCAL_PI * 0.75 * uGloss * gThin * gOpen * (0.3 + 0.7 * pow(1.0 - saturate(dot(gn, gv)), 3.0)); }
    #define RE_Direct RE_Direct_Lambert
    #define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`)
  .replace('#include <emissivemap_fragment>', `if (uLamp > 0.001) { float gl = planAt(vWp).r * (0.35 + 1.1 * smoothstep(0.25, 0.75, texture2D(uNoise, vWp.xz * 0.03 + vWp.y * 0.02).b)) * (0.6 + 0.4 * smoothstep(0.0, 1.2, vWp.y)); totalEmissiveRadiance += diffuseColor.rgb * uGlowCol * uLamp * gl * gOpen * (0.25 + exp(-abs(vWp.y - 1.6) * 0.42)) * 1.35; }`);
