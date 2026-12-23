// Painted buff bowls of grave 9034 (report 2 figs 32 and 57): cones on a small raised foot, a dark band at the rim and three signs within: wave lines, a bough of
// leaves, a stepped fan. Drawn after the plates; about 16 cm wide.
import { Group } from 'three';
import { brush, clay, picture, vessel } from './kit.js';
export const meta = { id: 'shahr-e-sukhteh/painted-bowls', name: { fa: 'کاسه‌های نخودی منقوش', en: 'Painted buff bowls' }, kind: 'prop', place: 'shahr-e-sukhteh', made: 'code', size: { w: 0.16, d: 0.16, h: 0.078 }, sources: ['places/shahr-e-sukhteh/NOTES.md#the-finds-as-built'], budget: { tris: 30000 } };
export const find = { fa: ['کاسه‌های نخودی منقوش', 'گور ۹۰۳۴، هزارهٔ سوم پ.م'], en: ['Painted buff ware bowls', 'Grave 9034, third millennium BC'] };
const INK = '#5a2e1e';
const SIGN = [
  (S) => { for (const e of [0, 0.1, 0.2]) S([[-0.2 + e, 0.02], [-0.08 + e, 0.1], [-0.2 + e, 0.18], [-0.08 + e, 0.26], [-0.2 + e, 0.34]], 0.03); },
  (S) => { S([[0, 0], [0.02, 0.2], [-0.02, 0.34]], 0.032); for (const [a, b] of [[0.06, -1], [0.14, 1], [0.2, -1], [0.27, 1]]) S([[0, a], [b * 0.1, a + 0.04], [b * 0.17, a + 0.12]], 0.05); },
  (S) => { S([[-0.17, 0], [0, 0.3], [0.17, 0]], 0.028); for (let i = 0; i < 5; i++) S([[-0.13 + i * 0.065, 0.01], [-0.06 + i * 0.03, 0.17]], 0.028); S([[0, 0.3], [0, 0.4]], 0.02); },
];
export function bowl(k = 0, seed = 1) {
  const inner = picture(1024, 1024, (g, W, H, r) => { clay(g, W, H, r, '#d2ab72'); const C = W / 2; for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(110,72,40,${0.03 + r() * 0.06})`; g.lineWidth = 1 + r() * 2; g.beginPath(); g.arc(C, C, r() * C, 0, 6.3); g.stroke(); } const ring = Array.from({ length: 61 }, (_, i) => [C + Math.cos(i / 60 * 6.283) * C * 0.965, C + Math.sin(i / 60 * 6.283) * C * 0.965]); brush(g, r, ring, C * 0.05, INK, 1); for (let s = 0; s < 3; s++) { const a = s / 3 * 6.283 + 0.5 + seed, c = Math.cos(a), n = Math.sin(a); SIGN[k]((P, w) => brush(g, r, P.map(([u, v]) => { const q = 0.93 - v * 1.05; return [C + (c * q - n * u * 1.25) * C, C + (n * q + c * u * 1.25) * C]; }), w * C, INK, 0.75)); } }, 90 + seed), outer = picture(1024, 256, (g, W, H, r) => { clay(g, W, H, r, '#cda56d'); brush(g, r, Array.from({ length: 20 }, (_, i) => [W * i / 19, H * 0.035]), H * 0.06, INK, 1); }, 120 + seed);
  const P = [[0.026, 0, 1], [0.0275, 0.003], [0.026, 0.0085, 1], [0.03, 0.0125], [0.047, 0.031], [0.0635, 0.051], [0.0755, 0.069], [0.08, 0.078]]; P.floor = 0.0125; return vessel(P, { map: outer, wall: 0.0045, inside: { map: inner, disc: true } });
}
export function build() { const g = new Group(); [[0, 0, 0], [0.175, 0.03, 1], [0.08, 0.165, 2]].forEach(([x, z, k]) => { const b = bowl(k, k + 1); b.position.set(x - 0.085, 0, z - 0.07); b.rotation.y = k * 1.3; g.add(b); }); return g; }
