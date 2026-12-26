// Part 1a: the terrace foundation. The west front from the NW tip past the stairway to the bastion west of the
// Apadana in true position and height (the outline from the satellite, the height at the stairway from the report),
// the rest of the outline as massing at the report's side lengths until its own part refines it. Each outer face
// is the fitted limestone masonry of stone.js; the top of the wall is a band of the topmost course with the
// hourglass sockets of the lost iron clamps across its joints; behind it the terrace top (packed earth and gravel,
// the unlevelled earth and rock of the NW quarter). Terrace frame, returned in the site frame.
import { Mesh, Group, MathUtils } from 'three';
import { parapetRun } from './complete-parapet.js';
import { GB, withTop } from './geo.js';
import { OUTLINE, topH, inside, edgeDist, terraceGroup, ST } from './frame.js';
import { litMaterial } from './stone.js';
import { rng } from '../../tex.js';
import { whole } from './slices.js';

const BAND = 2.6; // depth of the top course band behind the face

// the edge under the fortification round the Great Stairway (stair-fort.js): no stone parapet inside its mud brick
const onFort = (x, z) => x < 8 && z > -45.5 && z < 44.8 && Math.abs(z) > 10;
export const terrace = whole(function* terrace(M, groundMat, complete = false) {
  const site = terraceGroup('terrace'), R = rng(455);
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };
  const P = OUTLINE, N = P.length;
  // inward offset of each vertex (mitred), for the band's inner edge
  const inner = P.map((p, i) => {
    const a = P[(i - 1 + N) % N], b = P[(i + 1) % N];
    const n1 = norm(-(p[1] - a[1]), p[0] - a[0]), n2 = norm(-(b[1] - p[1]), b[0] - p[0]); // outward normals of the two edges
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = BAND / Math.max(0.35, mx * n1[0] + mz * n1[1]);
    return [p[0] - mx * k, p[1] - mz * k];
  });
  const gw = new GB(), gt = new GB(), gc = new GB();
  for (let i = 0; i < N; i++) {
    const a = P[i], b = P[(i + 1) % N], ia = inner[i], ib = inner[(i + 1) % N], kind = a[2];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, nx = -ez, nz = ex; // along; outward n
    const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const W = kind === 'w' || kind === 'f';
    if (complete && kind === 'w') parapetRun(gw, a, b, topH, 0.7, onFort);
    // the edge in blocks of the top course, 1.4-3.6 m; away from the restored front by the stairway some of the top
    // blocks are gone, leaving a ledge one course down and set back
    let d0 = 0, prev = null;
    while (d0 < L - 1e-6) {
      const d1 = Math.min(L, d0 + 1.4 + R() * 2.2), t0 = d0 / L, t1 = d1 / L;
      const o0 = l(a, b, t0), o1 = l(a, b, t1), i0 = l(ia, ib, t0), i1 = l(ia, ib, t1);
      const y0 = topH(o0[0], o0[1]), y1 = topH(o1[0], o1[1]), yi0 = topH(i0[0], i0[1]), yi1 = topH(i1[0], i1[1]);
      const farOff = Math.hypot((o0[0] + o1[0]) / 2, (o0[1] + o1[1]) / 2) > 48;
      const lost = !complete && W && farOff && R() < 0.32, dy0 = lost ? 0.45 + R() * 0.75 : 0, sb0 = lost ? 0.5 + R() * 1.1 : 0, seat = o0[0] < -7 && o0[1] > 276 && o0[1] < 301, dy = seat ? 0 : dy0, sb = seat ? 0 : sb0;   // (the horned stones' seat is whole: horned-parapet.js)
      const s0 = [o0[0] - nx * sb, o0[1] - nz * sb], s1 = [o1[0] - nx * sb, o1[1] - nz * sb];
      if (W) gw.face(o0[0], o0[1], o1[0], o1[1], -20, y0 - dy, -20, y1 - dy);
      if (kind !== 'e') {
        const topQ = (A, yA, B, yB, Bi, yBi, Ai, yAi, g) => { g.quad([A[0], yA, A[1]], [B[0], yB, B[1]], [Bi[0], yBi, Bi[1]], [Ai[0], yAi, Ai[1]]);
          if (g.nor[g.nor.length - 2] < 0) { g.pos.length -= 18; g.nor.length -= 18; g.quad([A[0], yA, A[1]], [Ai[0], yAi, Ai[1]], [Bi[0], yBi, Bi[1]], [B[0], yB, B[1]]); } };
        if (lost && !seat) {
          topQ(o0, y0 - dy, o1, y1 - dy, s1, y1 - dy, s0, y0 - dy, gt);                              // the ledge left
          gw.face(s0[0], s0[1], s1[0], s1[1], y0 - dy, y0, y1 - dy, y1);                             // the course behind it
        }
        topQ(s0, y0, s1, y1, i1, yi1, i0, yi0, gt);                                                   // the top course band
        // the side of a gap where the next block stands higher
        if (prev && (prev.dy !== dy)) {
          const D = Math.max(prev.sb, sb), lo = Math.max(prev.dy, dy), hi = Math.min(prev.dy, dy), f = prev.dy > dy ? -1 : 1;
          const P0 = o0, P1 = [o0[0] - nx * D, o0[1] - nz * D];
          const yy = y0;
          if (f > 0) gw.quad([P1[0], yy - lo, P1[1]], [P0[0], yy - lo, P0[1]], [P0[0], yy - hi, P0[1]], [P1[0], yy - hi, P1[1]], [-ex, 0, -ez]);
          else gw.quad([P0[0], yy - lo, P0[1]], [P1[0], yy - lo, P1[1]], [P1[0], yy - hi, P1[1]], [P0[0], yy - hi, P0[1]], [ex, 0, ez]);
        }
        // the clamp sockets: hourglass hollows across the joints of the top course, ~0.3 m in from its edge
        if (!complete && (W || kind === 's') && !lost) {
          for (let d = 0.3 + R() * 0.6; d < d1 - d0; d += 1.3 + R() * 1.6) {
            if (R() < 0.3) continue;
            const cx = s0[0] + ex * d - nx * 0.3, cz = s0[1] + ez * d - nz * 0.3, y = y0 + (y1 - y0) * (d / (d1 - d0)) + 0.004;
            const hw = 0.09, hl = 0.17, w = 0.035; // the dovetail: wide ends, narrow waist, across the joint
            const pt = (u, v) => [cx + nx * u + ex * v, y, cz + nz * u + ez * v];
            const U = [0, 1, 0]; gc.quadAuto(pt(-hl, -hw), pt(-hl, hw), pt(0, w), pt(0, -w), U, U, U, U);
            gc.quadAuto(pt(0, -w), pt(0, w), pt(hl, hw), pt(hl, -hw), U, U, U, U);
          }
        }
      }
      prev = { dy, sb }; d0 = d1;
    }
  }
  site.add(shadowy(new Mesh(withTop(gw.build()), M.wall)), shadowy(new Mesh(gt.build(), M.top)));
  yield;
  if (!complete) {
    const cl = new Mesh(gc.build(), litMaterial({ color: 0x3a342c, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    cl.receiveShadow = true; site.add(cl);
  }

  // the terrace top behind the band: a 2 m grid, triangles kept where they are well inside
  {
    const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]), S = 2;
    const x0 = Math.floor(Math.min(...xs)), x1 = Math.ceil(Math.max(...xs)), z0 = Math.floor(Math.min(...zs)), z1 = Math.ceil(Math.max(...zs));
    const g = new GB([['color', 3]]), hn = rng(17);
    const H = (x, z) => topH(x, z) - 0.03 + earth(x, z);
    const keep = (x, z) => inside(x, z) && edgeDist(x, z) > 1.4 && !(x > ST.xOut - 1 && x < ST.xUp1 + 1.4 && Math.abs(z) < ST.zEnd + 1.4);
    const C = (x, z) => { const e = earth(x, z); const k = 0.9 + 0.2 * Math.sin(x * 0.31 + z * 0.17) * Math.cos(z * 0.23); const lin = (r, g, b) => [Math.pow(r * k, 2.2) * 1.45, Math.pow(g * k, 2.2) * 1.45, Math.pow(b * k, 2.2) * 1.45]; return e > 0.3 ? lin(0.58, 0.51, 0.43) : lin(0.6, 0.57, 0.52); };
    for (let x = x0; x < x1; x += S) for (let z = z0; z < z1; z += S) {
      const cx = x + S / 2, cz = z + S / 2;
      if (!keep(cx, cz)) continue;
      const p = (xx, zz) => [xx, H(xx, zz), zz];
      g.quad(p(x, z + S), p(x + S, z + S), p(x + S, z), p(x, z), null, { color: C(x, z + S) }, { color: C(x + S, z + S) }, { color: C(x + S, z) }, { color: C(x, z) });
    }
    const geo = g.build(); geo.computeVertexNormals();
    const top = new Mesh(geo, groundMat); top.receiveShadow = true; site.add(top);
  }
  yield;
  return site;
});

// the unlevelled earth and rock of the NW quarter (never excavated): low mounds behind the wall
export function earth(x, z) {
  const m = MathUtils.smoothstep(-z, 50, 95) * MathUtils.smoothstep(x, 8, 30);
  return m * (x > 128 ? 0.012 : 0.22) * (1.2 + 1.1 * Math.sin(x * 0.17 + 1.3) * Math.sin(z * 0.19 + 0.4) + 0.5 * Math.sin(x * 0.43 + z * 0.39));
}

function norm(x, z) { const l = Math.hypot(x, z) || 1; return [x / l, z / l]; }
