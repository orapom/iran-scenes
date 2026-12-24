// The two guardian bulls at the front corners of the portico (part 5), looking north over the court: in the round in front, in relief along the
// portico's side walls, on a plinth. The beast is the Gate of All Nations' (gate-bull-body.js) at nine tenths, the plan's length and breadth (hundred-plan.js).
// Today the western one stands set up again with its head, its horns and ears gone, its wall of blocks behind it; of the eastern one the
// forelegs, breast and flank to about 3.4 m (photographs, the report's plates). As built both whole.
import { BLUE, columnPaint } from './column-paint.js';
import { Mesh, LOD, Float32BufferAttribute } from 'three';
import { HC, hallGroup, yF } from './hundred-plan.js';
import { SB, rnd } from './tachara-geo.js';
import { HALL } from './hundred-stone.js';
import { sculpt } from './gate-sculpt.js';
import { bullPrims, mirrorZ } from './gate-figures.js';
import { loss } from './gate-bull-body.js';
import { box, ell } from './gate-head-carving.js';

const S = 0.9, PL = 0.95, FRONT = -54.1;
export function hundredBulls(era = 'today') {
  const C = era === 'complete', { site, g } = hallGroup('hundred-bulls'), b = new SB(), mat = HALL.stone({ fresh: C, coat: true, seed: 6.6, tint: [0.98, 0.9, 0.8] }), jobs = [], Y = (y) => yF + y;
  for (const k of [-1, 1]) {
    const r = rnd(k + 4), U = (x) => k * (HC.pu + x), bx = (x0, x1, y0, y1, v0, v1, o) => b.box(Math.min(U(x0), U(x1)), Math.max(U(x0), U(x1)), Y(y0), Y(y1), v0, v1, o), rk = (x0, x1, y0, y1, v0, v1, o) => b.rock(Math.min(U(x0), U(x1)), Math.max(U(x0), U(x1)), Y(y0), Y(y1), v0, v1, o);
    // the plinth, two stones long
    for (const [v0, v1] of [[FRONT - 0.15, -51.0], [-50.99, -47.6]]) C ? bx(-0.68, 1.15, -0.2, PL, v0, v1, { id: r() }) : rk(-0.68, 1.15, -0.2, PL, v0, v1, { id: r(), fin: 0.7, amp: 0.04, wear: 0.05, step: 0.4, seed: v0 + k });
    // the wall of blocks behind the beast: as built up to the eaves; today in courses as they stand
    const top = C ? 12.1 : k < 0 ? 6.9 : 3.5; let y = 0;
    for (let j = 0; y < top - 0.05; j++) { const h = Math.min(top - y, 0.95 + r() * 0.5); let v = -53.3; const end = C ? -47.6 : -47.6 - Math.max(0, y - (k < 0 ? 4.2 : 2.2)) * 1.5; while (v < end - 0.05) { const l = Math.min(end - v, 1.3 + r() * 1.4); C ? bx(-0.07, 3.0, y + 0.002, y + h - 0.002, v + 0.002, v + l - 0.002, { id: r(), fin: 0.05, skip: '-y' }) : rk(0.02 + r() * 0.08, 2.1 + r() * 0.5, y, y + h - 0.01, v + 0.01, v + l - 0.01, { id: r(), fin: { all: 1, [k < 0 ? '+s' : '-s']: 0.3 }, amp: 0.07, wear: 0.05, step: 0.4, seed: v * 3 + y }); v += l; } y += h; }
    // the beast
    const cut = k > 0 ? [loss(box([-2.5, 4.62, 0], [4.6, 1.75, 2.2], 0.05, 0.03), 0.2, 2.6), loss(ell([0.1, 1.9, 0.5], [0.3, 0.5, 0.5], 0.03), 0.12, 3)] : [-1, 1].map((s) => loss(box([-0.1, 5.42, s * 1.12], [0.9, 0.7, 0.62], 0.05, 0.02), 0.05, 4)).concat(loss(box([-0.1, 5.98, 0], [1.4, 0.5, 1.5], 0.05, 0.03), 0.08, 3), loss(ell([-2.6, 2.3, 1.0], [0.8, 0.45, 0.3], 0.03), 0.14, 3));
    const prims = C ? bullPrims() : [...bullPrims(), ...cut], lod = new LOD(); lod.position.set(U(0.22), Y(PL), FRONT); lod.rotation.y = Math.PI / 2; lod.scale.setScalar(S); g.add(lod);
    jobs.push([lod, k > 0 ? mirrorZ(prims) : prims]);
  }
  const m = new Mesh(b.build(), mat); m.name = 'hundred-bull-stones'; HALL.casts(m); HALL.hook(m); g.add(m);
  const blue = C ? columnPaint(HALL.stone({ fresh: C, coat: true, seed: 6.6 }), { cx: HC.cx, cz: HC.cz, y: yF, centre: '', bands: [{ y0: PL + 0.35, y1: 9, a: BLUE, k: 0.72 }], tag: 'hb' }) : mat, bounds = [-6.3, -0.05, -1.35, 1.2, 5.8, 1.35], put = (lod, geo, d) => { const n = geo.attributes.position.count, s = new Float32Array(n * 2), rg = geo.attributes.aReg; for (let i = 0; i < n; i++) { s[i * 2] = 0.55; s[i * 2 + 1] = rg && rg.getX(i) > 8.5 ? 1.6 : 0; } geo.setAttribute('aS', new Float32BufferAttribute(s, 2)); const q = new Mesh(geo, blue); q.name = 'hundred-bull'; if (!d) HALL.casts(q); lod.addLevel(q, d); };
  site.userData.ready = Promise.all(jobs.map(async ([lod, prims]) => { put(lod, await sculpt({ prims, cell: 0.14, bounds, noise: 0 }), 60); put(lod, await sculpt({ prims, cell: 0.05, bounds, noise: C ? 0.003 : 0.008 }), 0); }));
  return site;
}
export const meta = {
  id: 'persepolis-site/hundred-bulls', name: { fa: 'گاوهای نگهبان ایوان صدستون', en: 'The guardian bulls of the portico' }, kind: 'statue', place: 'persepolis-site', made: 'code',
  size: { w: 58, d: 6.6, h: 6.9 }, sources: ['src/scenes/persepolis-site/PLAN.md#part-5-the-hall-of-a-hundred-columns'], budget: { tris: 400000 },
};
export function build(ctx = {}) { return hundredBulls(ctx.era); }
