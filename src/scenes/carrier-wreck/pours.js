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
  for (const x of [84, 101, 118, 141, 158, 176, 190, 238, 262]) {   // off the deck edge, where the scuppers and the gallery spill
    const p = toWorld(x + (r() - 0.5) * 6, DECK_UNDER - 0.6, outlineZ(x, -1) + 0.3);
    if (p.y > 0.6) list.push({ p, v: out.clone().multiplyScalar(0.8 + r() * 3.0), w: 1.2 + r() * r() * 7, seed: r(), k: 0 });
  }
  for (let i = 0; i < 6; i++) {   // over the edge where the deck goes under: short, broad and white
    const x = 46 + i * 6 + r() * 3, p = toWorld(x, DECK_UNDER, outlineZ(x, -1) - 1.0);
    p.y = Math.max(p.y, 0.4) + 0.6;
    list.push({ p, v: out.clone().multiplyScalar(-2.5).addScaledVector(fwd, 0.5), w: 6 + r() * 4, seed: r(), k: 1 });
  }
  for (let i = 0; i < 3; i++) {   // out of the hole's lower rim: the fire-fighting water and what the hangar has shipped
    const p = toWorld(HOLE.x - 4 + i * 4, HOLE.y - HOLE.ry * 0.8, -hb(HOLE.x, HOLE.y) - 0.6);
    list.push({ p, v: out.clone().multiplyScalar(1.2), w: 1.8, seed: r(), k: 0 });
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
        p += side * position.x * aA.w * (0.7 + s * 1.5);   // the sheet fans out and breaks up as it falls
        vUv = vec2(uv.x, s); vSeed = aB.z; vK = aB.w; vS = s;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uNoise; uniform float uTime, uNight; uniform vec3 uSunCol, uSkyBot, uFireCol;
      varying vec2 vUv; varying float vSeed, vK, vS;
      void main() {
        // ropes near the lip that break into clumps and drops lower down, ragged at both edges, then mist at the sea
        float t = uTime * (1.2 + vSeed * 0.5);
        float rope = texture2D(uNoise, vec2(vUv.x * 2.2 + vSeed * 7.0, vUv.y * 0.35 - t * 0.5)).r;
        float clump = texture2D(uNoise, vec2(vUv.x * 3.5 + vSeed * 3.0, vUv.y * (1.2 + vS * 2.5) - t * 1.4)).g;
        float fine = texture2D(uNoise, vec2(vUv.x * 9.0 + vSeed, vUv.y * 4.0 - t * 2.6)).b;
        float breakUp = mix(0.36, 0.6, smoothstep(0.1, 0.8, vS));
        float a = smoothstep(breakUp, breakUp + 0.18, rope * 0.55 + clump * 0.45 * (0.6 + vS) + (fine - 0.5) * 0.35 * vS);
        float edge = abs(vUv.x - 0.5) * 2.0 + (clump - 0.5) * 0.7 + (fine - 0.5) * 0.3;
        a *= 1.0 - smoothstep(0.55, 0.95, edge);
        float mist = smoothstep(0.6, 1.0, vS) * smoothstep(0.35, 0.75, clump * 0.6 + fine * 0.5) * (1.0 - smoothstep(0.6, 1.0, abs(vUv.x - 0.5) * 2.0)) * 0.55;
        a = max(a * (1.0 - vS * 0.45), mist);
        a *= smoothstep(0.0, 0.06, vS) * mix(0.7, 0.9, vK) * (0.65 + 0.5 * fract(vSeed * 13.0));
        vec3 c = mix(vec3(0.82, 0.86, 0.88) * (0.45 + 0.4 * uSunCol), uFireCol * 0.35 + uSkyBot * 0.3, uNight);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const pours = new Mesh(g, mat); pours.frustumCulled = false; pours.renderOrder = 9;

  // ------------------------------------------------------------ air escaping from the drowned bow
  const NB = 2400, src = [], tmp = new Vector3();
  for (let i = 0; i < 400 && src.length < 56; i++) {   // vents on the sunk hull and deck, from the hole to the bow
    const x = 2 + r() * 110, onDeck = r() < 0.45;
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
        vec3 c = (uWater * 6.0 + uSunCol * 0.45 + 0.05) * ring * vA * exp(-uSig * vD * 0.45) * mix(1.0, 0.3, uNight);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const air = new Points(bg, bmat); air.frustumCulled = false; air.renderOrder = 7;

  // ------------------------------------------------------------ surf: where the swell breaks on her side and washes over
  // the sinking deck edge, spray thrown up and falling back, in bursts, never the same twice
  const surf = [], tv = new Vector3();
  for (let x = 4; x < 330; x += 1.5) {
    // the port side's waterline: the height on the plating where the sea stands
    let lo = 0, hi = DECK_UNDER;
    if (toWorld(x, lo, -hb(x, lo), tv).y < 0 && toWorld(x, hi, -hb(x, hi), tv).y > 0) {
      for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; if (toWorld(x, m, -hb(x, m), tv).y < 0) lo = m; else hi = m; }
      const p = toWorld(x, lo, -hb(x, lo) - 0.6); p.y = 0; surf.push([p, 1]);
    }
    // the deck edge where it goes under
    const e = toWorld(x, DECK, outlineZ(x, -1));
    if (Math.abs(e.y) < 3) { e.y = 0; surf.push([e, 1.5], [e.clone(), 1.7], [e.clone(), 1.3]); }
  }
  const NS = 1800, sp = new Float32Array(NS * 3), ss = new Float32Array(NS * 4);
  for (let i = 0; i < NS; i++) {
    const [p, k] = surf[Math.floor(r() * surf.length)];
    sp.set([p.x + (r() - 0.5) * 1.5, 0, p.z + (r() - 0.5) * 1.5], i * 3);
    ss.set([r(), r(), r(), k], i * 4);
  }
  const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(sp, 3)); sg.setAttribute('aS', new Float32BufferAttribute(ss, 4));
  const smat = new ShaderMaterial({
    uniforms: { uTime: U.uTime, uPx: bmat.uniforms.uPx, uSunCol: U.uSunCol, uNight: U.uNight, uFireCol: U.uFireCol, uOut: { value: out } },
    transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      attribute vec4 aS; uniform float uTime, uPx; uniform vec3 uOut; varying float vA;
      void main() {
        // bursts: each particle belongs to a wave that hits every few seconds, at its own phase along her side
        float per = 1.4 + aS.x * 1.8, ph = aS.y * per + position.x * 0.05;
        float t = mod(uTime + ph, per);
        float v = (2.0 + aS.z * 4.0) * min(aS.w, 1.4), life = 2.0 * v / 9.81 + 0.2;
        vec3 p = position + uOut * t * (0.6 + aS.z * 2.0) + vec3(sin(aS.y * 40.0), 0.0, cos(aS.y * 31.0)) * t * 0.8;
        p.y = max(0.0, v * t - 4.905 * t * t) + 0.1;
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        gl_PointSize = uPx * (0.6 + aS.z * 1.2 + t * 0.9) * 1300.0 / max(1.0, -mv.z);
        vA = step(t, life) * (1.0 - t / life) * (0.05 + 0.1 * aS.x);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uSunCol, uFireCol; uniform float uNight; varying float vA;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0 || vA <= 0.0) discard;
        vec3 c = mix(vec3(0.9, 0.93, 0.95) * (0.55 + 0.45 * uSunCol), uFireCol * 0.45 + vec3(0.03, 0.04, 0.06), uNight);
        gl_FragColor = vec4(c, vA * (1.0 - r2) * (1.0 - r2));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const surfPts = new Points(sg, smat); surfPts.frustumCulled = false; surfPts.renderOrder = 8;

  return {
    objects: [pours, air, surfPts],
    update() { bmat.uniforms.uPx.value = ctx.renderer.getPixelRatio() * (ctx.renderer.domElement.height / ctx.renderer.getPixelRatio() / 800); },
  };
}
