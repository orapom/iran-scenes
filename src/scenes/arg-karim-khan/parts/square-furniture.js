// Small furniture of the square: pairs of stone block seats with a ring cut in their ends (049, 017), dark bins with a rounded hood (017, 051)
// and the low lamp posts with a wire along the approach (001).
import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'arg-karim-khan/square-furniture', name: { fa: 'نیمکت سنگی، سطل و تیرک‌های میدان', en: 'Seats, bins and low posts of the square' },
  kind: 'prop', place: 'arg-karim-khan', made: 'code', size: { w: 1.1, d: .5, h: .46 },
  sources: ['pass 2 photos 049, 017, 016, 071 (seats), 017, 051 (bins), 001 (low posts)'], budget: { tris: 12000 },
};
export const SEAT = { w: .5, h: .46 };
export function build(ctx, { seats = [{ x: 0, z: 0, along: 'x' }], bins = [{ x: 1.4, z: 0 }], bollards = [{ x: -1.6, z: 0 }, { x: -1.6, z: 3 }] } = {}, M = null) {
  const root = new Group(); root.name = 'Square furniture'; const posts = [], add = (list, m, name) => { const o = new Mesh(mergeGeometries(list), m); o.name = name; o.castShadow = o.receiveShadow = true; root.add(o); };
  const { w, h } = SEAT, stone = [], plinth = [], dark = [], lid = [], pole = [], rust = [], uvs = (g) => { const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, (p.getX(i) + p.getZ(i)) / 3.1, (p.getY(i) + p.getZ(i)) / 3.1); return g; };
  for (const { x, z, along } of seats) for (const s of [-1, 1]) {
    const g = mergeGeometries([new BoxGeometry(w, h - .05, w).translate(0, .025 + h / 2, 0), new BoxGeometry(w - .05, .05, w - .05).translate(0, .025, 0), new TorusGeometry(.15, .012, 4, 20).rotateY(Math.PI / 2).translate(w / 2, h * .54, 0), new TorusGeometry(.15, .012, 4, 20).rotateY(Math.PI / 2).translate(-w / 2, h * .54, 0)]);
    const at = s * (w / 2 + .03), a = along === 'z'; stone.push(uvs(g.rotateY((a ? Math.PI / 2 : 0) + .012 * s).translate(x + (a ? 0 : at), 0, z + (a ? at : 0)))); posts.push([x + (a ? 0 : at), z + (a ? at : 0), .27]);
  }
  for (const { x, z } of bins) {
    dark.push(new CylinderGeometry(.24, .19, .7, 4, 1).rotateY(Math.PI / 4).translate(x, .4, z), new BoxGeometry(.3, .05, .3).translate(x, .025, z));
    lid.push(new BoxGeometry(.4, .05, .4).translate(x, .77, z), new SphereGeometry(.2, 12, 6, 0, 6.2832, 0, Math.PI / 2).scale(.95, .85, .95).translate(x, .79, z)); posts.push([x, z, .22]);
  }
  for (const { x, z } of bollards) { pole.push(new BoxGeometry(.1, .4, .1).translate(x, .2, z), new BoxGeometry(.1, .1, .1).translate(x, .73, z)); rust.push(new BoxGeometry(.092, .28, .092).translate(x, .54, z)); posts.push([x, z, .1]); }
  for (let i = 1; i < bollards.length; i++) { const a = bollards[i - 1], b = bollards[i], L = b.z - a.z; if (a.x === b.x && L > 0 && L < 4) for (const y of [.36, .62]) pole.push(new CylinderGeometry(.006, .006, L, 4, 1).rotateX(Math.PI / 2).translate(a.x, y, a.z + L / 2)); }
  const mat = (color, roughness = .7) => new MeshStandardMaterial({ color, roughness });
  add(stone, M ? M.kerb : mat(0xc9bda8), 'Stone seats'); add([...dark, ...lid], mat(0x1d2230, .5), 'Bins'); add(pole, mat(0x26292a), 'Low posts'); const glow = mat(0x7a3d22); add(rust, glow, 'Low post lamps'); glow.emissive.set(0xff9a4c); glow.emissiveIntensity = 0;
  root.userData.posts = posts; root.userData.applyColors = (col, n) => { glow.emissiveIntensity = .9 * n; };
  return root;
}
