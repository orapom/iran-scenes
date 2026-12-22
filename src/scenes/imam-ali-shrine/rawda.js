// The tomb chamber (rawda) from inside, under the gold dome (p02, d03, d08-d14; HAYD, TM p.95): a square 13 m across
// with an arched recess in the middle of each side; green onyx floor; a dado of green onyx slabs within raised mouldings;
// a broad cobalt band over it and round each recess with the verses read on the photos (verse-bands.js; the south wall's is on none and carries scrolls); above, walls
// of silvered glass that flash as one moves, with a cobalt shield in each recess and a medallion of small cobalt tiles
// on each corner wall; carved timber doors under a cornice of mirror muqarnas; squinches and a ring of small mirror vaults
// turn the square into the circle; a cobalt ring with yellow cartouches 11 m up; the drum with twelve pointed timber
// casements between blue and gold tile; the inner dome in blue and gold, closing at 23.5 m; the great chandelier under it
// and green glass ones before the corners; the grey-blue carpets of photo d11 round the zarih (zarih.js).
import { CanvasTexture, CircleGeometry, SRGBColorSpace, Group, Mesh, BufferGeometry, Float32BufferAttribute, LatheGeometry, Vector2, CylinderGeometry, MeshBasicMaterial, MeshStandardMaterial, DoubleSide, Object3D, InstancedMesh, SphereGeometry, Color, Vector3, TorusGeometry } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RAWDA, INNER, ZARIH } from './plan.js';
import { shared, chamberShade } from './context.js';
import { faceGeometry, boxGeometry, doorPts, meshesOf, ribbon, twisted } from './arcade.js';
import { archPts, nicheGeometry } from '../../lib/shrine/arch.js';
import { basis, indoor } from './riwaq.js';
import { chandelier } from './chandelier.js';
import { scallops, corniceLines } from '../../lib/shrine/scallops.js';
import { verseBands } from './verse-bands.js';
import { rib } from './mirror-ribs.js';

export const meta = {
  id: 'imam-ali-shrine/rawda', name: { fa: 'حرم مطهر', en: 'The tomb chamber (inside)' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 16.5, d: 16.5, h: 23.5 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-tomb-chamber', 'reference photos p02, d03, d08, d09, d10, d11, d13 (SOURCES.md)'],
  budget: { tris: 90000 },
};

// a flat strip `w` wide along a polyline in the plane z, its uv running along it (one sheet = `len` metres)
export function bandRibbon(pts, w, z, len = 1.6) {
  const P = [], U = []; let s = 0;
  const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]], [m, n] = [nrm[i], nrm[i + 1]], e = s + Math.hypot(b[0] - a[0], b[1] - a[1]), q = [[a[0], a[1], z, s, 0], [b[0], b[1], z, e, 0], [b[0] + n[0] * w, b[1] + n[1] * w, z, e, 1], [a[0] + m[0] * w, a[1] + m[1] * w, z, s, 1]];
    for (const k of [0, 1, 2, 0, 2, 3]) { P.push(q[k][0], q[k][1], q[k][2]); U.push(q[k][3] / len, q[k][4]); } s = e;
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}
const facets = (P) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g; };
const grid = (nu, nv, at) => { const P = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) P.push(...at((i + a) / nu, (j + b) / nv)); return facets(P); };

export function build(ctx) {
  const { M, S, I } = shared(ctx), root = new Group(); root.name = 'rawda';
  const h = RAWDA.half, k = h * Math.tan(Math.PI / 8), ax = RAWDA.axisW / 2, dep = RAWDA.recess, DADO = 2.3, BAND = 2.95, sp = 5.5, ap = 7.75, PW = 2.0, top = 9.3, ring = INNER.ring - 0.75;
  const acc = { mirror: [], muq: [], frame: [], cart: [], kite: [], soffit: [], spray: [], sprayD: [], medal: [], door: [], gold: [], onyx: [], band: [], wood: [], trim: [], floor: [], rug: [], blue: [], verse: [] }, V = verseBands(ctx).at, uvB = (x, y) => [x / 2.12, (y - DADO) / (BAND - DADO)];
  for (let s = 0; s < 4; s++) {
    const a = s * Math.PI / 2, n = [-Math.round(Math.cos(a)), -Math.round(Math.sin(a))], m = basis([n[1], -n[0]], n, [-n[0] * h, -n[1] * h]);
    const put = (key, g) => acc[key].push(g.applyMatrix4(m)), wall = ['east', null, 'west', 'north'][s];   // which wall carries which verse: tomb-texts.js
    // the wall round the recess, up to the octagon's top
    const arch = archPts(-ax, ax, 0, sp, ap, 24, PW);
    put('mirror', faceGeometry([[-h, 0], ...arch, [h, 0], [h, sp], [k, sp], [k, top], [-k, top], [-k, sp], [-h, sp]], [], 0));
    for (const t of [-1, 1]) put('mirror', faceGeometry([[Math.min(t * k, t * h), sp], [Math.min(t * k, t * h), top], [Math.max(t * k, t * h), top], [Math.max(t * k, t * h), sp]], [], -0.01));   // the corner's own walls, behind the fans
    for (const t of [-1, 1]) {
      const x0 = t < 0 ? -h : ax + 0.94, x1 = t < 0 ? -ax - 0.94 : h;
      put('onyx', boxGeometry(x0, x1, 0, DADO, 0, 0.05)); { const q = wall && V[wall + (t < 0 ? 'Left' : 'Right')]; put(q ? 'verse' : 'band', faceGeometry([[x0, DADO], [x1, DADO], [x1, BAND], [x0, BAND]], [], 0.05, q ? (x, y) => [q[0] + (q[2] - q[0]) * (x - x0) / (x1 - x0), q[1] + (q[3] - q[1]) * (y - DADO) / (BAND - DADO)] : uvB)); }
      put('frame', twisted([[0, 0.3], [0, 1], [0, 2], [0, BAND - 0.3]], 0.1, 0.5).toNonIndexed().translate(t * (ax + 0.98), 0, 0.08));
      put('frame', new LatheGeometry([[0.13, 0.12], [0.13, 0.17], [0.1, 0.2], [0.125, 0.25], [0.1, 0.31], [0.1, BAND - 0.33], [0.12, BAND - 0.29], [0.1, BAND - 0.25], [0.15, BAND - 0.12]].map(([r, y]) => new Vector2(r * (y > 0.31 && y < BAND - 0.33 ? 0.7 : 1), y)), 14).toNonIndexed().translate(t * (ax + 0.98), 0, 0.13)); for (const [y, r] of [[0.06, 0.15], [BAND - 0.06, 0.16]]) put('frame', boxGeometry(t * (ax + 0.98) - r, t * (ax + 0.98) + r, y - 0.06, y + 0.06, 0, 0.29));     // the twisted onyx colonnettes at the recess's edge (d08, d09)
      { const c = (x0 + x1) / 2, r = 1.2; put('medal', faceGeometry([[c - r, 4.45 - r], [c + r, 4.45 - r], [c + r, 4.45 + r], [c - r, 4.45 + r]], [], 0.03, (x, y) => [(x - c) / r / 2 + 0.5, (y - 4.45) / r / 2 + 0.5])); }
      // the mouldings of the dado: a tall frame round each length and long hexagons side by side within it (d08, d09)
      { const a = x0 + 0.1, b = x1 - 0.1, w = (b - a) / 2; put('frame', ribbon([[a, 0.18], [b, 0.18], [b, DADO - 0.12], [a, DADO - 0.12], [a, 0.18]], 0.07, 0.085)); for (let i = 0; i < 2; i++) for (const [y0, y1] of [[0.32, 1.15], [1.23, 2.0]]) { const l = a + i * w + 0.1, r = l + w - 0.2, m = (y0 + y1) / 2; put('frame', ribbon([[l + 0.28, y0], [r - 0.28, y0], [r, m], [r - 0.28, y1], [l + 0.28, y1], [l, m], [l + 0.28, y0]], 0.055, 0.08)); } }
      // the recess's side walls: onyx below
      put('onyx', boxGeometry(t < 0 ? -ax : ax - 0.05, t < 0 ? -ax + 0.05 : ax, 0, BAND, -dep, 0));
      put('onyx', boxGeometry(t < 0 ? -ax : 1.3, t < 0 ? -1.3 : ax, 0, BAND, -dep, -dep + 0.05));
    }
    { const b = bandRibbon(archPts(-ax - 0.02, ax + 0.02, 0, sp, ap + 0.02, 24, PW), 0.98, 0.04, wall ? 1 : 3.2); if (wall) { const uv = b.attributes.uv; let L = 0; for (let i = 0; i < uv.count; i++) L = Math.max(L, uv.getX(i)); for (let i = 0; i < uv.count; i += 6) { let c = 0; for (let j = 0; j < 6; j++) c += uv.getX(i + j) / 6; const q = V[wall + (c > L / 2 ? 'Arch0' : 'Arch1')]; for (let j = i; j < i + 6; j++) uv.setXY(j, q[0] + (q[2] - q[0]) * (uv.getX(j) - (c > L / 2 ? L / 2 : 0)) / (L / 2), q[1] + (q[3] - q[1]) * (0.004 + 0.992 * uv.getY(j))); } } put(wall ? 'verse' : 'band', b); }
    put('soffit', nicheGeometry({ w: ax * 2, spring: sp, apex: ap, d: dep, back: false, pow: PW, n: 24 }));
    // ribs of glass: outside the cobalt band, along the mouth of the recess, round the lunette, and up the octagon's edges
    put('muq', rib(archPts(-ax - 1.03, ax + 1.03, BAND + 0.02, sp, ap + 1.04, 20, PW).map(([x, y]) => [x, y, 0.03]))); put('muq', rib(archPts(-ax + 0.03, ax - 0.03, BAND, sp, ap - 0.02, 20, PW).map(([x, y]) => [x, y, 0.01]), 0.04));
    for (const [o, r] of [[0.1, 0.05], [0.52, 0.04]]) put('muq', rib(archPts(-ax + o, ax - o, 3.95, sp - o * 0.3, ap - o * 1.2, 16, PW).map(([x, y]) => [x, y, -dep + 0.03]), r));
    for (const t of [-1, 1]) { put('muq', rib([[t * k, sp + 2, 0.02], [t * k, top, 0.02]], 0.06)); put('muq', rib([[t * (h - 0.05), BAND + 0.05, 0.04], [t * (h - 0.05), sp, 0.04]], 0.05)); }
    // the back of the recess: a square-headed doorway, its two carved leaves folded back against the wall (d11), a cornice of
    // mirror muqarnas over it from wall to wall, and the cobalt cartouche in the bright lunette
    const D = [[-1.25, 0], [-1.25, 3.0], [1.25, 3.0], [1.25, 0]]; put('mirror', faceGeometry(arch.map((p) => [...p]), [D], -dep));
    for (const t of [-1, 1]) { const g = boxGeometry(t > 0 ? 1.27 : -2.45, t > 0 ? 2.45 : -1.27, 0.02, 2.98, -dep + 0.05, -dep + 0.12), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.abs(q.getX(i)) - 1.27) / 1.18, q.getY(i) / 3); put('door', g); }
    for (const t of [-1, 1]) put('wood', boxGeometry(t * 1.25 - 0.06, t * 1.25 + 0.06, 0, 3.06, -dep, -dep + 0.16)); put('wood', boxGeometry(-ax, ax, 3.0, 3.14, -dep, -dep + 0.17));
    put('muq', scallops({ ...corniceLines(-ax, ax, 3.14, 3.86, 0.42, 3), counts: [11, 12, 11], seg: 3, rim: 0.02, dark: 0.3, shade: 1.1 }).translate(0, 0, -dep + 0.02)); put('muq', boxGeometry(-ax, ax, 3.86, 3.92, -dep, -dep + 0.47)); { const g = acc.muq[acc.muq.length - 1]; g.setAttribute('color', new Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); }
    { // the shield of d11: horned at its upper corners, drawn in at the sides, pointed below
      let half = [[0, 0.4], [0.16, 0.44], [0.32, 0.33], [0.5, 0.36], [0.62, 0.46], [0.8, 0.4], [0.8, 0.24], [0.68, 0.14], [0.76, 0.02], [0.84, -0.14], [0.7, -0.24], [0.62, -0.2], [0.58, -0.38], [0.4, -0.46], [0.18, -0.4], [0, -0.52]].map(([x, y]) => [x * 1.2, 5.75 + y * 1.2]);
      for (let q = 0; q < 2; q++) half = half.flatMap((p, i) => { const n = half[i + 1]; return n ? [...(i ? [] : [p]), [p[0] * 0.75 + n[0] * 0.25, p[1] * 0.75 + n[1] * 0.25], [p[0] * 0.25 + n[0] * 0.75, p[1] * 0.25 + n[1] * 0.75]] : [p]; });
      const c = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; put('cart', faceGeometry(c, [], -dep + 0.05, (x, y) => [x / 1.4 + 0.5, (y - 5.75) / 1.4 + 0.5])); put('spray', ribbon([...c, c[0]].reverse(), 0.03, -dep + 0.06));
      // sprays of silver scrolls round the shield, cut in mirror and edged dark (d11)
      for (const t of [-1, 1]) for (const [x0, y0, r0, a0, w] of [[0.95, 5.5, 0.34, 2.4, 1.5], [1.35, 5.85, 0.26, 3.4, 1.4], [1.0, 6.25, 0.28, 3.9, 1.3], [0.45, 6.5, 0.24, 4.4, 1.2], [0.6, 5.05, 0.26, 1.6, 1.4], [1.6, 5.35, 0.2, 2.6, 1.3]]) { const S = Array.from({ length: 22 }, (_, i) => { const u = i / 21, a = a0 - u * w * 6.283 * 0.72, q = r0 * (1 - 0.8 * u); return [t * (x0 + 0.3 + Math.cos(a) * q), y0 + Math.sin(a) * q]; }); put('spray', ribbon(t < 0 ? [...S].reverse() : S, 0.04, -dep + 0.035)); put('sprayD', ribbon(t < 0 ? [...S].reverse() : S, 0.055, -dep + 0.025)); } }
    // the squinch over the corner: a half-vault from the arch on the octagon's side back to the corner
    const e = a + Math.PI / 4, nn = [-Math.cos(e), -Math.sin(e)], md = basis([nn[1], -nn[0]], nn, [-nn[0] * h, -nn[1] * h]), sq = archPts(-k, k, sp, sp + 0.02, ap + 0.2, 14).slice(1, -1), back = h * Math.SQRT2 - h, N = sq.length - 1;
    // a shell that rises out of the corner to the arch, cut in deep four-sided pyramids of large glass, with raised ribs that part it into
    // kites (d13)
    { const at = (u, v) => { const f = u * N, i = Math.min(N - 1, Math.floor(f)), x = sq[i][0] + (sq[i + 1][0] - sq[i][0]) * (f - i), y = sq[i][1] + (sq[i + 1][1] - sq[i][1]) * (f - i); return [x * v, sp + (y - sp) * Math.pow(v, 0.6), -back * (1 - v)]; }, P = [], nu = 14, nv = 7;
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const f = (a) => 0.06 + 0.94 * a, q = [at(i / nu, f(j / nv)), at((i + 1) / nu, f(j / nv)), at((i + 1) / nu, f((j + 1) / nv)), at(i / nu, f((j + 1) / nv))], c = at((i + 0.5) / nu, f((j + 0.5) / nv)), d = [-c[0], sp - 0.4 - c[1], 1.2 - c[2]], l = Math.hypot(...d), k2 = 0.3 * Math.hypot(q[0][0] - q[2][0], q[0][1] - q[2][1], q[0][2] - q[2][2]) / l, t = c.map((v, m) => v + d[m] * k2); for (let e = 0; e < 4; e++) P.push(...q[e], ...q[(e + 1) % 4], ...t); }
      acc.kite.push(facets(P).applyMatrix4(md)); for (const u of [0.25, 0.5, 0.75]) acc.muq.push(rib([0.1, 0.4, 0.7, 1].map((v) => { const p = at(u, v); return [p[0] * 0.97, p[1] - 0.07, p[2] + 0.05]; }), 0.045, 8).applyMatrix4(md)); acc.muq.push(rib(Array.from({ length: 9 }, (_, i) => { const p = at(i / 8, 0.55); return [p[0], p[1] - 0.05, p[2] + 0.05]; }), 0.045, 12).applyMatrix4(md)); }
    { const q = sq.filter(([x]) => Math.abs(x) < k - 0.22), y0 = q[0][1]; acc.mirror.push(faceGeometry([[-k, y0], ...q, [k, y0], [k, top], [-k, top]], [], 0).applyMatrix4(md)); }   // no thin sliver beside the fan: it would hang ragged over the cobalt band
    acc.muq.push(rib(sq.map(([x, y]) => [x, y, 0.02]), 0.06).applyMatrix4(md));
  }
  // from the octagon to the circle: sixteen small pointed vaults of mirror facets
  const oct = (t) => { const w = Math.PI / 4, u = ((t + w / 2) % w + w) % w - w / 2; return h / Math.cos(u); }, r0 = INNER.r;
  acc.gold.push(grid(128, 8, (u, v) => { const t = u * Math.PI * 2, c = Math.abs(Math.sin(t * 8)), f = v * v * (3 - 2 * v), r = oct(t) + (r0 - oct(t)) * f + 0.42 * c * Math.sin(Math.PI * Math.min(1, v * 1.25)) * (1 - v) - 0.1 * (1 - c) * Math.sin(Math.PI * v); return [Math.cos(t) * r, top + v * (ring - top), Math.sin(t) * r]; }));
  // a rib down each fold between the small vaults, so they read as kites (d13), and one round their foot
  { const at = (t, v) => { const f = v * v * (3 - 2 * v), r = oct(t) + (r0 - oct(t)) * f - 0.1 * Math.sin(Math.PI * v) - 0.03; return new Vector3(Math.cos(t) * r, top + v * (ring - top), Math.sin(t) * r); }; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; acc.muq.push(rib(Array.from({ length: 7 }, (_, j) => at(a, j / 6)), 0.065, 10)); for (const q of [-1, 1]) acc.muq.push(rib([at(a, 0.02), at(a + q * Math.PI / 24, 0.42), at(a + q * Math.PI / 16, 0.9)], 0.05, 8)); } }
  for (const [m, low] of [[I.onyxD, 0.42], [I.onyxL, 0.5], [M.tombBand, 0.5], [M.tombVerse, 0.5], [I.medallion, 0.5], [I.door, 0.55]]) chamberShade(m, low);   // darker below and in the corners (d11)
  const M1 = meshesOf(acc, { mirror: M.mirrorBlue, gold: M.mirrorTombFine, kite: M.mirrorTombLarge, soffit: M.mirrorTombLarge, onyx: I.onyxD, frame: I.onyxL, band: M.tombBand, verse: M.tombVerse, trim: M.goldIn, cart: M.tombShield, spray: M.silverIn, sprayD: I.sprayD, medal: I.medallion, door: I.door, wood: I.wood, muq: M.mirrorTombMuq }, { shadow: [], name: 'rawda' });
  root.add(...Object.values(M1)); for (const m of Object.values(M1)) if (m.material.side !== DoubleSide && /(gold|mirror|kite|soffit)$/.test(m.name)) m.material.side = DoubleSide;
  // ---- the ring, the drum and its windows, the inner dome
  const cyl = (y0, y1, r, mat, ru, rv = 1) => { const g = new CylinderGeometry(r, r, y1 - y0, 96, 1, true).translate(0, (y0 + y1) / 2, 0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv); const m = new Mesh(g, mat.clone()); m.material.side = 1; root.add(m); return m; };
  // the ring: the sura starts a little north of east and is read leftward, as d09 shows its verses 8 to 20 over the north-west corner
  { const L = [0, 1].map((q) => { const g = new CylinderGeometry(r0, r0, 0.85, 64, 1, true, 2.18 + q * Math.PI, Math.PI).translate(0, ring + 0.425, 0), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, 1 - uv.getX(i), (uv.getY(i) * 0.998 + 0.001 + (1 - q)) / 2); return g; }); root.add(new Mesh(mergeGeometries(L), M.tombRing)); }
  cyl(ring + 0.85, INNER.drumTop, r0 + 0.12, I.drum, 24); cyl(INNER.drumTop, INNER.drumTop + 0.5, r0, I.band, 26);
  { const l = new Mesh(new TorusGeometry(r0 - 0.05, 0.028, 5, 96).rotateX(Math.PI / 2).translate(0, ring - 0.05, 0), new MeshBasicMaterial({ color: new Color('#eef3ff').multiplyScalar(1.3), toneMapped: false })); l.userData.noCollide = true; root.add(l); }   // the line of white light under the ring (d13)
  const ledge = new Mesh(mergeGeometries([ring, ring + 0.85, INNER.drumTop, INNER.drumTop + 0.5].map((y) => new CylinderGeometry(r0 - 0.03, r0 - 0.03, 0.07, 96, 1, true).translate(0, y, 0))), M.goldIn.clone()); ledge.material.side = DoubleSide; root.add(ledge);
  const wins = [], frames = [], turq = [], panes = new MeshBasicMaterial({ color: '#a8743a' }), W = archPts(-0.62, 0.62, 0, 1.7, 2.65, 8, 1.7), o = new Object3D();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; o.position.set(Math.cos(a) * r0, INNER.ring + 0.62, Math.sin(a) * r0); o.rotation.y = -Math.PI / 2 - a; o.updateMatrix(); wins.push(faceGeometry(W, [], 0.05).applyMatrix4(o.matrix)); turq.push(ribbon(archPts(-0.76, 0.76, -0.05, 1.8, 2.78, 8), 0.14, 0.1).applyMatrix4(o.matrix), ribbon(archPts(-0.86, 0.86, -0.05, 1.85, 2.92, 8), 0.05, 0.11).applyMatrix4(o.matrix)); for (const g of [ribbon([...W, W[0]], 0.2, 0.09), ribbon([[0, 0], [0, 2.5]], 0.06, 0.08), ...[-0.31, 0.31].map((x) => ribbon([[x, 0], [x, 2.15]], 0.04, 0.08)), ...[0.45, 0.9, 1.35, 1.8].map((y) => ribbon([[-0.6, y], [0.6, y]], 0.04, 0.08)), boxGeometry(-0.72, 0.72, -0.42, -0.06, 0, 0.5), boxGeometry(-0.8, 0.8, -0.08, -0.02, 0, 0.58)]) frames.push(g.applyMatrix4(o.matrix)); }
  const paneMesh = new Mesh(mergeGeometries(wins), panes), frameMesh = new Mesh(mergeGeometries(frames), I.wood.clone());
  root.add(new Mesh(mergeGeometries(turq), new MeshStandardMaterial({ color: '#35a3b4', emissive: '#35a3b4', emissiveIntensity: 0.35, roughness: 0.3 })), paneMesh, frameMesh);
  // daylight in the casements by day; by night they are dark and the chandelier is the light
  { const day = panes.color.clone(), night = new Color('#0a0c14'), glow = frameMesh.material.emissiveIntensity; paneMesh.onBeforeRender = () => { const k = Math.min(1, Math.max(0, S.U.uLamp.value)); panes.color.copy(day).lerp(night, k); frameMesh.material.emissiveIntensity = glow * (1 - 0.7 * k); }; }
  const y0 = INNER.drumTop + 0.5, H = INNER.top - y0, prof = Array.from({ length: 25 }, (_, i) => { const t = i / 24; return new Vector2(Math.max(0.001, r0 * Math.pow(Math.cos(t * Math.PI / 2), 0.82) * (1 - 0.06 * t)), y0 + H * Math.sin(t * Math.PI / 2 * 0.98) / Math.sin(Math.PI / 2 * 0.98)); });
  const dg = new LatheGeometry(prof, 72), du = dg.attributes.uv; for (let i = 0; i < du.count; i++) du.setXY(i, du.getX(i) * 8, du.getY(i)); root.add(new Mesh(dg, I.dome));
  // ---- the floor and the carpets round the zarih
  const floor = new Mesh(boxGeometry(-h - dep, h + dep, -0.05, 0.004, -h - dep, h + dep), I.onyx); root.add(floor);
  // a line of red stone let into the green floor, a pace from the walls (d08, d09)
  { const q = h - 0.62, w = 0.06, L = []; for (const s of [-1, 1]) L.push(boxGeometry(-q, q, 0, 0.007, s * q - w, s * q + w), boxGeometry(s * q - w, s * q + w, 0, 0.0065, -q, q)); const r = new Mesh(mergeGeometries(L), new MeshStandardMaterial({ color: '#8a3a26', roughness: 0.15, emissive: '#8a3a26', emissiveIntensity: 0.3, envMap: S.env.room, envMapIntensity: 0.4 })); r.userData.noCollide = true; root.add(r); }
  const rugs = [], zx = ZARIH.x / 2 + 0.75, zz = ZARIH.z / 2 + 0.75; for (const s of [-1, 1]) { for (const x of [-4.2, 0, 4.2]) rugs.push([x, s * (zz + 1.45), 4.2, 3.3]); for (const z of [-1.7, 1.7]) rugs.push([s * (zx + 1.27), z, 2.7, 3.4]); }
  const rm = new Mesh(mergeGeometries(rugs.map(([x, z, w, d]) => { const g = boxGeometry(x - w / 2, x + w / 2, 0, 0.018, z - d / 2, z + d / 2), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) { const u = (p.getX(i) - x) / w + 0.5, v = (p.getZ(i) - z) / d + 0.5; w > d ? uv.setXY(i, v, u) : uv.setXY(i, u, v); } return g; })), I.rugBlue); rm.userData.noCollide = true; root.add(rm);
  // ---- the chandeliers
  const great = chandelier(M, 'great', INNER.top - 12.8); great.position.y = INNER.top - 0.1; great.children[0].scale.setScalar(0.84); root.add(great);   // solved from d11: its foot 6.4 m over the floor, 4.2 m across, its neck at 12.7 m
  for (let s = 0; s < 4; s++) { const e = s * Math.PI / 2 + Math.PI / 4, c = chandelier(M, 'green', 1.2); c.position.set(Math.cos(e) * 6.3, 8.9, Math.sin(e) * 6.3); root.add(c); }
  // green glass bosses among the mirror work of the squinches and over the arches (d09, d11, d13)
  { const at = []; for (let s = 0; s < 8; s++) { const e = s * Math.PI / 4, r = h / Math.cos(0) - 0.02; for (const [t, y] of [[0, 9.0], [-1.7, 8.9], [1.7, 8.9]]) at.push([Math.cos(e) * r - Math.sin(e) * t, y, Math.sin(e) * r + Math.cos(e) * t, e]); }
    const b = new InstancedMesh(new SphereGeometry(0.11, 10, 6).scale(0.5, 1.35, 1), new MeshStandardMaterial({ color: '#1f9a5a', emissive: '#1fae62', emissiveIntensity: 0.8, roughness: 0.1 }), at.length); at.forEach(([x, y, z, e], i) => { o.position.set(x, y, z); o.rotation.set(0, -e, 0); o.updateMatrix(); b.setMatrixAt(i, o.matrix); }); b.userData.noCollide = true; root.add(b); }
  // the two clocks on the corner walls (d13): white dials in a blue ring; which corner they hang in is not known (grade D)
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128); for (const [r, col] of [[126, '#2b3f98'], [112, '#eef0f4'], [78, '#2b3f98'], [74, '#eef0f4']]) { g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); } g.fillStyle = '#2b3f98'; g.font = 'bold 24px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i < 13; i++) { const a = i / 12 * 6.2832; g.fillText(String(i), Math.sin(a) * 94, -Math.cos(a) * 94); } g.strokeStyle = '#1c2450'; g.lineCap = 'round'; for (const [a, l, w] of [[5.6, 44, 8], [1.05, 66, 5]]) { g.lineWidth = w; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * l, -Math.cos(a) * l); g.stroke(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; const G = [[-h + 0.06, 3.36, -h + 0.46, Math.PI / 2], [-h + 0.46, 3.36, -h + 0.06, 0]].map(([x, y, z, r]) => new CircleGeometry(0.3, 32).rotateY(r).translate(x, y, z)), q = new Mesh(mergeGeometries(G), new MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.3 })); q.name = 'rawda-clocks'; q.userData.noCollide = true; root.add(q); }
  // small shaded lamps on brackets either side of each recess (d08, d09)
  { const at = []; for (let q = 0; q < 4; q++) for (const t of [-1, 1]) { const a = q * Math.PI / 2, n = [-Math.round(Math.cos(a)), -Math.round(Math.sin(a))], x = t * (ax + 1.35); at.push([n[1] * x - n[0] * (h - 0.28), 3.35, -n[0] * x - n[1] * (h - 0.28), Math.atan2(n[0], n[1])]); }
    const put = (geo, mat) => { const b = new InstancedMesh(geo, mat, at.length); at.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.set(0, r, 0); o.updateMatrix(); b.setMatrixAt(i, o.matrix); }); b.userData.noCollide = true; root.add(b); };
    put(mergeGeometries([new CylinderGeometry(0.012, 0.012, 0.28, 6).rotateX(Math.PI / 2).translate(0, -0.12, -0.14), new CylinderGeometry(0.02, 0.035, 0.14, 8).translate(0, -0.06, 0)]), M.goldIn); put(new CylinderGeometry(0.06, 0.13, 0.2, 14, 1, true).translate(0, 0.1, 0), new MeshBasicMaterial({ color: '#ffe3ac', toneMapped: false, side: DoubleSide })); }
  // the screens that part the men's side from the women's west of the zarih (d11): three white panes in steel frames
  { const f = [], w = []; for (let i = 0; i < 3; i++) { const x = -6.35 + i * 0.82; w.push(boxGeometry(x + 0.05, x + 0.75, 0.35, 1.55, -0.012, 0.012)); f.push(boxGeometry(x, x + 0.05, 0, 1.62, -0.025, 0.025), boxGeometry(x + 0.75, x + 0.8, 0, 1.62, -0.025, 0.025), boxGeometry(x, x + 0.8, 1.55, 1.62, -0.025, 0.025), boxGeometry(x, x + 0.8, 0.28, 0.35, -0.025, 0.025)); } root.add(new Mesh(mergeGeometries(w), I.white), new Mesh(mergeGeometries(f), M.silver)); }
  root.traverse((x) => { if (x.isMesh && x.material !== M.silver && x !== rm) indoor(x.material); });   // no sun in here: the drum's windows only glow
  root.userData.floors = [floor];
  return root;
}
