// What stands in the tomb chamber and its rooms (photos int2015-1, rf00, bl03, fk0, nd18, ls29): the wooden partition beside the
// zarih, bookcases with Qurans under framed prayers (their long texts are left plain), folding stands, candle glasses,
// standing screens, the clock panel's place, ceiling fans.
import { CylinderGeometry, Group, LatheGeometry, Vector2 } from 'three';
import { inside } from './inside.js';
import { ROOMS, TOMB, ZARIH } from './inner-plan.js';
import { Bag, box, face, quads } from './kit.js';
import { place, rect } from './inner-kit.js';

export const meta = {
  id: 'alaeddin-hossein-shrine/furnish', name: { fa: 'اثاث حرم', en: 'Furnishings of the tomb' },
  kind: 'prop', place: 'alaeddin-hossein-shrine', made: 'code',
  size: { w: 17.6, d: 15, h: 5 },
  sources: ['places/alaeddin-hossein-shrine/NOTES.md#inside-the-tomb-chamber', 'reference photos int2015-1, rf00, fk0, nd18 (SOURCES.md)'],
  budget: { tris: 30000 },
};
const LOB = [[-0.5, 0.62], [-0.44, 0.7], [-0.36, 0.71], [-0.34, 0.78], [-0.24, 0.8], [-0.21, 0.87], [-0.1, 0.89], [0, 0.97]];
function partition(M, w) {   // panels with a lobed arch let into each, 2.0 m high
  const S = new Bag(), n = Math.max(1, Math.round(w / 0.75)), p = w / n; S.add(M.partW, box(-w / 2, w / 2, 1.93, 2.02, -0.04, 0.05)); S.add(M.partW, box(-w / 2, w / 2, 0.02, 0.14, -0.04, 0.05)); S.add(M.partP, box(-w / 2, w / 2, 0.14, 1.93, -0.015, 0.0));
  for (let i = 0; i <= n; i++) S.add(M.partW, box(-w / 2 + i * p - 0.035, -w / 2 + i * p + 0.035, 0.02, 1.98, -0.035, 0.04)); for (let i = 0; i < n; i++) { const c = -w / 2 + (i + 0.5) * p, k = p - 0.09, L = LOB.map(([x, y]) => [c + x * k, 0.14 + y * 1.79]), R = LOB.slice(0, -1).reverse().map(([x, y]) => [c - x * k, 0.14 + y * 1.79]); for (const q of [0.012, -0.027]) { const g = face([[c - k / 2, 1.92], ...L, ...R, [c + k / 2, 1.92]]); if (q < 0) g.rotateY(Math.PI).translate(2 * c, 0, 0); S.add(M.teakD, g.translate(0, 0, q)); } }
  return S;
}
function bookcase(M, w) { const S = new Bag(), h = 1.35; for (const x of [-w / 2, 0, w / 2]) S.add(M.dark, box(x - 0.02, x + 0.02, 0.05, h, 0, 0.32)); for (const y of [0.1, 0.5, 0.9, h]) S.add(M.wood, box(-w / 2 - 0.02, w / 2 + 0.02, y - 0.02, y + 0.02, 0, 0.34)); for (const s of [-1, 1]) for (const y of [0.12, 0.52, 0.92]) S.add(M.book, face(rect(s > 0 ? 0.03 : -w / 2 + 0.03, s > 0 ? w / 2 - 0.03 : -0.03, y, y + 0.34), [], { u0: s > 0 ? 0.03 : -w / 2 + 0.03, su: w / 2 - 0.06, v0: y, sv: 0.36 }).translate(0, 0, 0.28)); S.add(M.brass, box(-0.75, 0.75, h + 0.03, h + 1.08, 0.02, 0.07)); S.add(M.white, box(-0.67, 0.67, h + 0.11, h + 1.0, 0.07, 0.075)); for (let i = 0; i < 6; i++) S.add(M.wood, box(-0.5 + (i % 3) * 0.05, 0.5 - (i % 2) * 0.07, h + 0.85 - i * 0.12, h + 0.856 - i * 0.12, 0.075, 0.077)); return S; }
export function build(ctx) {
  const { M } = inside(ctx), B = new Bag('furnish'), Z = ZARIH, P = Math.PI, zp = Z.z + 0.2;
  // the partition from the zarih's west side into the north-west room, and the rail along its east side's room (open)
  { const x1 = -Z.w / 2 - 0.02, x0 = -TOMB.h + 0.02; place(B, partition(M, x1 - x0), 0, (x0 + x1) / 2, -TOMB.h - 0.12); place(B, partition(M, 4.5), 0, -6.6, zp); }   // three panels under the western half-arch, flush with the zarih's front (int2015-1, pano2014)
  place(B, bookcase(M, 1.7), -P / 2, TOMB.h - 0.03, (TOMB.h + TOMB.arm) / 2 + 0.02);   // against the east side, by the south arm (pano2014)
  { const S = new Bag(); S.add(M.panel, box(-0.32, 0.32, 0, 1.15, 0, 0.42)); S.add(M.dark, box(-0.005, 0.005, 0.05, 1.1, 0.42, 0.424)); place(B, S, P / 2, -TOMB.arm + 0.02, 4.55); }   // the small cupboard in the south arm
  // the six-sided framed sheet on the west arm's south wall; its words are not legible, so it is blank
  { const S = new Bag(), hex = (k) => Array.from({ length: 6 }, (_, i) => [Math.sin(i * P / 3) * 0.33 * k, 2.35 + Math.cos(i * P / 3) * 0.44 * k]); S.add(M.gold, face(hex(1.12)).translate(0, 0, 0.03)); S.add(M.white, face(hex(1)).translate(0, 0, 0.036)); place(B, S, P, -5.05, TOMB.arm); }
  // before the zarih: a row of folding stands with open books and red candle glasses (nd18)
  // (nd18: ruby bowl with a waved rim, belly of cut clear glass, drops round the neck, ruby foot)
  const cup = (P) => new LatheGeometry(P.map(([r, y]) => new Vector2(r, y)), 20), wave = (g) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)); if (y > 0.5) { const k = (y - 0.5) / 0.08; p.setXYZ(i, p.getX(i) * (1 + 0.1 * k * Math.cos(a * 8)), y + 0.012 * k * Math.cos(a * 8), p.getZ(i) * (1 + 0.1 * k * Math.cos(a * 8))); } } g.computeVertexNormals(); return g; };
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * 0.62, z = -3.35 + i * 0.52, put = (m, g) => B.add(m, g.translate(x, 0.045, z)); put(M.redglow, cup([[0.075, 0], [0.078, 0.012], [0.03, 0.04], [0.016, 0.07], [0.024, 0.1], [0.05, 0.13]])); put(M.beadsW, cup([[0.03, 0.12], [0.066, 0.17], [0.075, 0.22], [0.05, 0.28], [0.028, 0.32]])); put(M.brass, new CylinderGeometry(0.03, 0.03, 0.012, 14).translate(0, 0.325, 0)); put(M.redglow, wave(cup([[0.028, 0.33], [0.05, 0.36], [0.062, 0.42], [0.066, 0.5], [0.09, 0.58]]))); put(M.beadsW, new CylinderGeometry(0.075, 0.07, 0.09, 12, 1, true).translate(0, 0.28, 0)); put(M.candle, new CylinderGeometry(0.012, 0.012, 0.07, 6).translate(0, 0.42, 0)); }
  { const S = new Bag(); for (const f of [-1, 1]) S.add(M.wood, quads([[[f * 0.2, 0, -0.17], [f * 0.2, 0, 0.17], [-f * 0.24, 0.36, 0.17], [-f * 0.24, 0.36, -0.17], [f, 0.5, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]], [[f * 0.2, 0, -0.17], [f * 0.2, 0, 0.17], [-f * 0.24, 0.36, 0.17], [-f * 0.24, 0.36, -0.17], [-f, -0.5, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]]])); S.add(M.white, box(-0.24, 0.24, 0.36, 0.38, -0.17, 0.17)); place(B, S, 0, 0, -3.0, 0.045); }
  // standing screens on the east of the zarih, parting the way for women (nd18)
  for (let i = 0; i < 3; i++) { const S = new Bag(); S.add(M.screenT, face(rect(-0.31, 0.31, 0.14, 1.89), [], { u0: -0.31, su: 0.62, v0: 0.14, sv: 1.75 })); S.add(M.wood, box(-0.31, 0.31, 0.05, 0.2, -0.04, 0.04)); for (const e of [-0.24, 0.24]) S.add(M.wood, box(e - 0.03, e + 0.03, 0, 0.07, -0.22, 0.22)); place(B, S, 0, 6.6 + i * 0.68, -4.95); }
  // fans on long rods in the corner rooms
  for (const s of [-1, 1]) for (const z of [-7.6]) { const x = s * 5.75; B.add(M.white, new CylinderGeometry(0.012, 0.012, 0.6, 5).translate(x, 3.25, z)); B.add(M.white, new CylinderGeometry(0.09, 0.11, 0.12, 10).translate(x, 2.95, z)); for (let i = 0; i < 3; i++) B.add(M.white, box(-0.06, 0.06, -0.005, 0.005, 0.1, 0.62).rotateY(i * 2.094 + s).translate(x, 2.93, z)); }
  const G = new Group(); G.name = 'furnish'; G.add(B.group(false)); return G;
}
