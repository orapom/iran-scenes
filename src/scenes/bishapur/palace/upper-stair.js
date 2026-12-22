// The upper flight of the stair between the palace and the Temple of Anahita (f266: the stair runs 10.8 m from the
// temple's wall to the palace's NW side; f038, f111: narrow steps between ashlar walls that rise well over them, their tops broken). The
// temple's own flight (temple/stair.js) climbs from its corridor to the walk round it; these 12 steps go on from
// that landing to the palace's floor. In the temple's frame, stone and masonry.
import { Group, Vector3 } from 'three';
import { ANAHITA, PALACE, GRID, groundY } from '../site.js';
import { STAIR, TER, mulberry, vn } from '../temple/plan.js';
import { makeBuf, frame, mix, tone, GREY } from '../temple/geom.js';

export const meta = {
  id: 'bishapur/palace-upper-stair', name: { fa: 'پلکان کاخ به معبد', en: 'The upper stair, palace to temple' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 3.6, d: 7.4, h: 3.5 },
  sources: ['f266', 'f038', 'f111', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 60000 },
};

const N = 12, Z0 = STAIR.z1 + 0.62, RUN = 0.3;
export const STAIR_END = Z0 + N * RUN;

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-upper-stair'; G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  const S = makeBuf(), B = makeBuf(), r = mulberry(6613), fresh = ctx.era === 'complete', top = PALACE.y - ANAHITA.floor, y0 = TER + 0.08, rise = (top - y0) / N;
  const X0 = STAIR.x - STAIR.w / 2, X1 = STAIR.x + STAIR.w / 2, up = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  const c0 = () => mix(tone(r, fresh), [0.72, 0.67, 0.58], 0.3);
  for (let i = 0; i < N; i++) {
    const z = Z0 + i * RUN, y = y0 + (i + 1) * rise, cut = r() < 0.5 ? [X0, X1] : [X0, X0 + STAIR.w * (0.35 + r() * 0.3), X1];
    for (let j = 0; j < cut.length - 1; j++) S.block(up, cut[j] + 0.005, cut[j + 1] - 0.005, z + 0.004, z + RUN + 0.12, rise + 0.25, y, c0(), { rnd: r, rough: fresh ? 0.05 : 0.3, chip: fresh ? 0.03 : 0.5, ch: fresh ? 0.012 : 0.04 });
  }
  S.box(X0 - 1.5, top - 1.2, Z0 + N * RUN + 0.02, X1 + 1.3, top - 0.035, Z0 + N * RUN + 2.2, [0.62, 0.57, 0.48]);   // their bed, over the trench's end
  // a few slabs from the top step to the ambulatory's mouth
  for (let x = X0 - 1.5; x < X1 + 0.6;) { const w = 0.6 + r() * 0.5; for (let z = Z0 + N * RUN; z < Z0 + N * RUN + 1.9;) { const d = 0.55 + r() * 0.4; S.block(up, x + 0.01, x + w - 0.01, z + 0.01, z + d - 0.01, 0.4, top - r() * 0.015, c0(), { rnd: r, rough: fresh ? 0.06 : 0.35, chip: 0.3 }); z += d; } x += w; }
  // the walls on both sides, coursed, from the walk up to the ground beside them; worn tops
  const cg = Math.cos(GRID), sg = Math.sin(GRID), gy = (x, z) => groundY(ANAHITA.x + x * cg + z * sg, ANAHITA.z - x * sg + z * cg) - ANAHITA.floor;
  const zA = 11.3, zB = Z0 + N * RUN + 0.1, CH = 0.42;
  const EARTH = fresh ? [0.6, 0.54, 0.44] : [0.5, 0.45, 0.35], GR = [0.27, 0.32, 0.13];
  for (const sg2 of [-1, 1]) {
    const x = sg2 < 0 ? X0 : X1, F = frame([x, 0, 0], [0, 0, 1], [0, 1, 0], [-sg2, 0, 0]), outX = x + sg2 * 1.35;
    // today the wall rises 0.4-1 m over the steps' head and the ground, broken in uneven teeth (f038, f111)
    const wallTop = (z) => (fresh ? top + 0.02 : Math.max(TER + 0.5, Math.min(top + 0.62, Math.max(gy(outX + sg2 * 0.9, z) + 0.75, y0 + Math.max(0, (z - Z0) / RUN) * rise + 0.7))) + (vn(z * 1.15, 31 + sg2) - 0.5) * 0.95 + (vn(z * 3.1, 7 + sg2) - 0.5) * 0.35);
    for (let k = 0; TER - 0.45 + k * CH < top + 1.2; k++) {
      const ya = TER - 0.45 + k * CH, yb = ya + CH;
      for (let z = zA + r() * 0.3; z < zB - 0.1;) {
        const L = Math.min(zB - z, 0.5 + r() * 0.8), t = wallTop(z + L / 2);
        if (yb < t + 0.12) { let c = tone(r, fresh); if (!fresh && t - yb < 0.7) c = mix(c, GREY, 0.45); const last = !fresh && yb + CH >= t + 0.12; B.block(F, z + 0.006, z + L - 0.006, ya + 0.006, yb - 0.006 - (last ? r() * 0.14 : 0), 0.5 + (last ? r() * 0.2 : 0), (r() - 0.5) * 0.03, c, { rnd: r, rough: fresh ? 0.08 : 0.7, chip: fresh ? 0.02 : last ? 0.8 : 0.3, ch: last ? 0.05 : 0.022 }); }
        z += L;
      }
    }
    // the core behind the blocks: rubble, its back sloping down to the earth
    for (let z = zA; z < zB - 0.01; z += 0.5) { const z1 = Math.min(zB, z + 0.5), t = Math.min(wallTop(z), wallTop(z1)) - (fresh ? 0.12 : 0.3); if (t > TER) B.box(Math.min(x + sg2 * 0.12, outX), TER - 0.5, z, Math.max(x + sg2 * 0.12, outX), t, z1, [0.55, 0.51, 0.44]); }
    if (!fresh) for (let i = 0; i < 95; i++) {
      const z = zA + r() * (zB - zA), q = 0.3 + Math.pow(r(), 0.8) * 1.35, l = 0.13 + Math.pow(r(), 2) * 0.34, y = wallTop(z) - 0.3 - Math.max(0, q - 1.1) * 0.5; if (y < TER) continue; const an = r() * 3.1, tl = (r() - 0.5) * 0.7, f = frame([x + sg2 * q, y - 0.06, z], [Math.cos(an), tl, Math.sin(an)], [-Math.sin(an), 0, Math.cos(an)], [0, 1, 0]);
      f.U.normalize(); f.N.crossVectors(f.U, f.V).normalize(); if (f.N.y < 0) f.N.negate(); const h = l * (0.5 + r() * 0.3); B.block(f, -l / 2, l / 2, -l * 0.36, l * 0.36, h, h, mix(tone(r), GREY, 0.4), { rnd: r, rough: 0.9, chip: 0.7, ch: 0.03 });
    }
    // an earth bank from the wall's back and the slabs' edge down to the ground: no ditch beside the way
    const zE = Z0 + N * RUN + 2.3, zS = zA - 0.2, NX = 9, NZ = 16, W0 = 4.6, yOf = (d, z) => { const X = outX + sg2 * d, g = gy(X, z) - 0.06; return Math.max(g, Math.min(top - 0.05, (z < zB ? wallTop(z) - 0.42 : top - 0.05)) - d * 0.42 + (vn(z * 1.7 + d * 2.3, 91) - 0.5) * 0.12); };
    const V3 = (i, j) => { const z = zS + (zE - zS) * j / NZ, d = -0.3 + (W0 + 0.3) * i / NX; return new Vector3(outX + sg2 * d, yOf(Math.max(0, d), z), z); }, cv = (p) => { const w = Math.max(0, Math.min(1, (vn(p.x * 1.3 + p.z * 0.7, 55) - 0.35) * 2.2)); return fresh ? EARTH : mix(EARTH, GR, w * 0.7); };
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const p = V3(i, j), q = V3(i + 1, j), s2 = V3(i + 1, j + 1), t2 = V3(i, j + 1), U = new Vector3(0, 1, 0); S.tri(p, q, s2, cv(p), cv(q), cv(s2), U); S.tri(p, s2, t2, cv(p), cv(s2), cv(t2), U); }
  }
  const s = S.mesh(ctx.ashlar), b = B.mesh(ctx.ashlar); s.name = 'palace-stair-ground'; b.name = 'palace-stair-walls'; G.add(s, b);
  return G;
}
