// What drives through Shohada Square: saloons, yellow taxis and motorcycle riders, on the right-hand side and round the garden anticlockwise.
// Three ways, traced between the kerbs of the satellite plan: round the island; from South into North Shohada Street; and back. How many drive, and how
// fast, is by eye from the photos of the square. They wait for one another and for the visitor.
import { Group, InstancedMesh, Matrix4, Quaternion, Vector3, Color, CatmullRomCurve3 } from 'three';
import { Bufs, lite } from './geo.js';
import { mats } from './mats.js';
import { car, COLS } from './car.js';
import { rider } from './rider.js';
export const meta = {
  id: 'kazerun-bazaar/traffic', name: { fa: 'رفت‌وآمد میدان شهدا', en: 'Traffic of Shohada Square' }, kind: 'prop', place: 'kazerun-bazaar', made: 'code',
  size: { w: 280, d: 200, h: 1.7 }, sources: ['places/kazerun-bazaar/NOTES.md#traffic'], budget: { tris: 160000 },
};
const way = (pts, closed) => { const c = new CatmullRomCurve3(pts.map(([x, z]) => new Vector3(x, 0, z)), closed, 'centripetal'); c.arcLengthDivisions = 600; return { closed, len: c.getLength(), at: (s) => c.getPointAt(s), dir: (s) => c.getTangentAt(s) }; };
// scene x (east), z (south)
const RING = [[-183, -108], [-180, -95], [-171, -84], [-164.5, -73], [-157.5, -61.5], [-148, -55.8], [-136, -55.4], [-126, -61], [-119, -72], [-105, -84], [-96.5, -95], [-96.5, -106], [-105, -116.5], [-118, -121.5], [-135, -125], [-155, -125], [-172, -121.5]];
export const WAYS = [way(RING, true),
  way([[-328, -15.5], [-284, -44.5], [-238, -74.5], [-196, -103], [-184, -100], [-174, -88], [-167, -75.5], [-160, -61], [-149, -52.8], [-135, -52.4], [-123.5, -58.5], [-115.5, -71], [-102, -82], [-92.5, -94], [-86, -108], [-77, -128], [-63.5, -149], [-47.8, -167.4], [2.4, -214.4], [57, -263]], false),
  way([[52.5, -268.6], [-2.4, -219.6], [-52.2, -172.6], [-68.5, -154.5], [-79, -144.5], [-89, -143], [-98, -138.6], [-110, -133.4], [-125, -131], [-145, -130.5], [-165, -128], [-182, -120.5], [-198, -110], [-242, -79.5], [-331.7, -20.5]], false)];
// [way, start 0..1, speed m/s, kind: 0 taxi, 1 saloon, 2 rider, colour]
const CARS = [[0, 0.05, 5.4, 0], [0, 0.42, 5, 1, 0], [0, 0.72, 5.8, 1, 3], [1, 0.1, 8, 1, 0], [1, 0.38, 7, 0], [1, 0.62, 7.6, 1, 5], [1, 0.88, 8, 1, 2], [2, 0.12, 7.8, 1, 0], [2, 0.36, 7, 0], [2, 0.6, 7.4, 1, 6], [2, 0.85, 8, 1, 0]];
const RIDERS = [[0, 0.24, 6, 'shirt', [0.03, 0.12, 0.3]], [0, 0.58, 5.6, 'jacket', [0.3, 0.03, 0.03]], [1, 0.26, 7.4, 'tshirt', [0.02, 0.02, 0.025]], [1, 0.74, 7, 'shirt', [0.3, 0.03, 0.03]], [2, 0.48, 7.2, 'shirt', [0.02, 0.02, 0.025]]];
export function traffic(M, { still = false } = {}) {
  const g = new Group(); g.name = 'traffic';
  const L = [...CARS.map(([w, s, v, kind, c = 0]) => ({ w: WAYS[w], s: s * WAYS[w].len, v, kind, c: kind ? COLS[c] : COLS[1], half: 2.3 })), ...RIDERS.map(([w, s, v, outfit, col], i) => ({ w: WAYS[w], s: s * WAYS[w].len, v, kind: 2, half: 1, g: rider(M, { col, outfit, seed: 11 + i * 7 }) }))];
  const sets = [0, 1].map((kind) => {
    const mine = L.filter((o) => o.kind === kind), B = lite(), t = new Group(), shape = kind ? 2 : 0, e = shape ? 2.42 : 2.2; car(B, 0, 0, 0, kind ? [1, 1, 1] : COLS[1], { shape });
    for (const a of [-1, 1]) { B.of('glow').box(a * 0.6, 0.6, e, 0.2, 0.09, 0.02, { col: [1, 0.97, 0.88], skip: '' }); B.of('glow').box(a * 0.64, 0.68, -e, 0.18, 0.08, 0.02, { col: [0.75, 0.02, 0.01], skip: '' }); }
    B.meshes(M, t);
    return { mine, m: t.children.map((q) => { const m = new InstancedMesh(q.geometry, q.material, mine.length); m.name = `traffic ${q.name}`; m.frustumCulled = false; m.receiveShadow = true; m.count = 0; m.userData.noCollide = true; if (q.name === 'body') mine.forEach((o, i) => m.setColorAt(i, new Color(1, 1, 1))); g.add(m); return m; }) };
  });
  for (const o of L) { o.u = o.v; if (o.g) g.add(o.g); }
  const mat = new Matrix4(), q = new Quaternion(), UP = new Vector3(0, 1, 0), one = new Vector3(1, 1, 1), white = new Color(1, 1, 1), tint = new Color();
  const locate = (o) => { const p = o.w.at(Math.min(1, Math.max(0, o.s / o.w.len))), d = o.w.dir(Math.min(1, Math.max(0, o.s / o.w.len))); o.x = p.x; o.z = p.z; o.dx = d.x; o.dz = d.z; o.yaw = Math.atan2(d.x, d.z); };
  L.forEach(locate);
  g.userData.list = L;
  g.userData.update = (dt, cam) => {
    const see = cam.y > 6 ? 420 : 110, step = still ? 0 : Math.min(dt, 0.1); let any = false;
    if (step) L.forEach((o, i) => {
      let want = o.v; const ahead = (x, z, r, first) => { const ax = x - o.x, az = z - o.z, f = ax * o.dx + az * o.dz, t = Math.abs(ax * o.dz - az * o.dx); if (f > 0 && f < r + 9 && t < 1.5) want = Math.min(want, first ? o.v : Math.max(0, (f - r - 1.6) * 1.1)); };
      L.forEach((p, j) => { if (j === i) return; const mutual = (o.x - p.x) * p.dx + (o.z - p.z) * p.dz > 0; ahead(p.x, p.z, o.half + p.half, mutual && i < j);
        if (i > j && o.w !== p.w) for (const k of [0.7, 1.4, 2.1]) if (Math.hypot(o.x + o.dx * o.u * k - p.x - p.dx * p.u * k, o.z + o.dz * o.u * k - p.z - p.dz * p.u * k) < (o.half + p.half) * 0.75 && (p.x - o.x) * o.dx + (p.z - o.z) * o.dz > -1.5) want = Math.min(want, Math.max(1.5, p.u * 0.55)); });   // ways that meet: the later one lets the other in
      if (want < 0.3 && o.u < 0.3) o.wait = (o.wait || 0) + step; else if (o.go > 0) o.go -= step; else o.wait = 0;
      if (o.wait > 2.5 + i * 0.4) { o.go = 2.5; o.wait = 0; } if (o.go > 0) want = Math.max(want, 1.6);   // after a while one of those who block each other edges through
      if (cam.y < 3) ahead(cam.x, cam.z, o.half + 0.6);
      o.u += Math.max(-7 * step, Math.min(1.8 * step, want - o.u)); if (o.u < 0) o.u = 0; o.s += o.u * step; if (o.s > o.w.len) o.s -= o.w.len;
    });
    for (const o of L) { locate(o); o.seen = Math.hypot(o.x - cam.x, o.z - cam.z) < see && (o.w.closed || (o.s > 3 && o.s < o.w.len - 3)); any ||= o.seen; if (o.g) { o.g.visible = o.seen; if (o.seen) { o.g.position.set(o.x, -0.05, o.z); o.g.rotation.y = o.yaw; } } }
    for (const { mine, m } of sets) { let n = 0; for (const o of mine) { if (!o.seen) continue; mat.compose(new Vector3(o.x, 0, o.z), q.setFromAxisAngle(UP, o.yaw), one); for (const k of m) { k.setMatrixAt(n, mat); if (k.instanceColor) k.setColorAt(n, o.kind ? tint.setRGB(...o.c) : white); } n++; } for (const k of m) { k.count = n; if (n) { k.instanceMatrix.needsUpdate = true; if (k.instanceColor) k.instanceColor.needsUpdate = true; } } }
    g.visible = any;
  };
  g.userData.light = (col, night, lamps) => { const k = 0.1 + 0.34 * lamps; for (const o of L) if (o.g) { o.g.userData.man.applyColors(col, night); o.g.userData.man.setFill(0.55 * k, 0.47 * k, 0.36 * k); } };
  return g;
}
export function build(ctx) { const g = traffic(mats(ctx), { still: true }); g.userData.update(0, { x: -130, y: 1.6, z: -60 }); const o = new Group(); g.position.set(130, 0, 60); o.add(g); return o; }
