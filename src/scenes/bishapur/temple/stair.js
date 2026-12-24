// The stair down to the court, on the middle of its SE side (u-map-54, section A-A, elevation 4; 1936 report: "a vaulted stair of some twenty steps", 1938: 25): from the palace's ground
// 25 steps lead straight down to a level passage under the wall, 6.7 m below. Its lower part lies under a round vault that climbs with the steps in stepped rings, the upper part
// is open between ashlar walls that rise with it to 1.9 m over its head (f038, f111). The same in both states; complete, the vault runs on and the walls stand whole.
import { Vector3 } from 'three';
import { OUT, TER, CORRS, DOOR, STAIR as S, OUTER, stairY, stairCrown, stairWall, COURSES, plan } from './plan.js';
import { frame, mix, tone, GREY, colourFor, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-stair', name: { fa: 'پلکان معبد آناهیتا', en: 'Temple of Anahita: the stair' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 3.4, d: 10.6, h: 8.6 },
  sources: ['u-map-54', 'u-map-55', 'u-map-56', 'u-map-59', 'f038', 'f111', 's36-pl40-temple', 'places/bishapur/NOTES.md#what-the-official-drawings-say'],
  budget: { tris: 25000 },
};

const X = S.w / 2, R = X - 0.012, Z0 = CORRS.se.b;

function lay(B, P, r, ctx) {
  const G = ctx.ground || B, fresh = P.complete, mouth = S.mouth, V = (x, y, z) => new Vector3(x, y, z);
  // the day comes down the stair: dark under the vault's foot, full light past its mouth (f111)
  const lit = (p) => { const a = Math.min(1, Math.max(0, (p.z - Z0) / (mouth - Z0 + 0.9))); return 0.1 + 0.8 * a * a * (3 - 2 * a) + (p.z > mouth ? 0.1 : 0); };
  const topF = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]), stepC = () => mix(tone(r, fresh), [0.8, 0.76, 0.68], 0.3), dim = (c, k) => c.map((v) => v * k);
  // the level passage, crossing the narrow corridor in the wall's foot, then the steps
  for (let z = Z0 - 0.02; z < S.z0 - 0.02;) { const L = Math.min(S.z0 - z, 0.45 + r() * 0.3); G.block(topF, -X + 0.004, X - 0.004, z + 0.006, z + L - 0.006, 0.15, S.y0, dim(stepC(), lit(V(0, 0, z))), { rnd: r, rough: 0.05, chip: 0.2 }); z += L; }
  for (let i = 0; i < S.n; i++) {
    const z = S.z0 + i * S.run, top = S.y0 + (i + 1) * S.rise, k = lit(V(0, 0, z + 0.2)), cut = r() < 0.5 ? [-X, X] : [-X, -X + S.w * (0.35 + r() * 0.3), X];
    for (let j = 0; j < cut.length - 1; j++) G.block(topF, cut[j] + 0.004, cut[j + 1] - 0.004, z + 0.004, z + S.run + 0.1, S.rise + 0.12, top, dim(stepC(), k), { rnd: r, rough: fresh ? 0.05 : 0.25, chip: fresh ? 0.03 : 0.5, ch: fresh ? 0.012 : 0.045 });   // (the nosings worn round: f038, f111)
  }
  // ---- the two side walls: coursed like the court's, standing as high as section A-A draws them
  const topW = (z) => stairWall(z, fresh);
  for (const sg of [-1, 1]) {
    const F = frame([sg * X, 0, 0], [0, 0, 1], [0, 1, 0], [-sg, 0, 0]), W = S.wall, zE = S.end;
    B.layFace(F, { rnd: r, depth: 0.4, ends: () => [Z0, zE], top: topW, hole: (z, y0, y1) => y1 < stairY(z) - 0.1, colour: colourFor({ top: topW, fresh }), base: 2, rough: 0.12, len: [0.8, 0.5], lost: 0, fresh, shade: (p) => lit(p) * (sg > 0 && !(p.y > 8) ? 0.8 : 1) });
    for (let z = Z0; z < zE - 0.01; z += 0.4) { const a = Math.min(topW(z), topW(Math.min(zE, z + 0.4))) - 0.1, x0 = sg * (X + 0.2), x1 = sg * (X + W - 0.2); B.box(Math.min(x0, x1), Math.max(0.2, stairY(z) - 0.8), z, Math.max(x0, x1), a - 0.1, Math.min(zE, z + 0.4), [0.3, 0.28, 0.24], 'pxnxpynzpz'); }
    // outside, over the ground: small coursed stones (elevation 4); the end by the palace of big blocks
    const O = frame([sg * (X + W), 0, 0], [0, 0, 1], [0, 1, 0], [sg, 0, 0]), rows = []; for (let y = TER - 0.35; y < 9.3; y += 0.225) rows.push([y, 0.225]);
    B.layFace(O, { rnd: r, depth: 0.3, courses: fresh ? OUTER : rows, ends: () => [mouth - 0.1, zE], top: topW, colour: colourFor({ top: topW, outer: true, fresh }), base: TER, rough: fresh ? 0.1 : 0.4, len: fresh ? [0.8, 0.24] : [0.3, 0.3], lost: 0, even: true, fresh });
    const N = frame([0, 0, zE], [1, 0, 0], [0, 1, 0], [0, 0, 1]), e0 = Math.min(sg * X, sg * (X + W)), e1 = Math.max(sg * X, sg * (X + W));
    B.layFace(N, { rnd: r, depth: 0.3, courses: OUTER, ends: () => [e0, e1], top: () => topW(zE), colour: colourFor({ top: () => topW(zE), outer: true, fresh }), base: TER, rough: 0.25, len: [0.8, 0.2], lost: 0, even: true, fresh });
    // the wall's top: flat slabs, one to its breadth, bedded on the last whole course
    const seat = (y, set) => { let q = 0; for (const [a, h] of set) if (a + h <= y + 0.02) q = a + h; return q; };
    for (let z = mouth - 0.1; z < zE - 0.05;) { const L = Math.min(zE - z, 0.5 + r() * 0.5), y0 = Math.min(topW(z + 0.05), topW(z + L - 0.05)), qa = seat(y0, COURSES), qb = seat(y0, fresh ? OUTER : rows), y = Math.max(qa, qb) + 0.16; B.block(topF, e0 + 0.02, e1 - 0.02, z + 0.008, z + L - 0.008, y - Math.min(qa, qb) + 0.05, y, fresh ? tone(r, true) : mix(tone(r), GREY, 0.4 + r() * 0.2), { rnd: r, rough: fresh ? 0.08 : 0.22, chip: fresh ? 0.02 : 0.45, ch: 0.016 }); z += L; }
  }
  // ---- the vault: a barrel of wedge stones that climbs with the steps (f111); at its foot, over the level passage, a lower piece, so that there one step shows in it
  const NA = 12, ringL = 0.52, low = Z0 + 1.0; let z = Z0;
  const arc = (a, y, zz) => V(Math.cos(a) * R, y - R + Math.sin(a) * R, zz), crown = (q) => (q < low - 0.001 ? stairCrown(Z0) - 0.35 : stairCrown(q));
  const face = (zz, y, yl) => { for (let k = 0; k < NA; k++) { const c = dim(mix(tone(r, fresh), [0.8, 0.76, 0.68], 0.25), lit(V(0, 0, zz)) * 0.95), pa = arc((k / NA) * Math.PI, y, zz), pb = arc(((k + 1) / NA) * Math.PI, y, zz); B.quad(pa, pb, V(pb.x, Math.min(pb.y, yl(pb)), zz), V(pa.x, Math.min(pa.y, yl(pa)), zz), c, c, c, c, V(0, 0, 1)); } };
  face(Z0, crown(Z0), () => DOOR.y + DOOR.h); face(low, stairCrown(low), (p) => p.y - (stairCrown(low) - crown(Z0)));
  // today its mouth is broken off stone by stone (f038, f111)
  const jag = Array.from({ length: NA / 2 }, () => (fresh ? 0 : 0.04 + r() * r() * 0.62)), zk = (k) => mouth - jag[k >> 1];
  while (z < mouth - 0.05) {
    const z1 = z < low - 0.01 ? Math.min(low, z + 0.5) : Math.min(mouth, z + ringL), ya = crown(z), yb = z1 <= low + 0.001 ? crown(Z0) : stairCrown(z1), tones = [0, 1, 2, 3, 4, 5].map(() => mix(tone(r, fresh), [0.8, 0.76, 0.68], 0.25)), seam = [0.12, 0.11, 0.09];
    const Z1 = z1, YB = yb; for (let k = 0; k < NA; k++) {
      const z1 = Math.min(Z1, zk(k)), yb = z1 < Z1 ? stairCrown(z1) : YB; if (z1 <= z + 0.02) continue;
      const a0 = (k / NA) * Math.PI, a1 = ((k + 1) / NA) * Math.PI, am = (a0 + a1) / 2, c = tones[k >> 1], n = (a) => V(-Math.cos(a), -Math.sin(a), 0), l0 = lit(V(0, 0, z)), l1 = lit(V(0, 0, z1)), c0 = dim(c, l0 * 0.76), c1 = dim(c, l1 * 0.76);
      B.quad(arc(a0, ya, z), arc(a1, ya, z), arc(a1, yb, z1), arc(a0, yb, z1), c0, c0, c1, c1, n(am), n(a0), n(a1), n(a1), n(a0));
      // the joints: between ring and ring, and along the vault between stone and stone
      const S0 = dim(seam, l0), S1 = dim(seam, l1), e = 0.004, jw = fresh ? 0.004 : 0.008, q = (a, y, zz) => arc(a, y, zz).addScaledVector(n(a), e);
      B.quad(q(a0, ya, z), q(a1, ya, z), q(a1, ya + jw * 1.4, z + jw * 2), q(a0, ya + jw * 1.4, z + jw * 2), S0, S0, S0, S0, n(am));
      if (k % 2 === 0 && k) B.quad(q(a0 - jw / R, ya, z), q(a0 + jw / R, ya, z), q(a0 + jw / R, yb, z1), q(a0 - jw / R, yb, z1), S0, S0, S1, S1, n(a0));
    }
    // the vault's foot over the side walls' face
    for (const sg of [-1, 1]) { const c = dim(tones[0], lit(V(0, 0, z)) * 0.7), x0 = sg > 0 ? R - 0.002 : -X, x1 = sg > 0 ? X + 0.05 : -R + 0.002; B.quad(V(x0, ya - R, z), V(x1, ya - R, z), V(x1, yb - R, z1), V(x0, yb - R, z1), c, c, c, c, V(0, -1, 0)); }
    z = z1;
  }
  // its mouth: the last ring's face with the masonry over it, and the slab that covers it outside, 0.8 m over the ground (section A-A: +0.55)
  { const yt = 7.12, L = lit(V(0, 0, mouth)); for (let k = 0; k < NA; k++) { const q = zk(k), y = stairCrown(q), a = arc((k / NA) * Math.PI, y, q), b = arc(((k + 1) / NA) * Math.PI, y, q), c = dim(mix(tone(r, fresh), [0.85, 0.8, 0.7], 0.2), fresh ? 1 : 0.8), h = (p) => Math.max(p.y + 0.05, yt); B.quad(a, b, V(b.x, h(b), q), V(a.x, h(a), q), c, c, c, c, V(0, 0, 1));
      if (k + 1 < NA && Math.abs(zk(k + 1) - q) > 0.01) { const q2 = zk(k + 1), b2 = arc(((k + 1) / NA) * Math.PI, stairCrown(q2), q2), d = dim(c, 0.6 * L); B.quad(b, b2, V(b2.x, h(b2), q2), V(b.x, h(b), q), d, d, d, d, V(q > q2 ? 1 : -1, 0, 0)); } } }
  const LX = 2.15;
  for (let x = -LX; x < LX - 0.05;) { const W = Math.min(LX - x, 0.6 + r() * 0.5); for (let q = OUT + 0.01; q < mouth - 0.05;) { const L = Math.min(mouth - q, 0.7 + r() * 0.6); B.block(topF, x + 0.006, x + W - 0.006, q + 0.006, q + L - 0.006, 0.4, 7.14 - r() * 0.03, fresh ? tone(r, true) : mix(tone(r), GREY, 0.35 + r() * 0.25), { rnd: r, rough: fresh ? 0.08 : 0.4, chip: fresh ? 0.03 : 0.4 }); q += L; } x += W; }
  for (const sg of [-1, 1]) B.layFace(frame([sg * LX, 0, 0], [0, 0, 1], [0, 1, 0], [sg, 0, 0]), { rnd: r, depth: 0.4, courses: OUTER, ends: () => [OUT, mouth], top: () => 7.05, colour: colourFor({ top: () => 7.05, outer: true, fresh }), base: TER, rough: 0.2, len: [0.7, 0.3], lost: 0, even: true, fresh });
  for (const sg of [-1, 1]) B.layFace(frame([0, 0, mouth], [1, 0, 0], [0, 1, 0], [0, 0, 1]), { rnd: r, depth: 0.4, courses: OUTER, ends: () => (sg < 0 ? [-LX, -X - S.wall] : [X + S.wall, LX]), top: () => 7.05, colour: colourFor({ top: () => 7.05, outer: true, fresh }), base: TER, rough: 0.2, len: [0.5, 0.3], lost: 0, even: true, fresh });
  B.box(-LX + 0.2, CORRS.se.spring + 2.6, OUT - 0.3, LX - 0.2, 6.8, mouth - 0.02, [0.3, 0.28, 0.24], 'pxnx');
}

export const build = standalone(lay, plan, 4409);
export { lay };
