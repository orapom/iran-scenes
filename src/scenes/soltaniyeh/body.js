// The lower storeys: the wide north front with its broken portal, three windows and big blind arch; the west and east
// fronts with their bricked-up portal and two tiers of triple blind arches; the cut north corners with their stair
// doors; the plain south faces; and the flat roofs over the two corner blocks. Openings are where the photos show them.
import { Group, Mesh, Vector2 } from 'three';
import { rng } from '../../tex.js';
import { A, H8, NX, HG, T8, DOOR, ABACK, OUTLINE, archPts, rect, wall, plate, faceM, at, box, merge, worldUV, ACORE } from './plan.js';
import { shared } from './shared.js';
import { BRICK_M, TILE_M } from './tex.js';

export const meta = {
  id: 'soltaniyeh/lower-storeys', name: { fa: 'بدنهٔ پایین آرامگاه', en: 'The lower storeys' }, kind: 'building-part', place: 'soltaniyeh', made: 'code',
  size: { w: 40.9, d: 40.9, h: 18.4 }, sources: ['places/soltaniyeh/NOTES.md'], budget: { tris: 12000 },
};

export function build(ctx) {
  const S = shared(ctx), r = rng(4242), R = (a, b) => a + r() * (b - a);
  const brick = [], tile = [], dark = [], wood = [], top = HG - 0.02;
  // a dark opening with a wooden lattice in it, on the face matrix M
  const opening = (M, x, y0, w, h, z = -0.42, arched = true) => {
    dark.push(plate(arched ? archPts(x, y0 + h - w * 0.62, w / 2, 0.3, 6, y0) : rect(x - w / 2, y0, x + w / 2, y0 + h), null, 0.02).applyMatrix4(at(M, 0, 0, z)));
    const n = Math.max(1, Math.round(w / 0.35)), m = Math.max(2, Math.round(h / 0.4));
    for (let i = 1; i < n; i++) wood.push(box(0.05, h * 0.86, 0.05, at(M, x - w / 2 + i * w / n, y0 + h * 0.43, z + 0.05)));
    for (let j = 1; j < m; j++) if (y0 + j * h / m < y0 + h * 0.8) wood.push(box(w, 0.05, 0.05, at(M, x, y0 + j * h / m, z + 0.05)));
  };
  // ---- the north front
  {
    const M = faceM(0, A), P = 4.9, PH = 8.6;
    const holes = [archPts(0, 14.2, 2.45, 0.3, 14, 13.0), archPts(0, 11.3, 0.6, 0.3, 6, 9.1), archPts(-1.85, 10.3, 0.33, 0.3, 5, 9.1), archPts(1.85, 10.3, 0.33, 0.3, 5, 9.1),
      archPts(-9.2, 5.4, 1.9, 0.3, 10, 1.6)];
    brick.push(wall(-NX, -P, 0, top, 0.5, [holes[4]]).applyMatrix4(M), wall(P, NX, 0, top, 0.5).applyMatrix4(M), wall(-P, P, PH, top, 0.5, holes.slice(0, 4)).applyMatrix4(M));
    // behind the blind arches; the portal's recess, an arch within an arch, the door
    brick.push(wall(-NX, -P, 0, top, 0.1).applyMatrix4(at(M, 0, 0, -0.45)), wall(-P, P, PH, top, 0.1).applyMatrix4(at(M, 0, 0, -0.45)));
    const D = DOOR.w, DH = DOOR.h;
    brick.push(wall(-P, P, 0, PH + 0.1, 0.8, [archPts(0, 4.1, 2.6, 0.3, 14, 0.001)]).applyMatrix4(at(M, 0, 0, -0.5)));
    brick.push(wall(-2.9, -D, 0, 8, 0.25).applyMatrix4(at(M, 0, 0, -1.25)), wall(D, 2.9, 0, 8, 0.25).applyMatrix4(at(M, 0, 0, -1.25)), wall(-D, D, DH, 8, 0.25, [archPts(0, 4.6, 0.72, 0.3, 8, 3.2)]).applyMatrix4(at(M, 0, 0, -1.25)));
    dark.push(plate(archPts(0, 4.6, 0.72, 0.3, 8, 3.2), null, 0.02).applyMatrix4(at(M, 0, 0, -1.45)));
    for (let i = -1; i <= 1; i++) wood.push(box(0.05, 2.2, 0.05, at(M, i * 0.4, 4.3, -1.36)));
    for (const y of [3.6, 4.1, 4.6]) wood.push(box(1.4, 0.05, 0.05, at(M, 0, y, -1.36)));
    // the door's frame and its two leaves standing open into the passage
    for (const s of [-1, 1]) { wood.push(box(0.1, DH, 0.18, at(M, s * (D - 0.05), DH / 2, -1.35)), box(0.06, DH - 0.12, 0.72, at(M, s * (D - 0.12), DH / 2, -1.86))); for (const y of [0.55, 1.4, 2.25]) wood.push(box(0.03, 0.62, 0.5, at(M, s * (D - 0.165), y, -1.86))); }
    wood.push(box(2 * D, 0.12, 0.18, at(M, 0, DH - 0.05, -1.35)));
    // the passage through to the hall's north iwan
    const z1 = ABACK - A;
    brick.push(box(0.2, DH, -1.4 - z1, at(M, -D - 0.1, DH / 2, (z1 - 1.4) / 2)), box(0.2, DH, -1.4 - z1, at(M, D + 0.1, DH / 2, (z1 - 1.4) / 2)), box(2 * D + 0.4, 0.2, -1.4 - z1, at(M, 0, DH + 0.1, (z1 - 1.4) / 2)));
    for (const [x, h] of [[0, 2.7], [-1.85, 1.6], [1.85, 1.6]]) opening(M, x, 9.1, x ? 0.64 : 1.18, h);
    // the ledge over the portal, broken; the rubble left where the facing under the big arch fell
    for (let x = -5.9; x < 5.9;) { const w = R(0.5, 1.6); if (r() < 0.85) brick.push(box(w, R(0.16, 0.26), 0.3, at(M, x + w / 2, 8.95, 0.06))); x += w; }
    for (let i = 0; i < 120; i++) { const x = (r() + r() - 1) * 3.4, y = 12.95 - Math.abs(x) * 0.18 + R(-0.7, 0.55) * (1 - Math.abs(x) / 4.2), w = R(0.15, 0.5); brick.push(box(w, R(0.06, 0.24), R(0.1, 0.42), at(M, x, y, R(-0.12, 0.08)))); }
    for (let i = 0; i < 34; i++) brick.push(box(R(0.2, 0.6), R(0.1, 0.3), R(0.08, 0.2), at(M, (r() < 0.5 ? -1 : 1) * R(2.9, 4.9), R(5.6, 8.7), -0.46)));
    // the frame line round the big arch, slits, a small diamond of brick
    for (const s of [-1, 1]) brick.push(box(0.14, 4.6, 0.08, at(M, s * 2.62, 15.4, 0.02)));
    for (const [x, y, h] of [[-5.3, 16.3, 0.95], [5.1, 16.3, 0.95], [-7.0, 14.1, 1.0], [-11.6, 12.2, 0.9], [11.2, 12.6, 0.9]]) dark.push(box(0.26, h, 0.04, at(M, x, y + h / 2, 0.0)));
    // a plaster band left round the portal arch, and its tile gone
    void T8;
  }
  // ---- the west (2) and east (6) fronts: portal in the middle, triple blind arches in two tiers; the part beyond the
  // octagon's north corner is plain with a window
  for (const k of [2, 6]) {
    const M = faceM(k, A), n = k === 2 ? -1 : 1, x0 = k === 2 ? -NX : -H8, x1 = k === 2 ? H8 : NX, holes = [], back = [];
    for (const s of [-1, 1]) for (const [y0, y1] of [[0.4, 8.0], [10.4, 16.5]]) for (const [dx, a] of [[3.75, 0.42], [5.55, 0.95], [7.35, 0.42]]) holes.push(archPts(s * dx, y1 - archTop(a), a, 0.3, 8, y0));
    holes.push(archPts(0, 5.0, 2.3, 0.3, 14, 0.4), rect(-2.75, 9.5, 2.75, 13.6), archPts(0, 15.7, 0.42, 0.3, 6, 14.6));
    back.push(archPts(0, 12.0, 0.42, 0.3, 6, 9.7), archPts(-1.5, 11.0, 0.3, 0.3, 5, 9.7), archPts(1.5, 11.0, 0.3, 0.3, 5, 9.7));
    brick.push(wall(x0, x1, 0, top, 0.5, holes).applyMatrix4(M), wall(x0, x1, 0, top, 0.1).applyMatrix4(at(M, 0, 0, -0.45)));
    brick.push(wall(-2.75, 2.75, 9.5, 13.6, 0.2, back).applyMatrix4(at(M, 0, 0, -0.2)));
    opening(M, 0, 9.7, 0.84, 2.8); opening(M, -1.5, 9.7, 0.6, 1.65); opening(M, 1.5, 9.7, 0.6, 1.65); opening(M, 0, 14.6, 0.84, 1.6);
    // the portal's spandrels keep their tile; ledge above
    const arc = archPts(0, 5.0, 2.32, 0.3, 14).reverse();
    tile.push(plate([{ x: -2.85, y: 5.0 }, ...arc.slice().reverse(), { x: 2.85, y: 5.0 }, { x: 2.85, y: 8.5 }, { x: -2.85, y: 8.5 }].map((p) => p), null, 0.03).applyMatrix4(at(M, 0, 0, -0.005)));
    for (const s of [-1, 1]) brick.push(box(0.16, 8.8, 0.12, at(M, s * 2.95, 4.4, 0.03)));
    brick.push(box(6.1, 0.16, 0.2, at(M, 0, 8.75, 0.06)));
    opening(M, n * 11.6, 6.6, 1.0, 1.7, 0.0, false); opening(M, n * 13.4, 11.4, 0.8, 1.5, 0.0, false);
    dark.push(box(0.26, 0.9, 0.04, at(M, n * 9.6, 9.6, 0)));
  }
  // ---- the cut corners: stair door, window, small window
  for (const k of [1, 7]) {
    const ap = (A + NX) / Math.SQRT2, hw = (A - NX) / Math.SQRT2, M = faceM(k, ap);
    brick.push(wall(-hw, hw, 0, top, 0.5, [archPts(0, 2.6, 0.75, 0.3, 8, 0.1), archPts(0, 9.0, 0.5, 0.3, 6, 7.6), rect(-0.5, 11.6, 0.5, 13.0)]).applyMatrix4(M), wall(-hw, hw, 0, top, 0.1).applyMatrix4(at(M, 0, 0, -0.45)));
    opening(M, 0, 0.1, 1.5, 3.4); opening(M, 0, 7.6, 1.0, 2.0); opening(M, 0, 11.6, 1.0, 1.4, -0.42, false);
  }
  // ---- the south faces: plain, a few windows; the south one stands behind the chapel (its door is open)
  for (const k of [3, 5]) {
    const M = faceM(k, A);
    brick.push(wall(-H8, H8, 0, top, 0.5).applyMatrix4(M));
    for (const [x, y, w, h] of [[-3.4, 11.8, 0.9, 1.5], [2.6, 8.0, 1.0, 1.7], [4.4, 13.2, 0.8, 1.4], [-4.8, 3.4, 0.7, 1.0]]) opening(M, k === 3 ? x : -x, y, w, h, 0.0, false);
  }
  brick.push(wall(-H8, H8, 5.4, top, 0.5).applyMatrix4(faceM(4, A)), wall(-H8, -1.7, 0, 5.4, 0.5).applyMatrix4(faceM(4, A)), wall(1.7, H8, 0, 5.4, 0.5).applyMatrix4(faceM(4, A)));
  // the wall tops: the deck round the gallery and over the corner blocks, a low broken kerb along its edge
  { const C = Math.cos(Math.PI / 8), h = Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return new Vector2(Math.sin(t) * ACORE / C, Math.cos(t) * ACORE / C); }), g = plate(OUTLINE.map(([x, z]) => new Vector2(x, z)), [h], 0.06); g.rotateX(Math.PI / 2); g.translate(0, top, 0); brick.push(g); }
  OUTLINE.forEach((a, i) => {
    const b = OUTLINE[(i + 1) % 8], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
    if (i > 2 && i < 6) return;
    for (let s = 0; s < L;) { const w = Math.min(L - s, R(0.5, 2.2)), t = (s + w / 2) / L, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (r() < 0.82 && (Math.abs(x) > H8 + 0.4 || i > 0)) { const g = box(w, R(0.1, 0.24), 0.34, at(faceM(0, 0), 0, 0, 0)); g.rotateY(ry); g.translate(x * 0.992, top + 0.08, z * 0.992); brick.push(g); } s += w; }
  });
  const G = new Group(); G.name = meta.id;
  const add = (list, mat, scale) => { const g = merge(list); worldUV(g, scale); const m = new Mesh(g, mat); m.castShadow = m.receiveShadow = true; G.add(m); return m; };
  add(brick, S.mat.brick, 1 / BRICK_M); add(tile, S.mat.tile, 1 / TILE_M);
  add(wood, S.mat.wood, 1);
  G.add(new Mesh(merge(dark), S.mat.dark));
  return G;
}
const archTop = (a) => a * Math.sqrt(1.3 * 1.3 - 0.09);
