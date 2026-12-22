// The mataf expansion (2013-2020) round the Ottoman arcade, as its finished front stands today: great pointed arches in pale
// marble carved all over with arabesque, each spanning two galleries between broad panelled piers. The arched wall and its piers
// stand well out in front of the galleries: across every arch, set back in its shade, run the lower balcony and the first floor's
// front with its carved band, both with glazed railings and full of people; roundels between the arches; over all the
// roof's edge on its beams (arcades-02, -05, -22, -23, f01-327266). Laid out with arcade-path.js in bays of RING.bay. The halls
// behind it, their floors and the roof terrace are halls/'s; from afar gallery.js stands for their depth (ringParts).
import { Group, Mesh } from 'three';
import { OTTO, RING } from './plan.js';
import { bake, bays, instances, perimeter, section, sweep } from './arcade-path.js';
import { archFaces, block, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';
import { build as gallery, MEZZ } from './gallery.js';
import { build as floodlights } from './floodlights.js';
import { build as railPeople } from './rail-people.js';
import { build as mezzPeople } from './mezz-people.js';
import { arch, curveOf, frontFrame, pier, pierFoot, CROWN, DEEP } from './expansion-parts.js';
import { edge, TOP } from './expansion-edge.js';
import { lod } from './arcade-lod.js';
import { disc } from './ottoman-parts.js';

export const meta = {
  id: 'masjid-al-haram/expansion', name: { fa: 'توسعهٔ مطاف', en: 'The mataf expansion' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 166, d: 168, h: 31 }, sources: ['places/masjid-al-haram/notes/arcades.md#expansion-front', 'places/masjid-al-haram/notes/fronts.md'], budget: { tris: 150000 },
};

export const G0 = OTTO.depth + RING.gap;            // the galleries' railing line, metres out from the court outline
export const ROOF = RING.floors[2];                 // the roof terrace (the camera stands on it)
const FACE = -0.5;                                  // the arched wall's face, in front of that line

// what halls/ needs of the ring: the first-floor gallery's slab, and the panels it replaces when seen from inside
export const ringParts = { slab1: null, backs: [] };

export function build(M) {
  const G = new Group(); G.name = 'expansion'; const A = arcadeMats(M), f1 = RING.floors[1], P = perimeter(G0), n = Math.round(P / RING.bay), bay = P / n;   // whole bays, no piece left over
  const B = bays(G0, bay), ks = Array.from({ length: n }, (_, k) => k), at = (z) => ks.map((k) => { const f = B.span(k, z); f.sx = f.len / bay; return f; }), spans = at(FACE), posts = ks.map((k) => B.post(k, FACE));
  const run = (mat, name, ...pr) => { const m = new Mesh(sweep(G0, ...pr), mat); m.name = name; m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  // ---- the arched wall: deep jambs, borders, the carved face; under it the piers; roundels between
  const foot = f1 - 2.0;
  G.add(lod(arch(bay, foot), arch(bay, foot, true), A.white, spans, { name: 'arch-borders', reach: 60 }));
  G.add(lod(pier(bay, foot), pier(bay, foot, true), A.white, posts, { name: 'piers', reach: 60 }));
  G.add(instances(pierFoot(bay), A.granite, posts, { cast: false, name: 'pier-feet' }));
  { const near = disc(1.05, 32).translate(0, CROWN - 1.9, -0.17); G.add(lod(near, disc(1.05, 14).translate(0, CROWN - 1.9, -0.17), A.roundelR, posts, { cast: false, name: 'roundels', reach: 60 })); }
  { const u = archFaces(bay, foot, TOP, curveOf(bay, 12), 0, DEEP), a = u.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + bay / 2); const m = new Mesh(merge(bake(u, spans)), A.carved); m.name = 'carved-front'; m.castShadow = m.receiveShadow = true; G.add(m); }
  // ---- the galleries' fronts, set back 0.8 m from the wall's face: coping, foot moulding, sunk panel; the slabs behind
  ringParts.slab1 = run(A.white, 'slab-1', section(0.3, 9.2, f1 - 0.9, f1));
  const front = (y0, y1) => [section(0.34, 0.62, y0, y1), section(0.16, 0.66, y1 - 0.06, y1 + 0.1), section(0.24, 0.5, y1 - 0.2, y1 - 0.06), section(0.18, 0.64, y0 - 0.06, y0 + 0.16), section(0.26, 0.5, y0 + 0.16, y0 + 0.26)];
  const fr = run(A.white, 'fronts', ...front(foot + 0.02, f1), ...front(MEZZ - 1.75, MEZZ), section(0.6, 4.2, MEZZ - 0.7, MEZZ));
  const inner = at(0.34), fine = [[foot + 0.28, f1 - 0.2], [MEZZ - 1.5, MEZZ - 0.2]].flatMap(([a, b]) => bake(frontFrame(bay, a, b, 0), inner)); fr.geometry = merge([fr.geometry, ...fine]);
  { const m = run(A.frieze, 'frieze', [[0.325, foot + 0.52], [0.325, f1 - 0.46]]); m.castShadow = false; }
  // ---- railings: steel posts and rails with glass, on both floors and along the roof's edge
  const RP = bays(G0, bay / 8), rp = Array.from({ length: RP.n }, (_, k) => RP.post(k, 0.45)), steel = bake(block(-0.03, 0.03, 0, 1.12, -0.03, 0.03), [f1 + 0.08, MEZZ + 0.08].flatMap((y) => rp.map((p) => ({ ...p, y }))).concat(Array.from({ length: RP.n >> 1 }, (_, k) => ({ ...RP.post(k * 2, 4.1), y: MEZZ }))));
  const bars = (y) => [section(0.4, 0.5, y + 1.12, y + 1.2), section(0.42, 0.48, y + 0.16, y + 0.21)], rails = run(A.rail, 'steel', ...bars(f1), ...bars(MEZZ), section(4.05, 4.15, MEZZ + 1.12, MEZZ + 1.2), section(4.07, 4.13, MEZZ + 0.16, MEZZ + 0.21));
  { const m = run(A.glass, 'rail-glass', ...[f1, MEZZ].map((y) => [[0.45, y + 0.22], [0.45, y + 1.1]]), [[4.1, MEZZ + 0.22], [4.1, MEZZ + 1.1]]); m.castShadow = m.receiveShadow = false; m.renderOrder = 3; }
  const E = edge(M, bay); G.add(E);
  // ---- the depth behind, the floodlights, the people at the railings
  const back = gallery(M, G0, bay); G.add(back); ringParts.backs = [back.userData.stand];
  const fl = floodlights(M); rails.geometry = merge([rails.geometry, ...steel, ...E.userData.steel, ...fl.userData.poles]);
  const mz = mezzPeople(M, bay); rails.onBeforeRender = mz.userData.look;
  G.add(fl, railPeople(M), mz); G.userData.glow = fl.userData.glow; G.userData.frames = spans;
  return G;
}
