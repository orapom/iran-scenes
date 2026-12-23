// What falls: rain streaks with motion blur, drifting snowflakes, bouncing hail, and the splash of each raindrop on the
// ground or on water. All on the GPU: each particle is one instanced quad whose whole life is a function of time and
// its seed (no CPU work per frame beyond a few uniforms). Particles live in a box around the camera (world-anchored,
// wrapping as the camera moves); each one starts a fixed height above the top surface under it (the shelter map),
// falls (slanted by the wind) and lands on that surface, so rain stops at roofs and lands on the roof instead.
//
//   const p = makePrecip(scene, shelterU, { phone }); p.update(cam, levels, t) each frame
import { Vector2, InstancedBufferGeometry, InstancedBufferAttribute, Float32BufferAttribute, ShaderMaterial, Mesh, Vector3, Vector4, Color, NormalBlending, AdditiveBlending, DoubleSide } from 'three';
import { HMAP_GLSL } from './shelter.js';

function quadGeo(n, seedBase) {
  const g = new InstancedBufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const s = new Float32Array(n * 4); let a = seedBase >>> 0;
  const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  for (let i = 0; i < n * 4; i++) s[i] = r();
  g.setAttribute('seed', new InstancedBufferAttribute(s, 4));
  g.instanceCount = 0;
  return g;
}

// common: the particle's world position over its life. kind 0 rain, 1 snow, 2 hail. Returns the position and fills
// vel (m/s) and phase (0..1 of the life: falling until `land`, then on the ground).
const LIFE_GLSL = `
  ${HMAP_GLSL}
  uniform vec4 uBox;      // box width (m), fall height (m), fall speed (m/s), kind
  uniform vec4 uWind;     // wind velocity x, z (m/s), gustiness, time
  uniform vec3 uCam;
  attribute vec4 seed;
  vec3 lifePos(out vec3 vel, out float phase, out float land, out float ground){
    float B = uBox.x, H = uBox.y, V = uBox.z, t = uWind.w;
    // the fall time, plus time on the ground (splash or a hailstone bouncing and lying)
    float fallT = H / V, groundT = uBox.w < 0.5 ? 0.22 : uBox.w < 1.5 ? 0.0 : 0.9, T = fallT + groundT;
    float cyc = t / T + seed.w * 37.0, k = floor(cyc); phase = fract(cyc);
    land = fallT / T;
    // a new place each cycle so the pattern never repeats
    vec2 h = fract(seed.xy + vec2(0.618, 0.414) * k);
    vec2 xz = uCam.xz + (mod(h * B - uCam.xz, B) - B * 0.5);
    ground = topAt(xz); if (ground < -1e4) ground = uCam.y - 30.0;
    float tf = min(phase, land) * T;              // seconds fallen
    vec2 drift = uWind.xy * (tf - fallT);         // carried by the wind on the way down (lands at xz)
    float wob = 0.0;
    if (uBox.w > 0.5 && uBox.w < 1.5) {           // snow: flutter and side-slip
      float f = 1.3 + seed.z * 1.7;
      drift += vec2(sin(t * f + seed.x * 30.0), cos(t * f * 0.8 + seed.y * 30.0)) * (0.25 + 0.25 * seed.z);
    }
    vec2 pxz = xz + drift;
    vec3 p = vec3(pxz.x, ground + H * (1.0 - tf / fallT), pxz.y);
    vel = vec3(uWind.x, -V, uWind.y);
    if (uBox.w > 1.5 && phase > land) {           // hail: two hops, then lies there a moment
      float a = (phase - land) * T, v0 = 1.6 + seed.z * 1.4, t1 = 2.0 * v0 / 9.8;
      float y = 0.0; vec2 run = normalize(seed.xy - 0.5 + 1e-3) * 0.6 * v0;
      if (a < t1) { y = v0 * a - 4.9 * a * a; p.xz += run * a; }
      else { float b = a - t1, v1 = v0 * 0.35, t2 = 2.0 * v1 / 9.8; p.xz += run * t1; if (b < t2) { y = v1 * b - 4.9 * b * b; p.xz += run * 0.3 * b; } else p.xz += run * 0.3 * t2; }
      p.y = ground + 0.004 + y; vel = vec3(run.x, 0.0, run.y);
    }
    return p;
  }`;

function fallMaterial(U, kind) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: NormalBlending, side: DoubleSide,
    uniforms: U,
    vertexShader: `${LIFE_GLSL}
      uniform vec4 uLook;   // streak length (s of motion blur), width or size (m), min width (px), near fade (m)
      uniform vec2 uRes; uniform float uLevel;
      varying vec2 vUv; varying float vA;
      void main(){
        vec3 vel; float phase, land, ground;
        vec3 p = lifePos(vel, phase, land, ground);
        vA = phase < land ? 1.0 : 0.0;
        float dist = length(p - uCam);
        // thin out with distance and keep only uLevel of them (finer control than the instance count)
        vA *= step(seed.z, uLevel * 1.02) * (1.0 - smoothstep(uBox.x * 0.3, uBox.x * 0.5, dist)) * (uLook.w > 0.0 ? smoothstep(uLook.w * 0.6, uLook.w, dist) : smoothstep(0.9, 2.2, dist));
        ${kind === 0 ? `
        // a streak from p back along the velocity: the drop's path during the exposure, at least uLook.z px wide
        // built in view space: the side vector is across both the streak and the line of sight
        vec3 va = (viewMatrix * vec4(p, 1.0)).xyz;
        vec3 vb = (viewMatrix * vec4(p - vel * uLook.x * (0.7 + 0.6 * seed.y), 1.0)).xyz;
        vec3 side = cross(vb - va, va); float sl = length(side);
        side = sl > 1e-9 ? side / sl : vec3(1.0, 0.0, 0.0);
        float depth = max(-va.z, 0.05);
        float ppm = 0.5 * uRes.y * projectionMatrix[1][1] / depth;   // px per metre at this depth
        vA *= clamp(uLook.y * ppm / uLook.z, 0.12, 1.0);           // under the minimum width: fainter, not thinner
        float wm = max(uLook.y, uLook.z / ppm);
        vec3 v = mix(va, vb, position.y) + side * position.x * 0.5 * wm;
        vUv = vec2(position.x, position.y);
        gl_Position = va.z > -0.1 ? vec4(0.0, 0.0, -2.0, 1.0) : projectionMatrix * vec4(v, 1.0);
        ` : `
        // a round flake (snow) or pellet (hail), as a camera-facing quad
        float size = ${kind === 1 ? 'uLook.y * (0.55 + 0.9 * seed.y * seed.y)' : 'uLook.y * (0.6 + 0.8 * seed.y)'};
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float ppm = 0.5 * uRes.y * projectionMatrix[1][1] / max(-mv.z, 0.1);   // px per metre at this depth
        vA *= clamp(size * ppm / uLook.z, 0.15, 1.0);
        float s = max(size, uLook.z / ppm);
        ${kind === 1 ? '' : `
        // hail falling fast: a short streak; on the ground: a still pellet
        if (phase < land) { vec3 vv = (viewMatrix * vec4(vel, 0.0)).xyz; mv.xyz += vv * uLook.x * (position.y - 0.5); }`}
        mv.xy += vec2(position.x, position.y * 2.0 - 1.0) * s;
        vUv = vec2(position.x, position.y * 2.0 - 1.0);
        ${kind === 2 ? 'vA *= phase > land ? 1.0 - smoothstep(0.85, 1.0, phase) : 1.0;' : ''}
        gl_Position = projectionMatrix * mv;
        `}
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uAlpha; varying vec2 vUv; varying float vA;
      void main(){
        ${kind === 0
          ? 'float a = (1.0 - abs(vUv.x)) * smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.6, vUv.y);'
          : 'float r = length(vUv); float a = smoothstep(1.0, 0.35, r);'}
        a *= vA * uAlpha; if (a < 0.003) discard;
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
  });
}

// splashes: a ring spreading on the surface and a little crown of droplets, where each raindrop of the near box lands
function splashMaterial(U) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: NormalBlending, side: DoubleSide, uniforms: U,
    vertexShader: `${LIFE_GLSL}
      uniform float uLevel; uniform vec4 uLook;
      varying vec2 vUv; varying float vA, vT;
      void main(){
        vec3 vel; float phase, land, ground;
        vec3 p = lifePos(vel, phase, land, ground);
        float k = (phase - land) / (1.0 - land);
        vA = (phase >= land ? 1.0 : 0.0) * step(seed.z, uLevel * 1.02) * (ground < uCam.y - 29.0 ? 0.0 : 1.0);
        float dist = length(p - uCam); vA *= 1.0 - smoothstep(uBox.x * 0.2, uBox.x * 0.45, dist);
        vT = k;
        // lying flat on the surface, a ring growing to ~6 cm
        float R = 0.015 + 0.05 * k;
        vec3 w = vec3(p.x + position.x * R, ground + 0.01, p.z + (position.y * 2.0 - 1.0) * R);
        vUv = vec2(position.x, position.y * 2.0 - 1.0);
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 uColor; uniform float uAlpha; varying vec2 vUv; varying float vA, vT;
      void main(){
        float r = length(vUv);
        float ring = exp(-pow((r - 0.85) * 9.0, 2.0)) * (1.0 - vT);
        float crown = smoothstep(0.5, 0.0, r) * smoothstep(0.35, 0.0, vT) * 0.8;
        float a = (ring * 0.7 + crown) * vA * uAlpha; if (a < 0.004) discard;
        gl_FragColor = vec4(uColor, a);
        #include <colorspace_fragment>
      }`,
  });
}

// later: made only with build()
export function makePrecip(scene, shelterU, { phone = false, later = false } = {}) {
  const half = phone ? 0.5 : 1;
  const cam = new Vector3(), res = new Vector2(1, 1);
  const mk = (n, box, kind, look, color, alpha, seedBase, splash) => {
    const U = { ...shelterU, uBox: { value: new Vector4(...box, kind) }, uWind: { value: new Vector4() }, uCam: { value: cam }, uLook: { value: new Vector4(...look) }, uRes: { value: res }, uLevel: { value: 0 }, uColor: { value: new Color(color) }, uAlpha: { value: alpha } };
    const g = quadGeo(n, seedBase), m = new Mesh(g, splash ? splashMaterial(U) : fallMaterial(U, kind));
    m.frustumCulled = false; m.renderOrder = 5; m.visible = false; m.userData.noShelter = true; scene.add(m);
    return { m, g, U, n };
  };
  // [count, [box m, fall height m, speed m/s], kind, [blur s, size m, min px, viewport px], colour, alpha]
  const sys = {}, all = [];
  function build() {
    if (all.length) return;
    Object.assign(sys, {
      rainNear: mk(Math.round(11000 * half), [22, 12, 8.5], 0, [0.045, 0.006, 1.1, 0], '#c4ccd6', 0.42, 11),
      rainFar: mk(Math.round(12000 * half), [70, 30, 9], 0, [0.06, 0.02, 1.0, 9], '#b9c2cc', 0.28, 23),
      splash: mk(Math.round(7000 * half), [22, 12, 8.5], 0, [0, 0, 0, 0], '#d6dde4', 0.5, 11, true),
      snowNear: mk(Math.round(12000 * half), [30, 14, 1.1], 1, [0, 0.012, 1.4, 0], '#f4f6f8', 0.9, 37),
      snowFar: mk(Math.round(16000 * half), [100, 36, 1.2], 1, [0, 0.03, 1.2, 14], '#eef1f4', 0.7, 41),
      hail: mk(Math.round(4000 * half), [22, 16, 16], 2, [0.008, 0.0045, 1.3, 0], '#e8eef2', 0.8, 53),
    });
    all.push(...Object.values(sys));
  }
  if (!later) build();
  return {
    sys, build,
    // lv: the weather's levels; wind: velocity x, z in m/s; light: the scene's light level (rain is lit by the sky)
    update(camera, w, h, lv, wind, t, light) {
      cam.copy(camera.position); res.set(w, h);
      const set = (s, level, alphaK = 1) => {
        const on = level > 0.004; s.m.visible = on; if (!on) return;
        s.g.instanceCount = Math.min(s.n, Math.ceil(s.n * Math.min(1, level * 1.05)));
        s.U.uLevel.value = 1;   // the instance count already scales the number; seeds keep them spread
        s.U.uWind.value.set(wind.x, wind.z, 0, t);
        s.U.uAlpha.value = s.base * alphaK;
      };
      for (const s of all) if (s.base == null) s.base = s.U.uAlpha.value;
      const rainLv = Math.max(lv.rain, lv.hail * 0.3);
      const lk = 0.12 + 0.88 * light;   // dimmer at night (still seen in the lamps' and the sky's light)
      for (const s of [sys.rainNear, sys.rainFar, sys.splash]) s.U.uColor.value.set(s === sys.splash ? '#d6dde4' : '#c4ccd6').multiplyScalar(lk);
      sys.snowNear.U.uColor.value.set('#f4f6f8').multiplyScalar(0.18 + 0.82 * light); sys.snowFar.U.uColor.value.copy(sys.snowNear.U.uColor.value);
      sys.hail.U.uColor.value.set('#e8eef2').multiplyScalar(0.15 + 0.85 * light);
      set(sys.rainNear, rainLv); set(sys.rainFar, rainLv * 0.9, 0.8 + 0.4 * rainLv); set(sys.splash, Math.abs(cam.y - shelterU.uHMapFloor.value) < 4 ? 0 : rainLv);   // (no rings over a view half under water)
      // heavier rain: longer, denser streaks; snow in a blizzard: smaller flakes, driven
      sys.rainNear.U.uBox.value.z = 7 + 2.5 * rainLv; sys.rainFar.U.uBox.value.z = 7.5 + 2.5 * rainLv;
      set(sys.snowNear, lv.snow); set(sys.snowFar, lv.snow);
      sys.snowNear.U.uLook.value.y = 0.012 * (1.15 - 0.35 * lv.wind);
      set(sys.hail, lv.hail);
    },
    hide() { for (const s of all) s.m.visible = false; },
    dispose() { for (const s of all) { scene.remove(s.m); s.g.dispose(); s.m.material.dispose(); } },
  };
}
