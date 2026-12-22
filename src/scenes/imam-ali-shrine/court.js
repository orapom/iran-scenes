// The courtyard floor (p01, TM p.82, a02, a04, a07, a08): polished pale marble in 7.2 m squares parted by dark strips,
// most of it under machine-woven carpets: blue floral fields in red borders over the east court with a red aisle on the
// iwan's axis, muted red ones over the north and south courts (a08), each strip a little different and worn, a white marble walk left bare along the
// arcades; the platform before the gold iwan, 1 m up, with its low wall, silver railing and green-gold carpets; and the
// ground outside the arcades (the street 0.6 m above the courtyard, TM p.87).
import { Group, Mesh, PlaneGeometry, CylinderGeometry, InstancedMesh, Object3D, MeshStandardMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COURT, PLATFORM, BLOCK, SIDE, ARC_D } from './plan.js';
import { shared } from './context.js';
import { boxGeometry, ribbon } from './arcade.js';
import { archPts } from '../../lib/shrine/arch.js';
import { carpet } from './interior-sheet.js';
import { poolLight } from '../../lib/shrine/marble.js';
import { umbrellaSpots } from './umbrella-spots.js';

export const meta = {
  id: 'imam-ali-shrine/court', name: { fa: 'کف صحن و سکوی ایوان', en: 'Courtyard floor and the iwan platform' },
  kind: 'terrain', place: 'imam-ali-shrine', made: 'code',
  size: { w: 300, d: 300, h: 2.3 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-courtyard', 'src/scenes/imam-ali-shrine/PLAN.md#the-platform', 'reference photos a02, a04, a07, a08 (SOURCES.md)'],
  budget: { tris: 6000 },
};

// carpets [w, d] laid edge to edge over [x0, x1] x [z0, z1]; uv 0..1 over each
function laid(x0, x1, z0, z1, w, d, y) {
  const nx = Math.round((x1 - x0) / w), nz = Math.round((z1 - z0) / d), g = new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), uv = g.attributes.uv;
  const turn = w > d; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i) * nx, v = uv.getY(i) * nz; turn ? uv.setXY(i, v, u) : uv.setXY(i, u, v); }
  return g;
}

export function build(ctx) {
  const { M, U, S } = shared(ctx), C = COURT, P = PLATFORM, root = new Group(); root.name = 'court';
  const plane = (x0, x1, z0, z1, y, mat) => { const m = new Mesh(new PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2), mat); m.receiveShadow = true; return m; };
  const floor = new Group(); floor.name = 'paving';   // round the shrine block, whose own floors lie inside it
  floor.add(plane(C.x0 - 0.2, C.x1 + 0.2, C.z0 - 0.2, BLOCK.z0, 0, M.marble), plane(C.x0 - 0.2, C.x1 + 0.2, BLOCK.z1, C.z1 + 0.2, 0, M.marble), plane(BLOCK.x1, C.x1 + 0.2, BLOCK.z0, BLOCK.z1, 0, M.marble)); root.add(floor);
  // the street outside, 0.6 m up
  const W = ARC_D, st = new MeshStandardMaterial({ color: new Color('#b9b1a2'), roughness: 0.95 }), street = new Group(); street.name = 'street';
  // (round the northern halls and al-Ra's mosque, whose floors lie at the courtyard's level)
  for (const [x0, x1, z0, z1] of [[-140, 160, -150, -68.6], [-140, 160, C.z1 + W, 150], [-140, -44.5, -68.6, C.z1 + W], [-44.5, C.x0 - W, BLOCK.z1, C.z1 + W], [C.x1 + W, 160, C.z0 - W, C.z1 + W], [70, 160, -68.6, C.z0 - W]]) street.add(plane(x0, x1, z0, z1, 0.6, st)); root.add(street);
  // ---- the platform: marble top, its sides, the low wall with the silver railing on its east edge
  const top = plane(P.x0, P.x1, -SIDE.in, SIDE.in, P.h, M.greenStone); { const uv = top.geometry.attributes.uv, q = top.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i), q.getZ(i)); } root.add(top);
  const sides = new Mesh(boxGeometry(P.x0, P.x1, 0, P.h - 0.01, -SIDE.in, SIDE.in), M.greenStone); sides.receiveShadow = true; root.add(sides);
  const wall = new Mesh(boxGeometry(P.x1 - 0.3, P.x1 + 0.05, 0, P.h + P.wall, -SIDE.in, SIDE.in), M.greenStone); wall.castShadow = wall.receiveShadow = true; root.add(wall);
  const y0 = P.h + P.wall, n = 84, d = new Object3D(), posts = new InstancedMesh(new CylinderGeometry(0.022, 0.022, P.rail, 5), M.silver, n + 1);
  for (let i = 0; i <= n; i++) { d.position.set(P.x1 - 0.12, y0 + P.rail / 2, -SIDE.in + i * 2 * SIDE.in / n); d.updateMatrix(); posts.setMatrixAt(i, d.matrix); }
  const rails = [0.12, P.rail].map((y) => boxGeometry(P.x1 - 0.16, P.x1 - 0.08, y0 + y - 0.05, y0 + y, -SIDE.in, SIDE.in));
  for (let i = 0; i <= 12; i++) { const z = -SIDE.in + i * 2 * SIDE.in / 12; rails.push(boxGeometry(P.x1 - 0.19, P.x1 - 0.05, y0, y0 + P.rail + 0.08, z - 0.07, z + 0.07)); }
  // the panels of the railing: a row of small pointed arches in silver-blue (a08)
  { const n = 60, w = 2 * SIDE.in / n, list = []; for (let i = 0; i < n; i++) { const z = -SIDE.in + (i + 0.5) * w; list.push(ribbon(archPts(-w / 2 + 0.03, w / 2 - 0.03, 0.12, 0.4, 0.66, 5), 0.035, 0).rotateY(Math.PI / 2).translate(P.x1 - 0.09, y0, z)); } const a = new Mesh(mergeGeometries(list), new MeshStandardMaterial({ color: '#b9c6d8', roughness: 0.35, metalness: 0.5, side: 2 })); a.userData.noCollide = true; root.add(a); }
  const rm = new Mesh(mergeGeometries(rails), M.silver); rm.castShadow = true; root.add(posts, rm);
  // ---- the carpets
  const phone = Math.min(innerWidth, innerHeight) < 600, px = phone ? 512 : 1024, mats = [], PL = poolLight(S, { at: umbrellaSpots(), color: '#eef3ff', k: 0.55, base: 0.12, reach: 11 });   // the lamps on the umbrellas' masts (a08)
  const rug = (field, border, medal, geos, name) => { const t = carpet(px, field, border, medal), m = new MeshStandardMaterial({ map: t, roughness: 0.95, emissive: '#ffcf8a', emissiveMap: t, emissiveIntensity: 0 }), q = new Mesh(mergeGeometries(geos), m); mats.push(m);
    m.onBeforeCompile = (sh) => { sh.uniforms.uLampP = PL.uniform; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMw;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMw = (modelMatrix * vec4(transformed, 1.0)).xz;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMw;\n' + PL.head).replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 ri = floor(vMapUv); vec3 rh = fract(sin(vec3(dot(ri, vec2(12.99, 78.23)), dot(ri, vec2(39.35, 11.13)), dot(ri, vec2(73.1, 27.9)))) * 43758.55); float wear = 0.5 + 0.5 * sin(vMw.x * 0.9 + 2.0 * sin(vMw.y * 0.35)) * sin(vMw.y * 0.7 + 1.4 * sin(vMw.x * 0.5));
        diffuseColor.rgb *= 1.0 + 0.3 * rh.x; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.86, 0.95, 1.12), rh.y * 0.6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.33))) * vec3(1.1, 1.04, 0.96), 0.12 + 0.22 * wear * rh.z); }`).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * poolAt(vMw);'); }; m.customProgramCacheKey = () => 'court-rug'; q.receiveShadow = true; q.userData.noCollide = true; q.name = name; root.add(q); };
  const e0 = P.x1 + 1.6, e1 = C.x1 - 3.4, zs = -SIDE.out + 0.5, ze = SIDE.out - 0.5, a = 3.0;
  rug('#4a6f95', '#8f3f3f', null, [laid(e0, e1, zs, -a, 4.2, 2.8, 0.012), laid(e0, e1, a, ze, 4.2, 2.8, 0.012)], 'carpets-blue');
  rug('#93393a', '#74292d', null, [laid(e0, e1, -a, a, 1.5, 1, 0.012)], 'carpets-runner');   // the red way on the axis, a fine all-over pattern (a01)
  rug('#a04a4a', '#6b4450', '#8a6070', [laid(-22, 46, C.z0 + 4.2, BLOCK.z0 - 4.6, 2, 3, 0.012), laid(-22, 46, BLOCK.z1 + 4.6, C.z1 - 4.2, 2, 3, 0.012)], 'carpets-red');
  rug('#7d7a48', '#7d5a5c', '#a9955a', [laid(P.x0 + 6.2, P.x1 - 0.5, -SIDE.in + 0.2, SIDE.in - 0.2, 2, 3, P.h + 0.012)], 'carpets-platform');
  root.userData.floors = [floor, street, top, sides, wall];
  root.userData.applyColors = () => { for (const m of mats) m.emissiveIntensity = 0.05 * U.uLamp.value; };
  return root;
}
