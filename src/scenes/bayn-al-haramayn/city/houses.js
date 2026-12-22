// The town round the shrines: plain houses of 2 to 5 storeys on every block between today's streets. The blocks are real (OpenStreetMap); the
// plots, heights, colours, windows, balconies and roof things of each house are ASSUMED (city/make-town.py), except along the plaza, where the
// storeys and colours follow NOTES.md ("Buildings behind the palm rows"). Buildings the map does have keep their own outline and height. No signs.
import { BufferGeometry, Float32BufferAttribute, Group, Mesh } from 'three';
import { rng } from '../../../tex.js';
import { BLOCK_H, BUILDINGS, FLOOR_H } from '../plan.js';
import { AXIS } from '../plaza-plan.js';
import { area, inside, pairs, sheet, unpack } from './mesh.js';
import { PLOTS, SHEDS, WALK } from './town-data.js';
import { STYLE, build as wallMaterial } from './wall-material.js';

export const meta = {
  id: 'bayn-al-haramayn/houses', name: { fa: 'خانه‌های شهر (حدودی)', en: 'Town houses (outlines and heights assumed)' }, kind: 'building', place: 'bayn-al-haramayn', made: 'code',
  size: { w: 1400, d: 1230, h: 27 }, sources: ['city/make-town.py', 'NOTES.md#buildings-behind-the-palm-rows'], budget: { tris: 72000, textures: 2 },
};
const TILED = [1386102847, 1386102848];      // Tall al-Zaynabiyya: a turquoise tiled front (NOTES.md, p60-p62); its arches here are only a sign of them, assumed
const WALLS = ['#d0bb9c', '#dccfb4', '#bfa584', '#cfc4b0', '#b5a088', '#e4dac6', '#c2b8a8', '#c9ab86', '#aa8a68', '#d9c3a0', '#b9b2a6'], ROOFS = ['#d6cdbb', '#c4b496', '#b3a182', '#e6e1d6', '#cbbda2', '#a9977c', '#bcb4a6', '#ded6c4'], WOOD = '#8d6a4a';
// along the plaza, west to east: [up to u, storeys, colour] (NOTES.md; lower limits read above the palms)
const NORTH = [[-70, 3, '#a5744f'], [-48, 3, '#b08a66'], [-22, 4, '#cdbb9c'], [-2, 5, '#b7ab9a'], [14, 6, '#b59876'], [38, 3, '#ddd3c0'], [56, 4, '#a98a6a'], [200, 5, '#b39a7c']];
const SOUTH = [[-68, 3, '#a87d58'], [-44, 3, '#c9b797'], [-24, 3, '#bba88c'], [-2, 7, '#aaa59b'], [14, 5, '#e0d2b2'], [34, 5, '#a68564'], [56, 4, '#cdbb9d'], [200, 7, '#d3bd98']];

export function build(ctx) {
  const r = rng(45), pick = (l) => l[Math.floor(r() * l.length)], sheets = new Map(), stop = [], zone = pairs(WALK), g = new Group(); g.name = 'houses';
  const at = (x, z) => { const k = `${Math.floor((x + 700) / 480)}.${Math.floor((z + 720) / 480)}`; if (!sheets.has(k)) sheets.set(k, sheet()); return sheets.get(k); };
  for (const [i, { p, bits }] of unpack(PLOTS).entries()) {
    const A = Math.abs(area(p)), cx = p.reduce((s, q) => s + q[0], 0) / p.length, cz = p.reduce((s, q) => s + q[1], 0) / p.length, S = at(cx, cz), D = Math.hypot(cx, cz), seed = (i * 37.7) % 211;
    const u = AXIS.c * (cx - AXIS.O[0]) - AXIS.s * (cz - AXIS.O[1]), d = -AXIS.s * (cx - AXIS.O[0]) - AXIS.c * (cz - AXIS.O[1]), front = Math.abs(d) < 74 && u > -95 && u < 95;
    let n = 2 + Math.floor(3 * r() ** 1.4 + (bits ? 0.55 : 0)), wall = pick(WALLS), roof = pick(ROOFS), style = pick([0, 0, 1, 1, 2, 4, 7]);
    if (A < 45) n = Math.min(n, 2); if (A > 240 && cx > 250 && r() < 0.3) n = 5;
    if (front) { const f = (d > 0 ? NORTH : SOUTH).find((q) => u < q[0]); n = A < 60 ? Math.min(3, f[1]) : f[1]; wall = f[2]; style = [0, 1, 7, 2][Math.floor((u + 95) / 25) % 4]; }
    const old = !front && n < 4 && A < 230 && r() < 0.07, h = n * FLOOR_H; if (old) style = STYLE.arch;
    S.house(p, h, wall, roof, (k) => { const on = (bits >> k) & 1; return [style, seed, n, on]; });
    if (D < 330) for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; if (inside(zone, a[0], a[1]) || inside(zone, b[0], b[1]) || inside(zone, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) stop.push(a[0], -0.2, a[1], b[0], -0.2, b[1], b[0], 3, b[1], a[0], -0.2, a[1], b[0], 3, b[1], a[0], 3, a[1]); }
    // what stands out over the street: balconies, and on a few old houses a wooden screened window
    if (D < 420 && bits && (style === STYLE.balcony || old || r() < 0.12)) for (let k = 0; k < p.length; k++) {
      if (!((bits >> k) & 1)) continue; const a = p[k], b = p[(k + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 5) continue;
      const c = (b[0] - a[0]) / L, s = (b[1] - a[1]) / L, W = Math.min(L - 1.6, old ? 5.4 : L * 0.8), out = old ? 0.45 : 0.5, x = (a[0] + b[0]) / 2 - s * out, z = (a[1] + b[1]) / 2 + c * out;
      if (old) S.box(x, z, W, 0.9, FLOOR_H, 2 * FLOOR_H, c, s, WOOD, [STYLE.wood, seed, 9, 1], Math.max(1, Math.round(W / 2.7)), true);
      else for (let f = 1; f < Math.min(n, 5); f++) S.box(x, z, W, 1, f * FLOOR_H - 0.12, f * FLOOR_H + 0.85, c, s, wall, undefined, undefined, true);
      break;
    }
    // roofs: the head of the stair, water tanks
    if (A > 60 && D < 560) {
      const e = p[0], f = p[1], L = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1, c = (f[0] - e[0]) / L, s = (f[1] - e[1]) / L, w = Math.min(3.4, Math.sqrt(A) * 0.3); if (r() < (D < 380 ? 0.42 : 0.03)) S.box(cx + (r() - 0.5) * 2, cz + (r() - 0.5) * 2, w, w * 0.8, h, h + 2.5, c, s, wall);
      if (D < 380 && r() < 0.45) { const o = Math.sqrt(A) * 0.24; S.box(cx + o * c, cz + o * s, 1.3, 1.3, h + 0.3, h + 1.6, c, s, pick(['#e6e8e8', '#d9d6cf', '#7f98ad', '#8d8880'])); }
    }
  }
  const round = (q) => (area(q) > 0 ? q : [...q].reverse());
  for (const s of SHEDS) { const p = round(pairs(s)); at(p[0][0], p[0][1]).house(p, 7.5, '#d8d2c4', '#efece4', () => [-1, 0, 0, 0], 0.2); }
  for (const b of BUILDINGS) { const h = b.h ?? (b.levels ? b.levels * FLOOR_H : BLOCK_H), p = round(b.p), disc = p.length > 14, n = Math.floor(h / FLOOR_H); at(p[0][0], p[0][1]).house(p, h - 0.6, TILED.includes(b.osm) ? '#8db4b4' : '#d9ccb2', '#ddd6c6', () => [disc || n < 2 ? -1 : STYLE.arch, b.osm % 97, n, 2], 0.6); }
  const mat = wallMaterial(ctx); let tris = 0;
  for (const [k, s] of sheets) { const m = new Mesh(s.geometry(), mat); m.name = `houses-${k}`; m.castShadow = m.receiveShadow = true; m.userData.noCollide = true; tris += s.tris; g.add(m); }
  // for explore mode: the lower walls of the houses a walker can reach, light and never drawn
  const walls = new Mesh(new BufferGeometry().setAttribute('position', new Float32BufferAttribute(stop, 3)), mat); walls.name = 'house-stops'; walls.visible = false; g.add(walls); g.userData.solids = [walls];
  g.userData.tris = tris; return g;
}
