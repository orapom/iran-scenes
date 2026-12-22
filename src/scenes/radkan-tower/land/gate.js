// The iron gate at the enclosure's north-west corner between two brick piers, its leaves standing ajar, and the two posts at the gap in
// the roadside fence (photo o11; places from the satellite view).
import { Mesh } from 'three';
import { GATE, FOOT_GATE } from './plan.js';
import { Boxes } from './boxes.js';
import { landMaterial } from './shade.js';

export const meta = {
  id: 'radkan-tower/gate', name: { fa: 'دروازهٔ آهنی', en: 'Iron gate' }, kind: 'building-part', place: 'radkan-tower', made: 'code',
  size: { w: 45, d: 8, h: 2.5 }, sources: ['places/radkan-tower/NOTES.md#the-enclosure', 'photo o11'], budget: { tris: 900 },
};
export function build() {
  const B = new Boxes(), [gx, gz] = GATE, a = Math.atan2(-(WALLDX[1]), WALLDX[0]), C = Math.cos(a), S = Math.sin(a), at = (u, v) => [gx + u * C + v * S, gz - u * S + v * C];
  for (const u of [-0.35, 4.0]) { const [x, z] = at(u, 0); B.box(x, -0.1, z, 0.3, 2.2, 0.3, a, 0x9a6f4e); B.box(x, 2.1, z, 0.36, 0.1, 0.36, a, 0x8b8074); }
  for (const [u0, turn] of [[-0.02, 1.15], [3.67, Math.PI - 0.35]]) { // two leaves: frame, bars, a sheet below
    const b = a + turn, dx = Math.cos(b), dz = -Math.sin(b), [x, z] = at(u0, 0), q = (d, y) => [x + dx * d, y, z + dz * d], w = 1.8;
    for (const d of [0.03, w / 2, w]) B.tube(q(d, 0.08), q(d, 2.05), 0.026, 0.026, 0xb9c1c6, 5); for (const y of [0.1, 0.95, 2.05]) B.tube(q(0.03, y), q(w, y), 0.024, 0.024, 0xb9c1c6, 5);
    for (let k = 1; k < 14; k++) B.tube(q(w * k / 14, 0.95), q(w * k / 14, 2.05 + (k % 2) * 0.12), 0.009, 0.009, 0xb9c1c6, 4); const [mx, , mz] = q(w / 2, 0); B.box(mx, 0.12, mz, w / 2, 0.8, 0.008, b, 0x9fb0b8);
  }
  for (const s of [-1, 1]) B.box(FOOT_GATE[0] + s * 2.7, -0.1, FOOT_GATE[1] + s * 1.0, 0.05, 2.05, 0.05, 0.4, 0x6e7780);
  const o = new Mesh(B.geometry(), landMaterial({ key: 'paint', wrap: 0.02 }, { vertexColors: true })); o.name = 'gate'; o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; return o;
}
const WALLDX = [0.99, -0.1];   // the way from the corner along the road
