// What the garden's parts share, made once per context: the uniforms (time, night, the lamps), the map of lamp light and of crown
// shade laid over the plan, and `dress()`, which gives a material what every surface here has: the lamps' warm pools of light
// at night, the shade of the crowns on the ground beyond the shadow map, wind where it is asked for.
import { CanvasTexture, Color, DataTexture, LinearFilter, MeshLambertMaterial, RGBAFormat, RepeatWrapping, ShaderChunk, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three';
import { noise2, fbm, rng } from '../../tex.js';
import { TREES } from './plan-trees.js';
import { turf } from './turf.js';
import { PLANTERS, avenueX, crossZ } from './layout.js';

export const MAP = { x0: -112, z0: -128, w: 256, h: 288 };       // the plan the light map covers, metres
const made = new WeakMap();
export function shared(ctx) {
  const k = ctx.scene || ctx; if (made.has(k)) return made.get(k);
  const phone = typeof innerWidth !== 'undefined' && Math.min(innerWidth, innerHeight) < 600;
  const S = {
    phone, era: ctx.era || 'today', still: !!ctx.STILL, renderer: ctx.renderer, eye: new Vector3(0, 1.55, -18.5), lamps: [], crowns: [], crownNo: 0,
    U: { uTime: { value: 0 }, uNight: { value: 0 }, uLamp: { value: 0 }, uPlan: { value: null }, uPlanAt: { value: new Vector4(MAP.x0, MAP.z0, 1 / MAP.w, 1 / MAP.h) }, uShadow: { value: new Vector3(0, 0, 46) }, uGlowCol: { value: new Color(1.0, 0.72, 0.4) }, uSky: { value: new Color('#8fb4dc') }, uNoise: { value: null }, uLeaves: { value: leafage() }, uTurf: { value: turf() }, uWind: { value: ctx.STILL ? 0 : 1 }, uPale: { value: ctx.era === 'complete' ? 0.7 : 0 } },
  };
  S.U.uNoise.value = noise(); S.plan = document.createElement('canvas'); S.plan.width = 512; S.plan.height = 576; S.planTex = new CanvasTexture(S.plan); S.planTex.flipY = false; S.planTex.minFilter = LinearFilter; S.planTex.generateMipmaps = false; S.U.uPlan.value = S.planTex;
  S.drawPlan = () => drawPlan(S); made.set(k, S); return S;
}
// red: lamp light; green: shade of the crowns; blue: what is bare
function drawPlan(S) {
  const g = S.plan.getContext('2d'), kx = S.plan.width / MAP.w, X = (x) => (x - MAP.x0) * kx, Z = (z) => (z - MAP.z0) * kx;
  g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, S.plan.width, S.plan.height); g.globalCompositeOperation = 'lighter';
  const spot = (x, z, r, col, a) => { const q = g.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), r * kx); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.35, `rgba(${col},${a * 0.5})`); q.addColorStop(0.7, `rgba(${col},${a * 0.12})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(X(x) - r * kx, Z(z) - r * kx, 2 * r * kx, 2 * r * kx); };
  for (const l of S.lamps) spot(l.x, l.z, l.r, '255,0,0', l.k);
  for (const c of S.crowns) spot(c.x, c.z, c.r * 1.6, '0,255,0', 0.85);
  bareMap(S, g);
  g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#000'; g.lineWidth = 6; g.strokeRect(0, 0, S.plan.width, S.plan.height); S.planTex.needsUpdate = true;
}
// where the grass is worn away, 0..255 on the plan's grid: under many of the trees, and in patches; read by the ground's shader (blue) and by grass.js
function bareMap(S, g) {
  const W = S.plan.width, H = S.plan.height, k = W / MAP.w, B = S.bare = new Uint8ClampedArray(W * H), old = S.era === 'complete';
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i / k + MAP.x0, z = j / k + MAP.z0, n = Math.sin(x * 0.21 + 1.7 * Math.sin(z * 0.13)) * Math.sin(z * 0.19 - 1.1 * Math.sin(x * 0.11 + 2)) + 0.5 * Math.sin(x * 0.63 + z * 0.41) * Math.sin(z * 0.57 - x * 0.29); B[j * W + i] = Math.max(0, n - (old ? 0.75 : 0.45)) * 190; }
  S.crowns.forEach((c, q) => { const w = old ? 0.35 : [0.95, 0.3, 0.75, 0.15, 1, 0.5][((c.n ?? q) * 7) % 6], R = c.r * (old ? 0.55 : 0.95), i0 = Math.max(0, Math.floor((c.x - R - MAP.x0) * k)), i1 = Math.min(W - 1, (c.x + R - MAP.x0) * k), j1 = Math.min(H - 1, (c.z + R - MAP.z0) * k); for (let j = Math.max(0, Math.floor((c.z - R - MAP.z0) * k)); j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(i / k + MAP.x0 - c.x, j / k + MAP.z0 - c.z) / R; if (d < 1) B[j * W + i] += 255 * w * (1 - d * d) * (1 - d * d); } });
  // a strip of bare soil and dry leaves under the rows along both avenues, 1.2 to 2.4 m wide with a ragged edge, weeds in gaps of it (commons-02)
  if (!old) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i / k + MAP.x0, z = j / k + MAP.z0; if (x < -62 || x > 75 || z < -90 || z > 94 || Math.hypot(x, z) < 12) continue; const d = Math.min(Math.abs(x - avenueX(z)) - 2.5, Math.abs(z - crossZ(x)) - 2.1); if (d < 0 || d > 3) continue; const e = 1.7 + 0.5 * Math.sin(x * 1.3 + z * 0.9) + 0.4 * Math.sin(z * 0.37 - x * 0.51), gap = Math.sin(x * 0.61 + z * 0.43) * Math.sin(z * 0.27 - x * 0.33 + 1); B[j * W + i] = Math.max(B[j * W + i], 240 * Math.min(1, Math.max(0, (e - d) / 0.8)) * (gap > 0.62 ? 0.35 : 1)); }
  // dusty trodden ground all round the ring beds, where people sit (spring-00)
  if (!old) for (const p of PLANTERS) { const R = p.R + 2.0; for (let j = Math.floor((p.z - R - MAP.z0) * k); j <= (p.z + R - MAP.z0) * k; j++) for (let i = Math.floor((p.x - R - MAP.x0) * k); i <= (p.x + R - MAP.x0) * k; i++) { const x = i / k + MAP.x0, z = j / k + MAP.z0, d = (R - Math.hypot(x - p.x, z - p.z) + 0.5 * Math.sin(x * 1.7) * Math.sin(z * 1.9)) / 1.7; if (d > 0) B[j * W + i] = Math.max(B[j * W + i], 235 * Math.min(1, d)); } }
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'), im = q.createImageData(W, H); for (let i = 0; i < B.length; i++) { im.data[i * 4 + 2] = B[i]; im.data[i * 4 + 3] = 255; } q.putImageData(im, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(c, 0, 0);
}
export const bareAt = (S, x, z) => { const k = S.plan.width / MAP.w, i = Math.round((x - MAP.x0) * k), j = Math.round((z - MAP.z0) * k); return S.bare && i >= 0 && j >= 0 && i < S.plan.width && j < S.plan.height ? S.bare[j * S.plan.width + i] / 255 : 0; };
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
export const HEAD = `varying vec3 vWp; uniform float uTime, uNight, uLamp, uPale; uniform sampler2D uPlan, uNoise, uLeaves, uTurf; uniform vec4 uPlanAt; uniform vec3 uShadow, uGlowCol, uSky;
vec4 planAt(vec3 p) { return texture2D(uPlan, (p.xz - uPlanAt.xy) * uPlanAt.zw); }
`;
// numbers that differ between two like materials (how far a kind sways, its gloss, the size of the mottling) are uniforms, never text: each text is a shader of its own, 60 to 95 ms on a phone
// opts: key (its own program), sway (0..1: metres of lean at 10 m), flutter (leaves), leaf {gloss, through, under}, map (GLSL run after the
// colour is known: may use vWp, vUv2, diffuseColor), lamp (how much of the lamps' light it takes), vert / head (more GLSL)
export function dress(S, m, { key, sway = 0, flutter = 0, leaf = null, map = '', lamp = 1, head = '', vert = '', vhead = '', high = 0, uniforms = {} } = {}) {
  const K = { uMove: { value: new Vector3(sway, flutter, leaf ? (leaf.near ?? 0.7) ** 2 : 0) }, uLeafK: { value: new Vector3(leaf?.through ?? 0.5, leaf?.gloss ?? 0.1, leaf?.under ?? 0.4) } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, S.U, K, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp; varying vec2 vUv2; uniform float uTime, uWind; uniform vec3 uMove;\n${vhead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvUv2 = uv;\n${vert}
        ${sway ? `{ vec3 o = vec3(0.0);
          #ifdef USE_INSTANCING
            o = instanceMatrix[3].xyz;
          #endif
          float ph = o.x * 0.31 + o.z * 0.23, gust = (0.55 + 0.45 * sin(uTime * 0.37 + ph)) * uWind, hh = position.y * 0.1;
          transformed.xz += vec2(sin(uTime * 1.1 + ph), cos(uTime * 0.83 + ph * 1.3) * 0.6) * hh * hh * uMove.x * gust;
          ${flutter ? `transformed += vec3(sin(uTime * 3.1 + position.y * 5.0 + ph), sin(uTime * 3.9 + position.x * 6.0) * 0.7, cos(uTime * 2.7 + position.z * 5.0)) * uMove.y * gust;` : ''} }` : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wq = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wq = instanceMatrix * wq;
        #endif
        vWp = (modelMatrix * wq).xyz; }
        ${leaf ? '// leaves about to touch the eye are taken away\n if (dot(mvPosition.xyz, mvPosition.xyz) < uMove.z) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);' : ''}`);
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vUv2; uniform vec3 uLeafK;\n${HEAD}${head}`);
    f = f.replace('#include <color_fragment>', `#include <color_fragment>\n${leaf ? `
        ${leaf.cut ? `{ vec3 fn = abs(cross(dFdx(vWp), dFdy(vWp))); vec2 lq = fn.y > max(fn.x, fn.z) ? vWp.xz : fn.x > fn.z ? vWp.zy : vWp.xy; diffuseColor.rgb *= mix(0.22, 1.5, texture2D(uLeaves, lq * 0.8).r);
        { // the filling is cut leaf by leaf: at its rim, where a crown has gaps, and before the eye, so it never shows an edge of its own
          float away = smoothstep(14.0, 60.0, length(vViewPosition)), gz = abs(dot(normalize(vNormal), normalize(vViewPosition))), hole = ${leaf.far ? '0.0' : 'texture2D(uNoise, lq * 0.31 + vWp.y * 0.07).r'};
          if (texture2D(uLeaves, lq * 0.8).r < 0.85 * (1.0 - smoothstep(0.15, mix(0.62, 0.36, away), gz)) + ${leaf.cut.toFixed(2)} * smoothstep(0.42, 0.6, hole) * (1.0 - away) + 1.2 * (1.0 - smoothstep(1.1, 2.4, length(vViewPosition)))) discard; } }` : ''}
        { float rib = smoothstep(0.16, 0.02, abs(vUv2.x)) * smoothstep(0.5, 0.05, fwidth(vUv2.x)); diffuseColor.rgb *= 1.0 + 0.35 * rib;
          if (!gl_FrontFacing) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.4))) * vec3(1.05, 1.25, 0.7), uLeafK.z) * 1.2; }` : ''}\n${map}\n// by moonlight alone the eye sees little colour\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.35, 0.5, 0.15))), uNight * uPale);`);
    if (leaf) {
      f = f.replace('#include <shadowmap_pars_fragment>', TAP).replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;')
        .replace('#include <lights_lambert_pars_fragment>', `varying vec3 vViewPosition; struct LambertMaterial { vec3 diffuseColor; float specularStrength; };
          void RE_Direct_Lambert(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) {
            float d = dot(geometryNormal, directLight.direction), nl = saturate(d * 0.85 + 0.15);
            float thru = uLeafK.x * pow(saturate(dot(-geometryViewDir, directLight.direction) * 0.5 + 0.5), 2.0) * saturate(0.55 - d * 0.6);
            reflectedLight.directDiffuse += (nl * directLight.color * material.diffuseColor + thru * directLight.color * material.diffuseColor * mix(vec3(1.9, 1.75, 0.45), vec3(0.9, 1.0, 0.9), min(1.0, uNight * uPale * 2.0))) * RECIPROCAL_PI;
            vec3 hv = normalize(directLight.direction + geometryViewDir);
            reflectedLight.directDiffuse += directLight.color * mix(vec3(1.0), material.diffuseColor * 6.0, 0.6) * pow(saturate(dot(geometryNormal, hv)), 40.0) * saturate(d + 0.1) * step(vUv2.x, 1.5) * uLeafK.y * exp(-length(vViewPosition) * 0.03);
          }
          void RE_IndirectDiffuse_Lambert(const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight) { reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor); }
          #define RE_Direct RE_Direct_Lambert
          #define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`);
    }
    f = f.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        ${lamp ? `if (uLamp > 0.001) { float gl = planAt(vWp).r${leaf || sway ? ' * (0.35 + 1.1 * smoothstep(0.25, 0.75, texture2D(uNoise, vWp.xz * 0.03 + vWp.y * 0.02).b)) * (0.6 + 0.4 * smoothstep(0.0, 1.2, vWp.y))' : ''}; float up = ${high ? '1.0' : 'exp(-abs(vWp.y - 1.6) * 0.42)'}; totalEmissiveRadiance += diffuseColor.rgb * uGlowCol * uLamp * gl * (0.25 + up) * ${(1.5 * lamp).toFixed(2)}; }` : ''}`);
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'bnz-' + key; return m;
}
// a plain matt material with vertex colours, dressed (with nothing but these three numbers they all share one shader, whatever their key: who changes one's onBeforeCompile afterwards gives an option, `lamp: 1` will do); `grain`: mottling and stains from the noise, `size` metres across
export function matt(S, key, { grain = 0.18, size = 3, stain = 0, ...opts } = {}, params = {}) {
  return dress(S, new MeshLambertMaterial({ vertexColors: true, ...params }), { ...opts, key: Object.keys(opts).length ? key : `matt${stain ? '-stain' : ''}`, head: 'uniform vec3 uMottle;' + (opts.head || ''), uniforms: { uMottle: { value: new Vector3(grain, size, stain) }, ...opts.uniforms }, map: `{ vec3 fn = abs(cross(dFdx(vWp), dFdy(vWp))); vec2 fl = fn.y > max(fn.x, fn.z) ? vWp.xz : fn.x > fn.z ? vWp.zy : vWp.xy, q = fl / uMottle.y; float a = texture2D(uNoise, q * 0.25).r, b = texture2D(uNoise, q * 1.7 + 0.37).g;
      diffuseColor.rgb *= 1.0 + uMottle.x * ((a - 0.5) * 1.6 + (b - 0.5) * 0.9);
      ${stain ? `diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.115, 0.09), uMottle.z * smoothstep(0.52, 0.8, texture2D(uNoise, vec2(fl.x * 0.42, vWp.y * 0.07)).b) * step(fn.y, max(fn.x, fn.z)) );` : ''} }\n${opts.map || ''}` });
}
export const crownsOf = (era) => Object.values(TREES).flat().map((t) => ({ x: t.x, z: t.z, r: 2 * t.s, era }));
export const v2 = (x, y) => new Vector2(x, y);
