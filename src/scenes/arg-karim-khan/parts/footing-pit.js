// The pit round the foot of the leaning tower: a wall of set pebbles under the edge of the paving, a gravel floor, and the square stone lamp
// boxes that stand along the tower (004, 012, 071). It is one trench: narrow at the outer corner, a rounded pit on either side.
import { BoxGeometry, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, Path, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { boxes, cutout, FOOTING_FLOOR, rim } from '../footing-layout.js';
import { pebbles } from '../materials/pebbles.js';

export const meta = {
  id: 'arg-karim-khan/footing-pit', name: { fa: 'گودال پای برج کج', en: 'Pit round the leaning tower' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 18, d: 18, h: .8 },
  sources: ['pass 2 photos 004, 012, 016, 071'], budget: { tris: 4000 },
};
export function build(ctx, all = true, M = null) {
  const finish = M ? M.finish : (k, m) => m, root = new Group(); root.name = 'Pit of the leaning tower';
  const add = (g, m, name) => { const o = new Mesh(g, m); o.name = name; o.castShadow = o.receiveShadow = true; root.add(o); return o; };
  const s = new Shape(); cutout.forEach(([x, z], i) => s[i ? 'lineTo' : 'moveTo'](x, -z)); s.closePath();
  const floor = new ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, FOOTING_FLOOR, 0), fu = floor.attributes.uv; for (let i = 0; i < fu.count; i++) fu.setXY(i, fu.getX(i) / 2, fu.getY(i) / 2);
  const gravel = finish('gravel', pebbles('gravel')), bed = add(floor, gravel, 'footbed'); gravel.color.setRGB(1.62, 1.42, 1.16);   // against the shade the site finish lays at a wall's foot
  const pos = [], uv = [], nor = [], idx = []; let run = 0;
  rim.forEach(([x, z], i) => { const a = rim[Math.max(0, i - 1)], b = rim[Math.min(rim.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (i) run += Math.hypot(x - a[0], z - a[1]);
    for (const y of [FOOTING_FLOOR - .05, -.055]) { pos.push(x, y, z); uv.push(run / 1.7, y / 1.7); nor.push((b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l); } if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1); } });
  const face = new BufferGeometry(); for (const [k, v, n] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) face.setAttribute(k, new Float32BufferAttribute(v, n)); face.setIndex(idx);
  const inward = nor[0] * (cutout.at(-1)[0] - rim[0][0]) + nor[2] * (cutout.at(-1)[1] - rim[0][1]);
  const wallMat = finish('pebbleWall', pebbles('set')); wallMat.side = 2; wallMat.color.setRGB(1.3, 1.1, .86); const wall = add(face, wallMat, 'Pit wall'); wall.userData.inward = inward;
  // the cut edge of the paving slabs over it
  const lip = new Shape(), n = rim.length, out = rim.map(([x, z], i) => [x + nor[i * 6] * -.2 * SIDE(nor, i, rim), z + nor[i * 6 + 2] * -.2 * SIDE(nor, i, rim)]);
  [...rim.map(([x, z], i) => [x + nor[i * 6] * .03 * SIDE(nor, i, rim), z + nor[i * 6 + 2] * .03 * SIDE(nor, i, rim)]), ...out.reverse()].forEach(([x, z], i) => lip[i ? 'lineTo' : 'moveTo'](x, -z)); lip.closePath();
  const edge = new ExtrudeGeometry(lip, { depth: .065, bevelEnabled: false, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, -.06, 0), eu = edge.attributes.uv, ep = edge.attributes.position; for (let i = 0; i < eu.count; i++) eu.setXY(i, ep.getX(i) / 3.1, ep.getZ(i) / 3.1);
  add(edge, M ? M.kerb : new MeshStandardMaterial({ color: 0xc9bda8 }), 'Pit edge');
  // The tower's base leans up on this side: a ring of the same ashlar stands under it.
  const ring0 = new CylinderGeometry(5.99, 5.99, .52, 96, 1, true).translate(-45.2, -.62, 60.8), ru = ring0.attributes.uv; for (let i = 0; i < ru.count; i++) ru.setXY(i, ru.getX(i) * 9, ring0.attributes.position.getY(i) / 4);
  add(ring0, M ? M.ashlar : new MeshStandardMaterial({ color: 0xc9b490 }), 'Tower footing');
  const stone = [], glass = [], W = .37, H = .44;
  for (const { x, z, a } of boxes) {
    const at = (g) => g.rotateY(-a).translate(x, FOOTING_FLOOR, z), ring = new Shape().moveTo(-W / 2 - .02, -W / 2 - .02).lineTo(W / 2 + .02, -W / 2 - .02).lineTo(W / 2 + .02, W / 2 + .02).lineTo(-W / 2 - .02, W / 2 + .02).closePath(), h = W / 2 - .055;
    ring.holes.push(new Path().moveTo(-h, -h).lineTo(-h, h).lineTo(h, h).lineTo(h, -h).closePath());
    stone.push(at(new BoxGeometry(W, H - .1, W).toNonIndexed().translate(0, (H - .1) / 2, 0)), at(new ExtrudeGeometry(ring, { depth: .1, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, H - .1, 0)));
    glass.push(at(new CylinderGeometry(.105, .105, .012, 20).translate(0, H - .085, 0)));
  }
  const body = mergeGeometries(stone), bu = body.attributes.uv, bp = body.attributes.position; for (let i = 0; i < bu.count; i++) bu.setXY(i, (bp.getX(i) + bp.getZ(i)) / 3.1, bp.getY(i) / 3.1);
  add(body, M ? M.kerb : new MeshStandardMaterial({ color: 0xc9bda8 }), 'Lamp boxes');
  const lens = new MeshStandardMaterial({ color: 0x54534e, roughness: .25, emissive: 0xffc27a, emissiveIntensity: 0 }); add(mergeGeometries(glass), lens, 'Lamp glasses').castShadow = false;
  root.userData.ground = [bed]; root.userData.applyColors = (col, k) => { lens.emissiveIntensity = 2.6 * k; };
  return root;
}
// +1 where the stored normal points into the pit
function SIDE(nor, i, rim) { const c = [-45.2, 60.8]; return Math.sign(nor[i * 6] * (c[0] - rim[i][0]) + nor[i * 6 + 2] * (c[1] - rim[i][1])) || 1; }
