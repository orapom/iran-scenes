// What stands on the plazas' edge, to the surveyed outlines and heights: the clock-tower complex's base where it meets the
// plaza on the south (gates-15: a rose-stone front of arcades and paired windows, a dark portal with a tall pointed arch), its
// four near towers, and the hotels west and south. Plain, unnamed. The clock tower itself is city.js's.
import { Group } from 'three';
import { Kit, onWall, cells, arch, voussoirs } from './kit.js';
import { BUILDINGS } from './survey.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/edge-buildings', name: { fa: 'ساختمان‌های کنار میدان', en: 'Buildings on the plazas' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 730, d: 610, h: 279 }, sources: ['places/masjid-al-haram/notes/gates.md#edge'], budget: { tris: 40000 },
};
const TONE = { 958867184: '#cfab8e', 958867189: '#c9a184', 457669754: '#c9a98f', 457669755: '#c9a98f', 457669758: '#c4a288', 457669759: '#c4a288', 210564288: '#cbb698', 210564287: '#cbb698', 142133165: '#c3bba9' };

export function build(ctx) {
  const mats = gateMaterials(ctx), G = new Group(), k = new Kit(), arcs = []; G.name = 'edge-buildings';
  for (const [id, y0, y1, p] of BUILDINGS) {
    const area = p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), path = area > 0 ? [...p].reverse() : p, o = { closed: true }, c = TONE[id] || '#d6c8b0', base = y0 ? y0 : 9.6;
    k.sweep('hotel', path, [[0, base], [0, y1]], { ...o, col: c }); k.sweep('trim', path, [[0, y1 - 1], [0.9, y1 - 0.4], [0.9, y1 + 0.2], [0, y1 + 0.3], [0, y1 + 1.2], [-0.6, y1 + 1.2], [-0.6, y1]], { ...o, col: '#d9cbb3' });
    if (!y0) { k.sweep('trim', path, [[0, 0], [0, base]], { ...o, col: '#a98a70' }); k.sweep('trim', path, [[0, base - 0.5], [0.6, base - 0.2], [0.6, base + 0.4], [0, base + 0.6]], { ...o, col: '#e0d2ba' });
      for (const q of cells(path, 6.6, 5, true)) arcs.push(onWall(q.x, q.z, q.nx, q.nz, q.w / 6.6)); }
    if (y1 > 45) for (let y = base + 27.2; y < y1 - 14; y += 27.2) k.sweep('trim', path, [[0, y - 0.3], [0.5, y], [0.5, y + 0.5], [0, y + 0.6]], { ...o, col: '#dccdb4' });
    const n = path.length, B = k.buf('trim'); k.plate('trim', path.map(([x, z]) => [x, -z]), 0, '#cfc6b6'); for (let i = B.p.length / 3 - n; i < B.p.length / 3; i++) { const x = B.p[i * 3], z = -B.p[i * 3 + 1]; B.p[i * 3] = x; B.p[i * 3 + 1] = y1; B.p[i * 3 + 2] = z; B.n[i * 3 + 1] = 1; B.n[i * 3 + 2] = 0; }
  }
  const a = new Kit(); a.plate('grille', arch(3.9, 0, 5.2, 7.6, 7), 0.05); voussoirs(a, 'trim', 3.9, 5.2, 7.6, 0.55, 0, 0.35, ['#ead9bf', '#b98d6f'], 9, 0, 0); a.into(G, mats, { list: arcs, name: 'shop-arch', shadow: false });
  // the dark portal in the middle of the base's front on the plaza
  const front = BUILDINGS.find((b) => b[0] === 958867184)[3]; let best = null;
  front.forEach((p, i) => { const q = front[(i + 1) % front.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, d = Math.hypot(mx + 235, mz - 195) - L * 0.3; if (!best || d < best.d) best = { d, mx, mz, nx: mx + 235 === 0 ? 0 : -(mx + 295), L, tx: (q[0] - p[0]) / L, tz: (q[1] - p[1]) / L }; });
  { let nx = -best.tz, nz = best.tx; if (nx * (best.mx + 295) + nz * (best.mz - 300) < 0) { nx = -nx; nz = -nz; }
    k.at(onWall(best.mx, best.mz, nx, nz)); k.box('trim', -11, 11, 0, 46, 0, 2.2, '#39403f', 'bd'); k.box('trim', -11.6, 11.6, 46, 48, 0, 3, '#b99b62', 'b'); for (const s of [-1, 1]) k.box('trim', s * 9.6 - 1, s * 9.6 + 1, 0, 46, 0, 2.9, '#4d5553', 'bd');
    k.plate('grille', arch(8.4, 0, 14, 20, 9), 2.3); voussoirs(k, 'trim', 8.4, 14, 20, 1.1, 2.2, 0.6, ['#b99b62', '#39403f'], 13, 0, 0); for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) k.plate('grille', arch(1.9, 23 + j * 5.6, 25.8 + j * 5.6, 27 + j * 5.6, 4).map(([u, y]) => [u + i * 3.1, y]), 2.26); k.at(null); }
  k.into(G, mats, { name: 'edge' }); return hookNight(G, ctx);
}
