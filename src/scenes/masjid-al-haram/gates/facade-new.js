// The third (north) expansion's outside (gates-04, 05, 14, 16, 23, 29, 30): 42 m of grey marble behind white carved panels, each bay
// a great pointed arch with black and white voussoirs over a dark bronze grille with gilded doors at its foot, a band, a
// triple window, a cornice on niches and a large cresting. The low crescent building that closes the north plazas has the
// same bays at six tenths of the size, and the bridges over the plazas a plainer dress. Bay 10.5 m, as the mapped doors are spaced.
import { Group } from 'three';
import { Kit, onWall, cells, arch, voussoirs } from './kit.js';
import { NEW_WALL, CRESCENT, BRIDGES, LINKS } from './survey.js';
import { gateMaterials, hookNight } from './materials.js';
import { C, crest, niche } from './facade-old.js';

export const meta = {
  id: 'masjid-al-haram/facade-new', name: { fa: 'نمای بیرونی توسعهٔ سوم', en: 'Outer facade, third expansion' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 640, d: 405, h: 42 }, sources: ['places/masjid-al-haram/notes/gates.md#facades'], budget: { tris: 260000 },
};
const H = 37.4, PITCH = 10.5;

function dress(kit, path, s = 1) {
  const o = {}, y = (v) => v * s;
  kit.sweep('stone', path, [[0, 0], [0, y(H + 1.6)]], o); kit.sweep('trim', path, [[0.35, 0], [0.35, y(1.5)], [0, y(1.7)]], { ...o, col: C.black });
  kit.sweep('band', path, [[0.62, y(28.3)], [0.62, y(29.9)]], { ...o, v01: true }); kit.sweep('trim', path, [[0, y(28.0)], [0.8, y(28.1)], [0.8, y(28.3)], [0.62, y(28.32)]], { ...o, col: C.white }); kit.sweep('trim', path, [[0.62, y(29.9)], [0.8, y(29.95)], [0.8, y(30.2)], [0, y(30.4)]], { ...o, col: C.white });
  kit.sweep('trim', path, [[0, y(H - 1.6)], [0.2, y(H - 1.5)], [0.2, y(H - 1.1)], [1.0, y(H - 0.2)], [1.15, y(H)], [1.15, y(H + 0.4)], [0.1, y(H + 0.6)]], { ...o, col: [C.white, C.white, C.shade, C.white, C.white, C.white] });
  kit.sweep('trim', path, [[0.15, y(H + 1.6)], [0.5, y(H + 1.8)], [0.5, y(H + 2.2)], [-0.7, y(H + 2.2)], [-0.7, y(H)]], { ...o, col: C.white });
}
export function archBay(kit) {
  const w = 7.2, sp = 15.6, ap = 21.6, x1 = 4.95, T = 1.0;
  const hole = arch(w, 0.001, sp, ap, 10);
  kit.plate('lattice', [[-x1, 0], ...hole, [x1, 0], [x1, 27.4], [-x1, 27.4]], T, '#fff', [], T);
  kit.plate('grille', arch(w + 0.1, 0, sp, ap, 10), 0.08); voussoirs(kit, 'trim', w, sp, ap, 1.0, T - 0.25, 0.5, [C.white, '#54575b'], 13);
  // gilded doors at the foot, a transom, a medallion in the head
  for (const s of [-1, 1]) kit.quad('door', [s < 0 ? -2.7 : 0.03, 0, 0.3], [s < 0 ? -0.03 : 2.7, 0, 0.3], [s < 0 ? -0.03 : 2.7, 5.4, 0.3], [s < 0 ? -2.7 : 0.03, 5.4, 0.3], '#fff', [[0, 0], [1, 0], [1, 1], [0, 1]]);
  kit.box('gilt', -w / 2, w / 2, 5.4, 5.8, 0, 0.45, C.gilt, 'b'); for (const x of [-2.85, 2.85]) kit.box('gilt', x - 0.13, x + 0.13, 0, 14.6, 0, 0.35, '#6d5530', 'bd'); kit.box('gilt', -w / 2, w / 2, 14.4, 14.75, 0, 0.35, '#6d5530', 'b');
  for (let i = 0; i < 16; i++) { const p = (r, j) => [r * Math.cos(j / 16 * 6.2832), 17.2 + r * Math.sin(j / 16 * 6.2832), 0.2]; kit.quad('gilt', p(0.65, i), p(0.95, i), p(0.95, i + 1), p(0.65, i + 1), C.gilt); }
  for (const s of [-1, 1]) {   // jamb columns, the panel's borders
    kit.turn('trim', [[0.62, 0], [0.62, 1.5], [0.5, 1.8], [0.36, 2.1], [0.33, sp - 2.4], [0.46, sp - 2.2], [0.6, sp - 1.1]], 10, { cx: s * (w / 2 + 0.35), cz: T + 0.1, col: C.white, flat: false }); kit.box('trim', s * (w / 2 + 0.35) - 0.68, s * (w / 2 + 0.35) + 0.68, sp - 1.1, sp, 0, T + 0.7, C.white, 'b');
    kit.box('trim', s * x1 - 0.22, s * x1 + 0.22, 0, 27.9, 0, T + 0.3, C.white, 'b');
  }
  kit.box('trim', -x1, x1, 27.3, 28.0, 0, T + 0.35, C.white, 'b'); kit.box('trim', -x1 + 0.5, x1 - 0.5, 24.6, 24.85, T, T + 0.15, C.green, 'b');
  kit.box('trim', -x1, x1, 0, 1.4, 0, T + 0.12, C.black, 'bdt'); // plinth under the panel, behind the columns; the doorway is in front
  // the triple window
  for (let j = -1; j <= 1; j++) { const x = j * 2.35, a = 1.6; kit.plate('grille', arch(a, 30.9, 33.1, 34.7, 6).map(([u, h]) => [u + x, h]), 0.06); voussoirs(kit, 'trim', a, 33.1, 34.7, 0.32, 0, 0.45, [C.white, '#54575b'], 7, x, 30.9); }
  kit.box('trim', -3.9, 3.9, 30.4, 30.9, 0, 0.6, C.white, 'b');
}

export function build(ctx) {
  const mats = gateMaterials(ctx), G = new Group(), walls = new Kit(), put = (list, fn, name, shadow) => { const k = new Kit(); fn(k); k.into(G, mats, { list, name, shadow }); }; G.name = 'facade-new';
  // each run is its own set of instances, so the runs behind the eye are not drawn
  const run = (path, s) => { const bays = [], cr = [], ni = [];
    dress(walls, path, s);
    for (const c of cells(path, PITCH * s, 6.4 * s)) bays.push(onWall(c.x, c.z, c.nx, c.nz, c.w / PITCH, s));
    for (const c of cells(path, 1.75 * s, 1.2 * s)) cr.push(onWall(c.x, c.z, c.nx, c.nz, c.w, 1.9 * s, (H + 2.1) * s)); for (const c of cells(path, 1.1 * s, 0.9 * s)) ni.push(onWall(c.x, c.z, c.nx, c.nz, c.w / 0.62, 1.6 * s, (H - 0.1) * s));
    put(bays, archBay, 'arch-bay', true); put(cr, crest, 'crest', false); put(ni, niche, 'niche', false);
  };
  const S = NEW_WALL.S; run(S.slice(0, 14), 1); run(S.slice(13, 35), 1); run(S.slice(34), 1); run(NEW_WALL.NE, 1); run(NEW_WALL.NW, 1);
  run([...CRESCENT].reverse(), 0.6);
  // the bridges: a box of galleries on piers, arched windows along both sides
  const over = new Kit(), wins = [];
  const bridge = (p, y0, y1) => {
    const area = p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), path = area > 0 ? [...p].reverse() : p;
    over.sweep('stone', path, [[0, y0], [0, y1 - 1.2]], { closed: true }); over.sweep('trim', path, [[-0.01, y0], [0.3, y0], [0.3, y0 + 0.9], [0, y0 + 1]], { closed: true, col: C.white });
    over.sweep('trim', path, [[0, y1 - 1.8], [0.5, y1 - 1.4], [0.5, y1 - 0.9], [0.1, y1 - 0.8], [0.1, y1], [-0.4, y1], [-0.4, y1 - 1]], { closed: true, col: C.white });
    const s = path.map(([x, z]) => [x, -z]); over.plate('trim', s, 0, C.white); layFlat(over, 'trim', path.length, y1 - 1, 1); over.plate('trim', [...s], 0, C.shade); layFlat(over, 'trim', path.length, y0, -1);
    for (const c of cells(path, 5.2, 12, true)) { if (c.k > 4) wins.push(onWall(c.x, c.z, c.nx, c.nz, 1, (y1 - y0) / 15.5, y0));
      if (c.k > 4 && c.j % 3 === 1) walls.at(onWall(c.x, c.z, c.nx, c.nz)).box('stone', -0.9, 0.9, 0, y0, -1.9, -0.1, '#fff', 'dt').at(null); }
  };
  for (const p of BRIDGES) bridge(p, 9.5, 25); for (const p of LINKS) bridge(p, 9.5, 21);
  put(wins, (k) => { for (const [y, h] of [[2.2, 4.4], [8.6, 4.4]]) { k.plate('grille', arch(2.9, y, y + h * 0.6, y + h, 6), 0.06); voussoirs(k, 'trim', 2.9, y + h * 0.6, y + h, 0.4, 0, 0.35, [C.white, C.shade], 7, 0, y); } k.box('trim', -2.6, 2.6, 7.4, 7.8, 0, 0.35, C.white, 'b'); }, 'bridge-window', false);
  over.into(G, mats, { name: 'bridge' });
  G.userData.solid = walls.into(new Group(), mats, { name: 'wall' }); G.add(G.userData.solid); return hookNight(G, ctx);
}
// the last plate of `n` corners, drawn as (x, -z), laid flat at height y facing up (+1) or down (-1)
function layFlat(kit, key, n, y, up) {
  const B = kit.b[key], s = B.p.length / 3 - n; for (let i = s; i < s + n; i++) { const x = B.p[i * 3], z = -B.p[i * 3 + 1]; B.p[i * 3] = x; B.p[i * 3 + 1] = y; B.p[i * 3 + 2] = z; B.n[i * 3] = 0; B.n[i * 3 + 1] = up; B.n[i * 3 + 2] = 0; }
  if (up < 0) { let i = B.i.length - 1; while (i >= 0 && B.i[i] >= s) i -= 3; for (let j = i + 1; j < B.i.length; j += 3) [B.i[j], B.i[j + 1]] = [B.i[j + 1], B.i[j]]; }
}
