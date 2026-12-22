// The courtyard paving: polished pale marble that takes shadows like any surface and also mirrors what stands on it.
// A planar reflection (three's Reflector, used only for its render target and projection) is blended into an ordinary
// lit marble material: faint by day, at a glancing angle (the photos show the arcades softly doubled in the paving),
// and strong by night when the floor shines like still water under the gold. The reflection is broken up a little by
// the slabs' own unevenness, so it never looks like a perfect mirror.
import { MeshStandardMaterial, PlaneGeometry, Vector2, Color, CanvasTexture, SRGBColorSpace, RepeatWrapping, Mesh } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { MARBLE_M } from './tex.js';
import { HALF } from './arcade.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-reza-shrine/floor', name: { fa: 'سنگ‌فرش مرمر صحن', en: 'Marble courtyard paving' },
  kind: 'terrain', place: 'imam-reza-shrine', made: 'code',
  size: { w: 104.5, d: 65, h: 0 },
  sources: ['places/imam-reza-shrine/NOTES.md#floor-people-birds', 'reference photos c2, c5 (SOURCES.md)'],
  budget: { tris: 2 },
};

export function floor(renderer, U, marble, { x0, x1, z0, z1 }, skip = () => []) {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const res = 0.34;
  const w = x1 - x0, l = z1 - z0;
  const geo = new PlaneGeometry(w, l, 1, 1);
  const refl = new Reflector(geo, { textureWidth: Math.max(256, Math.round(size.x * res)), textureHeight: Math.max(256, Math.round(size.y * res)), clipBias: 0.003, multisample: 0 });
  const tm = refl.material.uniforms.textureMatrix.value, rt = refl.getRenderTarget();
  refl.material.dispose();
  const mat = new MeshStandardMaterial({ map: marble.map, normalMap: marble.normalMap, roughness: 1, metalness: 0, normalScale: new Vector2(0.6, 0.6) });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tRefl: { value: rt.texture }, uTM: { value: tm }, uNight: U.uNight, uLamp: U.uLamp, tNoise: { value: U.noise }, uRK: U.uReflK });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTM; varying vec4 vRUv; varying vec3 vWq;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRUv = uTM * vec4(position, 1.0); vWq = (modelMatrix * vec4(transformed, 1.0)).xyz;')
      // the marble repeats every MARBLE_M metres in world x/z
      .replace('#include <uv_vertex>', `#include <uv_vertex>
        vec3 wq0 = (modelMatrix * vec4(position, 1.0)).xyz;
        #ifdef USE_MAP
          vMapUv = wq0.xz / ${MARBLE_M.toFixed(2)};
        #endif
        #ifdef USE_NORMALMAP
          vNormalMapUv = wq0.xz / ${MARBLE_M.toFixed(2)};
        #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tRefl, tNoise; uniform float uNight, uLamp; uniform vec2 uRK; varying vec4 vRUv; varying vec3 vWq; float gRough;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.12 + 0.8 * texture2D(map, vMapUv).a; gRough = roughnessFactor;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        // big soft variation so the 9.6 m repeat never shows
        vec4 nzF = texture2D(tNoise, vWq.xz * 0.013);
        diffuseColor.rgb *= 0.92 + 0.16 * nzF.r;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 V = normalize(cameraPosition - vWq);
          float cosv = clamp(V.y, 0.0, 1.0);
          float fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
          vec4 nz = texture2D(tNoise, vWq.xz * 0.35);
          vec4 ruv = vRUv; ruv.xy += (nz.rg - 0.5) * 0.0035 * ruv.w + (normal.xy) * 0.0012 * ruv.w;
          vec3 rc = texture2DProj(tRefl, ruv).rgb;
          // two softer taps: the polish is good but not a mirror
          vec4 r2 = ruv; r2.xy += vec2(0.004, 0.0) * ruv.w; vec4 r3 = ruv; r3.xy -= vec2(0.0, 0.005) * ruv.w;
          rc = (rc * 2.0 + texture2DProj(tRefl, r2).rgb + texture2DProj(tRefl, r3).rgb) / 4.0;
          // the paving is polished but only mirrors where it is freshly washed: wet patches, not the whole floor
          float wetN = texture2D(tNoise, vWq.xz * 0.012 + 0.3).g * 0.7 + nz.b * 0.3;
          float wet = smoothstep(0.55, 0.66, wetN);
          float k = mix(uRK.x, uRK.y, uNight) * mix(0.15 + 0.45 * uNight, 1.0, wet) * mix(1.0, 0.35, smoothstep(0.2, 0.6, gRough));
          float amt = clamp(k * (0.25 + fres), 0.0, 0.95);
          // darken the lit marble where it mirrors (energy goes to the reflection)
          diffuseColor.rgb *= (1.0 - amt * 0.6) * (1.0 - 0.12 * wet);
          totalEmissiveRadiance += rc * amt;
          // by night the floodlights on the roofs and the gold's glow light the paving warm and pale, brightest
          // before the iwan and round the Saqqakhaneh, fading toward the camera (c5)
          float pool = 0.35 + 0.9 * exp(-max(vWq.z, 0.0) / 16.0) + 0.6 * exp(-length(vWq.xz - vec2(10.9, 19.0)) / 7.0);
          pool *= 0.85 + 0.3 * texture2D(tNoise, vWq.xz * 0.05).r;
          totalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(0.55, 0.45, 0.33) * pool * (1.0 - amt * 0.5);
        }`);
  };
  mat.customProgramCacheKey = () => 'irs-floor';
  refl.material = mat;
  refl.rotation.x = -Math.PI / 2; refl.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  refl.receiveShadow = true;
  const before = refl.onBeforeRender;
  let blank = false, drawn = -1e9; const seen = new Float64Array(16);
  refl.onBeforeRender = function (r, scene, camera) {
    if (refl.userData.mirror === false) { if (!blank) { blank = true; drawn = -1e9; const t = r.getRenderTarget(); r.setRenderTarget(rt); r.clear(); r.setRenderTarget(t); } return; } blank = false;   // seen from elsewhere: no second drawing of the scene
    // the picture in the paving is kept while the eye all but stands still (it is laid on with the matrix it was drawn
    // with, so it stays in place) and drawn again when the eye has moved, or eight times a second for birds and light
    const e = camera.matrixWorld.elements, now = performance.now(); let mv = 0; for (let i = 0; i < 12; i++) mv = Math.max(mv, Math.abs(e[i] - seen[i]) * 6); for (let i = 12; i < 15; i++) mv = Math.max(mv, Math.abs(e[i] - seen[i]));
    const p5 = camera.projectionMatrix.elements[5]; if (mv < 0.03 && p5 === seen[15] && now - drawn < 125) return; for (let i = 0; i < 15; i++) seen[i] = e[i]; seen[15] = p5; drawn = now;
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    before.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
  };
  return {
    mesh: refl,
    update() {
      renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) { rt.setSize(W, H); drawn = -1e9; }
    },
  };
}

// the part: the courtyard's paving from the arcade's face to behind the camera; the reflection leaves out the
// engine's sun glare (its sprites drawn first, renderOrder -9)
export function build(ctx) {
  const { U, marble } = shared(ctx);
  const F = floor(ctx.renderer, U, marble, { x0: -HALF, x1: HALF, z0: -1, z1: 64 }, (sc) => [...sc.children.filter((o) => o.isSprite && o.renderOrder === -9), ...(ctx.unmirrored || [])]);
  F.mesh.name = meta.id;
  F.mesh.userData.update = () => F.update();
  return F.mesh;
}
