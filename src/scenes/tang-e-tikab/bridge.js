// The footbridge over the walk: a concrete deck between dark brown wooden rails braced with crossed sticks.
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { BRIDGE } from './site.js';

export const meta = {
  id: 'tang-e-tikab/bridge', name: { fa: 'پل پیاده', en: 'Footbridge' }, kind: 'building-part', place: 'tang-e-tikab', made: 'code',
  size: { w: 8.8, d: 10.1, h: 1.3 }, sources: ['places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 3000 },
};
export function build(ctx) {
  const k = new Kit(), B = BRIDGE, L = B.l, W = B.w; k.at(B.x, B.y, B.z, B.turn);
  const f = new Kit(); f.at(B.x, B.y, B.z, B.turn).of(2).color('#a59b87').box(0, -0.12, 0, W, 0.24, L);
  k.of(1).color('#2e2018');
  for (const s of [-1, 1]) {
    const x = s * (W / 2 - 0.08), z0 = -L / 2 + 1.3, z1 = L / 2 - 1.3; k.tube([[x, 0.95, z0, 0.05], [x, 1.0, 0, 0.055], [x, 0.95, z1, 0.05]], 7); k.tube([[x, 0.16, z0, 0.04], [x, 0.16, z1, 0.04]], 6);
    k.tube([[x, 0.95, z0, 0.045], [x, 0.05, -L / 2 + 0.2, 0.045]], 6); k.tube([[x, 0.95, z1, 0.045], [x, 0.05, L / 2 - 0.2, 0.045]], 6);
    const n = 6; for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; k.tube([[x, 0, z, 0.045], [x, 1.02, z, 0.045]], 6); if (i < n) { const d = (z1 - z0) / n; k.tube([[x, 0.2, z, 0.03], [x, 0.92, z + d * 0.93, 0.026]], 5); k.tube([[x, 0.9, z + d * 0.1, 0.026], [x, 0.2, z + d, 0.03]], 5); } }
  }
  const g = new Group(); g.add(f.mesh(plain(ctx), 'deck'), k.mesh(plain(ctx), 'bridge')); return g;
}
