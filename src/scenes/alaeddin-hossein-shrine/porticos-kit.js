// What the front porch and the side porticos share: a sheet fitted once over a vault, and the arch that crosses the passage.
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { place, rect } from './inner-kit.js';

export const DADO = 1.62;
export const fit = (g) => { const u = g.attributes.uv, m = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < u.count; i++) { m[0] = Math.min(m[0], u.getX(i)); m[1] = Math.min(m[1], u.getY(i)); m[2] = Math.max(m[2], u.getX(i)); m[3] = Math.max(m[3], u.getY(i)); } for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - m[0]) / (m[2] - m[0]), (u.getY(i) - m[1]) / (m[3] - m[1])); return g; };
// an arch across a vaulted passage of width w, its face to +z, `t` thick: names of the tile, rope, star strip and stone materials in `m`
export function crossArch(m, w, spring, apex, t = 0.34) {
  const S = new Bag(), o = { x: 0, w: w - 0.5, y0: 0, spring: spring - 0.35, apex: apex - 0.55 }, big = arch({ x: 0, w, y0: 0, spring, apex }, 12);
  for (const s of [0, 1]) { const F = new Bag(); F.add(m.tile, face(big, [arch({ ...o, y0: 0.001 }, 14)])); F.add(m.rope, moulding(arch({ ...o, y0: DADO }, 14), 0.1, 0.045)); for (const e of [-1, 1]) { F.add(m.star, face(rect(e > 0 ? w / 2 - 0.13 : -w / 2 + 0.01, e > 0 ? w / 2 - 0.01 : -w / 2 + 0.13, DADO, spring), [], { su: 0.3, sv: 1 }).translate(0, 0, 0.012)); F.add(m.stone, box(e > 0 ? o.w / 2 : -w / 2, e > 0 ? w / 2 : -o.w / 2, 0, DADO, 0, 0.03)); } place(S, F, s * Math.PI, 0, s ? -t : 0); }
  S.add(m.rope, reveal(arch(o, 14), 0, -t, false)); return S;
}
