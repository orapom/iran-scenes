// The Lar river: a ribbon laid along the river's path a little below the banks. It mirrors the pale sky at the
// grazing angles we see it at, ripples as it flows, and glitters; at night it holds a faint moonlit sheen.
import { BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial, Color, UniformsLib, UniformsUtils, DoubleSide } from 'three';
import { U } from './shade.js';

export function riverMesh(L, tex) {
  const { pts, w } = L.river, pos = [], flow = [], idx = [];
  let along = 0, n = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i], q = pts[Math.min(pts.length - 1, i + 1)], o = pts[Math.max(0, i - 1)];
    if (i > 0) along += p.distanceTo(o);
    if (p.y > 8 || p.length() > 760) continue; // only in front of the camera
    const tx = q.x - o.x, tz = q.y - o.y, tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
    const half = w[i] * 0.5 + 3.2, level = L.land(p.x, p.y) + 0.26;
    pos.push(p.x - nx * half, level, p.y - nz * half, p.x + nx * half, level, p.y + nz * half);
    flow.push(along, -1, along, 1);
    if (n > 0) { const a = (n - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    n++;
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aFlow', new Float32BufferAttribute(flow, 2));
  g.setIndex(idx);
  const m = new ShaderMaterial({
    fog: true, side: DoubleSide,
    uniforms: UniformsUtils.merge([UniformsLib.fog, { uSkyHi: { value: new Color() }, uSkyLo: { value: new Color() }, uGlow: { value: new Color() }, uDetail: { value: tex.detail } }]),
    vertexShader: /* glsl */`
      attribute vec2 aFlow; varying vec2 vFlow; varying vec3 vW;
      #include <fog_pars_vertex>
      void main() { vFlow = aFlow; vW = position; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSkyHi, uSkyLo, uGlow; uniform sampler2D uDetail; uniform float uTime, uNight, uHazeK; uniform vec3 uHaze;
      varying vec2 vFlow; varying vec3 vW;
      #include <fog_pars_fragment>
      void main() {
        vec2 uv = vec2(vFlow.x * 0.06 - uTime * 0.35, vFlow.y * 0.6);
        vec4 a = texture2D(uDetail, uv * vec2(1.0, 1.0));
        vec4 b = texture2D(uDetail, vec2(vFlow.x * 0.17 - uTime * 0.6, vFlow.y * 1.3 + 0.3));
        vec3 n = normalize(vec3((a.r - 0.5) * 0.5 + (b.r - 0.5) * 0.35, 1.0, (a.g - 0.5) * 0.9 + (b.a - 0.5) * 0.4));
        vec3 v = normalize(vW - cameraPosition);
        vec3 rf = reflect(v, n);
        float fres = 0.04 + 0.96 * pow(1.0 - max(0.0, -dot(v, n)), 5.0);
        vec3 sky = mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.35, rf.y)) * 0.86;
        sky += uGlow * 0.2 * pow(max(0.0, dot(rf, normalize(vec3(0.0, 0.3, -1.0)))), 6.0);
        // just above the water line the far bank is mirrored: dark grass, brown earth
        vec3 bankC = mix(vec3(0.05, 0.08, 0.03), vec3(0.012, 0.016, 0.03), uNight);
        sky = mix(bankC, sky, smoothstep(0.004, 0.03, rf.y + (b.g - 0.5) * 0.02));
        vec3 deep = mix(vec3(0.045, 0.06, 0.055), vec3(0.008, 0.012, 0.025), uNight);
        vec3 c = mix(deep, sky, clamp(fres, 0.0, 1.0));
        // ripple streaks across the current
        c *= 0.82 + 0.3 * smoothstep(0.3, 0.7, texture2D(uDetail, vec2(vFlow.x * 0.5 - uTime * 0.8, vFlow.y * 0.08)).g);
        // glitter: tiny bright points that come and go with the ripples
        float gl = smoothstep(0.82, 0.97, b.b) * smoothstep(0.45, 0.75, a.r) * (1.0 - smoothstep(40.0, 140.0, vFogDepth)) * 0.6;
        c += gl * mix(vec3(1.2, 1.15, 1.05), uGlow * 0.6, uNight);
        // the edges fade into the wet bank
        c = mix(c, deep * 1.6, smoothstep(0.75, 1.0, abs(vFlow.y)) * 0.6);
        float hz = 1.0 - exp(-uHazeK * vFogDepth);
        c = mix(c, uHaze, clamp(hz, 0.0, 0.92));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  Object.assign(m.uniforms, { uTime: U.uTime, uNight: U.uNight, uHaze: U.uHaze, uHazeK: U.uHazeK });
  const mesh = new Mesh(g, m);
  return { mesh, colors(col) { m.uniforms.uSkyHi.value.copy(col.sky2); m.uniforms.uSkyLo.value.copy(col.sky3).lerp(col.sky2, 0.3); m.uniforms.uGlow.value.copy(col.moon); } };
}
