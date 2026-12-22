// The tops of the double wall, between its two faces and over the corridor's vault: today a course of broad flat-worn
// blocks over most of the length, broken back in places to the rubble-and-earth core, a few loose stones (b066, b024,
// b009); the SW gable's lost SE half a narrow neck of dark grey mortared rubble rising ~1 m over the gable's top, the
// squarish block perched on it (b009, b044, f203, f188). Complete: the core filled to the faces' tops under a coping
// of flat slabs on every level and every step of the two gables.
import { Vector3 } from 'three';
import { IN, OUT, WT, CORR, SH, RPEAK, RUB1, plan } from './plan.js';
import { frame, mix, tone, GREY, standalone } from './geom.js';

export const meta = {
  id: 'bishapur/temple-wall-tops', name: { fa: 'سر دیوارها و هستهٔ لاشه‌سنگی معبد آناهیتا', en: 'Temple of Anahita: the wall tops and the rubble core' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 20.4, d: 20.4, h: 1.5 },
  sources: ['b066', 'b024', 'b009', 'b044', 'f203', 'f188'],
  budget: { tris: 40000 },
};

const UP = new Vector3(0, 1, 0);
const topF = (y = 0) => frame([0, y, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
// a point on a wall's top: side 0-3 (ne sw se nw), along it, across from the court's centre
export const posOn = (side, along, across) => [side === 0 ? across : side === 1 ? -across : along, side < 2 ? along : side === 2 ? across : -across];

function lay(B, P, r) {
  const fresh = P.complete, W = P.WALLS, base = CORR.crown + 0.05;
  const coreC = [0.5, 0.47, 0.41], coreTint = () => (fresh ? mix(tone(r, true), [0.7, 0.66, 0.58], 0.5) : mix(coreC, [0.62, 0.58, 0.5], r() * 0.6));
  const inRubble = (key, um) => !fresh && key === 'sw' && um > 0.3 && um < RUB1;
  // ---- the cores, in 0.4 m segments: under the faces' tops; today the SW and NW outer halves follow the broken outer face
  const seg = 0.4;
  for (let u = -OUT; u < OUT - 1e-6; u += seg) {
    const um = u + seg / 2;
    for (const [key, sgn] of [['ne', 1], ['sw', -1]]) {
      const xa0 = sgn > 0 ? IN + 0.3 : -OUT + 0.35, xb = sgn > 0 ? OUT - 0.35 : -IN - 0.3;
      let xa = xa0, t = (key === 'sw' ? W.swIn(um) : W[key](um)) - 0.18 - (fresh ? 0.02 : r() * 0.12);
      if (inRubble(key, um)) {   // the rubble mass over the shoulder, standing out to the lost outer face
        const rt = Math.max(SH, P.rubbleTop(um));
        B.box(-OUT + 0.08 + r() * 0.12, SH - 0.25, u, xb, rt - 0.12, u + seg, mix([0.4, 0.39, 0.36], [0.52, 0.5, 0.46], r()), 'pxnxpypznz');
        t = SH - 0.25;
      } else if (key === 'sw' && !fresh) {
        const to = Math.min(t, W.sw(um) - 0.18 - r() * 0.12), xm = -IN - WT * 0.45;
        if (to < t - 0.1) { B.box(xa, base, u, xm, to, u + seg, coreTint(), 'pxnxpypznz'); xa = xm; }
      }
      B.box(Math.min(xa, xb), base, u, Math.max(xa, xb), t, u + seg, coreTint(), 'pxnxpypznz');
    }
    if (um > -IN && um < IN) for (const [key, sgn] of [['se', 1], ['nw', -1]]) {
      const t = W[key](um) - 0.18 - (fresh ? 0.02 : r() * 0.12);
      let za = sgn > 0 ? IN + 0.3 : -OUT + 0.35; const zb = sgn > 0 ? OUT - 0.35 : -IN - 0.3;
      if (key === 'nw' && !fresh) { const to = Math.min(t, W.nwOut(um) - 0.18 - r() * 0.12), zm = -IN - WT * 0.45;
        if (to < t - 0.1) { B.box(u, base, za, u + seg, to, zm, coreTint(), 'pxnxpypznz'); za = zm; } }
      B.box(u, base, Math.min(za, zb), u + seg, t, Math.max(za, zb), coreTint(), 'pxnxpypznz');
    }
  }
  // ---- the top course over the core: slabs 0.7-1.6 m along, across the core in one or two pieces; complete a coping
  // on every level (the gables' steps included); today flat-worn, a third missing, set a little askew (b066, b024)
  const across0 = IN + 0.32, across1 = OUT - 0.34;
  for (let side = 0; side < 4; side++) {
    const len = side < 2 ? OUT : IN + 0.3, key = ['ne', 'sw', 'se', 'nw'][side];
    for (let u = -len; u < len - 0.1; ) {
      let L = Math.min(len - u, 0.7 + r() * 0.9); const uc = u + L / 2;
      // keep a coping slab on one level: cut it where the top steps
      const top0 = side === 1 ? W.swIn(u + 0.05) : W[key](u + 0.05);
      for (let e = 0.1; e < L; e += 0.1) { const tt = side === 1 ? W.swIn(u + e) : W[key](u + e); if (Math.abs(tt - top0) > 0.05) { L = e; break; } }
      const skip = (!fresh && (r() < 0.33 || inRubble(key, uc))) || L < 0.12;
      if (!skip) {
        const pieces = r() < 0.5 ? [[across0, across1]] : (() => { const m = across0 + (across1 - across0) * (0.4 + r() * 0.2); return [[across0, m], [m, across1]]; })();
        for (const [c0, c1] of pieces) {
          const t = (fresh ? top0 : P.topAt(side, uc, (c0 + c1) / 2) + 0.2) - 0.005;
          // the slab: u along the wall, v across; in the temple's frame
          const F = side < 2 ? frame([0, 0, 0], [0, 0, 1], [side === 0 ? 1 : -1, 0, 0], [0, 1, 0]) : frame([0, 0, 0], [1, 0, 0], [0, 0, side === 2 ? 1 : -1], [0, 1, 0]);
          if (!fresh) { F.N.add(new Vector3((r() - 0.5) * 0.06, 0, (r() - 0.5) * 0.06)).normalize(); }
          const g = fresh ? 0.004 : 0.01 + r() * 0.03, c = fresh ? tone(r, true) : mix(tone(r), GREY, 0.35 + r() * 0.3);
          B.block(F, u + g, u + L - g, c0 + g, c1 - g, 0.38, t, c, { rnd: r, rough: fresh ? 0.08 : 0.55 + r() * 0.3, chip: fresh ? 0.02 : 0.45, ch: fresh ? 0.014 : 0.05 });
        }
      }
      u += L;
    }
  }
  if (fresh) return;
  // a rough stone: turned and tipped its own way, lumpy, grey and lichened
  const RV = new Vector3();
  const stone = (x, y, z, N0, s1, s2, s3, c, tip = 0.9) => {
    const N = N0.clone().add(RV.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(tip)).normalize();
    const U = new Vector3(r() - 0.5, r() - 0.5, r() - 0.5).cross(N).normalize(), V = new Vector3().crossVectors(N, U);
    B.block({ O: new Vector3(x, y, z), U, V, N }, -s1 / 2, s1 / 2, -s2 / 2, s2 / 2, s3, s3 * 0.45, c, { rnd: r, chip: 0.8, ch: 0.045, rough: 1.0 });
  };
  // loose stones and broken blocks where the top course is gone (b066, b024)
  for (let i = 0; i < 130; i++) {
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (side < 2 ? OUT - 0.4 : IN + 0.2), across = IN + 0.35 + r() * (WT - 0.7);
    if (side === 1 && along > 0.3 && along < RUB1) continue;
    const [x, z] = posOn(side, along, across), t = P.topAt(side, along, across);
    const c = mix(tone(r), r() < 0.45 ? [0.46, 0.45, 0.41] : [0.6, 0.57, 0.5], 0.45 + r() * 0.45);
    stone(x, t - 0.03, z, UP, 0.2 + r() * 0.3, 0.16 + r() * 0.24, 0.1 + r() * 0.12, c);
  }
  // the rubble neck: small packed stones in dark grey mortar on its top and its two broken faces (b009, b044, f203)
  for (let i = 0; i < 760; i++) {
    const u = 0.32 + Math.pow(r(), 1.3) * (RUB1 - 0.4), t = Math.max(SH, P.rubbleTop(u)), q = r(), onTop = q < 0.3, onEnd = q > 0.9;
    // on the top, on the outer face, or on the slope's broken end towards the shoulder
    const x = onTop || onEnd ? -OUT + 0.15 + r() * (WT - 0.7) : -OUT + 0.06 + r() * 0.08, y = onTop ? t - 0.05 : SH - 0.25 + r() * Math.max(0.1, t - SH + 0.1);
    const c = mix(tone(r), r() < 0.55 ? [0.47, 0.47, 0.45] : r() < 0.75 ? [0.56, 0.53, 0.47] : [0.66, 0.65, 0.62], 0.65 + r() * 0.3);   // grey and grey-brown lumps in grey gypsum mortar (b009, b044; pass 5 darker)
    stone(x, y, onEnd ? Math.min(RUB1 - 0.1, u + 0.4) : u, onTop ? UP : onEnd ? new Vector3(0, 0.3, 1) : new Vector3(-1, 0, 0), 0.16 + r() * 0.28, 0.14 + r() * 0.2, 0.2 + r() * 0.18, c, 0.35);   // (pass 5: thick lumps, less tipped: no flakes)
  }
  // the gable's SE flank beside the neck: the face's broken course ends (where the rubble meets the gable steps)
  // and the block perched on the neck: ~1.3 x 0.9 m, 0.78 m high, tipped a little, a gap of mortar under it
  const xc = -IN - WT * 0.55, rt = P.rubbleTop(RPEAK) - 0.06;
  for (let i = 0; i < 16; i++) stone(xc + (r() - 0.5) * 0.6, rt - 0.25 + i * 0.02, RPEAK + (r() - 0.5) * 0.45, UP, 0.24 + r() * 0.18, 0.2 + r() * 0.12, 0.2, mix(tone(r), [0.5, 0.49, 0.46], 0.6), 0.5);
  const a = Math.PI / 2 + 0.08, F = frame([xc, 0, RPEAK], [Math.cos(a), 0.05, Math.sin(a)], [-Math.sin(a), -0.04, Math.cos(a)], [0, 1, 0]);
  F.U.normalize(); F.V.normalize(); F.N.crossVectors(F.V, F.U).normalize(); if (F.N.y < 0) F.N.negate(); F.V.crossVectors(F.N, F.U).normalize();
  B.block(F, -0.66, 0.66, -0.46, 0.46, 0.78, rt + 0.18 + 0.78, mix(tone(r), [0.86, 0.84, 0.78], 0.3), { rnd: r, chip: 0.5, rough: 0.9, ch: 0.05 });
}

export const build = standalone(lay, plan, 3301);
export { lay };
