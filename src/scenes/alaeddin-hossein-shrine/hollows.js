// What closes an opening one looks into until the room behind it has come: a plain closed box in the room's own colours. Without it the sky stood in the tomb's door and in the mosque's (seen with every late part
// held back, 30 Dec 2026; the side iwans have theirs in sides.js, after the owner's phone picture of 29 Dec). Each goes the moment its room is shown.
import { BackSide, Group } from 'three';
import { shared } from './context.js';
import { Bag, box } from './kit.js';
import { MASJED } from './rooms-plan.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/hollows', name: { fa: 'پوشش درگاه‌ها هنگام بارگیری', en: 'What closes the doorways while loading' },
  kind: 'building-part', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 17.5, d: 14.3, h: 5 }, sources: ['ours: no thing of the place, only a stand-in'], budget: { tris: 60 },
};
// by the part each one waits for
export function build(ctx) {
  const { M } = shared(ctx), Q = MASJED, room = (name, walls, floor, x0, x1, y0, y1, z0, z1) => {
    const B = new Bag(name), f = 0.03; for (const m of [walls, floor]) m.side = BackSide; B.add(floor, box(x0, x1, y0 - 0.02, y0, z0, z1)); B.add(walls, box(x0, x1, y0 - f, y1, z0, z1)); const G = B.group(false); G.traverse((o) => { o.userData.noCollide = true; }); return G; };
  return { tomb: room('hollow-tomb', M.hollowGold, M.hollowRug, -2.3, 2.3, 0.03, 5, -8.6, 5.7), rooms: room('hollow-mosque', M.hollowPale, M.hollowStone, Q.x0 + 0.02, Q.x1, Q.f, 5.6, Q.z0, Q.z1) };
}
export const parts = (ctx) => { const G = new Group(), H = build(ctx); for (const o of Object.values(H)) G.add(o); return G; };
