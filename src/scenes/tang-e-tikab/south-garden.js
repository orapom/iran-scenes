// South of the gate: the forked pale paving between road and lawn, and the lawn with its one small flat-roofed building. Outlines from the
// satellite picture; the building's walls, door and windows are inference (a park keeper's or store room of the usual kind).
import { Group } from 'three';
import { Kit, plain } from './kit.js';
import { stone } from './stone-material.js';
import { drape, kerb } from './drape.js';
import { floorY } from './field.js';
import { FORK, HOUSE, GARDEN } from './west-plan.js';
export const meta = {
  id: 'tang-e-tikab/south-garden', name: { fa: 'چمن جنوب سردر و بنای کوچک', en: 'South lawn and its small building' }, kind: 'building', place: 'tang-e-tikab', made: 'code',
  size: { w: 44, d: 67, h: 3.6 }, sources: ['places/tang-e-tikab/NOTES.md#west-and-south'], budget: { tris: 4000 },
};
export function build(ctx) {
  const g = new Group(), s = new Kit(), k = new Kit(), Y = (x, z) => floorY(x, z) + 0.04;
  s.of(5).color('#efdfc4'); drape(s, FORK, Y, 3, 0.15); kerb(k, [GARDEN[9], GARDEN[10], GARDEN[11]], floorY, { plain: true }); kerb(k, [FORK[8], FORK[7], FORK[6], FORK[5]], floorY, { plain: true });
  const { x, z, w, d, h, turn } = HOUSE, y = floorY(x, z); s.at(x, y, z, turn).of(0).color('#ffffff').box(0, 0.1, 0, w + 0.24, 1.0, d + 0.24); s.of(5).color('#efe4cb');
  // walls round a door and three windows
  const T = 0.22, wall = (L, D, turn2, ox, oz, holes) => { const c = Math.cos(turn2), n = Math.sin(turn2), B = (a, b, lo, hi) => { if (b - a > 0.01 && hi - lo > 0.01) s.box(ox + (a + b) / 2 * c, (lo + hi) / 2, oz - (a + b) / 2 * n, b - a, hi - lo, D, turn2); }; let p = -L / 2; for (const [a, b, lo, hi] of holes) { B(p, a, 0.55, h); B(a, b, 0.55, lo); B(a, b, hi, h); p = b; } B(p, L / 2, 0.55, h); };
  wall(w, T, 0, 0, d / 2 - T / 2, [[-2.1, -1.1, 0.55, 2.55], [0.5, 1.9, 1.35, 2.35]]); wall(w, T, 0, 0, -d / 2 + T / 2, [[-0.6, 0.6, 1.6, 2.3]]); wall(d, T, Math.PI / 2, w / 2 - T / 2, 0, [[-0.7, 0.7, 1.35, 2.35]]); wall(d, T, Math.PI / 2, -w / 2 + T / 2, 0, []);
  s.color('#c9ccc8').box(0, h + 0.1, 0, w + 0.5, 0.2, d + 0.5); s.color('#e8dcc2'); for (const e of [-1, 1]) { s.box(0, h + 0.3, e * (d / 2 + 0.16), w + 0.5, 0.3, 0.16); s.box(e * (w / 2 + 0.16), h + 0.3, 0, 0.16, 0.3, d + 0.2); }
  k.at(x, y, z, turn).of(0).color('#4f7f86').box(-1.6, 1.55, d / 2 - 0.14, 0.98, 2, 0.05); k.color('#3d656b'); for (const v of [0.95, 2.0]) k.box(-1.6, v + 0.1, d / 2 - 0.1, 0.72, 0.78, 0.03); k.color('#20262a').box(1.2, 1.85, d / 2 - 0.16, 1.4, 1, 0.03); k.box(0, 1.95, -d / 2 + 0.16, 1.2, 0.7, 0.03); k.box(w / 2 - 0.16, 1.85, 0, 0.03, 1, 1.4);
  k.color('#d8d8d2'); for (let i = 0; i <= 7; i++) k.tube([[0.5 + i * 0.2, 1.35, d / 2 - 0.02, 0.011], [0.5 + i * 0.2, 2.35, d / 2 - 0.02, 0.011]], 5); for (let i = 0; i <= 7; i++) k.tube([[w / 2 - 0.02, 1.35, -0.7 + i * 0.2, 0.011], [w / 2 - 0.02, 2.35, -0.7 + i * 0.2, 0.011]], 5); k.of(9).color('#ffdca0').box(-1.6, 2.75, d / 2 + 0.05, 0.16, 0.12, 0.1);
  g.add(s.mesh(stone(ctx), 'south-paving'), k.mesh(plain(ctx), 'south-house')); return g;
}
