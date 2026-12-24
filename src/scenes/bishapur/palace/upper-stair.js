// The way between the palace and the head of the temple's stair: until 24 Dec 2026 the scene had a second flight here; the measured drawings show one stair of 25 steps that reaches the palace's
// ground (temple/stair.js). What is left is the trodden landing: worn slabs from its head to the mouth of the hall's passage, 2 m SW and 3 m SE of it (u-map-50). In the temple's frame.
import { Group, Mesh, BufferGeometry } from 'three';
import { ANAHITA, PALACE, GRID } from '../site.js';
import { mulberry } from '../temple/plan.js';
import { makeBuf, frame, mix, tone } from '../temple/geom.js';

export const meta = {
  id: 'bishapur/palace-upper-stair', name: { fa: 'سنگ‌فرش میان کاخ و سر پلکان معبد', en: 'The landing between the palace and the head of the temple stair' },
  kind: 'building-part', place: 'bishapur', made: 'code',
  size: { w: 4.6, d: 3.6, h: 0.1 },
  sources: ['u-map-50', 'u-map-54', 'f038', 'places/bishapur/NOTES.md#what-the-official-drawings-say'],
  budget: { tris: 4000 },
};

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-upper-stair'; G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  const S = makeBuf(), r = mulberry(6613), fresh = ctx.era === 'complete', top = PALACE.y - ANAHITA.floor, up = frame([0, 0, 0], [1, 0, 0], [0, 0, 1], [0, 1, 0]);
  for (let z = 18.9; z < 22.4;) {
    const d = 0.6 + r() * 0.35, x0 = z < 19.4 ? -0.8 : -2.9, x1 = z < 19.4 ? 0.8 : z < 20.3 ? 1.5 : -0.9;
    for (let x = x0; x < x1 - 0.2;) { const w = Math.min(x1 - x, 0.6 + r() * 0.5); if (fresh || r() > 0.12) S.block(up, x + 0.01, x + w - 0.01, z + 0.01, z + d - 0.01, 0.4, top - r() * (fresh ? 0.005 : 0.04), mix(tone(r, fresh), [0.72, 0.67, 0.58], 0.35), { rnd: r, rough: fresh ? 0.06 : 0.4, chip: fresh ? 0.03 : 0.4 }); x += w; }
    z += d;
  }
  const s = S.mesh(ctx.ashlar), b = new Mesh(new BufferGeometry(), ctx.ashlar || s.material); s.name = 'palace-stair-ground'; b.name = 'palace-stair-walls'; G.add(s, b);
  return G;
}
