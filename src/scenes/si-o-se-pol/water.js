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
      // calm, shallow water: a slow swell that barely moves the image, a fine chop in several directions
      vec4 a = texture2D(tNoise, p * vec2(0.05, 0.11) + vec2(uTime * 0.008, uTime * 0.004));
      vec4 b = texture2D(tNoise, p * vec2(0.43, 0.31) - vec2(uTime * 0.017, -uTime * 0.01));
      vec4 c = texture2D(tNoise, p.yx * 1.3 + vec2(uTime * 0.03, uTime * 0.021));
      vec4 e = texture2D(tNoise, p * 2.9 - vec2(uTime * 0.05, uTime * 0.02));
      float calm = 0.55 + 0.9 * smoothstep(0.35, 0.75, a.r);        // patches of glassy water and of fine ruffle
      vec2 slope = ((a.ba - 0.5) * 0.3 + (b.gb - 0.5) * 0.45 * calm + (c.ga - 0.5) * 0.45 * calm + (e.ba - 0.5) * 0.3 * calm) * far;
      vec3 n = normalize(vec3(slope.x * 0.22, 1.0, slope.y * 0.22));
      // the mirror image, pushed sideways by the ripples (more for nearby water, as a lens would)
      vec4 uv = vUv; vec2 off = slope * vec2(0.008, 0.013) * uv.w * mix(1.0, 0.4, smoothstep(5.0, 120.0, dist));
      uv.xy += off;
      // a soft, broken image: two taps a little apart
      vec3 refl = 0.5 * (texture2DProj(tDiffuse, uv).rgb + texture2DProj(tDiffuse, uv + vec4(off.yx * vec2(0.6, -0.4) + vec2(0.0, 0.004 * uv.w), 0.0, 0.0)).rgb);
      refl *= vec3(0.86, 0.9, 0.74);                             // seen through olive water
      float cosv = max(0.02, dot(n, v));
      float fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
      // the murky river (olive brown-green), deeper and darker away from the bank; by night nearly black
      vec3 body = uBody * (0.85 + 0.3 * a.r);
      // silt and the stone footings showing through in the shallows along the bridge
      float shallow = (1.0 - smoothstep(0.5, 9.0, abs(lb.z - 1.0))) * step(lb.x, 2.0) * step(-300.0, lb.x);
      body = mix(body, uBody * vec3(1.25, 1.12, 0.85) * (0.8 + 0.4 * b.r), shallow * (1.0 - uNight));
      vec3 col = mix(body, refl, clamp(0.3 + fres * 0.55 - 0.15 * shallow, 0.0, 1.0));
      // sun glitter on the ripple faces
      vec3 r = reflect(-v, n);
      float sg = pow(max(0.0, dot(r, uSunDir)), 420.0) * 9.0 + pow(max(0.0, dot(r, uSunDir)), 40.0) * 0.25;
      col += sg * uSunCol * (1.0 - uNight * 0.75) * far;
      // the faint drift of foam and dust lines on the surface
      float fl = smoothstep(0.72, 0.8, texture2D(tNoise, p * vec2(0.012, 0.05) + vec2(uTime * 0.004, 0.0)).g) * 0.06 * (1.0 - uNight);
      col = mix(col, vec3(0.75, 0.72, 0.62), fl);
      // floating bits: leaves, foam flecks, a little litter, mostly near the bridge where the current slows
      vec2 dq = p * 1.7 + vec2(uTime * 0.02, 0.0); vec2 di = floor(dq);
      float dh = fract(sin(dot(di, vec2(12.9898, 78.233))) * 43758.5453);
      float deb = step(0.985 - 0.02 * shallow, dh) * (1.0 - smoothstep(0.04, 0.08, length(fract(dq) - 0.5 - (dh - 0.5) * 0.4))) * (1.0 - smoothstep(20.0, 60.0, dist));
      col = mix(col, mix(vec3(0.5, 0.48, 0.4), vec3(0.3, 0.25, 0.15), step(0.993, dh)), deb * 0.8 * (1.0 - uNight * 0.9));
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
  const rt = mesh.getRenderTarget(), body = { day: new Color('#5f5d3c'), night: new Color('#05070a') };
  return {
    mesh,
    update(t) {
      u.uTime.value = t;
      renderer.getDrawingBufferSize(size);
      const w = Math.max(256, Math.round(size.x * 0.3)), h = Math.max(256, Math.round(size.y * 0.3));
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    },
    colors(col, night, haze, hazeK, sunCol) {
      u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol);
      u.uBody.value.copy(body.day).lerp(body.night, night);
    },
  };
}
