// The deck's load and what becomes of it. Aircraft and gear still chained where they were parked (some already under
// the sea on the sunk forward deck); a fighter and a tractor caught half over the low port edge, rocking; rafts,
// canisters and crates floating, a helicopter upside down in the water. And the endless story: every 8 to 20 s
// another thing breaks loose (out of the fire on the after deck, where it cannot be seen appearing), slides down the
// listing deck towards the viewer, goes over the edge or into the sea where the deck is awash, hits the water with a
// splash and a ring of foam, floats a moment and sinks into the blue, trailing bubbles. Everything is a pure function
// of time on a 16-event cycle, so a still frame (reduced motion) is one moment of it and the loop has no seam.
import {
  Group, Mesh, InstancedMesh, MeshStandardMaterial, Matrix4, Vector3, Quaternion, Euler, Points, BufferGeometry,
  Float32BufferAttribute, ShaderMaterial, AdditiveBlending, NormalBlending, Color, MathUtils,
} from 'three';
import { fighter, radarPlane, helicopter, tractor, crates, canister, raft } from './aircraft.js';
import { DECK, outlineZ, L } from './hull.js';
import { waveH, NI } from './water.js';
import { rng } from '../../tex.js';

const G = 9.81;
// parked, chained: [type, x, z, heading in degrees (0 = towards the bow)]
const PARKED = [
  ['f', 104, 24.5, -135], ['f', 117, 24.5, -135], ['f', 130, 24.5, -135], ['f', 178, 24, -135], ['f', 191, 23.5, -135],
  ['f', 204, 23, -135], ['f', 217, 22, -132], ['f', 232, 20, -128],
  ['e', 56, 12, 175], ['h', 64, -6, 95], ['h', 96, 6, 160],
  ['t', 88, 13, 40], ['t', 140, 2, -70], ['c', 70, 4, 10], ['c', 196, 12, 30], ['k', 98, 16, 0],
  ['f', 14, -18, 160], ['f', 28, -22, 165],
  // on the sunk forward deck: under the water now, still held by their chains
  ['f', 262, 10, 180], ['f', 280, 1, 170], ['f', 298, 12, 190], ['f', 250, -14, 30], ['e', 236, -4, 200], ['t', 270, -10, 60],
];
// the cycle: things that break loose. spawn [x, z] in ship coordinates, inside a fire, and a type
const SPAWNS = [[32, 9], [40, 3], [45, 11], [35, 14], [152, 20], [160, 16], [46, 5], [156, 23]];
const TYPES = ['f', 't', 'c', 'f', 'h', 'k', 'f', 'c'];
const N_EV = 16, K = 8;

export function buildCargo(ctx, S) {
  const { U, body, world, underwater, STILL } = S;
  const group = new Group();
  const mat = underwater(new MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2 }), U, { tag: 'cargo' });
  const geos = { f: fighter(true), e: radarPlane(), h: helicopter(), t: tractor(), c: crates(), k: canister(), r: raft() };

  // ------------------------------------------------------------ parked (in ship coordinates)
  const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), one = new Vector3(1, 1, 1);
  for (const type of Object.keys(geos)) {
    const list = PARKED.filter((p) => p[0] === type);
    if (!list.length) continue;
    const im = new InstancedMesh(geos[type], mat, list.length);
    list.forEach((p, i) => im.setMatrixAt(i, m4.compose(v.set(p[1], DECK, p[2]), q.setFromEuler(e.set(0, MathUtils.degToRad(p[3]), 0)), one)));
    body.add(im);
  }

  // ------------------------------------------------------------ caught half over the port edge, rocking
  const hanging = [
    { g: geos.f, x: 40, tilt: -0.72, back: 1.6, rock: 0.025, ph: 0 },
    { g: geos.t, x: 97, tilt: -0.55, back: 0.2, rock: 0.04, ph: 1.7 },
  ].map((h) => { const m = new Mesh(h.g, mat); body.add(m); return Object.assign(h, { m, z: outlineZ(h.x, -1) + 0.4 }); });

  // ------------------------------------------------------------ floating in the sea (world)
  const toWorld = S.toWorld;
  const floatSpots = [
    ['r', 120, -78, 0.3], ['r', 160, -95, 1.1], ['r', 40, -70, 2.0], ['k', 140, -66, 0.4], ['k', 90, -58, 1.2], ['k', 175, -84, 2.5],
    ['k', 70, -90, 0.9], ['c', 110, -62, 0.2], ['c', 205, -70, 1.6], ['hU', 238, -60, 0.6], ['k', 30, -55, 2.2],
  ];
  const floaters = floatSpots.map(([type, x, z, rot]) => {
    const m = new Mesh(type === 'hU' ? geos.h : geos[type], mat); group.add(m);
    const p = toWorld(x, 0, z); p.y = 0;
    return { m, p, rot, up: type === 'hU', draft: type === 'hU' ? 1.4 : type === 'r' ? 0.18 : type === 'c' ? 0.9 : 0.35, ph: x * 0.1 };
  });

  // ------------------------------------------------------------ the cycle of things breaking loose
  const r = rng(2024);
  const gaps = []; for (let i = 0; i < N_EV; i++) gaps.push(8 + r() * 12);
  const P = gaps.reduce((a, b) => a + b, 0);
  const evT = []; { let acc = 0; for (const g2 of gaps) { evT.push(acc); acc += g2; } }
  const objs = TYPES.map((type) => { const m = new Mesh(geos[type], mat); m.visible = false; m.matrixAutoUpdate = false; group.add(m); return { m, type }; });
  // per event: where it starts, which way it slides (the deck's fall line, bent by buckled plates), how fast
  const fallLine = new Vector3(Math.sin(0.113) * 0 + 0.51, 0, -0.86).normalize();
  const evs = [];
  for (let k = 0; k < N_EV; k++) {
    const j = k % K, sp = SPAWNS[j];
    const sx = sp[0] + (r() - 0.5) * 6, sz = sp[1] + (r() - 0.5) * 4;
    const bend = (r() - 0.5) * 0.35, dx = fallLine.x * Math.cos(bend) - fallLine.z * Math.sin(bend), dz = fallLine.x * Math.sin(bend) + fallLine.z * Math.cos(bend);
    let s = 0; while (s < 140 && sz + dz * s > outlineZ(sx + dx * s, -1) + 0.6) s += 0.25;
    const a = 0.5 + r() * 0.35;
    evs.push({ j, sx, sz, dx, dz, Ls: s, a, Ts: Math.sqrt(2 * s / a), Tw: 2.2, h0: r() * Math.PI * 2, spin: (r() - 0.5) * 0.12, om: 1.2 + r() * 1.2, roll: (r() - 0.5) * 0.8, seed: r() });
  }

  // the state of event k at time tau after it begins: world position, quaternion, phase
  const qShip = new Quaternion(), pShip = new Vector3(), sShip = new Vector3();
  const tmpQ = new Quaternion(), tmpQ2 = new Quaternion(), axis = new Vector3(), up = new Vector3(0, 1, 0);
  const edgeP = new Vector3(), edgeV = new Vector3();
  function stateAt(ev, tau, outP, outQ) {
    const { sx, sz, dx, dz, a, Ts, Tw, Ls } = ev;
    const head = ev.h0 + ev.spin * Math.max(0, tau - Tw);
    const qDeck = tmpQ.copy(qShip).multiply(tmpQ2.setFromAxisAngle(up, head));
    if (tau < Tw + Ts) {   // waiting in the fire, then sliding
      const st = Math.max(0, tau - Tw), s = 0.5 * a * st * st;
      toWorld(sx + dx * s, DECK, sz + dz * s, outP); outQ.copy(qDeck);
      if (outP.y < 0.2) return 'awash';   // slid into the sea where the deck is under
      return st > 0 ? 'slide' : 'wait';
    }
    // off the edge: the world velocity and the axis it tips about
    toWorld(sx + dx * Ls, DECK, sz + dz * Ls, edgeP);
    const vEdge = a * Ts;
    toWorld(sx + dx * (Ls + 1), DECK, sz + dz * (Ls + 1), edgeV).sub(edgeP).multiplyScalar(vEdge);
    axis.set(dz, 0, -dx).applyQuaternion(qShip).normalize().negate();   // up x slide direction, in the world
    const tf = tau - Tw - Ts;
    const vy = edgeV.y, y0 = edgeP.y + 0.6;
    const Tf = y0 > 0.3 ? (vy + Math.sqrt(vy * vy + 2 * G * y0)) / G : 0;   // time to the water (none if the edge is awash)
    if (tf < Tf) {
      outP.copy(edgeP).addScaledVector(edgeV, tf); outP.y = y0 + vy * tf - 0.5 * G * tf * tf;
      outQ.setFromAxisAngle(axis, ev.om * tf).multiply(qDeck);
      return 'fall';
    }
    const tw = tf - Tf;
    // in the water: the plunge slows, it floats a moment, then sinks nose first, ever faster to a steady 2 m/s
    const hv = Math.exp(-tw / 1.6);
    outP.copy(edgeP).addScaledVector(edgeV, Tf + 1.6 * (1 - hv));
    const float = 5 + ev.seed * 4;
    const plunge = -2.2 * (1 - Math.exp(-tw * 2.5)) * Math.exp(-tw * 0.9);
    const sinkT = Math.max(0, tw - float);
    const sink = sinkT < 3 ? 0.33 * sinkT * sinkT : 3 + 2.0 * (sinkT - 3);
    outP.y = Math.min(-0.5, edgeP.y) + plunge - sink + (sinkT === 0 ? waveH(outP.x, outP.z, tau) * 0.8 : 0);
    const ang = ev.om * Tf + ev.om * 0.5 * (1 - Math.exp(-tw * 2)) + Math.min(1.1, sinkT * 0.06);
    outQ.setFromAxisAngle(axis, ang).multiply(qDeck);
    tmpQ2.setFromAxisAngle(edgeV.clone().normalize(), ev.roll * Math.min(1, tw * 0.2)); outQ.premultiply(tmpQ2);
    return sinkT > 0 ? 'sink' : 'float';
  }
  // which event is current for each object, and how long since it began
  function eventFor(j, t) {
    const tc = ((t % P) + P) % P;
    let best = null;
    for (let k = j; k < N_EV; k += K) { let tau = tc - evT[k]; if (tau < 0) tau += P; if (!best || tau < best.tau) best = { k, tau }; }
    return best;
  }

  // the clock's offset: chosen so the opening frame already tells the story (something in the air, a splash,
  // something sliding, things sinking)
  let T0 = 0;
  {
    const P0 = new Vector3(), Q0 = new Quaternion();
    S.pose.updateMatrixWorld(true); S.body.matrixWorld.decompose(pShip, qShip, sShip);
    let bestScore = -1;
    for (let o = 0; o < P; o += 0.5) {
      let sc = 0;
      for (let j = 0; j < K; j++) {
        const { k, tau } = eventFor(j, 4.2 + o), ph = stateAt(evs[k], tau, P0, Q0);
        if (ph === 'fall') sc += 4; else if (ph === 'slide') sc += 1.5; else if (ph === 'float') sc += 1.2; else if (ph === 'sink' && P0.y > -45) sc += 0.7;
        if (ph === 'fall' && P0.y < 6) sc += 1;
      }
      if (sc > bestScore) { bestScore = sc; T0 = o; }
    }
  }

  // ------------------------------------------------------------ splashes: spray and a ring of foam
  const NS = 4, NP = 220;
  const spray = (() => {
    const pos = new Float32Array(NS * NP * 3), sd = new Float32Array(NS * NP * 4), slot = new Float32Array(NS * NP);
    const rr = rng(55);
    for (let s = 0; s < NS; s++) for (let i = 0; i < NP; i++) {
      const k = s * NP + i, a = rr() * Math.PI * 2, out = Math.pow(rr(), 0.6);
      sd.set([Math.cos(a) * out * (3 + rr() * 6), 6 + rr() * 16 * (1 - out * 0.6), Math.sin(a) * out * (3 + rr() * 6), rr()], k * 4);
      slot[k] = s;
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3));
    g.setAttribute('aV', new Float32BufferAttribute(sd, 4)); g.setAttribute('aSlot', new Float32BufferAttribute(slot, 1));
    const uni = { uSplash: { value: Array.from({ length: NS }, () => new Vector3(0, 0, -1)) }, uSize: { value: Array.from({ length: NS }, () => 1) }, uPx: { value: 1 }, uSunCol: U.uSunCol, uNight: U.uNight, uFireCol: U.uFireCol };
    const m = new ShaderMaterial({
      uniforms: uni, transparent: true, depthWrite: false, blending: NormalBlending,
      vertexShader: /* glsl */`
        attribute vec4 aV; attribute float aSlot; uniform vec3 uSplash[${NS}]; uniform float uSize[${NS}]; uniform float uPx;
        varying float vA;
        void main() {
          int s = int(aSlot + 0.5); vec3 S = uSplash[0]; float sz = uSize[0];
          ${Array.from({ length: NS }, (_, i) => `if (s == ${i}) { S = uSplash[${i}]; sz = uSize[${i}]; }`).join(' ')}
          float t = S.z; vec3 p = vec3(S.x, 0.0, S.y);
          if (t < 0.0 || t > 4.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; vA = 0.0; return; }
          vec3 vel = aV.xyz * vec3(sz, sqrt(sz), sz);
          float drag = 1.0 - exp(-t * 1.4);
          p += vec3(vel.x, 0.0, vel.z) * drag / 1.4;
          p.y = max(0.0, vel.y * t - 4.9 * t * t);
          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_PointSize = uPx * (1.5 + aV.w * 3.5) * (1.0 + t * 0.8) * sz * 70.0 / max(1.0, -mv.z);
          vA = (1.0 - smoothstep(1.2, 4.0, t)) * (p.y > 0.05 || t < 0.4 ? 1.0 : 0.0) * (0.35 + 0.4 * aV.w);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uSunCol, uFireCol; uniform float uNight; varying float vA;
        void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0) discard;
          vec3 c = mix(vec3(0.92, 0.95, 0.97) * (0.5 + 0.5 * uSunCol), uFireCol * 0.5 + vec3(0.04, 0.05, 0.07), uNight);
          gl_FragColor = vec4(c, vA * (1.0 - r2));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const pts = new Points(g, m); pts.frustumCulled = false; pts.renderOrder = 8;
    return pts;
  })();
  ctx.scene.add(spray);

  // ------------------------------------------------------------ bubble trails from what sinks
  const NB = 70;
  const bub = (() => {
    const pos = new Float32Array(K * NB * 3), a = new Float32Array(K * NB);
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('aA', new Float32BufferAttribute(a, 1));
    const m = new ShaderMaterial({
      uniforms: { uPx: { value: 1 }, uWater: U.uWater, uSunCol: U.uSunCol, uSig: U.uSig }, transparent: true, depthWrite: false, blending: AdditiveBlending,
      vertexShader: /* glsl */`attribute float aA; uniform float uPx; varying float vA; varying float vD; void main(){ vec4 mv = viewMatrix * vec4(position, 1.0);
        gl_PointSize = uPx * 60.0 * (0.6 + fract(aA * 13.0)) / max(1.0, -mv.z); vA = aA; vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */`uniform vec3 uWater, uSunCol, uSig; varying float vA; varying float vD;
        void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r2 = dot(q, q); if (r2 > 1.0 || vA <= 0.0) discard;
          float ring = smoothstep(0.4, 1.0, r2) * (1.0 - smoothstep(0.85, 1.0, r2)) + (1.0 - smoothstep(0.0, 0.15, dot(q + vec2(0.3, 0.35), q + vec2(0.3, 0.35)))) * 0.8;
          vec3 c = (uWater * 4.0 + uSunCol * 0.35) * ring * fract(vA) * exp(-uSig.b * vD * 0.8);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const p = new Points(g, m); p.frustumCulled = false; p.renderOrder = 7;
    return p;
  })();
  ctx.scene.add(bub);

  // ------------------------------------------------------------ per frame
  const P1 = new Vector3(), Q1 = new Quaternion(), P2 = new Vector3(), Q2 = new Quaternion();
  const impacts = [];
  let px = 1;
  return {
    group,
    layout() {},
    update(t, dt, cam) {
      const T = t + T0;
      body.matrixWorld.decompose(pShip, qShip, sShip);
      px = ctx.renderer.getPixelRatio() * (ctx.renderer.domElement.height / ctx.renderer.getPixelRatio() / 800);
      spray.material.uniforms.uPx.value = px; bub.material.uniforms.uPx.value = px;
      const inv = world.matrixWorld.clone().invert();
      impacts.length = 0;
      const bp = bub.geometry.attributes.position.array, ba = bub.geometry.attributes.aA.array;
      for (let j = 0; j < K; j++) {
        const o = objs[j], { k, tau } = eventFor(j, T), ev = evs[k];
        const ph = stateAt(ev, tau, P1, Q1);
        const deep = P1.y < -70;
        o.m.visible = !deep;
        // the object lives in the world group: bring the world-space pose into it
        m4.compose(P1, Q1, one); o.m.matrix.multiplyMatrices(inv, m4); o.m.matrixWorldNeedsUpdate = true;
        // the moment it hit the water
        if (ph === 'float' || ph === 'sink' || ph === 'awash') {
          // the instant it reached the water, by bisection between the start of its slide and now
          let lo = ev.Tw, hi = tau;
          for (let it = 0; it < 16; it++) { const mid = (lo + hi) / 2, p2 = stateAt(ev, mid, P2, Q2); if (p2 === 'slide' || p2 === 'fall' || p2 === 'wait') lo = mid; else hi = mid; }
          stateAt(ev, hi, P2, Q2);
          const age = tau - hi;
          if (age < 30) impacts.push({ x: P2.x, z: P2.z, age, size: o.type === 'f' || o.type === 'h' ? 4.5 : 2.6 });
        }
        // bubbles, streaming up from the path it took
        for (let b = 0; b < NB; b++) {
          const i = j * NB + b, back = b * 0.35 + 0.2;
          let alpha = 0;
          if (ph === 'sink' || ph === 'float') {
            const ph2 = stateAt(ev, tau - back, P2, Q2);
            if ((ph2 === 'sink' || ph2 === 'float') && P2.y < -0.6) {
              const rise = back * (0.5 + ((b * 7) % 5) * 0.15);
              const jx = Math.sin(b * 12.9 + k) * 0.8, jz = Math.cos(b * 7.1 + k) * 0.8;
              bp[i * 3] = P2.x + jx + Math.sin(T * 1.7 + b) * 0.3; bp[i * 3 + 1] = Math.min(-0.3, P2.y + rise + 1.0); bp[i * 3 + 2] = P2.z + jz;
              alpha = Math.max(0.0001, Math.min(0.99, 0.95 - b / NB)) + b;   // integer part keeps the bubble's size seed
            }
          }
          if (!alpha) { bp[i * 3 + 1] = -9999; }
          ba[i] = alpha;
        }
      }
      bub.geometry.attributes.position.needsUpdate = true; bub.geometry.attributes.aA.needsUpdate = true;
      impacts.sort((a, b) => a.age - b.age);
      for (let i = 0; i < NI; i++) { const im = impacts[i]; if (im) U.uImp.value[i].set(im.x, im.z, im.age, im.size); else U.uImp.value[i].set(0, 0, -1, 0); }
      for (let i = 0; i < NS; i++) { const im = impacts[i]; const sp = spray.material.uniforms; if (im) { sp.uSplash.value[i].set(im.x, im.z, im.age); sp.uSize.value[i] = im.size / 4.5; } else sp.uSplash.value[i].set(0, 0, -1); }
      // the ones caught on the edge rock as the ship rolls
      for (const h of hanging) {
        const a = h.tilt + Math.sin(t * 0.7 + h.ph) * h.rock + Math.sin(t * 1.9 + h.ph) * h.rock * 0.3;
        h.m.matrix.compose(v.set(h.x, DECK, h.z), q.setFromEuler(e.set(a, 0, 0)), one).multiply(m4.makeRotationY(Math.PI / 2)).multiply(new Matrix4().makeTranslation(h.back, 0, 0));
        h.m.matrixAutoUpdate = false; h.m.matrixWorldNeedsUpdate = true;
      }
      // the floaters ride the swell
      for (const f of floaters) {
        P2.copy(f.p).applyMatrix4(world.matrixWorld);
        const y = waveH(P2.x, P2.z, t), dx = waveH(P2.x + 2, P2.z, t) - y, dz = waveH(P2.x, P2.z + 2, t) - y;
        P1.set(P2.x, y - f.draft, P2.z);
        Q1.setFromEuler(e.set(-dz * 0.35 + (f.up ? Math.PI : 0), f.rot + Math.sin(t * 0.05 + f.ph) * 0.2, dx * 0.35));
        m4.compose(P1, Q1, one); f.m.matrix.multiplyMatrices(inv, m4); f.m.matrixAutoUpdate = false; f.m.matrixWorldNeedsUpdate = true;
      }
    },
    applyColors() {},
  };
}
