// Strings of small lamps hung across a courtyard, fanning from the pishtaq tops to the arcades opposite (photos of the
// Jomhouri and Quds courtyards): thin wires by day, beads of light by night.
import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, Group, LineBasicMaterial, LineSegments, Points, PointsMaterial } from 'three';
export const meta = {
  id: 'imam-reza-shrine/light-strings', name: { fa: 'ریسه‌های چراغ', en: 'Strings of lamps' }, kind: 'prop', place: 'imam-reza-shrine', made: 'code',
  size: { w: 77, d: 49, h: 10 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#courtyards'], budget: { tris: 100 },
};
let WIRE = null, BEAD = null;
export function strings(from, tos) { // from: [x, y, z]; tos: the far ends
  WIRE ||= new LineBasicMaterial({ color: '#4a4a48', transparent: true, opacity: 0.55 }); if (!BEAD) { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'), q = g.createRadialGradient(16, 16, 1, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(0.45, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 32, 32); BEAD = new PointsMaterial({ size: 0.16, sizeAttenuation: true, color: '#dfe8dc', map: new CanvasTexture(c), transparent: true, depthWrite: false }); } const L = [], P = [], G = new Group(); G.name = 'light-strings';
  for (const to of tos) { const n = 22, d = Math.hypot(to[0] - from[0], to[2] - from[2]), pt = (t) => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t - d * 0.13 * 4 * t * (1 - t) * 0.6, from[2] + (to[2] - from[2]) * t]; for (let i = 0; i < n; i++) L.push(...pt(i / n), ...pt((i + 1) / n)); for (let i = 1, m = Math.round(d / 1.1); i < m; i++) P.push(...pt(i / m)); }
  const g = (a) => new BufferGeometry().setAttribute('position', new Float32BufferAttribute(a, 3)); G.add(new LineSegments(g(L), WIRE), new Points(g(P), BEAD)); G.userData.noCollide = true; return G;
}
const DAY = new Color('#c9cec6'), NIGHT = new Color('#d8ffe2'); export const setNight = (n) => { if (BEAD) { BEAD.color.copy(DAY).lerp(NIGHT, n).multiplyScalar(1 + 0.8 * n); BEAD.size = 0.12 + 0.12 * n; } };
export function build() { return strings([0, 16, 0], [-1, 0, 1].map((i) => [i * 14, 8, 34])); }
