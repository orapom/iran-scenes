// The brick parapet that stands on the wall line above the wooden eaves, round all four court fronts: 22 courses with
// a row of raised stepped lozenges (a finer diagonal net over the talars) under two projecting cap courses.
import { Group, Mesh, InstancedMesh, BoxGeometry, MeshStandardMaterial, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../../tex.js';
import { parapetBrick, lozenge, HALF, COURSE, COURSES, PERIOD, TILE } from '../materials/parapet-brick.js';
import { RANGES, TALAR_HALF, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/brick-parapet', name: { fa: 'جان‌پناه آجری', en: 'Brick parapet' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code',
  size: { w: 5.66, d: .42, h: 1.63 },   // one sample run of six lozenges
  sources: ['inventory #27', 'r0327: lozenge pitch = four bricks (0.94 m), 13 courses high, two cap courses',
    'r0481: vertical face on the wall line, raised outline, checker of pockets', 'r0102, r0395: level across talar and wings; diagonal net over the talar'],
  budget: { tris: 130000 },
};
export const PARAPET_Y = 8.65, PARAPET_H = COURSES * COURSE, PARAPET_TOP = PARAPET_Y + PARAPET_H + .14;
const DEPTH = .35, PITCH = PERIOD * HALF;

export function parapetRuns() {
  const runs = [];
  for (const r of Object.values(RANGES)) {
    if (!r.talar) { runs.push({ r, u0: -r.L, u1: r.L }); continue; }
    runs.push({ r, u0: -r.L, u1: -TALAR_HALF }, { r, u0: TALAR_HALF, u1: r.L }, { r, u0: -TALAR_HALF, u1: TALAR_HALF, lattice: true });
  }
  return runs;
}

export function build(ctx, runs) {
  const alone = !runs, y0 = alone ? 0 : PARAPET_Y;
  if (alone) runs = [{ r: { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, u0: -3 * PITCH, u1: 3 * PITCH }];
  const root = new Group(); root.name = 'Brick parapet';
  const face = parapetBrick('lozenge'), net = parapetBrick('lattice'), cap = new MeshStandardMaterial({ color: 0xb39f80, roughness: 1 });
  const walls = { lozenge: [], lattice: [] }, caps = [], spots = [], r = rng(5207);
  for (const { r: range, u0, u1, lattice } of runs) {
    const len = u1 - u0, n = Math.round(len / PITCH), pitch = len / n, m = basis(range, (u0 + u1) / 2, y0);
    const g = new BoxGeometry(len, PARAPET_H, DEPTH).translate(0, PARAPET_H / 2, -DEPTH / 2);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + len / 2) / pitch / TILE, p.getY(i) / PARAPET_H);
    walls[lattice ? 'lattice' : 'lozenge'].push(g.applyMatrix4(m));
    // two cap courses, the upper one wider, in single bricks with open joints
    for (const [h, y, out] of [[.062, .004, .035], [.066, .072, .065]]) {
      const k = Math.round(len / (2 * HALF)), w = len / k;
      for (let i = 0; i < k; i++) caps.push(new BoxGeometry(w - .012, h, DEPTH + out * 2)
        .translate((i + .5) * w - len / 2, PARAPET_H + y + h / 2, -DEPTH / 2 + (r() - .5) * .008).applyMatrix4(m));
    }
    if (!lattice) for (let i = 0; i < n; i++) spots.push(basis(range, u0 + (i + .5) * pitch, y0));
  }
  for (const m of [face, net, cap]) { m.emissive.setRGB(1, .527, .235); m.emissiveIntensity = 0; }
  face.emissiveMap = face.map; net.emissiveMap = net.map; cap.emissive.multiply(cap.color);
  root.userData.applyColors = (col, night) => { for (const m of [face, net, cap]) m.emissiveIntensity = .11 * night; };
  const add = (o, name) => { o.name = name; o.castShadow = o.receiveShadow = true; root.add(o); };
  add(new Mesh(mergeGeometries(walls.lozenge), face), 'parapet wall');
  if (walls.lattice.length) add(new Mesh(mergeGeometries(walls.lattice), net), 'parapet over the talars');
  add(new Mesh(mergeGeometries(caps), cap), 'parapet cap');
  // The raised bricks of one lozenge, five faces each, coloured from the same courses of the wall texture.
  const bricks = [];
  for (const [x0, x1, j, up] of lozenge()) {
    if (!up) continue;
    const out = .055 + .015 * r(), w = (x1 - x0) * HALF - .014, h = COURSE - .014, y = PARAPET_H - (j + .5) * COURSE, x = (x0 + x1) / 2 * HALF;
    const g = new BoxGeometry(w, h, out).translate(x, y, out / 2), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, ((x + (p.getX(i) - x) * .9) / PITCH + .5) / TILE, (y + (p.getY(i) - y) * .7) / PARAPET_H);
    g.setIndex([...g.index.array].slice(0, 30));   // the back face is inside the wall
    bricks.push(g);
  }
  const im = new InstancedMesh(mergeGeometries(bricks), face, spots.length), c = new Color();
  spots.forEach((m, i) => { im.setMatrixAt(i, m); const k = .97 + .12 * r(); im.setColorAt(i, c.setRGB(k, k * (.98 + .03 * r()), k * .97)); });
  im.frustumCulled = false; add(im, 'parapet lozenges');
  return root;
}
