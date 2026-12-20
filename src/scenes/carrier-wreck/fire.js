// The fires and their smoke. Five fires: a fuel fire round wrecked aircraft on the after deck beside the island, the
// torn hole in her port side spewing flame just above the water, the hangar burning behind the port lift's door, oil
// burning on the sea along her port side, and another deck fire forward by the starboard lifts. Each has:
// - flames: camera-facing sheets drawn by a shader as turbulent tongues (domain-warped noise rising, hottest and
//   whitest low in the core, orange and dull red at the tips, turning to soot), every sheet with its own seed, size,
//   speed and lean, fading to nothing before its edges so no card shows;
// - smoke: billows that rise fast in the hot column, slow, bend over with the wind and spread, thinning and greying far
//   away; each billow lit by the sun on its upper side and by the fire from below, its edge eaten by noise that
//   changes as it ages (no two alike), drawn back to front;
// - embers that swirl up and drift downwind.
// Their light flickers on the steel (point lights), the smoke and the sea. With reduced motion it is one still frame.
import {
  Group, Mesh, PlaneGeometry, InstancedBufferGeometry, InstancedBufferAttribute, ShaderMaterial, Vector3, Vector4,
  CustomBlending, OneFactor, OneMinusSrcAlphaFactor, AdditiveBlending, Points, BufferGeometry, Float32BufferAttribute,
  Color, Matrix4, MathUtils,
} from 'three';
import { DECK, HOLE, hb, PORT_LIFT, HANGAR_DECK } from './hull.js';
import { rng } from '../../tex.js';
import { NF } from './water.js';

export function buildFire(ctx, S) {
  const { U, toWorld, WIND, STILL } = S;
  const group = new Group();
  const holeZ = -hb(HOLE.x, HOLE.y) - 0.5;
  const D1 = [172, 4], D2 = [204, 14];   // the two deck fires (ship x, z)
  const slickC = new Vector3(S.patches[0].x, 0.2, S.patches[0].z);
  // the fires, in the world group's coordinates. spread: how wide; flame: tallest flame; smoke: billows; heat: light
  const FIRES = [
    { name: 'deck', p: toWorld(D1[0], DECK, D1[1]), spread: [20, 14], flames: 30, flame: 17, smoke: 26, puff: 10, rise: 0.4, heat: 1.0 },
    { name: 'hole', p: toWorld(HOLE.x, HOLE.y + 1, holeZ), spread: [12, 6], flames: 15, flame: 16, smoke: 22, puff: 9, rise: 0.32, heat: 0.8, tint: 0.2, thin: 0.6, out: toWorld(HOLE.x, HOLE.y, holeZ - 10).sub(toWorld(HOLE.x, HOLE.y, holeZ)).normalize() },
    { name: 'hangar', p: toWorld(240, DECK, -8), spread: [10, 8], flames: 12, flame: 9, smoke: 12, puff: 7, rise: 0.4, heat: 0.55, thin: 0.6 },
    { name: 'slick', p: slickC, spread: [120, 26], flames: 80, flame: 4.2, smoke: 18, puff: 9, rise: 0.35, heat: 0.7, water: true, thin: 0.95 },
    { name: 'fwd', p: toWorld(D2[0], DECK, D2[1]), spread: [16, 11], flames: 22, flame: 14, smoke: 20, puff: 9, rise: 0.38, heat: 0.8 },
  ];
  // soot on the steel round each fire (ship coordinates)
  U.uSoot.value[0].set(D1[0], DECK, D1[1], 15); U.uSoot.value[1].set(HOLE.x, HOLE.y + 2, holeZ, 11);
  U.uSoot.value[2].set(240, DECK, -8, 8); U.uSoot.value[3].set(D2[0], DECK, D2[1], 12);
  // the deck's tilt, so flames sit on it: the ship's up and fore-and-aft in the world
  const shipX = toWorld(1, 0, 0).sub(toWorld(0, 0, 0)).normalize(), shipZ = toWorld(0, 0, 1).sub(toWorld(0, 0, 0)).normalize();
  const r = rng(717);
  // the patches of burning oil (world xz, radius), weighted by area for placing flames and smoke
  const patches = S.patches, area = patches.map((P) => P.r * P.r), tot = area.reduce((a, b) => a + b, 0);
  const pickPatch = (u) => { let acc = 0; for (let i = 0; i < patches.length; i++) { acc += area[i] / tot; if (u <= acc) return patches[i]; } return patches[patches.length - 1]; };

  // ------------------------------------------------------------ flames
  const flameList = [];
  for (const [fi, F] of FIRES.entries()) for (let i = 0; i < F.flames; i++) {
    const a = r() - 0.5, b = r() - 0.5, core = Math.exp(-(a * a + b * b) * 6);
    const p = F.p.clone();
    let pr = 1;
    if (F.water) {   // burning oil: flames packed along the slick where it burns, tallest in the thick of it
      const P = pickPatch(r());
      const ang = r() * Math.PI * 2, rad = Math.sqrt(r()) * P.r;
      p.set(P.x + Math.cos(ang) * rad * 0.9, -0.2, P.z + Math.sin(ang) * rad * 0.6);
      pr = (1 - rad / P.r) * Math.min(1, P.r / 8);
    }
    else if (F.name === 'hole') {
      // from within: a few low flames deep in the opening, and tongues pouring out of its upper part and licking up the side
      const u = (i + 0.5) / F.flames * 2 - 1 + (r() - 0.5) * 0.15;
      toWorld(HOLE.x + u * HOLE.rx * 0.75, HOLE.y + HOLE.ry * (0.2 + 0.5 * Math.sqrt(Math.max(0, 1 - u * u))), holeZ - 2.2 - r() * 1.6, p);
    }
    else if (F.name === 'hangar') { p.addScaledVector(shipX, a * F.spread[0]); p.y += Math.abs(b) * 1.5; }
    else { p.addScaledVector(shipX, a * F.spread[0]); p.addScaledVector(shipZ, b * F.spread[1]); p.y += (shipX.y * a * F.spread[0] + shipZ.y * b * F.spread[1]) * 0; }
    const hw = F.water ? F.flame * (0.35 + 0.8 * pr) * (0.5 + r() * 0.8) : 0;
    const h = F.water ? hw : F.name === 'hole' ? (i % 4 === 0 ? 5 + r() * 3 : F.flame * (0.45 + 0.55 * r()) * (1 - 0.35 * Math.abs((i + 0.5) / F.flames * 2 - 1))) : F.water ? F.flame * (0.35 + 0.65 * Math.pow(Math.sin(i * 0.11) * 0.5 + 0.5, 1.5)) * (0.45 + r() * 0.9)
      : F.flame * (0.35 + 0.65 * core) * (0.55 + r() * 0.6);
    flameList.push({ p, w: F.name === 'hole' ? h * (0.3 + r() * 0.15) : F.water ? h * (0.9 + r() * 0.6) + 1.2 : h * (0.42 + r() * 0.25), h, seed: r() * 100, sp: 0.8 + r() * 0.7, fi, heat: F.heat * (0.6 + 0.4 * core) });
  }
  const NFL = flameList.length;
  const fA = new Float32Array(NFL * 4), fB = new Float32Array(NFL * 4);
  flameList.forEach((f, i) => { fA.set([f.p.x, f.p.y, f.p.z, f.w], i * 4); fB.set([f.h, f.seed, f.sp, f.heat], i * 4); });
  const qg = new PlaneGeometry(1, 1); qg.translate(0, 0.5, 0);
  const fg = new InstancedBufferGeometry(); fg.index = qg.index; fg.attributes.position = qg.attributes.position; fg.attributes.uv = qg.attributes.uv;
  fg.setAttribute('aA', new InstancedBufferAttribute(fA, 4)); fg.setAttribute('aB', new InstancedBufferAttribute(fB, 4)); fg.instanceCount = NFL;
  const flameU = { uTime: U.uTime, uNoise: U.uNoise, uWind: { value: WIND.clone() }, uNight: U.uNight, uFlick: { value: 1 } };
  const flameMat = new ShaderMaterial({
    uniforms: flameU, transparent: true, depthWrite: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    vertexShader: /* glsl */`
      attribute vec4 aA, aB; uniform float uTime; uniform vec3 uWind;
      varying vec2 vUv; varying float vSeed, vHeat, vSp;
      void main() {
        vec3 c = (modelMatrix * vec4(aA.xyz, 1.0)).xyz;
        vec3 right = normalize(vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]));
        float sway = sin(uTime * (1.3 + aB.z) + aB.y) * 0.08 + sin(uTime * 3.1 + aB.y * 2.0) * 0.04;
        vec3 up = normalize(vec3(0.0, 1.0, 0.0) + uWind * (0.35 + sway) * position.y);
        vec3 p = c + right * position.x * aA.w * 1.45 * (1.0 + 0.15 * sin(uTime * 2.3 + aB.y)) + up * position.y * aB.x * (0.9 + 0.18 * sin(uTime * 1.7 * aB.z + aB.y * 3.0));
        vUv = uv; vSeed = aB.y; vHeat = aB.w; vSp = aB.z;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uNoise; uniform float uTime, uNight, uFlick; varying vec2 vUv; varying float vSeed, vHeat, vSp;
      void main() {
        float y = vUv.y, t = uTime * vSp;
        vec2 q = vec2(vUv.x * 0.7 + vSeed, y * 0.9 - t * 0.55);
        float n1 = texture2D(uNoise, q * 0.5).r, n2 = texture2D(uNoise, q * 1.3 + vec2(n1 * 0.4, -t * 0.4)).g, n3 = texture2D(uNoise, q * 3.1 - vec2(0.0, t * 0.9)).b;
        // the sheet carries a bed of fire low down and two or three tongues above it that split, sway and tear off
        float x = vUv.x - 0.5 + (n1 - 0.5) * 0.5 * y + (n2 - 0.5) * 0.18;
        float split = sin((x * 7.0 + n1 * 3.0 + vSeed) ) * 0.5 + 0.5;
        float w = 0.47 * pow(1.0 - y, 0.7) + 0.03;
        float d = abs(x) / w;
        float tongues = mix(1.0, smoothstep(0.15, 0.75, split), smoothstep(0.15, 0.55, y));
        float body = (1.0 - smoothstep(0.1, 1.0, d + (n3 - 0.5) * 0.55 * (0.3 + y))) * tongues;
        float lick = smoothstep(0.0, 0.55, (n2 * 0.7 + n3 * 0.5) - y * 0.95);
        float heat = body * (pow(1.0 - y, 1.3) * 1.15 + lick * 0.45) * (0.6 + 0.75 * n1) * vHeat * uFlick;
        heat *= smoothstep(0.0, 0.06, y) * smoothstep(0.0, 0.18, vUv.x) * smoothstep(0.0, 0.18, 1.0 - vUv.x) * (1.0 - smoothstep(0.7, 1.0, y));
        // black-body colours: dull red, orange, yellow, a near-white core
        vec3 c = mix(vec3(0.35, 0.03, 0.0), vec3(1.0, 0.28, 0.03), smoothstep(0.08, 0.35, heat));
        c = mix(c, vec3(1.0, 0.62, 0.18), smoothstep(0.35, 0.65, heat));
        c = mix(c, vec3(1.0, 0.9, 0.62), smoothstep(0.65, 1.0, heat));
        c *= 1.6 + 2.2 * smoothstep(0.5, 1.0, heat);
        float a = smoothstep(0.0, 0.6, heat) * 0.88;
        // the tips turn to soot
        float soot = smoothstep(0.35, 0.85, y) * (1.0 - smoothstep(0.2, 0.5, heat));
        c = mix(c, vec3(0.04, 0.03, 0.025), soot * 0.8);
        a = max(a, soot * body * 0.55 * (1.0 - smoothstep(0.8, 1.0, y)));
        gl_FragColor = vec4(c * a, a * 0.92);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const flames = new Mesh(fg, flameMat); flames.frustumCulled = false; flames.renderOrder = 12; group.add(flames);

  // ------------------------------------------------------------ the glow round each fire and the burning bed under it
  // A fire is not only its flames: the hot air and the smoke right over it glow, and on deck the wreckage and fuel under
  // the flames lie as a bed of embers, charred black with cells of orange and yellow heat that crawl and flicker.
  const glowList = FIRES.filter((F) => !F.water).map((F) => ({ p: F.p.clone().add(new Vector3(0, F.flame * 0.45, 0)), s: F.flame * 1.5 + F.spread[0] * 0.35, h: F.heat }));
  for (const P of S.patches.slice(0, 4)) glowList.push({ p: new Vector3(P.x, 3, P.z), s: 15, h: 0.45 });
  const gA = new Float32Array(glowList.length * 4); glowList.forEach((g, i) => gA.set([g.p.x, g.p.y, g.p.z, g.s * (0.8 + 0.4 * g.h)], i * 4));
  const gq = new PlaneGeometry(1, 1), gg = new InstancedBufferGeometry(); gg.index = gq.index; gg.attributes.position = gq.attributes.position; gg.attributes.uv = gq.attributes.uv;
  gg.setAttribute('aA', new InstancedBufferAttribute(gA, 4)); gg.instanceCount = glowList.length;
  const glowMat = new ShaderMaterial({
    uniforms: { uTime: U.uTime, uNight: U.uNight, uFlick: flameU.uFlick }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */`attribute vec4 aA; varying vec2 vUv; varying float vI;
      void main() { vec4 mv = viewMatrix * modelMatrix * vec4(aA.xyz, 1.0); mv.xy += position.xy * aA.w; vUv = uv; vI = float(gl_InstanceID);
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uTime, uNight, uFlick; varying vec2 vUv; varying float vI;
      void main() { vec2 q = vUv * 2.0 - 1.0; q.y *= 1.25; float r2 = dot(q, q); if (r2 > 1.0) discard;
        float f = 0.8 + 0.2 * sin(uTime * (6.0 + vI) + vI * 3.0) * sin(uTime * 2.7 + vI);
        vec3 c = vec3(1.0, 0.42, 0.1) * exp(-r2 * 3.5) * (1.0 - r2) * f * uFlick * mix(0.08, 0.22, uNight);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const glows = new Mesh(gg, glowMat); glows.frustumCulled = false; glows.renderOrder = 11; group.add(glows);
  {
    const beds = FIRES.filter((F) => F.name === 'deck' || F.name === 'fwd');
    const parts = beds.map((F) => {
      const g = new PlaneGeometry(F.spread[0] * 1.25, F.spread[1] * 1.3, 1, 1); g.rotateX(-Math.PI / 2);
      const m = new Matrix4().makeBasis(shipX, shipX.clone().cross(shipZ).negate(), shipZ); g.applyMatrix4(m); g.translate(F.p.x, F.p.y + 0.12, F.p.z);
      return g;
    });
    const bg = parts.length > 1 ? (() => { const pos = [], uv = [], idx = []; let o = 0; for (const g of parts) { pos.push(...g.attributes.position.array); uv.push(...g.attributes.uv.array); idx.push(...Array.from(g.index.array, (k) => k + o)); o += g.attributes.position.count; } const r = new BufferGeometry(); r.setAttribute('position', new Float32BufferAttribute(pos, 3)); r.setAttribute('uv', new Float32BufferAttribute(uv, 2)); r.setIndex(idx); return r; })() : parts[0];
    const bedMat = new ShaderMaterial({
      uniforms: { uTime: U.uTime, uNoise: U.uNoise, uNight: U.uNight, uFlick: flameU.uFlick }, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      vertexShader: /* glsl */`varying vec2 vUv; varying vec3 vW; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */`uniform sampler2D uNoise; uniform float uTime, uNight, uFlick; varying vec2 vUv; varying vec3 vW;
        void main() {
          vec2 q = vUv * 2.0 - 1.0; float r = length(q * vec2(1.0, 1.1));
          float n0 = texture2D(uNoise, vW.xz * 0.035).r, n1 = texture2D(uNoise, vW.xz * 0.11 + vec2(uTime * 0.03, -uTime * 0.02)).g, n2 = texture2D(uNoise, vW.xz * 0.31 - uTime * 0.06).b;
          float edge = 1.0 - smoothstep(0.45, 1.0, r + (n0 - 0.5) * 0.6);
          if (edge <= 0.0) discard;
          float cells = smoothstep(0.5, 0.82, n1 * 0.6 + n2 * 0.5 + (1.0 - r) * 0.25 - 0.08);
          vec3 c = mix(vec3(0.02, 0.016, 0.014), mix(vec3(0.7, 0.12, 0.01), vec3(1.0, 0.62, 0.2), cells * cells), cells) * (1.0 + 2.0 * cells * uFlick);
          gl_FragColor = vec4(c, edge * mix(0.9, 1.0, cells));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const bed = new Mesh(bg, bedMat); bed.frustumCulled = false; bed.renderOrder = 8; group.add(bed);
  }

  // ------------------------------------------------------------ smoke
  const puffs = [];
  for (const [fi, F] of FIRES.entries()) for (let i = 0; i < F.smoke; i++) {
    const life = 30 + r() * 16;
    puffs.push({ fi, F, life, off: (i / F.smoke) * life + r() * 1.5, seed: r(), a: r() - 0.5, b: r() - 0.5, rot: r() * 6.28, spin: (r() - 0.5) * 0.04, sw: 0.6 + r() * 0.8 });
  }
  // and short-lived billows low in each column, so it is dense and unbroken where it leaves the fire
  for (const [fi, F] of FIRES.entries()) for (let i = 0, n = Math.round(F.smoke * 0.35); i < n; i++) {
    const life = 7 + r() * 4;
    puffs.push({ fi, F, life, off: (i / n) * life + r() * 0.5, seed: r(), a: r() - 0.5, b: r() - 0.5, rot: r() * 6.28, spin: (r() - 0.5) * 0.06, sw: 0.9 + r() * 0.6, base: true });
  }
  const NP = puffs.length;
  const sA = new Float32Array(NP * 4), sB = new Float32Array(NP * 4);
  const sg = new InstancedBufferGeometry(); const pq = new PlaneGeometry(1, 1);
  sg.index = pq.index; sg.attributes.position = pq.attributes.position; sg.attributes.uv = pq.attributes.uv;
  const sC = new Float32Array(NP); const aSC = new InstancedBufferAttribute(sC, 1); aSC.setUsage(35048);
  const aSA = new InstancedBufferAttribute(sA, 4), aSB = new InstancedBufferAttribute(sB, 4);
  aSA.setUsage(35048); aSB.setUsage(35048);   // DynamicDrawUsage
  sg.setAttribute('aA', aSA); sg.setAttribute('aB', aSB); sg.setAttribute('aC', aSC); sg.instanceCount = NP;
  const smokeU = {
    uNoise: U.uNoise, uTime: U.uTime, uSunV: { value: new Vector3() }, uSunCol: U.uSunCol, uSky: { value: new Color() }, uSkyLow: { value: new Color() },
    uFireCol: U.uFireCol, uNight: U.uNight, uFireY: { value: new Vector4() }, uGlow: { value: 1 },
  };
  const smokeMat = new ShaderMaterial({
    uniforms: smokeU, transparent: true, depthWrite: false,
    vertexShader: /* glsl */`
      attribute vec4 aA, aB;   // xyz, size; alpha, seed, rotation, height above its fire
      attribute float aC;      // steam: 0 black smoke, 1 white
      varying vec2 vQ; varying float vA, vSeed, vH, vAge, vT; varying vec2 vRot;
      void main() {
        vec3 c = (modelMatrix * vec4(aA.xyz, 1.0)).xyz;
        vec4 mv = viewMatrix * vec4(c, 1.0);
        float cr = cos(aB.z), sr = sin(aB.z);
        vec2 o = vec2(position.x * cr - position.y * sr, position.x * sr + position.y * cr);
        mv.xy += position.xy * aA.w;
        vQ = position.xy * 2.0; vRot = o; vT = aC; vA = aB.x; vSeed = aB.y; vH = aB.w; vAge = fract(aB.y * 7.0);
        gl_Position = projectionMatrix * mv;
        if (aB.x < 0.012) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // faded out: no pixels at all (overdraw)
      }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uNoise; uniform float uTime, uNight, uGlow; uniform vec3 uSunV, uSunCol, uSky, uSkyLow, uFireCol;
      varying vec2 vQ; varying float vA, vSeed, vH, vAge, vT; varying vec2 vRot;
      void main() {
        float r = length(vQ); if (r > 1.0) discard;
        vec2 uv = vRot * 0.55 + vec2(vSeed * 13.7, vSeed * 5.3) + vec2(0.0, uTime * 0.006);
        float n1 = texture2D(uNoise, uv * 0.45).r, n2 = texture2D(uNoise, uv * 1.1 + n1 * 0.3).g, n3 = texture2D(uNoise, uv * 2.6).b;
        float edge = r + (n1 - 0.5) * 0.75 + (n2 - 0.5) * 0.35 + (n3 - 0.5) * 0.12;
        float dens = (1.0 - smoothstep(0.05, 1.0, edge)) * (1.0 - smoothstep(0.5, 1.0, r));   // soft all the way out: no round puff edge
        if (dens <= 0.002) discard;
        // a billow's surface: a sphere, roughened by the noise; lit by the sun from above and by sky
        vec3 N = normalize(vec3(vQ * 0.85 + vec2(n2 - 0.5, n1 - 0.5) * 0.9, sqrt(max(0.05, 1.0 - r * r))));
        float sun = clamp(dot(N, uSunV) * 0.6 + 0.4, 0.0, 1.0);
        float age = clamp(vH / 300.0, 0.0, 1.0);
        // thick soot-black in the core near the fire; the thin edges and the old smoke far downwind grey-brown
        float thinE = (1.0 - dens) * 0.8 + age * 0.75;
        vec3 alb = mix(mix(vec3(0.075, 0.068, 0.06), vec3(0.5, 0.46, 0.4), clamp(thinE * 1.15 + (n1 - 0.5) * 0.3, 0.0, 1.0)), vec3(0.55, 0.55, 0.56), vT);
        vec3 c = alb * (uSunCol * pow(sun, 1.6) * 1.35 + uSky * (0.4 + 0.5 * N.y) + uSkyLow * 0.12);
        // the fire's glow on the underside of the column
        float glow = exp(-vH / mix(14.0, 11.0, uNight)) * (0.3 + 0.7 * clamp(-N.y + 0.35, 0.0, 1.0)) * uGlow;
        glow += exp(-vH / 80.0) * 0.22 * clamp(0.3 - N.y, 0.0, 1.0) * uNight;   // a faint far reach on the undersides
        // weak glow is deep red, strong glow orange: never mixed with the sky's blue into olive
        vec3 gc = mix(vec3(0.55, 0.1, 0.02), uFireCol, smoothstep(0.1, 0.6, glow));
        c *= 1.0 - clamp(glow, 0.0, 1.0) * 0.6 * uNight;
        c += gc * glow * mix(0.14, 1.1, uNight) * (0.5 + 0.7 * n2 * n1);
        c += vec3(0.05, 0.06, 0.08) * clamp(N.y * 0.7 + 0.3, 0.0, 1.0) * uNight * (0.6 + 0.4 * n1);   // moonlight on the tops of the billows
        float a = min(1.0, dens * vA * (0.75 + 0.25 * n3) * 1.15);
        gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const smoke = new Mesh(sg, smokeMat); smoke.frustumCulled = false; smoke.renderOrder = 10; group.add(smoke);

  // ------------------------------------------------------------ embers
  const NE = 460, eSrc = [0, 0, 1, 3, 4, 0, 4, 3];
  const ePos = new Float32Array(NE * 3), eSeed = new Float32Array(NE * 4);
  for (let i = 0; i < NE; i++) eSeed.set([eSrc[i % eSrc.length], r(), r(), r()], i * 4);
  const eg = new BufferGeometry(); eg.setAttribute('position', new Float32BufferAttribute(ePos, 3)); eg.setAttribute('aS', new Float32BufferAttribute(eSeed, 4));
  const embMat = new ShaderMaterial({
    uniforms: { uPx: { value: 1 }, uTime: U.uTime, uNight: U.uNight }, transparent: true, depthWrite: false, blending: AdditiveBlending,
    vertexShader: /* glsl */`attribute vec4 aS; uniform float uPx, uTime; varying float vB;
      void main(){ vec4 mv = viewMatrix * modelMatrix * vec4(position, 1.0); float d = max(1.0, -mv.z);
        vB = aS.w * (0.5 + 0.5 * sin(uTime * (8.0 + aS.z * 9.0) + aS.y * 40.0));
        gl_PointSize = max(1.2 * uPx, uPx * 260.0 * (0.25 + aS.z * 0.4) / d); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`uniform float uNight; varying float vB; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0) discard;
      vec3 c = vec3(1.0, 0.5, 0.12) * (1.0 - r2) * vB * mix(1.4, 2.6, uNight); gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  });
  const embers = new Points(eg, embMat); embers.frustumCulled = false; embers.renderOrder = 13; group.add(embers);

  // ------------------------------------------------------------ per frame
  const order = new Array(NP).fill(0).map((_, i) => i), depth = new Float32Array(NP), P = new Vector3();
  const wpos = new Array(NP).fill(0).map(() => new Vector3()), wsize = new Float32Array(NP), walpha = new Float32Array(NP), wh = new Float32Array(NP);
  const camL = new Vector3(), inv = new Matrix4();
  const lightsOut = FIRES.slice(0, 5).map((F) => ({ pos: F.out ? F.p.clone().addScaledVector(F.out, 9).add(new Vector3(0, 3, 0)) : F.p.clone().add(new Vector3(0, F.water ? 4 : F.flame * 0.35, 0)) }));
  const flick = [1, 1, 1, 1, 1];
  const wm = new Matrix4();
  return {
    group,
    lights: [lightsOut[0], lightsOut[1], lightsOut[4]],   // the burning oil's glow on her side is the side light's
    layout(m) { wm.copy(m); },
    update(t, dt, cam, night) {
      // flicker: a few incommensurate sines per fire, never in step
      for (let i = 0; i < 5; i++) flick[i] = 0.78 + 0.12 * Math.sin(t * 7.1 + i * 2.3) + 0.07 * Math.sin(t * 13.7 + i) + 0.05 * Math.sin(t * 2.3 + i * 4.1);
      flameU.uFlick.value = 0.92 + 0.08 * Math.sin(t * 9.3);
      U.uHot.value = 0.75 + 0.25 * flick[1];
      // the sea and the steel learn where the fires are (world coordinates, after the phone layout)
      for (let i = 0; i < NF; i++) {
        const F = FIRES[i], o = U.uFire.value[i];
        if (!F) { o.set(0, 0, 0, 0); continue; }
        P.copy(F.p).applyMatrix4(wm); P.y += F.water ? 3 : F.flame * 0.4;
        o.set(P.x, P.y, P.z, F.heat * flick[i] * 3.0);
      }
      // smoke: place every billow, then sort back to front
      group.updateMatrixWorld(); inv.copy(group.matrixWorld);
      camL.copy(cam.position);
      for (let i = 0; i < NP; i++) {
        const s = puffs[i], F = s.F, age = ((t + s.off) % s.life + s.life) % s.life, u = age / s.life;
        // a hot column rising fast then slowing, bent over by the wind as it climbs
        const rise = F.rise * (55 * (1 - Math.exp(-age / 7)) + 4.2 * age);
        const drift = 14 * age * (0.3 + 0.7 * Math.min(1, age / 4));
        const spread = 3 + age * 1.1 * s.sw;
        const swirl = Math.sin(age * 0.35 + s.seed * 20) * spread * 0.35;
        P.copy(F.p);
        if (F.water) { const Pp = patches[(i * 7) % Math.min(7, patches.length)]; P.set(Pp.x + s.a * Pp.r * 2.2, 0.5, Pp.z + s.b * Pp.r * 1.4); }   // the slick's smoke rises from its thickest part, near the hole, as one broad column
        if (F.out) P.addScaledVector(F.out, Math.min(8, age * 3));
        const keep = F.water ? 0.0 : Math.exp(-age / 6);
        P.x += WIND.x * drift + s.a * F.spread[0] * 0.6 * keep + (-WIND.z) * (s.b * spread + swirl);
        P.z += WIND.z * drift + s.a * F.spread[0] * 0.3 * keep + WIND.x * (s.b * spread + swirl) * 0.6;
        P.y += rise + s.b * spread * 0.4 + Math.sin(age * 0.5 + s.seed * 9) * spread * 0.15;
        wpos[i].copy(P);
        wsize[i] = F.puff * (0.7 + 0.5 * s.sw) + age * (1.3 + 1.1 * s.sw);
        walpha[i] = s.base ? Math.min(1, age / 0.8) * (1 - MathUtils.smoothstep(u, 0.5, 1.0)) * 0.9 : Math.min(1, age / 1.2) * (1 - MathUtils.smoothstep(u, 0.25, 1.0)) * (0.85 - 0.6 * u);
        wh[i] = rise + drift * 0.3;
        depth[i] = P.distanceToSquared(camL);
      }
      order.sort((a, b) => depth[b] - depth[a]);
      for (let k = 0; k < NP; k++) {
        const i = order[k], s = puffs[i];
        sA[k * 4] = wpos[i].x; sA[k * 4 + 1] = wpos[i].y; sA[k * 4 + 2] = wpos[i].z; sA[k * 4 + 3] = wsize[i];
        sB[k * 4] = walpha[i] * (s.F.thin || 1); sC[k] = s.F.tint || 0; sB[k * 4 + 1] = s.seed; sB[k * 4 + 2] = s.rot + s.spin * t; sB[k * 4 + 3] = wh[i];
      }
      aSA.needsUpdate = true; aSB.needsUpdate = true; aSC.needsUpdate = true;
      smokeU.uSunV.value.copy(U.uSun.value).transformDirection(cam.matrixWorldInverse);
      smokeU.uGlow.value = 0.85 + 0.15 * flick[0];
      // embers
      const ep = eg.attributes.position.array;
      for (let i = 0; i < NE; i++) {
        const F = FIRES[eSeed[i * 4]], sd = eSeed[i * 4 + 1], s2 = eSeed[i * 4 + 2], life = 2 + s2 * 3.5;
        // (they stay close to the flames and the root of the plume: a few tens of metres, not far above it)
        const age = ((t + sd * 40) % life), up = (5 + s2 * 7) * age - 0.7 * age * age;
        const sw = Math.sin(age * 2.5 + sd * 30) * 2.5 * age;
        ep[i * 3] = F.p.x + (sd - 0.5) * F.spread[0] * 0.8 + WIND.x * 5 * age + (-WIND.z) * sw;
        ep[i * 3 + 1] = F.p.y + 2 + up;
        ep[i * 3 + 2] = F.p.z + (s2 - 0.5) * F.spread[1] * 0.8 + WIND.z * 5 * age + WIND.x * sw;
        eSeed[i * 4 + 3] = Math.max(0, 1 - age / life);
      }
      eg.attributes.position.needsUpdate = true; eg.attributes.aS.needsUpdate = true;
      embMat.uniforms.uPx.value = ctx.renderer.getPixelRatio() * (ctx.renderer.domElement.height / ctx.renderer.getPixelRatio() / 800);
      return [flick[0], flick[1], flick[4], flick[3]];
    },
    applyColors(col, night) {
      smokeU.uSky.value.copy(col.sky1).lerp(col.sky3, 0.5).multiplyScalar(MathUtils.lerp(1.0, 0.5, night));
      smokeU.uSkyLow.value.copy(U.uWater.value);
    },
  };
}
