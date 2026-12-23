// The lamps of the gorge at night, from the night photos: a warm wash on the waterfall's cliff, white from the high mast and the pole, orange
// on the cliff by the plaza, blue, violet, red and yellow in the coffee-house cave, blue at the geese pool, the tunnel's own colour.
import { Object3D, Mesh, DoubleSide, Points, BufferGeometry, Float32BufferAttribute, ShaderMaterial, AdditiveBlending, Vector3 } from 'three';
import { setLamps, lampsInView, U } from './light.js';
import { MAST, POLE, LAWN_Y, TWIN, CAFE_Y, POOL } from './site.js';
import { groundY, floorY } from './field.js';
import { DOUBLE, FLOOD } from './street-lamps.js';
import { LANTERNS2 } from './furniture.js';
import { groundAt } from './parts.js';
import { PROM_LAMPS, WAY_LANTERNS } from './prom-lamps.js';
import { northG } from './north-field.js';
import { PMASTS, PLAMPS } from './salman-plan.js';
import { PALMS } from './salman-promenade.js';
import { PPOLES } from './salman-lamps.js';
import { GLOW } from './light-tunnel.js';
import { LANTERNS, POSTS } from './lamps.js';
const C = (a, q, h) => [TWIN.c[0] + a * TWIN.u[0] + q * TWIN.n[0], CAFE_Y + h, TWIN.c[2] + a * TWIN.u[1] + q * TWIN.n[1]];
const BEAM = [[-37.6, 28.2, 9.5], [-52, 33.4, -14]];
export function build(ctx) {
  const my = MAST.y + MAST.h - 2;
  const list = [
    { at: [-43, 25.6, 3], reach: 66, color: '#ffc03c', power: 40, to: [-52, 40, -22], cone: 50 }, { at: [-62, 24, 3], reach: 60, color: '#ffb036', power: 32, to: [-72, 37, -16], cone: 52 },
    { at: [MAST.x, my, MAST.z], reach: 150, color: '#dbe8ff', power: 30 }, { at: [POLE.x, LAWN_Y + POLE.h, POLE.z], reach: 62, color: '#fff0d6', power: 13 },
    { at: [66, 36.2, -4], reach: 44, color: '#ffae40', power: 22, to: [82, 46, 0], cone: 60 }, { at: [44, 37, 9], reach: 40, color: '#ffb84e', power: 13, to: [50, 50, 24], cone: 55 },
    // blue on the hanging rock over the tables, violet up the pillar's back, red low behind the day-beds, the niche yellow, one small orange lamp high up (tangetikabkazerun2.jpg, -3.jpg)
    { at: C(-1.4, 11.2, 0.5), reach: 9.5, color: '#164bff', power: 15 }, { at: C(-2.6, 5.4, 0.4), reach: 7.5, color: '#7a2cff', power: 10 }, { at: C(-5.4, 12, 0.5), reach: 6.5, color: '#ff2212', power: 11 }, { at: C(10.6, 13.6, 0.5), reach: 6, color: '#ffb81c', power: 13 }, { at: C(3.4, 10.8, 3.6), reach: 3.4, color: '#ff5a18', power: 9 },
    { at: [69.4, 35.6, 3.6], reach: 17, color: '#3a3cff', power: 8, to: [75, 42, -1], cone: 70 }, { at: [42, 38.3, 11.5], reach: 18, color: '#ff8a40', power: 2.6 },
    { at: [58, 42, -8], reach: 95, color: '#e6ebf6', power: 62, to: [28, 47, -39], cone: 40 }, { at: [POOL.x + 13, POOL.y + 3.4, POOL.z - 5], reach: 26, color: '#eaf2ff', power: 3 },
    { at: [-37, 30.4, 16], reach: 34, color: '#ffbe62', power: 6.5 }, { at: BEAM[0], reach: 40, color: '#2f86ff', power: 16, to: BEAM[1], cone: 13 },   // the court's warm lamp; the blue beam across to the fall (taleghani-park-of-kazerun-7.jpg)
    // car park and boulevard: the high mast's floodlights, the double-armed lamps; the square, the garden, the south path, the playground
    { at: [FLOOD[0], 26, FLOOD[1]], reach: 48, color: '#e6eeff', power: 17, seen: 3 }, ...DOUBLE.filter((_, i) => i !== 1 && i !== 3).map(([x, z]) => ({ at: [x, floorY(x, z) + 8.6, z], reach: 27, color: '#ffdca6', power: 6.5, seen: 4 })),
    ...[[-119.6, 116], [-108.6, 152], [-89, 171.6], [-88.4, 114.8], [-50.4, 87.2], [-172.6, 22.6, 27], [-187.6, 18.8, 26], [-192.6, 4.6, 24], [-175.6, 17.4, 24], [-186.2, 16.9, 22], [-123.4, 178, 26], [-73.4, 183.4, 24], [-150.4, 96.6], [-28.4, 67.4]].map(([x, z, reach = 19]) => ({ at: [x, groundAt(x, z) + 2.7, z], reach, color: '#ffe0ae', power: reach > 20 ? 7 : 4.6, seen: 4 })),
    // lanterns in the grove west of the pool: they light the crowns over them and the grass (taleghani-park-of-kazerun-1.jpg, -4.jpg, -10.jpg); their places are inference
    ...[[-95.4, 31.6, '#f6f0dc'], [-108.6, 38.4, '#e6f5e6'], [-82.6, 23.4, '#fbecd0'], [-117.4, 22.6, '#f6f0dc'], [-99.6, 11.4, '#fbecd0'], [-88, 6.4, '#f8f0de']].map(([x, z, color]) => ({ at: [x, groundAt(x, z) + 2.75, z], reach: 25, color, power: 9.5, seen: 3 })),
    // the promenade: every lamp white, one in five the warm yellow the photographs show; the lanterns of the lawns
    ...PROM_LAMPS.map(([x, z], i) => ({ at: [x, northG(x, z) + 4.2, z], reach: 15, color: i % 5 === 3 ? '#ffb75a' : '#e4eeff', power: 7, seen: 3.4 })), ...WAY_LANTERNS.map(([x, z]) => ({ at: [x, northG(x, z) + 2.75, z], reach: 19, color: '#ffe0ae', power: 5, seen: 3.4 })),
    // Salman Park: floodlight posts, lanterns, the promenade's poles; each palm lit from its foot, green from one side and yellow from the other (salman-park-1.jpg, salman-park-2.jpg)
    ...PMASTS.map(([x, z]) => ({ at: [x, groundAt(x, z) + 9, z], reach: 44, color: '#e9efff', power: 17, seen: 3 })), ...PLAMPS.map(([x, z]) => ({ at: [x, groundAt(x, z) + 2.75, z], reach: 18, color: '#ffe0ae', power: 5, seen: 3 })), ...PPOLES.map(([x, z]) => ({ at: [x - 1, groundAt(x, z) + 7, z - 1.2], reach: 32, color: '#ffe6bd', power: 14, seen: 3 })),
    ...PALMS.flatMap(([x, z]) => [['#19ffa0', 0.95, 0.62], ['#ffb018', -0.95, -0.62]].map(([color, a, b]) => ({ at: [x + a, groundAt(x, z) + 0.35, z + b], reach: 9, color, power: 10, to: [x, groundAt(x, z) + 4.4, z], cone: 42, seen: 5 }))),
    { at: [-133, groundAt(-133, 30) + 2.7, 30], reach: 20, color: '#8dff9a', power: 4 },   // the green light on the lawn (taleghani-park-of-kazerun-1.jpg); its place is not known
  ];
  setLamps(list);
  // the lamps seen themselves: soft points of light
  const p = [], c = [], s = [], add = (q, k, z) => { p.push(...q); c.push(...k); s.push(z); }; add([MAST.x, my, MAST.z], [0.9, 0.95, 1], 9); add([POLE.x, LAWN_Y + POLE.h, POLE.z], [1, 0.95, 0.85], 6);
  for (const [x, z, y] of LANTERNS) { const cs = Math.cos(x * 1.7), sn = Math.sin(x * 1.7); add([x - 0.72 * cs, y + 1.86, z + 0.72 * sn], [1, 0.25, 0.12], 1.7); add([x + 0.72 * cs, y + 1.86, z - 0.72 * sn], [1, 0.74, 0.25], 1.7); }
  for (const [x, z] of POSTS) add([x + 0.7 * Math.cos(x), groundY(x, z) + 3, z - 0.7 * Math.sin(x)], [0.95, 0.97, 1], 2.4);
  PROM_LAMPS.forEach(([x, z], i) => add([x, northG(x, z) + 4.2, z], i % 5 === 3 ? [1, 0.72, 0.35] : [0.92, 0.96, 1], 3)); for (const [x, z] of WAY_LANTERNS) add([x, northG(x, z) + 2.7, z], [1, 0.88, 0.66], 1.7);
  for (const [x, z] of LANTERNS2) add([x, groundAt(x, z) + 2.6, z], [1, 0.88, 0.66], 1.7); for (const [x, z, t] of DOUBLE) for (const e of [-1, 1]) add([x + e * 2.14 * Math.cos(t), floorY(x, z) + 9, z - e * 2.14 * Math.sin(t)], [1, 0.86, 0.62], 3.4); add([FLOOD[0], 26.2, FLOOD[1]], [0.9, 0.95, 1], 8);
  for (const [x, z] of PMASTS) add([x, groundAt(x, z) + 9.2, z], [0.9, 0.95, 1], 5); for (const [x, z] of PLAMPS) add([x, groundAt(x, z) + 2.6, z], [1, 0.88, 0.66], 1.7); for (const [x, z] of PPOLES) add([x, groundAt(x, z) + 7, z + 1.2], [1, 0.86, 0.62], 3);
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('aC', new Float32BufferAttribute(c, 3)); g.setAttribute('aS', new Float32BufferAttribute(s, 1));
  const m = new ShaderMaterial({ uniforms: { uOn: U.uLampOn, uPx: { value: ctx.renderer?.getPixelRatio() || 1 } }, vertexShader: 'attribute vec3 aC; attribute float aS; varying vec3 vC; uniform float uPx, uOn; void main(){ vC = aC * uOn; vec4 v = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * v; gl_Position.z -= 0.0006 * gl_Position.w; gl_PointSize = clamp(aS * 620.0 / -v.z, 2.0, 90.0) * uPx; }', fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = exp(-d * d * 28.0) * 1.6 + exp(-d * d * 5.0) * 0.16; gl_FragColor = vec4(vC * a * (1.0 - smoothstep(0.8, 1.0, d)), 1.0); }', transparent: true, depthWrite: false, blending: AdditiveBlending });
  const o = new Object3D(), pts = new Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; o.add(pts); const v = new Vector3();
  // the beam itself in the damp air
  const bp = [], bu = [], A = new Vector3(...BEAM[0]), B = new Vector3(...BEAM[1]), dir = B.clone().sub(A).normalize(); for (const e of [new Vector3(0, 1, 0), new Vector3(0, 1, 0).cross(dir).normalize()]) { const P = (t, s) => A.clone().lerp(B, t).addScaledVector(e, s * (0.12 + t * 1.5)); for (const [t, s] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) { bp.push(...P(t, s).toArray()); bu.push(t, s); } }
  const bg = new BufferGeometry(); bg.setAttribute('position', new Float32BufferAttribute(bp, 3)); bg.setAttribute('uv', new Float32BufferAttribute(bu, 2));
  const beam = new Mesh(bg, new ShaderMaterial({ uniforms: { uOn: U.uLampOn }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vU; uniform float uOn; void main(){ float a = exp(-vU.y * vU.y * 4.5) * pow(1.0 - vU.x, 1.4) * 0.34 * uOn; gl_FragColor = vec4(vec3(0.12, 0.42, 1.0) * a, 1.0); }', transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending })); beam.renderOrder = 3; o.add(beam);
  o.userData.update = (t, dt, camera) => { pts.visible = beam.visible = U.uLampOn.value > 0.01; if (pts.visible && camera) lampsInView(camera); U.uGlow.value.copy(v.set(GLOW.r, GLOW.g, GLOW.b).multiplyScalar(2.2)); }; return o;
}
