// The museum's side corridors and its way out today, after the base's own round pictures (tour, "Persepolis-Museum": seen, M; read by eye): along both corridors show walls of dark blue cloth from a white foot 0.4 m high to about 2.3 m, white wall
// over them, small lit cases let into them about a metre and a half apart; the stone doorways left free; the way out in the south lined with the same blue and hung with white boards of photographs under a white ceiling. Ours: how many cases, which
// piece lies in which, and exactly where the openings cut between the old rooms run. The boards show grey fields only: no photograph is copied.
import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { SB } from './tachara-geo.js';
import { FINDS } from './museum-finds.js';
import { SMALL } from './museum-small-finds.js';
import { findsLook } from './museum-cases.js';
import { yT } from './treasury-plan.js';
import { lit, casts, hook } from './treasury-stone.js';
import { taPlain } from './tachara-ground.js';

const FOOT = 0.4, TOP = 2.3, D = 0.42, CW = 0.84, C0 = 1.08, C1 = 1.68;   // the cloth's height, the walls' depth, a case's width, foot and top
// the openings cut through the old cross-walls for the visitors' round: [rect]
export const CUTS = [139.9, 162.0].flatMap((x) => [[256.2, 258.1], [273.3, 275.35], [281.45, 283.5]].map(([a, b]) => [x, x + 1.75, a, b]));
// the rooms whose floor is the polished red
export const RED = (q) => q[2] < 284 && q[3] > 248 && ((q[0] > 139 && q[1] < 142.3) || (q[0] > 161 && q[1] < 164.6) || (q[0] < 139.4 && q[1] > 164.2 && q[2] > 283));
const OUT = [139.29, 164.3, 283.35, 285.84];
const PIECES = [['mortars'], ['painted'], ['lionBowl'], ['tablets'], ['redBowl', 'woman'], ['points'], ['pipes'], ['silver'], ['brick', 'paw'], ['twoHandled'], ['blue'], ['jug', 'beaker'], ['dish'], ['bowl', 'redBowl'], ['mortars'], ['points'], ['alabaster'], ['tablets']];
// runs of the show walls: [fixed, from, to, the way they face (+1: +x), cases?]
const B = 254.36, BH = 1.55, A = 263.7, AH = 2.05;
export const RUNS = [[164.2, 248.7, 256.33, -1, 1], [164.25, 258, 273.43, -1, 1], [164.46, 275.19, 281.58, -1, 1], [139.29, 248.85, 256.33, 1, 1], [139.34, 260.7, 273.58, 1, 1], [139.34, 275.14, 281.69, 1, 1],
  [161.44, 258, A - AH, 1, 0], [161.44, A + AH, 273.43, 1, 0], [142.16, 258, A - AH, -1, 0], [142.16, A + AH, 273.58, -1, 0], [161.38, 248.7, B - BH, 1, 0], [142.1, 248.85, B - BH, -1, 0]];
export function museumShow(g) {
  const blue = new SB(), white = new SB(), brass = new SB(), inside = new SB(), board = new SB(), grey = new SB(), lamp = new SB(), ceil = new SB(), panes = [], finds = [], Y = (h) => yT + h; let n = 0;
  const face = (b, s0, s1, y0, y1, d) => b.q([s0, y0, d], [s1, y0, d], [s1, y1, d], [s0, y1, d], [0, 0, 1], 0.5, 0);
  for (const [x, z0, z1, dir, cases] of RUNS) { const map = dir > 0 ? (s, y, d) => [x + d, Y(y), z1 - s] : (s, y, d) => [x - d, Y(y), z0 + s], L = z1 - z0, dep = cases ? D : 0.07; for (const b of [blue, white, brass, inside, board, grey]) b.at(map);
    white.box(0, L, 0, FOOT, 0, dep - 0.02, { skip: '-y' }); blue.box(0, L, TOP - 0.03, TOP, 0, dep, {}); for (const e of [0, L]) blue.q([e, FOOT, 0], [e, FOOT, dep], [e, TOP, dep], [e, TOP, 0], [e ? 1 : -1, 0, 0], 0.5, 0);
    if (!cases) { const k = Math.max(1, Math.round(L / 1.2)); for (let i = 0; i < k; i++) face(blue, i * L / k + 0.004, (i + 1) * L / k - 0.004, FOOT, TOP, dep); face(blue, 0, L, FOOT, TOP, dep - 0.008); if (L > 2.4) { board.box(L / 2 - 0.5, L / 2 + 0.5, 1.05, 1.75, dep, dep + 0.012, {}); for (let i = 0; i < 9; i++) face(grey, L / 2 - 0.42, L / 2 + (i % 4 === 3 ? 0.1 : 0.42), 1.62 - i * 0.055, 1.632 - i * 0.055, dep + 0.014); } continue; }
    const k = Math.max(1, Math.round(L / 1.55)), p = L / k; for (let i = 0; i < k; i++) { const c = (i + 0.5) * p, a = i * p, e = (i + 1) * p, l = c - CW / 2, r = c + CW / 2; face(blue, a, e, FOOT, C0, D); face(blue, a, e, C1, TOP, D); face(blue, a, l, C0, C1, D); face(blue, r, e, C0, C1, D);
      const q = 0.03; face(inside, l, r, C0, C1, q); inside.q([l, C0, q], [r, C0, q], [r, C0, D], [l, C0, D], [0, 1, 0], 0.5, 0); inside.q([l, C1, q], [r, C1, q], [r, C1, D], [l, C1, D], [0, -1, 0], 0.5, 0); for (const [s, o] of [[l, 1], [r, -1]]) inside.q([s, C0, q], [s, C1, q], [s, C1, D], [s, C0, D], [o, 0, 0], 0.5, 0);
      for (const [s0, s1, y0, y1] of [[l - 0.02, r + 0.02, C0 - 0.02, C0], [l - 0.02, r + 0.02, C1, C1 + 0.02], [l - 0.02, l, C0, C1], [r, r + 0.02, C0, C1]]) brass.box(s0, s1, y0, y1, D - 0.01, D + 0.015, {});
      const m = map(c, (C0 + C1) / 2, D + 0.004); panes.push(new BoxGeometry(0.004, C1 - C0, CW).translate(...m)); const S = PIECES[n++ % PIECES.length], at = map(c, C0, 0.21); S.forEach((name, j) => finds.push((SMALL[name] || FINDS[name])().scale(...(FINDS[name] ? [0.82, 0.82, 0.82] : [1, 1, 1])).translate((j - (S.length - 1) / 2) * 0.36, 0.002, 0).rotateY(dir > 0 ? Math.PI / 2 : -Math.PI / 2).translate(...at))); } }
  // the way out: blue cloth, white boards, a white ceiling with its strips of light
  const doorsN = CUTS.filter((q) => q[3] > 283).map((q) => [q[0], q[1]]), doorsS = [[151.17, 152.42]]; for (const [z, dir, doors] of [[OUT[2], 1, doorsN], [OUT[3], -1, doorsS]]) { let a = OUT[0]; const map = dir > 0 ? (s, y, d) => [s, Y(y), z + d] : (s, y, d) => [-s, Y(y), z - d]; for (const b of [blue, white, board, grey]) b.at(map);
    for (const [d0, d1] of [...doors, [OUT[1], 999]]) { const e = d0 - (d0 === OUT[1] ? 0 : 0.12), [s0, s1] = dir > 0 ? [a, e] : [-e, -a], L = s1 - s0; if (L > 0.3) { white.box(s0, s1, 0, FOOT, 0, 0.05, { skip: '-y' }); const k = Math.max(1, Math.round(L / 1.2)); for (let i = 0; i < k; i++) face(blue, s0 + i * L / k + 0.004, s0 + (i + 1) * L / k - 0.004, FOOT, TOP, 0.06); face(blue, s0, s1, FOOT, TOP, 0.052); blue.box(s0, s1, TOP, TOP + 0.02, 0, 0.06, {});
        const m = Math.floor(L / 1.65); for (let i = 0; i < m; i++) { const c = s0 + (i + 0.5) * L / m; board.box(c - 0.55, c + 0.55, 1.0, 1.85, 0.06, 0.075, {}); face(grey, c - 0.48, c + 0.48, 1.36, 1.78, 0.077); for (let j = 0; j < 4; j++) face(grey, c - 0.48, c + (j === 3 ? 0.05 : 0.48), 1.27 - j * 0.05, 1.28 - j * 0.05, 0.077); } } a = d1 + 0.12; } }
  ceil.at((s, y, d) => [s, Y(y), d]); ceil.q([OUT[0], 3.2, OUT[2]], [OUT[1], 3.2, OUT[2]], [OUT[1], 3.2, OUT[3]], [OUT[0], 3.2, OUT[3]], [0, -1, 0], 0.5, 0); lamp.at((s, y, d) => [s, Y(y), d]); for (let x = 141.5; x < 163; x += 3.1) lamp.box(x - 0.6, x + 0.6, 3.15, 3.19, 284.52, 284.66, {});
  const T = (b, m, name, o = {}) => { const q = new Mesh(b.isBufferGeometry ? b : b.build(), m); q.name = 'museum-show-' + name; if (o.order) q.renderOrder = o.order; else { if (o.cast !== false) casts(q); hook(q); } if (o.free) q.userData.noCollide = true; g.add(q); return q; }, L = (hex, r) => lit(taPlain(hex, r), { roof: true }), glow = (m, hex, k) => { m.emissive.set(hex); m.emissiveIntensity = k; return m; };
  T(blue, L(0x2b3448, 0.95), 'cloth'); T(white, L(0xe2dfd6, 0.9), 'white'); T(ceil, glow(L(0xe2dfd6, 0.9), 0xe2dfd6, 0.2), 'ceiling', { free: true, cast: false }); T(brass, L(0x8a7048, 0.45), 'frames', { free: true }); T(inside, glow(L(0xb9c0ae, 0.85), 0xcfd8bc, 0.26), 'inside', { free: true, cast: false }); T(board, glow(L(0xeceae4, 0.8), 0xeceae4, 0.08), 'boards', { free: true, cast: false }); T(grey, L(0x7d7c79, 0.8), 'print', { free: true, cast: false }); T(lamp, glow(L(0xffffff, 0.5), 0xfff4e2, 1.1), 'lamps', { free: true, cast: false });
  T(mergeGeometries(finds.map((q) => (q.index ? q.toNonIndexed() : q))), findsLook(), 'finds', { free: true, cast: false }); T(mergeGeometries(panes), new MeshStandardMaterial({ color: 0xc4d8d2, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.09, depthWrite: false }), 'glass', { order: 2, free: true });
}
export const meta = {
  id: 'persepolis-site/museum-show', name: { fa: 'دیوارهای نمایش موزه', en: 'The museum\'s show walls' }, kind: 'building-part', place: 'persepolis-site', made: 'code',
  size: { w: 25.2, d: 37.2, h: 3.2 }, sources: ['places/persepolis-site/NOTES.md#the-museum-today'], budget: { tris: 160000 },
};
export async function build() { const { Group } = await import('three'), g = new Group(); museumShow(g); return g; }
