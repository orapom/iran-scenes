// Round the temple today, on the level ground (0.2 m under the drawings' zero): a strip of weeds in the angle at the walls' foot, then a pale trodden path 1.6-2.6 m wide along
// the faces, the grass beyond (b009, b044, f244), and a few blocks fallen from the walls. None of it in the complete state.
import { Vector3 } from 'three';
import { OUT, plan, vn } from './plan.js';
import { frame, mix, tone, GREY, standalone } from './geom.js';
import { ANAHITA, GRID, groundY } from '../site.js';

export const meta = {
  id: 'bishapur/temple-outside', name: { fa: 'گذرگاه و سنگ‌های افتادهٔ گرد معبد آناهیتا', en: 'Temple of Anahita: the path and fallen blocks round it' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 26, d: 26, h: 0.6 },
  sources: ['b009', 'b044', 'f244'],
  budget: { tris: 6000 },
};

const cg = Math.cos(GRID), sg = Math.sin(GRID);
export const gyL = (lx, lz) => groundY(ANAHITA.x + lx * cg + lz * sg, ANAHITA.z - lx * sg + lz * cg) - ANAHITA.floor;
const inStair = (side, u) => side === 2 && Math.abs(u) < 2.7;

function lay(B, P, r, ctx) {
  if (P.complete) return;
  const G = ctx.path || B, UPV = new Vector3(0, 1, 0);
  // one ring round the whole building: a square with rounded corners, its two edges wandering
  const at2 = (t, d) => { const c = Math.cos(t), q = Math.sin(t), k = (OUT + d) / Math.pow(c ** 12 + q ** 12, 1 / 12); return [c * k, q * k]; };
  const w0 = (t) => 0.35 + vn(t * 9, 50) * 0.3, w1 = (t) => w0(t) + 1.5 + vn(t * 5 + 3, 60) * 0.9 + vn(t * 17, 61) * 0.25, N = 240, EDGE = [0.5, 0.5, 0.36];
  const Pt = (t, d) => { const [x, z] = at2(t, d); return new Vector3(x, gyL(x, z) + 0.035, z); }, pc = (t, e) => { const k = 0.9 + vn(t * 14, 40) * 0.2, c = [0.8 * k, 0.75 * k, 0.65 * k]; return e ? mix(c, EDGE, 0.6) : c; };
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, b = ((i + 1) / N) * Math.PI * 2, [mx, mz] = at2((a + b) / 2, 0.8); if (mz > 0 && Math.abs(mx) < 2.4) continue;
    for (const [p, q, e, f] of [[0, 0.3, 1, 0], [0.3, 0.75, 0, 0], [0.75, 1, 0, 1]]) { const d = (t, s2) => w0(t) + (w1(t) - w0(t)) * s2; G.quad(Pt(a, d(a, p)), Pt(b, d(b, p)), Pt(b, d(b, q)), Pt(a, d(a, q)), pc(a, e), pc(b, e), pc(b, f), pc(a, f), UPV); }
  }
  for (let i = 0; i < 9; i++) {
    const side = Math.floor(r() * 4), along = (r() * 2 - 1) * (OUT + 1), off = OUT + 0.9 + r() * 3.2;
    if (inStair(side, along)) continue;
    const x = side === 0 ? off : side === 1 ? -off : along, z = side < 2 ? along : side === 2 ? off : -off;
    const a = r() * Math.PI, tl = (r() - 0.5) * 0.25, L = 0.6 + r() * 0.8, W = 0.4 + r() * 0.25, H = 0.35 + r() * 0.2;
    const F = frame([x, gyL(x, z) - 0.08, z], [Math.cos(a), tl, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], [0, 1, 0]);
    F.U.normalize(); F.N.crossVectors(F.U, F.V).normalize(); if (F.N.y < 0) F.N.negate();
    B.block(F, -L / 2, L / 2, -W / 2, W / 2, H, H, mix(tone(r), GREY, 0.35), { rnd: r, chip: 0.6, rough: 0.9 });
  }
}

export const build = standalone(lay, plan, 8817);
export { lay };
