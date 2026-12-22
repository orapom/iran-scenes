// The fronts of the homes in the rock: in each niche cut by gen/karan.mjs a wall of stone, brick or whitewash closes the
// hollow, with a door and a window or two set in it; higher up single windows in their own small niches, some with a
// ledge and a rail of poles; and rough steps up to the doors (a-4, a-19, a-21, a-24, mn-2831661, mn-2831664).
import { Group, Mesh, Vector3 } from 'three';
import { NICHES } from './karan-data.js';
import { Geo } from './geo.js';
import { wall, hue, cloth } from './houses.js';
import { wallMaterial, plainMaterial } from './walls.js';
import { openingsMaterial, cellUV, CELL } from './openings.js';
import { bakeLamps, tuffMaterial, lampLit } from './mats.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kandovan/cave-fronts', name: { fa: 'در و پنجرهٔ خانه‌های صخره‌ای', en: 'Doors and windows of the rock homes' }, kind: 'building-part', place: 'kandovan', made: 'code',
  size: { w: 440, d: 90, h: 70 }, sources: ['places/kandovan/NOTES.md#the-homes-in-the-rock'], budget: { tris: 40000 },
};
export function build(ctx, env = { lamps: [] }) {
  const G = { rubble: new Geo(), brick: new Geo(), mud: new Geo() }, plain = new Geo(), wins = new Geo({ aLit: 1 }), rock = new Geo(), r = rng(5901), R = (a, b) => a + r() * (b - a), pick = (a) => a[Math.floor(r() * a.length)], up = new Vector3(0, 1, 0);
  for (const [x, y, d, w, h, dp, fx, fd, door] of NICHES) {
    const F = new Vector3(fx, 0, -fd), X = new Vector3(F.z, 0, -F.x), o = new Vector3(x, y, -d).addScaledVector(F, -dp * 0.62), wood = hue(pick(['#6d553b', '#5e4830', '#7d6446']), R(0.8, 1.1)), hw = w / 2 + 0.35, lit = () => (r() < 0.36 ? (r() < 0.25 ? 1 + R(0.5, 1) : R(0.55, 1)) : 0);
    const q = r(), kind = q < 0.42 ? 'mud' : q < 0.72 ? 'rubble' : 'brick', tone = q < 0.2 ? hue('#cfc6b6', R(0.85, 1)) : hue(kind === 'mud' ? '#ad9272' : kind === 'rubble' ? '#978874' : '#a0836d', R(0.9, 1.08));
    for (const g of [G[kind], plain, wins, rock]) g.setFrame(o, X, up, F);
    if (door) {
      const dw = R(0.85, 1.0), left = r() < 0.5 ? -1 : 1, dx = left * (w / 2 - dw / 2 - 0.25) - dw / 2, holes = [{ x: dx, y: 0.03, w: dw, h: Math.min(h - 0.35, R(1.75, 1.95)), cell: r() < 0.12 ? CELL.stable : pick([5, 5, 6, 8, 9, 9]), lit: 0, door: 1 }];
      const ww = w - dw - 0.95; if (ww > 0.5) holes.push({ x: -left * (w / 2 - 0.25) + (left > 0 ? 0 : -ww), y: 0.85, w: Math.min(ww, 1.2), h: 0.95, cell: pick([2, 2, 3, 4, 0, 1]), lit: lit() }); if (left < 0 && holes[1]) holes[1].x = w / 2 - 0.25 - holes[1].w;
      wall(G[kind], wins, plain, -hw, hw, -0.5, h + 0.4, holes, tone, x, { lintel: wood, reveal: 0.16 });
      const n = 1 + Math.floor(r() * 3); for (let k = 0; k < n; k++) G.rubble.setFrame(o, X, up, F).box(dx - 0.35 - R(0, 0.2), dx + dw + 0.3 + R(0, 0.2), -0.6 - k * 0.2, -0.02 - k * 0.19, dp * 0.55 + k * 0.32 - 0.6, dp * 0.55 + k * 0.32 + 0.3, 'flrt', (f, a, b, c) => (f === 't' ? [a, c] : [a + c, b]), (f) => [0.36, 0.31, 0.25].map((v) => v * (f === 't' ? 1.15 : 0.8)));
      if (r() < 0.3) { const p = o.clone().addScaledVector(F, 0.7); env.lamps.push({ x: p.x, y: y + h - 0.35, z: p.z, I: 1.7, L: 3.6, c: r() < 0.2 ? [0.82, 0.9, 1] : [1, 0.62, 0.27], bulb: 0.8 }); }
    } else {
      const m = 0.16, hole = { x: -w / 2 + m, y: 0.1, w: w - 2 * m, h: h - 0.28, cell: r() < 0.16 ? CELL.dark : pick([2, 2, 0, 0, 3, 1, 13]), lit: lit() }; if (hole.cell === CELL.dark) hole.lit = 0;
      wall(G[kind], wins, plain, -hw, hw, -0.25, h + 0.3, [hole], tone, x, { lintel: wood, reveal: 0.1 });
      if (r() < 0.2) {   // a ledge of poles with a rail
        const b = dp * 0.62 + 0.75, u = cellUV(CELL.rail), bw = w / 2 + 0.25; for (let k = -bw; k < bw; k += 0.2) plain.box(k, k + 0.17, -0.12, -0.05, 0, b, 'ftdlr', () => [0, 0], () => wood.map((v) => v * R(0.8, 1.2)));
        for (const k of [-bw, bw - 0.1]) { plain.box(k, k + 0.1, -0.24, -0.12, -0.2, b, 'flrd', () => [0, 0], () => wood); plain.box(k, k + 0.08, -0.05, 0.95, b - 0.08, b, 'flrb', () => [0, 0], () => wood); }
        wins.quad([-bw, -0.05, b - 0.03], [bw, -0.05, b - 0.03], [bw, 0.9, b - 0.03], [-bw, 0.9, b - 0.03], [0, 0, 1], u, wood.map((v) => v * 5), { aLit: 0 });
        if (r() < 0.6) cloth(plain, -bw + 0.2, 0.92, b + 0.02, R(0.6, 1.1), R(0.5, 0.9), hue(pick(['#8e2f2b', '#a8492e', '#2f4a6e', '#b98a3a']), 0.9));
      }
    }
  }
  const g = new Group(); void rock; void tuffMaterial; void lampLit;
  for (const [m, q] of [[wallMaterial('rubble'), G.rubble], [wallMaterial('brick'), G.brick], [wallMaterial('mud'), G.mud], [plainMaterial(), plain], [openingsMaterial(), wins]]) { const s = new Mesh(bakeLamps(q.build(), env.lamps), m); s.castShadow = s.receiveShadow = true; g.add(s); }
  return g;
}
