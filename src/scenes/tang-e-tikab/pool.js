// The round pool of the lower park: a ring wall of squared stone, dark green water, two heaps of rocks and a low jet pipe, the statues of
// water birds on its rocks (statues.js); and the curved basin that catches the waterfall, with the channel between them.
import { Group, Mesh, CircleGeometry } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { water } from './water-material.js';
import { wallLine } from './walls.js';
import { strip } from './plaza.js';
import { POOL, BASIN, CHANNEL, DIVIDERS } from './site.js';
export const meta = {
  id: 'tang-e-tikab/pool', name: { fa: 'حوض گرد و جوی آبشار', en: 'Round pool, basin and channel' }, kind: 'water', place: 'tang-e-tikab', made: 'code',
  size: { w: 21.3, d: 54.3, h: 3.4 }, sources: ['places/tang-e-tikab/NOTES.md#plan', 'places/tang-e-tikab/NOTES.md#built-things'], budget: { tris: 4000 },
};
const arc = (c, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [c.x + Math.cos(a) * r, c.z + Math.sin(a) * r]; });
export function build(ctx) {
  const g = new Group(), k = new Kit();
  wallLine(k, { pts: arc(POOL, POOL.r + 0.25, -1.35, -1.35 + Math.PI * 2, 48), top: () => POOL.y + 0.55, t: 0.5, base: () => POOL.y - 0.6 });
  // the basin's curved wall on its south side; 
  wallLine(k, { pts: arc(BASIN, BASIN.r, 1.62, 1.42 + Math.PI * 2, 44), top: () => BASIN.y + 0.62, t: 0.45, base: () => BASIN.y - 0.8 });
  for (const s of [-1, 1]) wallLine(k, { pts: CHANNEL.map(([x, z, y]) => [x + s * 0.85, z, y]), top: (x, z, y) => y + 0.62, t: 0.4 });
  k.of(5).color('#9a7a58'); strip(k, CHANNEL.map(([x, z, y]) => [x, z, y - 0.02]), 1.4); g.add(k.mesh(stone(ctx), 'pool'));
  const W = water(ctx), disc = (c, r, y) => { const m = new Mesh(new CircleGeometry(r, 40).rotateX(-Math.PI / 2), W); m.position.set(c.x, y, c.z); m.renderOrder = 1; g.add(m); }; disc(POOL, POOL.r - 0.04, POOL.y + 0.22); disc(BASIN, BASIN.r - 0.27, BASIN.y + 0.12);   // to just short of the walls' inner faces
  const w = new Kit(); strip(w, CHANNEL.map(([x, z, y]) => [x, z, y + 0.1]), 1.4); for (let i = 0; i < w.u.length; i += 2) { const s = w.u[i]; w.u[i] = w.u[i + 1]; w.u[i + 1] = -s; } g.add(w.mesh(water(ctx, 'run')));
  // the two low walls that cross the pool, tiled pale turquoise and white, their tops a hand above the water
  const t = new Kit(), [dx, dz] = DIVIDERS.dir; for (const d of DIVIDERS.at) { const h = Math.sqrt((POOL.r - 0.02) ** 2 - d * d), n = Math.round(2 * h / 0.3), s = 2 * h / n; for (let i = 0; i < n; i++) { const e = -h + (i + 0.5) * s; t.color(['#cfe3df', '#a9d0cc', '#e4ebe6', '#bcdad6'][(i * 7 + (i >> 2)) % 4]).box(POOL.x + dx * e - dz * d, POOL.y + 0.02, POOL.z + dz * e + dx * d, s * 0.965, 0.6, 0.34, Math.atan2(-dz, dx)); } t.color('#8d8f88').box(POOL.x - dz * d, POOL.y + 0.01, POOL.z + dx * d, 2 * h, 0.6, 0.325, Math.atan2(-dz, dx)); }
  g.add(t.mesh(plain(ctx), 'pool-dividers')); return g;
}
