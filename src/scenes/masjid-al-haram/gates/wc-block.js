// The entrance blocks of the underground washrooms that stand on the plazas (gates-28): plain white marble boxes 8.5 m high on a
// black plinth, a thin gilt line, square carved screens, doorways in a row. Their number signs are left off.
import { Group } from 'three';
import { Kit, onWall, cells } from './kit.js';
import { WC, OFFICES } from './survey.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/wc-block', name: { fa: 'ورودی سرویس‌های زیرزمینی', en: 'Washroom entrance block' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 23, d: 23, h: 8.5 }, sources: ['places/masjid-al-haram/notes/gates.md#plazas'], budget: { tris: 6000 },
};
export function build(ctx, { at = ctx.M ? [...WC, ...OFFICES] : [[[-11, -11], [11, -11], [11, 11], [-11, 11]]] } = {}) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(), wc = { ...mats, slab: mats.paving }, H = 8.5; G.name = 'wc-blocks';
  for (const p of at) {
    const area = p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), path = area > 0 ? [...p].reverse() : p, o = { closed: true };
    k.sweep('slab', path, [[0, 1.6], [0, H], [-0.5, H], [-0.5, H - 0.6]], { ...o, col: '#efebe2' }); k.sweep('trim', path, [[0.12, 0], [0.12, 1.55], [0, 1.6]], { ...o, col: '#17181a' }); k.sweep('gilt', path, [[0.02, 5.1], [0.02, 5.2]], { ...o, col: '#c9a75a' });
    const n = path.length, B = k.buf('trim'); { const s = path.map(([x, z]) => [x, -z]); k.plate('trim', s, 0, '#dcd8ce'); for (let i = B.p.length / 3 - n; i < B.p.length / 3; i++) { const x = B.p[i * 3], z = -B.p[i * 3 + 1]; B.p[i * 3] = x; B.p[i * 3 + 1] = H - 0.5; B.p[i * 3 + 2] = z; B.n[i * 3 + 1] = 1; B.n[i * 3 + 2] = 0; } }
    for (const c of cells(path, 5, 6, true)) {
      k.at(onWall(c.x, c.z, c.nx, c.nz)); k.box('trim', -0.75, 0.75, 5.7, 7.6, 0, 0.1, '#f4f1ea', 'b'); k.quad('lattice', [-0.6, 5.85, 0.12], [0.6, 5.85, 0.12], [0.6, 7.45, 0.12], [-0.6, 7.45, 0.12]);
      if (c.edge % 2 === 0) { k.quad('trim', [-1.1, 0, 0.14], [1.1, 0, 0.14], [1.1, 2.7, 0.14], [-1.1, 2.7, 0.14], '#0c0d0d'); for (const s of [-1, 1]) k.box('trim', s * 1.2 - 0.12, s * 1.2 + 0.12, 0, 2.9, 0, 0.3, '#efebe2', 'b'); k.box('trim', -1.32, 1.32, 2.7, 3.0, 0, 0.3, '#efebe2', 'b'); k.quad('lamp', [-0.9, 2.55, 0.18], [0.9, 2.55, 0.18], [0.9, 2.65, 0.18], [-0.9, 2.65, 0.18]); }
      k.at(null);
    }
  }
  return hookNight(k.into(G, wc, { name: 'wc' }), ctx);
}
