// The upper flight of the stair between the palace and the Temple of Anahita (f266: the stair runs 10.8 m from the
// temple's wall to the palace's NW side; f038, f111: narrow steps between ashlar walls that rise well over them). The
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
  budget: { tris: 16000 },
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
  for (const sg2 of [-1, 1]) {
    const x = sg2 < 0 ? X0 : X1, F = frame([x, 0, 0], [0, 0, 1], [0, 1, 0], [-sg2, 0, 0]), outX = x + sg2 * 1.35;
    const wallTop = (z) => (fresh ? top + 0.02 : Math.max(TER + 0.1, Math.min(top + 0.35, gy(outX + sg2 * 0.9, z) + 0.28 + (vn(z * 0.9, 31 + sg2) - 0.5) * 0.5)));
    for (let k = 0; TER - 0.45 + k * CH < top + 0.4; k++) {
      const ya = TER - 0.45 + k * CH, yb = ya + CH;
      for (let z = zA + r() * 0.3; z < zB - 0.1;) {
        const L = Math.min(zB - z, 0.5 + r() * 0.8), t = wallTop(z + L / 2);
        if (yb < t + 0.12) { let c = tone(r, fresh); if (!fresh && t - yb < 0.7) c = mix(c, GREY, 0.45); B.block(F, z + 0.006, z + L - 0.006, ya + 0.006, yb - 0.006, 1.35, (r() - 0.5) * 0.03, c, { rnd: r, rough: fresh ? 0.08 : 0.45, chip: fresh ? 0.02 : 0.25 }); }
        z += L;
      }
    }
    // the core behind, so no gap shows over a missing block
    for (let z = zA; z < zB - 0.01; z += 0.5) { const z1 = Math.min(zB, z + 0.5), t = Math.min(wallTop(z), wallTop(z1)) - 0.12; if (t > TER) B.box(Math.min(x + sg2 * 0.12, outX), TER - 0.5, z, Math.max(x + sg2 * 0.12, outX), t, z1, [0.55, 0.5, 0.42]); }
  }
  const s = S.mesh(ctx.ashlar), b = B.mesh(ctx.ashlar); s.name = 'palace-stair-ground'; b.name = 'palace-stair-walls'; G.add(s, b);
  void Vector3; return G;
}
