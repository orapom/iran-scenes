// The low doors between the rooms: a pine frame lining the opening, a raised threshold and one panelled leaf folded back
// flat on the passage side (r0362, r0271), at every cross wall and at the talar's side doors.
import { Group, Mesh, MeshStandardMaterial, Color } from 'three';
import { WINGS, FLOOR, TALAR } from '../wing-layout.js';
import { doorTimber } from '../materials/window-wood.js';
import { bar, merge } from './window-kit.js';
import { roomDepth } from './room-vault.js';
import { DOOR_HALF, DOOR_TOP } from './room-walls.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/room-door', name: { fa: 'در اتاق', en: 'Room door' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 1.4, d: .5, h: 2.3 },
  sources: ['inventory #38, #40: r0362 (the doors in line), r0271'], budget: { tris: 700 },
};
// Local frame: X along the wall, Z through it; `t` the wall's thickness, `h` half the opening, `top` its height
export function doorGeometry(t = .46, h = DOOR_HALF, top = DOOR_TOP) {
  const F = FLOOR, T = F + top, g = [], w = .075, z = t / 2;
  for (const e of [-1, 1]) g.push(bar(e > 0 ? h - .05 : -h, F, e > 0 ? h : -h + .05, T, z + .01, t + .02));
  g.push(bar(-h, T - .05, h, T, z + .01, t + .02));
  for (const s of [-1, 1]) { const f = s > 0 ? z + .035 : -z + .01; for (const e of [-1, 1]) g.push(bar(e > 0 ? h - .02 : -h - w, F, e > 0 ? h + w : -h + .02, T + w, f, .045)); g.push(bar(-h, T - .02, h, T + w, f, .045)); }
  // the leaf, folded back against the wall on the +Z side
  const x0 = h + .09, x1 = x0 + 2 * h - .12, f = z + .1; g.push(bar(x0, F + .04, x1, T - .06, f, .045));
  const mid = F + .95; for (const [a, b] of [[F + .16, mid - .08], [mid + .06, F + 1.45], [F + 1.57, T - .18]]) g.push(bar(x0 + .13, a, x1 - .13, b, f + .02, .03), bar(x0 + .19, a + .06, x1 - .19, b - .06, f + .035, .03));
  return merge(g);
}
export function build(ctx, wings = null, M = {}) {
  const root = new Group(); root.name = 'Room doors'; const list = [];
  if (!wings) list.push(doorGeometry());
  else for (const [k, wing] of Object.entries(wings)) {
    const r = RANGES[k], [v0, v1] = roomDepth(k), pt = (u, v) => r.o.map((c, i) => c + r.a[i] * u - r.n[i] * v), neg = (a) => a.map((c) => -c);
    // Z of the door looks along +u or -u, always into the passage
    const put = (u, v, dir, t, h, top) => list.push(doorGeometry(t, h, top).applyMatrix4(basis({ o: pt(u, v), a: dir > 0 ? neg(r.n) : r.n, n: dir > 0 ? r.a : neg(r.a) })));
    for (const b of wing.bays) {
      if (b.j > 0) put(b.u - b.s * b.half, (v0 + v1) / 2, b.kind === 'door' ? b.s : -b.s, .46, DOOR_HALF, DOOR_TOP);
      else put(b.s * (wing.talar + .425), (TALAR.door[0] + TALAR.door[1]) / 2, b.s, .85, (TALAR.door[1] - TALAR.door[0]) / 2, 2.25);
    }
  }
  const wood = doorTimber(), m = new Mesh(merge(list), M.finish ? M.finish('roomTimber', new MeshStandardMaterial({ map: wood.map, color: new Color(.8, .96, 1.4), roughness: .8 })) : wood);
  m.name = 'room doors'; m.receiveShadow = true; root.add(m);
  return root;
}
