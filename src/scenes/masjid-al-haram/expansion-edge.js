// The edge of the expansion's roof, standing far out over the court (arcades-02, -06, -09, -22, f01-327266): a deep fascia with
// a fretted strip on heavy tapered beams, a plinth over every pier that carries a light mast, the coping and the
// terrace's white railing. It stands out 1.5 m where the opening picture's eye leans over it and 3.5 m elsewhere (`far`).
import { Group, Mesh } from 'three';
import { CAM_LOCAL, RING } from './plan.js';
import { bake, bays, growAt, section, sweep, wayOut } from './arcade-path.js';
import { block, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';

export const meta = {
  id: 'masjid-al-haram/expansion-edge', name: { fa: 'لبهٔ بام توسعهٔ مطاف', en: 'Roof edge of the mataf expansion' }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 162, d: 164, h: 2.6 }, sources: ['places/masjid-al-haram/notes/fronts.md#roof-edge'], budget: { tris: 14000 },
};
export const EAVE = 1.5, TOP = 22.6, G0 = 11.6;      // drawn at 1.5 m; the top of the arched wall; the front's line
const ROOF = RING.floors[2], IN = 0.5;
// how much further out the edge stands here than it is drawn
const far = (x, z) => { const t = Math.min(1, Math.max(0, (Math.hypot(x - CAM_LOCAL.pos[0], z - CAM_LOCAL.pos[2]) - 26) / 36)); return 1 + 2 * t * t * (3 - 2 * t); };
export function reach(x, z) { const d = G0 - growAt(x, z) - IN; if (d <= 0.01) return [x, z]; const [a, b] = wayOut(x, z), m = d * (far(x, z) - 1); return [x - a * m, z - b * m]; }
export function stretch(g) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const [x, z] = reach(p.getX(i), p.getZ(i)); p.setX(i, x); p.setZ(i, z); } return g; }

export function edge(M, step) {
  const G = new Group(); G.name = 'expansion-edge'; const A = arcadeMats(M), B = bays(G0, step), E = bays(G0, step / 3), out = -EAVE;
  const posts = Array.from({ length: B.n }, (_, k) => B.post(k, 0)), beams = Array.from({ length: E.n }, (_, k) => E.post(k, 0)).filter((p) => p.k % 3);
  const add = (g, mat, name, cast = true) => { const m = new Mesh(stretch(g), mat); m.name = name; m.castShadow = cast; m.receiveShadow = true; G.add(m); return m; };
  // the slab's sloping underside, the fascia with its lips, the coping, the kerb inside
  const lip = out - 0.07, runs = sweep(G0, [[0.2, TOP], [out + 0.12, TOP + 0.12], [out + 0.12, TOP - 0.02], [lip, TOP - 0.02], [lip, TOP + 0.2], [out, TOP + 0.24]],
    [[out, ROOF + 0.02], [lip, ROOF + 0.06], [lip, ROOF + 0.24], [out + 0.3, ROOF + 0.24], [out + 0.3, ROOF], [0.36, ROOF]]);
  // the great beams by the piers with their plinths, and two lighter ones between
  const beam = merge([block(-0.85, 0.85, TOP - 0.34, TOP + 0.1, -0.95, 0), block(-0.6, 0.6, TOP - 0.8, TOP - 0.34, -0.72, 0), block(-1.0, 1.0, TOP - 0.05, ROOF + 0.3, out - 0.14, out + 0.35), block(-0.85, 0.85, ROOF + 0.2, ROOF + 0.72, out - 0.02, -0.65), block(-0.95, 0.95, ROOF + 0.72, ROOF + 0.82, out - 0.08, -0.58)]);
  const small = block(-0.2, 0.2, TOP - 0.22, TOP + 0.12, out + 0.2, 0);
  add(merge([runs, ...bake(beam, posts), ...bake(small, beams)]), A.white, 'roof-edge');
  add(sweep(G0, [[out, TOP + 0.24], [out, ROOF + 0.02]]), A.fret, 'fret', false);
  // the railing
  const R = bays(G0, step / 7), rp = Array.from({ length: R.n }, (_, k) => ({ ...R.post(k, out + 0.15), y: ROOF + 0.2 }));
  G.userData.steel = [stretch(sweep(G0, ...[0.5, 0.8, 1.16].map((y) => section(out + 0.12, out + 0.18, ROOF + y, ROOF + y + 0.05)))), ...bake(block(-0.03, 0.03, 0, 1.0, -0.03, 0.03), rp).map(stretch)];   // joined to the galleries' rails
  return G;
}
export function build(M) { const G = edge(M, RING.bay), s = new Mesh(merge(G.userData.steel), arcadeMats(M).rail); s.name = 'steel'; G.add(s); return G; }
