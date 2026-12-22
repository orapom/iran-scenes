// The windcatcher's chamber behind the hall, 4.4 m square: a stone dado, white panels with a pointed head, a ceiling of
// timbers radiating to the open foot of the shaft, and under it an octagonal marble basin whose water cools the falling
// air before it goes on to the hall (w20). Above, the shaft with its brick partitions up to the vents.
import { Mesh, BoxGeometry, CylinderGeometry } from 'three';
import { PL, CZ, TOWER, HB } from '../layout.js';
import { rect, persianArch, panel, edging, box, finish, flat, WORLD, merge, flip } from '../geom.js';
import { kit, bag, plan, room } from './kit.js';

export const meta = {
  id: 'dowlatabad-garden/windcatcher-chamber', name: { fa: 'حوض‌خانهٔ زیر بادگیر', en: 'Chamber under the windcatcher' }, kind: 'building-part', place: 'dowlatabad-garden', made: 'code',
  size: { w: 4.4, d: 6.4, h: 30 }, sources: ['ref w20', 'places/dowlatabad-garden/NOTES.md'], budget: { tris: 2500 },
};
const TOP = 5.2, X = 2.2, B0 = -6.9, B1 = -11.3, C = TOWER.z;
const oct = (r) => Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4; return [Math.sin(a) * r, C + Math.cos(a) * r]; });
export function build(ctx) {
  const K = kit(ctx), B = bag(K), sq = plan(1, [[-X, B0], [X, B0], [X, B1], [-X, B1]]);
  const { fr } = room(B, sq, PL, TOP, { k: 0.48, wall: 'white', floor: null, ceil: null, holes: { 0: [rect(-0.6, 0.6, PL, 2.85)] } });
  fr.forEach((f, i) => {
    B.add('marble', finish(i ? box(-X, X, PL, PL + 0.95, 0, 0.03) : merge([box(-X, -0.66, PL, PL + 0.95, 0, 0.03), box(0.66, X, PL, PL + 0.95, 0, 0.03)]), f, 0.5));
    for (const c of i ? [-1.38, 0, 1.38] : [-1.38, 1.38]) B.add('line', finish(edging(persianArch(c - 0.55, c + 0.55, PL + 1.1, 3.6, 0.6, 8), 0.035, 0.015, false), f, 0.6));
    B.add('plaster', finish(box(-X, X, 4.62, 4.74, 0, 0.06), f, 0.55));
  });
  B.add('brick', finish(flat(sq, PL, true, [oct(1.0)]), WORLD, 0.5));
  // the basin
  const ring = (ro, ri, y0, y1) => { const g = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, ap = Math.cos(Math.PI / 8); g.push(finish(box(-ro * Math.sin(Math.PI / 8), ro * Math.sin(Math.PI / 8), y0, y1, ri * ap, ro * ap), { cx: 0, cz: C, nx: Math.sin(a), nz: Math.cos(a) }, 0.62)); } return g; };
  B.add('marble', ...ring(1.0, 0.84, 0.2, PL + 0.4), finish(flat(oct(1.0), 0.25), WORLD, 0.4)); B.add('dark', finish(new CylinderGeometry(0.05, 0.07, 0.6, 8).translate(0, PL + 0.1, C), WORLD, 0.4));
  // the ceiling: boards, and timbers running from the walls to the edge of the shaft
  B.add('wood', finish(flat(sq, TOP, false, [oct(1.75)]), WORLD, 0.4)); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, l = X / Math.max(Math.abs(Math.sin(a)), Math.abs(Math.cos(a))) - 1.6; const g = new BoxGeometry(0.11, 0.15, l); g.translate(0, TOP - 0.08, 1.6 + l / 2); g.rotateY(a); g.translate(0, 0, C); B.add('wood', finish(g, WORLD, 0.55)); }
  // the shaft: its walls up to the roof, and the partitions crossing it
  const sh = flip(new CylinderGeometry(1.95, 1.75, HB - TOP, 8, 1, true).rotateY(Math.PI / 8).toNonIndexed()); sh.deleteAttribute('uv'); B.add('plaster', finish(sh.translate(0, (HB + TOP) / 2, C), WORLD, 0.4));
  for (const a of [0, 1, 2, 3]) { const g = new BoxGeometry(4.3, TOWER.ventTop - 9.5, 0.12); g.translate(0, (TOWER.ventTop + 9.5) / 2, 0); g.rotateY(a * Math.PI / 4); g.translate(0, 0, C); B.add('plaster', finish(g, WORLD, (u, y) => 0.12 + 0.35 * Math.max(0, (y - 20) / 12))); }
  const G = B.mesh(), w = new Mesh(finish(flat(oct(0.86), PL + 0.28), WORLD, 1), K.mats.water); w.userData.noCollide = true; G.add(w); G.userData.floor = G.getObjectByName('brick');
  return G;
}
