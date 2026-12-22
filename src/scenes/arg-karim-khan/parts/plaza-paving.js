// The square outside the walls: slabs and bands (materials/plaza-slab.js), the entrance approach with its slab walk between stone borders and
// a pebble field on either side (001), and the pebble strip along the foot of the east and south walls (012, 017).
import { BoxGeometry, Group, Mesh, MeshStandardMaterial, Path, Shape, ShapeGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cutout } from '../footing-layout.js';
import { plazaSlab } from '../materials/plaza-slab.js';
import { pebbles } from '../materials/pebbles.js';

export const meta = {
  id: 'arg-karim-khan/plaza-paving', name: { fa: 'کف میدان ارگ', en: 'Paving of the square' },
  kind: 'terrain', place: 'arg-karim-khan', made: 'code', size: { w: 200, d: 232, h: .02 },
  sources: ['pass 2 photos 016, 049, 017 (slabs and bands), 001 (approach), 012 (pebble strip)'], budget: { tris: 1500 },
};
export const APPROACH = { walk: 1.7, border: .22, out: 6.2, z0: 63.9, z1: 107 }, STRIP = 1;
const path = (P, pts) => { pts.forEach(([x, z], i) => P[i ? 'lineTo' : 'moveTo'](x, -z)); P.closePath(); return P; };
const rect = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export function build(ctx, all = true, M = null) {
  const finish = M ? M.finish : (k, m) => { m.onBeforeCompile = (s) => { s.vertexShader = 'varying vec3 vSite;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSite=position;'); s.fragmentShader = 'varying vec3 vSite; float n2(vec2 v){ vec3 h=fract(v.xyx*.1031); h+=dot(h,h.yzx+33.33); return fract((h.x+h.y)*h.z); }\n' + s.fragmentShader; }; return m; };
  const { walk, border, out, z0, z1 } = APPROACH, root = new Group(); root.name = 'Square paving';
  const fields = [rect(-out, -walk - border, z0, z1), rect(walk + border, out, z0, z1)];
  const strips = [rect(-39.2, -1.9, 62.3, 62.4 + STRIP), rect(1.9, 39.6, 62.3, 62.4 + STRIP), rect(-46.8 - STRIP, -46.7, -55.2, 54.8)];
  const flat = (shape, per, mat, name) => { const g = new ShapeGeometry(shape).rotateX(-Math.PI / 2), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / per, uv.getY(i) / per); const m = new Mesh(g, mat); m.name = name; m.receiveShadow = true; root.add(m); return m; };
  const square = path(new Shape(), rect(-100, 100, -116, 116));
  // clear above the sunken bath, over the tower's pit, and where the court and the pebbles have their own floor
  for (const h of [rect(-36.4, -7.6, 46.81, 59.4), cutout, rect(-36.4, 36.4, -46.8, 46.8), ...fields, ...strips]) square.holes.push(path(new Path(), h));
  const set = finish('pebble', pebbles('set')); set.color.setRGB(1.2, 1.1, .97);
  const slabs = flat(square, 3.1, plazaSlab(finish), 'Square'), bed = flat([...fields, ...strips].map((r) => path(new Shape(), r)), 2, set, 'Pebbles');
  const edge = []; for (const s of [-1, 1]) for (let i = 0, n = 32; i < n; i++) { const L = (z1 - z0) / n; edge.push(new BoxGeometry(border, .1, L - .012).translate(s * (walk + border / 2), -.028, z0 + (i + .5) * L)); }
  for (const [a, b, z] of [[-39.2, -1.9, 62.4 + STRIP], [1.9, 39.6, 62.4 + STRIP]]) for (let i = 0, n = Math.round((b - a) / 1.3); i < n; i++) edge.push(new BoxGeometry((b - a) / n - .012, .1, .14).translate(a + (i + .5) * (b - a) / n, -.034, z));
  const g = mergeGeometries(edge), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 3.1, p.getZ(i) / 3.1);
  const stone = new Mesh(g, M ? M.kerb : new MeshStandardMaterial({ color: 0xc9bda8 })); stone.name = 'Approach borders'; stone.receiveShadow = true; root.add(stone);
  root.userData.ground = [slabs, bed, stone]; return root;
}
