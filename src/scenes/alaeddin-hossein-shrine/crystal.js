// The lamps inside: the great chandelier under the dome (a gilt ring 2.4 m across with candle arms, a bowl of crystal strings
// below it, three narrowing tiers above: int2015-1, bl12, bl03), the green one before the zarih (bl17), the white ones
// of the corner rooms, small hanging globes, the fluted ones of the halls. Strings are a cut-out sheet of beads.
import { CylinderGeometry, Group, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { inside } from './inside.js';
import { Bag } from './kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/crystal', name: { fa: 'لوسترهای حرم', en: 'The chandeliers' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 14, d: 13, h: 8 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inside-the-tomb-chamber', 'reference photos int2015-1, bl12, bl03, bl17 (SOURCES.md)'],
  budget: { tris: 40000 },
};
const sheet = (P, per = 0.36, n = 40) => { const g = new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), n), u = g.attributes.uv, m = Math.max(...P.map((p) => p[0])), len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const q = Math.max(1, Math.round(2 * Math.PI * m / per)); for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * q, len[i % P.length] / per); return g; };
function arms(B, M, x, y, z, r, n, out, s = 1, beads = M.beads) {   // curled glass arms, each with a cup, a candle bulb and drops
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, X = x + Math.sin(a) * (r + out), Z = z + Math.cos(a) * (r + out), put = (m, g) => B.add(m, g.translate(X, y, Z)); B.add(M.brass, new CylinderGeometry(0.008, 0.008, out * 1.15, 4).rotateX(Math.PI / 2 - 0.5).rotateY(a).translate(x + Math.sin(a) * (r + out / 2), y - 0.03, z + Math.cos(a) * (r + out / 2)));
    put(M.brass, new CylinderGeometry(0.035 * s, 0.015 * s, 0.03 * s, 8).translate(0, 0.02, 0)); put(M.white, new CylinderGeometry(0.012 * s, 0.012 * s, 0.09 * s, 5).translate(0, 0.08 * s, 0)); put(M.candle, new SphereGeometry(0.024 * s, 6, 5).scale(1, 1.9, 1).translate(0, 0.165 * s, 0)); put(beads, new CylinderGeometry(0.05 * s, 0.02 * s, 0.17 * s, 6, 1, true).translate(0, -0.09 * s, 0)); }
}
export function great(B, M) {
  const y = 4.95; B.add(M.beads, sheet([[0.02, 3.42], [0.2, 3.55], [0.32, 3.78], [0.34, 3.8], [0.62, 3.95], [0.92, 4.2], [1.1, 4.5], [1.18, y]], 0.42)); B.add(M.beads, sheet([[0.05, 3.62], [0.28, 3.82], [0.3, 4.2]], 0.3, 24));
  for (const [r, h, t] of [[1.2, y, 0.035], [0.86, y + 0.95, 0.025], [0.34, 3.8, 0.02], [0.5, y + 1.95, 0.02], [0.2, y + 2.95, 0.02]]) B.add(M.gold, new TorusGeometry(r, t, 6, 48).rotateX(Math.PI / 2).translate(0, h, 0)); B.add(M.beads, sheet([[1.18, y], [0.86, y + 0.95]], 0.42)); B.add(M.beads, sheet([[0.82, y + 0.98], [0.5, y + 1.95]], 0.42)); B.add(M.beads, sheet([[0.46, y + 1.98], [0.2, y + 2.95]], 0.36)); B.add(M.beads, sheet([[0.2, y + 2.97], [0.24, y + 3.5], [0.34, y + 3.62]], 0.3, 20));
  arms(B, M, 0, y, 0, 1.2, 28, 0.26); arms(B, M, 0, y + 0.95, 0, 0.86, 18, 0.2); arms(B, M, 0, y + 1.95, 0, 0.5, 12, 0.16); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; B.add(M.candle, new SphereGeometry(0.04, 6, 5).translate(Math.sin(a) * 0.72, 4.62, Math.cos(a) * 0.72)); }
  B.add(M.brass, new CylinderGeometry(0.02, 0.02, 8.9, 6).translate(0, y + 3.5 + 4.4 - 0.5, 0));
}
export function green(B, M, x, y, z) { B.add(M.beadsG, sheet([[0.02, y], [0.2, y + 0.06], [0.38, y + 0.2], [0.44, y + 0.34], [0.3, y + 0.42], [0.2, y + 0.62], [0.24, y + 0.8], [0.18, y + 0.95], [0.03, y + 1.04]], 0.2, 24)); arms(B, M, x, y + 0.4, z, 0.4, 8, 0.12, 1.4, M.beadsG); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; B.add(M.beadsG, new SphereGeometry(0.075, 8, 6).translate(x + Math.sin(a) * 0.53, y + 0.62, z + Math.cos(a) * 0.53)); } void x; }
export function white(B, M, x, y, z, r, top) { const q = sheet([[0.02, y], [r * 0.45, y + r * 0.08], [r * 0.85, y + r * 0.26], [r, y + r * 0.5], [r * 0.96, y + r * 0.62], [r * 0.4, y + r * 0.72], [r * 0.2, y + r * 1.2], [r * 0.05, y + r * 1.5]], 0.2, 24); B.add(M.beadsW, q.translate(x, 0, z)); B.add(M.brass, new TorusGeometry(r, 0.012, 5, 28).rotateX(Math.PI / 2).translate(x, y + r * 0.56, z)); B.add(M.brass, new CylinderGeometry(0.008, 0.008, top - y - r * 1.5, 4).translate(x, (top + y + r * 1.5) / 2, z)); }
export function globe(B, M, x, y, z, top) { B.add(M.beads, sheet([[0.03, y], [0.1, y + 0.03], [0.12, y + 0.14], [0.07, y + 0.2]], 0.1, 10).translate(x, 0, z)); B.add(M.candle, new SphereGeometry(0.05, 6, 5).translate(x, y + 0.1, z)); B.add(M.brass, new CylinderGeometry(0.02, 0.075, 0.07, 8).translate(x, y + 0.24, z)); B.add(M.brass, new CylinderGeometry(0.005, 0.005, Math.max(0.05, top - y - 0.27), 4).translate(x, (top + y + 0.27) / 2, z)); }
export function build(ctx) {
  const { M } = inside(ctx), B = new Bag('crystal'); great(B, M);
  { const g = new Bag(); green(g, M, 0, 4.1, 0); for (const [m, L] of g.m) for (const q of L) B.add(m, q.translate(0, 0, -4.4)); B.add(M.brass, new CylinderGeometry(0.01, 0.01, 2.8, 4).translate(0, 6.55, -4.4)); }
  // two that hang close behind the zarih and stand over its cresting as one looks in: a broad white one, a tall warm one (int2015-1; how far behind it: D)
  white(B, M, 0.12, 3.8, -7.6, 0.46, 7.6); { const x = -0.62, z = -7.95, q = [[0.03, 3.3], [0.24, 3.38], [0.3, 3.5], [0.2, 3.62], [0.22, 3.75], [0.15, 3.95], [0.16, 4.05], [0.07, 4.35], [0.02, 4.45]]; B.add(M.beads, sheet(q, 0.3, 20).translate(x, 0.62, z)); for (const [r, y] of [[0.3, 3.5], [0.22, 3.75], [0.16, 4.05]]) B.add(M.gold, new TorusGeometry(r, 0.012, 5, 24).rotateX(Math.PI / 2).translate(x, y + 0.62, z)); B.add(M.candle, new SphereGeometry(0.08, 8, 6).translate(x, 4.2, z)); B.add(M.brass, new CylinderGeometry(0.008, 0.008, 2.4, 4).translate(x, 6.25, z)); }
  for (const s of [-1, 1]) { white(B, M, s * 4.6, 2.75, -6.4, 0.42, 4.8); white(B, M, s * 7.2, 2.75, -6.4, 0.42, 4.8); white(B, M, s * 6.4, 3.6, 0, 0.5, 7.8);
    for (const z of [-4.9, -5.9, -7.2]) globe(B, M, s * 1.72, 3.0, z, 3.56); globe(B, M, s * 6.6, 2.9, -3.4, 4.3); }
  const G = new Group(); G.name = 'crystal'; G.add(B.group(false)); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
