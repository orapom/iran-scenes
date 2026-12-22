// The plaster dressing of the three talars, laid on the plain walls of the Sculta model: a moulded string course at
// mid-height, tall blind niches with a panel over each above it, framed panels and a small stalactite niche below, the
// muqarnas cornice, the plank ceiling and the shahneshin. The three differ (inventory #37):
//   south  white restored plaster with its cornice (r0105)
//   north  cream plaster; the cornice is lost and the roof beams show round the boards (r0112, r0168)
//   west   weathered plaster with dark painted scrolls in the upper panels (r0416, r0339, r0212)
import { Group, Mesh, MeshStandardMaterial, Float32BufferAttribute } from 'three';
import { WINGS, FLOOR, TALAR } from '../wing-layout.js';
import { limePlaster } from '../materials/lime-plaster.js';
import { pinePlanks } from '../materials/pine-planks.js';
import { arabesque } from '../materials/arabesque-paint.js';
import { corniceGeometry } from './muqarnas-cornice.js';
import { shahneshinGeometry } from './shahneshin.js';
import { archFrame, archSheet, bar, sheet, merge, shadeRelief } from './window-kit.js';
import { RANGES, basis } from './ranges.js';

export const meta = {
  id: 'arg-karim-khan/talar-walls', name: { fa: 'گچ‌بری تالار', en: 'Talar plasterwork' },
  kind: 'building-part', place: 'arg-karim-khan', made: 'code', size: { w: 9.3, d: 6.7, h: 7.3 },
  sources: ['inventory #34-37', 'r0112, r0105: panels, string course, small stalactite niches', 'r0416, r0339: the upper panels and their painting'],
  budget: { tris: 60000 },
};

const { back: BACK, front: FRONT, door: DOOR_V } = TALAR;
const world = (g) => { const p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) uv.setXY(i, (Math.abs(n.getX(i)) > .65 ? p.getZ(i) : p.getX(i)) / 4, p.getY(i) / 4); return g; };

export function build(ctx, wings = null, M = {}) {
  const root = new Group(); root.name = 'Talar plasterwork';
  const planks = pinePlanks(), paint = arabesque(), dark = new MeshStandardMaterial({ color: 0x3a2a1e, roughness: 1 });
  const list = wings || { west: WINGS.west }, boards = [], painted = [], beams = [];
  for (const [k, wing] of Object.entries(list)) {
    const r = wings ? RANGES[k] : { o: [0, 0, 0], a: [1, 0, 0], n: [0, 0, 1] }, h = wing.talar, A = wing.alcove, plaster = [];
    const pt = (u, v) => r.o.map((c, i) => c + r.a[i] * u - r.n[i] * v), neg = (a) => a.map((c) => -c);
    const mid = (FRONT + BACK) / 2, len = BACK - FRONT;
    const faces = [{ f: { o: pt(h, mid), a: r.n, n: neg(r.a) }, L: len, s: 1 }, { f: { o: pt(-h, mid), a: neg(r.n), n: r.a }, L: len, s: -1 },
      { f: { o: pt((A + h) / 2, BACK), a: r.a, n: r.n }, L: h - A, back: true }, { f: { o: pt(-(A + h) / 2, BACK), a: r.a, n: r.n }, L: h - A, back: true }];
    for (const { f, L, s, back } of faces) {
      const m = basis(f), out = [], put = (...g) => out.push(...g), pics = [];
      // string course with a row of little brackets
      put(bar(-L / 2, 3.62, L / 2, 3.69, .1, .12), bar(-L / 2, 3.5, L / 2, 3.55, .03, .05));
      for (let i = 0, n = Math.floor(L / .11); i < n; i++) put(bar(-L / 2 + (i + .25) * L / n, 3.55, -L / 2 + (i + .75) * L / n, 3.62, .07, .09));
      // upper zone: blind niches and the panels over them
      const n = back ? 1 : 3, w = L / n;
      for (let i = 0; i < n; i++) {
        const c = -L / 2 + (i + .5) * w, a = { w: Math.min(1.12, w - .5), spring: 5.35, rise: .72 };
        const fr = archFrame(a, 0, .065, 3.72, .045, .05).translate(c, 0, 0); put(fr);
        const q = a.w / 2 + .07; put(bar(c - q, 6.2, c + q, 6.255, .035, .04), bar(c - q, 7.12, c + q, 7.175, .035, .04), bar(c - q, 6.255, c - q + .055, 7.12, .035, .04), bar(c + q - .055, 6.255, c + q, 7.12, .035, .04));
        for (const e of [-1, 1]) put(bar(c + e * (w / 2) - .02, 3.69, c + e * (w / 2) + .02, 7.2, .015, .02));
        if (k === 'west') {
          pics.push(sheet(c - q + .05, 6.25, c + q - .05, 7.12, .006));
          if (i === 1 || back) pics.push(archSheet(a, .06, 4.55, .006, (x, y) => [x / 1.2 + c, y / 1.2]).translate(c, 0, 0));
          if (!back && i < 2) pics.push(sheet(c + w / 2 - .24, 4.7, c + w / 2 + .24, 7.12, .005));
        }
      }
      // lower zone: framed panels, leaving the door free
      const frame = (x0, x1, y0, y1) => put(bar(x0, y0, x1, y0 + .05, .03, .04), bar(x0, y1 - .05, x1, y1, .03, .04), bar(x0, y0 + .05, x0 + .05, y1 - .05, .03, .04), bar(x1 - .05, y0 + .05, x1, y1 - .05, .03, .04));
      if (!back) {
        const dv = s * (mid - (DOOR_V[0] + DOOR_V[1]) / 2), W = (DOOR_V[1] - DOOR_V[0]) / 2;       // the door's middle on this wall
        frame(dv - W - .09, dv + W + .09, FLOOR, FLOOR + 2.36);
        const nx = -s * -1.15;                                                                    // the stalactite niche nearer the court
        frame(nx - .5, nx + .5, 2.45, 3.4); frame(nx - .5, nx + .5, FLOOR + .1, 2.3);
        const small = corniceGeometry(.88, { y0: 2.75, y1: 3.34, out: .13, pitch: .17 }); put(small.small.translate(nx, 0, 0), small.big.translate(nx, 0, 0));
      }
      if (k !== 'north' && !back) { const c = corniceGeometry(L, {}); put(c.small, c.big); if (k === 'west') { const again = corniceGeometry(L, {}).small; pics.push(again.translate(0, 0, .004)); } }
      plaster.push(...out.map((g) => shadeRelief(g).applyMatrix4(m))); painted.push(...pics.map((g) => g.applyMatrix4(m)));
    }
    const wall = basis({ o: pt(0, BACK), a: r.a, n: r.n }), lintel = basis({ o: pt(0, .89), a: neg(r.a), n: neg(r.n) });
    if (k !== 'north') { const c = corniceGeometry(2 * h, {}), d = corniceGeometry(2 * h, { y0: 7.95, y1: 8.34, out: .5, pitch: .4 }); plaster.push(...[c.small, c.big].map((g) => shadeRelief(g).applyMatrix4(wall)), shadeRelief(d.big).applyMatrix4(lintel)); }
    else for (const e of [-1, 1]) for (let i = 0; i < 9; i++) beams.push(bar(0, 8.3, 1, 8.42, .05, .1).applyMatrix4(basis(r, e > 0 ? h - 1 : -h, 0, -(1.1 + i * .48))));
    if (k === 'north') for (let i = 0; i < 18; i++) beams.push(bar(-.05, 8.3, .05, 8.42, .5, 1).applyMatrix4(basis(r, -h + .3 + i * .52, 0, -4.6)));
    // the string course and the frame round the alcove's arch
    plaster.push(shadeRelief(archFrame({ w: 2 * A + .16, spring: 4.75, rise: 2.24 }, 0, .08, 3.7, .04, .05, true)).applyMatrix4(wall));
    plaster.push(shadeRelief(shahneshinGeometry({ half: A, depth: k === 'west' ? 1.9 : 1.6, floor: FLOOR }), .9).applyMatrix4(basis({ o: pt(0, BACK + .5), a: r.a, n: r.n })));
    // boards: parallel to the front, inside the cornice
    const x = h - (k === 'north' ? .95 : .82), z0 = k === 'north' ? 1.0 : 1.36, z1 = k === 'north' ? 4.5 : BACK - .82, y = k === 'north' ? 8.28 : 8.33;
    const b = bar(-x, y, x, y + .04, -z0, z1 - z0), p = b.attributes.position, uv = b.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 1.32);
    boards.push(b.applyMatrix4(basis(r)));
    const mat = M[`lime${k[0].toUpperCase()}${k.slice(1)}Relief`] || Object.assign(limePlaster(), { vertexColors: true });
    const mesh = new Mesh(world(merge(plaster, true)), mat); mesh.name = `${k} talar plaster`; mesh.castShadow = false; mesh.receiveShadow = true; root.add(mesh);
  }
  const add = (l, mat, name) => { if (!l.length) return; const m = new Mesh(merge(l), mat); m.name = name; m.receiveShadow = true; m.userData.noCollide = true; root.add(m); };
  add(boards, planks, 'plank ceilings'); add(painted, paint, 'painted scrolls'); add(beams, dark, 'bare beams');
  root.userData.applyColors = (col, n) => planks.userData.setNight(n);
  return root;
}
