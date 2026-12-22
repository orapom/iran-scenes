// The Mas'a's halls inside, bay by bay (9 m each, 34 bays): the two rows of piers with scroll brackets, the row of
// piers open to the mosque's halls, the entablatures with their rosette panels, the coffered ceilings between cross
// beams, the lower ceiling of the central lanes, and on the first floor the galleries over those lanes
// (masa-01, 04, 06, 07, 10, 12, 13, 28). One floor at a time: build(env, floor).
import { Group, Shape, ExtrudeGeometry, PlaneGeometry } from 'three';
import { FLOORS, ROWS, PIER, BAY, BAYS } from './survey.js';
import { merge, box, repeat } from './geo.js';

export const meta = {
  id: 'masjid-al-haram/masa-bays', name: { fa: 'دهانه‌های مسعی', en: "The Mas'a's bays" }, kind: 'building-part', place: 'masjid-al-haram', made: 'code',
  size: { w: 306, d: 44, h: 29 }, sources: ['places/masjid-al-haram/notes/masa.md#section'], budget: { tris: 90000 },
};

// a scroll bracket in the plane of s: against the pier at s = 0, under the beam at y = 0, reaching out to +s
function bracket(w) {
  const s = new Shape(); s.moveTo(0, 0); s.lineTo(1.15, 0); s.lineTo(1.15, -0.22); s.bezierCurveTo(0.95, -0.5, 0.62, -0.62, 0.55, -1.15); s.bezierCurveTo(0.5, -1.7, 0.5, -2.0, 0.34, -2.25); s.lineTo(0.34, -2.5); s.lineTo(0.2, -2.72); s.lineTo(0.12, -3.05); s.lineTo(0, -3.15); s.closePath();
  const g = new ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 5 }); g.translate(0, 0, -w / 2); return g;
}
const down = (w, d, s, y, t, u0, u1, v0, v1) => { const g = new PlaneGeometry(w, d); g.rotateX(Math.PI / 2); g.translate(s, y, t); const uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i)); return g; };

export function build({ I }, F) {
  const G = new Group(); G.name = `masa-bays-${F.id}`;
  const H = F.ceil, y0 = F.y, S = F.strip, ps = PIER.s / 2, pt = PIER.t / 2;
  const at = Array.from({ length: BAYS }, (_, i) => [i * BAY, 0, 0]), ends = [...at, [BAYS * BAY, 0, 0]];
  const west = ends.filter(([s]) => s <= 207);
  // piers (a plinth, the shaft, a capital block) at the bay lines
  const pier = (t, d = pt) => [box(-ps, ps, y0, S - 0.02, t - d, t + d), box(-ps - 0.07, ps + 0.07, y0, y0 + 0.28, t - d - 0.07, t + d + 0.07), ...(F.dado > 1 ? [box(-ps - 0.06, ps + 0.06, y0 + F.dado - 0.12, y0 + F.dado, t - d - 0.06, t + d + 0.06)] : [])];
  G.add(repeat(merge(ROWS.flatMap((t) => pier(t))), I.pier, ends, 'piers'));
  G.add(repeat(merge(pier(0.9, 0.85)), I.pier, west, 'west-piers'));
  G.add(repeat(merge(pier(43.35, 0.45)), I.pier, ends.filter(([s]) => !(s > 47 && s < 80) && s < 303), 'east-pilasters'));
  G.add(repeat(merge(pier(0.55, 0.45)), I.pier, ends.filter(([s]) => s > 207 && s < 303 && !(s > 215 && s < 250)), 'west-pilasters'));
  // capitals and brackets
  const cap = (t, d) => [box(-ps - 0.12, ps + 0.12, S - 0.5, S - 0.28, t - d - 0.12, t + d + 0.12), box(-ps - 0.22, ps + 0.22, S - 0.28, S, t - d - 0.22, t + d + 0.22)];
  const br = (t) => [1, -1].map((k) => { const g = bracket(0.85); if (k < 0) g.rotateY(Math.PI); g.translate(k * ps, S - 0.02, t); return g; });
  G.add(repeat(merge(ROWS.flatMap((t) => [...cap(t, pt), ...br(t)])), I.carved, ends, 'capitals'));
  G.add(repeat(merge(cap(0.9, 0.85)), I.carved, west, 'west-capitals'));
  // entablatures along the rows, up to the halls' ceiling (uv.y runs 0..1 up the face)
  const beam = (t, d) => box(0, BAY, S, H, t - d, t + d);
  G.add(repeat(merge([beam(ROWS[0], pt - 0.1), beam(ROWS[1], pt - 0.1), beam(0.9, 0.75)]), I.beam, at, 'entablatures'));
  // the halls' ceilings between cross beams; the lanes' ceiling
  const hall = (t0, t1) => down(BAY, t1 - t0, BAY / 2, H + 0.55, (t0 + t1) / 2, 0, 1, 0, 1);
  G.add(repeat(merge([hall(1.6, 17.3), hall(26.7, 43.4)]), I.hall, at, 'ceilings'));
  const cross = (t0, t1) => [box(-0.42, 0.42, H - 0.45, H + 0.55, t0, t1), box(-0.62, 0.62, H + 0.18, H + 0.56, t0, t1), box(-0.3, 0.3, H - 0.62, H - 0.44, t0, t1)];
  const rim = (t, k) => box(0, BAY, H + 0.1, H + 0.56, Math.min(t, t + k), Math.max(t, t + k));
  G.add(repeat(merge([...cross(1.6, 17.3), ...cross(26.7, 43.4), rim(1.6, 0.4), rim(17.3, -0.4), rim(26.7, 0.4), rim(43.4, -0.4)]), I.cream, at, 'cross-beams'));
  G.add(repeat(down(BAY, 6.2, BAY / 2, S, 22, 0, 2, 0, 1.36), I.strip, at, 'lane-ceiling'));
  // first floor: a gallery over the central lanes, its white parapet with gilt grilles facing both halls
  if (F.id === '1') {
    const y = y0 + 3.6, w = [], g = [], c = [];
    for (const [t, k] of [[ROWS[0], -1], [ROWS[1], 1]]) {
      const f0 = t + k * 0.35, f1 = t + k * 0.6, a = Math.min(f0, f1), b = Math.max(f0, f1);
      c.push(box(ps, BAY - ps, y - 0.75, y, a - 0.25, b + 0.25));
      w.push(box(ps, BAY - ps, y, y + 0.16, a, b), box(ps, BAY - ps, y + 0.95, y + 1.1, a, b)); for (const s of [ps + 0.15, 3.35, 5.65, BAY - ps - 0.15]) w.push(box(s - 0.13, s + 0.13, y, y + 1.22, a, b));
      for (const s of [ps + 1.18, 4.5, BAY - ps - 1.18]) for (const kk of [1, -1]) { const q = new PlaneGeometry(2.05, 0.8); if (kk < 0) q.rotateY(Math.PI); q.translate(s, y + 0.55, (f0 + f1) / 2 + kk * 0.02); g.push(q); }
      // under the gallery the counter with taps and a low wall (masa-01, masa-02)
      w.push(box(ps, BAY - ps, y0, y0 + 0.16, a, b), box(ps, BAY - ps, y0 + 0.95, y0 + 1.1, a, b)); for (const s of [ps + 1.18, 4.5, BAY - ps - 1.18]) { const q = new PlaneGeometry(2.05, 0.8); if (k < 0) q.rotateY(Math.PI); q.translate(s, y0 + 0.55, f1 + k * 0.01); g.push(q); }
    }
    c.push(box(0, BAY, y - 0.35, y, 18.6, 25.4));
    G.add(repeat(merge(c), I.cream, at, 'gallery'), repeat(merge(w), I.white, at, 'gallery-parapet'), repeat(merge(g), I.grille, at, 'gallery-grilles'));
  }
  return G;
}
export const floorOf = (id) => FLOORS.find((f) => f.id === id);
