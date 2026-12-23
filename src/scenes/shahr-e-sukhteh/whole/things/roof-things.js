// What lies on the roofs of the houses: reed mats with drying corn or fruit, firewood, a jar or two, a ladder. That roofs were used is known from the
// stairs that lead to them (nomination file pp. 31-45); what lies where is ours. Few faces: one mesh a patch of the city (shells.js), the same near and far.
import { Mesh, MeshLambertMaterial } from 'three';
import { Stuff, lin, rnd } from '../mesh.js';
import { Z } from '../heights.js';
export const meta = { id: 'shahr-e-sukhteh/roof-things', name: { fa: 'چیزهای روی بام', en: 'Things on the roofs' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 3.4, d: 1.4, h: 0.6 }, sources: ['places/shahr-e-sukhteh/NOTES.md#from-the-excavation-reports-read-23-dec-2026'], budget: { tris: 400 } };
const REED = lin([216, 194, 146]), WOOD = lin([164, 138, 106]), CROPS = [[176, 132, 66], [70, 38, 20], [92, 80, 36], [150, 108, 56]], CLAY = [lin([202, 178, 138]), lin([182, 137, 106]), lin([158, 140, 112])];
const DRAW = {
  mat(S, x, y, z, t, r) { const a = 0.75 + r() * 0.4, b = 0.5 + r() * 0.25, c = Math.cos(t), s = Math.sin(t), col = CROPS[Math.floor(r() * 4)], e = r(); S.board(x, y + 0.012, z, a * 2, 0.024, b * 2, t, REED, 0.85 + e * 0.25, 0.75); if (e < 0.8) for (const k of e < 0.4 ? [0] : [-0.45, 0.45]) S.lathe(x + k * a * c, y + 0.02, z + k * a * s, e < 0.4 ? [[b * 0.85, 0], [b * 0.6, 0.035], [0.01, 0.05]] : [[b * 0.62, 0], [b * 0.35, 0.1], [0.01, 0.16]], col, 1, { sides: 9, tile: 0.25 }); },
  wood(S, x, y, z, t, r) { const c = Math.cos(t), s = Math.sin(t), n = 5 + Math.floor(r() * 5); for (let i = 0; i < n; i++) { const row = i < n * 0.6 ? 0 : 1, a = (row ? i - n * 0.6 + 0.4 : i) * 0.13 - n * 0.04, L = 0.5 + r() * 0.35, w = (r() - 0.5) * 0.12; S.pole([x - c * L - s * a, y + 0.05 + row * 0.1, z - s * L + c * a], [x + c * L - s * (a + w), y + 0.06 + row * 0.1, z + s * L + c * (a + w)], 0.04 + r() * 0.03, WOOD, 0.75 + r() * 0.4, { sides: 4, cap: 3 }); } },
  jars(S, x, y, z, t, r) { for (let i = 0; i < 1 + Math.floor(r() * 3); i++) { const k = 0.4 + r() * 0.4, u = x + i * 0.62 * Math.cos(t), v = z + i * 0.62 * Math.sin(t); S.lathe(u, y - 0.01, v, [[0.17, 0], [0.34, 0.3], [0.36, 0.5], [0.2, 0.8], [0.17, 0.9], [0.2, 0.96], [0.14, 0.93, [60, 46, 34]], [0.01, 0.8, [40, 30, 22]]].map(([a, b, c]) => [a * k, b * k, c]), CLAY[Math.floor(r() * 3)], 1, { sides: 9, tile: 0.5 }); } },
  ladder(S, x, y, z, t, r) { const c = Math.cos(t), s = Math.sin(t), L = 1.3 + r() * 0.4, at = (u, v) => [x + u * c - v * s, y + 0.05, z + u * s + v * c]; for (const g of [-0.2, 0.2]) S.pole(at(-L, g), at(L, g), 0.032, WOOD, 1, { sides: 4, cap: 3 }); for (let i = 0; i < 7; i++) { const u = (i / 6 - 0.5) * 1.85 * L; S.pole(at(u, -0.27), at(u, 0.27), 0.022, WOOD, 0.9, { sides: 4 }); } },
};
// the list for one house, in its own metres: [kind, x, z, turn, seed]
export function roofThings(T) {
  if (T.known || T.things) return T.things || []; const B = T.B, r = rnd(T.seed * 31 + 9), L = [], up = B.up?.q, free = B.rooms.filter((q) => !q.open && q.box[2] > 2.2 && !(up && q.box[0] < up[2] + 0.6 && q.box[0] > up[0] - 0.6 && q.box[1] < up[3] + 0.6)), st = B.stairs[0];
  for (const q of free) { if (r() > 0.36) continue; const k = r(), kind = k < 0.5 ? 'mat' : k < 0.74 ? 'wood' : k < 0.92 ? 'jars' : 'ladder', room = Math.max(0, q.box[2] / 2 - 1.2), t = q.box[4] + (r() - 0.5) * 0.24, a = (r() * 2 - 1) * room, x = q.box[0] + Math.cos(q.box[4]) * a, z = q.box[1] + Math.sin(q.box[4]) * a; if (st && Math.hypot(st.b[0] - x, st.b[1] - z) < 1.7) continue; L.push([kind, x, z, t, Math.floor(r() * 1e6)]); }
  return T.things = L;
}
export function drawThings(S, T) { for (const [k, x, z, t, s] of roofThings(T)) DRAW[k](S, T.ox + x * T.c + z * T.s, T.base + T.B.H + Z.roof, T.oz - x * T.s + z * T.c, t - T.turn, rnd(s)); }
export function build() { const S = new Stuff(), r = rnd(5); DRAW.mat(S, 0, 0, 0, 0, r); DRAW.wood(S, 1.8, 0, 0, 0.3, r); DRAW.jars(S, -1.8, 0, 0, 0, r); DRAW.ladder(S, 0, 0, 1.2, 0, r); return new Mesh(S.geometry(), new MeshLambertMaterial({ vertexColors: true })); }
