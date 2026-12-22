// The outer wall of the old mosque and the King Fahd hall (gates-02, 07, 24-27, 33-35): grey marble on a black plinth, two
// green-edged carved bands, a cornice on little niches and a crested parapet, and along it, by turns, white carved window
// bays with lancets over bronze grilles, small doors under green-tiled canopies, and tall arched windows in white frames.
// Heights read off gates-26 against its doors and barriers, the wall's 24 m against the plan's 21-25 m (notes/gates.md).
import { Group } from 'three';
import { Kit, onWall, cells, arch, voussoirs } from './kit.js';
import { OLD_WALL, ESCALATORS } from './survey.js';
import { gateMaterials, hookNight } from './materials.js';

export const meta = {
  id: 'masjid-al-haram/facade-old', name: { fa: 'نمای بیرونی مسجد و توسعهٔ ملک فهد', en: 'Outer facade, old mosque and King Fahd hall' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 410, d: 327, h: 24 }, sources: ['places/masjid-al-haram/notes/gates.md#facades'], budget: { tris: 260000 },
};
export const C = { white: '#ece6d8', cream: '#e2d9c5', black: '#1d1e20', green: '#1f6b4a', shade: '#a79f90', grey: '#73767c', gilt: '#b8924a', dark: '#16130f' };
export const WALL_H = 21.4, PITCH = 8.6;

// what runs along the whole wall
export function dressWall(kit, path, { closed = false, h = WALL_H, plinth = true, top = 2.6 } = {}) {
  const o = { closed };
  kit.sweep('stone', path, [[0, 0], [0, h]], o);
  if (plinth) kit.sweep('trim', path, [[0.3, 0], [0.3, 1.15], [0, 1.3]], { ...o, col: C.black });
  const band = (y0, y1, d) => { kit.sweep('band', path, [[d, y0], [d, y1]], { ...o, v01: true }); kit.sweep('trim', path, [[0, y0 - 0.12], [d + 0.07, y0 - 0.02], [d + 0.07, y0 + 0.02], [d, y0 + 0.04]], { ...o, col: C.white }); kit.sweep('trim', path, [[d, y1 - 0.04], [d + 0.07, y1], [0, y1 + 0.14]], { ...o, col: C.white }); };
  if (plinth) band(2.2, 3.5, 0.1);
  band(h - 6.2, h - 4.3, 0.12);
  // the cornice, the attic and its coping
  kit.sweep('trim', path, [[0, h - 1.6], [0.12, h - 1.5], [0.12, h - 1.25], [0.62, h - 0.7], [0.72, h - 0.6], [0.72, h - 0.35], [0.1, h - 0.2]], { ...o, col: [C.white, C.white, C.shade, C.white, C.white, C.white] });
  kit.sweep('stone', path, [[0.1, h - 0.2], [0.1, h + top - 1.2]], o);
  kit.sweep('trim', path, [[0.1, h + top - 1.2], [0.4, h + top - 1.0], [0.4, h + top - 0.8], [-0.5, h + top - 0.8], [-0.5, h]], { ...o, col: C.white });
}
// the cresting and the niches under the cornice, one of each
export function crest(kit, s = 1) {
  const p = [[-0.42, 0], [0.42, 0], [0.42, 0.5], [0.3, 0.58], [0.36, 0.8], [0.18, 1.0], [0, 1.16], [-0.18, 1.0], [-0.36, 0.8], [-0.3, 0.58], [-0.42, 0.5]].map(([x, y]) => [x * s, y * s]);
  kit.plate('trim', p, 0.12, C.white, [], 0.24);
}
export function niche(kit, s = 1) {
  kit.box('trim', -0.3 * s, -0.17 * s, -0.75 * s, 0, 0, 0.5 * s, C.white, 'bt'); kit.quad('trim', [-0.17 * s, -0.55 * s, 0.03], [0.17 * s, -0.55 * s, 0.03], [0.17 * s, 0, 0.4 * s], [-0.17 * s, 0, 0.4 * s], C.shade);
}
const lancet = (kit, x, w, y0, sp, ap, z, k = 'grille') => { kit.plate(k, arch(w, y0, sp, ap, 5).map(([a, b]) => [a + x, b]), z); voussoirs(kit, 'trim', w, sp, ap, 0.13, z, 0.16, [C.white], 5, x, y0); };

// A: the white window bay, 7 m wide: four grilles below, four lancets above, a carved head
export function windowBay(kit) {
  kit.box('lattice', -3.5, 3.5, 11.9, 14.5, 0, 0.45); kit.box('trim', -3.5, 3.5, 1.15, 11.9, 0, 0.3, C.cream);
  for (const x of [-3.5, 3.1]) kit.box('trim', x, x + 0.4, 1.15, 11.9, 0, 0.62, C.white);
  for (const [y, a, d] of [[1.15, 0.5, 0.7], [5.6, 0.45, 0.75], [7.15, 0.35, 0.85], [11.8, 0.3, 0.7], [14.4, 0.35, 0.8]]) kit.box('trim', -3.65, 3.65, y, y + a, 0, d, C.white, 'b');
  for (let i = 0; i < 6; i++) kit.box('lattice', -2.95 + i * 1, -2.1 + i * 1, 6.2, 7.0, 0, 0.42);       // the carved parapet between the floors
  for (let i = 0; i < 4; i++) {
    const x = -2.32 + i * 1.547;
    kit.quad('grille', [x - 0.6, 1.65, 0.34], [x + 0.6, 1.65, 0.34], [x + 0.6, 5.5, 0.34], [x - 0.6, 5.5, 0.34]);
    lancet(kit, x, 1.12, 7.5, 9.7, 11.1, 0.34);
    if (i) { const c = x - 0.773; kit.box('trim', c - 0.13, c + 0.13, 1.65, 5.6, 0.3, 0.6, C.white); kit.turn('trim', [[0.17, 7.5], [0.17, 7.8], [0.1, 7.9], [0.1, 9.4], [0.19, 9.7]], 6, { cx: c, cz: 0.5, col: C.white }); }
  }
}
// B: a small door under a green-tiled canopy on brackets
export function doorBay(kit) {
  kit.plate('grille', arch(2.1, 0, 5.2, 6.6, 7), 0.04); kit.box('trim', -1.05, 1.05, 3.35, 3.6, 0, 0.3, C.white);
  for (const s of [-1, 1]) kit.quad('door', [s < 0 ? -1.05 : 0.02, 0, 0.12], [s < 0 ? -0.02 : 1.05, 0, 0.12], [s < 0 ? -0.02 : 1.05, 3.35, 0.12], [s < 0 ? -1.05 : 0.02, 3.35, 0.12], '#fff', [[0, 0], [1, 0], [1, 1], [0, 1]]);
  voussoirs(kit, 'trim', 2.1, 5.2, 6.6, 0.62, 0, 0.4, [C.white, C.shade], 9, 0, 0);
  for (const s of [-1, 1]) kit.box('trim', s * 1.36 - 0.42, s * 1.36 + 0.42, 4.6, 5.2, 0, 0.55, C.white, 'b');
  // the canopy: a boarded soffit on five brackets, a carved fascia, the green tiles in ridges, a ridge moulding
  const w = 3.7, y0 = 10.6, D = 2.2;
  for (let i = 0; i < 5; i++) { const x = -3.2 + i * 1.6;
    kit.box('trim', x - 0.12, x + 0.12, y0 - 2.2, y0, 0, 0.34, C.white, 'b'); kit.box('trim', x - 0.12, x + 0.12, y0 - 0.7, y0, 0.3, 1.1, C.white, 'b'); kit.box('trim', x - 0.12, x + 0.12, y0 - 0.32, y0, 1.1, D - 0.3, C.white, 'b'); }
  kit.box('trim', -w, w, y0, y0 + 0.5, 0, D, C.white, 'b');
  const ridge = 24;
  for (let i = 0; i < ridge; i++) { const a = -w - 0.1 + i * (2 * w + 0.2) / ridge, b = a + (2 * w + 0.2) / ridge, m = (a + b) / 2, f = (x) => x * (1 - 0.1); // tiles rise to a ridge a little shorter than the eave
    for (const [p, q, h0, h1, c] of [[a, m, 0, 0.1, '#1b5c40'], [m, b, 0.1, 0, '#2c8059']]) kit.quad('trim', [p, y0 + 0.5 + h0, D + 0.12], [q, y0 + 0.5 + h1, D + 0.12], [f(q), y0 + 1.95 + h1, 0.1], [f(p), y0 + 1.95 + h0, 0.1], c); }
  kit.box('trim', -w * 0.92, w * 0.92, y0 + 1.95, y0 + 2.25, 0, 0.3, C.green, 'bd');
  for (const s of [-1, 1]) lantern(kit, s * 2.9, 5.0);
}
// a six-sided brass lantern on a bracket
export function lantern(kit, x, y, s = 1) {
  kit.box('gilt', x - 0.04 * s, x + 0.04 * s, y + 0.55 * s, y + 0.65 * s, 0, 0.45 * s, C.gilt, 'b');
  kit.turn('lamp', [[0.16 * s, y - 0.4 * s], [0.22 * s, y + 0.25 * s]], 6, { cx: x, cz: 0.45 * s }); kit.turn('gilt', [[0.27 * s, y + 0.25 * s], [0.1 * s, y + 0.5 * s], [0.02 * s, y + 0.75 * s]], 6, { cx: x, cz: 0.45 * s, col: C.gilt }); kit.turn('gilt', [[0.02 * s, y - 0.62 * s], [0.18 * s, y - 0.4 * s]], 6, { cx: x, cz: 0.45 * s, col: C.gilt });
}
// C: a tall arched window in a white carved frame
export function tallBay(kit) {
  kit.plate('lattice', [[-2.3, 4.2], [2.3, 4.2], [2.3, 14.2], [-2.3, 14.2]], 0.4, '#fff', [arch(2.5, 5.0, 10.4, 12.4, 7)], 0.4);
  kit.plate('grille', arch(2.6, 5.0, 10.4, 12.5, 7), 0.08); voussoirs(kit, 'trim', 2.5, 10.4, 12.4, 0.35, 0.3, 0.25, [C.white, C.shade], 9);
  for (const s of [-1, 1]) { kit.turn('trim', [[0.24, 4.9], [0.24, 5.2], [0.15, 5.35], [0.14, 9.7], [0.26, 10.3], [0.26, 10.5]], 8, { cx: s * 1.45, cz: 0.45, col: C.white }); kit.box('trim', s * 2.3 - 0.13, s * 2.3 + 0.13, 4.0, 14.3, 0, 0.55, C.white); }
  kit.box('trim', -2.6, 2.6, 3.9, 4.3, 0, 0.7, C.white, 'b'); kit.box('trim', -2.6, 2.6, 14.1, 14.6, 0, 0.7, C.white, 'b');
}
// over every bay: three slit windows in the band and a roundel above it
function upper(kit) {
  const y = WALL_H - 6.1; kit.box('trim', -1.35, 1.35, y - 0.05, y + 1.75, 0, 0.26, C.white);
  for (let i = -1; i <= 1; i++) kit.quad('grille', [i * 0.82 - 0.32, y + 0.2, 0.28], [i * 0.82 + 0.32, y + 0.2, 0.28], [i * 0.82 + 0.32, y + 1.5, 0.28], [i * 0.82 - 0.32, y + 1.5, 0.28]);
}
function roundel(kit) {   // a ring and a plain boss (the real ones carry writing: not reproduced)
  const y = WALL_H - 3.1, n = 16, p = (r, i, z) => [r * 1.25 * Math.cos(i / n * 6.2832), y + r * Math.sin(i / n * 6.2832), z];
  for (let i = 0; i < n; i++) { kit.quad('trim', p(0.42, i, 0.1), p(0.62, i, 0.16), p(0.62, i + 1, 0.16), p(0.42, i + 1, 0.1), C.white); kit.quad('trim', p(0.62, i, 0.16), p(0.68, i, 0), p(0.68, i + 1, 0), p(0.62, i + 1, 0.16), C.white); kit.quad('trim', [0, y, 0.12], p(0.42, i, 0.1), p(0.42, i + 1, 0.1), [0, y, 0.12], C.cream); }
}

export function build(ctx) {
  const mats = gateMaterials(ctx), G = new Group(); G.name = 'facade-old';
  const walls = new Kit(), lists = { A: [], B: [], C: [], up: [], ro: [], crest: [], niche: [] };
  const line = (path, closed, h, top) => {
    for (const c of cells(path, 1.0, 0.8, closed)) lists.crest.push(onWall(c.x + c.nx * 0.05, c.z + c.nz * 0.05, c.nx, c.nz, c.w, 1, h + top - 0.85));
    for (const c of cells(path, 0.62, 0.5, closed)) lists.niche.push(onWall(c.x, c.z, c.nx, c.nz, c.w / 0.62, 1, h - 0.72));
  };
  let n = 0;
  for (const path of Object.values(OLD_WALL)) {
    dressWall(walls, path); line(path, false, WALL_H, 2.6);
    for (const c of cells(path, PITCH, 6.2)) {
      const k = 'ABAC'[n++ % 4], s = Math.min(1.12, Math.max(0.78, c.w / PITCH)); lists[k].push(onWall(c.x, c.z, c.nx, c.nz, s));
      lists[k === 'A' ? 'up' : 'ro'].push(onWall(c.x, c.z, c.nx, c.nz));
    }
  }
  // the stair and escalator towers: the same dress, 3 m taller, a tall window on every wide side
  for (const p of ESCALATORS) {
    const area = p.reduce((a, q, i) => { const r = p[(i + 1) % p.length]; return a + q[0] * r[1] - r[0] * q[1]; }, 0), path = area > 0 ? [...p].reverse() : p;
    dressWall(walls, path, { closed: true, h: WALL_H + 3 }); line(path, true, WALL_H + 3, 2.6);
    for (const c of cells(path, 12, 5, true)) lists.C.push(onWall(c.x, c.z, c.nx, c.nz, Math.min(1.2, c.w / 7), 1.15));
  }
  const put = (list, fn, name, shadow = true) => { if (!list.length) return; const k = new Kit(); fn(k); k.into(G, mats, { list, name, shadow }); };
  put(lists.A, windowBay, 'window-bay'); put(lists.B, doorBay, 'door-bay'); put(lists.C, tallBay, 'tall-bay'); put(lists.up, upper, 'slits', false); put(lists.ro, roundel, 'roundel', false);
  put(lists.crest, crest, 'crest', false); put(lists.niche, niche, 'niche', false);
  G.userData.solid = walls.into(new Group(), mats, { name: 'wall' }); G.add(G.userData.solid); return hookNight(G, ctx);
}
