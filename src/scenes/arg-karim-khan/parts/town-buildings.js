// The town's buildings as plain blocks: the mapped outlines within about 180 m, and simpler blocks beyond them that fade into the haze.
import { BufferGeometry, Color, Float32BufferAttribute, Mesh, ShapeUtils, Vector2 } from 'three';
import { MAPPED, STOREY, fillers, hash } from '../town-layout.js';
import { ROW } from './town-north-row.js';
import { ID as MUNICIPALITY } from './town-municipality.js';
import { ID as JUSTICE } from './town-justice.js';
import { build as facade } from '../materials/town-facade.js';

export const meta = {
  id: 'arg-karim-khan/town-buildings', name: { fa: 'ساختمان‌های پیرامون ارگ', en: 'Buildings round the citadel' },
  kind: 'building', place: 'arg-karim-khan', made: 'code', size: { w: 1000, d: 1000, h: 14.7 },
  sources: ['OpenStreetMap outlines (sitemap-around.js)', 'pass 2 photo 020 (heights judged)'], budget: { tris: 40000 },
};
const WALLS = [0xcfc5b3, 0xc6bba8, 0xd6cebf, 0xbfb3a0, 0xc2ab8d, 0xb9a284, 0xcac4b8, 0xbdb5a6].map((c) => new Color(c)), ROOFS = [0xb5ada0, 0xa8a196, 0xbfb6a6].map((c) => new Color(c));

export function build(ctx, all = true) {
  const P = [], N = [], C = [], F = [], v = (x, y, z, n, c, f) => { P.push(x, y, z); N.push(...n); C.push(c.r, c.g, c.b); F.push(...f); };
  for (const b of all ? [...MAPPED.filter((b) => !(b.id in ROW) && b.id !== MUNICIPALITY && b.id !== JUSTICE), ...fillers()] : MAPPED.slice(0, 1)) {
    const pts = b.poly.map(([x, z]) => new Vector2(x, z)); if (ShapeUtils.area(pts) < 0) pts.reverse();
    const H = b.levels * STOREY, top = H + (b.near ? .75 : 0), wall = WALLS[Math.floor(hash(b.tone, 1) * WALLS.length)], roof = ROOFS[b.tone % 3];
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length], L = p.distanceTo(q), bays = Math.max(1, Math.round(L / 3.4)), n = [(q.y - p.y) / L, 0, -(q.x - p.x) / L], u0 = b.tone * 40 % 900 + i * 7, z = L < 2.2 ? 0 : b.levels;
      const a = [p.x, 0, p.y, n, wall, [u0, 0, z]], c = [q.x, 0, q.y, n, wall, [u0 + bays, 0, z]], d = [q.x, top, q.y, n, wall, [u0 + bays, top / STOREY, z]], e = [p.x, top, p.y, n, wall, [u0, top / STOREY, z]];
      for (const k of [a, d, c, a, e, d]) v(...k);
    });
    for (const t of ShapeUtils.triangulateShape(pts, [])) for (const k of [t[0], t[2], t[1]]) v(pts[k].x, H, pts[k].y, [0, 1, 0], roof, [0, 0, 0]);
  }
  const g = new BufferGeometry();
  for (const [k, a] of [['position', P], ['normal', N], ['color', C], ['facade', F]]) g.setAttribute(k, new Float32BufferAttribute(a, 3));
  const m = new Mesh(g, facade()); m.name = 'Town buildings';
  m.userData.applyColors = (col, n) => { m.material.userData.night.value = n > .02 ? n : 0; };
  return m;
}
