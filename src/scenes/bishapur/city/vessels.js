// Household vessels of the complete city: big clay storage jars half as tall as a person, small jars, a round basin. Plain
// shapes of the time; none is copied from a find of Bishapur.
import { MeshStandardMaterial, Group } from 'three';
import { Geo } from './geo.js';
export const meta = {
  id: 'bishapur/city-vessels', name: { fa: 'خمره‌ها و حوضچه', en: 'Storage jars and basin' },
  kind: 'prop', place: 'bishapur', made: 'code',
  size: { w: 2.2, d: 2.2, h: 1.0 }, sources: ['places/bishapur/NOTES.md#the-complete-city'], budget: { tris: 1400 },
};
const JAR = [[0.12, 0], [0.24, 0.16], [0.33, 0.42], [0.32, 0.62], [0.2, 0.82], [0.15, 0.88], [0.19, 0.95], [0.13, 0.94], [0.11, 0.8]];
export function jars(G, a, b, n, R) { G.prop(() => { for (let i = 0; i < n; i++) { const s = 0.5 + R() * 0.5, k = 0.8 + R() * 0.35; const x = a + (i % 2) * 0.62 + R() * 0.1, z = b + Math.floor(i / 2) * 0.62 + R() * 0.1; G.lathe(x, z, 0, JAR.map(([r, h]) => [r * s, h * s]), [0.5 * k, 0.37 * k, 0.27 * k], 14); G.lathe(x, z, 0, [[0.27 * s, 0.006], [0.001, 0.008]], [0.2, 0.16, 0.12], 10); } }); }
export function basin(G, a, b) { G.lathe(a, b, 0, [[0.75, 0], [0.78, 0.42], [0.62, 0.42], [0.58, 0.3]], [0.92, 0.88, 0.8], 14); G.lathe(a, b, 0, [[0.6, 0.31], [0.001, 0.312]], [0.12, 0.17, 0.17], 14); }
export function build(ctx = {}) { const G = new Geo(); let s = 3; jars(G, -0.8, -0.4, 4, () => (s = (s * 16807) % 2147483647) / 2147483647); basin(G, 0.9, 0); const r = new Group(); r.add(G.mesh(ctx.mat || new MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), 'vessels')); return r; }
