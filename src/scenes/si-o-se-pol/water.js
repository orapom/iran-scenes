// The Zayandeh river: a real planar mirror (the scene drawn again from below the water into a half-size target)
// read through slow ripples, so the arches stand on their own reflections as in every photo of the bridge. Over it:
// the clean blue of the river (sky-blue at the surface, a deeper blue-green body), Fresnel, the sun's glitter, a little
// clear water at the pier feet, and the same haze as the land. By night the lit vaults glow in it as long wavering streaks.
import { Color, PlaneGeometry, Vector2 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { APRON_OUT, LENGTH, W, WEIR } from './kit.js';

const shader = {
  name: 'ZayandehWater',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 }, uSkyHi: { value: new Color() }, uSkyLo: { value: new Color() },
    uHaze: { value: new Color() }, uHazeK: { value: 0.0018 }, uSunDir: { value: null }, uSunCol: { value: new Color() }, uBody: { value: new Color() }, uToBridge: { value: null },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise; uniform float uTime, uNight, uHazeK; uniform vec3 uSkyHi, uSkyLo, uHaze, uSunDir, uSunCol, uBody; uniform mat4 uToBridge;
    varying vec4 vUv; varying vec3 vW;
    float sn(vec2 p) { return texture2D(tNoise, p).a; }
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      // ripples: two wave trains drifting downstream plus a fine chop; flattened with distance
      float far = mix(1.0, 0.18, smoothstep(10.0, 220.0, dist));
      vec3 lb = (uToBridge * vec4(vW, 1.0)).xyz;   // in the bridge's frame: lb.z > 0 upstream of the face
      if (lb.z < ${(-W - WEIR).toFixed(2)}) discard;   // beyond the edge of the apron the river lies lower (weir.js)
      // calm, shallow water: a slow swell that barely moves the image, a fine chop in several directions
      vec4 a = texture2D(tNoise, p * vec2(0.05, 0.11) + vec2(uTime * 0.008, uTime * 0.004));
      vec4 b = texture2D(tNoise, p * vec2(0.43, 0.31) - vec2(uTime * 0.017, -uTime * 0.01));
      vec4 c = texture2D(tNoise, p.yx * 1.3 + vec2(uTime * 0.03, uTime * 0.021));
      vec4 e = texture2D(tNoise, p * 2.9 - vec2(uTime * 0.05, uTime * 0.02));
      float calm = 0.55 + 0.9 * smoothstep(0.35, 0.75, a.r);        // patches of glassy water and of fine ruffle
      vec2 slope = ((a.ba - 0.5) * 0.3 + (b.gb - 0.5) * 0.45 * calm + (c.ga - 0.5) * 0.45 * calm + (e.ba - 0.5) * 0.3 * calm) * far;
      vec3 n = normalize(vec3(slope.x * 0.22, 1.0, slope.y * 0.22));
      // the mirror image, pushed sideways by the ripples (more for nearby water, as a lens would)
      vec4 uv = vUv; vec2 off = slope * vec2(0.0055, 0.009) * uv.w * mix(1.0, 0.4, smoothstep(5.0, 120.0, dist));
      uv.xy += off;
      // a soft, broken image: two taps a little apart
      vec3 refl = 0.5 * (texture2DProj(tDiffuse, uv).rgb + texture2DProj(tDiffuse, uv + vec4(off.yx * vec2(0.6, -0.4) + vec2(0.0, 0.004 * uv.w), 0.0, 0.0)).rgb);
      refl *= vec3(0.84, 0.9, 0.96);                             // a reflection is a little darker than the thing, with a faint blue cast
      float cosv = max(0.02, dot(n, v));
      float fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
      // the clean river: a blue-green body, lighter and a little bluer close by where the sky shows in it,
      // deeper with distance; by night nearly black
      float near = 1.0 - smoothstep(6.0, 90.0, dist);
      vec3 body = uBody * (0.9 + 0.2 * a.r) * mix(vec3(1.0), vec3(1.12, 1.18, 1.22), near);
      body = mix(body, uSkyLo * vec3(0.55, 0.68, 0.82), 0.35 * near * (1.0 - uNight));
      // The submerged paving reads through the blue surface nearest the bridge; the reflected sky veils it at distance.
      const float apron = ${APRON_OUT.toFixed(2)};
      float shallow = (1.0 - smoothstep(apron - 0.18, apron + 0.42, lb.z)) * step(0.0, lb.z)
                    * step(lb.x, 0.0) * step(-${LENGTH.toFixed(1)}, lb.x);
      vec2 paving = lb.xz / vec2(0.78, 0.57);
      paving.x += 0.5 * mod(floor(paving.y), 2.0);
      paving += 0.045 * (texture2D(tNoise, lb.xz * 3.5).rg - 0.5);
      vec2 joints = abs(fract(paving) - 0.5);
      float blocks = 1.0 - smoothstep(0.42, 0.49, max(joints.x, joints.y));
      float stone = mix(0.93, 1.1, mix(0.5, blocks, 1.0 - smoothstep(0.06, 0.45, length(fwidth(paving)))));
      body = mix(body, uBody * vec3(1.53, 1.61, 1.49) * (0.92 + 0.16 * b.r) * stone, shallow * 0.68 * (1.0 - uNight));
      vec3 col = mix(body, refl, clamp(0.22 + fres * 0.7 - 0.1 * shallow, 0.0, 1.0));
      // sun glitter on the ripple faces
      vec3 r = reflect(-v, n);
      float sg = pow(max(0.0, dot(r, uSunDir)), 420.0) * 9.0 + pow(max(0.0, dot(r, uSunDir)), 40.0) * 0.25;
      col += sg * uSunCol * (1.0 - uNight * 0.75) * far;
      float hz = 1.0 - exp(-pow(uHazeK * dist, 2.0));
      col = mix(col, uHaze, clamp(hz, 0.0, 0.85));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function water(renderer, noiseTex, U, skip = () => [], toBridge = null) {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const g = new PlaneGeometry(2400, 2400);
  const mesh = new Reflector(g, { shader, textureWidth: Math.max(256, Math.round(size.x * 0.3)), textureHeight: Math.max(256, Math.round(size.y * 0.3)), clipBias: 0.002, multisample: 2 });
  mesh.rotation.x = -Math.PI / 2;
  // the star field is drawn only once: in the mirror its points would cost as much again for a few faint dots
  const reflect = mesh.onBeforeRender;
  mesh.onBeforeRender = function (r, scene, camera) {
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    if (U.uCheap) U.uCheap.value = 1;
    reflect.call(this, r, scene, camera);
    if (U.uCheap) U.uCheap.value = 0;
    for (const o of hidden) o.visible = true;
  };
  const u = mesh.material.uniforms;
  u.tNoise.value = noiseTex; u.uSunDir.value = U.sunDir; u.uToBridge.value = toBridge;
  const rt = mesh.getRenderTarget(), body = { day: new Color('#2f6a86'), night: new Color('#03070d') };
  return {
    mesh,
    update(t) {
      u.uTime.value = t;
      renderer.getDrawingBufferSize(size);
      const w = Math.max(256, Math.round(size.x * 0.3)), h = Math.max(256, Math.round(size.y * 0.3));
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    },
    colors(col, night, haze, hazeK, sunCol) {
      u.uSkyLo.value.copy(col.sky3); u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol);
      u.uBody.value.copy(body.day).lerp(body.night, night);
    },
  };
}
