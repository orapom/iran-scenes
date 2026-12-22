// People leaning at the railings of the expansion's first floor and looking down at the Kaaba, as in every photo of the
// front (arcades-05, -22, -23): the pilgrims' figures (pilgrims.js), one behind another in loose knots:
// the first row with their forearms on the rail or a hand raised, the others standing behind and looking over. (The lower balcony's people are drawn by gallery.js.)
import { Group, Vector3 } from 'three';
import { RING } from './plan.js';
import { bays } from './arcade-path.js';
import { build as pilgrims } from './pilgrims.js';

export const meta = {
  id: 'masjid-al-haram/rail-people', name: { fa: 'مردم پای نرده‌ها', en: 'People at the railings' }, kind: 'person', place: 'masjid-al-haram', made: 'code',
  size: { w: 166, d: 168, h: 15 }, sources: ['places/masjid-al-haram/notes/arcades.md#galleries'], budget: { tris: 40000 },
};

export function build(M) {
  const G = new Group(); G.name = 'rail-people'; let s = 4242; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const B = bays(11.6, 0.62), per = RING.bay, sets = [], eye = new Vector3();
  for (const [y, share, z] of [[RING.floors[1], 0.62, 0.82]]) {
    const L = []; let knot = 0;
    for (let k = 0; k < B.n; k++) {
      if (r() < 0.12) knot = r() < share ? 1 : 0;
      const u = ((k * 0.62) / per + 0.5) % 1, open = Math.abs(u - 0.5) < 0.36; if (!knot || !open || r() < 0.25) continue;
      const p = B.post(k, z + (r() - 0.5) * 0.06), q = r(); L.push([p.x, p.z, p.ry + Math.PI + (r() - 0.5) * 0.3, q < 0.72 ? 'haramRail' : q < 0.8 ? 'haramDua' : 'stand']);
      if (r() < 0.45) { const b = B.post(k, z + 0.6 + r() * 0.9), t = (r() - 0.5) * 0.3; L.push([b.x + Math.cos(b.ry) * t, b.z - Math.sin(b.ry) * t, b.ry + Math.PI + (r() - 0.5) * 0.8, 'stand']); }
    }
    const P = pilgrims(M, { count: 0, still: L, levels: [20, 60, 1e9] }   /* they lean on the rail as far as the court is wide */); P.group.position.y = y; G.add(P.group); sets.push(P);
  }
  // the figures near the eye are the fuller ones; the scene has no hook for a part of the ring, so read the eye at draw time
  const first = sets[0].group.children[0]; let last = -1;
  if (first) first.onBeforeRender = (R, sc, cam) => { eye.copy(cam.position); G.worldToLocal(eye); const t = performance.now() / 1000; if (t - last < 0.25) return; last = t; for (const P of sets) { P.U.uCam.value.set(eye.x, eye.z); P.update(t); } };
  return G;
}
