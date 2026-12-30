// A loudspeaker as it hangs on the piers of the mirrored halls (dh-pierhall-7, -8): a black moulded box, narrower behind, its front a little bowed; above a shallow horn, below a round cone behind the
// grille; tilted down on an iron arm. No maker's sign.
import { CylinderGeometry, Mesh, TorusGeometry } from 'three';
import { inside } from './inside.js';
import { Bag, box, face, quads } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/speaker', name: { fa: 'بلندگوی دیواری', en: 'Loudspeaker on its arm' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code', size: { w: 0.36, d: 0.55, h: 0.58 },
  sources: ['reference photos dh-pierhall-7, dh-pierhall-8 (SOURCES.md)'], budget: { tris: 400 },
};
const W = 0.18, H = 0.29, B = 0.1;   // half breadth, half height; half breadth behind
// at the origin the foot of its arm on the wall, looking to +z
export function speaker(M, tilt = 0.32) {
  const S = new Bag('speaker'), P = [], f = (x, y) => [x, y, 0.16 + 0.02 * (1 - (x / W) ** 2)], q = (a, b, c, d) => { const u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n); P.push([a, b, c, d, n.map((v) => v / l), [[0, 0], [1, 0], [1, 1], [0, 1]]]); };
  const N = 6; for (let i = 0; i < N; i++) { const a = -W + 2 * W * i / N, b = -W + 2 * W * (i + 1) / N; q(f(a, -H), f(b, -H), f(b, H), f(a, H)); q([a * B / W, H - 0.02, -0.16], f(a, H), f(b, H), [b * B / W, H - 0.02, -0.16]); q([b * B / W, -H + 0.02, -0.16], f(b, -H), f(a, -H), [a * B / W, -H + 0.02, -0.16]); }
  for (const s of [-1, 1]) { const A = [[s * W, -H, 0.16], [s * B, -H + 0.02, -0.16], [s * B, H - 0.02, -0.16], [s * W, H, 0.16]]; q(...(s > 0 ? A : [...A].reverse())); } q([B, -H + 0.02, -0.16], [-B, -H + 0.02, -0.16], [-B, H - 0.02, -0.16], [B, H - 0.02, -0.16]);
  S.add(M.shoeBlack, quads(P)); const z = 0.183; S.add(M.black, new CylinderGeometry(0.135, 0.135, 0.006, 28).rotateX(Math.PI / 2).translate(0, -0.11, z)); S.add(M.shoeBlack, new TorusGeometry(0.138, 0.007, 5, 30).translate(0, -0.11, z)); S.add(M.shoeBlack, new CylinderGeometry(0.042, 0.05, 0.012, 16).rotateX(Math.PI / 2).translate(0, -0.11, z + 0.004));
  S.add(M.black, face([[-0.145, 0.08], [0.145, 0.08], [0.12, 0.25], [-0.12, 0.25]]).translate(0, 0, z + 0.001)); S.add(M.shoeBlack, box(-0.045, 0.045, 0.125, 0.205, z, z + 0.004)); S.add(M.black, box(-0.02, 0.02, 0.132, 0.198, z + 0.003, z + 0.006));
  const T = new Bag('speaker'); for (const [m, L] of S.m) for (const g of L) T.add(m, g.rotateX(tilt).translate(0, 0.02, 0.38)); T.add(M.black, box(-0.05, 0.05, -0.14, 0.12, 0, 0.015)); T.add(M.black, box(-0.018, 0.018, -0.05, -0.014, 0.01, 0.3)); return T;
}
export function build(ctx) { const g = speaker(inside(ctx).M).group(false); return g ?? new Mesh(); }
