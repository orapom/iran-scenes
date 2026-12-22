// The planting: rows ROW apart running away from the set view, a clump of up to 11 flowers every 17 cm, in flat plots
// with low earth banks between them. Every plant's place comes from a hash of its row and number, so the field is the
// same wherever you walk; only what is near and in view is drawn, at four levels of detail.
import { InstancedMesh, Group, Object3D, Color, Vector3 } from 'three';
import { hash, vnoise, smooth } from './shade.js';
import { ROW, soilHeight, clodGeometry, clodMaterial } from './soil.js';
import { SKEW, planted } from './plan.js';
import { VARIANTS, flowerGeometry, flowerMaterial } from './flower.js';

export const meta = {
  id: 'saffron-fields/rows', name: { fa: 'ردیف‌های زعفران', en: 'Saffron rows' }, kind: 'plant', place: 'saffron-fields',
  made: 'code', size: { w: 78, d: 285, h: 0.12 }, sources: ['NOTES.md'], budget: { tris: 1800000 },
};
const NEAR = 1.7, MIDDLE = 4, LIGHT = 11, FAR = 42, STEP = 0.15;
export function build({ land = () => 0 } = {}) {
  const group = new Group(), clodMat = clodMaterial(), mat = flowerMaterial(), caps = [500, 3200, 9000, 16000], o = new Object3D(), c = new Color(), sets = [];
  group.name = 'saffron-rows';
  for (let l = 0; l < 4; l++) sets.push(VARIANTS.map(([open, s]) => {
    const m = new InstancedMesh(flowerGeometry(open, s, l), mat, caps[l]); m.count = 0; m.frustumCulled = false; m.name = 'saffron-flower-' + l; m.setColorAt(0, c.set('#fff')); m.castShadow = l < 2; m.receiveShadow = l < 2; group.add(m); return m;
  }));
  const clods = new InstancedMesh(clodGeometry(), clodMat, 5200); clods.count = 0; clods.frustumCulled = false; clods.name = 'clods'; clods.castShadow = clods.receiveShadow = true; group.add(clods);
  const at = new Vector3(1e9, 0, 0), dir = new Vector3(), last = new Vector3();

  function fill(cam) {
    cam.getWorldDirection(dir); at.copy(cam.position); last.copy(dir);
    const cx = at.x, cz = at.z, high = Math.max(0, at.y - land(cx, cz) - 1), hl = Math.hypot(dir.x, dir.z) || 1, dx = dir.x / hl, dz = dir.z / hl;
    const down = Math.abs(dir.y) > 0.6, half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.22, cosA = Math.cos(Math.min(1.5, half));
    const n = sets.map((s) => s.map(() => 0)); let nc = 0;
    const r0 = Math.floor((cx - FAR - 8 + SKEW.k * (SKEW.z0 - cz)) / ROW), r1 = Math.ceil((cx + FAR + 8 + SKEW.k * (SKEW.z0 - cz)) / ROW), k0 = Math.floor((cz - FAR) / STEP), k1 = Math.ceil((cz + FAR) / STEP);
    for (let r = r0; r <= r1; r++) for (let k = k0; k <= k1; k++) {
      const bz = k * STEP, bx = r * ROW - SKEW.k * (SKEW.z0 - bz), ex = bx - cx, ez = bz - cz, d2 = ex * ex + ez * ez; if (d2 > FAR * FAR) continue;
      const d = Math.sqrt(d2); if (d > 1 && !down && (ex * dx + ez * dz) / d < cosA) continue;
      const dd = Math.hypot(d, high), h0 = hash(r, k, 1);
      if (dd < 6) for (let q = 0; q < 5 && nc < 5200; q++) {   // clods and crumbs
        const a = hash(r, k, 30 + q), b = hash(r, k, 40 + q), s = 0.003 + 0.026 * hash(r, k, 50 + q) ** 6; if (s < 0.0042 && dd > 2.5) continue;
        const x = bx + (a - 0.5) * ROW, z = bz + (b - 0.5) * STEP; o.position.set(x, land(x, z) + soilHeight(x, z) + 0.02 + s * 0.2, z); o.rotation.set(a * 6, b * 6, a * 3); o.scale.setScalar(s); o.updateMatrix(); clods.setMatrixAt(nc++, o.matrix);
      }
      if (!planted(bx, bz)) continue;
      const patch = smooth(0.18, 0.62, vnoise(bx * 0.55, bz * 0.4, 8) * 0.65 + vnoise(bx * 0.13, bz * 0.1, 9) * 0.35);
      if (h0 > 0.42 + 0.55 * patch) continue;
      const thin = dd < 12 ? 1 : 1 - 0.84 * smooth(6, FAR, dd), num = 1 + Math.floor(hash(r, k, 2) ** 1.3 * (4 + 8 * patch));
      const wob = (hash(r, k, 4) - 0.5) * 0.05 + (vnoise(r * 7.3, bz * 0.7, 12) - 0.5) * 0.07;   // rows are never ruled
      for (let q = 0; q < num; q++) {
        if (hash(r, k, 100 + q) > thin) continue;
        const a = hash(r, k, 110 + q), b = hash(r, k, 120 + q), e = hash(r, k, 130 + q), x = bx + wob + (a - 0.5) * 0.095, z = bz + (hash(r, k, 3) - 0.5) * 0.1 + (hash(r, k, 140 + q) - 0.5) * 0.11;
        const l = dd < NEAR ? 0 : dd < MIDDLE ? 1 : dd < LIGHT ? 2 : 3, v = e < 0.1 ? 0 : e < 0.24 ? 1 : e < 0.45 ? 2 : e < 0.68 ? 3 : e < 0.87 ? 4 : 5, m = sets[l][v], i = n[l][v]; if (i >= caps[l]) continue;
        o.position.set(x, land(x, z) + soilHeight(x, z) + 0.016, z); o.rotation.set((a - 0.5) * 0.55, b * 6.283, (e * 7 % 1 - 0.5) * 0.55); o.scale.setScalar((0.82 + 0.34 * hash(r, k, 150 + q)) * (l > 1 ? 1 + 0.6 * (1 - thin) : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        const t = hash(r, k, 160 + q), w = 0.8 + 0.34 * b; m.setColorAt(i, c.setRGB(w * (0.86 + 0.34 * t), w * (0.9 + 0.16 * t), w * 1.02)); n[l][v]++;
      }
    }
    sets.forEach((s, l) => s.forEach((m, v) => { m.count = n[l][v]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }));
    clods.count = nc; clods.instanceMatrix.needsUpdate = true;
    group.userData.stats = { flowers: n.map((s) => s.reduce((a, b) => a + b, 0)), clods: nc };
  }
  group.userData.update = (cam) => { cam.getWorldDirection(dir); if (at.distanceToSquared(cam.position) > 0.36 || dir.dot(last) < 0.988) { fill(cam); return true; } return false; };
  return group;
}
