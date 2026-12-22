// The Green Dome (1818, green since 1837) over the chamber, from the close photos (dome01, dome02, tasnim16, air03):
// a white cube on the roof under a smooth sloping octagonal skirt and, on each side, six green openings in a pyramid (1-2-3); an
// overhanging green octagonal eave; an octagonal tier with two blind arches in each face; a slightly sloping round drum
// with sixteen pairs of small windows and above them a frieze of little blind arches; a flared foot, and the dome:
// full at the shoulder, then almost straight to a point, in painted lead sheets with raised seams, with its small hatch,
// under a ribbed gilded skirt and a finial of balls. Plan 16.7 m across (OSM); heights from day09 with the camera solved.
import { TorusGeometry, Mesh } from 'three';
import { K, tag } from './surface.js';
import { GREEN as D } from './plan.js';
import { at, box, drum, lathe, panel, frame, ring, fluted, finial, merge } from './kit.js';

export const meta = {
  id: 'prophets-mosque/green-dome', name: { fa: 'گنبد خضرا', en: 'The Green Dome' }, kind: 'building-part', place: 'prophets-mosque',
  made: 'code', size: { w: 16.7, d: 16.7, h: 21 }, sources: ['places/prophets-mosque/NOTES.md#green-dome'], budget: { tris: 40000 },
};

// the profile, traced along dome01's left edge against the sky (radius and height as shares of the foot radius 5.95 m and the rise
// 7.3 m); dome03 agrees: 0.81-0.82 of the foot radius at half height
export const PROFILE = [[1.0, 0.0], [0.993, 0.07], [0.976, 0.14], [0.959, 0.21], [0.932, 0.28], [0.896, 0.349], [0.857, 0.419], [0.808, 0.489], [0.75, 0.559], [0.66, 0.629], [0.565, 0.68], [0.485, 0.734], [0.374, 0.804], [0.257, 0.873], [0.15, 0.943], [0.09, 1.0]];

export function greenDome(mat) {
  const G = [], c8 = Math.cos(Math.PI / 8), oct = (r0, r1, y0, y1, k) => drum(r0 / c8, r1 / c8, y0, y1, 8, k, Math.PI / 8);
  const y0 = D.drumTop, s = 7.75;   // the eave's foot; half the cube's side
  // the white cube and the octagon under the eave
  G.push(box(s * 2, y0 - 1.5 - 12.6, s * 2, 0, (y0 - 1.5 + 12.6) / 2, 0, K.WHITE), oct(7.7, 7.75, 12.6, y0 + 0.02, K.WHITE));
  G.push(oct(8.75, 7.72, y0 - 1.52, y0 - 0.04, K.WHITE), oct(8.75, 8.75, y0 - 1.7, y0 - 1.5, K.WHITE));   // a smooth sloping skirt over the corners (tasnim16)
  for (let i = 0; i < 4; i++) {
    // the six green openings on each side (air03): three arched, two round, one round
    const f = i * Math.PI / 2, X = (u, v, g) => at(g, Math.sin(f) * (s + 0.02) + Math.cos(f) * u, v, Math.cos(f) * (s + 0.02) - Math.sin(f) * u, f);
    for (const u of [-1.15, 0, 1.15]) G.push(X(u, 13.7, panel(0.85, 0.75, 0.05, K.GREEN)));
    for (const [u, v] of [[-0.58, 15.35], [0.58, 15.35], [0, 16.25]]) G.push(X(u, v, at(panel(0.72, 0.01, 0.05, K.GREEN), 0, 0, 0)), X(u, v, at(panel(0.72, 0.01, 0.05, K.GREEN).rotateZ(Math.PI), 0, 0, 0.0)));
  }
  // the overhanging eave, its drip edge, and the octagonal tier with two blind arches a face
  G.push(oct(7.6, 8.35, y0 - 0.05, y0 + 0.12, K.WHITE), oct(8.4, 8.35, y0 + 0.12, y0 + 0.3, K.GREEN), oct(8.35, 7.15, y0 + 0.3, y0 + 0.62, K.GREEN));
  const y1 = y0 + 0.62, y2 = y1 + 1.62;
  G.push(oct(7.12, 6.98, y1, y2, K.GREEN), oct(7.02, 7.08, y2 - 0.1, y2 + 0.05, K.GREEN), oct(7.05, 6.35, y2 + 0.05, y2 + 0.16, K.GREEN));
  for (const [x, z, a] of ring(16, 7.05, 8)) G.push(at(panel(0.86, 0.6, 0.03, K.GREEN), x, y1 + 0.18, z, a), at(frame(0.86, 0.6, 0.12, 0.09, K.GREEN), x, y1 + 0.18, z, a));
  // the round drum: sixteen pairs of windows, a string course, a frieze of blind arches, the flared cornice
  const y3 = y2 + 0.1, y4 = y3 + 2.85;
  G.push(lathe([[6.4, y3], [6.36, y3 + 1.45], [6.44, y3 + 1.47], [6.44, y3 + 1.56], [6.32, y3 + 1.6], [6.3, y3 + 2.6], [6.4, y3 + 2.66], [6.38, y3 + 2.76], [6.1, y4]], 96, K.GREEN));
  for (let i = 0; i < 16; i++) for (const o of [-0.066, 0.066]) {
    const a = (i + 0.5) / 16 * Math.PI * 2 + o, r = 6.33;
    G.push(at(panel(0.4, 0.52, 0.08, K.HOLE, 0, 5), Math.sin(a) * r, y3 + 0.24, Math.cos(a) * r, a), at(frame(0.4, 0.52, 0.09, 0.14, K.GREEN, 0, 5), Math.sin(a) * r, y3 + 0.24, Math.cos(a) * r, a));
  }
  for (let i = 0; i < 56; i++) {
    const a = i / 56 * Math.PI * 2, t = new TorusGeometry(0.29, 0.05, 4, 7, Math.PI);
    G.push(tag(at(t, Math.sin(a) * 6.31, y3 + 2.2, Math.cos(a) * 6.31, a), K.GREEN), box(0.075, 0.6, 0.07, Math.sin(a + 0.056) * 6.31, y3 + 1.9, Math.cos(a + 0.056) * 6.31, K.GREEN, a + 0.056));
  }
  // the dome, its climbing rail from foot to hatch, the hatch
  const H = D.top - y4, R = 5.95, P = PROFILE.map(([r, y]) => [r * R, y4 + y * H]), fine = [];
  for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 4; j++) { const t = j / 4, p0 = P[Math.max(i - 1, 0)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(i + 2, P.length - 1)]; fine.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t * t + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * t * t * t))); }
  fine.push(P[P.length - 1]); G.push(lathe(fine, 104, K.LEAD));
  const hatch = box(0.62, 0.5, 0.35, 0, 0, 0, K.GREEN); hatch.rotateX(-0.85); G.push(at(hatch, Math.sin(-0.2) * 2.05, y4 + H * 0.87, Math.cos(-0.2) * 2.05, -0.2));
  for (let i = 2; i < fine.length - 8; i++) { const [r, y] = fine[i], [r2, yb] = fine[i + 1], a = -0.42 + i * 0.004, L = Math.hypot(r - r2, yb - y), g = box(0.09, L, 0.1, 0, 0, 0, K.GREEN); g.rotateX(-Math.atan2(r - r2, yb - y)); G.push(at(g, Math.sin(a) * (r + r2) / 2, (y + yb) / 2, Math.cos(a) * (r + r2) / 2, a)); }
  // the gilded skirt and finial
  G.push(fluted([[0.74, D.top - 0.12], [0.62, D.top + 0.06], [0.4, D.top + 0.42], [0.2, D.top + 0.72], [0.12, D.top + 0.8]], 14, 0.16, K.GOLD, 4));
  G.push(at(finial(D.finial - D.top - 0.75, K.GOLD, 4), 0, D.top + 0.75, 0));
  const m = new Mesh(merge(G), mat);
  m.position.set(D.x, 0, D.z); m.castShadow = true; m.receiveShadow = true;
  return m;
}

// alone, in the scene's own frame
import { partU, partRoot } from './surface.js';
export function build() { const U = partU(); const o = greenDome(U.mat); return partRoot(U, o); }
