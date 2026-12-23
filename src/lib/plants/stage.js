// What the trees share, made once per scene: uniforms (time, wind, night, lamps, sun, snow) and `dress()`, which gives a matt material the
// lamps' light at night, wind and the way leaves take light. The Nazar Garden's own (src/scenes/bagh-e-nazar/context.js), without its plan.
import { CanvasTexture, Color, DataTexture, LinearFilter, MeshLambertMaterial, RGBAFormat, RepeatWrapping, ShaderChunk, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three';
import { noise2, fbm, rng } from '../../tex.js';

const made = new WeakMap();
export function shared(ctx) {
  const k = ctx.scene || ctx; if (made.has(k)) return made.get(k);
  const phone = typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 600;
  const S = { phone, era: 'today', still: !!ctx.STILL, renderer: ctx.renderer, lamps: [], sunDir: null,
    U: { uTime: { value: 0 }, uNight: { value: 0 }, uLamp: { value: 0 }, uPlan: { value: null }, uPlanAt: { value: new Vector4(0, 0, 0, 0) }, uShadow: { value: new Vector3(0, 0, 46) }, uGlowCol: { value: new Color(1.0, 0.72, 0.4) }, uSky: { value: new Color('#8fb4dc') }, uNoise: { value: noise() }, uLeaves: { value: leafage() }, uWind: { value: ctx.STILL ? 0 : 1 }, uBlow: { value: new Vector2(0.6, 0.4) }, uSnow: { value: 0 }, uPale: { value: 0.35 } } };
  S.plan = document.createElement('canvas'); S.plan.width = S.plan.height = 256; S.planTex = new CanvasTexture(S.plan); S.planTex.flipY = false; S.planTex.minFilter = LinearFilter; S.planTex.generateMipmaps = false; S.U.uPlan.value = S.planTex;
  S.drawPlan = () => drawPlan(S); made.set(k, S); return S;
}
// the lamps' pools of light, seen from above: red in one small picture laid over the ground they stand on
function drawPlan(S) {
  const g = S.plan.getContext('2d'), N = 256, L = S.lamps; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, N, N); if (!L.length) { S.planTex.needsUpdate = true; return; }
  const x0 = Math.min(...L.map((l) => l.x - l.r)) - 2, z0 = Math.min(...L.map((l) => l.z - l.r)) - 2, w = Math.max(...L.map((l) => l.x + l.r)) + 2 - x0, h = Math.max(...L.map((l) => l.z + l.r)) + 2 - z0, kx = N / w, kz = N / h; S.U.uPlanAt.value.set(x0, z0, 1 / w, 1 / h); g.globalCompositeOperation = 'lighter';
  for (const l of L) { g.save(); g.translate((l.x - x0) * kx, (l.z - z0) * kz); g.scale(l.r * kx, l.r * kz); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [t, a] of [[0, 1], [0.35, 0.5], [0.7, 0.12], [1, 0]]) q.addColorStop(t, `rgba(255,0,0,${a * (l.k ?? 0.8)})`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#000'; g.lineWidth = 4; g.strokeRect(0, 0, N, N); S.planTex.needsUpdate = true;
}
function noise() {
  const n = noise2(77, 64), N = 256, d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, u = x / N * 64, v = y / N * 64; d[i] = 255 * fbm(n, u / 4, v / 4, 4); d[i + 1] = 255 * n(u, v); d[i + 2] = 255 * fbm(n, u / 2 + 16, v / 2 + 32, 3); d[i + 3] = 255 * n(u + 31, v + 17); }
  const t = new DataTexture(d, N, N, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = 1008; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
// a drawn mass of leaves, 1.25 m across, light on dark: what shows of a crown's filling between its real leaves
function leafage() {
  const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = rng(41); g.fillStyle = '#101010'; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 900; i++) { const x = r() * N, y = r() * N, a = r() * 6.3, l = 17 + 9 * r(), v = Math.round(20 + 200 * Math.pow(i / 900, 1.3) * (0.5 + 0.7 * r())); for (const o of [0, -N, N]) for (const e of [0, -N, N]) { if (Math.abs(x + o - N / 2) > N / 2 + 30 || Math.abs(y + e - N / 2) > N / 2 + 30) continue; g.save(); g.translate(x + o, y + e); g.rotate(a); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.95, l, 0); g.quadraticCurveTo(0, l * 0.95, -l, 0); g.fill(); g.strokeStyle = `rgba(0,0,0,.35)`; g.lineWidth = 1.5; g.stroke(); g.restore(); } }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = 1008; t.generateMipmaps = true; t.anisotropy = 4; return t;
}
// leaves are small: one (filtered) look into the shadow map does for them what five do for a wall, and costs a fifth
export const TAP = ShaderChunk.shadowmap_pars_fragment.replace(/shadow = \(\s*texture\( shadowMap[\s\S]*?\) \* 0\.2;/, 'shadow = texture( shadowMap, shadowCoord.xyz );');
export const HEAD = `varying vec3 vWp; uniform float uTime, uNight, uLamp, uPale, uSnow; uniform sampler2D uPlan, uNoise, uLeaves; uniform vec4 uPlanAt; uniform vec3 uShadow, uGlowCol, uSky;
vec4 planAt(vec3 p) { return texture2D(uPlan, (p.xz - uPlanAt.xy) * uPlanAt.zw); }
`;
// opts: key (its own program), sway (0..1: metres of lean at 10 m), flutter (leaves), leaf {gloss, through, under}, map (GLSL run after the
// colour is known: may use vWp, vUv2, diffuseColor), lamp (how much of the lamps' light it takes), vert / head (more GLSL)
export function dress(S, m, { key, sway = 0, flutter = 0, leaf = null, map = '', lamp = 1, head = '', vert = '', vhead = '', high = 0, uniforms = {} } = {}) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, S.U, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; varying vec2 vUv2; uniform float uTime, uWind;\n${vhead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvUv2 = uv;\n${vert}
        ${sway ? `{ vec3 o = vec3(0.0);
          #ifdef USE_INSTANCING
            o = instanceMatrix[3].xyz;
          #endif
          float ph = o.x * 0.31 + o.z * 0.23, gust = (0.55 + 0.45 * sin(uTime * 0.37 + ph)) * uWind, hh = position.y * 0.1;
          transformed.xz += vec2(sin(uTime * 1.1 + ph), cos(uTime * 0.83 + ph * 1.3) * 0.6) * hh * hh * ${sway.toFixed(3)} * gust;
          ${flutter ? `transformed += vec3(sin(uTime * 3.1 + position.y * 5.0 + ph), sin(uTime * 3.9 + position.x * 6.0) * 0.7, cos(uTime * 2.7 + position.z * 5.0)) * ${flutter.toFixed(4)} * gust;` : ''} }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wq = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vWp = (modelMatrix * wq).xyz; }
        ${leaf ? '// leaves about to touch the eye are taken away\n if (dot(mvPosition.xyz, mvPosition.xyz) < ' + ((leaf.near ?? 0.7) ** 2).toFixed(2) + ') gl_Position = vec4(0.0, 0.0, 2.0, 1.0);' : ''}`);
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vUv2;\n${HEAD}${head}`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${leaf ? `
        ${leaf.cut ? `{ vec3 fn = abs(cross(dFdx(vWp), dFdy(vWp))); vec2 lq = fn.y > max(fn.x, fn.z) ? vWp.xz : fn.x > fn.z ? vWp.zy : vWp.xy; diffuseColor.rgb *= mix(0.22, 1.5, texture2D(uLeaves, lq * 0.8).r);
        { // the filling is cut leaf by leaf: at its rim, where a crown has gaps, and before the eye, so it never shows an edge of its own
          float away = smoothstep(14.0, 60.0, length(vViewPosition)), gz = abs(dot(normalize(vNormal), normalize(vViewPosition))), hole = ${leaf.far ? '0.0' : 'texture2D(uNoise, lq * 0.31 + vWp.y * 0.07).r'};
          if (texture2D(uLeaves, lq * 0.8).r < 0.85 * (1.0 - smoothstep(0.15, mix(0.62, 0.36, away), gz)) + ${leaf.cut.toFixed(2)} * smoothstep(0.42, 0.6, hole) * (1.0 - away) + 1.2 * (1.0 - smoothstep(1.1, 2.4, length(vViewPosition)))) discard; } }` : ''}
        { float rib = smoothstep(0.16, 0.02, abs(vUv2.x)) * smoothstep(0.5, 0.05, fwidth(vUv2.x)); diffuseColor.rgb *= 1.0 + 0.35 * rib;
          if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.4))) * vec3(1.05, 1.25, 0.7), ${(leaf.under ?? 0.4).toFixed(2)}) * 1.2; }` : ''}\n${map}\nif (uSnow > 0.001) { float sn = smoothstep(0.9 - 0.75 * uSnow, 1.2 - 0.75 * uSnow, ${leaf ? '0.75 * abs(inverseTransformDirection(normalize(vNormal), viewMatrix).y)' : 'inverseTransformDirection(normalize(vNormal), viewMatrix).y'} + 0.4 * texture2D(uNoise, vWp.xz * 0.23 + vWp.y * 0.11).g); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.86, 0.87), sn * min(1.0, uSnow * 1.5)); }\n// by moonlight alone the eye sees little colour\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.15))), uNight * uPale);`);
    if (leaf) {
      f = f.replace('#include <shadowmap_pars_fragment>', TAP).replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
        .replace('#include <lights_lambert_pars_fragment>', `varying vec3 vViewPosition; struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
          void RE_Direct_Lambert(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
            float d = dot(geometryNormal, directLight.direction), nl = saturate(d * 0.85 + 0.15);
            float thru = ${(leaf.through ?? 0.5).toFixed(2)} * pow(saturate(dot(-geometryViewDir, directLight.direction) * 0.5 + 0.5), 2.0) * saturate(0.55 - d * 0.6);
            reflectedLight.directDiffuse += (nl * directLight.color * material.diffuseColor + thru * directLight.color * material.diffuseColor * mix(vec3(1.9, 1.75, 0.45), vec3(0.9, 1.0, 0.9), min(1.0, uNight * uPale * 2.0))) * RECIPROCAL_PI;
            vec3 hv = normalize(directLight.direction + geometryViewDir);
            reflectedLight.directDiffuse += directLight.color * mix(vec3(1.0), material.diffuseColor * 6.0, 0.6) * pow(saturate(dot(geometryNormal, hv)), 40.0) * saturate(d + 0.1) * step(vUv2.x, 1.5) * ${(leaf.gloss ?? 0.1).toFixed(3)} * exp(-length(vViewPosition) * 0.03);
          }
          void RE_IndirectDiffuse_Lambert(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) { reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor); }
          #define RE_Direct RE_Direct_Lambert
          #define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`);
    }
    f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${lamp ? `if (uLamp > 0.001) { float gl = planAt(vWp).r${leaf || sway ? ' * (0.35 + 1.1 * smoothstep(0.25, 0.75, texture2D(uNoise, vWp.xz * 0.03 + vWp.y * 0.02).b)) * (0.6 + 0.4 * smoothstep(0.0, 1.2, vWp.y))' : ''}; float up = ${high ? '1.0' : 'exp(-abs(vWp.y - 1.6) * 0.42)'}; totalEmissiveRadiance += diffuseColor.rgb * uGlowCol * uLamp * gl * (0.25 + up) * ${(1.5 * lamp).toFixed(2)}; }` : ''}`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'plants-' + key; return m;
}
// a plain matt material with vertex colours, dressed; `grain`: mottling and stains from the noise, `size` metres across
export function matt(S, key, { grain = 0.18, size = 3, stain = 0, ...opts } = {}, params = {}) {
  return dress(S, new MeshLambertMaterial({ vertexColors: true, ...params }), { key, ...opts, map: `{ vec3 fn = abs(cross(dFdx(vWp), dFdy(vWp))); vec2 fl = fn.y > max(fn.x, fn.z) ? vWp.xz : fn.x > fn.z ? vWp.zy : vWp.xy, q = fl / ${size.toFixed(2)}; float a = texture2D(uNoise, q * 0.25).r, b = texture2D(uNoise, q * 1.7 + 0.37).g;
      diffuseColor.rgb *= 1.0 + ${grain.toFixed(2)} * ((a - 0.5) * 1.6 + (b - 0.5) * 0.9);
      ${stain ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.115, 0.09), ${stain.toFixed(2)} * smoothstep(0.52, 0.8, texture2D(uNoise, vec2(fl.x * 0.42, vWp.y * 0.07)).b) * step(fn.y, max(fn.x, fn.z)) );` : ''} }\n${opts.map || ''}` });
}
