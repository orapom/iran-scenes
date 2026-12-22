// The upper hall's doors (white-palace-048, 100, 126, 170, 240): two leaves in deep teal, each a ladder of white-edged fields, two more fields in the
// overdoor; white on their other face, as they show when they stand open.
import { wallAt } from '../../geo.js';
import { Room } from '../soup.js';
import { roomEnv, roomMaterials } from '../light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-teal-door', name: { fa: 'درهای سبزآبی سرسرای دوم', en: 'White Palace: teal doors of the upper hall' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 1.98, d: 0.3, h: 3.54 },
  sources: ['places/saadabad-palace/refs/white-palace (048, 100, 126, 170, 240)'], budget: { tris: 1400 },
};
const TEAL = 0x1d4a50, FIELD = 0x245860, EDGE = 0xd9d8cc, WHITE = 0xd3d1c6;
// one white-edged field
const field = (s, at, u0, u1, v0, v1, d) => { const w = 0.022; s.paint(FIELD); s.pane(at, u0, u1, v0, v1, d + 0.004); s.paint(EDGE); s.slab(at, u0, u1, v0, v0 + w, d, d + 0.014); s.slab(at, u0, u1, v1 - w, v1, d, d + 0.014); s.slab(at, u0, u0 + w, v0 + w, v1 - w, d, d + 0.014); s.slab(at, u1 - w, u1, v0 + w, v1 - w, d, d + 0.014); };
// the teal face of a leaf w x h, `n` fields high
export const face = (s, at, u0, w, h, n = 5, d = 0) => { s.paint(TEAL); s.pane(at, u0, u0 + w, 0.01, h, d); const q = (h - 0.12) / n; for (let i = 0; i < n; i++) field(s, at, u0 + 0.12, u0 + w - 0.12, 0.09 + i * q + 0.055, 0.09 + (i + 1) * q - 0.055, d); };
// frame and overdoor of an opening w x h in the room's wall: at(u, v, d), u = 0 its middle; `closed`: which leaves are shut (0 left, 1 right); deep: the reveal
export function tealDoor(s, l, at, w, h, { over = 0.52, closed = [0, 1], deep = 0.12, leaves = 2, n = 5, frame = true } = {}) {
  const a = w / 2, T = over ? h - over : h, D = -deep; s.paint(EDGE); if (frame) for (const k of [-1, 1]) { s.slab(at, Math.min(k * a, k * (a + 0.035)), Math.max(k * a, k * (a + 0.035)), 0, h + 0.035, -0.01, 0.035); s.slab(at, Math.min(k * (a + 0.13), k * (a + 0.165)), Math.max(k * (a + 0.13), k * (a + 0.165)), 0, h + 0.165, -0.01, 0.045); }
  if (frame) { s.slab(at, -a, a, h, h + 0.035, -0.01, 0.035); s.slab(at, -a - 0.165, a + 0.165, h + 0.13, h + 0.165, -0.01, 0.045); }
  s.paint(WHITE); s.ao = 0.85; for (const k of [-1, 1]) s.quad(at(k * a, 0, k > 0 ? 0 : D), at(k * a, 0, k > 0 ? D : 0), at(k * a, h, k > 0 ? D : 0), at(k * a, h, k > 0 ? 0 : D)); s.quad(at(-a, h, D), at(a, h, D), at(a, h, 0), at(-a, h, 0)); s.ao = 1;
  if (over) { s.paint(TEAL); s.slab(at, -a, a, T, h, D - 0.05, D); for (let i = 0; i < leaves; i++) field(s, at, -a + (i * w) / leaves + 0.1, -a + ((i + 1) * w) / leaves - 0.1, T + 0.1, h - 0.09, D); s.paint(TEAL); s.slab(at, -a, a, T - 0.01, T + 0.04, D, D + 0.03); }
  const q = w / leaves; for (const i of closed) { face(s, at, -a + i * q + 0.004, q - 0.008, T - 0.02, n, D); s.paint(0x10282c); s.slab(at, -a + i * q - 0.004, -a + i * q + 0.004, 0, T, D - 0.01, D + 0.001); } if (closed.length === leaves) { l.paint(0xa98438); l.slab(at, 0.03, 0.055, 1.02, 1.17, D, D + 0.055); l.slab(at, 0.03, 0.15, 1.085, 1.105, D + 0.05, D + 0.07); }
}
// a leaf standing open: hinge at the origin of a frame turned with Room.at, running along +x; white: the side of its white face (+1: +z), teal on the other
export function openLeaf(s, w, h, n = 5, white = 1) { const at = (u, v, d) => (white > 0 ? [u, v, d + 0.022] : [w - u, v, -0.022 - d]), back = (u, v, d) => (white > 0 ? [w - u, v, -0.022 - d] : [u, v, d + 0.022]); s.paint(WHITE); s.box(0, 0.01, -0.02, w, h, 0.02); for (const [v0, v1] of [[0.16, 0.7], [0.82, 1.1], [1.22, h - 0.14]]) { s.paint(0xc4c2b6); s.slab(at, 0.11, w - 0.11, v0, v1, 0, 0.008); s.paint(WHITE); s.pane(at, 0.135, w - 0.135, v0 + 0.025, v1 - 0.025, 0.0085); } face(s, back, 0, w, h, n, 0); }
export function build() { const M = roomMaterials(roomEnv({ box: [-2, 0, -0.3, 2, 4, 4], lamps: [[-1.5, 2.2, 1.5, 2.4], [1.5, 2.2, 1.5, 2.4]] })), s = new Room(), l = new Room(); tealDoor(s, l, wallAt([0, 0], [0, 1]), 1.7, 3.4); const g = s.mesh(M.paint, 'door'); g.add(l.mesh(M.gilt, 'handle')); return g; }
