// The spring-fed pond: a real planar mirror (adapted from the Golestan pool, after the Si-o-se-pol river) so the
// cliff, the arches and the plane trees stand doubled in it as in every photo from this shore. Clear green water over
// a weedy bed: close to the camera you look down into it, further off it turns to mirror. A slow breeze ruffles it in
// patches (calm streaks stay glassy). By night the lit iwans and the lamps lie in it as long broken streaks.
import { Color, PlaneGeometry, Vector2 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'TaqPond',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 },
    uHaze: { value: new Color() }, uHazeK: { value: 0.002 }, uSunDir: { value: null }, uSunCol: { value: new Color() },
    uFloor: { value: new Color() }, uDeep: { value: new Color() },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise; uniform float uTime, uNight, uHazeK; uniform vec3 uHaze, uSunDir, uSunCol, uFloor, uDeep;
    varying vec4 vUv; varying vec3 vW;
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      // breeze: patches of ruffle drifting across, glassy streaks between them
      float patchy = smoothstep(0.35, 0.7, texture2D(tNoise, p * 0.006 + vec2(uTime * 0.004, uTime * 0.002)).r);
      vec4 a = texture2D(tNoise, p * vec2(0.05, 0.12) + vec2(uTime * 0.008, uTime * 0.02));
      vec4 b = texture2D(tNoise, p * vec2(0.22, 0.5) - vec2(uTime * 0.03, -uTime * 0.05));
      vec2 slope = (a.ba - 0.5) * 0.25 + (b.gb - 0.5) * 0.3 * (0.35 + patchy);
      slope *= mix(1.0, 0.45, smoothstep(10.0, 70.0, dist));
      vec3 n = normalize(vec3(slope.x * 0.22, 1.0, slope.y * 0.22));
      vec4 uv = vUv; uv.xy += slope * vec2(0.01, 0.035) * uv.w;
      uv.y += (b.r - 0.5) * 0.2 * uNight * smoothstep(8.0, 30.0, dist) * uv.w;   // the lights break into long streaks
      vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      float cosv = max(0.02, dot(n, v));
      float fres = 0.04 + 0.96 * pow(1.0 - cosv, 5.0);
      // the bed through the water: green weed patches, darker deep
      float weed = texture2D(tNoise, p * 0.05).g;
      vec3 bed = uFloor * (0.6 + 0.6 * weed) * (1.0 - 0.35 * a.r);
      vec3 body = mix(bed, uDeep, smoothstep(0.2, 0.85, 1.0 - cosv));
      vec3 col = mix(body, refl * mix(vec3(0.70, 0.79, 0.76), vec3(0.86, 0.93, 0.93), uNight), clamp(0.24 + fres * 0.72, 0.0, 0.93));
      vec3 r = reflect(-v, n);
      col += min(pow(max(0.0, dot(r, uSunDir)), 600.0), 0.25) * uSunCol * (1.0 - uNight);
      float hz = 1.0 - exp(-pow(uHazeK * dist, 2.0));
      col = mix(col, uHaze, clamp(hz, 0.0, 0.8));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function pond(renderer, noiseTex, sunDir, { x0, x1, z0, z1, y }, skip = () => [], swap = [[], []]) {
  const size = renderer.getDrawingBufferSize(new Vector2()), res = 0.32;
  const w = x1 - x0, l = z1 - z0;
  const mesh = new Reflector(new PlaneGeometry(w, l), { shader, textureWidth: Math.max(256, Math.round(size.x * res)), textureHeight: Math.max(256, Math.round(size.y * res)), clipBias: 0.002, multisample: 0 });
  mesh.rotation.x = -Math.PI / 2; mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  const reflect = mesh.onBeforeRender;
  mesh.onBeforeRender = function (r, scene, camera) {
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    for (const o of swap[0]) o.visible = false; for (const o of swap[1]) o.visible = true;
    reflect.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
    for (const o of swap[0]) o.visible = true; for (const o of swap[1]) o.visible = false;
  };
  const u = mesh.material.uniforms; u.tNoise.value = noiseTex; u.uSunDir.value = sunDir;
  const rt = mesh.getRenderTarget();
  const C = { floorDay: new Color('#4c6a5c'), floorNight: new Color('#05090a'), deepDay: new Color('#2a4a48'), deepNight: new Color('#020507') };
  return {
    mesh,
    update(t) {
      u.uTime.value = t; renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    },
    colors(night, haze, hazeK, sunCol) {
      u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol);
      u.uFloor.value.copy(C.floorDay).lerp(C.floorNight, night); u.uDeep.value.copy(C.deepDay).lerp(C.deepNight, night);
    },
  };
}
