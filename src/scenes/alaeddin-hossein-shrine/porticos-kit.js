// What the front porch and the side porticos share: a sheet fitted once over a vault, and the arch that crosses the passage.
import { Bag, arch, box, face, moulding, reveal } from './kit.js';
import { place, rect } from './inner-kit.js';

export const DADO = 1.62;
export const fit = (g) => { const u = g.attributes.uv, m = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < u.count; i++) { m[0] = Math.min(m[0], u.getX(i)); m[1] = Math.min(m[1], u.getY(i)); m[2] = Math.max(m[2], u.getX(i)); m[3] = Math.max(m[3], u.getY(i)); } for (let i = 0; i < u.count; i++) u.setXY(i, (u.getX(i) - m[0]) / (m[2] - m[0]), (u.getY(i) - m[1]) / (m[3] - m[1])); return g; };
// an arch across a vaulted passage of width w, its face to +z, `t` thick; m: the materials tile (or [front, back]), rope, stone, under (its soffit; else rope), spot: a medallion set in each corner of the front
export function crossArch(m, w, spring, apex, t = 0.34) {
  const S = new Bag(), o = { x: 0, w: w - 0.44, y0: 0, spring: spring - 0.4, apex: apex - 0.5 }, big = arch({ x: 0, w, y0: 0, spring, apex }, 12);
  for (const s of [0, 1]) { const F = new Bag(); F.add(Array.isArray(m.tile) ? m.tile[s] : m.tile, face(big, [arch({ ...o, y0: 0.001 }, 14)])); F.add(m.rope, moulding(arch({ ...o, y0: DADO }, 14), 0.1, 0.045)); for (const e of [-1, 1]) { if (m.spot && !s) F.add(m.spot, face(rect(e * (w / 2 - 0.46) - 0.27, e * (w / 2 - 0.46) + 0.27, spring + 0.32, spring + 0.86), [], { u0: e * (w / 2 - 0.46) - 0.27, su: 0.54, v0: spring + 0.32, sv: 0.54 }).translate(0, 0, 0.01)); F.add(m.stone, box(e > 0 ? o.w / 2 : -w / 2, e > 0 ? w / 2 : -o.w / 2, 0, DADO, 0, 0.03)); } place(S, F, s * Math.PI, 0, s ? -t : 0); }
  S.add(m.under || m.rope, reveal(arch(o, 14), 0, -t, false)); return S;
}
