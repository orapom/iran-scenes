// The resting room's doors (white-palace-087, 156, 164, 173): two cream leaves of three gilt-lined panels, an overdoor of two more, set back in the wall.
import { wallAt } from '../../geo.js';
import { Room } from '../soup.js';
import { roomEnv, roomMaterials } from '../light.js';
import { field } from '../room-shell.js';

export const meta = {
  id: 'saadabad-palace/white-palace-gilt-door', name: { fa: 'در کرم و طلایی', en: 'White Palace: cream and gilt door' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 1.76, d: 0.35, h: 3.5 },
  sources: ['places/saadabad-palace/refs/white-palace (087, 156, 164, 173)'], budget: { tris: 900 },
};
const CREAM = 0xd8d2bb;
// closed, in an opening w x h whose middle is u = 0; back: how deep it stands in the wall
export function giltDoor(s, l, at, w, h, back = 0.3, { line = 0xc79a3e } = {}) {
  const a = w / 2, T = h - 0.72, d = -back; s.paint(CREAM); s.pane(at, -a, a, 0, h, d + 0.001); s.slab(at, -a, a, T, T + 0.07, d, d + 0.03);
  for (const k of [-1, 1]) { const u0 = k < 0 ? -a + 0.07 : 0.07, u1 = k < 0 ? -0.07 : a - 0.07; for (const [v0, v1] of [[0.16, 0.72], [0.84, T - 0.09], [T + 0.13, h - 0.08]]) field(s, l, at, u0, u1, v0, v1, { line, hex: CREAM, d: 0.016, d0: d + 0.002 }); }
  s.paint(0x6d6650); s.slab(at, -0.004, 0.004, 0, T, d, d + 0.004); l.paint(0xb48a3a); l.slab(at, 0.02, 0.045, 0.98, 1.15, d, d + 0.03); l.slab(at, 0.02, 0.13, 1.05, 1.07, d + 0.045, d + 0.06); l.slab(at, 0.025, 0.04, 1.045, 1.075, d, d + 0.05);
  if (back) { s.paint(0xcdc6ae); s.ao = 0.82; for (const k of [-1, 1]) s.quad(at(k * a, 0, k > 0 ? 0 : d), at(k * a, 0, k > 0 ? d : 0), at(k * a, h, k > 0 ? d : 0), at(k * a, h, k > 0 ? 0 : d)); s.quad(at(-a, h, d), at(a, h, d), at(a, h, 0), at(-a, h, 0)); s.ao = 1; }
}
export function build() { const M = roomMaterials(roomEnv({ box: [-2, 0, -0.4, 2, 4, 4], lamps: [[-1.5, 2.2, 1.5, 2.4], [1.5, 2.2, 1.5, 2.4]] })), s = new Room(), l = new Room(); giltDoor(s, l, wallAt([0, 0], [0, 1]), 1.76, 3.5); const g = s.mesh(M.paint, 'door'); g.add(l.mesh(M.gilt, 'lines')); return g; }
