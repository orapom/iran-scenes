// The courtyard of the Nasir al-Mulk Mosque (27.7 x 20 m, NOTES.md#site): paved in large pale limestone slabs, 0.35 m
// below the floors of the hall and the ranges round it (a stone walk along each side, r14, r24); along the pool, rows of
// potted plants and small clipped trees in terracotta pots (r17, r18, r28, r29, r36; species not identified).
import { Group, Mesh, Shape, Path, ShapeGeometry, InstancedMesh, Matrix4, LatheGeometry, SphereGeometry, Vector2, Vector3, Quaternion, Color, MeshStandardMaterial } from 'three';
import * as paving from './mat/paving.js';
import { glassPatch, lightUniforms } from './light.js';
import { SITE } from './layout.js';

export const meta = {
  id: 'nasir-al-mulk/courtyard', name: { fa: 'حیاط و سنگفرش', en: 'Courtyard and paving' }, kind: 'building-part', place: 'nasir-al-mulk',
  made: 'code', size: { w: 27.7, d: 20, h: 0.4 }, sources: ['NOTES.md#site', 'SOURCES.md p01 r14 r17 r20 r24 r28 r36'], budget: { tris: 9000 },
};

export function build(ctx = {}) {
  const C = SITE.CY, Pl = SITE.POOL, g = new Group(); g.name = 'courtyard';
  // the paving, with the pool's opening (the coping and basin are ../pool.js)
  const s = new Shape(); s.moveTo(C.x0, -C.z1); s.lineTo(C.x1, -C.z1); s.lineTo(C.x1, -C.z0); s.lineTo(C.x0, -C.z0); s.closePath();
  const h = new Path(), px = Pl.len / 2 + Pl.rim, pz = Pl.w / 2 + Pl.rim;
  h.moveTo(-px, -C.zc - pz); h.lineTo(-px, -C.zc + pz); h.lineTo(px, -C.zc + pz); h.lineTo(px, -C.zc - pz); h.closePath(); s.holes.push(h);
  const pg = new ShapeGeometry(s); pg.rotateX(-Math.PI / 2); pg.translate(0, C.y, 0);
  const pave = new Mesh(pg, paving.build()); pave.receiveShadow = true; pave.name = 'paving';
  g.add(pave);
  // potted plants: rows along both long sides of the pool and round its ends (r28, r29), a few small trees in big pots
  // at the corners (r17, r18, r36)
  const U = lightUniforms();
  const potM = glassPatch(new MeshStandardMaterial({ color: 0xa4582f, roughness: 0.85 }), U, { key: 'pot', out: true });
  const leafM = glassPatch(new MeshStandardMaterial({ color: 0x3f6a2c, roughness: 0.9 }), U, { key: 'leaf', out: true });
  const potG = new LatheGeometry([[0, 0], [0.13, 0], [0.16, 0.05], [0.19, 0.3], [0.21, 0.32], [0.2, 0.34], [0, 0.3]].map(([r, y]) => new Vector2(r, y)), 10);
  const leafG = new SphereGeometry(0.22, 12, 9);
  const spots = [];
  for (const sz of [-1, 1]) for (let k = 0; k < 17; k++) spots.push([-Pl.len / 2 + 0.4 + k * (Pl.len - 0.8) / 16, C.zc + sz * (Pl.w / 2 + Pl.rim + 0.28), 0.62]);
  for (const sx of [-1, 1]) for (let k = 0; k < 4; k++) spots.push([sx * (Pl.len / 2 + Pl.rim + 0.28), C.zc - 1.5 + k * 1.0, 0.62]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) spots.push([sx * (Pl.len / 2 + 1.1), C.zc + sz * (Pl.w / 2 + 1.0), 1.7]);
  const pots = new InstancedMesh(potG, potM, spots.length), leaves = new InstancedMesh(leafG, leafM, spots.length * 2);
  const m = new Matrix4(), q = new Quaternion(), v = new Vector3();
  spots.forEach(([x, z, k], i) => {
    const r = (Math.sin(i * 91.7) * 0.5 + 0.5);
    pots.setMatrixAt(i, m.compose(v.set(x, C.y, z), q, new Vector3(k * 0.9, k * 0.9, k * 0.9)));
    leaves.setMatrixAt(i * 2, m.compose(v.set(x, C.y + 0.38 * k + 0.1 * k, z), q, new Vector3(k * (0.9 + r * 0.4), k * (0.7 + r * 0.5), k * (0.9 + r * 0.4))));
    leaves.setMatrixAt(i * 2 + 1, m.compose(v.set(x + 0.08 * k, C.y + 0.6 * k + (k > 1 ? 0.7 : 0), z - 0.05 * k), q, new Vector3(k * 0.7, k * (0.6 + r * 0.4) * (k > 1 ? 2.2 : 1), k * 0.7)));
    leaves.setColorAt(i * 2, new Color().setHSL(0.27 + r * 0.06, 0.45, 0.24 + r * 0.08)); leaves.setColorAt(i * 2 + 1, k > 1 ? new Color().setHSL(0.3, 0.4, 0.22) : r < 0.35 ? new Color().setHSL(0.98, 0.65, 0.42) : r < 0.5 ? new Color().setHSL(0.1, 0.2, 0.8) : new Color().setHSL(0.27, 0.45, 0.3));
  });
  pots.castShadow = leaves.castShadow = true; pots.receiveShadow = leaves.receiveShadow = true;
  pots.name = 'pots'; leaves.name = 'plants'; leaves.userData.noCollide = true;
  g.add(pots, leaves);
  g.userData.ground = pave;
  return g;
}
