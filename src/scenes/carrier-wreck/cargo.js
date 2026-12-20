// The deck's load and what becomes of it. Aircraft and gear still chained where they were parked (some already under
// the sea on the sunk forward deck); a fighter and a tractor caught half over the low port edge, rocking; rafts,
// canisters and crates floating, a helicopter upside down in the water. And the endless story: every 8 to 20 s
// another thing breaks loose (out of the fire on the after deck, where it cannot be seen appearing), slides down the
// listing deck towards the viewer, goes over the edge or into the sea where the deck is awash, hits the water with a
// splash and a ring of foam, floats a moment and sinks into the blue, trailing bubbles. Everything is a pure function
// of time on a 16-event cycle, so a still frame (reduced motion) is one moment of it and the loop has no seam.
import {
  Group, Mesh, InstancedMesh, MeshStandardMaterial, Matrix4, Vector3, Quaternion, Euler, Points, BufferGeometry,
  Float32BufferAttribute, ShaderMaterial, AdditiveBlending, NormalBlending, Color, MathUtils, PlaneGeometry,
} from 'three';
import { fighter, radarPlane, helicopter, tractor, crates, canister, raft } from './aircraft.js';
import { DECK, outlineZ, L, HANGAR_DECK } from './hull.js';
import { waveH, NI } from './water.js';
import { rng } from '../../tex.js';

const G = 9.81;
// parked, chained: [type, x, z, heading in degrees (0 = towards the bow)]
const PARKED = [
  ['f', 104, 24.5, -135], ['f', 114.5, 24.5, -135], ['f', 125, 24.5, -135], ['f', 135.5, 24.5, -135], ['f', 178, 24, -135], ['f', 191, 23.5, -135],
  ['f', 204, 23, -135], ['f', 217, 22, -132], ['f', 232, 20, -128],
  ['e', 56, 12, 175], ['h', 64, -6, 95], ['h', 96, 6, 160],
  ['t', 88, 13, 40], ['t', 140, 2, -70], ['c', 70, 4, 10], ['c', 196, 12, 30], ['k', 98, 16, 0],
  ['f', 14, -18, 160], ['f', 28, -22, 165],
  // the starboard row forward of the lifts, tails out over the edge, running on towards the bow (the high side: still dry)
  ['f', 244, 22.8, -130], ['f', 254, 21.5, -130], ['f', 264, 20.2, -128], ['f', 274, 18.8, -127], ['f', 284, 17.2, -126], ['f', 294, 15.2, -124],
  // aft, in the corner behind the island and on the stern
  ['f', 24, 23, -140], ['f', 37, 23.5, -140], ['h', 12, 6, 180], ['f', 40, -12, 170],
  // the street between the island and the landing area
  ['f', 100, 11, -100], ['f', 112, 10.5, -100], ['e', 128, 11, -95], ['h', 46, 14, -90],
  // forward on the high deck, still held by their chains
  // (the two bow catapult lanes stay clear, as on every deck photographed from above: parking only along the edges)
  ['f', 250, -14, 30], ['e', 236, -4, 200], ['t', 270, -11, 60], ['f', 228, -16, 40], ['f', 330, 12.5, -122], ['t', 322, -15, 120], ['c', 326, -10, 15],
  // the port bow row along the edge, tails out over the catwalk, as the photos from above show every edge packed
  ['f', 232, -17.5, 120], ['f', 242, -17.1, 122], ['f', 252, -16.7, 124], ['f', 262, -16.3, 124], ['f', 272, -15.9, 126], ['f', 282, -15.5, 126], ['f', 292, -15, 126],
  ['f', 306, 13, -128], ['f', 318, 10, -130], ['h', 228, 24, -100], ['f', 160, 27, -135], ['f', 147, 27.5, -135],
  // a pack in the middle of the deck (as photos from above show them): folded wings over each other, noses in, close together
  ['f', 186, 2, -150], ['f', 192, 8, -148], ['f', 198, 14, -150], ['f', 204, 3, -152], ['f', 210, 9, -150], ['f', 216, 15, -148],
  ['f', 222, 4, -150], ['f', 196, -4, 30], ['f', 208, -3, 28], ['e', 182, 15, -95],
  // burnt out in the fires: black hulks, a tail fin down
  ['b', 122, 2, -70], ['b', 134, 11, 40], ['b', 160, 22, -135], ['b', 171, 15, 120], ['b', 112, 12, 160],
  // slid down into a heap against the low port edge aft, jumbled: [type, x, z, yaw, roll, pitch, lift]
  // (it lies where the sea now crosses the port edge: the lowest of them already awash)
  ['f', 155, -35.5, -60, 0.35, 0.1, 0.6], ['f', 143, -34.5, 20, -0.25, 0.05, 0.5], ['f', 149, -31, 75, 0.5, -0.1, 1.4], ['t', 136, -34, 15, 0.3, 0, 0.3],
  ['f', 131, -30.5, 140, -0.4, 0.15, 0.9], ['h', 163, -33, -30, 0.6, 0.1, 1.0], ['c', 139, -28, 30, 0.6, 0.3, 0.4], ['k', 160, -29, 0.4, 1.2, 0.3, 0.3], ['k', 134, -27, 1.4, 0.2, 1.5, 0.2],
];
// (the heap was laid out against the port edge at x 131-163; the sea now crosses that edge further forward, at x ~190,
// so it lies 34 m further forward, where the deck meets the water)
for (const p of PARKED) if (p.length === 7) { const nx = p[1] + 34; p[2] += (outlineZ(nx, -1) - outlineZ(p[1], -1)) * 0.6; p[1] = nx; }
// the cycle: things that break loose. spawn [x, z] in ship coordinates, inside a fire, and a type
// big things (aircraft, a tractor) alternate with small ones (canisters, crates), so something is always on its way
// down while a big one goes only every 8 to 20 s
const SPAWNS = [[172, 9], [180, 3], [166, 12], [176, 14], [206, 20], [210, 16], [186, 6], [200, 22], [220, 10], [196, 8], [228, 4], [190, 14]];
const TYPES = ['f', 'k', 'h', 'c', 'f', 'k', 't', 'c', 'f', 'k', 'e', 'c'];
const N_EV = 24, K = 12;

export function buildCargo(ctx, S) {
  const { U, body, world, underwater, STILL } = S;
  const group = new Group();
  const mat = underwater(new MeshStandardMaterial({ vertexColors: true, color: 0xc4c4c4, roughness: 0.6, metalness: 0.15 }), U, { tag: 'cargo' });
  const geos = { f: fighter(true), e: radarPlane(), h: helicopter(), t: tractor(), c: crates(), k: canister(), r: raft(), b: fighter(true, true) };
  // burnt hulks: the same airframe, charred black and rust-brown, lying lower on burst tyres
  const burnt = underwater(new MeshStandardMaterial({ vertexColors: true, color: 0xffffff, roughness: 0.95, metalness: 0.05 }), U, { tag: 'burnt' });

  // ------------------------------------------------------------ parked (in ship coordinates)
  const m4 = new Matrix4(), q = new Quaternion(), e = new Euler(), v = new Vector3(), one = new Vector3(1, 1, 1);
  for (const type of Object.keys(geos)) {
    const list = PARKED.filter((p) => p[0] === type);
    if (!list.length) continue;
    const im = new InstancedMesh(geos[type], type === 'b' ? burnt : mat, list.length);
    // no two airframes the same shade: weathering, repainted panels, a cleaner one fresh from overhaul
    const rv = rng(77 + type.charCodeAt(0)); const tint = new Color();
    list.forEach((p, i) => { const k = 0.84 + rv() * 0.3; im.setColorAt(i, tint.setRGB(k, k * (0.99 + rv() * 0.02), k * (0.98 + rv() * 0.04))); });
    list.forEach((p, i) => im.setMatrixAt(i, m4.compose(v.set(p[1], DECK + (p[6] || 0) - (type === 'b' ? 0.1 : 0), p[2]), q.setFromEuler(e.set(p[4] || 0, MathUtils.degToRad(p[3]), (p[5] || 0) + (type === 'b' ? -0.06 : 0), 'YXZ')), one)));
    body.add(im);
  }
  // their shadows: soft dark ovals on the deck under each, pushed a little away from the sun (no shadow maps here)
  {
    const sh = PARKED.filter((p) => !p[4]);
    const sz = { f: [15, 9.5], b: [15, 9.5], e: [16, 14], h: [13, 4.5], t: [4.2, 2.6], c: [3.5, 3], k: [1.5, 1], r: [3, 3] };
    const g = new PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
    const sm = new ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      uniforms: { uNight: U.uNight },
      vertexShader: /* glsl */`varying vec2 vQ; void main() { vQ = position.xz * 2.0; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */`uniform float uNight; varying vec2 vQ; void main() { float r = dot(vQ, vQ); float a = exp(-r * 2.6) * 0.75 * (1.0 - 0.6 * uNight); gl_FragColor = vec4(0.0, 0.0, 0.0, a); }` });
    const im = new InstancedMesh(g, sm, sh.length); im.renderOrder = 2;
    sh.forEach((p, i) => { const [a, b] = sz[p[0]]; im.setMatrixAt(i, m4.compose(v.set(p[1] - 1.0, DECK + 0.04, p[2] + 1.6), q.setFromEuler(e.set(0, MathUtils.degToRad(p[3]), 0)), new Vector3(a, 1, b))); });
    body.add(im);
  }

  // knocked over: a tractor on its side, a fighter tipped onto a wingtip with a burst tyre, a helicopter on its side,
  // crates spilled, scattered gear
  for (const [type, x, z, yaw, roll, pitch, dy] of [['t', 150, -4, 0.4, 1.45, 0, 1.0], ['f', 60, 2, 1.2, 0.32, 0.05, 0.4], ['h', 182, 8, 2.6, 1.3, 0.1, 1.2],
    ['c', 92, -10, 0.7, 0.4, 0.3, 0.2], ['c', 168, -14, 2.1, 1.57, 0, 0.7], ['k', 120, -20, 0.2, 0, 1.57, 0.4], ['k', 125, -22, 1.1, 0, 1.57, 0.4], ['t', 74, 18, 2.3, 0, 0.12, 0]]) {
    const m = new Mesh(geos[type], mat); m.position.set(x, DECK + dy, z); m.rotation.set(roll, yaw, pitch, 'YXZ'); body.add(m);
  }

  // in the hangar, seen through the port lift's door against the fire: fighters with their wings folded, a tractor
  { const inH = [['f', 116, -12, 60], ['f', 131, -9, 75], ['f', 146, -13, 95], ['t', 123, -17, 20], ['f', 104, -6, 70]];
    for (const type of ['f', 't']) { const list = inH.filter((p) => p[0] === type); const im = new InstancedMesh(geos[type], mat, list.length);
      list.forEach((p, i) => im.setMatrixAt(i, m4.compose(v.set(p[1], HANGAR_DECK, p[2]), q.setFromEuler(e.set(0, MathUtils.degToRad(p[3]), 0)), one))); body.add(im); } }

  // ------------------------------------------------------------ caught half over the port edge, rocking
  const hanging = [
    { g: geos.f, x: 222, tilt: -1.05, back: 2.6, rock: 0.03, ph: 0, yaw: 0.25 },
    { g: geos.t, x: 212, tilt: -0.6, back: 0.6, rock: 0.04, ph: 1.7, yaw: -0.4 },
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

  // ------------------------------------------------------------ a fighter that went over earlier: half sunk, nose down,
  // tail and folded wings still out of the water, rocking in the white water round it
  const sunk = new Mesh(geos.f, mat); sunk.matrixAutoUpdate = false; group.add(sunk);
  const sunkP = S.sunkJet;
  // ------------------------------------------------------------ one that sank a while ago, passing close under us on
  // its way down: drifting across the underwater view and turning slowly, trailing bubbles (out of sight at both ends of
  // its loop, so it never appears from nowhere)
  const deepJet = new Mesh(geos.f, mat); deepJet.matrixAutoUpdate = false; ctx.scene.add(deepJet);
  const DEEP = 150;   // seconds for one pass

  // ------------------------------------------------------------ the cycle of things breaking loose
  const r = rng(2024);
  const gaps = []; for (let i = 0; i < N_EV; i++) gaps.push(4.5 + r() * 4.5);
  const P = gaps.reduce((a, b) => a + b, 0);
  const evT = []; { let acc = 0; for (const g2 of gaps) { evT.push(acc); acc += g2; } }
  const objs = TYPES.map((type) => { const m = new Mesh(geos[type], mat); m.visible = false; m.matrixAutoUpdate = false; group.add(m); return { m, type }; });
  // per event: where it starts, which way it slides (the deck's fall line, bent by buckled plates), how fast
  // the deck's fall line: straight down the world, seen in the ship's frame and laid flat on the deck (aft and to port)
  S.pose.updateMatrixWorld(true);
  const fallLine = new Vector3(0, -1, 0).transformDirection(new Matrix4().copy(S.body.matrixWorld).invert()); fallLine.y = 0; fallLine.normalize();
  const evs = [];
  for (let k = 0; k < N_EV; k++) {
    const j = k % K, sp = SPAWNS[j];
    const sx = sp[0] + (r() - 0.5) * 6, sz = sp[1] + (r() - 0.5) * 4;
    const bend = (r() - 0.5) * 0.35, dx = fallLine.x * Math.cos(bend) - fallLine.z * Math.sin(bend), dz = fallLine.x * Math.sin(bend) + fallLine.z * Math.cos(bend);
    let s = 0; while (s < 140 && sz + dz * s > outlineZ(sx + dx * s, -1) + 0.6) s += 0.25;
    const a = 0.5 + r() * 0.35;
    // aircraft slide crabwise, broadside to us (as a listing deck drags them), each a little askew; small things any way
    const big = 'fhte'.includes(TYPES[j]);
    const h0 = big ? (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.7 : r() * Math.PI * 2;
    evs.push({ j, sx, sz, dx, dz, Ls: s, a, Ts: Math.sqrt(2 * s / a), Tw: 2.2, h0, spin: (r() - 0.5) * (big ? 0.05 : 0.15), om: big ? 0.5 + r() * 0.5 : 1.2 + r() * 1.5,
      roll: (r() - 0.5) * 0.8, seed: r(), Tt: big ? 2.2 + r() * 1.2 : 0.6, tipA: big ? 0.95 : 0.6 });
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
    // at the edge: it tips over the deck edge, pivoting slowly about it (wheels catching on the lip), then lets go
    toWorld(sx + dx * Ls, DECK, sz + dz * Ls, edgeP);
    axis.set(dz, 0, -dx).applyQuaternion(qShip).normalize().negate();   // up x slide direction, in the world
    const tt = tau - Tw - Ts;
    if (tt < ev.Tt) {
      const u = tt / ev.Tt, th = ev.tipA * u * u;
      const outW = edgeV.set(dx, 0, dz).applyQuaternion(qShip).normalize();
      outQ.setFromAxisAngle(axis, th).multiply(qDeck);
      outP.copy(edgeP).addScaledVector(outW, 1.2 * u);
      return 'tip';
    }
    const vEdge = 0.8;
    toWorld(sx + dx * (Ls + 1), DECK, sz + dz * (Ls + 1), edgeV).sub(edgeP).multiplyScalar(vEdge);
    edgeP.addScaledVector(edgeV.clone().normalize(), 1.2);
    const tf = tt - ev.Tt;
    const vy = edgeV.y, y0 = edgeP.y + 0.1;
    const Tf = y0 > 0.3 ? (vy + Math.sqrt(vy * vy + 2 * G * y0)) / G : 0;   // time to the water (none if the edge is awash)
    if (tf < Tf) {
      outP.copy(edgeP).addScaledVector(edgeV, tf); outP.y = y0 + vy * tf - 0.5 * G * tf * tf;
      outQ.setFromAxisAngle(axis, ev.tipA + ev.om * tf).multiply(qDeck);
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
    const ang = ev.tipA + ev.om * Tf + ev.om * 0.5 * (1 - Math.exp(-tw * 2)) + Math.min(1.1, sinkT * 0.06);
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
        if (ph === 'fall') sc += 4; else if (ph === 'tip') sc += 2.5; else if (ph === 'slide') sc += 1.5; else if (ph === 'float') sc += 1.2; else if (ph === 'sink' && P0.y > -45) sc += 0.7;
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
  const NDB = 60;
  const deepBub = (() => {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(new Float32Array(NDB * 3), 3));
    const a = new Float32Array(NDB); for (let i = 0; i < NDB; i++) a[i] = i + 0.3 + 0.6 * ((i * 7) % 10) / 10; g.setAttribute('aA', new Float32BufferAttribute(a, 1));
    const p = new Points(g, bub.material); p.frustumCulled = false; p.renderOrder = 7; return p;
  })();
  ctx.scene.add(deepBub);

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
          for (let it = 0; it < 16; it++) { const mid = (lo + hi) / 2, p2 = stateAt(ev, mid, P2, Q2); if (p2 === 'slide' || p2 === 'fall' || p2 === 'wait' || p2 === 'tip') lo = mid; else hi = mid; }
          stateAt(ev, hi, P2, Q2);
          const age = tau - hi;
          if (age < 30) impacts.push({ x: P2.x, z: P2.z, age, size: 'fhe'.includes(o.type) ? 4.5 : o.type === 't' ? 3.2 : 1.8 });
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
      // the half-sunk fighter
      {
        P2.copy(sunkP).applyMatrix4(world.matrixWorld);
        const y = waveH(P2.x, P2.z, t);
        Q1.setFromEuler(e.set(0.25 + Math.sin(t * 0.6) * 0.04, 2.2, -1.05 + Math.sin(t * 0.45 + 1) * 0.05, 'YXZ'));
        P1.set(P2.x, y - 4.2, P2.z);
        m4.compose(P1, Q1, one); sunk.matrix.multiplyMatrices(inv, m4); sunk.matrixWorldNeedsUpdate = true;
      }
      // the one sinking past under us: across the view from right to left, 50 to 110 m off, going down
      {
        const u = ((T / DEEP) % 1 + 1) % 1;
        const zz = -95 - 30 * Math.sin(u * Math.PI);
        P1.set(150 - 300 * u + cam.position.x, -7 - 26 * u, zz);
        Q1.setFromEuler(e.set(0.35 + u * 1.4, 0.9 + u * 0.8, -0.5 - u * 0.9));
        deepJet.matrix.compose(P1, Q1, one); deepJet.matrixWorldNeedsUpdate = true;
        const bp2 = deepBub.geometry.attributes.position.array;
        for (let b = 0; b < NDB; b++) {
          const age = (T * 0.9 + b * 0.37) % 9, k2 = b % 5;
          bp2[b * 3] = P1.x + 2.5 * (k2 - 2) + Math.sin(T * 2 + b) * 0.3 + age * 1.1;
          bp2[b * 3 + 1] = Math.min(-0.4, P1.y + 1 + age * 1.4); bp2[b * 3 + 2] = P1.z + Math.cos(b * 3.1) * 1.5;
        }
        deepBub.geometry.attributes.position.needsUpdate = true;
      }
      // the ones caught on the edge rock as the ship rolls
      for (const h of hanging) {
        const a = h.tilt + Math.sin(t * 0.7 + h.ph) * h.rock + Math.sin(t * 1.9 + h.ph) * h.rock * 0.3;
        h.m.matrix.compose(v.set(h.x, DECK, h.z), q.setFromEuler(e.set(a, 0, 0)), one).multiply(m4.makeTranslation(0, 0, -h.back)).multiply(new Matrix4().makeRotationY(h.yaw));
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
