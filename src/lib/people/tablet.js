// The clay tablet (mohr, turbah) on which a Shia worshipper lays the forehead: pressed clay, round, buff, about 65 mm across and 20 mm thick, its edge
// bevelled, a raised rim round a shallow face with a ring in it (what is stamped there is sacred writing and stays out: it cannot be read at this size).
// Seen in boxes and before the rows of Iranian mosques. crowd.js lays one before each person at prayer when a scene asks: makePeople({ tablets: true }).
import { BufferAttribute, LatheGeometry, Mesh, MeshStandardMaterial, Vector2 } from 'three';
import { SLOT } from './mesh.js';

export const meta = {
  id: 'shared/prayer-tablet', name: { fa: 'مهر نماز', en: 'Clay prayer tablet' },
  kind: 'prop', place: 'shared', made: 'code',
  size: { w: 0.065, d: 0.065, h: 0.02 },
  sources: ['src/lib/people/README.md#at-prayer'],
  budget: { tris: 700 },
};
const R = 0.0325, H = 0.02;
const PROFILE = [[0, H - 0.0022], [R * 0.32, H - 0.0022], [R * 0.36, H - 0.0012], [R * 0.41, H - 0.0024], [R * 0.76, H - 0.0024], [R * 0.82, H - 0.0002], [R * 0.91, H], [R * 0.985, H - 0.0018], [R, H - 0.0045], [R * 0.995, 0.003], [R * 0.95, 0]];
let shape = null;
export function tabletGeometry() {   // with the attributes of the people's own material, so that it is lit as they are, under a roof too
  if (shape) return shape;
  const g = new LatheGeometry(PROFILE.map(([x, y]) => new Vector2(x, y)).reverse(), 28), n = g.attributes.position.count, P = g.attributes.position, A = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { const r = Math.hypot(P.getX(i), P.getZ(i)); A[i * 2] = SLOT.ACC2; A[i * 2 + 1] = P.getY(i) < 0.004 ? 0.6 : r < R * 0.8 ? 0.9 : 1; }
  g.setAttribute('aSlot', new BufferAttribute(A, 2)); g.setAttribute('aFeat', new BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aSwing', new BufferAttribute(new Float32Array(n * 4), 4));
  return (shape = g);
}
const CLAY = ['#b89a74', '#a98a66', '#c2a681', '#b08d6c', '#9d8464'];
export const clayOf = (h) => CLAY[Math.floor(h * CLAY.length) % CLAY.length];   // h: 0..1

export function build() { const m = new Mesh(tabletGeometry(), new MeshStandardMaterial({ color: CLAY[0], roughness: 0.93 })); m.name = meta.id; return m; }
