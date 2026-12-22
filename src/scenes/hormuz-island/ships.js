// Ships riding at anchor in the strait off the island's south shore, the faint row on the horizon of the photos (x16,
// n17): tankers and carriers of 180-330 m, hull, deckhouse aft, funnel and masts. No names, no markings.
import { BoxGeometry, InstancedMesh, MeshBasicMaterial, Object3D, Color } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'hormuz-island/ships', name: { fa: 'کشتی‌های لنگرانداخته', en: 'Ships at anchor' }, kind: 'prop', place: 'hormuz-island', made: 'code',
  size: { w: 330, d: 50, h: 45 }, sources: ['places/hormuz-island/NOTES.md#ships'], budget: { tris: 1500 },
};
// metres east, north of the red beach; length
export const SHIPS = [[7200, -2600, 250], [9800, -1200, 330], [8800, -4700, 190], [11500, -6900, 300], [5200, -5200, 180], [6100, -9000, 270], [12500, -3100, 230], [1500, -9800, 300], [-4200, -8800, 220]];
export function build() {
  const H = [], box = (w, h, d, x, y) => { const g = new BoxGeometry(w, h, d, w > 0.9 ? 12 : 1, 1, 1).translate(x, y, 0); H.push(g); return g; };
  const hull = box(1, 14, 0.16, 0, 4); { const p = hull.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), up = p.getY(i) > 5; if (x > 0.38) p.setZ(i, p.getZ(i) * Math.max(0.05, 1 - ((x - 0.38) / 0.12) ** 2)); if (x > 0.45) p.setY(i, p.getY(i) + (up ? 3 : 0)); } }
  box(0.09, 20, 0.13, -0.4, 21); box(0.05, 9, 0.05, -0.455, 26); box(0.004, 24, 0.012, 0.4, 22); box(0.006, 14, 0.02, -0.4, 36); box(0.7, 2.4, 0.03, 0.02, 12);
  const g = mergeGeometries(H), m = new InstancedMesh(g, new MeshBasicMaterial({ fog: false }), SHIPS.length), o = new Object3D(), C = ['#7d8b96', '#74838f', '#86888f', '#6f7e8a'].map((h) => new Color(h));
  SHIPS.forEach(([e, n, L], i) => { o.position.set(-n, 0, -e); o.rotation.y = Math.PI / 2 - 0.35 + (i % 3) * 0.22; o.scale.set(L, 1 + L / 900, L); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, C[i % 4]); });
  m.frustumCulled = false; m.userData.applyColors = (haze, night) => m.material.color.set(0xffffff).lerp(haze, 0.25 * (1 - night)).multiplyScalar(1 - 0.94 * night); return m;
}
