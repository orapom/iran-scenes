// What stands between the two faces of the temple's walls: small stones in mortar (1936 report p. 119; elevations 2 to 4 hatch it where it shows). Today the tops of the low walls
// are broad flat blocks, some gone and grown over (b024, b066); on the NW gable the core lies bare on the W half and rises over the outer steps in a lump of grey rubble
// (elevation 3; b009, b044, f203, f188). Complete: filled to the faces' tops under a course of flat slabs, higher between the bulls.
import { Vector3 } from 'three';
import { IN, OUT, WT, CROWN, BULLS, RUBBLE, plan } from './plan.js';
import { frame, mix, tone, GREY, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-wall-tops', name: { fa: 'سر دیوارها و هستهٔ لاشه‌سنگی معبد آناهیتا', en: 'Temple of Anahita: the wall tops and the rubble core' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 18.5, d: 18.5, h: 5 },
  sources: ['u-map-58', 'u-map-59', 'b066', 'b024', 'b009', 'b044', 'f203', 'f188'],
  budget: { tris: 60000 },
};

const UP = new Vector3(0, 1, 0), HALF = IN + WT * 0.6;
// a point on a wall's top: side 0-3 (ne sw se nw), along it, across from the court's centre
export const posOn = (side, along, across) => [side === 0 ? across : side === 1 ? -across : along, side < 2 ? along : side === 2 ? across : -across];
const faceOf = (side) => (side < 2 ? frame([0, 0, 0], [0, 0, 1], [side === 0 ? 1 : -1, 0, 0], [0, 1, 0]) : frame([0, 0, 0], [1, 0, 0], [0, 0, side === 2 ? 1 : -1], [0, 1, 0]));

function lay(B, P, r) {
  const fresh = P.complete, coreC = () => (fresh ? mix(tone(r, true), [0.7, 0.66, 0.58], 0.5) : mix([0.44, 0.42, 0.37], [0.58, 0.55, 0.48], r()));
  const RV = new Vector3();
  // a rough stone: turned and tipped its own way, lumpy, grey and lichened
  const stone = (x, y, z, N0, s1, s2, s3, c, tip = 0.9) => {
    const N = N0.clone().add(RV.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(tip)).normalize(), U = new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(N).normalize(), V = new Vector3().crossVectors(N, U);
    B.block({ O: new Vector3(x, y, z), U, V, N }, -s1 / 2, s1 / 2, -s2 / 2, s2 / 2, s3, s3 * 0.45, c, { rnd: r, chip: 0.8, ch: 0.045, rough: 1.0 });
  };
  const rubC = () => { const q = r(); return mix(tone(r), q < 0.45 ? [0.36, 0.35, 0.33] : q < 0.75 ? [0.44, 0.41, 0.36] : [0.6, 0.58, 0.53], 0.68 + r() * 0.27); };
  const seg = 0.4;
  for (let side = 0; side < 4; side++) {
    const len = side < 2 ? OUT - 0.32 : IN + 0.3, sg = side === 0 || side === 2 ? 1 : -1;
    const box = (u, c0, c1, y0, y1) => { const a = Math.min(sg * c0, sg * c1), b = Math.max(sg * c0, sg * c1); if (side < 2) B.box(a, y0, u, b, y1, Math.min(len, u + seg), coreC()); else B.box(u, y0, a, Math.min(len, u + seg), y1, b, coreC()); };
    for (let u = -len; u < len - 1e-6; u += seg) {
      const um = Math.min(len, u + seg / 2), d = fresh ? 0.38 : 0.2 + r() * 0.1, ti = P.topAt(side, um, IN + 0.5) - d, to = P.topAt(side, um, OUT - 0.5) - d;
      box(u, IN + 0.3, HALF, CROWN + 0.1, ti); box(u, HALF, OUT - 0.32, CROWN + 0.1, to);
      if (fresh) continue;
      // the core's bare side where the outer face has gone: packed stones in grey mortar, bulging a little (b009, b044)
      const inRub = side === 3 && um > RUBBLE[0] && um < RUBBLE[1], ref = side === 3 ? P.WALLS.nwOut(um) : to + d;
      if (inRub) for (let i = 0; i < 15; i++) {
        const y = ref - 0.1 + Math.pow(r(), 0.9) * Math.max(0.05, to + 0.25 - ref), onTop = r() < 0.3, across = onTop ? HALF + r() * (OUT - HALF - 0.25) : OUT - 0.34 + r() * 0.16, [x, z] = posOn(side, u + r() * seg, across);
        stone(x, onTop ? to + 0.08 : y, z, onTop ? UP : new Vector3(0, 0.25, -1), 0.2 + r() * 0.3, 0.16 + r() * 0.2, 0.22 + r() * 0.2, rubC(), 0.35);
      }
      if (ti - to > 0.25) for (let i = 0; i < Math.ceil((ti - to) * 5); i++) { const [x, z] = posOn(side, u + r() * seg, HALF + r() * 0.06), n = posOn(side, 0, 1); stone(x, to + r() * (ti - to + 0.1), z, new Vector3(n[0], 0.2, n[1]), 0.2 + r() * 0.26, 0.16 + r() * 0.18, 0.2 + r() * 0.16, rubC(), 0.35); }
    }
    // the top course over the core: slabs across it; a coping on every level when complete
    const F = faceOf(side), W = [P.WALLS.ne, P.WALLS.swIn, P.WALLS.se, P.WALLS.nw][side];
    for (const [c0, c1] of [[IN + 0.02, HALF], [HALF, OUT - 0.02]]) for (let u = -len - (side < 2 ? 0.3 : 0); u < len + (side < 2 ? 0.3 : 0) - 0.1;) {
      const at = (q) => P.topAt(side, q, (c0 + c1) / 2), top0 = at(u + 0.05); let L = Math.min(len + (side < 2 ? 0.3 : 0) - u, 0.7 + r() * 0.7);
      for (let e = 0.1; e < L; e += 0.05) if (Math.abs(at(u + e) - top0) > 0.05) { L = e; break; }
      const uc = u + L / 2, rub = !fresh && side === 3 && c0 > IN + 0.5 && uc > RUBBLE[0] && uc < RUBBLE[1], bull = fresh && side > 1 && BULLS.some((b) => Math.abs(uc - b) < 0.45 + L / 2) && c0 < IN + 0.5;
      if (L > 0.12 && !rub && !bull && (fresh || r() > 0.16)) {
        const g = fresh ? 0.004 : 0.008 + r() * 0.02, c = fresh ? tone(r, true) : mix(tone(r), GREY, 0.3 + r() * 0.3), F2 = fresh ? F : { ...F, N: F.N.clone().add(new Vector3((r() - 0.5) * 0.03, 0, (r() - 0.5) * 0.03)).normalize() };
        B.block(F2, u + g, u + L - g, c0 + 0.5 * (c0 < IN + 0.5) + g, c1 - 0.45 * (c1 > OUT - 0.5) - g, 0.36, top0 - 0.01, c, { rnd: r, rough: fresh ? 0.08 : 0.4 + r() * 0.3, chip: fresh ? 0.02 : 0.4, ch: fresh ? 0.014 : 0.045 });
      }
      u += L;
    }
    void W;
  }
  if (fresh) return;
  // loose stones where a slab has gone, and on the gable's steps (b066, b024)
  for (let i = 0; i < 60; i++) {
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.5 : IN), across = IN + 0.6 + r() * (WT - 1.1), [x, z] = posOn(side, along, across);
    stone(x, P.topAt(side, along, across) - 0.06, z, UP, 0.14 + r() * 0.24, 0.12 + r() * 0.18, 0.1 + r() * 0.1, mix(tone(r), [0.56, 0.54, 0.48], 0.4 + r() * 0.4));
  }
}

export const build = standalone(lay, plan, 3301);
export { lay };
