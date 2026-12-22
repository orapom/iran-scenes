// The painted joinery of the ground floor's middle, all of one design (white-palace-014, 022, 085, 092, 208, 212): tall
// two-leaf doors in blue frames with pale green panels edged in yellow, a panelled overdoor, a white moulded casing in a
// deep reveal; the pilaster strips with their white and yellow edges; the green wall panels in blue and white bands.
import { wallAt } from '../geo.js';
import { Room } from './soup.js';
import { roomEnv, roomMaterials } from './light.js';

export const meta = {
  id: 'saadabad-palace/white-palace-joinery', name: { fa: 'درها و قاب‌بندی‌های رنگی', en: 'White Palace: painted doors and panelling' },
  kind: 'building-part', place: 'saadabad-palace', made: 'code', size: { w: 2.1, d: 0.3, h: 3.42 },
  sources: ['places/saadabad-palace/refs/white-palace (014, 022, 085, 092, 208, 212)', 'places/saadabad-palace/NOTES.md#white-palace-rooms'], budget: { tris: 1200 },
};
export const C = { wall: 0xaab3b8, white: 0xe9e8e2, green: 0xb2bba5, blue: 0x93a1a9, yellow: 0xdcd096, vgreen: 0xb8c2a0, base: 0xc4ccc6, door: 0xadb79e };
// a panel with its edge: a proud white (or other) moulding, a thin yellow line inside
export function panel(s, at, u0, u1, v0, v1, d, { edge = C.yellow, fill = C.door, w = 0.035, line = true } = {}) {
  s.paint(fill); s.pane(at, u0, u1, v0, v1, d); if (!line) return;
  s.paint(edge); const e = 0.016; for (const [a, b, c, f] of [[u0, u1, v0, v0 + w], [u0, u1, v1 - w, v1], [u0, u0 + w, v0 + w, v1 - w], [u1 - w, u1, v0 + w, v1 - w]]) s.slab(at, a, b, c, f, d, d + e);
}
// a frame of bars round a field
export function frame(s, at, u0, u1, v0, v1, w, d0, d1, hex, foot = false) { s.paint(hex); s.slab(at, u0, u0 + w, v0, v1 - w, d0, d1); s.slab(at, u1 - w, u1, v0, v1 - w, d0, d1); s.slab(at, u0, u1, v1 - w, v1, d0, d1); if (foot) s.slab(at, u0 + w, u1 - w, v0, v0 + w, d0, d1); }
// a door seen from the room: at = wallAt(centre on the wall's face, normal into the room); w x h the clear opening
export function door(s, at, w, h, { leaves = 2, depth = 0.24, over = 0.5, glazed = null, oval = false, open = [] } = {}) {   // open: the leaves standing open, left out here
  const a = w / 2, T = h - over; frame(s, at, -a - 0.14, a + 0.14, 0, h + 0.14, 0.14, -0.01, 0.045, C.white); s.slab(at, -a - 0.17, a + 0.17, h + 0.12, h + 0.17, 0, 0.07);
  s.paint(C.green); for (const k of [-1, 1]) s.quad(at(k * a, 0, k > 0 ? 0 : -depth), at(k * a, 0, k > 0 ? -depth : 0), at(k * a, h, k > 0 ? -depth : 0), at(k * a, h, k > 0 ? 0 : -depth)); s.ao = 0.8; s.quad(at(-a, h, -depth), at(a, h, -depth), at(a, h, 0), at(-a, h, 0)); s.ao = 1;
  s.paint(0xb5ab92); s.quad(at(-a, 0.004, 0), at(a, 0.004, 0), at(a, 0.004, -depth), at(-a, 0.004, -depth));   // the marble sill
  const D = -depth; s.paint(C.blue); if (open.length) s.pane(at, -a, a, T, h, D); else s.pane(at, -a, a, 0, h, D);
  // overdoor: two panels
  const n = Math.max(2, leaves === 4 ? 4 : 2), q = w / n; for (let i = 0; i < n; i++) panel(s, at, -a + i * q + 0.09, -a + (i + 1) * q - 0.09, T + 0.1, h - 0.07, D + 0.012, { w: 0.028 });
  s.paint(C.blue); s.slab(at, -a, a, T - 0.02, T + 0.035, D, D + 0.05);
  const l = w / leaves; for (let i = 0; i < leaves; i++) { if (open.includes(i)) continue; const x0 = -a + i * l, x1 = x0 + l, m = 0.105;
    s.paint(C.blue); s.slab(at, x0 + 0.006, x1 - 0.006, 0.02, T - 0.03, D, D + 0.022);
    panel(s, at, x0 + m, x1 - m, 0.16, 0.62, D + 0.028);
    if (glazed) { glazed.pane(at, x0 + m, x1 - m, 0.74, T - 0.13, D + 0.03); frame(s, at, x0 + m - 0.02, x1 - m + 0.02, 0.72, T - 0.11, 0.03, D + 0.02, D + 0.05, C.white, true); }
    else panel(s, at, x0 + m, x1 - m, 0.76, T - 0.13, D + 0.028);
    if (oval) { for (let k = 0; k < 24; k++) { const t0 = (k / 24) * 6.2832, t1 = ((k + 1) / 24) * 6.2832, cx = (x0 + x1) / 2, cy = 1.0, P = (t, r) => [cx + Math.cos(t) * (l / 2 - m - 0.01) * r, cy + Math.sin(t) * 0.27 * r]; s.paint(C.yellow); const [A, B, E, F] = [P(t0, 1), P(t1, 1), P(t1, 0.88), P(t0, 0.88)]; s.quad(at(...F, D + 0.05), at(...A, D + 0.05), at(...B, D + 0.05), at(...E, D + 0.05)); } }
  }
  if (open.length) return; s.paint(0xb9a469); s.slab(at, 0.05, 0.075, 1.0, 1.14, D + 0.02, D + 0.075); s.slab(at, 0.05, 0.16, 1.055, 1.08, D + 0.06, D + 0.08);
}
// a wall pilaster strip: a white edge, a yellow line, a green field
export function pilaster(s, at, w, h, base = 0.36) { const a = w / 2; s.paint(C.wall); s.slab(at, -a, a, 0, h, 0, 0.07); s.paint(C.base); s.slab(at, -a - 0.015, a + 0.015, 0, base, 0, 0.095); s.slab(at, -a - 0.015, a + 0.015, base, base + 0.035, 0, 0.08); frame(s, at, -a + 0.05, a - 0.05, base + 0.09, h - 0.1, 0.035, 0.07, 0.09, C.white, true); panel(s, at, -a + 0.085, a - 0.085, base + 0.125, h - 0.135, 0.074, { fill: C.green, w: 0.04 }); }
// the skirting along a wall, broken at the openings `cut` [[u0, u1], ...]
export function skirting(s, at, u0, u1, cut = [], h = 0.36) { let a = u0; s.paint(C.base); for (const [c, d] of [...cut.sort((p, q) => p[0] - q[0]), [u1, u1]]) { if (c - a > 0.02) { s.slab(at, a, c, 0, h, 0, 0.025); s.slab(at, a, c, h, h + 0.03, 0, 0.012); } a = d; } }
// green panelling: rows of fields [v0, v1] over a stretch, split at us; blue bands with a white bead between them
export function panelling(s, at, us, vs, d = 0.012) { for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) { const g = 0.045, [a, b, c, e] = [us[i] + g, us[i + 1] - g, vs[j] + g, vs[j + 1] - g]; if (b - a < 0.05 || e - c < 0.05) continue; frame(s, at, a - 0.022, b + 0.022, c - 0.022, e + 0.022, 0.022, 0, d + 0.012, C.white, true); panel(s, at, a, b, c, e, 0.004, { fill: C.vgreen, w: 0.022 }); } }
export function build() {
  const env = roomEnv({ box: [-2, 0, -0.3, 2, 4, 4], lamps: [[-1.5, 2.2, 1.5, 2.4], [1.5, 2.2, 1.5, 2.4]] }), M = roomMaterials(env), s = new Room(); door(s, wallAt([0, 0], [0, 1]), 1.8, 3.28); return s.mesh(M.paint, 'door');
}
