// The garden beyond the court, put together: ground and walls, hedges, the two rows of pines on each side of the
// avenue, the fruit plots, the path lamps, the water of the middle basin and the north gate.
import { CylinderGeometry, Group, Shape, ShapeGeometry, SphereGeometry, Vector3 } from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { AXIS, CROSS, GATE, level, MID, PLOTS, SQUARE, STEPS } from './layout.js';
import { garden as ground, soilY } from './garden-ground.js';
import { Masonry } from './geometry.js';
import { hedges } from './hedge.js';
import { gate } from './north-gate.js';
import { westRange } from './west-range.js';
import { entranceCourt } from './entrance-court.js';
import { NEAR_TREES } from './planting.js';
import { grove } from './trees.js';

const water = {
  name: 'AkbariehMiddleBasin',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uNight: { value: 0 } },
  vertexShader: 'uniform mat4 textureMatrix; varying vec4 vM; varying vec3 vW; void main() { vM = textureMatrix * vec4(position, 1.0); vW = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }',
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uTime, uNight; varying vec4 vM; varying vec3 vW;
    void main() {
      vec3 v = normalize(cameraPosition - vW);
      vec2 p = vW.xz, w = vec2(sin(p.x * 5.1 + p.y * 2.3 + uTime * 0.9) + 0.6 * sin(p.y * 11.0 - uTime * 1.3), cos(p.y * 4.3 - p.x * 3.1 + uTime * 0.8) + 0.6 * sin(p.x * 9.0 + uTime));
      vec4 q = vM; q.xy += w * 0.0016 * q.w;
      vec3 mirror = texture2DProj(tDiffuse, q).rgb;
      float f = 0.08 + 0.92 * pow(1.0 - max(v.y, 0.0), 3.0);
      vec3 deep = mix(vec3(0.045, 0.075, 0.035), vec3(0.004, 0.008, 0.007), uNight);
      gl_FragColor = vec4(mix(deep, mirror * vec3(0.86, 0.93, 0.84), clamp(f + 0.18, 0.0, 0.95)), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function gardenBeyond(ctx, m, clock) {
  const group = new Group(), posts = [], rng = ctx.rng, r = rng(4242);
  group.name = 'Garden beyond the court';
  let pond = null;
  const land = ground({ m, rng, water: (edge, y) => {
    const s = new Shape(edge.map(([x, z]) => ({ x, y: MID.z - z })));
    pond = new Reflector(new ShapeGeometry(s), { shader: water, textureWidth: 640, textureHeight: 480, multisample: 0, clipBias: 0.002 });
    pond.name = 'Middle basin'; pond.rotation.x = -Math.PI / 2; pond.position.set(0, y, MID.z);
  } });
  const portal = gate(m);
  group.add(land.group, portal.group, pond);
  // Let the pond's mirror see the trees too (they are on layer 1).
  const draw = pond.onBeforeRender;
  pond.onBeforeRender = function (renderer, world, camera) { this.getReflectionCamera(camera).layers.enable(1); draw.call(this, renderer, world, camera); };

  // hedges: along the avenue (gaps at the cross walks), round the middle square, along the south edge of the plots
  const X = AXIS.hedge + 0.45, runs = [], c1 = CROSS[1];
  for (const s of [-1, 1]) {
    for (const [z0, z1] of [[-2.7, c1.z - c1.hw - 0.2], [c1.z + c1.hw + 0.2, STEPS.z + 0.2], [MID.z1 + 0.6, GATE.z0 - 0.6]]) runs.push({ x: s * X, z0, z1, w: 0.95, h: 1.3 });
  }
  // and low ones along the edge of the court (other-04)
  for (const s of [-1, 1]) runs.push({ z: -3.35, x0: Math.min(s * 4.5, s * 30), x1: Math.max(s * 4.5, s * 30), w: 1.0, h: 0.85 });
  const hedge = hedges(runs, { rng, clock, ground: (x, z) => level(z) });
  const block = (x0, x1, z0, z1) => { for (let z = z0 + 0.35; z < z1; z += 0.7) posts.push([(x0 + x1) / 2, z, 0.5]); };
  for (const q of runs) if (q.x === undefined) { for (let x = q.x0; x < q.x1; x += 0.7) posts.push([x, q.z, 0.5]); } else block(q.x - 0.4, q.x + 0.4, q.z0, q.z1);

  // two close rows of pines a side; the rows by the court are planting.js's own near trees
  const pine = [], slim = [];
  for (const s of [-1, 1]) AXIS.pines.forEach((x, row) => {
    for (let z = 17.6 + row * 1.7; z < GATE.z0 - 1; z += 3.3 + r() * 0.5) {
      if (Math.abs(z - MID.z) < 9.2 || Math.abs(z - c1.z) < c1.hw + 0.5 || r() < 0.06) continue;
      const px = s * (x + 0.35 + (r() - 0.5) * 0.35), pz = z + (r() - 0.5) * 0.5;
      pine.push([px, level(pz) - 0.05, pz, 0.88 + r() * 0.2]); posts.push([px, pz, 0.42]);
    }
  });
  // the old trunks at the lip of the court, and the pines of the rear court's two beds, whose crowns show over the roof
  NEAR_TREES.forEach(([x, z, h, w], i) => { if (i !== 0 && i !== 7) { slim.push([x, level(z) - 0.05, z, h / 20]); posts.push([x, z, w]); } });
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) pine.push([s * (20.5 + (i % 2) * 7.5 + r() * 1.5), -0.1, -43 - i * 3.6 - r() * 2, 0.98 + r() * 0.2, 95]);
  // the plots, in rows along the slope (stewardship-plan.jpg)
  const places = { pine, slimPine: slim };
  for (const p of PLOTS) {
    const bush = p.crop === 'barberry', dx = bush ? 3.0 : 4.2, dz = bush ? 2.4 : 4.6, list = places[p.crop] ||= [];
    for (let x = Math.ceil((p.x[0] + 1.2) / dx) * dx; x < p.x[1] - 1; x += dx) for (let z = p.z[0] + 1.5, i = 0; z < p.z[1] - 0.8; z += dz, i++) {
      if (r() < 0.07) continue;
      const px = x + (i % 2 ? dx * 0.22 : -dx * 0.22) + (r() - 0.5) * 0.7, pz = z + (r() - 0.5) * 0.9, s = 0.78 + r() * 0.36;
      if (Math.abs(px) < AXIS.stream + 1.5) continue;
      list.push([px, soilY(px, pz), pz, s]); posts.push([px, pz, bush ? 0.6 : 0.28]);
    }
  }
  // the west side: the range with its terrace, and the entrance court
  const glass = m.solid('Avenue lamp glass', 0xd8d8d0, { emissive: 0xffe6bb, emissiveIntensity: 0 });
  const range = westRange(m), entrance = entranceCourt(m, { rng, clock, lampGlass: glass });
  group.add(range.group, entrance.group); posts.push(...entrance.posts);
  for (const [k, l] of Object.entries(entrance.trees)) (places[k] ||= []).push(...l);
  const trees = grove(places, { m, rng, clock });
  group.add(hedge, trees);

  // globe lamps on low posts inside the hedges (itto-14, tripyar-09)
  const lamps = [...entrance.lamps], b = new Masonry(group);
  for (let z = 30, i = 0; z < GATE.z0 - 4; z += 13, i++) {
    if (Math.abs(z - MID.z) < 8) continue;
    const s = i % 2 ? 1 : -1, x = s * (X + 0.62), y = level(z);
    b.add(new CylinderGeometry(0.03, 0.045, 2.3, 8).translate(x, y + 1.15, z), m.rail, true, 0xd8d8d8);
    b.add(new SphereGeometry(0.15, 14, 10).translate(x, y + 2.42, z), glass);
    lamps.push(new Vector3(x - s * 0.5, y + 2.4, z));
  }
  b.finish(false);

  return {
    group, posts, lamps, walks: [land.walk, entrance.walk, range.walk].map((g) => { group.add(g); return g; }), solids: [land.walls, portal.walls, range.walls, entrance.walls].map((g) => { group.add(g); return g; }),
    update(t, eye) {
      trees.userData.lod(eye);
      pond.material.uniforms.uTime.value = t;
      pond.visible = Math.hypot(eye.x, eye.z - MID.z) < 60;
    },
    colors(level01, night) { glass.emissiveIntensity = level01 * 1.1; pond.material.uniforms.uNight.value = night; },
  };
}
