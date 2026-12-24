// Trodden earth with grit, 12 by 12 m with a low kerb on one side, for the part viewer. A scene calls ground(ctx, 'earth', ...) of ../ground.js.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { ground } from '../ground.js';

export const meta = {
  id: 'shared/trodden-earth', name: { fa: 'خاک پاخورده با شن و سنگ‌ریزه', en: 'Trodden earth with grit' },
  kind: 'terrain', place: 'shared', made: 'code',
  size: { w: 12, d: 12, h: 0.3 },
  sources: ['src/lib/ground/README.md', 'src/lib/ground/SOURCES.md'],
  budget: { tris: 560000 }, show: false,
};
export function build(ctx) {
  const G = new Group(), g = ground(ctx, 'earth', { area: [[-6, -6], [6, -6], [6, 6], [-6, 6]], walls: [[[-6, -5.7], [6, -5.7]]], paths: [{ line: [[-7, 3], [0, 0], [7, -1]], w: 1.6 }], grow: [{ line: [[-5, -4], [3, -4.6]], w: 1.4, k: 0.9 }] });
  const k = new Mesh(new BoxGeometry(12, 0.3, 0.3), new MeshStandardMaterial({ color: 0xb9ab92, roughness: 0.95 })); k.position.set(0, 0.15, -5.85); k.castShadow = k.receiveShadow = true;
  G.add(g, k); G.userData.update = g.userData.update; return G;
}
