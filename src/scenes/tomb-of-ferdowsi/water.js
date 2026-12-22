// The long pool before the tomb: a real planar mirror (adapted from the Golestan Palace pool) so the monument and the
// trees stand on their reflections as in every photo along the axis. The water is shallow over a pale green plaster
// floor: near the camera you look down through it (olive green by day), further off at a glancing angle it turns to
// mirror. Small rings lap round each of the fountain posts. By night
// the floodlit tomb lies doubled in the dark water with the lamps.
import { Color, PlaneGeometry, Vector2, Vector3 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

const shader = {
  name: 'FerdowsiPool',
  uniforms: {
    color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null },
    tNoise: { value: null }, uTime: { value: 0 }, uNight: { value: 0 },
    uHaze: { value: new Color() }, uHazeK: { value: 0.0018 }, uSunDir: { value: null }, uSunCol: { value: new Color() },
    uFloor: { value: new Color() }, uDeep: { value: new Color() }, uPosts: { value: new Vector2(6, -6) }, uCols: { value: new Vector2(3, 3) }, uHalf: { value: new Vector2(2.7, 30) }, uMid: { value: new Vector3() }, uCut: { value: 0 },
  },
  vertexShader: /* glsl */`
    uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vW;
    void main() { vUv = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse, tNoise; uniform float uTime, uNight, uHazeK; uniform vec3 uHaze, uSunDir, uSunCol, uFloor, uDeep, uMid;
    uniform vec2 uPosts, uHalf, uCols; uniform float uCut;
    varying vec4 vUv; varying vec3 vW;
    void main() {
      vec3 toC = cameraPosition - vW; float dist = length(toC); vec3 v = toC / dist;
      vec2 p = vW.xz;
      if (uCut > 0.0 && abs(p.x - uMid.x) + abs(p.y - uMid.z) > uHalf.x + uHalf.y - uCut) discard;   // a basin with its corners cut off
      // a light breeze ruffle and the rings from the fountain posts (a staggered grid: rows every uPosts.x metres, posts every uCols.x across)
      vec4 a = texture2D(tNoise, p * vec2(0.11, 0.07) + vec2(uTime * 0.01, uTime * 0.014));
      vec4 b = texture2D(tNoise, p * 0.45 - vec2(uTime * 0.025, -uTime * 0.018));
      vec2 slope = ((a.ba - 0.5) * 0.35 + (b.gb - 0.5) * 0.25);
      // three clusters along the pool (uPosts: the spacing of their middles along z, the first one's z), each a post in
      // the middle and eight round it at uCols.x metres
      float ci = clamp(floor((p.y - uPosts.y) / uPosts.x + 0.5), 0.0, 2.0);
      vec2 q = p - vec2(uMid.x, uPosts.y + ci * uPosts.x);
      float qa = floor(atan(q.y, q.x) / 0.7853982 + 0.5) * 0.7853982;
      vec2 d = length(q) < uCols.x * 0.5 ? q : q - vec2(cos(qa), sin(qa)) * uCols.x; float rr = length(d);
      float ring = sin(rr * 11.0 - uTime * 3.0) * exp(-rr * 1.6) * step(0.12, rr) * uCols.y;
      slope += normalize(d + 1e-4) * ring * 0.12;
      float far = mix(1.0, 0.3, smoothstep(8.0, 70.0, dist));
      slope *= far;
      vec3 n = normalize(vec3(slope.x * 0.25, 1.0, slope.y * 0.25));
      vec4 uv = vUv; uv.xy += slope * vec2(0.012, 0.02) * uv.w;
      vec3 refl = texture2DProj(tDiffuse, uv).rgb;
      refl = refl / (1.0 + 1.4 * max(refl - 0.45, 0.0));   // soften the brightest sky so it never blows out white
      float cosv = max(0.02, dot(n, v));
      float fres = 0.03 + 0.97 * pow(1.0 - cosv, 4.0);
      // the floor seen through ~0.5 m of clear water: pale where shallow and lit, darker toward the walls (they shade it)
      float edge = max(smoothstep(uHalf.x - 2.5, uHalf.x, abs(p.x - uMid.x)), smoothstep(uHalf.y - 2.0, uHalf.y, abs(p.y - uMid.z)));
      float caus = pow(texture2D(tNoise, p * 0.9 + slope * 2.0 + vec2(uTime * 0.02, 0.0)).g, 4.0) * 0.45;
      vec3 floorC = uFloor * (0.75 + 0.3 * a.r) * (1.0 - 0.55 * edge) * (1.0 + caus * (1.0 - uNight));
      vec3 body = mix(floorC, uDeep, smoothstep(0.25, 0.9, 1.0 - cosv));
      // close by, the ruffled surface shows the pale floor more than the sky (as in the photos)
      float near = smoothstep(4.0, 16.0, dist);
      float lum = dot(refl, vec3(0.3, 0.59, 0.11));
      refl *= mix(min(1.0, 0.42 / max(lum, 1e-3)), 1.0, near);   // bright clouds overhead don't burn out the near water
      vec3 col = mix(body, refl, clamp(0.16 + fres * mix(0.65, 0.95, near), 0.0, 1.0));
      col *= 1.0 - 0.18 * edge;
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

// w x l pool, its middle at (cx, y, cz); three clusters of fountain posts, `step` metres apart from z = `first`, each eight posts `ring` metres round one (ring 0: none)
export function pool(renderer, noiseTex, sunDir, { w, l, cx, cz, y, step = 10, first = 0, ring = 0, cut = 0, phase = 0, floor = '#9fb49a', deep = '#3f5a4a', res: resK = 0.36 }, skip = () => [], mirrorOnly = () => []) {
  const size = renderer.getDrawingBufferSize(new Vector2());
  const res = resK;
  const mesh = new Reflector(new PlaneGeometry(w, l), { shader, textureWidth: Math.max(256, Math.round(size.x * res)), textureHeight: Math.max(256, Math.round(size.y * res)), clipBias: 0.003, multisample: 2 });
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(cx, y, cz);
  const reflect = mesh.onBeforeRender;
  let n = 0, drawn = 0;
  mesh.onBeforeRender = function (r, scene, camera) {
    // the two mirrors take turns, one a frame (after the first few): the ruffled water hides a frame's lag
    if (++drawn > 6 && n % 2 !== phase) return;
    // skip: hidden in the mirror; mirrorOnly: stand-ins drawn only in it (a lighter copy of something the mirror blurs)
    const hidden = skip(scene).filter((o) => o.visible), shown = mirrorOnly().filter((o) => !o.visible);
    for (const o of hidden) o.visible = false; for (const o of shown) o.visible = true;
    reflect.call(this, r, scene, camera);
    for (const o of hidden) o.visible = true; for (const o of shown) o.visible = false;
  };
  const u = mesh.material.uniforms;
  u.tNoise.value = noiseTex; u.uSunDir.value = sunDir;
  u.uPosts.value.set(step, first); u.uCols.value.set(ring || 1, ring ? 1 : 0); u.uHalf.value.set(w / 2, l / 2); u.uMid.value.set(cx, y, cz); u.uCut.value = cut;
  const rt = mesh.getRenderTarget();
  const C = { floorDay: new Color(floor), floorNight: new Color('#0a1012'), deepDay: new Color(deep), deepNight: new Color('#030507') };
  return {
    mesh,
    update(t) {
      n++; u.uTime.value = t;
      renderer.getDrawingBufferSize(size);
      const W = Math.max(256, Math.round(size.x * res)), H = Math.max(256, Math.round(size.y * res));
      if (rt.width !== W || rt.height !== H) rt.setSize(W, H);
    },
    colors(night, haze, hazeK, sunCol) {
      u.uNight.value = night; u.uHaze.value.copy(haze); u.uHazeK.value = hazeK; u.uSunCol.value.copy(sunCol);
      u.uFloor.value.copy(C.floorDay).lerp(C.floorNight, night); u.uDeep.value.copy(C.deepDay).lerp(C.deepNight, night);
    },
  };
}
