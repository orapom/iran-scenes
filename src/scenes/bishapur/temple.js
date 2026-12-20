// The Temple of Anahita: a square court ~14 m a side sunk ~6 m into the ground, walled in dry-laid ashlar of pale
// limestone; double walls with a corridor between; the outer walls rise 2-6 m over the ground outside, their tops
// broken in steps and highest at the corners (b009, b044, f188). Turned with the palace grid. Blocking: true-size
// masses; doors, stairs, the corridors' openings and the bull capitals come in the temple's own part.
import { Group, Mesh, BoxGeometry } from 'three';
import { ANAHITA, GRID } from './site.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function temple(mat) {
  const G = new Group(); G.position.set(ANAHITA.x, ANAHITA.floor, ANAHITA.z); G.rotation.y = GRID;
  const geos = [];
  const box = (x, y, z, w, h, d) => { const g = new BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); geos.push(g); };
  const IN = 7, T1 = 1.0, COR = 0.9, T2 = 1.1, OUT = IN + T1 + COR + T2;   // half sizes: court 14 m, outer square 20 m
  // the floor's paving slab
  box(0, -0.1, 0, IN * 2, 0.1, IN * 2);
  // inner walls: ~8 m high from the court floor (their top ~2 m over the ground outside)
  for (const k of [-1, 1]) { box(0, 0, k * (IN + T1 / 2), IN * 2 + T1 * 2, 8.0, T1); box(k * (IN + T1 / 2), 0, 0, T1, 8.0, IN * 2); }
  // outer walls: stepped broken tops, highest near the corners (11.5 m over the floor), lowest mid-side (~7.5 m)
  const steps = 10;
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < steps; i++) {
      const t = (i + 0.5) / steps * 2 - 1, L = OUT * 2 / steps, h = 7.5 + 4.0 * Math.pow(Math.abs(t), 2.5) - (i % 3 === 1 ? 0.6 : 0);
      const a = t * OUT, b = OUT - T2 / 2;
      if (side === 0) box(a, 0, -b, L, h, T2); else if (side === 1) box(a, 0, b, L, h, T2);
      else if (side === 2) box(-b, 0, a, T2, h, L); else box(b, 0, a, T2, h, L);
    }
  }
  const m = new Mesh(mergeGeometries(geos), mat); m.castShadow = m.receiveShadow = true; G.add(m);
  return G;
}
