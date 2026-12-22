// The snow-melt stream: a ribbon laid along the river's path a little below the banks. It mirrors what really stands above
// it (the scene drawn from below the water plane into a texture by the scene: the far bank's turf, the brown hills,
// the cone and the sky), broken up by soft ripples near us and calm and glassy farther off, over a clear, pebbly bed.
import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, Color, UniformsLib, UniformsUtils, DoubleSide, Matrix4 } from 'three';
import { U } from './shade.js';

export function riverMesh(L, tex) {
  const { pts, w } = L.river, pos = [], flow = [], idx = [];
  let along = 0, n = 0, lsum = 0, lw = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    if (i > 0) along += p.distanceTo(o);
    if (p.y > 8 || p.length() > 235) continue; // only in front of the camera
    const tx = q.x - o.x, tz = q.y - o.y, tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
    const half = w[i] * 0.5 + 0.55 * Math.max(0.25, 1 - p.length() / 260), level = L.land(p.x, p.y) + 0.3;
    pos.push(p.x - nx * half, level, p.y - nz * half, p.x + nx * half, level, p.y + nz * half);
    flow.push(along, -1, along, 1);
    if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const wk = 1 / (1 + p.length() / 60); lsum += level * wk; lw += wk; // the mirror plane: the level of the nearer reaches
    n++;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aFlow', new Float32BufferAttribute(flow, 2));
  g.setIndex(idx);
  const m = new ShaderMaterial({
    fog: true, side: DoubleSide,
    uniforms: UniformsUtils.merge([UniformsLib.fog, { uSkyHi: { value: new Color() }, uSkyLo: { value: new Color() }, uGlow: { value: new Color() }, uDetail: { value: tex.detail },
      uRefl: { value: null }, uReflM: { value: new Matrix4() }, uHasRefl: { value: 0 } }]),
    vertexShader: /* glsl */`
      attribute vec2 aFlow; varying vec2 vFlow; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() { vFlow = aFlow; vW = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSkyHi, uSkyLo, uGlow, uSunSeen; uniform sampler2D uDetail, uRefl; uniform mat4 uReflM; uniform float uHasRefl;
      uniform float uTime, uNight, uHazeK; uniform vec3 uHaze;
      varying vec2 vFlow; varying vec3 vW;
      #include <fog_pars_fragment>
      void main() {
        vec2 wp = vW.xz;
        float dist = length(vW.xz - cameraPosition.xz);
        // ripples: broad swells drifting downstream plus a finer chop. Their strength falls off smoothly with distance
        // (beyond ~60 m a ripple is smaller than a pixel: the water there reads as a calm mirror, not as glitter)
        vec2 fl = vec2(vFlow.x, vFlow.y * 4.0);
        vec4 a = texture2D(uDetail, fl * vec2(0.03, 0.04) - vec2(uTime * 0.07, 0.0));
        vec4 b = texture2D(uDetail, wp * 0.16 + vec2(-uTime * 0.04, uTime * 0.025));
        float near = 1.0 / (1.0 + dist / 48.0);
        float k = near * near;
        vec2 slope = vec2((a.a - 0.5) * 0.5 + (b.r - 0.5) * 0.35 * k, (a.g - 0.5) * 0.4 + (b.a - 0.5) * 0.35 * k) * (0.035 + 0.4 * k);
        vec3 n = normalize(vec3(slope.x, 1.0, slope.y));
        vec3 v = normalize(vW - cameraPosition);
        vec3 rf = reflect(v, n);
        float fres = 0.02 + 0.98 * pow(1.0 - max(0.0, -dot(v, n)), 5.0);
        fres = max(fres, 0.42 * smoothstep(12.0, 90.0, dist));   // seen so flat, far water is nearly all mirror
        // what the water mirrors: the scene above it, nudged by the ripples
        vec3 sky = mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.35, rf.y)) * 0.9;
        vec3 refl = sky;
        if (uHasRefl > 0.5) {
          vec4 cp = uReflM * vec4(vW, 1.0);
          vec2 uv = cp.xy / cp.w * 0.5 + 0.5 + vec2(slope.x * 0.2, -slope.y * 0.8);
          refl = texture2D(uRefl, clamp(uv, vec2(0.001), vec2(0.999))).rgb;
          refl = mix(refl, sky, step(1.0, max(abs(cp.x / cp.w), abs(cp.y / cp.w))));   // out of the mirror's view: the sky
          refl = mix(refl, sky * vec3(0.8, 0.92, 1.08), 0.22 * (1.0 - 0.6 * uNight));           // every ripple also catches the blue overhead
        }
        // clear snow-melt water: grey-green pebbles showing through near the banks, darker in the middle of the channel
        float mid = 1.0 - abs(vFlow.y);
        vec3 bedC = mix(vec3(0.17, 0.17, 0.13), vec3(0.04, 0.07, 0.065), smoothstep(0.1, 0.7, mid)) * (0.8 + 0.4 * texture2D(uDetail, wp * 0.7).r);
        vec3 deep = mix(bedC, vec3(0.006, 0.009, 0.018), uNight);
        vec3 c = mix(deep, refl * 0.92, clamp(fres, 0.0, 1.0));
        c += vec3(0.035, 0.05, 0.075) * uNight * fres;              // the night sky's own glow lies on the water
        // white riffles where the current breaks over stones (only near enough to see)
        // and long broken streaks of light on the running water between
        vec4 f1 = texture2D(uDetail, vec2(vFlow.x * 0.09 - uTime * 0.16, vFlow.y * 0.55)), f2 = texture2D(uDetail, vec2(vFlow.x * 0.31 - uTime * 0.42, vFlow.y * 1.3 + 0.3));
        float reach = smoothstep(0.4, 0.68, texture2D(uDetail, vec2(vFlow.x * 0.013, 0.31)).a);         // the steeper reaches
        float rif = smoothstep(0.7 - 0.17 * reach, 0.92 - 0.12 * reach, f1.r * 0.55 + f2.r * 0.6);
        c = mix(c, mix(vec3(0.86, 0.89, 0.9), uGlow * 0.12, uNight), rif * (0.25 + 0.6 * reach) * (0.35 + 0.65 * near));
        c *= 0.86 + 0.28 * f2.a;
        // a soft sheen toward the sun or moon on the near ripples
        c += pow(max(0.0, dot(rf, uSunSeen)), 60.0) * 0.5 * k * mix(vec3(1.2, 1.12, 0.98), uGlow * 0.4, uNight);
        // the edges fade into the wet bank
        c = mix(c, mix(bedC * 1.2, deep * 1.5, uNight), smoothstep(0.8, 1.0, abs(vFlow.y)) * 0.6);
        float hz = 1.0 - exp(-uHazeK * vFogDepth);
        c = mix(c, uHaze, clamp(hz, 0.0, 0.92));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  Object.assign(m.uniforms, { uSunSeen: U.uSunSeen, uTime: U.uTime, uNight: U.uNight, uHaze: U.uHaze, uHazeK: U.uHazeK });
  const mesh = new Mesh(g, m);
  return {
    mesh, level: lsum / lw,
    reflect(texture, matrix) { m.uniforms.uRefl.value = texture; m.uniforms.uReflM.value = matrix; m.uniforms.uHasRefl.value = 1; },
    mirror(on) { m.uniforms.uHasRefl.value = on ? 1 : 0; },   // the mirror picture is drawn for the set view only
    colors(col) { m.uniforms.uSkyHi.value.copy(col.sky2); m.uniforms.uSkyLo.value.copy(col.sky3).lerp(col.sky2, 0.3); m.uniforms.uGlow.value.copy(col.moon); },
  };
}
