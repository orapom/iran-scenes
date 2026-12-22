// The long pool: a real planar mirror (adapted from the Si-o-se-pol river) so the iwan, the tiled wings and the
// trees stand on their reflections as in every photo of the garden. The water is shallow and clear: near the camera you
// look down through it to the pale green-blue plaster floor; further off, at a glancing angle, it turns to mirror.
// Small rings spread round each fountain post. By night the floodlit facade and the lamps glow in it as long streaks.
import { Color, PlaneGeometry, Vector2, Vector3 } from 'three';
import { noiseTexture } from './tex.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'GolestanPool',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 },
    uHaze: { value: new Color() }, uHazeK: { value: 0.0018 }, uSunDir: { value: null }, uSunCol: { value: new Color() },
    uFloor: { value: new Color() }, uDeep: { value: new Color() }, uPosts: { value: new Vector2(6, -6) }, uHalf: { value: new Vector2(2.7, 30) }, uMid: { value: new Vector3() }, uShelf: { value: 0 }, uShelfCol: { value: new Color() },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise; uniform float uTime, uNight, uHazeK; uniform vec3 uHaze, uSunDir, uSunCol, uFloor, uDeep, uMid, uShelfCol; uniform float uShelf;
    uniform vec2 uPosts, uHalf;
    varying vec4 vUv; varying vec3 vW;
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      // a light breeze ruffle and the rings from the fountain posts (on the pool's middle line, every uPosts.x metres)
      vec4 a = texture2D(tNoise, p * vec2(0.11, 0.07) + vec2(uTime * 0.01, uTime * 0.014));
      vec4 b = texture2D(tNoise, p * 0.45 - vec2(uTime * 0.025, -uTime * 0.018));
      vec2 slope = ((a.ba - 0.5) * 0.35 + (b.gb - 0.5) * 0.25);
      float zz = p.y - uMid.z, k = (zz - uPosts.y) / uPosts.x, fk = fract(k + 0.5) - 0.5;
      vec2 d = vec2(p.x - uMid.x, fk * uPosts.x); float rr = length(d);
      float ring = sin(rr * 9.0 - uTime * 5.0) * exp(-rr * 0.9) * step(0.15, rr);
      slope += normalize(d + 1e-4) * ring * 0.35;
      float far = mix(1.0, 0.3, smoothstep(8.0, 70.0, dist));
      slope *= far;
      vec3 n = normalize(vec3(slope.x * 0.25, 1.0, slope.y * 0.25));
      vec4 uv = vUv; uv.xy += slope * vec2(0.012, 0.02) * uv.w;
      vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      refl = refl / (1.0 + 1.4 * max(refl - 0.45, 0.0));   // soften the brightest sky so it never blows out white
      float cosv = max(0.02, dot(n, v));
      float fres = 0.03 + 0.97 * pow(1.0 - cosv, 4.0);
      // the floor seen through ~0.5 m of clear water: pale where shallow and lit, darker toward the walls (they shade it)
      // a pale stone shelf a hand under the water runs all round (uShelf wide); inside it the deep turquoise channel
      float in_ = min(uHalf.x - abs(p.x - uMid.x), uHalf.y - abs(p.y - uMid.z)), lip = in_ - uShelf;
      float shelf = 1.0 - smoothstep(-0.015, 0.015, lip + slope.x * 0.03);
      float edge = (1.0 - shelf) * (1.0 - smoothstep(0.0, 0.35, lip));
      float caus = pow(texture2D(tNoise, p * 0.9 + slope * 2.0 + vec2(uTime * 0.02, 0.0)).g, 4.0) * 0.45;
      vec4 st = texture2D(tNoise, p * vec2(0.8, 0.31));
      vec3 floorC = uFloor * (0.82 + 0.3 * a.r) * (1.0 - 0.28 * edge) * (1.0 + caus * (1.0 - uNight));
      vec3 body = mix(floorC, uDeep, smoothstep(0.55, 1.0, 1.0 - cosv) * 0.8);
      vec3 shelfC = uShelfCol * (0.7 + 0.45 * st.g) * (1.0 + caus * 1.3 * (1.0 - uNight)) * (0.75 + 0.25 * smoothstep(0.0, 0.1, in_));
      float sj = abs(fract(p.y / 1.4) - 0.5); shelfC *= 1.0 - 0.25 * smoothstep(0.49, 0.5, sj);
      body = mix(body, shelfC, shelf * 0.92);
      // close by, the ruffled surface shows the pale floor more than the sky (as in the photos)
      float near = smoothstep(5.0, 30.0, dist);
      float lum = dot(refl, vec3(0.3, 0.59, 0.11));
      refl *= mix(min(1.0, 0.42 / max(lum, 1e-3)), 1.0, near);   // bright clouds overhead don't burn out the near water
      vec3 col = mix(body, refl, clamp(0.05 + fres * mix(mix(0.5, 0.85, uNight), 0.92, near), 0.0, 1.0));
      vec3 r = reflect(-v, n);
      float sg = min(pow(max(0.0, dot(r, uSunDir)), 900.0) * 0.8, 0.3);
      col += sg * uSunCol * (1.0 - uNight * 0.95);
      float hz = 1.0 - exp(-pow(uHazeK * dist, 2.0));
      col = mix(col, uHaze, clamp(hz, 0.0, 0.85));
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

// w x l pool, its middle at (cx, y, cz); fountain posts every `step` metres starting `first` metres from the middle
export const meta = {
  id: 'golestan-palace/water', name: { fa: 'آب حوض بلند', en: 'Water of the long pool' }, kind: 'water', place: 'golestan-palace', made: 'code',
  size: { w: 6, d: 60, h: 0.1 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 2 },
};
export function pool(renderer, noiseTex, sunDir, { w, l, cx, cz, y, step, first, shelf = 0 }, skip = () => []) {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const res = 0.36;
  const mesh = new Reflector(new PlaneGeometry(w, l), { shader, textureWidth: Math.max(256, Math.round(size.x * res)), textureHeight: Math.max(256, Math.round(size.y * res)), clipBias: 0.003, multisample: 2 });
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(cx, y, cz);
  const reflect = mesh.onBeforeRender;
  mesh.onBeforeRender = function (r, scene, camera) {
    const hidden = skip(scene).filter((o) => o.visible); for (const o of hidden) o.visible = false;
    reflect.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true;
  };
  const u = mesh.material.uniforms;
  u.tNoise.value = noiseTex; u.uSunDir.value = sunDir;
  u.uPosts.value.set(step, first); u.uHalf.value.set(w / 2, l / 2); u.uShelf.value = shelf; u.uMid.value.set(cx, y, cz);
  const rt = mesh.getRenderTarget();
  const C = { floorDay: new Color('#74bab8'), shelfDay: new Color('#a7a596'), shelfNight: new Color('#1d1a15'), floorNight: new Color('#0a1416'), deepDay: new Color('#34787c'), deepNight: new Color('#03070a') };
  return {
    mesh,
    update(t) {
      u.uTime.value = t;
      renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    },
    colors(night, haze, hazeK, sunCol) {
      u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol);
      u.uFloor.value.copy(C.floorDay).lerp(C.floorNight, night); u.uShelfCol.value.copy(C.shelfDay).lerp(C.shelfNight, night); u.uDeep.value.copy(C.deepDay).lerp(C.deepNight, night);
    },
  };
}
// alone: a mirror pool of the true size under an even sky
export function build({ renderer }) {
  const w = pool(renderer, noiseTexture(256), new Vector3(0.3, 0.8, 0.4).normalize(), { w: 6.04, l: 60, cx: 0, cz: 0, y: 0.05, step: 5, first: 27.5, shelf: 0.72 });
  w.mesh.userData.update = (t) => w.update(t); w.mesh.userData.applyColors = (col, night) => w.colors(night, new Color('#d6dde4').multiplyScalar(1 - 0.9 * night), 0.002, new Color('#fff0dc'));
  return w.mesh;
}
