// A small clipped cypress-like shrub in a big clay pot (Cupressus sempervirens or a thuja, clipped to a narrow cone;
// r27 by the pool, r17, r36 at the courtyard's corners): about 1.4-2 m with its pot. A lumpy flame-shaped column.
import { Group, Mesh, LatheGeometry, Vector2, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { glassPatch, lightUniforms } from '../light.js';

export const meta = {
  id: 'nasir-al-mulk/cypress', name: { fa: 'سرو کوچک گلدانی', en: 'Small potted cypress' }, kind: 'tree', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.7, d: 0.7, h: 1.8 }, sources: ['SOURCES.md r17 r27 r36', 'NOTES.md#planting'], budget: { tris: 1200 },
};

export function build(ctx = {}, spots = [[0, 0, 0, 1]]) {
  const U = ctx.U || lightUniforms(), g = new Group(); g.name = 'cypresses';
  const pots = [], foliage = [];
  spots.forEach(([x, y, z, s = 1], i) => {
    const R = (k) => { const t = Math.sin(i * 57.3 + k * 13.1) * 43758.5453; return t - Math.floor(t); };
    pots.push(new LatheGeometry([[0, 0], [0.2, 0], [0.24, 0.05], [0.28, 0.42], [0.31, 0.45], [0.31, 0.5], [0.27, 0.5], [0, 0.46]].map(([r, h]) => new Vector2(r * s, h * s)), 16).translate(x, y, z));
    const H = (1.1 + R(1) * 0.5) * s;
    // the clipped column: a lathe of a narrow flame outline (widest a quarter of the way up), its radius jittered
    // a little round and up so the clipped foliage reads lumpy (flat-shaded)
    const prof = [];
    for (let k = 0; k <= 14; k++) { const t = k / 14, r = t === 1 ? 0 : 0.24 * s * Math.pow(1 - t, 0.75) * Math.min(1, 0.35 + t * 4) * (0.92 + R(k + 2) * 0.16); prof.push(new Vector2(r, 0.45 * s + 0.08 * s + H * t)); }
    const lg = new LatheGeometry(prof, 12), pa = lg.attributes.position;
    for (let k = 0; k < pa.count; k++) { const j = 0.94 + 0.12 * R(k + 40); pa.setX(k, pa.getX(k) * j); pa.setZ(k, pa.getZ(k) * j); }
    foliage.push(lg.translate(x, y, z).toNonIndexed());
  });
  const clean = (l) => l.map((x) => { const y = x.index ? x.toNonIndexed() : x; y.deleteAttribute('uv'); return y; });
  const pot = new Mesh(mergeGeometries(clean(pots)), glassPatch(new MeshStandardMaterial({ color: 0x8a6650, roughness: 0.9 }), U, { key: 'cpot', out: true }));
  const leaf = new Mesh(mergeGeometries(clean(foliage)), glassPatch(new MeshStandardMaterial({ color: 0x2c4a26, roughness: 0.95, flatShading: true }), U, { key: 'cyp', out: true }));
  pot.castShadow = leaf.castShadow = pot.receiveShadow = leaf.receiveShadow = true; leaf.userData.noCollide = true;
  pot.name = 'cypress-pots'; leaf.name = 'cypress-foliage';
  g.add(pot, leaf);
  return g;
}
