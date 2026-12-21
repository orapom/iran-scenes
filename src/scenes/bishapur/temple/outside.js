// Round the temple today: the walk in the excavation pit (site.js lays the ground), a strip of weeds in the angle at
// the walls' foot, then a pale trodden path 1.6-2.6 m wide along all four faces, the grass beyond (b009, b044, f244),
// and blocks fallen from the walls lying on the walk. None of it in the complete state (the walk is the dig's).
import { Vector3 } from 'three';
import { OUT, STAIR, plan, vn } from './plan.js';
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
const inStair = (side, u) => side === 2 && u > STAIR.x - STAIR.w / 2 - 1.0 && u < STAIR.x + STAIR.w / 2 + 1.0;

function lay(B, P, r, ctx) {
  if (P.complete) return;
  const G = ctx.ground || B, UPV = new Vector3(0, 1, 0);
  for (let side = 0; side < 4; side++) {
    const lift = 0.035 + side * 0.004, Pt = (u, w) => { const x = side === 0 ? w : side === 1 ? -w : u, z = side < 2 ? u : side === 2 ? w : -w; return new Vector3(x, gyL(x, z) + lift, z); };
    const pc = (u, e) => { const k = 0.94 + vn(u * 1.7, 40 + side) * 0.14; const c = [0.84 * k, 0.8 * k, 0.7 * k]; return e ? mix(c, [0.52, 0.52, 0.38], 0.55) : c; };
    for (let u = -OUT - 1.4; u < OUT + 1.4 - 1e-6; u += 0.5) {
      if (inStair(side, u) || inStair(side, u + 0.5)) continue;
      const w0 = (u2) => OUT + 0.3 + vn(u2 * 0.9, 50 + side) * 0.25, w1 = (u2) => w0(u2) + 1.6 + vn(u2 * 0.6, 60 + side) * 1.0;
      const wm = (u2) => (w0(u2) + w1(u2)) / 2, u2 = u + 0.5;
      G.quad(Pt(u, w0(u)), Pt(u2, w0(u2)), Pt(u2, wm(u2)), Pt(u, wm(u)), pc(u, 1), pc(u2, 1), pc(u2, 0), pc(u, 0), UPV);
      G.quad(Pt(u, wm(u)), Pt(u2, wm(u2)), Pt(u2, w1(u2)), Pt(u, w1(u)), pc(u, 0), pc(u2, 0), pc(u2, 1), pc(u, 1), UPV);
    }
  }
  for (let i = 0; i < 16; i++) {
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
