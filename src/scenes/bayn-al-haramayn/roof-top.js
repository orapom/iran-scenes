// What lies on the flat roofs of both shrines as the aerial photo ho49 shows it: rings of low cooling units and ducts that follow the outer
// wall, a parapet round the court roof and, at the Husayn shrine, rows of low skylight boxes between the white domes, square to the building.
// The kinds and the arrangement are seen; the single places, counts and sizes are assumed.
import { BoxGeometry, Group, InstancedMesh, MeshStandardMaterial, Object3D } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { onNight } from './night.js';
import { ABBAS, HUSAYN, HUSAYN_DOME } from './plan.js';
import { frame, inset } from './wall-line.js';
import { BLK, toLocal } from './husayn-inside/plan.js';

export const meta = {
  id: 'bayn-al-haramayn/roof-top', name: { fa: 'بام دو حرم', en: 'Roofs of the two shrines' },
  kind: 'building-part', place: 'bayn-al-haramayn', made: 'code', size: { w: 156, d: 168, h: 2 }, sources: ['refs ho49, ho58'], budget: { tris: 12000 },
};

const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export function build() {
  const g = new Group(), o = new Object3D(); g.name = 'roof-top';
  const pale = new MeshStandardMaterial({ color: '#d8d0bf', roughness: 0.85 }), steel = new MeshStandardMaterial({ color: '#a9a9a4', roughness: 0.6 }), pane = new MeshStandardMaterial({ color: '#8ea3a8', roughness: 0.25, metalness: 0.2 });
  onNight('roof-top', (k) => { for (const m of [pale, steel, pane]) m.emissive.copy(m.color).multiplyScalar(0.16 * k); });      // the lamps' glow over the roof edge
  const inst = (geo, mat, list, name) => { if (!list.length) return; const m = new InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, ry, sx = 1, sz = 1], i) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.set(sx, 1, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.name = name; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; g.add(m); };
  const units = [], ducts = [], wall = [], boxes = [];
  for (const [S, turn] of [[HUSAYN, -0.218], [ABBAS, -0.218]]) {
    for (const [d, step, list] of [[6, 6.5, units], [11, 9, ducts]]) {
      const p = inset(S.p, () => d); let left = 0; for (let i = 0; i < p.length; i++) { const f = frame(p[i], p[(i + 1) % p.length]); for (let t = left; t < f.w; t += step) { const k = t / f.w - 0.5, x = f.x + Math.cos(f.ry) * k * f.w, z = f.z - Math.sin(f.ry) * k * f.w; if (!inside(S.court.p, x, z)) list.push([x, S.wallH, z, f.ry, 0.8 + 0.4 * ((x * 7.3) % 1 + 1) % 1]); } left = left > f.w ? left - f.w : (step - ((f.w - left) % step)) % step; }
    }
    S.court.p.forEach((a, i) => { const f = frame(a, S.court.p[(i + 1) % S.court.p.length]); wall.push([f.x, S.court.roofH, f.z, f.ry, f.w]); });
    if (S === HUSAYN) { const c = Math.cos(turn), s = Math.sin(turn), [cx, cz] = HUSAYN_DOME.c; for (let i = -6; i <= 6; i++) for (let j = -7; j <= 7; j++) { const u = i * 7.4, v = j * 6.6 + 4, x = cx + u * c + v * s, z = cz - u * s + v * c; { const [a, b] = toLocal(x, z); if (a > BLK.u0 - 3.4 && a < BLK.u1 + 3.4 && b > BLK.v0 - 2.6 && b < BLK.v1 + 2.6) continue; } if (Math.hypot(u, v) < 13 || (Math.abs(u) < 17 && v > 0 && v < 28)) continue; if (![[-3, -3], [3, 3], [-3, 3], [3, -3]].every(([a, b]) => inside(S.court.p, x + a, z + b))) continue; if (S.domes.some((q) => Math.hypot(q.c[0] - x, q.c[1] - z) < q.r + 3)) continue; if (S.minarets.some((q) => Math.hypot(q.c[0] - x, q.c[1] - z) < 5)) continue; boxes.push([x, S.court.roofH, z, turn]); } }
  }
  const b = (w, h, d, x, y, z) => new BoxGeometry(w, h, d).translate(x, y, z);
  inst(mergeGeometries([b(2.2, 0.6, 1.3, 0, 0.35, 0), b(0.9, 0.1, 0.9, -0.5, 0.68, 0)]), steel, units, 'units'); inst(b(6, 0.4, 0.7, 0, 0.25, 0), pale, ducts, 'ducts'); inst(b(1, 0.7, 0.25, 0, 0.35, 0), pale, wall, 'parapets');
  inst(b(5.2, 0.7, 3.4, 0, 0.35, 0), pale, boxes, 'skylight-curbs'); inst(b(4.6, 0.12, 2.8, 0, 0.74, 0), pane, boxes, 'skylights');
  return g;
}
