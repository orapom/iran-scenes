// The plaster walls of the rooms and passages behind the wing fronts. Wide rooms: a plain shelf at mid-height, blind
// arched niches between the vault's ribs above it, framed panels below, three niches on the back wall, a grey stone dado
// (r0261, r0263, r0255, r0362). Passages: low, with a small muqarnas cornice, a tall slot niche at the back and small
// niches on the sides (r0249, r0271, r0480). The two gilded west rooms and the first north rooms keep floral painting in
// their upper niches (r0468, r0254).
import { Group, Mesh } from 'three';
import { FLOOR } from '../wing-layout.js';
import { WALLSTAIR } from '../tower-layout.js';
import { limePlaster } from '../materials/lime-plaster.js';
import { arabesque } from '../materials/arabesque-paint.js';
import { roomBays, RIB } from './room-vault.js';
import { corniceGeometry } from './muqarnas-cornice.js';
import { archFrame, archSheet, bar, merge, shadeRelief } from './window-kit.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/room-walls', name: { fa: 'دیوار و تاقچهٔ اتاق‌ها', en: 'Room walls and niches' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 4.8, d: 6, h: 4.6 },
  sources: ['inventory #40: r0261, r0263, r0255 (rooms), r0249, r0271, r0480 (passages), r0362 (dado)'], budget: { tris: 60000 },
};
export const DOOR_HALF = .62, DOOR_TOP = 2.2, CEILING = 4.25;
const SHELF = 3.62;
const neg = (a) => a.map((c) => -c);

export function build(ctx, wings = null, M = {}) {
  const root = new Group(); root.name = 'Room walls';
  const plaster = [], dado = [], pics = [], list = wings ? Object.entries(wings) : [['west', { bays: [{ u: 0, half: 2.65, kind: 'wide', j: 1, s: 1 }] }]];
  for (const [k, wing] of list) {
    const r = wings ? RANGES[k] : { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, pt = (u, v) => r.o.map((c, i) => c + r.a[i] * u - r.n[i] * v), { v0, v1, ribs, pitch } = roomBays(k), mid = (v0 + v1) / 2, D = v1 - v0;
    for (const b of wing.bays) {
      const wide = b.kind === 'wide', half = b.half - .23, lastOne = !wing.bays.some((q) => q.s === b.s && q.j === b.j + 1), painted = wide && b.j === 1 && k !== 'south';
      // the two side walls: X runs along the room; `at(v)` is the place of a depth on this wall
      for (const e of [-1, 1]) {
        const outer = b.s * e > 0, hasDoor = outer ? !lastOne : true, talar = !outer && b.j === 0, x = talar && wing.talar ? Math.abs(b.u) - wing.talar - .85 : outer && lastOne ? half + .23 : half;
        const f = { o: pt(b.u + e * x, mid), a: e > 0 ? r.n : neg(r.n), n: e > 0 ? neg(r.a) : r.a }, m = basis(f), at = (v) => (e > 0 ? mid - v : v - mid), g = [], put = (...q) => g.push(...q);
        const door = hasDoor ? at(talar ? 3.7 : mid) : null, dw = DOOR_HALF + .12;
        const box = (x0, x1, y0, y1, t = .045, o = .03) => put(bar(x0, y0, x1, y0 + t, o, o + .01), bar(x0, y1 - t, x1, y1, o, o + .01), bar(x0, y0 + t, x0 + t, y1 - t, o, o + .01), bar(x1 - t, y0 + t, x1, y1 - t, o, o + .01));
        // a run of wall split round the door, for dado and panels
        const runs = door === null ? [[-D / 2, D / 2]] : [[-D / 2, door - dw], [door + dw, D / 2]];
        for (const [a, z] of runs) {
          if (z - a < .3) continue;
          dado.push(bar(a, FLOOR, z, FLOOR + (wide ? 1.12 : .85), .02, .03).applyMatrix4(m));
          const n = Math.max(1, Math.round((z - a) / 1.5)), w = (z - a) / n;
          for (let i = 0; i < n; i++) wide ? box(a + i * w + .12, a + (i + 1) * w - .12, FLOOR + 1.24, 3.5) : (box(a + i * w + .12, a + (i + 1) * w - .12, FLOOR + .97, 3.0), put(archFrame({ w: Math.min(.72, w * .5), spring: 2.62, rise: .24 }, 0, .04, 2.16, .05, .06).translate(a + (i + .5) * w, 0, 0)));
        }
        if (wide) {
          put(bar(-D / 2, SHELF, D / 2, SHELF + .07, .09, .1), bar(-D / 2, SHELF - .06, D / 2, SHELF, .045, .06));
          ribs.forEach((rv, i) => {
            const c = at(rv + pitch / 2), fw = pitch - RIB, w = fw - .24, arch = { w, spring: 4.95, rise: .72 };
            put(archFrame(arch, 0, .075, SHELF + .07, .06, .07, true).translate(c, 0, 0));
            if (painted && i < ribs.length - 1) pics.push(archSheet(arch, .075, SHELF + .5 + .3 * (i % 2), .006, (px, y) => [px / 1.2 + i * .37, y / 1.2]).translate(c, 0, 0).applyMatrix4(m));
          });
        } else {
          const c = corniceGeometry(D, { y0: 3.86, y1: CEILING - .005, out: .24, pitch: .3, coarse: true }); put(c.small, c.big, bar(-D / 2, 3.72, D / 2, 3.78, .04, .05), ...runs.map(([p, q]) => bar(p, 3.06, q, 3.1, .03, .04)));
        }
        plaster.push(...g.map((q) => shadeRelief(q).applyMatrix4(m)));
      }
      // the back wall
      const m = basis({ o: pt(b.u, v1), a: r.a, n: r.n }), g = [], W = 2 * half;
      const stair = !wide && b.j === 0 && wing.talar, sx = b.s * (k === 'west' ? .9 : WALLSTAIR.door - Math.abs(b.u));      // the way to the roof stair opens here, 1.1 m wide
      dado.push(...(stair ? [[-half, sx - .57], [sx + .57, half]].filter(([p, q]) => q - p > .02) : [[-half, half]]).map(([p, q]) => bar(p, FLOOR, q, FLOOR + (wide ? 1.12 : .85), .02, .03).applyMatrix4(m)));
      if (wide) {
        g.push(bar(-half, SHELF, half, SHELF + .07, .09, .1), bar(-half, SHELF - .06, half, SHELF, .045, .06));
        for (const c of [-1, 0, 1]) {
          const arch = { w: 1.12, spring: 4.5, rise: .5 }; g.push(archFrame(arch, 0, .07, SHELF + .07, .06, .07, true).translate(c * W / 3.15, 0, 0));
          const x0 = c * W / 3 - W / 6 + .12, x1 = x0 + W / 3 - .24; g.push(bar(x0, 2.34, x1, 2.385, .03, .04), bar(x0, 3.455, x1, 3.5, .03, .04), bar(x0, 2.385, x0 + .045, 3.455, .03, .04), bar(x1 - .045, 2.385, x1, 3.455, .03, .04));
        }
        if (painted) for (const c of [-.5, .5]) pics.push(bar(c * W / 1.575 - .2, 4.0, c * W / 1.575 + .2, 4.9, .008, .004).applyMatrix4(m));
      } else {
        const c = corniceGeometry(W, { y0: 3.86, y1: CEILING - .005, out: .24, pitch: .3, coarse: true }); g.push(c.small, c.big, bar(-half, 3.72, half, 3.78, .04, .05));
        g.push(archFrame({ w: .52, spring: 3.05, rise: .3 }, 0, .05, FLOOR + .86, .06, .07).translate(stair ? -.62 * b.s : 0, 0, 0), archFrame({ w: .95, spring: 3.2, rise: .4 }, 0, .05, FLOOR + .86, .035, .05).translate(stair ? -.62 * b.s : 0, 0, 0));
        for (const e of stair ? [-b.s] : [-1, 1]) g.push(archFrame({ w: .5, spring: 2.62, rise: .22 }, 0, .04, 2.16, .05, .06).translate(e * half * .7, 0, 0));
      }
      plaster.push(...g.map((q) => shadeRelief(q).applyMatrix4(m)));
    }
  }
  const add = (l, mat, name, color) => { if (!l.length) return; const m = new Mesh(merge(l, color), mat); m.name = name; m.receiveShadow = true; m.userData.noCollide = true; root.add(m); };
  add(plaster, M.limeRelief || Object.assign(limePlaster(), { vertexColors: true }), 'room plaster', true);
  add(dado, M.limeDado || limePlaster(), 'room dado'); add(pics, arabesque(true), 'painted niches');
  return root;
}
