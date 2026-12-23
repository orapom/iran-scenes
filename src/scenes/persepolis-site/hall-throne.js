// The king's seat as the audience reliefs show it: a high-backed chair with turned legs on lion's paws and inverted cones, a cloth over the seat, a footstool with bull's feet, two tall censers before it, over all
// a canopy on poles, its hangings with rows of rosettes and a fringe (the Treasury's two reliefs, the northern doorways of the Hall of a Hundred Columns, the Tripylon: T for the kinds of thing). No throne was
// found and where in a hall it stood is unknown: its place here is a judgement (A), as are its colours, but for the blue and red of the throne's legs in a doorway of the Hundred Columns (T).
import { BoxGeometry, CylinderGeometry, SphereGeometry, Vector2, LatheGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { dye, lathe } from './harem-furniture.js';

const box = (x0, x1, y0, y1, z0, z1) => new BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
const BLUE = 0x4a6a92, RED = 0x9a4636, GOLD = 0xc79a4a, WOOD = 0x5a3a22, WHITE = 0xd8cdb2;
// a turned leg h high: the cone, the paw, rings in alternating colours
function leg(h, k = 1) { const L = [dye(lathe([[0.02, 0], [0.055 * k, 0.05], [0.05 * k, 0.09]], 12), GOLD), dye(new SphereGeometry(0.06 * k, 10, 7).scale(1, 0.8, 1.35).translate(0, 0.13, 0.02), GOLD)]; let y = 0.18, i = 0; while (y < h - 0.03) { const d = i % 3 === 1 ? 0.1 : 0.045, e = Math.min(d, h - y), r = (i % 3 === 1 ? 0.05 : 0.062) * k; L.push(dye(new LatheGeometry([[r * 0.7, 0], [r, e * 0.25], [r, e * 0.75], [r * 0.7, e]].map((q) => new Vector2(...q)), 12).translate(0, y, 0), i % 3 === 1 ? (i % 2 ? BLUE : RED) : GOLD)); y += d; i++; } return mergeGeometries(L); }
const cushion = (w, h, d, hex) => { const g = new SphereGeometry(1, 20, 10), p = g.attributes.position, f = (v) => Math.sign(v) * Math.abs(v) ** 0.5; for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2); g.computeVertexNormals(); return dye(g, hex); };
// the chair, looking along +z, its seat 0.98 m high over the dais, the back to 1.86 m; the footstool before it
export function throne() {
  const L = [], s = 0.98; for (const x of [-0.34, 0.34]) for (const z of [-0.32, 0.32]) L.push(leg(s, 1).translate(x, 0, z)); for (const y of [0.42, 0.9]) { for (const z of [-0.32, 0.32]) L.push(dye(box(-0.34, 0.34, y, y + 0.07, z - 0.03, z + 0.03), y > 0.5 ? RED : WOOD)); for (const x of [-0.34, 0.34]) L.push(dye(box(x - 0.03, x + 0.03, y, y + 0.07, -0.32, 0.32), y > 0.5 ? RED : WOOD)); }
  L.push(cushion(0.8, 0.16, 0.78, 0x7d342b).translate(0, s + 0.05, 0)); for (const x of [-0.34, 0.34]) L.push(leg(0.86, 0.72).rotateX(-0.06).translate(x, s - 0.02, -0.34), dye(new SphereGeometry(0.05, 10, 8).translate(x, s + 0.88, -0.39), GOLD));
  L.push(dye(box(-0.32, 0.32, 0.04, 0.8, -0.02, 0.02).rotateX(-0.06).translate(0, s, -0.36), 0x36495f, (x, y) => (Math.abs(Math.abs(x) - 0.27) < 0.03 || y > s + 0.72 || y < s + 0.1 ? 2.2 : 1)), dye(box(-0.37, 0.37, 0.78, 0.86, -0.03, 0.03).translate(0, s, -0.4), GOLD));
  for (const x of [-0.26, 0.26]) for (const z of [0.62, 0.86]) L.push(leg(0.24, 0.7).translate(x, 0, z)); L.push(dye(box(-0.32, 0.32, 0.24, 0.31, 0.56, 0.92), GOLD), dye(box(-0.27, 0.27, 0.31, 0.33, 0.6, 0.88), RED)); return mergeGeometries(L);
}
// a stepped dais w x d, h high (two steps all round but behind)
export const dais = (w, d, h) => mergeGeometries([dye(box(-w / 2, w / 2, 0, h / 2, -d / 2, d / 2), 0xb9b4a2), dye(box(-w / 2 + 0.35, w / 2 - 0.35, h / 2, h, -d / 2, d / 2 - 0.35), 0xc9c4b2)]);
// the canopy's frame: four poles w x d apart, h high, rings of gold and colour, rails; its cloth is hung by the caller (hall-cloth.js)
export function canopy(w, d, h) {
  const L = []; for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) { L.push(dye(new CylinderGeometry(0.035, 0.04, h, 10).translate(x, h / 2, z), WOOD), dye(lathe([[0.11, 0], [0.12, 0.05], [0.07, 0.14], [0.045, 0.22]], 14).translate(x, 0, z), GOLD), dye(new SphereGeometry(0.075, 12, 8).translate(x, h + 0.06, z), GOLD)); for (let y = 0.5; y < h; y += 0.42) L.push(dye(new CylinderGeometry(0.05, 0.05, 0.05, 10).translate(x, y, z), (y / 0.42 | 0) & 1 ? GOLD : BLUE)); }
  for (const z of [-d / 2, d / 2]) L.push(dye(box(-w / 2, w / 2, h - 0.07, h, z - 0.03, z + 0.03), RED)); for (const x of [-w / 2, w / 2]) L.push(dye(box(x - 0.03, x + 0.03, h - 0.07, h, -d / 2, d / 2), RED));
  // the network of cords and its tassels under the hanging's lower edge (the reliefs, T)
  const y0 = h - 0.45, cord = (x0, y1, x1, y2, z) => { const l = Math.hypot(x1 - x0, y2 - y1); return dye(new CylinderGeometry(0.006, 0.006, l, 4).rotateZ(-Math.atan2(x1 - x0, y2 - y1)).translate((x0 + x1) / 2, (y1 + y2) / 2, z), GOLD); };
  const net = (l) => { const n = Math.round(l / 0.12), N = [], q = l / n; for (let i = 0; i < n; i++) { const x = -l / 2 + i * q; N.push(cord(x, y0, x + q, y0 - 0.13, 0), cord(x + q, y0, x, y0 - 0.13, 0), dye(new CylinderGeometry(0.008, 0.021, 0.075, 6).translate(x, y0 - 0.165, 0), i & 1 ? BLUE : RED)); } return mergeGeometries(N); };
  L.push(net(w).translate(0, 0, d / 2)); for (const s of [-1, 1]) L.push(net(d * 0.48).rotateY(Math.PI / 2).translate(s * w / 2, 0, d * 0.24)); return mergeGeometries(L);
}
// a stand of three bronze legs with a round tray of drinking bowls, a jug among them
export function drinkStand() { const L = []; for (let i = 0; i < 3; i++) { const a = i * 2.094; L.push(dye(new CylinderGeometry(0.014, 0.02, 0.86, 7).rotateZ(0.16 * Math.cos(a)).rotateX(-0.16 * Math.sin(a)).translate(Math.cos(a) * 0.2, 0.42, Math.sin(a) * 0.2), 0x8a6634)); } L.push(dye(lathe([[0, 0.84], [0.34, 0.84], [0.37, 0.88], [0.35, 0.88], [0.33, 0.86], [0, 0.86]], 26), 0x9c7440)); for (let i = 0; i < 5; i++) { const a = i * 1.2566; L.push(dye(lathe([[0.03, 0], [0.085, 0.03], [0.1, 0.055], [0.09, 0.05], [0, 0.02]], 14).translate(Math.cos(a) * 0.22, 0.86, Math.sin(a) * 0.22), i & 1 ? WHITE : GOLD)); } L.push(dye(lathe([[0.05, 0], [0.1, 0.08], [0.105, 0.15], [0.05, 0.24], [0.045, 0.31], [0.065, 0.33], [0.04, 0.32], [0, 0.24]], 16).translate(0, 0.86, 0), GOLD)); return mergeGeometries(L); }
export const meta = {
  id: 'persepolis-site/hall-throne', name: { fa: 'تخت شاهی با چارپایه و سایبان', en: 'The throne, its footstool and canopy' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 3.4, d: 3, h: 3.6 }, sources: ['places/persepolis-site/NOTES.md#paint-furniture-and-people'], budget: { tris: 16000 },
};
export async function build() { const { Mesh, MeshStandardMaterial } = await import('three'); return new Mesh(mergeGeometries([throne(), canopy(3, 2.8, 3.4), drinkStand().translate(2.4, 0, 0)]), new MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); }
