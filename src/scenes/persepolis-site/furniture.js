// Part 1e: the visitors' things on the plaza in front of the Great Stairway, as the plaza photos show them: the
// glass house at the stair's foot (plaza-glass.js), information boards on two posts, steel benches with
// timber slats round the plaza's edge, litter bins, the low steel posts with a rope along the wall foot, the stone
// kerb round the paving, and the floodlight housings at the wall foot. Terrace frame.
import { Mesh } from 'three';
import { GB } from './geo.js';
import { ST, terraceGroup } from './frame.js';
import { litMaterial } from './stone.js';
import { PLAZA, AVENUE } from './ground.js';
import { rng } from '../../tex.js';
import { plazaGlass } from './plaza-glass.js';

export function furniture(M) {
  const g = terraceGroup('furniture'), R = rng(311), y0 = ST.yPlain;
  const steel = new GB(), galv = new GB(), dark = new GB(), wood = new GB(), white = new GB(), kerb = new GB();
  const post = (b, x, z, h, w = 0.05, y = y0) => b.box(x - w / 2, x + w / 2, y, y + h, z - w / 2, z + w / 2, 'ny');
  plazaGlass(g);   // the glass house and the screens before the stair (plaza-glass.js)
  // information boards: a dark panel between two posts, angled toward the visitor
  for (const [x, z] of [[-24, -24], [-40, -12]]) {
    post(steel, x, z - 0.6, 1.5, 0.06); post(steel, x, z + 0.6, 1.5, 0.06);
    dark.box(x - 0.03, x + 0.03, y0 + 0.75, y0 + 1.55, z - 0.7, z + 0.7);
    // (pass 5) its printed face toward the plaza: a pale panel inside the dark frame, a dark title band across its top
    white.box(x - 0.042, x - 0.03, y0 + 0.82, y0 + 1.4, z - 0.63, z + 0.63);
    dark.box(x - 0.046, x - 0.042, y0 + 1.31, y0 + 1.38, z - 0.6, z + 0.6);
  }
  // benches along the plaza's north and south edges and the avenue
  const bench = (x, z, alongX) => {
    const L = 1.9, hw = 0.24;
    for (const s of [-1, 1]) { const px = alongX ? x + s * (L / 2 - 0.15) : x, pz = alongX ? z : z + s * (L / 2 - 0.15); steel.box(px - 0.04, px + 0.04, y0, y0 + 0.42, pz - 0.04, pz + 0.04); }
    for (let k = 0; k < 3; k++) { const o = -hw + k * hw; if (alongX) wood.box(x - L / 2, x + L / 2, y0 + 0.42, y0 + 0.46, z + o - 0.07, z + o + 0.07); else wood.box(x + o - 0.07, x + o + 0.07, y0 + 0.42, y0 + 0.46, z - L / 2, z + L / 2); }
  };
  for (let x = -44; x < -16; x += 7 + R() * 3) { bench(x, PLAZA.z0 + 1.2, true); bench(x + 2, PLAZA.z1 - 1.2, true); }
  for (let x = -150; x < -80; x += 14 + R() * 6) { bench(x, AVENUE.z0 + 1.1, true); bench(x + 5, AVENUE.z1 - 1.1, true); }
  // litter bins: square galvanised bins standing on the paving, a dark rim (cm-entrance02, pass 5)
  const bin = (x, z) => { galv.box(x - 0.2, x + 0.2, y0, y0 + 0.62, z - 0.2, z + 0.2); dark.box(x - 0.215, x + 0.215, y0 + 0.62, y0 + 0.65, z - 0.215, z + 0.215, 'ny'); };
  for (const [x, z] of [[-30, -16], [-24, 22], [-46, 7.5], [-46, -7.5], [-80, 7.2], [-120, -7.2]]) bin(x, z);
  // the rope along the wall foot, north and south of the stair: posts every 2.5 m, 2.2 m out from the face
  for (const s of [-1, 1]) {
    const pts = []; for (let z = s > 0 ? 34 : 21; z < 44; z += 2.5) pts.push(s * z);
    for (const z of pts) post(steel, ST.xOut - 2.2, z, 0.85, 0.045);
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 6; k++) { // the rope sagging between posts
      const t0 = k / 6, t1 = (k + 1) / 6, sag = (t) => 0.82 - 0.12 * 4 * t * (1 - t);
      const za = pts[i] + (pts[i + 1] - pts[i]) * t0, zb = pts[i] + (pts[i + 1] - pts[i]) * t1;
      white.box(ST.xOut - 2.21, ST.xOut - 2.19, y0 + Math.min(sag(t0), sag(t1)) - 0.012, y0 + Math.max(sag(t0), sag(t1)) + 0.012, Math.min(za, zb), Math.max(za, zb));
    }
  }
  // the kerb: dressed stone 0.3 m wide, 0.12 m proud of the soil, round the plaza and the avenue
  const k = (xa, xb, za, zb) => kerb.box(xa, xb, y0 - 0.25, y0 + 0.02, za, zb);
  k(PLAZA.x0 - 0.3, PLAZA.x1, PLAZA.z0 - 0.3, PLAZA.z0); k(PLAZA.x0 - 0.3, PLAZA.x1, PLAZA.z1, PLAZA.z1 + 0.3);
  k(PLAZA.x0 - 0.3, PLAZA.x0, PLAZA.z0, AVENUE.z0); k(PLAZA.x0 - 0.3, PLAZA.x0, AVENUE.z1, PLAZA.z1);
  k(AVENUE.x0, PLAZA.x0 - 0.3, AVENUE.z0 - 0.3, AVENUE.z0); k(AVENUE.x0, PLAZA.x0 - 0.3, AVENUE.z1, AVENUE.z1 + 0.3);
  const mk = (b, m) => { const o = new Mesh(b.build(), m); o.castShadow = true; o.receiveShadow = true; g.add(o); };
  mk(steel, litMaterial({ color: 0x4a4c4c, roughness: 0.5, metalness: 0.55 }));
  mk(galv, litMaterial({ color: 0xa3a6a2, roughness: 0.45, metalness: 0.6 }));
  mk(dark, litMaterial({ color: 0x5d6466, roughness: 0.6, metalness: 0.3 }));
  mk(wood, litMaterial({ color: 0x6a5641, roughness: 0.85 }));
  mk(white, litMaterial({ color: 0xd8d4c8, roughness: 0.7 }));
  mk(kerb, M.top);
  return g;
}
