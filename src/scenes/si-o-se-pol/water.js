// The Zayandeh river: a real planar mirror (the scene drawn again from below the water into a half-size target)
// read through slow ripples, so the arches stand on their own reflections as in every photo of the bridge. Over it:
// the murky olive-green of the river where it sees little sky, Fresnel, the sun's glitter, a little drift of foam,
// and the same haze as the land. By night the lit vaults glow in it as long wavering streaks.
import { Color, PlaneGeometry, Vector2 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'ZayandehWater',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 }, uSkyHi: { value: new Color() }, uSkyLo: { value: new Color() },
    uHaze: { value: new Color() }, uHazeK: { value: 0.0018 }, uSunDir: { value: null }, uSunCol: { value: new Color() }, uBody: { value: new Color() },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise; uniform float uTime, uNight, uHazeK; uniform vec3 uSkyHi, uSkyLo, uHaze, uSunDir, uSunCol, uBody;
    varying vec4 vUv; varying vec3 vW;
    float sn(vec2 p) { return texture2D(tNoise, p).a; }
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      // ripples: two wave trains drifting downstream plus a fine chop; flattened with distance
      float far = mix(1.0, 0.18, smoothstep(10.0, 220.0, dist));
      vec4 a = texture2D(tNoise, p * vec2(0.09, 0.22) + vec2(uTime * 0.012, uTime * 0.006));
      vec4 b = texture2D(tNoise, p * vec2(0.27, 0.17) - vec2(uTime * 0.017, -uTime * 0.01));
      vec4 c = texture2D(tNoise, p * 0.7 + vec2(uTime * 0.03, uTime * 0.021));
      vec2 slope = ((a.ba - 0.5) * 0.9 + (b.gb - 0.5) * 0.7 + (c.ga - 0.5) * 0.45) * far;
      vec3 n = normalize(vec3(slope.x * 0.22, 1.0, slope.y * 0.22));
      // the mirror image, pushed sideways by the ripples (more for nearby water, as a lens would)
      vec4 uv = vUv; uv.xy += slope * vec2(0.014, 0.022) * uv.w * mix(1.0, 0.35, smoothstep(5.0, 120.0, dist));
      vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      float cosv = max(0.02, dot(n, v));
      float fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
      // the murky river (olive brown-green), deeper and darker away from the bank; by night nearly black
      vec3 body = uBody * (0.85 + 0.3 * a.r);
      vec3 col = mix(body, refl, clamp(0.36 + fres * 0.64, 0.0, 1.0));
      // sun glitter on the ripple faces
      vec3 r = reflect(-v, n);
      float sg = pow(max(0.0, dot(r, uSunDir)), 420.0) * 9.0 + pow(max(0.0, dot(r, uSunDir)), 40.0) * 0.25;
      col += sg * uSunCol * (1.0 - uNight * 0.75) * far;
      // the faint drift of foam and dust lines on the surface
      float fl = smoothstep(0.72, 0.8, texture2D(tNoise, p * vec2(0.012, 0.05) + vec2(uTime * 0.004, 0.0)).g) * 0.06 * (1.0 - uNight);
      col = mix(col, vec3(0.75, 0.72, 0.62), fl);
      float hz = 1.0 - exp(-pow(uHazeK * dist, 2.0));
      col = mix(col, uHaze, clamp(hz, 0.0, 0.85));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function water(renderer, noiseTex, U, skip = () => []) {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const g = new PlaneGeometry(2400, 2400);
  const mesh = new Reflector(g, { shader, textureWidth: Math.max(256, Math.round(size.x * 0.4)), textureHeight: Math.max(256, Math.round(size.y * 0.4)), clipBias: 0.002, multisample: 2 });
  mesh.rotation.x = -Math.PI / 2;
  // the star field is drawn only once: in the mirror its points would cost as much again for a few faint dots
  const reflect = mesh.onBeforeRender;
  mesh.onBeforeRender = function (r, scene, camera) {
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    reflect.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
  };
  const u = mesh.material.uniforms;
  u.tNoise.value = noiseTex; u.uSunDir.value = U.sunDir;
  const rt = mesh.getRenderTarget(), body = { day: new Color('#57513a'), night: new Color('#05070a') };
  return {
    mesh,
    update(t) {
      u.uTime.value = t;
      renderer.getDrawingBufferSize(size);
      const w = Math.max(256, Math.round(size.x * 0.4)), h = Math.max(256, Math.round(size.y * 0.4));
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    },
    colors(col, night, haze, hazeK, sunCol) {
      u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol);
      u.uBody.value.copy(body.day).lerp(body.night, night);
    },
  };
}
