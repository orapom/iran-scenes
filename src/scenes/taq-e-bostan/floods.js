// The flood lamps on the bench's lip and on the iwans' floors: small tilted boxes on yokes, their glass alight at night.
import { Group, MeshBasicMaterial, MeshStandardMaterial, Color, Mesh, BoxGeometry, PlaneGeometry } from 'three';
import { SITE, YB, benchY } from './site.js';
export const meta = {
  id: 'taq-e-bostan/floods', name: { fa: 'نورافکن‌ها', en: 'Flood lamps' }, kind: 'prop', place: 'taq-e-bostan', made: 'code',
  size: { w: 32, d: 5, h: 0.5 }, sources: ['refs wm-09, itto-taqe-bostan-kermanshah'], budget: { tris: 400 },
};
export function build() {
  const g = new Group(), S = SITE.small, body = new MeshStandardMaterial({ color: 0x6f746f, roughness: 0.6, metalness: 0.4 }), warm = new Color(1, 0.62, 0.24), cool = new Color(0.8, 1, 0.92), glass = [];
  const at = [[-5.2, 1.9, 0], [-3.4, 1.75, 0], [-1.1, 1.8, 0], [1.3, 1.75, 0], [8.6, S.z + 0.6, 0], [10.2, S.z + 0.7, 0], [11.9, S.z + 0.6, 0], [24.6, 2.9, 1], [27.6, 2.9, 1]];
  for (const [x, z, c] of at) {
    const b = new Mesh(new BoxGeometry(0.42, 0.3, 0.17), body), m = new MeshBasicMaterial(), p = new Mesh(new PlaneGeometry(0.36, 0.24), m); p.position.z = -0.09; p.rotation.y = Math.PI; b.add(p);
    b.position.set(x, (c ? 0.1 : Math.max(YB, benchY(x))) + 0.24, z); b.rotation.x = 0.7; b.castShadow = true; const y = new Mesh(new BoxGeometry(0.5, 0.05, 0.2), body); y.position.set(x, b.position.y - 0.2, z); g.add(b, y); glass.push([m, c ? cool : warm]);
  }
  const off = new Color(0.2, 0.22, 0.22); g.userData.applyColors = (col, n) => { for (const [m, c] of glass) m.color.copy(off).lerp(c, n); }; return g;
}
