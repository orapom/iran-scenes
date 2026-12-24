// What the visitors' way puts on the Great Stairway today beside the planks of its flights: decks of boards on the three landings and on to the gate, green panes along the top landing's edge and round the niche,
// two low glass cases and two boards on the bottom landing. Places and sizes read off the base's picture from straight above (refs official/tour-air/02-down, ±0.3 m), looks after it, tour-ground/stair-top-full and
// base-gallery/entrance-staircase. The kiosk north of the way stands as the picture all round shows it (tour-air/02-round, ±1 m).
import { Mesh } from 'three';
import { SB } from './tachara-geo.js';
import { ST } from './frame.js';
import { gateGroundMaterial } from './gate-ground.js';
import { litMaterial } from './stone.js';
import { Pipes, panes, greenGlass } from './pipework.js';

export function stairToday(site, near, shadowy) {
  const deck = gateGroundMaterial('deck'), add = (g, o, n) => { o.name = n; g.add(shadowy(o)); return o; };
  // boards laid across x lie as built; those that run along x are built turned by a quarter
  const across = (x0, x1, z0, z1, y, h = 0.07) => { const b = new SB(); b.box(x0, x1, y, y + h, z0, z1, { skip: '-y' }); return new Mesh(b.build(), deck); };
  const along = (x0, x1, z0, z1, y, h = 0.07) => { const b = new SB(); b.box(-z1, -z0, y, y + h, x0, x1, { skip: '-y' }); const m = new Mesh(b.build(), deck); m.rotation.y = Math.PI / 2; return m; };
  add(site, along(0.95, 8.3, -11.4, 11.4, 0), 'great-stairway-deck'); add(site, across(8.3, 11.9, -11.3, 11.6, 0.002), 'great-stairway-deck-2'); add(site, across(11.9, 21.4, -3.8, 3.1, 0.004), 'great-stairway-deck-3');
  add(near, along(-7.35, -0.75, -6.25, 6.25, ST.yBottom, 0.06), 'great-stairway-deck-4');
  for (const s of [-1, 1]) add(near, along(-6.5, 7.2, s > 0 ? 30.1 : -36.2, s > 0 ? 36.2 : -30.1, ST.yMid, 0.06), 'great-stairway-deck-5');
  // panes: eight along the top landing, more round the niche's edge; slim posts with a prop behind each
  const steel = new Pipes(), g = [], run = (P) => { for (let k = 1; k < P.length; k++) { const [a, b] = [P[k - 1], P[k]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 2.85)), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; g.push([a[0], a[1], b[0], b[1], 0.12, 1.22]);
    for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; steel.rod([x + nx * 0.05, 0, z + nz * 0.05], [x + nx * 0.05, 1.18, z + nz * 0.05], 0.025); steel.rod([x + nx * 0.05, 0.75, z + nz * 0.05], [x + nx * 0.62, 0.03, z + nz * 0.62], 0.016, 5); for (const y of [0.32, 1.0]) steel.rod([x - nx * 0.03, y, z - nz * 0.03], [x + nx * 0.06, y, z + nz * 0.06], 0.02, 5); } } };
  run([[0.6, -12.1], [0.6, 11.6]]); run([[-7.2, -37.25], [8.15, -37.25], [8.15, -12.4]]); run([[8.15, 12.4], [8.15, 37.25], [-7.2, 37.25]]); run([[8.3, -12.3], [11.6, -12.3], [15.5, -16.5]]);
  const pg = new Mesh(panes(g, { len: 2.85 }), greenGlass()); pg.name = 'great-stairway-glass'; pg.renderOrder = 2; site.add(pg);
  add(site, steel.mesh(litMaterial({ color: 0x9da19f, roughness: 0.4, metalness: 0.55 }), 'great-stairway-steel'), 'great-stairway-steel');
  // the bottom landing: two low cases under sloping glass before the wall, a board on either side
  const c = new Pipes(), y = ST.yBottom + 0.06, cg = []; for (const z of [-0.9, 1.25]) { c.box(-0.62, y + 0.32, z, 0.72, 0.62, 2.05); cg.push(z); } add(near, c.mesh(litMaterial({ color: 0xbfc3b4, roughness: 0.7 }), 'great-stairway-cases'), 'great-stairway-cases');
  const lid = new Pipes(); for (const z of cg) lid.box(-0.64, y + 0.66, z, 0.7, 0.03, 2.0); add(near, lid.mesh(litMaterial({ color: 0x6f8f7f, roughness: 0.15, metalness: 0.2 }), 'great-stairway-lids'), 'great-stairway-lids');
  const bd = new Pipes(); for (const z of [-3.3, 3.2]) { bd.box(-0.45, y + 1.0, z, 0.06, 1.9, 0.5); } add(near, bd.mesh(litMaterial({ color: 0x47584f, roughness: 0.6 }), 'great-stairway-boards'), 'great-stairway-boards');
  // the kiosk on the terrace: an oak counter with a bevelled corner under a curved white canopy
  const w = new SB(), cv = new SB(), K = [14.6, -19.6], A = 0.35, T = (s, h, d) => [K[0] + s * Math.cos(A) - d * Math.sin(A), h, K[1] + s * Math.sin(A) + d * Math.cos(A)]; w.at(T); cv.at(T);
  w.box(-1.2, 0.9, 0.05, 0.98, 0.75, 1.15, {}); w.q([0.9, 0.05, 1.15], [1.35, 0.05, 0.7], [1.35, 0.98, 0.7], [0.9, 0.98, 1.15], [1, 0, 1]); w.box(1.05, 1.35, 0.05, 0.98, -0.9, 0.7, {}); w.box(-1.3, 1.45, 0.98, 1.03, 0.55, 1.2, {}); w.box(0.95, 1.45, 0.985, 1.032, -0.95, 0.6, {});
  cv.box(-1.35, -1.28, 0.05, 2.3, -1.2, 1.1, {}); cv.box(-1.35, 1.3, 0.05, 2.3, -1.25, -1.18, {}); cv.grid((s, t) => [-1.4 + 3.0 * s, 2.35 + 0.42 * Math.sin(Math.PI * (0.15 + 0.7 * t)), -1.35 + 2.8 * t], 2, 10, [0, 1, 0]); cv.grid((s, t) => [-1.4 + 3.0 * s, 2.32 + 0.42 * Math.sin(Math.PI * (0.15 + 0.7 * t)), -1.35 + 2.8 * t], 2, 10, [0, -1, 0]); for (const d of [-1.35, 1.45]) cv.box(-1.4, 1.6, 2.36, 2.53, d - 0.02, d + 0.02, {});
  add(site, new Mesh(w.build(), litMaterial({ color: 0xa8713c, roughness: 0.6 })), 'great-stairway-kiosk'); add(site, new Mesh(cv.build(), litMaterial({ color: 0xdcd8cc, roughness: 0.8 })), 'great-stairway-kiosk-canopy');
}
export const meta = {
  id: 'persepolis-site/stair-today', name: { fa: 'تخته‌پوش و شیشه‌های پلکان بزرگ', en: 'The Great Stairway\'s decks and panes' }, kind: 'prop', place: 'persepolis-site', made: 'code',
  size: { w: 29, d: 75, h: 14 }, sources: ['places/persepolis-site/NOTES.md#from-the-official-sources'], budget: { tris: 12000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); stairToday(g, g, (o) => { o.castShadow = o.receiveShadow = true; return o; }); return g; }
