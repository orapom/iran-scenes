// The courtyards' paving: polished white marble (the heat-reflecting stone the precinct is laid with), in 1.2 m slabs
// with fine grey joints, darker grey bands on a 7.2 m grid running to the walls (day02, marb01-marb03) and, in the
// south plaza, large eight-pointed stars inlaid in maroon and grey (night04). The marble mirrors what stands on it:
// a planar reflection blended into the lit material, soft and faint by day, strong and glassy by night when the
// lamps and the floodlit front lie doubled in it (night01-night06). Pools of light under each lamp column at night.
import { MeshStandardMaterial, PlaneGeometry, Vector2, Vector3 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { YARD, LAMPS, OTT } from './plan.js';

export const meta = {
  id: 'prophets-mosque/floor', name: { fa: 'سنگ‌فرش مرمر صحن', en: 'The marble paving' }, kind: 'material', place: 'prophets-mosque', made: 'code',
  size: { w: 700, d: 650, h: 0 }, sources: ['places/prophets-mosque/NOTES.md#floor'], budget: { tris: 2 },
};

export function floor(renderer, U, skip = () => []) {
  const size = renderer.getDrawingBufferSize(new Vector2()), res = 0.3;
  const w = YARD.x1 - YARD.x0, l = YARD.z1 - YARD.z0;
  const refl = new Reflector(new PlaneGeometry(w, l), { textureWidth: 512, textureHeight: 512, clipBias: 0.002, multisample: 0 });
  const tm = refl.material.uniforms.textureMatrix.value, rt = refl.getRenderTarget();
  refl.material.dispose();
  const lamps = LAMPS.map(([x, z]) => new Vector3(x, z, 0));
  const mat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { tRefl: { value: rt.texture }, uTM: { value: tm }, uNight: U.uNight, uLamp: U.uLamp, tNoise: { value: U.noise }, uLamps: { value: lamps } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uTM; varying vec4 vRUv; varying vec3 vWq;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvRUv = uTM * vec4(position, 1.0); vWq = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tRefl, tNoise; uniform float uNight, uLamp; uniform vec3 uLamps[${lamps.length}];
      varying vec4 vRUv; varying vec3 vWq; float gR;
      float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float star8(vec2 p, float r){ // an eight-pointed star: two squares, one turned 45 degrees
        vec2 a = abs(p); vec2 b = abs(vec2(p.x + p.y, p.x - p.y)) * 0.7071;
        return step(max(a.x, a.y), r) + step(max(b.x, b.y), r) > 0.5 ? 1.0 : 0.0; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      {
        vec2 p = vWq.xz;
        // slabs and their joints
        vec2 s = p / 1.2; vec2 sf = abs(fract(s) - 0.5); float joint = smoothstep(0.497, 0.4995, max(sf.x, sf.y));
        float tone = h21(floor(s)) * 0.06;
        float n1 = texture2D(tNoise, p * 0.06).r, n2 = texture2D(tNoise, p * 0.31 + 0.2).g;
        float vein = smoothstep(0.035, 0.0, abs(sin((p.x * 0.8 + p.y * 0.35) + n1 * 9.0 + n2 * 3.0)) * 0.3) * 0.08;
        vec3 c = vec3(0.68, 0.675, 0.66) * (0.96 + tone) - vein;
        c *= 1.0 - joint * 0.34;
        // the grey bands every 7.2 m
        vec2 g = abs(fract(p / 7.2 + 0.5) - 0.5) * 7.2; float band = step(min(g.x, g.y), 0.09);
        c = mix(c, vec3(0.50, 0.50, 0.51) * (0.9 + 0.2 * n2), band);
        // maroon stars in the south plaza (night04), one in every other 7.2 m square
        vec2 cell = floor(p / 14.4); vec2 lp = p - (cell + 0.5) * 14.4;
        float inPlaza = step(OTTX0, p.x) * step(p.x, OTTX1) * step(OTTZS + 6.0, p.y) * step(p.y, OTTZS + 38.0);
        float st = star8(lp, 1.7) * inPlaza, st2 = star8(lp, 1.4) * inPlaza;
        c = mix(c, vec3(0.45, 0.45, 0.46), st); c = mix(c, vec3(0.30, 0.12, 0.10), st2);
        diffuseColor.rgb = c;
        gR = 0.12 + 0.12 * n2 + joint * 0.4 + band * 0.08;
      }`.replace('OTTX0', OTT.x0.toFixed(1)).replace('OTTX1', OTT.x1.toFixed(1)).replaceAll('OTTZS', OTT.zS.toFixed(1)))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        vec3 V = normalize(cameraPosition - vWq);
        float fres = 0.04 + 0.96 * pow(1.0 - clamp(V.y, 0.0, 1.0), 5.0);
        vec4 nz = texture2D(tNoise, vWq.xz * 0.4);
        vec4 ruv = vRUv; ruv.xy += (nz.rg - 0.5) * 0.004 * ruv.w;
        vec3 rc = texture2DProj(tRefl, ruv).rgb;
        vec4 r2 = ruv; r2.y += 0.006 * ruv.w; vec4 r3 = ruv; r3.y -= 0.004 * ruv.w;
        rc = (rc * 2.0 + texture2DProj(tRefl, r2).rgb + texture2DProj(tRefl, r3).rgb) * 0.25;
        float wet = smoothstep(0.5, 0.7, texture2D(tNoise, vWq.xz * 0.008 + 0.3).g * 0.7 + nz.b * 0.3);
        float k = mix(0.3, 0.85, uNight) * mix(0.55, 1.0, wet) * (1.0 - smoothstep(0.25, 0.5, gR));
        float amt = clamp(k * (0.3 + fres), 0.0, 0.92);
        diffuseColor.rgb *= 1.0 - amt * 0.55;
        totalEmissiveRadiance += rc * amt;
        // night: pools of warm light under the lamp columns and the floodlit front's spill
        float pool = 0.0;
        for (int i = 0; i < ${lamps.length}; i++) { vec2 d = vWq.xz - uLamps[i].xy; pool += exp(-dot(d, d) / 90.0); }
        pool += 0.7 * exp(-max(vWq.z - ${OTT.zS.toFixed(1)}, 0.0) / 14.0) * step(${(OTT.x0 - 6).toFixed(1)}, vWq.x) * step(vWq.x, ${(OTT.x1 + 6).toFixed(1)});
        pool += 0.25;
        totalEmissiveRadiance += uLamp * diffuseColor.rgb * vec3(0.62, 0.55, 0.46) * pool * (1.0 - amt * 0.4);
      }`);
  };
  mat.customProgramCacheKey = () => 'pm-floor';
  refl.material = mat;
  refl.rotation.x = -Math.PI / 2; refl.position.set((YARD.x0 + YARD.x1) / 2, 0, (YARD.z0 + YARD.z1) / 2);
  refl.receiveShadow = true;
  const before = refl.onBeforeRender;
  refl.onBeforeRender = function (r, scene, camera) {
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    before.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
  };
  return {
    mesh: refl,
    update() {
      renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    },
  };
}

// alone: a 120 m square of the paving with its reflection
import { partU, partRoot } from './surface.js';
export function build(ctx) { const U = partU(); return partRoot(U, floor(ctx.renderer, U).mesh); }
