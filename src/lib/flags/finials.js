// What tops a pole, as simple turned or cut shapes standing on y = 0: a ball, a spear head, the open hand of the mourning standards, a small cap.
// Each returns a geometry with one colour; pole.js puts it on.
import { BufferGeometry, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Path, Shape, SphereGeometry, Vector2 } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const meta = {
  id: 'shared/flag-finials', name: { fa: 'سرپرچم‌ها', en: 'Finials of flagpoles' }, kind: 'prop', place: 'shared', made: 'code', size: { w: 1.5, d: 0.2, h: 0.5 }, budget: { tris: 6000 },
  sources: ['forms seen on the flagpoles of the scenes (src/lib/flags/README.md, What was looked at); the sizes are ours'],
};
const plain = (l) => mergeGeometries(l.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
const lathe = (P, n = 20) => new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), n);
export const ball = (r = 0.06) => plain([new CylinderGeometry(r * 0.35, r * 0.45, r * 0.7, 12).translate(0, r * 0.35, 0), new SphereGeometry(r, 24, 16).translate(0, r * 1.6, 0)]);
export const dot = (r = 0.06) => plain([new SphereGeometry(r, 10, 7).translate(0, r * 1.6, 0)]);   // a ball seen from afar
export const cap = (r = 0.04) => plain([lathe([[0, r * 1.1], [r * 0.7, r * 0.95], [r * 1.15, r * 0.5], [r * 1.15, 0], [0, 0]])]);
export function spear(h = 0.26) { // a leaf-shaped blade on a turned socket
  const s = new Shape(); s.moveTo(0, h); s.bezierCurveTo(h * 0.06, h * 0.86, h * 0.19, h * 0.62, h * 0.15, h * 0.46); s.bezierCurveTo(h * 0.12, h * 0.36, h * 0.05, h * 0.34, h * 0.035, h * 0.26); s.lineTo(-h * 0.035, h * 0.26); s.bezierCurveTo(-h * 0.05, h * 0.34, -h * 0.12, h * 0.36, -h * 0.15, h * 0.46); s.bezierCurveTo(-h * 0.19, h * 0.62, -h * 0.06, h * 0.86, 0, h);
  const b = new ExtrudeGeometry(s, { depth: h * 0.012, bevelEnabled: true, bevelThickness: h * 0.024, bevelSize: h * 0.02, bevelSegments: 2, curveSegments: 10 }).translate(0, 0, -h * 0.006);
  return plain([lathe([[h * 0.075, 0], [h * 0.08, h * 0.06], [h * 0.055, h * 0.1], [h * 0.09, h * 0.15], [h * 0.05, h * 0.2], [h * 0.03, h * 0.3], [0, h * 0.32]], 14), b]);
}
// the open hand (panja): a cut plate, palm forward, the fingers together but for the thumb
export function hand(h = 0.3) {
  const u = h / 10, s = new Shape(), F = [[-1.75, 8.1, 0.44], [-0.72, 9.1, 0.47], [0.36, 9.5, 0.48], [1.42, 8.9, 0.46]];   // little finger to index: middle, tip, half breadth
  s.moveTo(-0.95 * u, 2 * u); s.bezierCurveTo(-1.3 * u, 2.9 * u, -2.35 * u, 3.5 * u, -2.2 * u, 5.2 * u);
  for (const [x, y, r] of F) { s.lineTo((x - r) * u, (y - r) * u); s.absarc(x * u, (y - r) * u, r * u, Math.PI, 0, true); s.lineTo((x + r) * u, 5.75 * u); }
  s.lineTo(1.95 * u, 4.6 * u); s.bezierCurveTo(2.4 * u, 5.2 * u, 2.9 * u, 6.2 * u, 3.25 * u, 6.6 * u); s.bezierCurveTo(3.7 * u, 7 * u, 4.05 * u, 6.6 * u, 3.85 * u, 6.1 * u); s.bezierCurveTo(3.4 * u, 4.9 * u, 2.6 * u, 3.2 * u, 0.95 * u, 2 * u); s.lineTo(-0.95 * u, 2 * u);
  return plain([lathe([[u * 0.75, 0], [u * 0.85, u * 0.5], [u * 0.5, u * 0.9], [u * 1.05, u * 1.4], [u * 0.8, u * 1.9], [0, u * 2.3]], 16), new ExtrudeGeometry(s, { depth: u * 0.18, bevelEnabled: true, bevelThickness: u * 0.1, bevelSize: u * 0.08, bevelSegments: 2, curveSegments: 8 }).translate(0, 0, -u * 0.09)]);
}
// a turned knob: rings, an onion and a small button (the flag mast on the dome at Karbala)
export const knob = (h = 0.5) => plain([lathe([[0.1, 0], [0.13, 0.06], [0.08, 0.1], [0.11, 0.17], [0.07, 0.22], [0.1, 0.3], [0.08, 0.34], [0.24, 0.44], [0.3, 0.55], [0.24, 0.66], [0.09, 0.76], [0.07, 0.8], [0.13, 0.87], [0.11, 0.93], [0, 1]].map(([r, y]) => [r * h * 0.72, y * h]), 24)]);
// a pierced round plate between two small dragon heads, a long spear point over it (Safavid book paintings)
export function dragon(h = 0.5) {
  const u = h / 10, ring = new Shape(); ring.absarc(0, 3.2 * u, 1.9 * u, 0, Math.PI * 2); const hole = new Path(); hole.absarc(0, 3.2 * u, 1.05 * u, 0, Math.PI * 2, true); ring.holes.push(hole); const o = { depth: u * 0.2, bevelEnabled: true, bevelThickness: u * 0.1, bevelSize: u * 0.08, bevelSegments: 2, curveSegments: 20 }, L = [new ExtrudeGeometry(ring, o).translate(0, 0, -u * 0.1)];
  for (const s of [-1, 1]) { const d = new Shape(), P = [[1.2, 4.6], [1.9, 5.6], [2.1, 6.3], [2.9, 6.6], [3.5, 6.2], [2.8, 6.05], [3.3, 5.7], [2.6, 5.55], [2.4, 4.9], [1.8, 4.1]]; P.forEach(([x, y], i) => d[i ? 'lineTo' : 'moveTo'](s * x * u, y * u)); d.closePath(); L.push(new ExtrudeGeometry(d, o).translate(0, 0, -u * 0.1)); }
  L.push(lathe([[u * 0.7, 0], [u * 0.8, u * 0.4], [u * 0.4, u * 0.9], [u * 0.5, u * 1.4], [0, u * 1.5]], 14), new CylinderGeometry(u * 0.16, u * 0.16, u * 2, 8).translate(0, 3.2 * u, 0), new CylinderGeometry(0, u * 0.42, u * 5, 4).scale(1, 1, 0.45).translate(0, 7.4 * u, 0)); return plain(L);
}
export const FINIALS = { dot, dragon, knob, ball, cap, spear, hand };
export function finial(kind = 'cap', size) { return kind === 'none' ? new BufferGeometry() : FINIALS[kind](size); }
export async function build() { const { Group, Mesh, MeshStandardMaterial } = await import('three'), G = new Group(), m = new MeshStandardMaterial({ color: 0xd0a24a, metalness: 0.85, roughness: 0.35 }); [ball(0.09), cap(0.06), spear(0.42), hand(0.46)].forEach((g, i) => { const q = new Mesh(g, m); q.position.x = i * 0.4 - 0.6; q.castShadow = true; G.add(q); }); return G; }
