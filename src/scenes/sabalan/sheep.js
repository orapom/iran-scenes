// The Shahsevan flock: fat-tailed sheep with thick buff and brown fleeces and pale or dark faces, a few black goats
// among them; most graze with the head down in the grass, some walk, some look up, some lie. They keep together in
// tight uneven groups that drift slowly over the pasture.
import { SphereGeometry, CylinderGeometry, IcosahedronGeometry, Float32BufferAttribute, InstancedMesh, MeshLambertMaterial, Object3D, Color, Group } from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { simplex2, fbm2 } from './noise.js';
import { hazed } from './props.js';

export const meta = {
  id: 'sabalan/sheep', name: { fa: 'گوسفند دنبه‌دار', en: 'Fat-tailed sheep' }, kind: 'animal', place: 'sabalan', made: 'code',
  size: { w: 1.4, d: 0.5, h: 0.95 }, sources: ['refs aftabnews_035 (fleece, faces, grazing poses, grouping)'], budget: { tris: 900 },
};

const paint = (g, hex, k = 1) => { const c = new Color(hex), n = g.attributes.position, a = []; for (let i = 0; i < n.count; i++) { const s = 0.72 + 0.28 * Math.min(1, Math.max(0, (n.getY(i) - 0.25) / 0.45)); a.push(c.r * s * k, c.g * s * k, c.b * s * k); } g.setAttribute('color', new Float32BufferAttribute(a, 3)); g.deleteAttribute('uv'); return g.index ? g.toNonIndexed() : g; };
function wool(seed, sx, sy, sz, x, y, z) {
  const g = mergeVertices(new IcosahedronGeometry(1, 3).deleteAttribute('normal').deleteAttribute('uv')), p = g.attributes.position, n = simplex2(seed);
  for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + 0.1 * fbm2(n, a * 2.2 + b, c * 2.2 - b, 2) + 0.05 * n(a * 6 + b * 3, c * 6); p.setXYZ(i, a * k * sx + x, Math.max(-0.75, b) * k * sy + y, c * k * sz + z); }
  g.computeVertexNormals(); return g;
}
// pose: 'graze' | 'walk' | 'look' | 'lie'
export function sheepGeometry(pose, seed = 1, goat = false) {
  const lie = pose === 'lie', dy = lie ? -0.3 : 0, F = '#ffffff', D = '#8d8378';
  const parts = [paint(wool(seed, 0.52, goat ? 0.24 : 0.31, goat ? 0.17 : 0.26, 0, 0.64 + dy, 0), F), paint(wool(seed + 4, 0.24, 0.24, 0.2, 0.38, 0.68 + dy, 0), F)];
  if (!goat) parts.push(paint(wool(seed + 8, 0.12, 0.2, 0.17, -0.5, 0.56 + dy, 0), F));
  const down = pose === 'graze', hx = down ? 0.78 : 0.76, hy = (down ? 0.2 : 0.86) + dy * (down ? 0 : 1);
  const nk = new CylinderGeometry(0.085, 0.13, 0.42, 8); nk.rotateZ(down ? -2.35 : -0.85).translate(down ? 0.62 : 0.6, (down ? 0.44 : 0.78) + dy, 0); parts.push(paint(nk, F));
  const hd = new SphereGeometry(1, 10, 8).scale(0.155, 0.078, 0.07).rotateZ(down ? -1.05 : -0.45).translate(hx, hy, 0); parts.push(paint(hd, D));
  for (const s of [-1, 1]) {
    parts.push(paint(new SphereGeometry(1, 6, 5).scale(0.03, 0.018, 0.075).rotateX(s * 0.5).translate(hx - 0.07, hy + (down ? 0.1 : 0.05), s * 0.1), D));
    if (goat) parts.push(paint(new CylinderGeometry(0.006, 0.018, 0.24, 5).rotateZ(0.7).translate(hx - 0.13, hy + 0.14, s * 0.04), '#5a5248'));
    if (!lie) for (const x of [0.33, -0.34]) { const w = pose === 'walk' ? (x > 0 ? s : -s) * 0.28 : 0.03 * s; parts.push(paint(new CylinderGeometry(0.036, 0.024, 0.46, 6).rotateZ(w).translate(x + w * 0.2, 0.22, s * 0.13), D)); }
  }
  return mergeGeometries(parts);
}

export function flock(L, groups) {
  const mat = hazed(new MeshLambertMaterial({ vertexColors: true }), 0.45), r = rng(4242), all = [];
  const inRiver = (x, z) => L.river.dist(x, z) < L.river.width(x, z) * 0.5 + 1;
  for (const g of groups) {
    const cl = []; for (let i = 0; i < Math.ceil(g.n / 9); i++) { const a = r() * 6.28, d = Math.sqrt(r()); cl.push([g.x + Math.cos(a) * d * g.rx, g.z + Math.sin(a) * d * g.rz, r() * 6.28]); }
    for (let i = 0, t = 0; i < g.n && t < g.n * 30; t++) {
      const c = cl[Math.floor(r() * cl.length)], x = c[0] + (r() + r() - 1) * 4.5, z = c[1] + (r() + r() - 1) * 3.2;
      if (inRiver(x, z) || all.some((q) => Math.hypot(q.x - x, q.z - z) < 0.85)) continue;
      const k = r(), pose = g.lie && k < 0.4 ? 3 : k < (g.lie ? 0.55 : 0.68) ? 0 : k < 0.86 ? 1 : 2;
      all.push({ x, z, h: c[2] + (r() - 0.5) * 1.5, s: 0.85 + r() * 0.28, pose, goat: r() < 0.08, ph: r() * 20, v: g.lie ? 0 : 0.2 }); i++;
    }
  }
  const coat = ['#b89a72', '#cdb48c', '#a27e58', '#dccaa8', '#8a6242', '#e6dcc6', '#5e4531'].map((h) => new Color(h)), black = new Color('#1d1a18');
  const group = new Group(), o = new Object3D(), c = new Color(), sets = [];
  for (const [i, pose] of ['graze', 'walk', 'look', 'lie'].entries()) for (const goat of [false, true]) {
    const list = all.filter((q) => q.pose === i && q.goat === goat); if (!list.length) continue;
    const mesh = new InstancedMesh(sheepGeometry(pose, 3 + i, goat), mat, list.length); mesh.frustumCulled = false;
    list.forEach((q, k) => mesh.setColorAt(k, goat ? c.copy(black).multiplyScalar(1 + r()) : c.copy(coat[Math.floor(Math.pow(r(), 1.3) * 7)]).multiplyScalar(0.8 + r() * 0.3)));
    sets.push({ mesh, list }); group.add(mesh);
  }
  const put = (mesh, q, k) => { o.position.set(q.x, L.land(q.x, q.z) - 0.02, q.z); o.rotation.set(0, -q.h, 0); o.scale.setScalar(q.s); o.updateMatrix(); mesh.setMatrixAt(k, o.matrix); };
  for (const { mesh, list } of sets) list.forEach((q, k) => put(mesh, q, k));
  let last = 0, turn = 0;
  function place(t) {
    // only the walkers move, a few steps now and then; one group is placed again each frame
    if (!sets.length || t - last < 0.03) return; const dt = Math.min(0.1, t - last); last = t; turn++;
    for (const { mesh, list } of sets) {
      if (list[0].pose !== 1) continue; let moved = false;
      for (let k = 0; k < list.length; k++) { const q = list[k], w = q.v * Math.max(0, Math.sin(t * 0.13 + q.ph)) ** 2; if (w < 0.004) continue; q.h += Math.sin(t * 0.07 + q.ph) * 0.0012;
        const x = q.x + Math.cos(q.h) * w * dt, z = q.z + Math.sin(q.h) * w * dt; if (inRiver(x, z)) { q.h += 0.05; continue; } q.x = x; q.z = z; if ((k + turn) % 4 === 0) { put(mesh, q, k); moved = true; } }
      if (moved) mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, place, count: all.length };
}

export function build() { return flock({ land: () => 0, river: { dist: () => 99, width: () => 0 } }, [{ x: 0, z: 0, rx: 2, rz: 1.5, n: 12, lie: true }]).group; }
