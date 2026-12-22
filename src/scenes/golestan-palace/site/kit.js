// What the buildings of the grounds share: their materials (made once), a bin that gathers geometry by material and
// makes one mesh of each, faces in metres for the repeating brick and stone, twisted columns, and a building's group
// standing in its frame (./plan.js: x along the front, y up, z out from the front).
import { Group, Mesh, MeshStandardMaterial, Float32BufferAttribute, CylinderGeometry, LatheGeometry, BufferGeometry, PlaneGeometry, Vector2, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { litPatch } from '../materials.js';
import { box } from '../geo.js';
import { marbleTextures, brickTextures, BRICK_M, STONE_M } from '../tex.js';
import { siteAtlas } from './atlas.js';

const made = new WeakMap();
export function siteMaterials(U, stone) {
  if (made.has(U)) return made.get(U);
  const B = brickTextures(1024), std = (key, k, o) => litPatch(new MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o }), U, 'site-' + key, k);
  const M = {
    tile: siteAtlas(U),
    brick: std('brick', 0.3, { map: B.map, normalMap: B.normalMap, color: 0xe6d2b0 }),
    stone: std('stone', 0.3, { map: stone.map, normalMap: stone.normalMap, color: 0xe4d8c2 }),
    marble: std('marble', 0.35, { color: 0xddd2bf, roughness: 0.5, map: marbleTextures(512).map }),
    wood: std('wood', 0.2, { color: 0x6b4c36, roughness: 0.7 }), red: std('red', 0.25, { color: 0x8c3a2a, roughness: 0.55 }),
    roof: std('zinc', 0.12, { color: 0x9a9e9d, roughness: 0.5, metalness: 0.35 }),   // seen from outside only: the halls' vaults rise into it
    zinc: std('zinc', 0.12, { color: 0x9a9e9d, roughness: 0.5, metalness: 0.35, side: DoubleSide }), pale: std('pale', 0.25, { color: 0xddd6c4 }),
  };
  M.floor = M.stone;   // what is walked on gets a mesh of its own (floors() below)
  made.set(U, M); return M;
}
// faces laid in metres for a texture that repeats every m metres
export function tiled(g, m = BRICK_M) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); uv[i * 2] = (ax > az && ax > ay ? p.getZ(i) : p.getX(i)) / m; uv[i * 2 + 1] = (ay > ax && ay > az ? p.getZ(i) : p.getY(i)) / m; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g;
}
export function bin() {
  const L = {};
  const B = {
    add(name, ...gs) { (L[name] ||= []).push(...gs.map((g) => (g.index ? g.toNonIndexed() : g))); return B; },
    brick(...b) { return B.add('brick', tiled(box(...b))); }, floor(...b) { return B.add('floor', tiled(box(...b), STONE_M)); }, stone(...b) { return B.add('stone', tiled(box(...b), STONE_M)); }, box(name, ...b) { return B.add(name, box(...b)); },
    group(M, F, id) {   // one mesh for each material, in the frame F
      const G = new Group(); G.name = id; if (F) { G.position.set(F.x, 0, F.z); G.rotation.y = F.rot; }
      for (const [k, gs] of Object.entries(L)) { for (const g of gs) for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a); const m = new Mesh(mergeGeometries(gs), M[k]); m.name = k; m.castShadow = m.receiveShadow = true; G.add(m); }
      return G;
    },
  };
  return B;
}
// the floors and steps of a building: the ground of explore mode
export const floors = (o) => { const L = []; o.traverse((m) => { if (m.isMesh && m.name === 'floor') L.push(m); }); return L; };
export const lathe = (P, x, y, z, n = 14) => new LatheGeometry(P.map(([a, b]) => new Vector2(a, b)), n).translate(x, y, z).toNonIndexed();
// a round column with a base and a flaring capital; twist: turns of a rope-like flute up the shaft
export function pillar(x, y, z, h, r, { twist = 0, flutes = 6, seg = 18, rings = 20, cap = 1.7 } = {}) {
  const ch = r * 3.2, sh = h - ch - r * 0.9, pos = [], idx = [], uv = [], R = twist ? rings : 1;
  for (let j = 0; j <= R; j++) for (let i = 0; i <= seg; i++) { const t = i / seg * Math.PI * 2, q = r * (1 - 0.08 * j / R) * (1 - 0.12 * (0.5 + 0.5 * Math.cos(flutes * t - j / R * twist * 2 * Math.PI))), yy = r * 0.9 + sh * j / R; pos.push(Math.cos(t) * q, yy, Math.sin(t) * q); uv.push(i / seg, yy / 3.2); }
  for (let j = 0; j < R; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  let g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g = g.toNonIndexed().translate(x, y, z);
  return [g, lathe([[0, 0], [r * 1.5, 0], [r * 1.5, r * 0.35], [r * 1.2, r * 0.5], [r * 1.25, r * 0.75], [r, r * 0.95]], x, y, z, seg),
    lathe([[r * 0.92, 0], [r * 1.15, r * 0.15], [r, r * 0.35], [r * 1.15, r * 1.4], [r * 1.05, r * 1.5], [r * cap * 0.92, ch - r * 0.5], [r * cap, ch - r * 0.4], [r * cap, ch], [0, ch]], x, y + h - ch, z, seg)];
}
// a hipped roof over a rectangle
export const hip = (xa, xb, za, zb, ya, yb, t = 0.4) => new CylinderGeometry(t, 1, 1, 4, 1, false, Math.PI / 4).scale((xb - xa) / Math.SQRT2, yb - ya, (zb - za) / Math.SQRT2).translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2).toNonIndexed();
// the same without its underside
export const roof = (xa, xb, za, zb, ya, yb, t = 0.4) => { const g = new CylinderGeometry(t, 1, 1, 4, 1, true, Math.PI / 4).scale((xb - xa) / Math.SQRT2, yb - ya, (zb - za) / Math.SQRT2).translate((xa + xb) / 2, (ya + yb) / 2, (za + zb) / 2).toNonIndexed(), w = (xb - xa) * t, d = (zb - za) * t, top = new PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate((xa + xb) / 2, yb, (za + zb) / 2).toNonIndexed(); return [g, top]; };
