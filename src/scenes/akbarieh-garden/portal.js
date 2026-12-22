// A white-plastered gate portal of the garden: brick piers, a pointed half-vault of plaster net work (diamond facets) over
// a round-headed way, small side niches, and a pair of white steel lattice leaves (lastsecond-11). Local frame: the
// passage runs along z, both faces alike. Used by the west gate and the north gate.
import { BufferGeometry, Float32BufferAttribute, Group, Matrix4 } from 'three';
import { arch, Masonry, rectangle } from './geometry.js';
import { kit } from './kit.js';

export const meta = {
  id: 'akbarieh-garden/portal', name: { fa: 'درگاه گچ‌کاری با رسمی‌بندی', en: 'Plastered portal with net vault' },
  kind: 'building-part', place: 'akbarieh-garden', made: 'code', size: { w: 5.2, d: 2.6, h: 6.1 },
  sources: ['refs/lastsecond-11.jpg', 'places/akbarieh-garden/NOTES.md#the-west-side'],
  budget: { tris: 9000 },
};

// the half vault: the pointed arch on the face curving down to a half ellipse on the springing line, in raised diamonds
function net(w, spring, rise, depth, n = 16, rows = 8) {
  const edge = arch(0, 0, w, spring, rise, true, n).slice(2), pos = [];
  const at = (i, j, lift = 0) => {
    const [x, y] = edge[Math.max(0, Math.min(n, i))], s = Math.max(0, Math.min(rows, j)) / rows * Math.PI / 2, k = 1 - lift;
    const z = -depth * Math.sin(s) * Math.sqrt(Math.max(0, 1 - (x / (w / 2)) ** 2));
    return [x * k, spring + (y - spring) * Math.cos(s) * k, z * k];
  };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= rows; j++) {
    if ((i + j) % 2) continue;
    const c = at(i, j, 0.05), q = [at(i + 1, j), at(i, j + 1), at(i - 1, j), at(i, j - 1)];
    for (let k = 0; k < 4; k++) {
      const p = q[k], t = q[(k + 1) % 4], u = p.map((v, d) => v - c[d]), v = t.map((e, d) => e - c[d]);
      const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], face = -N[0] * c[0] - N[1] * (c[1] - spring) + N[2] * (0.3 - c[2]);
      pos.push(...c, ...(face > 0 ? [...p, ...t] : [...t, ...p]));   // every facet looks into the vault
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}

export function portal(m, { w = 5.2, h = 6.0, door = 2.5, half = 1.3, open = [0, 0], y0 = -0.4 } = {}) {
  const group = new Group(), b = new Masonry(group), W = 3.5, spring = 2.75, rise = 2.25, depth = half - 0.12;
  const big = arch(0, 0, W, spring, rise, true, 22), way = arch(0, 0, door, 2.0, 0.72, false, 14);
  for (const s of [0, Math.PI]) {
    b.transform.copy(new Matrix4().makeRotationY(s)).setPosition(Math.sin(s) * half, 0, Math.cos(s) * half);
    b.face(m.plaster, rectangle(0, y0, W + 0.5, h - y0 - 0.35), [big], 0, 0xf4f0e6);
    for (const e of [-1, 1]) {
      const X = e * (W / 2 + 0.25 + (w - W - 0.5) / 4), t = (w - W - 0.5) / 2;
      b.box(m.brick, X, (h + y0) / 2, -0.1, t, h - y0, 0.36, 0xecdcc4);
      b.box(m.brick, X, 0.3 + y0 / 2, 0.02, t + 0.08, 0.9 - y0, 0.26, 0xcbb296);
      // the side walls of the niche, each with a small blind arch
      const small = arch(0, 0.55, 0.62, 1.7, 0.31, false, 8), keep = b.transform.clone();
      b.transform.multiply(new Matrix4().makeRotationY(-e * Math.PI / 2).setPosition(e * W / 2, 0, -depth / 2));
      b.face(m.brick, rectangle(0, y0, depth, spring - y0), [small], 0, 0xe2cfb6); b.face(m.plaster, small, [], -0.12, 0xd6cfc2);
      b.transform.copy(keep);
    }
    b.box(m.brick, 0, h - 0.18, -0.08, w, 0.36, 0.34, 0xe6d3b8);
    b.box(m.stone, 0, h + 0.04, -0.06, w + 0.16, 0.09, 0.46, 0xd6caba);
    b.face(m.plaster, rectangle(0, y0, W, spring - y0), [way], -depth, 0xeae5da);
    b.add(net(W, spring, rise, depth), m.plaster, true, 0xfdfaf3);
    // the flat corners between the half ellipse and the back wall
    const pts = Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [W / 2 * Math.cos(a), -depth * Math.sin(a)]; });
    for (let i = 0; i < 12; i++) b.quad(m.plaster, [pts[i][0], spring, pts[i][1]], [pts[i][0], spring, -depth], [pts[i + 1][0], spring, -depth], [pts[i + 1][0], spring, pts[i + 1][1]], 0xd8d2c6);
  }
  b.transform.identity();
  for (const e of [-1, 1]) {
    b.box(m.brick, e * (w / 2 - 0.01), (h + y0) / 2, 0, 0.03, h - y0, half * 2, 0xdccab0);
    b.box(m.plaster, e * (door / 2 + 0.01), 1.0 + y0 / 2, 0, 0.02, 2.0 - y0, 0.24, 0xe0dace);
  }
  b.box(m.mud, 0, h + 0.03, 0, w, 0.08, half * 2, 0xe3cbb0);
  // the leaves: white steel frames, a squared lattice over a solid panel
  for (const [i, s] of [-1, 1].entries()) {
    const L = door / 2 - 0.05, turn = open[i] * s;
    b.transform.copy(new Matrix4().makeRotationY(turn)).setPosition(s * (door / 2 - 0.02), 0, 0);
    const x = -s * L / 2;
    b.box(m.gateSteel, x, 0.42, 0, L - 0.06, 0.7, 0.03);
    for (const e of [-1, 1]) b.box(m.gateSteel, x + e * (L / 2 - 0.035), 1.02, 0, 0.07, 1.94, 0.05);
    for (const y of [0.09, 0.8, 1.96]) b.box(m.gateSteel, x, y, 0, L, 0.07, 0.05);
    for (let k = 1; k < 7; k++) for (let j = 0; j < 7; j++) {
      const X = x - L / 2 + k * L / 7, Y = 0.88 + j * 0.155;
      if ((k + j) % 2) b.box(m.gateSteel, X, Y + 0.05, 0, 0.022, 0.175, 0.025); else b.box(m.gateSteel, X, Y, 0, L / 7 + 0.02, 0.022, 0.025);
    }
  }
  b.transform.identity();
  b.finish(true);
  return group;
}

export function build(ctx) { return portal(kit(ctx).m, { open: [0, 1.2], y0: 0 }); }
