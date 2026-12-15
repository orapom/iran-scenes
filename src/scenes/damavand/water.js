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
      uniform vec3 uSkyHi, uSkyLo, uGlow, uSunDir; uniform sampler2D uDetail; uniform float uTime, uNight, uHazeK; uniform vec3 uHaze;
      varying vec2 vFlow; varying vec3 vW;
      #include <fog_pars_fragment>
      void main() {
        // two sets of ripples drifting downstream (world-space, so they don't stretch), plus slow swells
        vec2 wp = vW.xz;
        vec2 fl = vec2(vFlow.x, vFlow.y * 4.0);
        vec4 a = texture2D(uDetail, fl * vec2(0.045, 0.06) - vec2(uTime * 0.11, 0.0));
        vec4 b = texture2D(uDetail, wp * 0.21 + vec2(-uTime * 0.05, uTime * 0.03));
        vec4 d = texture2D(uDetail, wp * 0.09 - vec2(uTime * 0.02, -uTime * 0.035) + 0.5);
        // ripples flatten out with distance (their detail is below a pixel there and would only sparkle as noise)
        float far = mix(1.0, 0.3, smoothstep(25.0, 140.0, length(vW.xz - cameraPosition.xz)));
        vec3 n = normalize(vec3(((a.a - 0.5) * 0.45 + (b.r - 0.5) * 0.35 + (d.a - 0.5) * 0.3) * far, 1.0, ((a.g - 0.5) * 0.35 + (b.a - 0.5) * 0.35 + (d.r - 0.5) * 0.3) * far));
        vec3 v = normalize(vW - cameraPosition);
        vec3 rf = reflect(v, n);
        float fres = 0.03 + 0.97 * pow(1.0 - max(0.0, -dot(v, n)), 5.0);
        vec3 sky = mix(uSkyLo, uSkyHi, smoothstep(0.0, 0.35, rf.y)) * 0.9;
        // just above the water line the far bank is mirrored: green turf, brown hills
        vec3 bankC = mix(vec3(0.07, 0.10, 0.04), vec3(0.012, 0.016, 0.03), uNight);
        sky = mix(bankC, sky, smoothstep(0.005, 0.05, rf.y + (b.g - 0.5) * 0.03));
        // clear snow-melt water: teal over the pale stones of the bed, darker in the middle of the channel
        float mid = 1.0 - abs(vFlow.y);
        vec3 bedC = mix(vec3(0.20, 0.22, 0.19), vec3(0.05, 0.10, 0.10), smoothstep(0.1, 0.7, mid));
        vec3 deep = mix(bedC * (0.85 + 0.3 * d.g), vec3(0.008, 0.012, 0.025), uNight);
        vec3 c = mix(deep, sky, clamp(fres, 0.0, 1.0));
        // white riffles where the current breaks over stones
        float rif = smoothstep(0.72, 0.9, texture2D(uDetail, fl * vec2(0.11, 0.05) - vec2(uTime * 0.5, 0.0)).g * (0.6 + 0.6 * a.b));
        c = mix(c, mix(vec3(0.8, 0.84, 0.86), uGlow * 0.12, uNight), rif * 0.2 * far);
        // the sun (or moon) glints on the ripples ahead of us
        // (toward the disc as drawn on screen, upper right, so the glitter lines up with the sun we see)
        vec3 gd = normalize(vec3(0.37, 0.31, -0.875));
        float sg = pow(max(0.0, dot(rf, gd)), 300.0) * 7.0 + pow(max(0.0, dot(rf, gd)), 30.0) * 0.45;
        c += sg * mix(vec3(1.3, 1.22, 1.05), uGlow * 0.5, uNight);
        // the edges fade into the wet bank
        c = mix(c, mix(bedC * 1.3, deep * 1.5, uNight), smoothstep(0.8, 1.0, abs(vFlow.y)) * 0.6);
        float hz = 1.0 - exp(-uHazeK * vFogDepth);
        c = mix(c, uHaze, clamp(hz, 0.0, 0.92));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  Object.assign(m.uniforms, { uSunDir: U.uSunDir, uTime: U.uTime, uNight: U.uNight, uHaze: U.uHaze, uHazeK: U.uHazeK });
  const mesh = new Mesh(g, m);
  return { mesh, colors(col) { m.uniforms.uSkyHi.value.copy(col.sky2); m.uniforms.uSkyLo.value.copy(col.sky3).lerp(col.sky2, 0.3); m.uniforms.uGlow.value.copy(col.moon); } };
}
