// Broken tilth between the rows (photos 09, 14, 19): matte clods 2 to 10 cm across, the big ones apart, smaller ones packed in
// between, half sunk, crumbs in the gaps. Made as small patches, one furrow wide and half a metre long, laid along the furrows
// round whoever looks, at three levels of detail (they cast no shadow of their own: the shadow map is too coarse for them and speckles; their feet are dark instead); one patch in ten holds crumbs only, where the earth has settled.
import { BufferGeometry, Float32BufferAttribute, InstancedMesh, Matrix4, Group, Vector3 } from 'three';
import { hash, smooth } from './shade.js';
import { ROW, soilHeight, clodGeometry, clodMaterial } from './soil.js';
import { SKEW, FIELD, onTrack, across } from './plan.js';

export const meta = {
  id: 'saffron-fields/tilth', name: { fa: 'کلوخ‌های شخم', en: 'Broken tilth' }, kind: 'terrain', place: 'saffron-fields',
  made: 'code', size: { w: 20, d: 20, h: 0.06 }, sources: ['NOTES.md'], budget: { tris: 420000 },
};
const LONG = 0.5, KINDS = 5, NEAR = [1.7, 4.3, 9.6];
const balls = []; const ball = (d, s) => (balls[d * 8 + s] ??= clodGeometry(d, s));
// the clods of one patch: x across the furrow (0 its middle), z along it, radius; big ones first, each beside the others
function lay(kind) {
  const L = [], bare = kind === KINDS - 1, put = (n, r0, r1, wide, salt) => {
    for (let i = 0, t = 0; i < n && t < n * 30; t++) {
      const r = r0 + (r1 - r0) * hash(t, kind, salt) ** 1.4, x = (hash(t, kind, salt + 1) - 0.5) * 2 * (wide - r * 0.6), z = (hash(t, kind, salt + 2) - 0.5) * LONG;
      if (L.some((c) => { const dz = Math.abs(z - c.z), d = Math.hypot(x - c.x, Math.min(dz, LONG - dz)); return d < 0.72 * (r + c.r); })) continue;
      L.push({ x, z, r, s: hash(t, kind, salt + 3), a: hash(t, kind, salt + 4) }); i++;
    }
  };
  if (!bare) { put(2 + kind % 3, 0.03, 0.05, 0.09, 700); put(12, 0.016, 0.028, 0.11, 710); put(38, 0.008, 0.016, 0.125, 720); }
  put(bare ? 110 : 80, bare ? 0.003 : 0.004, bare ? 0.012 : 0.009, 0.125, 730); return L;
}
function patch(kind, lod) {
  const P = [], N = [], C = [], ix = [], q = new Vector3();
  for (const c of lay(kind)) {
    const d = lod === 0 ? (c.r > 0.028 ? 2 : c.r > 0.0095 ? 1 : 0) : lod === 1 ? (c.r > 0.02 ? 1 : 0) : 0; if (c.r < [0, 0.0085, 0.0125][lod]) continue;
    const g = ball(d, Math.floor(c.s * 6)), p = g.attributes.position, n = g.attributes.normal, o = P.length / 3, t = c.a * 6.283, cs = Math.cos(t), sn = Math.sin(t), sx = c.r * (0.85 + 0.35 * c.s), sy = c.r * (0.62 + 0.3 * c.a), sz = c.r * (1.2 - 0.35 * c.s), lift = sy * (0.3 - 0.5 * c.s), tilt = (c.s - 0.5) * 0.9;
    for (let i = 0; i < p.count; i++) {
      // broken, not worn round
      const j = c.r > 0.006 ? 0.84 + 0.32 * hash(i, Math.floor(c.s * 1e4), 750) : 1; let x = p.getX(i) * sx * j, y = p.getY(i) * sy * j, z = p.getZ(i) * sz * j; y += x * tilt; P.push(c.x + x * cs - z * sn, y + lift, c.z + x * sn + z * cs);
      q.set(n.getX(i) / sx, n.getY(i) / sy, n.getZ(i) / sz).normalize(); N.push(q.x * cs - q.z * sn, q.y, q.x * sn + q.z * cs);
      C.push(smooth(-0.6, 0.75, (y + lift) / sy), c.s, c.a);   // how far out of the ground, and two numbers of the clod's own
    }
    const I = g.index.array; for (let i = 0; i < I.length; i++) ix.push(I[i] + o);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setIndex(ix); return g;
}
export function build({ land = () => 0 } = {}) {
  const group = new Group(), mat = clodMaterial(true), m4 = new Matrix4(), dir = new Vector3(), at = new Vector3(1e9, 0, 0), was = new Vector3(); group.name = 'tilth';
  const sets = [90, 320, 900].map((cap, l) => Array.from({ length: KINDS }, (_, k) => { const m = new InstancedMesh(patch(k, l), mat, cap); m.count = 0; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = l < 2; m.name = 'tilth-' + l; group.add(m); return m; }));
  const y = (x, z) => land(x, z) + soilHeight(x, z) + 0.017;
  group.userData.update = (t, dt, camera) => {   // (camera) from the scene, (t, dt, camera) from the part viewer
    const cam = camera ?? t; if (!cam?.isCamera) return false;
    cam.getWorldDirection(dir); if (at.distanceToSquared(cam.position) < 0.12 && dir.dot(was) > 0.992) return false; at.copy(cam.position); was.copy(dir);
    const cx = at.x, cz = at.z, high = Math.max(0, at.y - land(cx, cz) - 1), R = NEAR[2], hl = Math.hypot(dir.x, dir.z) || 1, down = Math.abs(dir.y) > 0.6, cosA = Math.cos(Math.min(1.5, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.2)), n = sets.map((s) => s.map(() => 0));
    if (high < R) for (let j = Math.floor((cz - R) / LONG); j <= (cz + R) / LONG; j++) {
      const z = (j + 0.5) * LONG, off = SKEW.k * (SKEW.z0 - z);
      for (let i = Math.floor((cx - R + off) / ROW); i <= (cx + R + off) / ROW; i++) {
        const x = (i + 0.5) * ROW - off, ex = x - cx, ez = z - cz, d = Math.hypot(ex, ez), dd = Math.hypot(d, high); if (dd > R) continue;
        if (d > 0.9 && !down && (ex * dir.x + ez * dir.z) / (d * hl) < cosA) continue;
        const h = hash(i, j, 740), xs = across(x, z); if (onTrack(x, z) > 0.2 || dd > R - 3 * h || xs < FIELD.x[0] - 2) continue;
        const l = dd < NEAR[0] ? 0 : dd < NEAR[1] ? 1 : 2, k = h > 0.9 ? KINDS - 1 : Math.floor(h / 0.9 * (KINDS - 1)), m = sets[l][k], c = n[l][k]; if (c >= m.instanceMatrix.count) continue;
        const flip = hash(i, j, 741) < 0.5 ? -1 : 1, s = 0.85 + 0.35 * hash(i, j, 742), y0 = y(x, z), gx = (y(x + 0.06, z) - y(x - 0.06, z)) / 0.12, gz = (y(x, z + 0.12) - y(x, z - 0.12)) / 0.24;
        // laid along the skewed rows and on the slope of the ground
        m4.set(flip, 0, SKEW.k * flip, x, gx * flip, s, (gz + gx * SKEW.k) * flip, y0, 0, 0, flip, z, 0, 0, 0, 1); m.setMatrixAt(c, m4); n[l][k]++;
      }
    }
    sets.forEach((s, l) => s.forEach((m, k) => { m.count = n[l][k]; m.instanceMatrix.needsUpdate = true; })); group.userData.stats = n.map((s) => s.reduce((a, b) => a + b, 0)); return true;
  };
  return group;
}
