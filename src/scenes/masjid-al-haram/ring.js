// The mataf expansion (2013-2020) round the Ottoman arcade, as its finished front stands today: great pointed arches in pale
// marble carved all over with arabesque, each spanning two galleries between broad panelled piers. Across every arch run a
// lower balcony and the first floor's front with its carved band, both with glazed railings; roundels between the
// arches; over all the roof's edge on heavy brackets, a fretted strip, the terrace's white railing and the floodlights
// (arcades-02, -05, -22, -23, f01-327266). Laid out with arcade-path.js in bays of RING.bay. The halls behind it, their
// floors and the roof terrace are halls/'s; until someone comes near, gallery.js stands for their depth (ringParts).
import { Group, Mesh } from 'three';
import { OTTO, RING } from './plan.js';
import { bake, bays, instances, section, sweep } from './arcade-path.js';
import { archCurve, archFaces, archRing, archSoffit, block, merge } from './arcade-geo.js';
import { build as arcadeMats } from './arcade-mats.js';
import { build as gallery, MEZZ } from './gallery.js';
import { build as floodlights } from './floodlights.js';
import { build as railPeople } from './rail-people.js';
import { disc } from './ottoman-parts.js';

export const meta = {
  id: 'masjid-al-haram/expansion', name: { fa: 'توسعهٔ مطاف', en: 'The mataf expansion' }, kind: 'building', place: 'masjid-al-haram', made: 'code',
  size: { w: 166, d: 168, h: 31 }, sources: ['places/masjid-al-haram/notes/arcades.md#expansion-front'], budget: { tris: 120000 },
};

export const G0 = OTTO.depth + RING.gap;            // the expansion's court face, metres out from the court outline
export const ROOF = RING.floors[2];                 // the roof terrace (the camera stands on it)

// what halls/ needs of the ring: the first-floor gallery's slab, and the panels it replaces when seen from inside
export const ringParts = { slab1: null, backs: [] };

const EAVE = 1.5, TOP = 22.6;                       // how far the roof's edge stands out; the top of the arched wall

export function build(M) {
  const G = new Group(); G.name = 'expansion'; const A = arcadeMats(M), bay = RING.bay, f1 = RING.floors[1];
  const B = bays(G0, bay), n = B.n, ks = Array.from({ length: n }, (_, k) => k), rest = B.rest(0);
  const spans = ks.map((k) => { const f = B.span(k, 0); f.sx = f.len / bay; return f; });
  const posts = Array.from({ length: B.closed ? n : n + 1 }, (_, k) => B.post(k, 0));
  const add = (geo, mat, list, o) => { const m = instances(geo, mat, list, o); G.add(m); return m; };
  const run = (mat, name, ...pr) => { const m = new Mesh(sweep(G0, ...pr), mat); m.name = name; m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  // ---- the arches: opening three quarters of the bay, crown at 21.4 m, jambs down to the first floor's front
  const w = bay * 0.37, crown = 21.4, spring = crown - 1.18 * w, foot = f1 - 2.0, cv = archCurve(w, spring, crown, 12), u = (g) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + bay / 2); return g; };
  add(u(merge([archSoffit(cv, foot, 0, 1.1), archRing(cv, 0.5, 0, 0.07, 1.1), block(-w - 0.5, -w, foot, spring, -0.07, 0), block(w, w + 0.5, foot, spring, -0.07, 0)])), A.white, spans, { name: 'arch-borders' });
  // ---- the piers under them: broad, square, with a sunk panel, a foot and a carved cap
  const pw = Math.min(bay * 0.2, 2.5) / 2, front = -0.12;
  add(merge([block(-pw, pw, 0, foot, front + 0.12, 1.15), ...[[-pw, -pw * 0.42], [pw * 0.42, pw]].map(([a, b]) => block(a, b, 0.7, foot - 0.7, front, 0.12)), block(-pw * 0.42, pw * 0.42, 0.7, 2.0, front, 0.12), block(-pw * 0.42, pw * 0.42, foot - 1.6, foot - 0.7, front, 0.12),
    block(-pw - 0.1, pw + 0.1, foot - 0.7, foot - 0.45, front - 0.08, 1.2), block(-pw - 0.2, pw + 0.2, foot - 0.45, foot - 0.2, front - 0.18, 1.2), block(-bay * 0.13, bay * 0.13, foot - 0.2, foot + 0.06, front - 0.22, 1.2)]), A.white, posts, { name: 'piers' });
  add(block(-pw - 0.08, pw + 0.08, 0, 0.7, front - 0.08, 1.23), A.granite, posts, { cast: false, name: 'pier-feet' });
  add(disc(Math.min(0.095 * bay, 1.05)).translate(0, crown - 2.2, -0.14), A.roundelR, posts, { cast: false, name: 'roundels' });
  // ---- the first floor's slab, its front with the carved band, the lower balcony
  ringParts.slab1 = run(A.white, 'slab-1', section(0.3, 9.2, f1 - 0.9, f1));
  const fr = run(A.white, 'fronts', section(0.32, 0.62, foot, f1 + 0.06), [[0.24, f1 - 0.28], [0.24, f1 + 0.06]], [[0.24, foot], [0.24, foot + 0.3]], section(0.24, 0.66, f1 - 0.02, f1 + 0.12), [[0.32, f1 - 0.28], [0.24, f1 - 0.28]], [[0.24, foot + 0.3], [0.32, foot + 0.3]],
    section(0.3, 0.6, MEZZ - 1.5, MEZZ + 0.06), section(0.22, 0.66, MEZZ - 0.06, MEZZ + 0.1), section(0.24, 0.34, MEZZ - 1.5, MEZZ - 1.3), section(0.6, 4.2, MEZZ - 0.7, MEZZ),
    // the roof's edge: its kerb, the sloping underside, the lip of the fascia
    [[-EAVE, ROOF + 0.22], [-EAVE + 0.3, ROOF + 0.22], [-EAVE + 0.3, ROOF], [0.36, ROOF]], [[1.15, TOP - 0.1], [0, TOP - 0.1]], [[0.3, TOP], [-EAVE + 0.1, TOP + 0.2], [-EAVE + 0.1, TOP + 0.38], [-EAVE - 0.06, TOP + 0.38], [-EAVE - 0.06, TOP + 0.5]], [[-EAVE - 0.06, ROOF + 0.1], [-EAVE - 0.06, ROOF + 0.22], [-EAVE, ROOF + 0.22]]);
  if (rest) { const g = block(-rest.len / 2 - 0.05, rest.len / 2 + 0.05, 0, TOP, 0, 1.1).rotateY(rest.ry).translate(rest.x, 0, rest.z); fr.geometry = merge([fr.geometry, g]); }
  { const m = run(A.carved, 'carved-front', [[0.3, foot + 0.3], [0.3, f1 - 0.28]]); m.geometry = merge([m.geometry, ...bake(u(archFaces(bay, foot, TOP, cv, 0, 1.1)), spans)]); }
  // ---- railings: steel posts and rails with glass, on both floors
  const RP = bays(G0, bay / 8), rp = Array.from({ length: RP.n }, (_, k) => RP.post(k, 0.45));
  const EP = bays(G0, 1.9), ep = Array.from({ length: EP.n }, (_, k) => ({ ...EP.post(k, -EAVE + 0.15), y: ROOF + 0.18 }));
  const steel = bake(block(-0.03, 0.03, 0, 1.12, -0.03, 0.03), [...rp.map((p) => ({ ...p, y: f1 + 0.1 })), ...rp.map((p) => ({ ...p, y: MEZZ + 0.08 })), ...ep]);
  const bars = (y) => [section(0.4, 0.5, y + 1.12, y + 1.2), section(0.42, 0.48, y + 0.16, y + 0.21)];
  const rails = run(A.rail, 'steel', ...bars(f1), ...bars(MEZZ), ...[0.5, 0.8, 1.16].map((y) => section(-EAVE + 0.12, -EAVE + 0.18, ROOF + y, ROOF + y + 0.05)));
  { const m = run(A.glass, 'rail-glass', ...[f1, MEZZ].map((y) => [[0.45, y + 0.22], [0.45, y + 1.1]])); m.castShadow = m.receiveShadow = false; m.renderOrder = 3; }
  // ---- the roof's edge: the fretted strip and the brackets
  run(A.fret, 'fret', [[-EAVE, TOP + 0.48], [-EAVE, ROOF + 0.12]]).castShadow = false;
  { const E = bays(G0, bay / 2), g = merge([block(-0.22, 0.22, TOP - 0.35, TOP + 0.24, -EAVE * 0.55, 0), block(-0.22, 0.22, TOP - 0.05, TOP + 0.26, -EAVE + 0.15, 0)]), L = [fr.geometry]; for (let k = 0; k < E.n; k++) { const p = E.post(k, 0); L.push(g.clone().rotateY(p.ry).translate(p.x, 0, p.z)); } fr.geometry = merge(L); }
  // ---- the depth behind, the floodlights, the people at the railings
  const back = gallery(M, G0); G.add(back); ringParts.backs = [back.userData.stand];
  const fl = floodlights(M); rails.geometry = merge([rails.geometry, ...steel, ...fl.userData.poles]); G.add(fl, railPeople(M)); G.userData.glow = fl.userData.glow;
  G.userData.frames = spans;
  return G;
}
