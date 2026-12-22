// The building known as Valerian's palace, ~100 m NE of the hall: what can be seen of it is one long sunken wall of
// dressed blocks 0.7 x 0.45 m, each face hollowed by its worn boss, in an excavation trench whose NW side it holds, with big fallen
// blocks round its NE end (b046; line and length from the satellite picture). Complete, that wall whole to 5 m; the
// rest of the building is unexcavated and not built.
import { Group } from 'three';
import { VALERIAN, groundY } from '../site.js';
import { makeBuf, frame, mix, tone, GREY } from '../temple/geom.js';
import { mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/valerian-palace', name: { fa: 'کاخ والرین', en: 'Valerian\'s palace' },
  kind: 'building', place: 'bishapur', made: 'code',
  size: { w: 32, d: 1.4, h: 5 },
  sources: ['b046', 'satellite picture z18', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 40000 },
};

export function build(ctx = {}) {
  const G = new Group(), B = makeBuf(), r = mulberry(8123), fresh = ctx.era === 'complete', [ax, az] = VALERIAN.a, [bx, bz] = VALERIAN.b, L = Math.hypot(bx - ax, bz - az);
  G.name = 'valerian-palace'; G.position.set(ax, VALERIAN.floor, az); G.rotation.y = Math.atan2(-(bz - az), bx - ax);
  const F = frame([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]), Bk = frame([0, 0, -1.3], [1, 0, 0], [0, 1, 0], [0, 0, -1]), CH = 0.45, H = VALERIAN.y - VALERIAN.floor;
  const top = (u) => (fresh ? 5 : H + 0.15 - Math.max(0, Math.sin(u * 0.55 + 1) - 0.55) * 1.3 - Math.max(0, u - L + 6) * 0.25);
  for (let k = 0; k * CH < (fresh ? 5 : H + 0.3); k++) {
    let u = k % 2 ? -0.35 : 0;
    while (u < L) {
      const w = Math.min(0.64 + r() * 0.12, L - u); if (w < 0.15) break;
      if ((k + 1) * CH < top(u + w / 2) + 0.18) {
        let c = tone(r, fresh); if (!fresh && k * CH > H - 1) c = mix(c, GREY, 0.25);
        B.block(F, Math.max(0, u) + 0.006, u + w - 0.006, k * CH + 0.005, (k + 1) * CH - 0.005, 1.25, (r() - 0.5) * 0.03, c, { rnd: r, rough: fresh ? 0.1 : 0.5, chip: fresh ? 0.02 : 0.35 });
        // the hollow worn in the face: a dark half-moon under the block's upper edge
        if (!fresh && r() < 0.72) { const cx = u + w / 2, cy = (k + 0.42) * CH, a = 0.15 + r() * 0.07, b = 0.09 + r() * 0.04, P = (t, q) => ({ t, q }); void P; for (let i = 0; i < 8; i++) { const t0 = Math.PI * i / 4, t1 = Math.PI * (i + 1) / 4, v = (t, q) => F.O.clone().set(cx + Math.cos(t) * a * q, cy + Math.sin(t) * b * q, 0.055), d = [0.36, 0.32, 0.26], e = c.map((n) => n * 0.72); B.tri(v(0, 0), v(t0, 1), v(t1, 1), d, Math.sin(t0) > 0.2 ? d : e, Math.sin(t1) > 0.2 ? d : e, F.N); } }
        if (fresh) B.block(Bk, Math.max(0, u) + 0.006, u + w - 0.006, k * CH + 0.005, (k + 1) * CH - 0.005, 0.3, 0, tone(r, true), { rnd: r, rough: 0.1, chip: 0.02 });
      }
      u += w;
    }
  }
  if (!fresh) for (let i = 0; i < 26; i++) {   // blocks lying in the trench and round the NE end
    const end = i < 16, u = end ? L - 5 + r() * 9 : r() * L, w = end ? -2.5 + r() * 6 : 1 + r() * 2, X = ax + (bx - ax) / L * u - (bz - az) / L * w, Z = az + (bz - az) / L * u + (bx - ax) / L * w, y = groundY(X, Z) - VALERIAN.floor;
    const a = r() * Math.PI, t = (r() - 0.5) * 0.35, l = 0.5 + r() * 0.8, h = 0.32 + r() * 0.2, f = frame([u, y - 0.1, w], [Math.cos(a), t, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], [0, 1, 0]);
    f.U.normalize(); f.N.crossVectors(f.U, f.V).normalize(); if (f.N.y < 0) f.N.negate(); B.block(f, -l / 2, l / 2, -0.22, 0.22, h, h, mix(tone(r), GREY, 0.3), { rnd: r, chip: 0.6, rough: 0.9 });
  }
  const m = B.mesh(ctx.ashlar); m.name = 'valerian-wall'; G.add(m); return G;
}
