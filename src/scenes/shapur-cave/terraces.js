// The terraces' masonry of 1958 (today only): rubble walls that hold the four levels, and the flights between them: 10, 8 and 7 steps to the
// statue's terrace, 12 more down to the passage. Places and heights read from solved photos and the panorama (NOTES.md "terraces").
import { BoxGeometry, BufferAttribute, Group, Mesh, PlaneGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LEVEL as L, RIM as R } from './plan.js';
import { build as rock } from './rock.js';
export const meta = {
  id: 'shapur-cave/terraces', name: { fa: 'دیوارها و پله‌های سکوها', en: 'Terrace walls and steps' }, kind: 'building-part', place: 'shapur-cave', made: 'code',
  size: { w: 41, d: 45, h: 6.9 }, sources: ['places/shapur-cave/NOTES.md#terraces'], budget: { tris: 26000 },
};
// a wall face from x0 to x1 at z, rough and with a ragged top; faces -z (into the cave)
function wall(x0, x1, y0, y1, z, r) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.22)), g = new PlaneGeometry(x1 - x0, y1 - y0, n, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = (p.getY(i) + (y1 - y0) / 2) / (y1 - y0), w = Math.sin(u * 5.1) * 0.02 + Math.sin(u * 2.3 + v * 7) * 0.025 + (r() - 0.5) * 0.02; p.setZ(i, w); if (v > 0.99) { p.setY(i, p.getY(i) + 0.02 + 0.05 * r()); p.setZ(i, w - 0.05); } }
  g.rotateY(Math.PI); g.translate((x0 + x1) / 2, (y0 + y1) / 2, z - 0.07); return [g.toNonIndexed()];
}
function side(x, y0, y1, z0, z1, dir) { const g = new PlaneGeometry(z1 - z0, y1 - y0, 10, 5); g.rotateY(dir * Math.PI / 2); g.translate(x, (y0 + y1) / 2, (z0 + z1) / 2); return g.toNonIndexed(); }
// n steps going down from y1 at zTop towards -z; each a slab of its own, a little worn and uneven
function flight(x0, x1, y1, y0, zTop, n, tread, r) {
  const out = [], h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const m = Math.max(1, Math.round((x1 - x0) / 1.3)), w = (x1 - x0) / m; for (let k = 0; k < m; k++) { const t = 0.012 * (r() - 0.5), g = new BoxGeometry(w - 0.012, h + 0.12, tread + 0.08, 4, 1, 2), p = g.attributes.position; for (let q = 0; q < p.count; q++) if (p.getY(q) > 0) p.setY(q, p.getY(q) - 0.02 * r() * (p.getZ(q) < 0 ? 1.4 : 0.4)); g.translate(x0 + (k + 0.5) * w, y1 - h * i - h - (h + 0.12) / 2 + h + t, zTop - tread * (i + 0.5)); out.push(g.toNonIndexed()); } }
  return out;
}
const one = (list) => { for (const g of list) { g.deleteAttribute('uv'); } const g = mergeGeometries(list); g.computeVertexNormals(); return g; };
export function build(ctx) {
  const r = ctx.rng ? ctx.rng(58) : Math.random, g = new Group(), W = [], S = []; g.name = 'terraces';
  W.push(...wall(-11.2, 27, L.t2 - 0.35, L.t1, R.t1, r), ...wall(-13.6, 17.8, L.t3 - 0.35, L.t2, R.t2, r), ...wall(-11.75, 9.62, L.t4 - 0.4, L.t3, R.t3, r), ...wall(-12.6, 9, L.foot - 0.5, L.t4, R.t4, r));
  // T1 to T2: ten low steps under a raised landing; T2 to T3: eight; T3 to T4: seven at either end, by the cave's walls; T4 to the dark: twelve
  const lay = [[1.3, 5.1, L.t1 + 0.12, L.t2, R.t1 + 0.55, 10, 0.29], [-1.4, 2, L.t2 + 0.03, L.t3, R.t2, 8, 0.29], [9.6, 12.5, L.t3 + 0.02, L.t4, R.t3, 7, 0.33], [-13.7, -11.75, L.t3 + 0.02, L.t4, R.t3, 7, 0.33], [-1.2, 1.8, L.t4 + 0.02, L.foot, R.t4, 12, 0.29]];
  for (const [x0, x1, y1, y0, z, n, t] of lay) {
    S.push(...flight(x0, x1, y1, y0, z, n, t, r));
    // the cheeks: a stepped rubble side under each flight
    for (let i = 0; i < n; i++) { const top = y1 - (y1 - y0) / n * (i + 1) + 0.02, a = z - t * (i + 1), b = z - t * i; W.push(side(x0 + 0.02, y0 - 0.5, top, a, b, -1), side(x1 - 0.02, y0 - 0.5, top, a, b, 1)); }
  }
  const walls = new Mesh(one(W), rock(ctx, { kind: 'wall', color: 0xaca396 })), steps = new Mesh(one(S), rock(ctx, { kind: 'stone', color: 0xaaa59c, bump: 0.35, tone: 0.3 })); walls.name = 'walls'; steps.name = 'steps';
  g.add(walls, steps); g.userData.walk = [steps]; return g;
}
