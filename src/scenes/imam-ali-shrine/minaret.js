// One of the two gold minarets either side of the gold iwan (HAYD p.3, TM p.91, p01, b10, e20, e21, a01, n12): a round
// shaft 2.7 m across, very slightly tapering, on an eight-sided marble foot, gilded in small plates laid as a net; at
// 17 m a band of blue enamel with Quran 62:9 in gold (e15); three tiers of gilded muqarnas and a plain gold ring; the gallery (e20): twelve pierced girih
// panels, slim posts with cusped arches under a flat eave with a fringe, horn loudspeakers, lamps (lit green by night); a gilded shaft 2.1 m across, a ribbed melon cap and a finial,
// 29.7 m to its top. Built about its own axis at the origin, y from the courtyard floor; front.js places the two.
import { Group, Mesh, LatheGeometry, CylinderGeometry, Vector2, MeshStandardMaterial, Color, MeshBasicMaterial, InstancedMesh, Object3D, BufferGeometry, Float32BufferAttribute, BackSide, ConeGeometry, BoxGeometry, DoubleSide } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { archPts } from '../../lib/shrine/arch.js';
import { tilePainter } from '../../lib/shrine/tiles.js';
import { arab, girih } from '../../lib/shrine/ornament.js';
import { script } from '../../lib/shrine/naskh.js';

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

// a tier of muqarnas in flat plates (e15, e20): from n feet on the ring r0 a fan of ribs flares up and out to r1, with a dark pointed
// hollow between every two; over them stands an upright band of plates, two to a cell and set in a zigzag, so one takes the
// light and the next the shade
function muqTier(r0, r1, y0, y1, n, shift) {
  const P = [], C = [], K = 5, ym = y0 + (y1 - y0) * 0.52, at = (i, r, y) => { const a = (i + shift) / n * Math.PI * 2; return [Math.cos(a) * r, y, Math.sin(a) * r]; }, quad = (a, b, c, d, k0, k1 = k0) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); for (const k of [k0, k0, k1, k0, k1, k1]) C.push(k, k, k); };
  for (let i = 0; i < n; i++) {
    const row = (t) => { const w = 0.04 + 0.46 * Math.pow(t, 1.7), r = r0 + (r1 - r0) * (0.25 * t + 0.75 * t * t), y = y0 + (ym - y0) * t; return [w, r, y]; };
    for (let k = 0; k < K; k++) { const [w0, ra, ya] = row(k / K), [w1, rb, yb] = row((k + 1) / K), in0 = r0 - 0.015 + (ra - r0) * 0.25, in1 = r0 - 0.015 + (rb - r0) * 0.25;
      quad(at(i - w0, ra, ya), at(i, ra + 0.012, ya), at(i, rb + 0.012, yb), at(i - w1, rb, yb), 0.75, 0.95); quad(at(i, ra + 0.012, ya), at(i + w0, ra, ya), at(i + w1, rb, yb), at(i, rb + 0.012, yb), 0.6, 0.85);
      quad(at(i + w0, ra, ya), at(i + 0.5, in0, ya), at(i + 0.5, in1, yb), at(i + w1, rb, yb), 0.4, 0.18); quad(at(i + 0.5, in0, ya), at(i + 1 - w0, ra, ya), at(i + 1 - w1, rb, yb), at(i + 0.5, in1, yb), 0.32, 0.12); }
    const z = 0.022, lo = ym, hi = y1; quad(at(i, r1 + z, lo), at(i + 0.5, r1 - z, lo), at(i + 0.5, r1 - z, hi), at(i, r1 + z, hi), 1); quad(at(i + 0.5, r1 - z, lo), at(i + 1, r1 + z, lo), at(i + 1, r1 + z, hi), at(i + 0.5, r1 - z, hi), 0.86);
    quad(at(i, r1 + z, hi), at(i + 1, r1 + z, hi), at(i + 1, r0, hi + 0.004), at(i, r0, hi + 0.004), 0.8);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
// the enamel band (e15, e20): cobalt with fine gold scrolls, a guard of gold knots at each edge, and on it in gold, in two rows, the
// verse of the call to Friday prayer, Quran 62:9, read on e15 (NOTES.md#inscriptions; the shaping of the letters is ours: a
// naskh for the real thuluth, and the verse once round). The sheet goes once round.
export const VERSE = ['يَا أَيُّهَا الَّذِينَ آمَنُوا إِذَا نُودِيَ لِلصَّلَاةِ مِنْ يَوْمِ الْجُمُعَةِ', 'فَاسْعَوْا إِلَىٰ ذِكْرِ اللَّهِ وَذَرُوا الْبَيْعَ ذَٰلِكُمْ خَيْرٌ لَكُمْ إِنْ كُنْتُمْ تَعْلَمُونَ'];
function bandTexture() {
  const phone = Math.min(innerWidth, innerHeight) < 600, L = 8.54, P = tilePainter({ W: phone ? 2048 : 4096, H: phone ? 324 : 648, w: L, h: 1.35 }), o = { ground: '#22489a', line: '#8d8560', line2: '#3d63b0', cols: ['#b89a58', '#c4aa70', '#b89a58'], heart: '#1c3d84', grid: false }, GOLD = '#f2cf7c';
  arab(P, P.rect(0, 0, L, 1.35), { ...o, ground: '#1f3f8c', line: GOLD, cols: [GOLD, GOLD, GOLD], rep: 0.142, weight: 1.6 }); arab(P, P.rect(0, 0.18, L, 1.17), { ...o, rep: 0.42, weight: 0.4 });
  VERSE.forEach((t, k) => script(P.g, t.replace(/[\u064B-\u0650\u0652\u0670]/g, ''), P.X(0.12), P.Y(1.15 - k * 0.49), P.X(L - 0.24), P.Y(0) - P.Y(0.44), { fill: GOLD, stroke: GOLD, width: 2, stretch: 2.2 }));
  for (const y of [0, 0.15, 0.66, 1.17, 1.32]) P.fill(P.rect(0, y, L, y + 0.03), GOLD); const t = P.texture(); t.wrapS = 1000; t.anisotropy = 16; return t;
}
// the gallery's pierced panels (e20): one sheet of three: a square of girih round a star in a frame, dark blue behind gold
function parapetTexture() {
  const P = tilePainter({ W: 768, H: 256, w: 3, h: 1 }), g = P.g; P.fill(P.rect(0, 0, 3, 1), '#e2b659');
  for (let i = 0; i < 3; i++) { girih(P, P.rect(i + 0.07, 0.07, i + 0.93, 0.93), { ground: '#24469a', line: '#e6bd62', star: null, rep: 0.143, w: 0.045 }); P.fill(P.rect(i + 0.2, 0.2, i + 0.8, 0.8), '#e2b659'); girih(P, P.rect(i + 0.23, 0.23, i + 0.77, 0.77), { ground: '#24469a', line: '#e6bd62', star: null, rep: 0.27, w: 0.05 });
    g.fillStyle = '#e8c06a'; g.strokeStyle = '#2f3b62'; g.lineWidth = 5; g.beginPath(); for (let k = 0; k <= 24; k++) { const a = k / 24 * 6.2832, r = (k % 2 ? 0.15 : 0.23) * 256; g.lineTo((i + 0.5) * 256 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.fill(); g.stroke(); g.fillStyle = '#33406a'; g.beginPath(); g.arc((i + 0.5) * 256, 128, 17, 0, 7); g.fill(); }
  const t = P.texture(); t.wrapS = 1000; t.repeat.set(4, 1); return t;
}
const SHARE = new WeakMap();

export function build(ctx) {
  const { M, U } = shared(ctx), Q = MINARET, [b0, b1] = Q.band;
  const g = new Group(); g.name = 'minaret';
  let H = SHARE.get(ctx);
  if (!H) { const enam = (t) => new MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.05, emissive: '#ffeed2', emissiveMap: t, emissiveIntensity: 0 }); H = { band: enam(bandTexture()), glow: new MeshBasicMaterial({ color: '#1c150c', side: BackSide }), panel: enam(parapetTexture()), horn: new MeshStandardMaterial({ color: '#8a7346', metalness: 0.7, roughness: 0.35, side: DoubleSide }), box: new MeshStandardMaterial({ color: '#33322f', roughness: 0.6 }), fit: new MeshBasicMaterial({ color: '#77736a', toneMapped: false }) }; SHARE.set(ctx, H); }
  const add = (geo, mat, cast) => { const m = new Mesh(geo, mat); m.castShadow = !!cast; m.receiveShadow = true; g.add(m); return m; };
  // the marble foot, eight-sided, and the shaft
  add(mergeGeometries([new CylinderGeometry(1.72, 1.8, Q.foot - 1.15, 8), new CylinderGeometry(1.85, 1.9, 0.18, 8).translate(0, -(Q.foot - 1.15) / 2, 0), new CylinderGeometry(1.55, 1.76, 0.18, 8).translate(0, (Q.foot - 1.15) / 2, 0)]).translate(0, 1 + (Q.foot - 1.0) / 2, 0), M.greenStone, true);
  add(plates(lathe([[Q.r + 0.08, Q.foot], [Q.r + 0.02, Q.foot + 0.3], [Q.r, Q.foot + 0.5], [Q.r - 0.06, b0]], 56), 2, 4.2), M.goldShaft, true);
  const band = add(lathe([[Q.r, b0], [Q.r, b1]], 56), H.band); { const uv = band.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 1.0); }
  for (const y of [b0, b1]) add(lathe([[Q.r, y - 0.05], [Q.r + 0.07, y - 0.03], [Q.r + 0.07, y + 0.03], [Q.r, y + 0.05]], 56), M.goldTrim);
  // three tiers of muqarnas out to a plain gold ring, over it the parapet of twelve pierced panels between posts (e20)
  const h = (Q.corbel - b1 - 0.22) / 3, R = [Q.r + 0.02, Q.r + 0.17, Q.r + 0.37, Q.rGal - 0.05], yp = Q.corbel + 0.55, N = 12;
  add(mergeGeometries([0, 1, 2].map((k) => muqTier(R[k], R[k + 1], b1 + 0.22 + k * h, b1 + 0.22 + (k + 1) * h, 24, k % 2 ? 0.5 : 0))), M.goldHood, true); add(lathe([[Q.r + 0.02, b1 + 0.05], [Q.r + 0.02, b1 + 0.22]], 48), M.goldTrim);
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
  g.userData.applyColors = () => { const k = U.uLamp.value; H.glow.color.copy(day).lerp(night, k); H.band.emissiveIntensity = 0.6 * k; H.panel.emissiveIntensity = 0.4 * k; H.fit.color.set('#77736a').lerp(warm, k).multiplyScalar(1 + 1.5 * k); };
  return g;
}

// the plate over the gallery's openings, cut into n pointed arches, on a cylinder of radius r
export function archHeads(r, y0, y1, n) {
  const P = [], K = 14, hw = Math.PI * r / n - 0.04, top = y1 + 0.05, spring = y0 + (y1 - y0) * 0.45, apex = y1 - 0.12, pts = archPts(-hw, hw, y0, spring, apex, K).slice(1, -1);
  for (let c = 0; c < n; c++) { const a0 = (c + 0.5) / n * Math.PI * 2, at = (x, y) => [Math.cos(a0 + x / r) * r, y, Math.sin(a0 + x / r) * r]; for (let i = 0; i < pts.length - 1; i++) { const cus = (k, y) => y - 0.07 * Math.abs(Math.sin(k / (pts.length - 1) * Math.PI * 4)) * (k > 1 && k < pts.length - 2 ? 1 : 0), [xa, y0a] = pts[i], [xb, y0b] = pts[i + 1], ya = cus(i, y0a), yb = cus(i + 1, y0b); P.push(...at(xa, ya), ...at(xa, top), ...at(xb, top), ...at(xa, ya), ...at(xb, top), ...at(xb, yb)); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
