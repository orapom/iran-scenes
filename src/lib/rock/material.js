// The rock's look: the piece's own maps (its true relief as directions in the piece's frame, how deep each point lies, its colour) and one fine tile laid on
// from three sides where the eye is near. The tile is read at two sizes, turned, so that it does not repeat in the eye.
import { DataTexture, MeshStandardMaterial, NoColorSpace, RepeatWrapping, SRGBColorSpace, Texture, Vector4 } from 'three';
export const meta = {
  id: 'shared/rock-material', name: { fa: 'سنگ از نزدیک: رنگ و ناهمواری', en: 'Rock from near: colour and relief' }, kind: 'material', place: 'shared', made: 'code', generator: 'src/lib/rock/gen/detail.py',
  sources: ['src/lib/rock/README.md'], budget: { tris: 20000 },
};
const picture = async (src, small) => { const b = await (await fetch(src)).blob(); return createImageBitmap(b, { imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none', ...(small ? { resizeWidth: small[0], resizeHeight: small[1], resizeQuality: 'high' } : {}) }); };
export async function texture(src, { colour = false, repeat = false, aniso = 8, half = false } = {}) {
  let im = await picture(src); if (half) im = await createImageBitmap(im, { resizeWidth: im.width >> 1, resizeHeight: im.height >> 1, resizeQuality: 'high' });
  const t = new Texture(im); t.flipY = false; t.colorSpace = colour ? SRGBColorSpace : NoColorSpace; t.anisotropy = aniso; if (repeat) t.wrapS = t.wrapT = RepeatWrapping; t.needsUpdate = true; return t;
}
// something came after the first frames: the shadow map and, for a visitor who wants no motion, the picture are drawn anew
export const arrived = (ctx) => { if (ctx.renderer?.shadowMap) ctx.renderer.shadowMap.needsUpdate = true; ctx.redraw?.(); };
let tile = null; const flat = new DataTexture(new Uint8Array([128, 128, 143, 255]), 1, 1); flat.needsUpdate = true;
// the fine tile, fetched once for all rocks, when the first of them is near
export const detail = (half) => (tile ||= import('./data/detail.js').then((m) => texture(m.default, { repeat: true, half, aniso: 4 })));
export function rockMaterial({ normal, colour, fine = 1, tint = 0xffffff, rim = 0, rough = 0.96, wet = 0, bent = false, free = false, plain = false } = {}) {      // plain: on any mesh of its own (a boulder, a kerb): no maps, colour from tint; free: for a body that is no sheet (dripstone.js): direction, hollow and colour come from its points
  const m = new MeshStandardMaterial({ color: tint, map: colour, roughness: rough, metalness: 0, vertexColors: free }), U = { tRockN: { value: normal }, tFine: { value: flat }, uRock: { value: new Vector4(fine, 0, 1, rim) }, uSize: { value: new Vector4(1, 1, wet, 0) } };
  m.userData.U = U; m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 rP; varying vec2 rT; ${bent ? 'attribute vec3 aFlat; attribute vec2 aTurn;' : ''} ${free ? 'attribute float aAo;' : ''} ${free || plain ? 'varying vec4 rFree;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nrP = ${bent ? 'aFlat' : 'position'}; rT = ${bent ? 'aTurn' : 'vec2(1.0, 0.0)'}; ${free ? 'rFree = vec4(normal, aAo);' : plain ? 'rFree = vec4(normal, 1.0);' : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 rP; varying vec2 rT; uniform sampler2D tRockN, tFine; uniform vec4 uRock, uSize; uniform mat3 normalMatrix; vec3 rN; float rAo, rTone; ${free || plain ? 'varying vec4 rFree;' : ''}
      vec2 rS(vec3 t) { return atanh(clamp(t.rg * 2.0 - 1.0, -0.96, 0.96)); }
      vec3 rFine(vec3 p, vec3 w, float s, out float tone) { p *= s; vec3 a = texture2D(tFine, p.zy).rgb, b = texture2D(tFine, p.xy + 0.37).rgb, c = texture2D(tFine, p.xz + 0.71).rgb; tone = a.b * w.x + b.b * w.z + c.b * w.y;
        vec2 q = rS(a), r = rS(b), t = rS(c); return w.x * vec3(0.0, q.y, q.x) + w.y * vec3(t.x, 0.0, t.y) + w.z * vec3(r.x, r.y, 0.0); }
      vec3 rTurn(vec3 p, vec3 w, float s, out float tone) { p *= s; vec3 a = texture2D(tFine, p.yz + 0.19).rgb, b = texture2D(tFine, p.yx + 0.53).rgb, c = texture2D(tFine, p.zx + 0.83).rgb; tone = a.b * w.x + b.b * w.z + c.b * w.y;
        vec2 q = rS(a), r = rS(b), t = rS(c); return w.x * vec3(0.0, q.x, q.y) + w.y * vec3(t.y, 0.0, t.x) + w.z * vec3(r.y, r.x, 0.0); }
      float rDots(vec2 p) { return fract(52.9829189 * fract(dot(floor(p), vec2(0.06711056, 0.00583715)))); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec2 e = min(rP.xy, uSize.xy - rP.xy); float fade = uRock.z; if (uRock.w > 0.0) fade = min(fade, clamp(min(e.x, e.y) / uRock.w, 0.0, 1.0) * 1.15);
          if (fade < 1.0 && fade >= 0.0 && fade <= rDots(gl_FragCoord.xy)) discard; if (fade < 0.0 && -fade > rDots(gl_FragCoord.xy)) discard; }
        { ${free || plain ? 'rAo = rFree.w; rN = normalize(rFree.xyz);' : 'vec3 q = texture2D(tRockN, vMapUv).rgb; rAo = q.b; rN.xy = q.rg * 2.0 - 1.0; rN.z = sqrt(max(0.02, 1.0 - dot(rN.xy, rN.xy))); rN = normalize(rN);'} rTone = 0.56; vec3 bent = rN;
          float d = length(vViewPosition), k = uRock.x * uRock.y * smoothstep(16.0, 4.0, d);
          if (k > 0.004) { vec3 w = pow(abs(rN), vec3(5.0)); w /= w.x + w.y + w.z; float t1, t2; vec3 g = rFine(rP, w, 1.0 / 1.1, t1), h = rTurn(rP, w, 1.0 / 0.43, t2); g += 0.6 * smoothstep(5.0, 1.5, d) * h;
            bent = normalize(rN - 0.75 * k * (g - rN * dot(g, rN))); rTone = mix(0.56, t1 * 0.68 + t2 * 0.32, k); }
${free ? `if (uRock.y > 0.0) { vec3 w = pow(abs(rN), vec3(4.0)); w /= w.x + w.y + w.z; float a, b; rFine(rP * vec3(1.0, 0.45, 1.0), w, 1.7, a); rTurn(rP * vec3(1.0, 0.6, 1.0), w, 0.7, b);   // stains a little drawn down the water's way (more than this reads as wood)
              float s = (a - 0.56) * 0.6 + (b - 0.56) * 0.75, m = dot(diffuseColor.rgb, vec3(0.33)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.105, 0.060, 0.034), 0.80 * uSize.w * smoothstep(0.05, -0.17, s)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.66, 0.60, 0.50), 0.60 * uSize.w * smoothstep(0.03, 0.17, s) * smoothstep(0.06, 0.35, m)); }` : ''}
          diffuseColor.rgb *= mix(1.0, clamp(rTone * 1.78, 0.35, 1.5), 0.85); rN = vec3(rT.x * bent.x + rT.y * bent.z, bent.y, rT.x * bent.z - rT.y * bent.x); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor - uSize.z * (0.35 + 0.5 * rTone), 0.12, 1.0);')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normalMatrix * rN);')
      .replace('#include <aomap_fragment>', `{ float o = rAo * clamp(0.45 + rTone, 0.5, 1.12); reflectedLight.indirectDiffuse *= o * (0.72 + 0.28 * o); reflectedLight.indirectSpecular *= o; reflectedLight.directDiffuse *= smoothstep(0.0, 0.22, rAo); reflectedLight.directSpecular *= smoothstep(0.0, 0.3, rAo); }`);
  };
  m.customProgramCacheKey = () => 'rock-' + bent + free + plain; return m;
}
/** the rock's fine relief on a mesh of the scene's own, in metres (a boulder, a fallen block): const m = rockSkin(ctx, { tint: 0xb39a78 }) */
export function rockSkin(ctx = {}, o = {}) { const m = rockMaterial({ plain: true, tint: 0xb39a78, ...o }); detail(typeof screen !== 'undefined' && Math.min(screen.width, screen.height) < 700).then((t) => { m.userData.U.tFine.value = t; m.userData.U.uRock.value.y = 1; arrived(ctx); }); return m; }
export const build = (ctx) => rockSkin(ctx);
