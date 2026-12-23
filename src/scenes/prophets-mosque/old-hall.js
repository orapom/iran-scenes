// The old (1849-1861) hall inside, put together from its parts in old/: the columns where the measured plan p2-pln01 has them, round rose arches from column to column, a painted dome on
// pendentives over every bay, brass beams with strip lights, chandeliers and lanterns, the side walls with the old gates and the Bab as-Salam passage, the red-brown arcade to the
// court (p2-sah06). Repeated things are drawn full near by and lighter afar (old/lod.js).
import { Group, Mesh, PlaneGeometry, Shape, ShapeGeometry } from 'three';
import { O, tag, oldSurface, dress } from './old/surface.js';
import { SPR, POSTS, WEST, EASTPIERS, ARCHES, REDS, WALLARCH, VAULTS, GREAT, CHANDELIERS, LANTERNS, FANS, COOLERS, BOOKSTANDS, TOPS, CONSOLES } from './old/layout.js';
import { lod } from './old/lod.js';
import { column } from './old/column.js';
import { capital } from './old/capital.js';
import { vault, arch, lunette } from './old/vault.js';
import { beam, strip } from './old/tie-beam.js';
import { chandelier } from './old/chandelier.js';
import { lantern } from './old/lantern.js';
import { fan, cooler } from './old/fan.js';
import { stand } from './old/bookshelf.js';
import { course, rim } from './old/pieces.js';
import { CHPIERS } from './chamber.js';
import { at, box, merge } from './kit.js';
import { HALL, GATES, OTT, MOVE, UPPER, EAST, MINARETS, leaning } from './plan.js';
export const meta = {
  id: 'prophets-mosque/old-hall', name: { fa: 'درون تالار عثمانی', en: 'Inside the old hall' }, kind: 'building-part', place: 'prophets-mosque', made: 'code',
  size: { w: 85, d: 50.6, h: 11.5 }, sources: ['places/prophets-mosque/NOTES.md#interiors', 'places/prophets-mosque/NOTES.md#old-hall-inside'], budget: { tris: 900000 },
};
export { SPR };

// a wall L long, facing +z: white marble in gilt-lined fields, a green course between two borders, rose above
function lining(L) { const P = [], n = Math.max(1, Math.round(L / 1.25)); P.push(box(L, 9.6, 0.5, 0, 4.8, -0.25, O.PINK), box(L, 2.35, 0.06, 0, 1.175, 0.03, O.MARBLE), box(L, 0.20, 0.10, 0, 0.10, 0.05, O.MARBLE), box(L, 0.06, 0.12, 0, 2.36, 0.06, O.MARBLE)); for (let i = 0; i < n; i++) P.push(rim(L / n - 0.18, 1.75, 0.03, 0.015, O.GOLD, (i + 0.5) * L / n - L / 2, 1.28, 0.06)); let y = 2.39; for (const [r, q] of [['border', 0.16], ['green', 0.72], ['border', 0.16]]) { P.push(course(r, -L / 2, L / 2, y, 0.04, q)); y += q; } P.push(box(L, 0.05, 0.08, 0, y + 0.02, 0.04, O.GOLD)); return merge(P); }
function walls() {
  const G = [], { x0, x1, z0, z1 } = HALL, Z = -72.3 + MOVE[1];
  const flat = (a, b, c, d, y, k) => { const p = new PlaneGeometry(b - a, c - d); p.rotateX(Math.PI / 2); G.push(at(tag(p, k), (a + b) / 2, y, (c + d) / 2)); }; flat(x0 - 0.5, x1 + 0.5, z0, z1, 11.6, O.PINK + 0.6);
  // a side wall: [face x, which way it looks, door gaps [middle, half width, height]]
  const wall = (x, s, gaps) => { let a = z0 - 0.3; const M = []; for (const [c, h, hh] of [...gaps, [z1, 0, 0]]) { const b = c + h, L = a - b; if (L > 0.05) { M.push(at(lining(L), x, 0, (a + b) / 2, s * Math.PI / 2)); } if (h) M.push(box(0.5, 9.6 - hh, h * 2, x - s * 0.25, (9.6 + hh) / 2, c, O.PINK)); a = c - h; } G.push(...M); };
  const gp = (s) => GATES.filter((q) => q.side === s).map((q) => [q.z, q.w / 2, q.h - 1]); wall(x0, 1, gp('w')); wall(x1 + 0.05, -1, gp('e'));
  // the western passages through the side buildings
  for (const q of GATES.filter((w) => w.side === 'w')) { const a = OTT.w + 0.9, b = x0 - 0.5, c = (a + b) / 2, w = b - a; for (const s of [-1, 1]) { const P = [box(w, 6.4, 0.4, 0, 3.2, -0.2, O.PINK), box(w, 2.2, 0.05, 0, 1.1, 0.025, O.MARBLE), box(w, 0.05, 0.09, 0, 2.22, 0.045, O.MARBLE)]; let y = 2.24; for (const [r, h] of [['border', 0.16], ['green', 0.72], ['border', 0.16]]) { P.push(course(r, -w / 2, w / 2, y, 0.03, h)); y += h; } G.push(at(merge(P), c, 0, q.z + s * (q.w / 2 - 0.05), s > 0 ? Math.PI : 0)); } G.push(box(w, 0.2, q.w + 0.6, c, 6.4, q.z, O.PLASTER), box(1.2, 0.06, 0.3, c, 6.27, q.z, O.LIGHT)); }
  // over the arcade to the court
  G.push(box(x1 - x0, 3.2, 0.6, (x0 + x1) / 2, 10.3, Z, O.RED), box(x1 - x0, 0.2, 0.9, (x0 + x1) / 2, 9.2, Z, O.STONE), box(8.4, 3.2, 0.6, x0 + 3, 7.3, Z, O.RED));
  // the feet of two minarets stand in the hall's southern corners: lined like the walls
  const [T, S] = MINARETS, t = 2.50, u = 2.38; return merge([leaning(merge(G)), at(lining(2 * t + 0.06), T.x, 0, T.z - t, Math.PI), at(lining(2 * t + 0.06), T.x - t, 0, T.z, -Math.PI / 2), at(lining(2 * u + 0.06), S.x, 0, S.z - u, Math.PI), at(lining(2 * u + 0.06), S.x + u, 0, S.z, Math.PI / 2)]);
}
export function* oldHallSteps(U) {
  const m = oldSurface(U), g = new Group(), L = lod(m); g.add(L.group); const near = [11], near2 = [11, 24];
  const cols = { reed: [], inlay: [], eye: [], court: [] }; for (const q of POSTS) cols[q.kind].push([q.x, 0, q.z, (q.c + q.r) % 2 * 0.4]); for (const q of WEST) cols[q.r === 9 ? 'court' : 'reed'].push([q.x, 0, q.z]); for (const [x, z] of EASTPIERS) cols.reed.push([x, 0, z]); for (const [x, z] of CHPIERS) if (!POSTS.some((q) => Math.hypot(q.x - x, q.z - z) < 1)) cols.eye.push([x, 0, z]);
  for (const k of Object.keys(cols)) { const a = column(k, true); yield; L.add([a, column(k, false), column(k, false, true)], near2, cols[k], { r: 3.1, cy: 2.85 }); yield; }
  L.add([capital(true), capital(false), capital(false, true)], near2, CONSOLES.map(([x, z]) => [x, 0, z]), { r: 0.9, cy: 5.2 });
  L.add([arch(O.PINK, 20), arch(O.PINK, 10), arch(O.PINK, 6)], [14, 26], [...ARCHES, ...WALLARCH].map((a) => [a.x, SPR, a.z, a.a, a.w, Math.min(a.w, 5), 1]), { r: 0.75, cy: 0.25 }); L.add([arch(O.RED, 14)], [], REDS.map((a) => [a.x, SPR, a.z, a.a, a.w, Math.max(4.1, Math.min(a.w, 5)), 1]), { r: 0.75, cy: 0.25 }); yield;
  const V = [[], []]; VAULTS.forEach((v) => V[(Math.round(v.x / 4.5) + Math.round(v.z / 4.2)) & 1].push([v.x, SPR, v.z, 0, v.w, v.h, v.d])); V[0].push([GREAT.x, SPR, GREAT.z, 0, GREAT.x1 - GREAT.x0, 5.35, Math.abs(GREAT.z1 - GREAT.z0)]);
  for (const i of [0, 1]) L.add([vault(i, 48), vault(i, 24), vault(i, 16, true)], [13, 24], V[i], { r: 0.8, cy: 0.5 }); yield;
  L.add([beam()], [], ARCHES.map((a) => [a.x, 0, a.z, a.a, a.w - 0.7, 1, 1]), { r: 0.6, cy: 5.5, max: 60 }); L.add([strip(true), strip(false)], [12], ARCHES.filter((a) => a.ew && a.w > 3.6).map((a) => [a.x, 0, a.z, a.a]), { r: 1.8, cy: 5.3 }); yield;
  L.add([chandelier(true), chandelier(false), chandelier(false, true)], [11, 22], CHANDELIERS.map(([x, z]) => [x, 3.75, z]), { r: 1.6, cy: 0.6 }); yield; L.add([lantern(true), lantern(false)], [9], LANTERNS.map(([x, z, y]) => [x, 3.55 + y, z]), { r: 1.2, cy: 0.8 });
  L.add([fan(true), fan(false)], [10], FANS.map(([x, z]) => [x, 0, z]), { r: 1.1, cy: 5 }); L.add([cooler(true), cooler(false)], [10], COOLERS.map(([x, z]) => [x, 0, z]), { r: 0.8, cy: 5.2 }); L.add([stand()], [], BOOKSTANDS.map(([x, z]) => [x, 0, z]), { r: 0.8, cy: 0.5, max: 45 }); yield;
  const G = [walls()]; for (const q of TOPS) if (q.kind === 'none') G.push(box(0.8, 0.30, 0.8, q.x, 5.56, q.z, O.PINK), box(0.92, 0.09, 0.92, q.x, 5.40, q.z, O.GOLD));
  // the great arch behind the mihrab over two small ones, and at the sides
  { const w = GREAT.x1 - GREAT.x0, d = Math.abs(GREAT.z1 - GREAT.z0), h = 5.35 / 2, row = TOPS.filter((q) => q.r === -1 && q.x > GREAT.x0 - 0.8 && q.x < GREAT.x1 + 0.8).map((q) => q.x).sort((a, b) => a - b), subs = row.slice(1).map((x, i) => [(x + row[i]) / 2 - GREAT.x, 0.8 * (x - row[i]), 0.4 * Math.min(5, x - row[i])]);
    G.push(at(lunette(w, h, subs), GREAT.x, SPR, GREAT.z1 + 0.25), at(lunette(w, h, []), GREAT.x, SPR, GREAT.z0 - 0.08)); const q = [GREAT.z1, GREAT.sub, GREAT.z0]; const s2 = [0, 1].map((i) => [-((q[i] + q[i + 1]) / 2 - GREAT.z), 0.8 * Math.abs(q[i + 1] - q[i]), 0.4 * Math.min(5, Math.abs(q[i + 1] - q[i]))]); for (const x of [GREAT.x0, GREAT.x1]) G.push(at(lunette(d, h, s2), x, SPR, GREAT.z, Math.PI / 2)); }
  const { z0 } = HALL, fl = new ShapeGeometry(new Shape([[UPPER.x0 + 0.5, z0 - 0.1], [UPPER.x1 - 0.6, z0 - 0.1], [EAST(OTT.zN) - 0.6, OTT.zN], [OTT.w + 0.6, OTT.zN], [OTT.w + 0.6, OTT.zW - 1.6], [UPPER.x0 + 0.5, OTT.zW - 1.6]].map(([x, z]) => ({ x, y: -z })))); fl.rotateX(-Math.PI / 2);
  const floor = new Mesh(at(tag(fl, O.CARPET), 0, 0.03, 0), m); g.add(floor, new Mesh(merge(G), m)); g.userData = { floor, update: L.update }; return g;
}
// alone
import { partU, partRoot } from './surface.js';
import { whole } from '../medina/slices.js';
export function build() { const U = partU(), g = whole(oldHallSteps(U)); dress(oldSurface(U)); const r = partRoot(U, g); return r; }
