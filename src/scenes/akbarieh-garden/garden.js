// The garden beyond the court, put together: ground and walls, hedges, the two rows of pines on each side of the
// avenue, the fruit plots, the path lamps, the water of the middle basin and the north gate.
import { CylinderGeometry, Group, SphereGeometry, Vector3 } from 'three';
import { AXIS, CROSS, GATE, level, MID, PLOTS, SQUARE, STEPS } from './layout.js';
import { garden as ground, soilY } from './garden-ground.js';
import { Masonry } from './geometry.js';
import { hedges } from './hedge.js';
import { gate } from './north-gate.js';
import { pondWater } from './pond.js';
import { rearCourt } from './rear-court.js';
import { eastRange } from './east-range.js';
import { westRange } from './west-range.js';
import { entranceCourt } from './entrance-court.js';
import { NEAR_TREES } from './planting.js';
import { grove } from './trees.js';

export function* gardenBeyondSteps(ctx, m, clock) {
  const group = new Group(); const posts = []; const rng = ctx.rng; const r = rng(4242); yield;
  group.name = 'Garden beyond the court'; yield;
  let pond = null; yield;
  const land = ground({ m, rng, water: (edge, y) => {
    pond = pondWater('Middle basin', edge, y);
  } }); yield;
  const portal = gate(m); yield;
  group.add(land.group, portal.group, pond); yield;

  // hedges: along the avenue (gaps at the cross walks), round the middle square, along the south edge of the plots
  const X = AXIS.hedge + 0.45, runs = [], c1 = CROSS[1]; yield;
  for (const s of [-1, 1]) {
    for (const [z0, z1] of [[-2.7, c1.z - c1.hw - 0.2], [c1.z + c1.hw + 0.2, STEPS.z + 0.2], [MID.z1 + 0.6, GATE.z0 - 0.6]]) runs.push({ x: s * X, z0, z1, w: 0.95, h: 1.3 });
   yield; } yield;
  // and low ones along the edge of the court (other-04)
  for (const s of [-1, 1]) { runs.push({ z: -3.35, x0: Math.min(s * 4.5, s * 30), x1: Math.max(s * 4.5, s * 30), w: 1.0, h: 0.85 }); yield; } yield;
  const hedge = hedges(runs, { rng, clock, ground: (x, z) => level(z) }); yield;
  const block = (x0, x1, z0, z1) => { for (let z = z0 + 0.35; z < z1; z += 0.7) posts.push([(x0 + x1) / 2, z, 0.5]); }; yield;
  for (const q of runs) { if (q.x === undefined) { for (let x = q.x0; x < q.x1; x += 0.7) posts.push([x, q.z, 0.5]); } else block(q.x - 0.4, q.x + 0.4, q.z0, q.z1); yield; } yield;

  // two close rows of pines a side; the rows by the court are planting.js's own near trees
  const pine = [], slim = []; yield;
  for (const s of [-1, 1]) { AXIS.pines.forEach((x, row) => {
    for (let z = 17.6 + row * 1.7; z < GATE.z0 - 1; z += 3.3 + r() * 0.5) {
      if (Math.abs(z - MID.z) < 9.2 || Math.abs(z - c1.z) < c1.hw + 0.5 || r() < 0.06) continue;
      const px = s * (x + 0.35 + (r() - 0.5) * 0.35), pz = z + (r() - 0.5) * 0.5;
      pine.push([px, level(pz) - 0.05, pz, 0.88 + r() * 0.2]); posts.push([px, pz, 0.42]);
    }
  }); yield; } yield;
  // the old trunks at the lip of the court, and the pines of the rear court's two beds, whose crowns show over the roof
  NEAR_TREES.forEach(([x, z, h, w], i) => { if (i !== 0 && i !== 7) { slim.push([x, level(z) - 0.05, z, h / 20]); posts.push([x, z, w]); } }); yield;
  for (const s of [-1, 1]) { for (let i = 0; i < 8; i++) { const x = s * (20.5 + (i % 2) * 7.5 + r() * 1.5), z = -45 - i * 3.6 - r() * 2; pine.push([Math.max(-26.2, x), -0.1, z, 0.68 + r() * 0.14, 95]); posts.push([Math.max(-26.2, x), z, 0.45]); } yield; } yield;
  // the plots, in rows along the slope (stewardship-plan.jpg)
  const places = { pine, slimPine: slim }; yield;
  for (const p of PLOTS) {
    const bush = p.crop === 'barberry', dx = bush ? 3.0 : 4.2, dz = bush ? 2.4 : 4.6, list = places[p.crop] ||= [];
    for (let x = Math.ceil((p.x[0] + 1.2) / dx) * dx; x < p.x[1] - 1; x += dx) for (let z = p.z[0] + 1.5, i = 0; z < p.z[1] - 0.8; z += dz, i++) {
      if (r() < 0.07) continue;
      const px = x + (i % 2 ? dx * 0.22 : -dx * 0.22) + (r() - 0.5) * 0.7, pz = z + (r() - 0.5) * 0.9, s = 0.78 + r() * 0.36;
      if (Math.abs(px) < AXIS.stream + 1.5) continue;
      list.push([px, soilY(px, pz), pz, s]); posts.push([px, pz, bush ? 0.6 : 0.28]);
    }
   yield; } yield;
  // the west side: the range with its terrace, and the entrance court
  const glass = m.solid('Avenue lamp glass', 0xd8d8d0, { emissive: 0xffe6bb, emissiveIntensity: 0 }); yield;
  const range = westRange(m); yield; const east = eastRange(m); yield; const entrance = entranceCourt(m, { rng, clock, lampGlass: glass }); yield;
  group.add(range.group, east.group, entrance.group); yield; posts.push(...entrance.posts); yield;
  const rear = rearCourt(m, { rng, clock }); yield;
  group.add(rear.group, rear.pond); yield; posts.push(...rear.posts); yield;
  for (const part of [entrance, rear]) { for (const [k, l] of Object.entries(part.trees)) (places[k] ||= []).push(...l); yield; } yield;
  const trees = grove(places, { m, rng, clock }); yield;
  group.add(hedge, trees); yield;

  // globe lamps on low posts inside the hedges (itto-14, tripyar-09)
  const lamps = [...entrance.lamps]; const b = new Masonry(group); yield;
  for (let z = 30, i = 0; z < GATE.z0 - 4; z += 13, i++) {
    if (Math.abs(z - MID.z) < 8) continue;
    const s = i % 2 ? 1 : -1, x = s * (X + 0.62), y = level(z);
    b.add(new CylinderGeometry(0.03, 0.045, 2.3, 8).translate(x, y + 1.15, z), m.rail, true, 0xd8d8d8);
    b.add(new SphereGeometry(0.15, 14, 10).translate(x, y + 2.42, z), glass);
    lamps.push(new Vector3(x - s * 0.5, y + 2.4, z));
   yield; } yield;
  b.finish(false); yield;

  return {
    group, posts, lamps, walks: [land.walk, entrance.walk, range.walk, rear.walk].map((g) => { group.add(g); return g; }), solids: [land.walls, portal.walls, range.walls, east.walls, entrance.walls, rear.walls].map((g) => { group.add(g); return g; }),
    update(t, eye) {
      trees.userData.lod(eye);
      pond.material.uniforms.uTime.value = t;
      pond.visible = Math.hypot(eye.x, eye.z - MID.z) < 60;
      rear.pond.material.uniforms.uTime.value = t;
      rear.pond.visible = rear.group.visible = eye.z < -30 || eye.y > 9 || Math.abs(eye.x) > 30;
      if (eye.z > -20 && eye.y < 9) rear.pond.visible = false;
    },
    colors(level01, night) { glass.emissiveIntensity = level01 * 1.1; for (const p of [pond, rear.pond]) p.material.uniforms.uNight.value = night; },
  };
}
