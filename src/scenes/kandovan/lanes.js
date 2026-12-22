// The lanes of Kandovan as people walk them: rough stone steps wherever the lane is steep, laid paving between, dry walls
// along the terraces, wooden and concrete poles with their lamps, and the wires strung between them (ra-Kandova4, c55, c68, c70, c51).
import { BufferGeometry, BufferAttribute, Group, LineBasicMaterial, LineSegments, Mesh, Vector3 } from 'three';
import { heights, walkLine, inRock } from './heights.js';
import { Geo } from './geo.js';
import { wallMaterial, plainMaterial } from './walls.js';
import { bakeLamps } from './mats.js';
import { rng } from '../../tex.js';

export const meta = {
  id: 'kandovan/lanes', name: { fa: 'کوچه‌ها و پله‌ها', en: 'Lanes and steps' }, kind: 'building-part', place: 'kandovan', made: 'code',
  size: { w: 470, d: 110, h: 45 }, sources: ['places/kandovan/NOTES.md#streets-and-lanes'], budget: { tris: 60000 },
};
// long dry-stone terrace walls on the open slope west of the village and over the street (photograph c66, satellite view)
const WALLS = [[[-262, 24], [-235, 30], [-205, 34], [-180, 36]], [[-250, 10], [-215, 14], [-186, 14]], [[-240, 44], [-215, 50], [-196, 52]], [[-225, -8], [-200, 0], [-176, 4]], [[-100, 62], [-88, 64], [-76, 60]], [[270, 40], [276, 60], [282, 82]], [[284, 20], [300, 30], [312, 44]]];
const SODIUM = [1, 0.6, 0.24], WHITE = [0.82, 0.9, 1];
export function build(ctx, env = { lamps: [] }) {
  const T = heights(), g = new Group(), stone = new Geo(), pl = new Geo(), r = rng(5801), R = (a, b) => a + r() * (b - a), up = new Vector3(0, 1, 0), no = () => [0, 0], tops = [], posts = [];
  const at = (G, x, y, d, dx, dd) => G.setFrame(new Vector3(x, y, -d), new Vector3(-dd, 0, -dx), up, new Vector3(-dx, 0, dd));   // facing back along the way (dx, dd)
  for (const l of T.lanes) {
    let P = walkLine(l.line, 0.36), y = null; const up1 = T.height(P[P.length - 1][0], P[P.length - 1][1]) > T.height(P[0][0], P[0][1]); if (!up1) P = P.map((p) => [p[0], p[1], -p[2], -p[3]]).reverse();
    const tone = [0.36, 0.315, 0.255].map((v) => v * R(0.88, 1.12)), wd = R(0.85, 1.12); let k0 = 0;
    for (let k = 0; k < P.length; k++) {   // a tread wherever the ground has climbed a riser since the last
      const [x, d, dx, dd] = P[k], h = T.height(x, d); if (y == null) { y = h; k0 = k; continue; }
      if (h - y < 0.17) { if (h < y - 0.1) y = h; continue; }
      const run = Math.max(0.3, (k - k0) * 0.36), e = R(-0.06, 0.06), steep = run < 1.6;
      at(stone, x, 0, d, dx, dd);
      if (steep) stone.box(-wd + e, wd + e, y - 0.5, h + 0.21, -run - 0.08, 0.02, 'flrt', (f, a, b, c) => (f === 't' ? [a + k, c] : [a + c + k, b]), (f) => tone.map((v) => v * (f === 't' ? 1.12 : 0.8) * R(0.94, 1.06)));
      y = h; k0 = k;
    }
    for (let k = 25; k < P.length - 10; k += Math.floor(R(48, 80))) poles(P[k]);
  }
  function poles(p) { const s = r() < 0.5 ? -1 : 1, x = p[0] - p[3] * s * 1.45, d = p[1] + p[2] * s * 1.45; if (T.houses.some((h) => Math.abs((x - h.x) * h.rx + (d - h.d) * h.rd) < h.w / 2 + 0.3 && Math.abs((x - h.x) * h.fx + (d - h.d) * h.fd) < h.dp / 2 + 0.3)) return; pole(x, d, R(6, 7.2), -p[2], r() < 0.8); }
  function pole(x, d, h, dir, lamp, big) {
    const y = T.height(x, d), a = R(0, 6), c = big ? [0.42, 0.4, 0.37] : [0.24, 0.18, 0.125], w = big ? 0.13 : 0.085; pl.setFrame(new Vector3(x, y, -d), new Vector3(Math.cos(a), 0, Math.sin(a)), up, new Vector3(-Math.sin(a), 0, Math.cos(a)));
    pl.box(-w, w, -0.5, h * 0.5, -w, w, 'flrb', no, () => c); pl.box(-w * 0.75, w * 0.75, h * 0.5, h, -w * 0.75, w * 0.75, 'flrbt', no, () => c); pl.box(-0.55, 0.55, h - 0.5, h - 0.4, -0.05, 0.05, 'flrbtd', no, () => c);
    posts.push([x, -d, w + 0.05]); tops.push([x, y + h - 0.4, -d]);
    if (lamp) { const q = r() < 0.18 ? WHITE : SODIUM, ly = h - 1.0; pl.box(-0.03, 0.03, ly, ly + 0.06, 0, 1.0, 'flrtd', no, () => [0.3, 0.3, 0.3]); pl.box(-0.1, 0.1, ly - 0.07, ly + 0.07, 0.8, 1.25, 'flrtb', no, () => [0.55, 0.55, 0.52]); const X = x - Math.sin(a), Z = -d + Math.cos(a); env.lamps.push({ x: X, y: y + ly - 0.12, z: Z, I: big ? 2.0 : 1.9, L: big ? 8 : 6.5, c: q, bulb: 1.5 }); }
  }
  for (const id of ['street', 'quay', 'west-lane']) { const rd = T.roads.find((q) => q.id === id); let k = 6; for (; k < rd.pts.length - 3; k += 12) { const p = rd.pts[k], s = id === 'quay' ? -1 : 1, x = p[0] - p[4] * (rd.w + 0.35) * s, d = p[1] + p[3] * (rd.w + 0.35) * s; if (Math.abs(x) > 270) continue; pole(x, d, 7.6, 0, true, true); } }
  // floodlights at the foot of the rock, a few only: warm, white, and the one magenta group of night-commons.jpg
  for (const [x, d, c, i] of [[-92, 106, SODIUM, 2.4], [-52, 98, SODIUM, 2.2], [-28, 99, [1, 0.2, 0.85], 2.4], [-20, 101, [1, 0.25, 0.9], 2.2], [22, 99, SODIUM, 2.4], [48, 95, WHITE, 1.6], [70, 96, SODIUM, 2.6], [104, 99, SODIUM, 2.2], [128, 103, WHITE, 1.5], [150, 107, SODIUM, 2.4], [182, 101, SODIUM, 2.2]]) env.lamps.push({ x, y: T.height(x, d) + 1.2, z: -d, I: i, L: 9, c });
  // wires: each pole to its two nearest neighbours, sagging
  const lp = [], seen = new Set();
  tops.forEach((a, i) => { tops.map((b, j) => [Math.hypot(b[0] - a[0], b[2] - a[2]), j]).filter((q) => q[1] !== i && q[0] < 46).sort((p, q) => p[0] - q[0]).slice(0, 2).forEach(([len, j]) => { const k = Math.min(i, j) * 999 + Math.max(i, j); if (seen.has(k)) return; seen.add(k); const b = tops[j]; for (const o of [-0.4, 0, 0.4]) { let p = null; for (let s = 0; s <= 10; s++) { const t = s / 10, q = [a[0] + (b[0] - a[0]) * t + o * 0.6, a[1] + (b[1] - a[1]) * t - 4 * t * (1 - t) * len * (0.02 + (o + 0.4) * 0.006), a[2] + (b[2] - a[2]) * t + o * 0.6]; if (p) lp.push(...p, ...q); p = q; } } }); });
  // the terrace walls: the long ones, and short ones holding each patch of level ground among the houses
  const walls = WALLS.slice(), inH = (x, d, m) => T.houses.some((h) => Math.abs((x - h.x) * h.rx + (d - h.d) * h.rd) < h.w / 2 + m && Math.abs((x - h.x) * h.fx + (d - h.d) * h.fd) < h.dp / 2 + m), ways = [...T.lanes, ...T.roads];
  for (let k = 0, n = 0; k < 2600 && n < 150; k++) {
    const x = R(-225, 275), d = R(18, 104), len = R(4, 13), gx = T.height(x + 3, d) - T.height(x - 3, d), gd = T.height(x, d + 3) - T.height(x, d - 3), l = Math.hypot(gx, gd); if (l < 1.5 || gd < 0) continue;
    const tx = gd / l, td = -gx / l, L = []; let ok = true; for (let s = -len / 2; s <= len / 2 + 0.1; s += len / 5) { const p = [x + tx * s, d + td * s + Math.sin(s * 0.4 + k) * 0.4]; if (inH(p[0], p[1], 0.9) || inRock(p[0], p[1]) > -1 || ways.some((w) => w.pts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < w.w + 1.4))) { ok = false; break; } L.push(p); }
    if (ok) { walls.push(L); n++; }
  }
  for (const L of walls) { const P = walkLine(L, 2.2); for (let k = 1; k < P.length; k++) { const [ax, ad] = P[k - 1], [bx, bd] = P[k], dx = bx - ax, dd = bd - ad, l = Math.hypot(dx, dd) || 1, mx = (ax + bx) / 2, md = (ad + bd) / 2, y = T.height(mx + dd / l * 1.2, md - dx / l * 1.2), h = R(1.0, 1.7), t = R(0.85, 1.05); stone.setFrame(new Vector3(mx, y, -md), new Vector3(dx / l, 0, -dd / l), up, new Vector3(dd / l, 0, dx / l)); stone.box(-l / 2 - 0.1, l / 2 + 0.1, -0.6, h, -0.55, 0, 'flrtb', (f, x, yy, z) => (f === 't' ? [x + k * 2.2, z] : [x + z + k * 2.2, yy]), () => [0.33 * t, 0.285 * t, 0.225 * t]); } }
  const m1 = new Mesh(bakeLamps(stone.build(), env.lamps), wallMaterial('rubble')), m2 = new Mesh(bakeLamps(pl.build(), env.lamps), plainMaterial()); for (const m of [m1, m2]) { m.castShadow = m.receiveShadow = true; g.add(m); } m2.userData.noCollide = true;
  const wg = new BufferGeometry(); wg.setAttribute('position', new BufferAttribute(new Float32Array(lp), 3)); const wire = new LineSegments(wg, new LineBasicMaterial({ color: 0x1c1a18, transparent: true, opacity: 0.34 })); wire.userData.noCollide = true; g.add(wire);
  g.userData.ground = [m1]; g.userData.posts = posts; g.userData.applyColors = (col, night) => { wire.material.opacity = 0.34 - 0.2 * night; };
  return g;
}
