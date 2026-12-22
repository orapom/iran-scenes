// The planting: rows ROW apart running away from the set view, in flat plots with low earth banks between them. Rows in flower are dense
// runs of clumps (5-15 flowers from one foot, their feet at uneven distances, each clump of its own age, shape and lean) with thin
// stretches and bare gaps; rows already picked are tufts of leaves with a few missed flowers. Every plant's place comes from a hash of its row and number, so the field is the
// same wherever you walk; only what is near and in view is drawn, at four levels of detail.
import { InstancedMesh, Group, Object3D, Color, Vector3, Quaternion } from 'three';
import { hash, vnoise, smooth } from './shade.js';
import { ROW, soilHeight, clodGeometry, clodMaterial } from './soil.js';
import { SKEW, WORK, planted, picked, onTrack } from './plan.js';
import { VARIANTS, flowerGeometry, flowerMaterial } from './flower.js';
import { begin, add, end } from './contact.js';
import { TUFTS, leafGeometry } from './leaves.js';

export const meta = {
  id: 'saffron-fields/rows', name: { fa: 'ردیف‌های زعفران', en: 'Saffron rows' }, kind: 'plant', place: 'saffron-fields',
  made: 'code', size: { w: 78, d: 285, h: 0.12 }, sources: ['NOTES.md'], budget: { tris: 1800000 },
};
const CORE = 9, HOP = 2.4, NEAR = 1.2, MIDDLE = 2.3, LIGHT = 4.6, FAR = 54, STEP = 0.17;
export function build({ land = () => 0 } = {}) {
  const group = new Group(), clodMat = clodMaterial(), mat = flowerMaterial(), matFar = flowerMaterial(true), caps = [400, 2600, 8000, 14000, 2600], leafCaps = [500, 2600, 9000, 2000], CLODS = 6500, o = new Object3D(), tilt = new Quaternion(), ax = new Vector3(), UP = new Vector3(0, 1, 0), c = new Color(), sets = [];
  group.name = 'saffron-rows';
  for (let l = 0; l < 5; l++) sets.push(VARIANTS.map(([open, s]) => {
    const m = new InstancedMesh(flowerGeometry(open, s, Math.min(3, l)), l > 2 ? matFar : mat, caps[l]); m.count = 0; m.frustumCulled = false; m.name = 'saffron-flower-' + l; m.setColorAt(0, c.set('#fff')); m.castShadow = l < 2; m.receiveShadow = l < 2; group.add(m); return m;
  }));
  const tufts = [0, 1, 2, 3].map((l) => TUFTS.map((s) => {
    const m = new InstancedMesh(leafGeometry(s, Math.min(2, l)), l > 1 ? matFar : mat, leafCaps[l]); m.count = 0; m.frustumCulled = false; m.name = 'saffron-leaves-' + l; m.setColorAt(0, c.set('#fff')); m.castShadow = l < 2; m.receiveShadow = l < 2; group.add(m); return m;
  }));
  const lumps = [0, 5].map((s) => { const m = new InstancedMesh(clodGeometry(2, s), clodMat, 500); m.count = 0; m.frustumCulled = false; m.name = 'lumps'; m.castShadow = m.receiveShadow = true; group.add(m); return m; });
  const clods = new InstancedMesh(clodGeometry(), clodMat, CLODS); clods.count = 0; clods.frustumCulled = false; clods.name = 'clods'; clods.castShadow = clods.receiveShadow = true; group.add(clods);
  const crumbs = new InstancedMesh(clodGeometry(0), clodMat, 20000); crumbs.count = 0; crumbs.frustumCulled = false; crumbs.name = 'crumbs'; crumbs.receiveShadow = true; group.add(crumbs);
  const at = new Vector3(1e9, 0, 0), dir = new Vector3(), last = new Vector3(), hub = new Vector3(1e9, 0, 0);

  // Plants within CORE of the hub are laid out again at every step (the last mesh of each kind holds their simplest form);
  // those beyond only when the hub moves on or the view turns.
  function fill(cam, all) {
    cam.getWorldDirection(dir); at.copy(cam.position); last.copy(dir); if (all) { hub.copy(at); begin(at.x, at.z); } const R = all ? FAR : CORE + 3;
    const cx = at.x, cz = at.z, high = Math.max(0, at.y - land(cx, cz) - 1), hl = Math.hypot(dir.x, dir.z) || 1, dx = dir.x / hl, dz = dir.z / hl;
    const down = Math.abs(dir.y) > 0.6, half = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) + 0.22, cosA = Math.cos(Math.min(1.5, half));
    const n = sets.map((s) => s.map(() => 0)); const nt = tufts.map((s) => s.map(() => 0)); let nc = 0, nb = 0; const nl = [0, 0];
    const r0 = Math.floor((cx - R - R * SKEW.k + SKEW.k * (SKEW.z0 - cz)) / ROW), r1 = Math.ceil((cx + R + R * SKEW.k + SKEW.k * (SKEW.z0 - cz)) / ROW), k0 = Math.floor((cz - R) / STEP), k1 = Math.ceil((cz + R) / STEP);
    for (let r = r0; r <= r1; r++) for (let k = k0; k <= k1; k++) {
      const bz = k * STEP, bx = r * ROW - SKEW.k * (SKEW.z0 - bz), ex = bx - cx, ez = bz - cz, d2 = ex * ex + ez * ez; if (d2 > R * R) continue;
      const d = Math.sqrt(d2); if (d > 1 && !down && (ex * dx + ez * dz) / d < cosA) continue;
      const dd = Math.hypot(d, high), h0 = hash(r, k, 1); if (dd < 6 && onTrack(bx, bz) > 0.3) continue;
      if (dd < 7) for (let q = 0, many = 0.4 + 5 * smooth(0.25, 0.8, vnoise(bx * 2.3, bz * 2.3, 16)), most = 0.014 + 0.028 * vnoise(bx * 1.3, bz * 1.3, 15) ** 1.5; q < many && nc < CLODS; q++) {   // clods: grit to 8 cm, half buried, thick between the rows and thin on them
        const a = hash(r, k, 30 + q), b = hash(r, k, 40 + q), e = hash(r, k, 50 + q), s = 0.0035 + most * e ** 5 + (e > 0.985 ? 0.014 : 0); if (s < 0.007 && dd > 2.4) continue;
        const x = bx + (a + hash(r, k, 60 + q)) * 0.5 * ROW, z = bz + (b - 0.5) * STEP, big = s > 0.013 && dd < 2.4 && nl[a < 0.5 ? 0 : 1] < 500;
        o.position.set(x, land(x, z) + soilHeight(x, z) + 0.02 + s * (0.2 * a - 0.32), z); o.rotation.set(a * 6, b * 6, e * 60); o.scale.set(s * (0.8 + 0.5 * h0), s * (0.5 + 0.5 * b), s * (0.65 + 0.6 * a)); o.updateMatrix(); if (big) { const w = a < 0.5 ? 0 : 1; lumps[w].setMatrixAt(nl[w]++, o.matrix); } else clods.setMatrixAt(nc++, o.matrix);
      }
      if (dd < 5) {   // crumbs, in drifts and heaps, more of them the nearer they are
        const heap = smooth(0.25, 0.75, vnoise(bx * 3.1, bz * 3.1, 14)), num = Math.floor((10 + 70 * heap * heap) * (1 - smooth(1.4, 4.2, dd) * 0.9));
        for (let q = 0; q < num && nb < 20000; q++) {
          const a = hash(r, k, 300 + q), b = hash(r, k, 400 + q), e = hash(r, k, 500 + q), s = (0.002 + 0.011 * e ** 5) * (dd > 3 ? 1.3 : 1), x = bx + (0.5 * a + 0.5 * hash(r, k, 600 + q)) * ROW, z = bz + (b - 0.5) * STEP;
          o.position.set(x, land(x, z) + soilHeight(x, z) + 0.02 + s * 0.25, z); o.rotation.set(e * 40, a * 60, b * 50); o.scale.set(s, s * (0.7 + 0.5 * a), s * (0.8 + 0.5 * b)); o.updateMatrix(); crumbs.setMatrixAt(nb++, o.matrix);
        }
      }
      const core = (bx - hub.x) ** 2 + (bz - hub.z) ** 2 < CORE * CORE; if ((!core && !all) || !planted(bx, bz)) continue;
      const patch = smooth(0.18, 0.62, vnoise(bx * 0.55, bz * 0.4, 8) * 0.65 + vnoise(bx * 0.13, bz * 0.1, 9) * 0.35);
      const done = picked(bx, bz, (hash(r, 7, 21) - 0.5) * 0.8), run = vnoise(r * 5.37, bz * 0.85 + hash(r, 3, 22) * 9, 23);   // each row broken into runs of its own
      if ((done ? h0 > 0.52 + 0.42 * patch : run < 0.48 - 0.32 * patch || h0 > 0.88) && !WORK.has(r * 65536 + k)) continue;
      if (dd > 26 + 28 * hash(r, k, 5)) continue;   // the drawn plants thin out into the painted rows, no line between
      const weak = 1 - smooth(0, 0.16, run - 0.48 + 0.32 * patch);   // a run thins out towards its ends
      const thin = dd < 9 ? 1 : 1 - 0.93 * smooth(3.3, 24, dd), n0 = hash(r, k, 2), num = done ? (n0 < 0.05 ? 1 + Math.floor(n0 * 40) : 0) : WORK.has(r * 65536 + k) ? 9 : weak > 0.55 * n0 + 0.35 || n0 < 0.08 ? 1 + Math.floor(hash(r, k, 6) * 4) : 5 + Math.floor(n0 ** 1.7 * (3.5 + 8 * patch));
      const wob = (hash(r, k, 4) - 0.5) * 0.085 + (vnoise(r * 7.3, bz * 0.7, 12) - 0.5) * 0.09, foot = 0.010 + 0.0125 * Math.sqrt(num), mz = bz + (hash(r, k, 3) - 0.5) * 0.2, age = hash(r, k, 11), turn = hash(r, k, 12) * 3.14, long = 0.75 + 0.9 * hash(r, k, 13), bow = 0.26 * hash(r, k, 14) ** 2, bowTo = hash(r, k, 15) * 6.283, ground = dd < 3 || !num ? 0 : land(bx + wob, mz) + soilHeight(bx + wob, mz);   // from 3 m on a clump's flowers share one height of the ground   // rows are never ruled
      if (all && dd < 24) add(bx + wob, mz, done ? 0.035 : 0.03 + foot * 0.8, 0.09, done ? 0.5 : num > 3 ? 0.85 : 0.55);
      const green = done ? 1 : 0.15 + 0.75 * smooth(0.35, 0.7, vnoise(bx * 0.9, bz * 0.9, 24)) * (1 - smooth(9, 18, dd)), keep = dd < 8 ? 1 : 1 - 0.72 * smooth(7, 32, dd);
      for (let q = 0; q < (done && dd < 12 ? 3 : 1); q++) if (hash(r, k, 170 + q) < green * keep) {   // leaves
        const l = !core ? 2 : dd < 1.9 ? 0 : dd < 6 ? 1 : 3, a = hash(r, k, 180 + q), b = hash(r, k, 190 + q), v = a < 0.5 ? 0 : 1, m = tufts[l][v], i = nt[l][v]; if (i >= leafCaps[l]) continue;
        const x = bx + wob + (b - 0.5) * 0.04, z = mz + 0.055 * q + (a - 0.5) * 0.05, s = (done ? 0.85 + 0.5 * b : 0.6 + 0.35 * b);
        o.position.set(x, land(x, z) + soilHeight(x, z) + 0.018, z); o.rotation.set(0, a * 40, 0); const wide = 1 + 0.6 * (1 - keep); o.scale.set(s * wide, s, s * wide); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        const w = 0.75 + 0.5 * hash(r, k, 195 + q); m.setColorAt(i, c.setRGB(w * (0.95 + 0.25 * a), w, w * 0.95)); nt[l][v]++;
      }
      for (let q = 0; q < num; q++) {
        if (hash(r, k, 100 + q) > thin) continue;
        const a = hash(r, k, 110 + q), b = hash(r, k, 120 + q), e = hash(r, k, 130 + q), e2 = e * 7 % 1, ang = a * 6.283, rr = Math.sqrt(hash(r, k, 140 + q)) * foot, u = Math.cos(ang) * rr * long, w0 = Math.sin(ang) * rr / long, ox = Math.cos(turn) * u - Math.sin(turn) * w0, oz = Math.sin(turn) * u + Math.cos(turn) * w0, x = bx + wob + ox, z = mz + oz;
        // young clumps are mostly buds and half-open cups, old ones wide open with spent flowers among them
        const stage = 0.62 * e + 0.5 * age - 0.06, v = e2 > 0.965 - 0.09 * age ? 7 : e2 < 0.07 ? 0 : stage < 0.1 ? 0 : stage < 0.24 ? 1 : stage < 0.4 ? 2 : stage < 0.54 ? 3 : stage < 0.68 ? 4 : stage < 0.86 ? 5 : 6;
        const l = dd < NEAR ? 0 : dd < MIDDLE ? 1 : dd < LIGHT ? 2 : core ? 4 : 3, m = sets[l][v], i = n[l][v]; if (i >= caps[l]) continue;
        const tall = hash(r, k, 150 + q), high1 = v === 7 ? 0 : (0.012 * tall * tall + (rr < foot * 0.5 ? 0.008 : 0)) * Math.min(1, num / 7);   // those in the middle are pushed up by the rest
        o.position.set(x, (dd < 3 ? land(x, z) + soilHeight(x, z) : ground) + 0.014 + high1, z);
        // the feet share one spot; the heads lean apart, not evenly, and the whole clump a little one way; spent ones lie over
        const la = Math.atan2(oz, ox) + (b - 0.5) * 2.2, lean = rr * (2.5 + 7 * hash(r, k, 145 + q)) + 0.12 * e2 + (v === 7 ? 0.7 + 0.5 * a : e2 > 0.92 ? 0.3 : 0), tx = Math.cos(la) * lean + Math.cos(bowTo) * bow, tz = Math.sin(la) * lean + Math.sin(bowTo) * bow, tl = Math.hypot(tx, tz) || 1;
        tilt.setFromAxisAngle(ax.set(tz / tl, 0, -tx / tl), Math.min(1.25, tl)); o.quaternion.setFromAxisAngle(UP, b * 6.283).premultiply(tilt); o.scale.setScalar((0.72 + 0.46 * tall) * (l > 1 ? 1 + 0.85 * (1 - thin) : 1)); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
        const t = 0.6 * hash(r, k, 160 + q) + 0.4 * hash(r, k, 16), w = 0.78 + 0.36 * b; m.setColorAt(i, c.setRGB(w * (0.76 + 0.34 * t), w * (0.84 + 0.3 * t), w * (1.06 - 0.08 * t))); n[l][v]++;
      }
    }
    if (all) end();
    sets.forEach((s, l) => (all || l !== 3) && s.forEach((m, v) => { m.count = n[l][v]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }));
    tufts.forEach((s, l) => (all || l !== 2) && s.forEach((m, v) => { m.count = nt[l][v]; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }));
    lumps.forEach((m, w) => { m.count = nl[w]; m.instanceMatrix.needsUpdate = true; });
    crumbs.count = nb; crumbs.instanceMatrix.needsUpdate = true;
    clods.count = nc; clods.instanceMatrix.needsUpdate = true;
    const sum = (q) => q.map((s) => s.reduce((a, m) => a + m.count, 0)); group.userData.stats = { flowers: sum(sets), leaves: sum(tufts), lumps: nl[0] + nl[1], clods: nc, crumbs: nb };
  }
  group.userData.again = () => { hub.x = 1e9; };   // the light moved
  group.userData.update = (cam) => { cam.getWorldDirection(dir); const all = hub.distanceToSquared(cam.position) > HOP * HOP || dir.dot(last) < 0.988; if (all || at.distanceToSquared(cam.position) > 0.36) { fill(cam, all); return true; } return false; };
  return group;
}
