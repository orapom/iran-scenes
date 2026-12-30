// The lamps inside: the great chandelier under the dome (a gilt ring 2.4 m across with candle arms, a bowl of crystal strings
// below it, three narrowing tiers above: int2015-1, bl12, bl03), the green one before the zarih (bl17), the white ones
// of the corner rooms, small hanging globes, the fluted ones of the halls. Strings are a cut-out sheet of beads.
import { AdditiveBlending, BufferGeometry, CanvasTexture, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Points, PointsMaterial, SphereGeometry, Sprite, SpriteMaterial, TorusGeometry, Vector2 } from 'three';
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
export function green(B, M, x, y, z) {
  // a bowl, a drum half as broad on it, a green cap; over each of the eight arms a cup of beads, under it a drop. The lamps stand so close behind the strings that the bowl burns white and only its rim, the strings, the drops and the cap are green (bl17 near by)
  const P = [[0.02, 0], [0.2, 0.05], [0.35, 0.17], [0.44, 0.33], [0.42, 0.42], [0.27, 0.5], [0.24, 0.56], [0.24, 0.84], [0.2, 0.94], [0.12, 1.03], [0.03, 1.08]];
  B.add(M.beadsG, sheet(P.map(([r, h]) => [r, y + h]), 0.2, 24)); B.add(M.greenCore, sheet(P.slice(0, 8).map(([r, h]) => [r + 0.006, y + h - 0.004]), 0.2, 24).translate(x, 0, z)); arms(B, M, x, y + 0.4, z, 0.4, 8, 0.12, 1.4, M.beadsG);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, X = x + Math.sin(a) * 0.53, Z = z + Math.cos(a) * 0.53, cup = [[0.062, 0.54], [0.085, 0.6], [0.08, 0.68], [0.045, 0.74], [0.01, 0.76]]; B.add(M.beadsG, sheet(cup.map(([r, h]) => [r, y + h]), 0.12, 8).translate(X, 0, Z)); B.add(M.greenCore, sheet(cup.map(([r, h]) => [r + 0.004, y + h]), 0.12, 8).translate(X, 0, Z)); } }
export function white(B, M, x, y, z, r, top) { const q = sheet([[0.02, y - r * 0.12], [r * 0.2, y - r * 0.02], [r * 0.52, y + r * 0.12], [r * 0.8, y + r * 0.3], [r * 0.95, y + r * 0.52], [r, y + r * 0.74], [r * 0.98, y + r * 0.86], [r * 0.42, y + r * 0.92], [r * 0.2, y + r * 1.25], [r * 0.05, y + r * 1.5]], 0.2, 16); B.add(M.beadsW, q.translate(x, 0, z)); B.add(M.brass, new TorusGeometry(r, 0.012, 5, 28).rotateX(Math.PI / 2).translate(x, y + r * 0.76, z)); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283, q = i ? r * 0.55 : 0; B.add(M.bulb, new SphereGeometry(r * 0.1, 5, 4).translate(x + Math.sin(a) * q, y + r * 0.62, z + Math.cos(a) * q)); } B.add(M.brass, new CylinderGeometry(0.008, 0.008, top - y - r * 1.5, 4).translate(x, (top + y + r * 1.5) / 2, z)); }
export function globe(B, M, x, y, z, top) { B.add(M.beads, sheet([[0.03, y], [0.1, y + 0.03], [0.12, y + 0.14], [0.07, y + 0.2]], 0.1, 10).translate(x, 0, z)); B.add(M.candle, new SphereGeometry(0.05, 6, 5).translate(x, y + 0.1, z)); B.add(M.brass, new CylinderGeometry(0.02, 0.075, 0.07, 8).translate(x, y + 0.24, z)); B.add(M.brass, new CylinderGeometry(0.005, 0.005, Math.max(0.05, top - y - 0.27), 4).translate(x, (top + y + 0.27) / 2, z)); }
// the bloom of the lamps on the eye: a soft round light over every flame and a faint wide one round each chandelier (int2015-1, pano2014)
let SOFT; const soft = () => { if (SOFT) return SOFT; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [t, a] of [[0, 1], [0.08, 0.72], [0.2, 0.3], [0.45, 0.09], [0.75, 0.02], [1, 0]]) q.addColorStop(t, `rgba(255,255,255,${a})`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return (SOFT = new CanvasTexture(c)); };
export function flames(P, color, size) { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); const p = new Points(g, new PointsMaterial({ map: soft(), blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false, size, color: new Color(color) })); p.name = 'flames'; p.userData.noCollide = true; return p; }
function glows(G) {
  const P = [], y = 4.95; for (const [r, n, h] of [[1.46, 28, y], [1.06, 18, y + 0.95], [0.66, 12, y + 1.95]]) for (let i = 0; i < n; i++) { const a = i / n * 6.2832; P.push(Math.sin(a) * r, h + 0.17, Math.cos(a) * r); } for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; P.push(Math.sin(a) * 0.72, 4.62, Math.cos(a) * 0.72); }
  const o = { map: soft(), blending: AdditiveBlending, transparent: true, depthWrite: false, fog: false }, g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); const p = new Points(g, new PointsMaterial({ ...o, size: 0.5, color: new Color('#ffd49a') })); p.name = 'flames'; G.add(p);
  for (const [x, h, z, s, c, k] of [[0, 4.7, 0, 5.2, '#ffd9a0', 0.34], [0, 3.75, 0, 1.6, '#fff0d4', 0.5], [0, 4.6, -4.4, 2.5, '#46ff9c', 0.6], [0.12, 4.05, -7.6, 1.6, '#eaf2ff', 0.4], ...[-1, 1].flatMap((e) => [[e * 3.35, 2.66, -7.7, 1.3, '#eaf2ff', 0.42], [e * 3.6, 2.7, -6.0, 1.3, '#eaf2ff', 0.42], [e * 7.2, 2.95, -6.4, 1.5, '#eaf2ff', 0.5]])]) { const q = new Sprite(new SpriteMaterial({ ...o, color: new Color(c).multiplyScalar(k) })); q.position.set(x, h, z); q.scale.setScalar(s); q.name = 'glow'; G.add(q); }
}
export function build(ctx) {
  const { M } = inside(ctx), B = new Bag('crystal'); great(B, M);
  { const g = new Bag(); green(g, M, 0, 4.1, 0); for (const [m, L] of g.m) for (const q of L) B.add(m, q.translate(0, 0, -4.4)); B.add(M.brass, new CylinderGeometry(0.01, 0.01, 2.8, 4).translate(0, 6.55, -4.4)); }
  // two that hang close behind the zarih and stand over its cresting as one looks in: a broad white one, a tall warm one (int2015-1; how far behind it: D)
  white(B, M, 0.12, 3.8, -7.6, 0.46, 7.6); { const x = -0.62, z = -7.95, q = [[0.03, 3.3], [0.24, 3.38], [0.3, 3.5], [0.2, 3.62], [0.22, 3.75], [0.15, 3.95], [0.16, 4.05], [0.07, 4.35], [0.02, 4.45]]; B.add(M.beads, sheet(q, 0.3, 20).translate(x, 0.62, z)); for (const [r, y] of [[0.3, 3.5], [0.22, 3.75], [0.16, 4.05]]) B.add(M.gold, new TorusGeometry(r, 0.012, 5, 24).rotateX(Math.PI / 2).translate(x, y + 0.62, z)); B.add(M.candle, new SphereGeometry(0.08, 8, 6).translate(x, 4.2, z)); B.add(M.brass, new CylinderGeometry(0.008, 0.008, 2.4, 4).translate(x, 6.25, z)); }
  for (const s of [-1, 1]) { white(B, M, s * 3.35, 2.42, -7.7, 0.38, 4.6); white(B, M, s * 3.6, 2.45, -6.0, 0.38, 4.6); white(B, M, s * 7.2, 2.75, -6.4, 0.42, 4.8); white(B, M, s * 6.4, 3.6, 0, 0.5, 7.8);
    for (const z of [-4.9, -5.9, -7.2]) globe(B, M, s * 2.95, 2.95, z, 4.3); globe(B, M, s * 6.6, 2.9, -3.4, 4.3); }
  const G = new Group(); G.name = 'crystal'; G.add(B.group(false)); glows(G); G.traverse((o) => { o.userData.noCollide = true; }); return G;
}
