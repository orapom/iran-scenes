// Water on the move round the wreck: sheets pouring off the low port deck edge (the sea she has shipped and the deck's
// spray system still running) down into the sea; the sea spilling over the lower rim of the torn hole into the hull,
// and over the deck edge where the deck goes under; and below the line, air escaping from the drowned bow in columns of
// bubbles that wobble up to the surface.
import {
  Mesh, PlaneGeometry, InstancedBufferGeometry, InstancedBufferAttribute, ShaderMaterial, Vector3, DoubleSide,
  Points, BufferGeometry, Float32BufferAttribute, AdditiveBlending, NormalBlending,
} from 'three';
import { DECK, DECK_UNDER, HOLE, hb, outlineZ, L } from './hull.js';
import { rng } from '../../tex.js';

export function buildPours(ctx, S) {
  const { U, toWorld } = S;
  const r = rng(3131);
  // [start in ship coords], outward push (m/s), width, kind
  const list = [];
  const out = toWorld(0, 0, -1).sub(toWorld(0, 0, 0)).normalize();   // the ship's port side, in the world
  const fwd = toWorld(1, 0, 0).sub(toWorld(0, 0, 0)).normalize();
  for (const x of [44, 57, 79, 88, 113, 151, 158]) {   // off the deck edge, where the scuppers and the gallery spill
    const p = toWorld(x + (r() - 0.5) * 6, DECK_UNDER - 0.6, outlineZ(x, -1) + 0.3);
    if (p.y > 0.6) list.push({ p, v: out.clone().multiplyScalar(0.8 + r() * 3.0), w: 1.2 + r() * r() * 7, seed: r(), k: 0 });
  }
  for (let i = 0; i < 6; i++) {   // over the edge where the deck goes under: short, broad and white
    const x = 172 + i * 5 + r() * 3, p = toWorld(x, DECK_UNDER, outlineZ(x, -1) - 1.0);
    p.y = Math.max(p.y, 0.4) + 0.6;
    list.push({ p, v: out.clone().multiplyScalar(-2.5).addScaledVector(fwd, 0.5), w: 6 + r() * 4, seed: r(), k: 1 });
  }
  for (let i = 0; i < 3; i++) {   // into the hole, over its lower rim
    const p = toWorld(HOLE.x - 4 + i * 4, 0, -hb(HOLE.x, 12) - 1.5); p.y = 0.6;
    list.push({ p, v: out.clone().multiplyScalar(-2.2), w: 3.5, seed: r(), k: 1 });
  }
  const N = list.length, a0 = new Float32Array(N * 4), a1 = new Float32Array(N * 4);
  list.forEach((s, i) => { a0.set([s.p.x, s.p.y, s.p.z, s.w], i * 4); a1.set([s.v.x, s.v.z, s.seed, s.k], i * 4); });
  const base = new PlaneGeometry(1, 1, 1, 18); base.translate(0, -0.5, 0);
  const g = new InstancedBufferGeometry(); g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  g.setAttribute('aA', new InstancedBufferAttribute(a0, 4)); g.setAttribute('aB', new InstancedBufferAttribute(a1, 4)); g.instanceCount = N;
  const mat = new ShaderMaterial({
    uniforms: { uTime: U.uTime, uNoise: U.uNoise, uSunCol: U.uSunCol, uNight: U.uNight, uSkyBot: U.uSkyBot, uFireCol: U.uFireCol },
    transparent: true, depthWrite: false, side: DoubleSide,
    vertexShader: /* glsl */`
      attribute vec4 aA, aB; varying vec2 vUv; varying float vSeed, vK, vS;
      void main() {
        vec3 p0 = (modelMatrix * vec4(aA.xyz, 1.0)).xyz; vec2 v = aB.xy;
        float drop = max(0.5, p0.y);
        float T = sqrt(2.0 * drop / 9.81);
        float s = -position.y;                       // 0 at the lip, 1 at the sea
        float tt = s * T;
        vec3 side = normalize(vec3(-v.y, 0.0, v.x) + vec3(1e-4, 0.0, 0.0));
        vec3 p = p0 + vec3(v.x, 0.0, v.y) * tt + vec3(0.0, -4.905 * tt * tt, 0.0);
        p += side * position.x * aA.w * (1.0 + s * 0.6);
        vUv = vec2(uv.x, s); vSeed = aB.z; vK = aB.w; vS = s;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uNoise; uniform float uTime, uNight; uniform vec3 uSunCol, uSkyBot, uFireCol;
      varying vec2 vUv; varying float vSeed, vK, vS;
      void main() {
        float streak = texture2D(uNoise, vec2(vUv.x * 1.6 + vSeed * 7.0, vUv.y * 0.6 - uTime * 0.9)).r;
        float streak2 = texture2D(uNoise, vec2(vUv.x * 4.0 + vSeed * 3.0, vUv.y * 1.5 - uTime * 1.6)).g;
        float a = smoothstep(0.45, 0.85, streak * 0.7 + streak2 * 0.5 + vS * 0.1) * (1.0 - vS * 0.35);
        float mist = smoothstep(0.7, 1.0, vS) * smoothstep(0.3, 0.7, streak) * 0.5;
        a = max(a, mist);
        a *= smoothstep(0.0, 0.25, vUv.x) * smoothstep(0.0, 0.25, 1.0 - vUv.x) * smoothstep(0.0, 0.08, vS);
        a *= mix(0.75, 0.9, vK) * (1.0 - smoothstep(0.85, 1.0, vS) * 0.5);
        vec3 c = mix(vec3(0.82, 0.86, 0.88) * (0.45 + 0.4 * uSunCol), uFireCol * 0.35 + uSkyBot * 0.3, uNight);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pours = new Mesh(g, mat); pours.frustumCulled = false; pours.renderOrder = 9;

  // ------------------------------------------------------------ air escaping from the drowned bow
  const NB = 1600, src = [], tmp = new Vector3();
  for (let i = 0; i < 40; i++) {   // vents on the sunk hull and deck
    const x = 200 + r() * 130, onDeck = r() < 0.5;
    const p = onDeck ? toWorld(x, DECK, (r() - 0.6) * 60) : toWorld(x, 6 + r() * 22, -hb(x, 14) * (0.9 + r() * 0.1));
    if (p.y < -2) src.push(p);
  }
  const pos = new Float32Array(NB * 3), sd = new Float32Array(NB * 4);
  for (let i = 0; i < NB; i++) { const s = src[i % src.length]; sd.set([i % src.length, r(), r(), r()], i * 4); pos.set([s.x, s.y, s.z], i * 3); }
  const bg = new BufferGeometry(); bg.setAttribute('position', new Float32BufferAttribute(pos, 3)); bg.setAttribute('aS', new Float32BufferAttribute(sd, 4));
  const bmat = new ShaderMaterial({
    uniforms: { uTime: U.uTime, uPx: { value: 1 }, uWater: U.uWater, uSunCol: U.uSunCol, uSig: U.uSig, uNight: U.uNight },
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */`
      attribute vec4 aS; uniform float uTime, uPx; varying float vA; varying float vD;
      void main() {
        float depth = -position.y, speed = 0.8 + aS.z * 1.4;
        float life = depth / speed;
        float age = mod(uTime + aS.y * 97.0, life);
        vec3 p = position;
        p.y += age * speed;
        float wob = age * (1.2 + aS.w);
        p.x += sin(wob * 2.0 + aS.y * 50.0) * (0.4 + age * 0.08) + (aS.w - 0.5) * age * 0.5;
        p.z += cos(wob * 1.7 + aS.y * 30.0) * (0.4 + age * 0.08) + (aS.z - 0.5) * age * 0.4;
        p.y = min(p.y, -0.3);
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        float sz = 0.15 + aS.w * 0.5 + age * 0.012;   // bubbles grow as the pressure falls
        gl_PointSize = max(1.5 * uPx, uPx * sz * 1900.0 / max(1.0, -mv.z));
        vA = smoothstep(0.0, 2.0, age) * (1.0 - smoothstep(life - 1.5, life, age)); vD = length(mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uWater, uSunCol, uSig; uniform float uNight; varying float vA; varying float vD;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0) discard;
        float ring = smoothstep(0.35, 0.95, r2) + (1.0 - smoothstep(0.0, 0.12, dot(q + vec2(0.3, 0.35), q + vec2(0.3, 0.35))));
        vec3 c = (uWater * 5.0 + uSunCol * 0.3) * ring * vA * exp(-uSig * vD * 0.6) * mix(1.0, 0.25, uNight);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const air = new Points(bg, bmat); air.frustumCulled = false; air.renderOrder = 7;

  return {
    objects: [pours, air],
    update() { bmat.uniforms.uPx.value = ctx.renderer.getPixelRatio() * (ctx.renderer.domElement.height / ctx.renderer.getPixelRatio() / 800); },
  };
}
