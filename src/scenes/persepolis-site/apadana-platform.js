// The Apadana's platform (part 3, step 1), in the terrace frame (frame.js), handed back in the site frame.
//
// As it stands today (PLAN.md "Part 3"): the rock-cored platform 2.6 m over the courtyards north and east, its
// retaining walls in the same fitted grey limestone as the terrace front (courses 0.6-1.0 m, the top course a row of
// big dressed blocks, some of them lost or broken back), on the north from the terrace's west edge to the NE corner
// and on the east to the south side, where the ground is at the floor's level; the top gravelled. On it the walls'
// lines are marked today as low beds of earth inside stone kerbs: the hall's 5.32 m walls with their doorways (two
// north, one east, one west, two south), the porticoes' side walls, the four corner towers (their ground a little
// higher, rough with the mud-brick debris), the storerooms along the south. The west forecourt runs at the same level
// to the terrace's edge.
import { Mesh } from 'three';
import { terraceGroup } from './frame.js';
import { GB } from './geo.js';
import { stoneMaterial } from './stone.js';
import { gateGroundMaterial } from './gate-ground.js';
import { APA, at, floorY, courtY, rnd } from './apadana-plan.js';
import { apaMaterial } from './apadana-stone.js';
import { apaEarthMaterial } from './apadana-earth.js';
import { apaComplete } from './apadana-stone.js';
import { freshMats } from './complete-parapet.js';
import { gateGroundMaterial as ggm } from './gate-ground.js';

const E = APA.edge;

// era 'complete' (as built): the same walls with every top block in place and crisp; the top paved in fresh stone
// slabs, the floor under the roof in mud plaster with a greenish-grey finish
// coat (T, high: the report found it in every unit of the building), no beds (the walls stand: apadana-hall.js)
export function apadanaPlatform(era = 'today') {
  const site = terraceGroup('apadana-platform');
  const r = rnd(3.7), C = era === 'complete', fresh = C ? freshMats() : null;
  const mWall = C ? apaComplete(fresh.wall, { light: false }) : stoneMaterial('wall', { seed: 8.1, footY: 0, courseH: 0.85, repair: 0.04 });
  const mTop = C ? apaComplete(fresh.top, { light: false }) : stoneMaterial('top', { seed: 9.3 });
  const mGravel = gateGroundMaterial('gravel'), mMud = gateGroundMaterial('mud');
  const mKerb = apaMaterial('carved', { seed: 4.4, footY: 2.6 });
  const shadowy = (o) => { o.castShadow = true; o.receiveShadow = true; return o; };

  // ------------------------------------------------------------------ the retaining walls: the face, the top course
  // runs: [u0, v0, u1, v1, outward normal (nu, nv)] along the north face (from the terrace's west edge) and the east
  const W0 = APA.forecourtW - APA.cx;   // the terrace's west edge in u
  const runs = [[W0 + 0.3, -E, E, -E, 0, -1], [E, -E, E, E + 0.5, 1, 0]];
  const gw = new GB(), gt = new GB([['aK', 1]]);
  const BAND = 3.6;   // the solid behind the face, under the top course and the gravel
  for (const [u0, v0, u1, v1, nu, nv] of runs) {
    const L = Math.hypot(u1 - u0, v1 - v0), tu = (u1 - u0) / L, tv = (v1 - v0) / L;
    // the face in strips of ~2 m, from the courtyard (a little under it) to under the top course
    const n = Math.ceil(L / 2);
    for (let i = 0; i < n; i++) {
      const a0 = (L * i) / n, a1 = (L * (i + 1)) / n;
      const [x0, z0] = at(u0 + tu * a0, v0 + tv * a0), [x1, z1] = at(u0 + tu * a1, v0 + tv * a1);
      const yb0 = courtY(u0 + tu * a0 + nu * 0.5, v0 + tv * a0 + nv * 0.5) - 0.4, yb1 = courtY(u0 + tu * a1 + nu * 0.5, v0 + tv * a1 + nv * 0.5) - 0.4;
      const yt0 = floorY(u0 + tu * a0) - 0.62, yt1 = floorY(u0 + tu * a1) - 0.62;
      // the face looks out along (nu, nv): wind so it does
      gw.quad([x0, yb0, z0], [x0, yt0, z0], [x1, yt1, z1], [x1, yb1, z1]);
    }
    // the top course: blocks 1.3-3.4 m long, 0.6 m high, 1.2-1.6 m deep; a few lost (a gap down to the course below,
    // its bed open), some broken back at the arris (a bevel, the break honey-coloured)
    let a = 0;
    while (a < L - 0.2) {
      const bl = Math.min(L - a, 1.3 + r() * 2.1), dep = 1.2 + r() * 0.4, lost0 = r() < 0.07, broke0 = !lost0 && r() < 0.22, lost = lost0 && !C, broke = broke0 && !C;
      const uA = u0 + tu * (a + 0.005), vA = v0 + tv * (a + 0.005), uB = u0 + tu * (a + bl - 0.005), vB = v0 + tv * (a + bl - 0.005);
      const yT0 = floorY(uA) - (lost ? 0.62 : 0.02 + r() * 0.03), yT = C ? floorY(uA) - 0.05 : yT0, yB = floorY(uA) - 0.62;
      const out0 = (r() - 0.5) * 0.04, out = C ? out0 * 0.15 : out0;   // proud or shy of the face (as built: laid true)
      const P = (u, v, d, y) => { const [x, z] = at(u + nu * d, v + nv * d); return [x, y, z]; };
      const bev0 = broke0 ? 0.12 + r() * 0.3 : 0.015, bev = C ? 0.006 : bev0;
      const k = broke ? [1] : [0];
      const f0 = P(uA, vA, out, yB), f1 = P(uB, vB, out, yB), f2 = P(uB, vB, out, yT - bev), f3 = P(uA, vA, out, yT - bev);
      const t0 = P(uA, vA, out - bev, yT), t1 = P(uB, vB, out - bev, yT), b0 = P(uA, vA, -dep, yT), b1 = P(uB, vB, -dep, yT);
      const quad = (p0, p1, p2, p3, kk = [0]) => {
        // facing outward or up: wind by the normal's direction
        const ax = p1[0] - p0[0], ay = p1[1] - p0[1], az = p1[2] - p0[2], bx = p3[0] - p0[0], by = p3[1] - p0[1], bz = p3[2] - p0[2];
        const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        const [ox, oz] = at(nu, nv); const [cx, cz] = at(0, 0); const ow = [ox - cx, oz - cz];
        const dot = nx * ow[0] + nz * ow[1] + ny * 2;
        if (dot >= 0) gt.quad(p0, p1, p2, p3, null, { aK: kk }, { aK: kk }, { aK: kk }, { aK: kk }); else gt.quad(p0, p3, p2, p1, null, { aK: kk }, { aK: kk }, { aK: kk }, { aK: kk });
      };
      if (!lost) {
        quad(f0, f1, f2, f3);
        quad(f3, f2, t1, t0, k);   // the arris, broken or eased
        quad(t0, t1, b1, b0);      // the top
        // the block's ends (the joints, seen where a neighbour is lost or lower)
        quad(P(uA, vA, out, yB), P(uA, vA, out, yT - bev), P(uA, vA, out - bev, yT), P(uA, vA, -dep, yT));
        quad(P(uB, vB, -dep, yT), P(uB, vB, out - bev, yT), P(uB, vB, out, yT - bev), P(uB, vB, out, yB));
      } else {
        quad(P(uA, vA, 0.05, yB + 0.005), P(uB, vB, 0.05, yB + 0.005), P(uB, vB, -dep, yB + 0.005), P(uA, vA, -dep, yB + 0.005), [0.6]);   // the open bed
      }
      a += bl;
    }
  }
  site.add(shadowy(new Mesh(gw.build(), mWall)), shadowy(new Mesh(gt.build(), mTop)));

  if (C) {   // as built: the top paved level with the top course, the hall's floor plastered
    const g = new GB(), gh = new GB(), u0 = W0 + 0.3, u1 = E, v0 = -E, v1 = E, S = 4;
    for (let u = u0; u < u1 - 1e-6; u += S) for (let v = v0; v < v1 - 1e-6; v += S) {
      const ua = u, ub = Math.min(u + S, u1), va = v, vb = Math.min(v + S, v1);
      const p = (uu, vv) => { const [x, z] = at(uu, vv); return [x, floorY(uu) - 0.05, z]; };
      g.quad(p(ua, vb), p(ub, vb), p(ub, va), p(ua, va), [0, 1, 0]);
    }
    const H = APA.half; { const p = (uu, vv) => { const [x, z] = at(uu, vv); return [x, floorY(uu) - 0.045, z]; }; // the report: in all the building's units the floor is mud plaster with the walls' greenish-grey finish coat; laid
      // over the hall, the doorways and the three porticoes to their outer columns (fix pass 1; it was red, and only in the hall)
      const O = APA.outer, Q = 54.6; for (const [a, b, c, d] of [[-H, H, -H, H], [-O, O, -Q, -H], [H, Q, -H, O], [-Q, -H, -H, O]]) gh.quad(p(a, d), p(b, d), p(b, c), p(a, c), [0, 1, 0]); }
    const top = new Mesh(g.build(), mTop); top.receiveShadow = true; top.name = 'apadana-paving'; site.add(top);
    const hall = new Mesh(gh.build(), apaComplete(ggm('plaster', { foot: 0 }), { plaster: true, fill: 0.1 })); hall.receiveShadow = true; hall.name = 'apadana-hall-floor'; site.add(hall);
    site.userData.mats = { mWall, mTop };
    return site;
  }
  // ------------------------------------------------------------------ the top: uneven earth, gravel and grass (pass 2)
  // photographs (cm-08, cm-12, cm-15): not a level gravel field but trodden earth rising and falling by 0.1-0.4 m over
  // a few metres, swelling over buried wall stubs and rubble, gravel spread on the ways, grass in patches
  {
    const g = new GB(), S = 1.25;
    const u0 = W0 + 2.6, u1 = E - 0.6, v0 = -E + 0.6, v1 = E;
    const bump = (uu, vv) => {
      const n = Math.sin(uu * 0.31 + 1.3) * Math.sin(vv * 0.27 + 0.4) * 0.12 + Math.sin(uu * 0.83 + vv * 0.61) * 0.05 + Math.sin(uu * 1.9 - vv * 1.7) * 0.02;
      const edge = Math.min(1, Math.min(uu - u0, u1 - uu, vv - v0, v1 - vv) / 3);   // flush with the top course at the edges
      return (n + 0.06) * edge;
    };
    for (let u = u0; u < u1 - 1e-6; u += S) for (let v = v0; v < v1 - 1e-6; v += S) {
      const ua = u, ub = Math.min(u + S, u1), va = v, vb = Math.min(v + S, v1);
      const p = (uu, vv) => { const [x, z] = at(uu, vv); return [x, floorY(uu) + bump(uu, vv), z]; };
      g.quad(p(ua, vb), p(ub, vb), p(ub, va), p(ua, va));
    }
    const top = new Mesh(g.build(), apaEarthMaterial()); top.receiveShadow = true; top.name = 'apadana-earth'; site.add(top);
    void mGravel;
  }

  // ------------------------------------------------------------------ the walls' lines today: low kerbed beds
  {
    const gk = new GB(), gm = new GB();
    // a bed between (ua, va) and (ub, vb), h high, kerbs 0.28 m wide round it; the earth inside a little domed
    const bed = (ua, va, ub, vb, h = 0.24, rough = 0) => {
      const fy = floorY((ua + ub) / 2);
      const kw = 0.28, y1 = fy + h;
      const box = (a0, b0, a1, b1, yb, yt) => {
        const [x0, z0] = at(a0, b0), [x1, z1] = at(a1, b1);
        gk.box(Math.min(x0, x1), Math.max(x0, x1), yb, yt, Math.min(z0, z1), Math.max(z0, z1));
      };
      box(ua, va, ub, va + kw, fy - 0.1, y1); box(ua, vb - kw, ub, vb, fy - 0.1, y1);
      box(ua, va + kw, ua + kw, vb - kw, fy - 0.1, y1); box(ub - kw, va + kw, ub, vb - kw, fy - 0.1, y1);
      // the earth: a low dome in 1 m cells
      const nu = Math.max(1, Math.round((ub - ua - 2 * kw) / 1.2)), nv = Math.max(1, Math.round((vb - va - 2 * kw) / 1.2));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const p = (ii, jj) => {
          const uu = ua + kw + (ub - ua - 2 * kw) * ii / nu, vv = va + kw + (vb - va - 2 * kw) * jj / nv;
          const edge = Math.min(ii, nu - ii, jj, nv - jj) > 0 ? 1 : 0;
          const [x, z] = at(uu, vv);
          return [x, y1 - 0.04 + edge * (0.05 + rough * (0.25 + 0.35 * Math.sin(uu * 0.9) * Math.cos(vv * 0.7))), z];
        };
        gm.quad(p(i, j + 1), p(i + 1, j + 1), p(i + 1, j), p(i, j));
      }
    };
    const H = APA.half, O = APA.outer;
    // the hall's walls, with their doorways: north two (u ±8.65, 4.6 m), south two (2.6 m), east and west one (5.3 m)
    const span = (a0, a1, gaps) => { const out = []; let s = a0; for (const [c, w] of gaps.sort((x, y) => x[0] - y[0])) { out.push([s, c - w / 2]); s = c + w / 2; } out.push([s, a1]); return out; };
    for (const [s0, s1] of span(-O, O, [[-8.65, 4.6], [8.65, 4.6]])) bed(s0, -O, s1, -H);
    for (const [s0, s1] of span(-O, O, [[-8.65, 2.6], [8.65, 2.6]])) bed(s0, H, s1, O);
    for (const [s0, s1] of span(-H, H, [[0, 5.3]])) { bed(-O, s0, -H, s1); bed(H, s0, O, s1); }
    // the porticoes' end walls (against the towers) and the towers: rough, higher ground of mud-brick debris
    for (const su of [-1, 1]) for (const sv of [-1, 1]) {
      const ua = su < 0 ? -E + 0.4 : O, ub = su < 0 ? -O : E - 0.4, va = sv < 0 ? -E + 0.4 : O, vb = sv < 0 ? -O : E - 0.4;
      bed(ua, va, ub, vb, 0.35, 1);
    }
    // the storerooms along the south between the towers: a row of small rooms, their walls as low beds
    for (let u = -O; u < O - 1; u += 7.1) { bed(u, O + 0.2, u + 0.9, E - 0.6, 0.3); }
    bed(-O, E - 1.6, O, E - 0.6, 0.3);
    site.add(shadowy(new Mesh(gk.build(), mKerb)), shadowy(new Mesh(gm.build(), mMud)));
  }
  site.userData.mats = { mWall, mTop, mGravel, mKerb };
  return site;
}

