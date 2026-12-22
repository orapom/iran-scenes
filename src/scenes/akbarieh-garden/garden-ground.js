// The garden beyond the court: its falling ground with irrigated plots, the paved avenue, the cross walks and the walk
// inside the walls, the two water channels, the middle basin in its small square with three risers, the mud-brick walls
// and the corner tower. Plan: layout.js.
import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group } from 'three';
import { AXIS, CROSS, GATE, level, MID, PLOTS, SQUARE, STEPS, WALL } from './layout.js';
import { Masonry } from './geometry.js';
import { box } from './colliders.js';
import { kit } from './kit.js';

export const meta = {
  id: 'akbarieh-garden/garden-ground', name: { fa: 'زمین، راه‌ها، جوی‌ها و دیوارهای باغ', en: 'Garden ground, walks, channels and walls' },
  kind: 'terrain', place: 'akbarieh-garden', made: 'code', size: { w: 90, d: 197, h: 4.5 },
  sources: ['places/akbarieh-garden/NOTES.md#the-garden-beyond-the-court', 'refs/img-02.jpg', 'refs/itto-14.jpg', 'refs/stewardship-plan.jpg'],
  budget: { tris: 90000 },
};
const Z0 = 24;                                         // the court's own approach is flat to here
const inPlot = (x, z) => PLOTS.some((p) => x > p.x[0] && x < p.x[1] && z > p.z[0] && z < p.z[1]);
// low banks between the flooded beds of the plots, running down the slope
export const soilY = (x, z) => level(z) - 0.03 + (inPlot(x, z) ? 0.09 * Math.max(0, Math.cos((x - 6.5) * Math.PI / 2.1)) ** 6 - 0.02 : 0);

function sheet(xs, zs, y) {
  const pos = [], idx = [], uv = [], nx = xs.length;
  zs.forEach((z, j) => xs.forEach((x, i) => {
    pos.push(x, y(x, z), z); uv.push(x, -z);
    if (i && j) { const q = j * nx + i; idx.push(q - nx - 1, q - 1, q, q - nx - 1, q, q - nx); }
  }));
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const steps = (a, b, d) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i, l) => a + (b - a) * i / Math.round((b - a) / d));

export function garden({ m, rng, water }) {
  const group = new Group(), walk = new Group(), stand = new Group(), walls = new Group(), r = rng(9031);
  group.name = 'The garden beyond the court'; walk.name = 'Garden walks and soil'; stand.name = 'Garden walls';
  const g = new Masonry(walk), w = new Masonry(stand);
  // the soil, and the open land outside the walls
  const soil = sheet(steps(WALL.east, WALL.west, 0.35), [...steps(2, STEPS.z, 2), ...steps(STEPS.z + 0.05, MID.z0, 0.7), ...steps(MID.z0 + 2, 198.4, 2)], soilY);
  g.add(soil, m.earth, false);
  g.add(sheet([-315, -140, -70, WALL.east - 0.2, WALL.west + 0.2, 80, 150, 315], [2, 24, 78, 82, 94, 140, 200, 260, 380], (x, z) => level(Math.min(z, 260)) - 0.12), m.earth, false);

  // a strip of paving that follows the slope
  const slab = (mat, x0, x1, z0, z1, lift, tint) => {
    const n = Math.max(1, Math.ceil((z1 - z0) / 12));
    for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n; g.quad(mat, [x0, level(b) + lift, b], [x1, level(b) + lift, b], [x1, level(a) + lift, a], [x0, level(a) + lift, a], tint); }
  };
  const flat = (mat, x0, x1, z0, z1, y, tint) => g.quad(mat, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], tint);
  const avenue = (z0, z1) => {
    slab(m.cobble, -AXIS.hw, AXIS.hw, z0, z1, 0, 0xf2ece4);
    // the walk's two bands of pale flags, and bricks on edge along its sides (itto-14)
    for (let z = z0; z < z1 - 0.1; z += 0.62) for (const s of [-1, 1]) {
      const x = s * (0.98 + r() * 0.02), h = 0.3 + r() * 0.02, e = Math.min(z + 0.595, z1), t = r() > 0.7 ? 0xbfb6a8 : r() > 0.5 ? 0xd8cdbb : 0xede3d1;
      g.quad(m.path, [x - h, level(e) + 0.012, e], [x + h, level(e) + 0.012, e], [x + h, level(z) + 0.012, z], [x - h, level(z) + 0.012, z], t);
    }
    for (const s of [-1, 1]) slab(m.brick, s * 2.11 - 0.07, s * 2.11 + 0.07, z0, z1, 0.045, 0xe7d8c9);
  };
  avenue(Z0, STEPS.z);
  avenue(MID.z1, GATE.z0);
  // three brick risers down to the square of the middle basin (img-02)
  for (let i = 0; i < STEPS.count; i++) {
    const z = STEPS.z + i * STEPS.run, y = level(STEPS.z) - i * STEPS.rise;
    g.box(m.brick, 0, y - 0.3, z + STEPS.run / 2, 5.2, 0.6, STEPS.run, i ? 0xd9c6b2 : 0xe7d8c9);
    for (let k = 0; k < 62; k++) g.box(m.brick, -2.56 + k * 0.084, y - 0.04, z + STEPS.run - 0.03, 0.072, 0.1 + r() * 0.012, 0.1, [0xb98d6c, 0xc9a07c, 0x9f7256, 0xd1ae8a][Math.floor(r() * 4)]);
  }
  // low retaining walls on both sides of the steps
  for (const s of [-1, 1]) w.box(m.brick, s * 4.4, (level(STEPS.z) + SQUARE) / 2 - 0.1, MID.z0 - 0.1, 3.6, level(STEPS.z) - SQUARE + 0.24, 0.3, 0xd9c6b2);
  // the square: an octagon of cobbles round the basin
  const { hx, z0, z1, cut, pool } = MID;
  const bands = [[z0, z0 + cut], [z0 + cut, z1 - cut], [z1 - cut, z1]];
  for (const [a, b] of bands) {
    const ha = a === z0 ? hx - cut : hx, hb = b === z1 ? hx - cut : hx;
    g.quad(m.cobble, [-hb, SQUARE + 0.02, b], [hb, SQUARE + 0.02, b], [ha, SQUARE + 0.02, a], [-ha, SQUARE + 0.02, a], 0xf2ece4);
  }
  // the basin: a square with cut corners, a pale rim, dark water
  const oct = (k) => { const a = pool.hx + k, b = pool.hz + k, c = pool.cut + k * 0.4; return [[-a + c, -b], [a - c, -b], [a, -b + c], [a, b - c], [a - c, b], [-a + c, b], [-a, b - c], [-a, -b + c]].map(([x, z]) => [x, z + MID.z]); };
  const outer = oct(0.38), inner = oct(0), lip = SQUARE + 0.2;
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8, p = (q, y) => [q[0], y, q[1]];
    w.quad(m.stone, p(inner[i], lip), p(inner[j], lip), p(outer[j], lip), p(outer[i], lip), 0xe9e2d6);
    w.quad(m.stone, p(outer[i], lip), p(outer[j], lip), p(outer[j], SQUARE), p(outer[i], SQUARE), 0xc9c0b2);
    w.quad(m.stone, p(inner[j], lip), p(inner[i], lip), p(inner[i], SQUARE - 0.5), p(inner[j], SQUARE - 0.5), 0x9ba08f);
  }
  water?.(inner, SQUARE + 0.1);
  box(walls, -pool.hx - 0.3, pool.hx + 0.3, SQUARE, SQUARE + 1.2, MID.z - pool.hz - 0.3, MID.z + pool.hz + 0.3);

  // cross walks and the walk inside the walls: beaten earth and fine gravel between brick edges
  for (const c of CROSS) for (const s of [-1, 1]) {
    const x0 = s * (c.z === MID.z ? hx : AXIS.hw), x1 = s < 0 ? WALL.east + 0.3 : WALL.west - 0.3, y = level(c.z) + 0.02;
    const [a, b] = x0 < x1 ? [x0, x1] : [x1, x0];
    flat(m.cobble, a, b, c.z - c.hw, c.z + c.hw, y, 0xe4d9ca);
    for (const e of [-1, 1]) g.box(m.brick, (a + b) / 2, y, c.z + e * c.hw, b - a, 0.12, 0.13, 0xe0cdb8);
  }
  for (const [x0, x1] of [[WALL.east + 0.3, WALL.east + 2.0], [WALL.west - 2.0, WALL.west - 0.3]]) slab(m.mud, x0, x1, 4, 198, 0.03, 0xf3e2cc);
  slab(m.mud, WALL.east + 0.3, WALL.west - 0.3, 196.4, 198.2, 0.035, 0xf3e2cc);
  slab(m.cobble, GATE.x0, GATE.x1, GATE.z0, 198.2, 0.02, 0xefe6da);

  // the water channels behind the pines: brick-lined, a hand's breadth of moving water, bridged by the cross walks
  for (const s of [-1, 1]) for (const [a, b] of [[4, CROSS[1].z - CROSS[1].hw], [CROSS[1].z + CROSS[1].hw, 78], [96, GATE.z0]]) {
    const x = s * AXIS.stream;
    for (const e of [-1, 1]) slab(m.brick, x + e * 0.31 - 0.07, x + e * 0.31 + 0.07, a, b, 0.05, 0xc9b39c);
    slab(m.channel, x - 0.24, x + 0.24, a, b, 0.005);
  }

  // mud-brick walls on a rough stone foot, stepping down with the ground, with a rounded weathered cap
  const run = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az), n = Math.ceil(len / 6);
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, x0 = ax + (bx - ax) * t0, x1 = ax + (bx - ax) * t1, za = az + (bz - az) * t0, zb = az + (bz - az) * t1;
      const lo = Math.min(level(za), level(zb)), y1 = lo + WALL.h + (r() - 0.5) * 0.05, along = Math.abs(bx - ax) > Math.abs(bz - az);
      const cx = (x0 + x1) / 2, cz = (za + zb) / 2, L = len / n + 0.02, dim = (t) => (along ? [L, t] : [t, L]);
      const put = (mat, y, h, t, tint) => { const [dx, dz] = dim(t); w.box(mat, cx, y + h / 2, cz, dx, h, dz, tint); };
      put(m.stone, lo - 0.5, 1.0, WALL.t + 0.08, 0xa89a88);
      put(m.mud, lo + 0.5, y1 - lo - 0.5, WALL.t, [0xf6e4cf, 0xefdac2, 0xfaead6][i % 3]);
      put(m.mud, y1, 0.09, WALL.t + 0.16, 0xe3cbb0);
      put(m.mud, y1 + 0.09, 0.07, WALL.t * 0.6, 0xd9c0a5);
      const [dx, dz] = dim(WALL.t + 0.1); box(walls, cx - dx / 2, cx + dx / 2, lo - 0.5, y1, cz - dz / 2, cz + dz / 2);
    }
  };
  run(WALL.east, 2, WALL.east, WALL.north); run(WALL.west, 2, WALL.west, WALL.north);
  run(WALL.east, WALL.north, -GATE.w / 2 + 0.1, WALL.north); run(GATE.w / 2 - 0.1, WALL.north, WALL.west, WALL.north);
  // the round tower at the north-east corner
  const ty = level(WALL.north);
  w.add(new CylinderGeometry(1.95, 2.25, 4.9, 24).translate(WALL.east, ty + 2.0, WALL.north), m.mud, true, 0xf1ddc6);
  w.add(new CylinderGeometry(2.1, 2.05, 0.2, 24).translate(WALL.east, ty + 4.5, WALL.north), m.mud, true, 0xdcc3a7);
  box(walls, WALL.east - 1.9, WALL.east + 1.9, ty - 0.5, ty + 3, WALL.north - 1.9, WALL.north + 1.9);
  g.finish(false); w.finish(true);
  group.add(walk, stand);
  return { group, walk, walls };
}

export function build(ctx) {
  const g = garden({ m: kit(ctx).m, rng: ctx.rng }).group; g.position.set(0, -SQUARE, -MID.z);
  const holder = new Group(); holder.add(g); return holder;
}
