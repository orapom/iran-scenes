// One of the two gold minarets either side of the gold iwan (HAYD p.3, TM p.91, p01, b10, e20, e21, a01, n12): a round
// shaft 2.7 m across, very slightly tapering, on an eight-sided marble foot, gilded in small plates laid as a net; at
// 17 m a band of blue enamel (verses of Surat al-Jumu'a in gold: the exact text is not confirmed, so the band carries
// scrolls and no letters); three tiers of gilded muqarnas and a plain gold ring; the gallery (e20): twelve pierced girih
// panels, slim posts with cusped arches under a flat eave with a fringe, horn loudspeakers, lamps (lit green by night); a gilded shaft 2.1 m across, a ribbed melon cap and a finial,
// 29.7 m to its top. Built about its own axis at the origin, y from the courtyard floor; front.js places the two.
import { Group, Mesh, LatheGeometry, CylinderGeometry, Vector2, MeshStandardMaterial, Color, MeshBasicMaterial, InstancedMesh, Object3D, BufferGeometry, Float32BufferAttribute, BackSide, ConeGeometry, BoxGeometry, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { archPts } from '../../lib/shrine/arch.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih } from '../../lib/shrine/ornament.js';

export const meta = {
  id: 'imam-ali-shrine/minaret', name: { fa: 'منارهٔ طلا', en: 'Gold minaret' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 4.3, d: 4.3, h: 29.7 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#minarets', 'reference photos p01, b10, e20, e21, a01, n12 (SOURCES.md)'],
  budget: { tris: 30000 },
};

const lathe = (pts, seg = 48) => new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg);
// uv of a lathe in sheets of plates: `u` sheets round, `v` metres a sheet high
const plates = (geo, u, v) => { const uv = geo.attributes.uv, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * u, p.getY(i) / v); return geo; };

// a tier of muqarnas in flat plates (e20): n inverted triangles leaning out from r0 at y0 to r1, and over them an
// upright band of small square plates broken at every cell
function muqTier(r0, r1, y0, y1, n, shift) {
  const P = [], ym = y0 + (y1 - y0) * 0.58, at = (i, r, y) => { const a = (i + shift) / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, tri = (...p) => P.push(...p.flat()), rb = r1 * 0.965;
  for (let i = 0; i < n; i++) {
    const A = at(i, rb, ym), B = at(i + 1, rb, ym), M = at(i + 0.5, r1 * 1.01, ym), C = at(i + 0.5, r0, y0), D = at(i + 1.5, r0, y0), E = at(i + 1, r0 + (r1 - r0) * 0.25, y0 + (ym - y0) * 0.3);
    tri(A, M, C); tri(M, B, C); tri(C, B, E); tri(E, B, D); tri(C, E, D);
    const A1 = at(i, rb, y1), B1 = at(i + 1, rb, y1), M1 = at(i + 0.5, r1 * 1.01, y1); tri(A, A1, M1); tri(A, M1, M); tri(M, M1, B1); tri(M, B1, B); tri(A1, at(i, r0, y1), M1); tri(M1, at(i + 1, r0, y1), B1);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
// the enamel band (e20): two rows of gold scrolls on dark blue parted by a fine line, a guard of gold knots at each edge
// (Surat al-Jumu'a in reality: not confirmed word for word, so no letters). One sheet goes twice round.
function bandTexture() {
  const P = tilePainter({ W: 1024, H: 328, w: 4.27, h: 1.35 }), o = { ground: '#2b5596', line: '#f0c566', line2: '#8f9a78', cols: ['#dfb65c', '#e8d29a', '#dfb65c'], heart: '#1f4584', grid: false };
  arab(P, P.rect(0, 0, 4.27, 1.35), { ...o, rep: 0.14, weight: 1.6 }); for (const [a, b] of [[0.17, 0.66], [0.7, 1.18]]) arab(P, P.rect(0, a, 4.27, b), { ...o, rep: 0.427, weight: 1.7 });
  for (const y of [0, 0.15, 0.66, 1.17, 1.32]) P.fill(P.rect(0, y, 4.27, y + 0.03), '#dfb65c'); const t = P.texture(); t.wrapS = 1000; t.repeat.set(2, 1); return t;
}
// the gallery's pierced panels (e20): one sheet of three: a square of girih round a star in a frame, dark blue behind gold
function parapetTexture() {
  const P = tilePainter({ W: 768, H: 256, w: 3, h: 1 }), g = P.g; P.fill(P.rect(0, 0, 3, 1), '#e2b659');
  for (let i = 0; i < 3; i++) { girih(P, P.rect(i + 0.07, 0.07, i + 0.93, 0.93), { ground: '#2f5488', line: '#e6bd62', star: null, rep: 0.143, w: 0.03 }); P.fill(P.rect(i + 0.2, 0.2, i + 0.8, 0.8), '#e2b659'); girih(P, P.rect(i + 0.23, 0.23, i + 0.77, 0.77), { ground: '#2f5488', line: '#e6bd62', star: null, rep: 0.27, w: 0.035 });
    g.fillStyle = '#e8c06a'; g.strokeStyle = '#2f3b62'; g.lineWidth = 5; g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.2832, r = (k % 2 ? 0.15 : 0.23) * 256; g.lineTo((i + 0.5) * 256 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); g.stroke(); g.fillStyle = '#33406a'; g.beginPath(); g.arc((i + 0.5) * 256, 128, 17, 0, 7); g.fill(); }
  const t = P.texture(); t.wrapS = 1000; t.repeat.set(4, 1); return t;
}
const SHARE = new WeakMap();

export function build(ctx) {
  const { M, U } = shared(ctx), Q = MINARET, [b0, b1] = Q.band;
  const g = new Group(); g.name = 'minaret';
  let H = SHARE.get(ctx);
  if (!H) { const enam = (t) => new MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.05, emissive: '#ffcf8a', emissiveMap: t, emissiveIntensity: 0 }); H = { band: enam(bandTexture()), glow: new MeshBasicMaterial({ color: '#1c150c', side: BackSide }), panel: enam(parapetTexture()), horn: new MeshStandardMaterial({ color: '#8a7346', metalness: 0.7, roughness: 0.35, side: DoubleSide }), box: new MeshStandardMaterial({ color: '#33322f', roughness: 0.6 }), fit: new MeshBasicMaterial({ color: '#77736a', toneMapped: false }) }; SHARE.set(ctx, H); }
  const add = (geo, mat, cast) => { const m = new Mesh(geo, mat); m.castShadow = !!cast; m.receiveShadow = true; g.add(m); return m; };
  // the marble foot, eight-sided, and the shaft
  add(mergeGeometries([new CylinderGeometry(1.72, 1.8, Q.foot - 1.15, 8), new CylinderGeometry(1.85, 1.9, 0.18, 8).translate(0, -(Q.foot - 1.15) / 2, 0), new CylinderGeometry(1.55, 1.76, 0.18, 8).translate(0, (Q.foot - 1.15) / 2, 0)]).translate(0, 1 + (Q.foot - 1.0) / 2, 0), M.greenStone, true);
  add(plates(lathe([[Q.r + 0.08, Q.foot], [Q.r + 0.02, Q.foot + 0.3], [Q.r, Q.foot + 0.5], [Q.r - 0.06, b0]], 56), 2, 4.2), M.goldShaft, true);
  const band = add(lathe([[Q.r, b0], [Q.r, b1]], 56), H.band); { const uv = band.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 1.0); }
  for (const y of [b0, b1]) add(lathe([[Q.r, y - 0.05], [Q.r + 0.07, y - 0.03], [Q.r + 0.07, y + 0.03], [Q.r, y + 0.05]], 56), M.goldTrim);
  // three tiers of muqarnas out to a plain gold ring, over it the parapet of twelve pierced panels between posts (e20)
  const h = (Q.corbel - b1 - 0.05) / 3, R = [Q.r + 0.02, Q.r + 0.16, Q.r + 0.36, Q.rGal - 0.06], yp = Q.corbel + 0.55, N = 12;
  add(mergeGeometries([0, 1, 2].map((k) => muqTier(R[k] - (k ? 0.05 : 0), R[k + 1], b1 + 0.05 + k * h, b1 + 0.05 + (k + 1) * h, 24, k % 2 ? 0.5 : 0))), M.goldTrim, true);
  add(plates(lathe([[Q.rGal - 0.08, Q.corbel], [Q.rGal + 0.05, Q.corbel + 0.03], [Q.rGal + 0.05, Q.corbel + 0.4], [Q.rGal + 0.09, Q.corbel + 0.44], [Q.rGal + 0.09, Q.corbel + 0.5], [Q.rGal, yp]], 48), 3, 4.2), M.goldTrim, true);
  add(new CylinderGeometry(Q.rGal, Q.rGal, Q.panel - yp, 48, 1, true).translate(0, (Q.panel + yp) / 2, 0), H.panel, true);
  add(lathe([[Q.rGal, Q.panel - 0.03], [Q.rGal + 0.06, Q.panel - 0.02], [Q.rGal + 0.06, Q.panel + 0.04], [Q.rGal - 0.16, Q.panel + 0.04], [Q.rGal - 0.16, Q.corbel + 0.5]], 48), M.goldTrim);
  const ds = new Object3D(), inst = (geo, mat, list) => { const m = new InstancedMesh(geo, mat, list.length); list.forEach(([a, r, y, rx = 0], i) => { ds.position.set(Math.cos(a) * r, y, Math.sin(a) * r); ds.rotation.set(rx, Math.PI / 2 - a, 0, 'YXZ'); ds.updateMatrix(); m.setMatrixAt(i, ds.matrix); }); g.add(m); return m; }, around = (n, f, o = 0) => Array.from({ length: n }, (_, i) => f((i + o) / n * Math.PI * 2));
  inst(new CylinderGeometry(0.035, 0.035, Q.panel - yp + 0.02, 6), M.goldTrim, around(N, (a) => [a, Q.rGal + 0.02, (yp + Q.panel) / 2]));
  inst(mergeGeometries([new CylinderGeometry(0.045, 0.05, Q.open - Q.panel, 8), new CylinderGeometry(0.075, 0.05, 0.1, 8).translate(0, (Q.open - Q.panel) * 0.12, 0), new CylinderGeometry(0.07, 0.075, 0.08, 8).translate(0, -(Q.open - Q.panel) / 2 + 0.06, 0)]), M.goldTrim, around(N, (a) => [a, Q.rGal - 0.06, (Q.panel + Q.open) / 2]));
  // the cusped heads of the openings; the flat eave, its fringe of pendants; horn loudspeakers in every other opening and
  // floodlights standing on the eave (e20)
  add(archHeads(Q.rGal - 0.05, Q.panel, Q.open, N), M.goldTrim);
  add(lathe([[Q.rGal - 0.1, Q.open], [Q.rGal + 0.2, Q.open + 0.1], [Q.rGal + 0.2, Q.open + 0.32], [Q.rGal + 0.12, Q.flange], [Q.rUp, Q.flange + 0.03]], 48), M.goldTrim, true);
  { const blue = inst(new ConeGeometry(0.06, 0.17, 4).rotateX(Math.PI), H.band, around(72, (a) => [a, Q.rGal + 0.2, Q.open + 0.03])); blue.castShadow = false; }
  inst(new ConeGeometry(0.045, 0.12, 4), M.goldTrim, around(72, (a) => [a, Q.rGal + 0.17, Q.flange + 0.03]));
  inst(new LatheGeometry([[0.03, -0.24], [0.05, -0.1], [0.1, 0.05], [0.2, 0.16]].map(([r, y]) => new Vector2(r, y)), 14).rotateX(Math.PI / 2), H.horn, around(N, (a) => [a, Q.rGal + 0.02, Q.panel + 0.5], 0.5));
  { const F = around(6, (a) => [a, Q.rGal - 0.05, Q.flange + 0.2, -0.5], 0.3); inst(new BoxGeometry(0.34, 0.2, 0.12), H.box, F); inst(new BoxGeometry(0.28, 0.14, 0.13).translate(0, 0, -0.004), H.fit, F.map(([a, r, y, x]) => [a, r - 0.002, y, x])); }
  add(new CylinderGeometry(Q.rGal - 0.3, Q.rGal - 0.3, Q.open - Q.panel + 0.1, 24, 1, true).translate(0, (Q.panel + Q.open) / 2, 0), H.glow);
  add(new CylinderGeometry(0.7, 0.7, Q.open - Q.panel + 0.2, 16).translate(0, (Q.panel + Q.open) / 2, 0), M.goldTrim);
  // the upper shaft, the ribbed cap (22 ribs) and the finial
  add(plates(lathe([[Q.rUp + 0.05, Q.flange], [Q.rUp, Q.flange + 0.15], [Q.rUp - 0.02, Q.upper - 0.1], [Q.rUp + 0.05, Q.upper]], 48), 1.5, 4.2), M.goldShaft, true);
  const ch = Q.cap - Q.upper, cap = lathe([[1.08, 0], [1.2, 0.12], [1.24, 0.35], [1.17, 0.68], [0.98, 1.02], [0.68, 1.36], [0.36, 1.64], [0.14, 1.85], [0.06, 2.0]].map(([r, y]) => [r, Q.upper + y / 2 * ch]), 176);
  { const p = cap.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 - 0.075 * Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 11)), 6); p.setX(i, x * k); p.setZ(i, z * k); } cap.computeVertexNormals(); }
  add(cap, M.goldTrim, true);
  add(lathe([[0.05, Q.cap - 0.05], [0.2, Q.cap + 0.05], [0.24, Q.cap + 0.17], [0.07, Q.cap + 0.32], [0.05, Q.cap + 0.5], [0.15, Q.cap + 0.62], [0.05, Q.cap + 0.76], [0.03, Q.top - 0.3], [0.001, Q.top]], 14), M.goldTrim);
  { const l = new Mesh(new CylinderGeometry(0.07, 0.07, 0.16, 8).translate(0, Q.top + 0.06, 0), H.fit); g.add(l); }   // the lamp at its tip (a08, n13)
  const warm = new Color('#ffe7b8'), night = new Color('#38ff78'), day = new Color('#1c150c');
  g.userData.applyColors = () => { const k = U.uLamp.value; H.glow.color.copy(day).lerp(night, k); H.band.emissiveIntensity = H.panel.emissiveIntensity = 0.32 * k; H.fit.color.set('#77736a').lerp(warm, k).multiplyScalar(1 + 1.5 * k); };
  return g;
}

// the plate over the gallery's openings, cut into n pointed arches, on a cylinder of radius r
export function archHeads(r, y0, y1, n) {
  const P = [], K = 14, hw = Math.PI * r / n - 0.04, top = y1 + 0.05, spring = y0 + (y1 - y0) * 0.45, apex = y1 - 0.12, pts = archPts(-hw, hw, y0, spring, apex, K).slice(1, -1);
  for (let c = 0; c < n; c++) { const a0 = (c + 0.5) / n * Math.PI * 2, at = (x, y) => [Math.cos(a0 + x / r) * r, y, Math.sin(a0 + x / r) * r]; for (let i = 0; i < pts.length - 1; i++) { const cus = (k, y) => y - 0.07 * Math.abs(Math.sin(k / (pts.length - 1) * Math.PI * 4)) * (k > 1 && k < pts.length - 2 ? 1 : 0), [xa, y0a] = pts[i], [xb, y0b] = pts[i + 1], ya = cus(i, y0a), yb = cus(i + 1, y0b); P.push(...at(xa, ya), ...at(xa, top), ...at(xb, top), ...at(xa, ya), ...at(xb, top), ...at(xb, yb)); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
