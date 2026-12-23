// Cloth thrown over something: the cover of a grave, the cloth on the roof of a zarih, a shawl over a rail. It falls in the solver and lies as it fell;
// outdoors its hanging sides stir in the wind.
import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { Cloth } from '../cloth.js';
import { designOf } from './designs.js';

export const meta = {
  id: 'shared/draped-cloth', name: { fa: 'روپوش و پارچهٔ انداخته', en: 'Draped cloth' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 4.6, d: 1.6, h: 1.2 }, budget: { tris: 40000 },
  sources: ['places/alaeddin-hossein-shrine/SOURCES.md nd18, int2015-1 (the green cloth on the zarih)', 'covers of graves in shrines; sizes are ours'],
};
// over: [x, y, z] the size of what it lies on; at: the middle of its top (one or many), turn; w, h: the cloth along x and along z; off: [x, z] how far its
// middle is from the box's (a shawl that hangs lower on one side). calm: 1 indoors (the usual case: one shape, nothing to compute), less outdoors.
export function drape(ctx, { design = 'green', over = [2, 0.5, 0.9], w = over[0] + 0.8, h = over[2] + 0.8, off = [0, 0], at = [[0, over[1], 0]], turn = 0, calm = 1, look = {}, cloth = {}, near = 2, still, wind, grid } = {}) {
  // a line of the cloth's points lies along every edge of the box, so the cloth never cuts one: its size gives way by a centimetre or two
  const fit = (l, b, o) => { const d = Math.max(0.045, Math.max(w, h) / 38); if (o || b < d * 3 || l <= b) return [l, Math.max(8, Math.min(40, Math.round(l / d) + 1))]; const m = Math.max(1, Math.round(b / 2 / d)), e = b / 2 / m, k = Math.max(m + 1, Math.round(l / 2 / e)); return [2 * k * e, 2 * k + 1]; };
  let nx, ny; [w, nx] = fit(w, over[0], off[0]); [h, ny] = fit(h, over[2], off[1]); const D = designOf(design, w, h), t = (i) => (Array.isArray(turn) ? turn[i] : turn), G = new Group(); G.name = 'drape';
  const c = new Cloth(ctx, { hang: 'over', over, off, w, h, grid: grid || [nx, ny], mass: 0.32, bend: 0.12, calm, near, still, wind, thick: 0.002, nearDist: 8, name: 'drape', ...D.cloth, ...cloth, look: { ...D.look, back: 'through', hoist: 0, thru: 0.05, hem: 0.012, hemEnd: 0.012, crease: 0.2, ...look }, items: at.map((p, i) => ({ at: p, turn: t(i) })) });
  G.add(c.object); G.userData.cloth = c; G.userData.materials = c.mats; G.userData.update = (a, b, cam) => c.update(a, b, cam); delete c.object.userData.update; return G;
}
export function build(ctx) {
  const G = new Group(), m = new MeshStandardMaterial({ color: '#b9b2a4', roughness: 0.8 }), box = (w, h, d, x, y) => { const q = new Mesh(new BoxGeometry(w, h, d).translate(x, y + h / 2, 0), m); q.castShadow = q.receiveShadow = true; G.add(q); };
  box(1.9, 0.55, 0.85, -1, 0); box(1.6, 0.05, 0.05, 1.5, 1); for (const x of [0.75, 2.25]) box(0.05, 1, 0.05, x, 0); const L = [drape(ctx, { over: [1.9, 0.55, 0.85], at: [[-1, 0.55, 0]], w: 2.7, h: 1.65, look: { fringe: 0.05, fringeOn: 'all', thread: '#c9a24c' } }), drape(ctx, { design: 'red', over: [1.6, 0.05, 0.05], at: [[1.5, 1.05, 0]], w: 1, h: 1.3, off: [0, 0.15] })];
  G.add(...L); return G;
}
