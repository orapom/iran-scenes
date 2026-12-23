// Muqarnas (stalactite vaulting) for the hood of an iwan or a niche: tiers of small pointed niches, each tier
// stepping forward over the one below and half a cell to the side, following the U of the iwan's side and back walls
// and closing up into the pointed arch of its opening. The plan maths is the same for any iwan: give its width, its
// depth, the height where the arch springs and its apex, and the number of tiers; `start` puts the first tier lower
// than the arch's springing (on the back wall), as in the gold iwan of Najaf.
//
// Frame: the iwan's opening (the front arch) in the plane z = 0, the iwan running back into -z, x across, y up.
//   const geo = muqarnasHood({ W: 9.6, D: 6.5, zs: 10.5, zt: 21, tiers: 9, cell: 1.0 });   // BufferGeometry, AO in colour
//
// How a tier is laid out: at the height z_k where it starts, its front line is the U of half-width a(z_k) (the arch's
// half-width at that height) and back depth D_k (shrinking with it, so the hood closes like a half-dome); its cells
// are spaced along that U, each a quarter-domed pointed niche cut back by the step to the tier below; between the
// niches' arches the spandrels stand in the front plane, and over them the soffit steps forward to the next tier.
import { BufferGeometry, Float32BufferAttribute, Mesh, Group, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shrineShared } from './context.js';
import { archAt } from './arch.js';
import { muqarnasVault } from './muqarnas-vault.js';
import { goldMaterial } from './gold.js';

export const meta = {
  id: 'shared/muqarnas-hood', name: { fa: 'مقرنس ایوان', en: 'Muqarnas hood' },
  kind: 'building-part', place: 'shared', made: 'code',
  size: { w: 9.6, d: 6.5, h: 10.5 },
  sources: ['src/lib/shrine/SOURCES.md', 'places/imam-ali-shrine/NOTES.md#gold-iwan'],
  budget: { tris: 40000 },
};

// the half-width of the iwan's pointed arch at height z (arch.js draws the opening with the same curve)
export const archHalf = (hw, zs, zt, z) => archAt(hw, zs, zt, z);

// a U polyline: from the front of the left wall, back along it, across the back, and forward along the right wall
function uLine(a, Dk) {
  const P = [[-a, 0], [-a, -Dk], [a, -Dk], [a, 0]], N = [[1, 0], [0, 1], [-1, 0]];
  const L = [Dk, 2 * a, Dk], tot = L[0] + L[1] + L[2];
  return {
    len: tot,
    at(s) { // position and inward normal at arc length s (normal averaged at the corners)
      let i = 0; while (i < 2 && s > L[i]) { s -= L[i]; i++; }
      const t = Math.min(1, Math.max(0, s / L[i])), p0 = P[i], p1 = P[i + 1];
      return { x: p0[0] + (p1[0] - p0[0]) * t, z: p0[1] + (p1[1] - p0[1]) * t, nx: N[i][0], nz: N[i][1] };
    },
  };
}

// `vault: true` (same call otherwise): closed tiers of true niches from muqarnas-vault.js instead of the light rows of scoops; `facets: true` with it:
// each niche in plane sheets, for gilding and mirror. The front, the plan and the springing stay where they were.
export function muqarnasHood(o) {
  if (o.vault) {
    const cells = o.cells ?? Math.max(4, Math.round((o.W + 2 * o.D) / (o.cell ?? 1))), V = muqarnasVault({ ...o, cells, tiers: o.tiers ?? 9 }), g = mergeGeometries([V.hood, V.crown]), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i), p.getY(i)); return g;
  }
  const W = o.W, hw = W / 2, D = o.D, zs = o.zs, zt = o.zt, T = o.tiers ?? 9, cell = o.cell ?? 1.0, top = o.top ?? 0.93;
  const st = o.start ?? zs, zTop = st + (zt - st) * top, dz = (zTop - st) / T, PH = o.phi ?? 8, PS = o.psi ?? 4;
  // how deep the hood still is at height z: with `start` it closes like a half-dome from there, else it follows the arch
  const depthAt = (z) => (o.start != null ? D * Math.sqrt(Math.max(0, 1 - Math.pow((z - st) / (zt - st), 2))) : D * Math.pow(archHalf(hw, zs, zt, z) / hw, o.dPow ?? 1.0));
  const pos = [], col = [], idx = [];
  const tri = (a, b, c) => idx.push(a, b, c);
  const vert = (x, y, z, ao) => { pos.push(x, y, z); col.push(ao, ao, ao); return pos.length / 3 - 1; };
  const arch = (x) => Math.sqrt(Math.max(0, 1 - x * x)) * 0.72 + (1 - Math.abs(x)) * 0.28;   // a slightly pointed niche
  for (let k = 0; k < T; k++) {
    const z0 = st + k * dz, z1 = z0 + dz, z2 = Math.min(zTop, z1 + dz);
    const a0 = archHalf(hw, zs, zt, z0), a1 = archHalf(hw, zs, zt, z1);
    const Dk = depthAt(z0), Dk1 = depthAt(z1);
    const U = uLine(a0, Dk), U1 = uLine(a1, Dk1);
    const n = Math.max(2, Math.round(U.len / cell)), du = U.len / n, shift = (k % 2) * 0.5;
    const step = Math.max(0.05, Math.max(a0 - a1, Dk - Dk1));   // how far this tier stands forward of the next
    const ha = dz * 0.86;
    for (let j = -1; j < n; j++) {
      const s0 = (j + shift) * du, s1 = s0 + du;
      if (s1 <= 0 || s0 >= U.len) continue;
      const c0 = Math.max(0, s0), c1 = Math.min(U.len, s1), part = (c1 - c0) / du;
      if (part < 0.35) {
        // a part-cell at the front: a flat facet so the edge is closed
        const A = U.at(c0), B = U.at(c1);
        const v0 = vert(A.x, z0, A.z, 0.8), v1 = vert(B.x, z0, B.z, 0.8), v2 = vert(B.x, z1, B.z, 0.85), v3 = vert(A.x, z1, A.z, 0.85);
        tri(v0, v1, v2); tri(v0, v2, v3); continue;
      }
      const mid = (c0 + c1) / 2, half = (c1 - c0) / 2;
      // niche: grid over phi (across the arch, 0..PH) and psi (front 0 .. back PS)
      const g = [];
      for (let ps = 0; ps <= PS; ps++) {
        const psi = ps / PS * Math.PI / 2, cp = Math.cos(psi), sp = Math.sin(psi), row = [];
        for (let ph = 0; ph <= PH; ph++) {
          const x = -1 + 2 * ph / PH, s = mid + x * half * cp;
          const A = U.at(s), h = z0 + ha * arch(x) * cp;
          const back = step * 1.02 * sp;
          row.push(vert(A.x - A.nx * back, h, A.z - A.nz * back, 1 - 0.55 * sp * sp));
        }
        g.push(row);
      }
      for (let ps = 0; ps < PS; ps++) for (let ph = 0; ph < PH; ph++) { const a = g[ps][ph], b = g[ps][ph + 1], c = g[ps + 1][ph + 1], d = g[ps + 1][ph]; tri(a, d, c); tri(a, c, b); }
      // spandrel: the front plane from the arch up to the next tier
      let prevTop = -1, prevBot = -1;
      for (let ph = 0; ph <= PH; ph++) {
        const x = -1 + 2 * ph / PH, s = mid + x * half, A = U.at(s);
        const bot = vert(A.x, z0 + ha * arch(x), A.z, 0.92), tp = vert(A.x, z1, A.z, 0.95);
        if (ph) { tri(prevBot, bot, tp); tri(prevBot, tp, prevTop); }
        prevTop = tp; prevBot = bot;
      }
    }
    // soffit: the U strip at z1 between this tier's front line and the next one's
    if (k < T - 1) {
      const m = Math.max(4, Math.round(U.len / (cell * 0.5)));
      let pa = -1, pb = -1;
      for (let i = 0; i <= m; i++) {
        const A = U.at(i / m * U.len), B = U1.at(i / m * U1.len);
        const va = vert(A.x, z1, A.z, 0.7), vb = vert(B.x, z1, B.z, 0.8);
        if (i) { tri(pa, va, vb); tri(pa, vb, pb); }
        pa = va; pb = vb;
      }
    }
    void z2;
  }
  // the closing cap: a small half-dome under the arch's apex
  {
    const a = archHalf(hw, zs, zt, zTop), Dk = depthAt(zTop), N = 10, M = 4, rows = [];
    for (let i = 0; i <= M; i++) {
      const t = i / M * Math.PI / 2, row = [];
      for (let j = 0; j <= N; j++) {
        const f = j / N * Math.PI;
        row.push(vert(-Math.cos(f) * a * Math.cos(t), zTop + (zt - zTop) * Math.sin(t), -Math.sin(f) * Math.max(Dk, a * 0.5) * Math.cos(t), 0.75));
      }
      rows.push(row);
    }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const p = rows[i][j], q = rows[i][j + 1], r = rows[i + 1][j + 1], s = rows[i + 1][j]; tri(p, q, r); tri(p, r, s); }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new Float32BufferAttribute(col, 3));
  // uv from x, y (metres) so world or uv texturing both work
  const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i], pos[i + 1]);
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

// the hood alone (part viewer): plane sheets of gilded copper, as in the gold iwans of Qom and Najaf, on a strip of its wall
export function build(ctx) {
  const S = shrineShared(ctx), g = new Group(), m = goldMaterial(S, null, { color: 0xe2ab4e, rough: 0.17, flood: 0.5, key: 'hood' });
  m.vertexColors = true; m.side = DoubleSide; const h = new Mesh(muqarnasHood({ W: 9.6, D: 6.5, zs: 10.5, zt: 21, start: 10.5, tiers: 12, cell: 1.6, vault: true, facets: true, depth: 0.34 }), m); h.castShadow = h.receiveShadow = true; g.add(h);
  g.userData.applyColors = (c, night) => { S.setNight(night); S.dress(g, night); }; return g;
}

export { mergeGeometries };
