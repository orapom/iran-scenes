// One of the two gold minarets either side of the gold iwan (HAYD p.3, TM p.91, p01, b10, e20, e21, a01, n12): a round
// shaft 2.7 m across, very slightly tapering, on an eight-sided marble foot, gilded in small plates laid as a net; at
// 17 m a band of blue enamel (verses of Surat al-Jumu'a in gold: the exact text is not confirmed, so the band carries
// scrolls and no letters); three tiers of gilded muqarnas; the gallery: a panelled parapet, then open arches under a
// flat rim with a pierced crest (lit green by night); a gilded shaft 2.1 m across, a ribbed melon cap and a finial,
// 29.7 m to its top. Built about its own axis at the origin, y from the courtyard floor; front.js places the two.
import { Group, Mesh, LatheGeometry, CylinderGeometry, Vector2, MeshStandardMaterial, Color, MeshBasicMaterial, InstancedMesh, Object3D, BufferGeometry, Float32BufferAttribute, BackSide, ConeGeometry, CanvasTexture, SRGBColorSpace } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MINARET } from './plan.js';
import { shared } from './context.js';
import { archPts } from '../../lib/shrine/arch.js';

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

// a ring of muqarnas cells: n pointed scoops round, from radius r0 at y0 out to r1 at y1, each scoop bitten back
function muqRing(r0, r1, y0, y1, n, shift) {
  const P = [], seg = 8, lev = 4, at = (i, j) => {
    const u = i / seg, a = (Math.floor(0) + u) * 1, t = j / lev, bump = Math.sin(u * Math.PI);   // bump: 1 in the middle of the cell
    const lip = 1 - Math.pow(Math.abs(u * 2 - 1), 1.6);                                        // the scoop's pointed head
    const y = y0 + (y1 - y0) * t, r = r0 + (r1 - r0) * Math.pow(t, 0.8) - bump * 0.16 * (r1 - r0 + 0.35) * (1 - Math.pow(t, 3) * lip);
    return [a, r, y];
  };
  for (let c = 0; c < n; c++) for (let i = 0; i < seg; i++) for (let j = 0; j < lev; j++) for (const [p, q] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) { const [a, r, y] = at(i + p, j + q), th = (c + a + shift) / n * Math.PI * 2; P.push(Math.cos(th) * r, y, Math.sin(th) * r); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
function bandTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#23345f'; g.fillRect(0, 0, 1024, 160); g.strokeStyle = '#d9b25a'; g.fillStyle = '#d9b25a';
  for (const y of [0, 146]) { g.fillRect(0, y, 1024, 14); } g.fillStyle = '#23345f'; for (const y of [7, 153]) for (let x = 0; x < 1024; x += 16) { g.beginPath(); g.arc(x + 8, y, 4, 0, 7); g.fill(); }
  g.lineWidth = 7; for (let i = 0; i < 16; i++) for (const [ox, oy, s, f] of [[16, 56, 1, 0], [48, 104, -1, 2]]) { g.beginPath(); for (let a = 0; a < 7.4; a += 0.25) g.lineTo(i * 64 + ox + Math.cos(a * s + f) * (30 - a * 3.4), oy + Math.sin(a * s + f) * (30 - a * 3.4)); g.stroke(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = 1000; t.anisotropy = 8; return t;
}
const SHARE = new WeakMap();

export function build(ctx) {
  const { M, U } = shared(ctx), Q = MINARET, [b0, b1] = Q.band;
  const g = new Group(); g.name = 'minaret';
  let H = SHARE.get(ctx);
  if (!H) { const t = bandTexture(); H = { band: new MeshStandardMaterial({ map: t, roughness: 0.3, metalness: 0.45, emissive: '#ffcf8a', emissiveMap: t, emissiveIntensity: 0 }), glow: new MeshBasicMaterial({ color: '#1c150c', side: BackSide }) }; SHARE.set(ctx, H); }
  const add = (geo, mat, cast) => { const m = new Mesh(geo, mat); m.castShadow = !!cast; m.receiveShadow = true; g.add(m); return m; };
  // the marble foot, eight-sided, and the shaft
  add(mergeGeometries([new CylinderGeometry(1.72, 1.8, Q.foot - 1.15, 8), new CylinderGeometry(1.85, 1.9, 0.18, 8).translate(0, -(Q.foot - 1.15) / 2, 0), new CylinderGeometry(1.55, 1.76, 0.18, 8).translate(0, (Q.foot - 1.15) / 2, 0)]).translate(0, 1 + (Q.foot - 1.0) / 2, 0), M.stone, true);
  add(plates(lathe([[Q.r + 0.08, Q.foot], [Q.r + 0.02, Q.foot + 0.3], [Q.r, Q.foot + 0.5], [Q.r - 0.06, b0]], 56), 2, 4.2), M.goldShaft, true);
  const band = add(lathe([[Q.r, b0], [Q.r, b1]], 56), H.band); { const uv = band.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 1.0); }
  for (const y of [b0, b1]) add(lathe([[Q.r, y - 0.05], [Q.r + 0.07, y - 0.03], [Q.r + 0.07, y + 0.03], [Q.r, y + 0.05]], 56), M.goldTrim);
  // three tiers of muqarnas out to the gallery
  const h = (Q.corbel - b1 - 0.1) / 3, R = [Q.r + 0.02, Q.r + 0.2, Q.r + 0.42, Q.rGal];
  add(mergeGeometries([0, 1, 2].map((k) => muqRing(R[k], R[k + 1], b1 + 0.1 + k * h, b1 + 0.1 + (k + 1) * h, 20, k % 2 ? 0.5 : 0))), M.goldTrim, true);
  // the gallery's parapet: twelve panels with roundels between fillets
  add(plates(lathe([[Q.rGal, Q.corbel], [Q.rGal + 0.06, Q.corbel + 0.05], [Q.rGal + 0.06, Q.corbel + 0.12], [Q.rGal, Q.corbel + 0.16], [Q.rGal, Q.panel - 0.1], [Q.rGal + 0.07, Q.panel - 0.06], [Q.rGal + 0.07, Q.panel], [Q.rGal - 0.2, Q.panel]], 48), 3, 4.2), M.goldTrim, true);
  const ds = new Object3D(), N = 14, ringG = new CylinderGeometry(0.34, 0.34, 0.05, 20).rotateX(Math.PI / 2), rnd = new InstancedMesh(ringG, H.band, N), bar = new InstancedMesh(new CylinderGeometry(0.04, 0.04, 1.15, 6), M.goldTrim, N), col = new InstancedMesh(new CylinderGeometry(0.085, 0.1, Q.open - Q.panel, 8), M.goldTrim, N);
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2, b = (i + 0.5) / N * Math.PI * 2;
    ds.rotation.set(0, Math.PI / 2 - b, 0); ds.position.set(Math.cos(b) * (Q.rGal + 0.01), (Q.corbel + Q.panel) / 2, Math.sin(b) * (Q.rGal + 0.01)); ds.updateMatrix(); rnd.setMatrixAt(i, ds.matrix);
    ds.rotation.set(0, 0, 0); ds.position.set(Math.cos(a) * (Q.rGal + 0.01), (Q.corbel + Q.panel) / 2, Math.sin(a) * (Q.rGal + 0.01)); ds.updateMatrix(); bar.setMatrixAt(i, ds.matrix);
    ds.position.set(Math.cos(a) * (Q.rGal - 0.1), (Q.panel + Q.open) / 2, Math.sin(a) * (Q.rGal - 0.1)); ds.updateMatrix(); col.setMatrixAt(i, ds.matrix);
  }
  g.add(rnd, bar, col);
  // the open arches' heads, the rim over them, its pierced crest and the inside, lit by night
  add(archHeads(Q.rGal - 0.06, Q.panel, Q.open, N), M.goldTrim);
  add(lathe([[Q.rGal - 0.1, Q.open], [Q.rGal + 0.2, Q.open + 0.12], [Q.rGal + 0.24, Q.open + 0.3], [Q.rGal + 0.14, Q.flange], [Q.rUp, Q.flange + 0.02]], 48), M.goldTrim, true);
  const crest = new InstancedMesh(new ConeGeometry(0.075, 0.2, 5), M.goldTrim, 60); for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; ds.position.set(Math.cos(a) * (Q.rGal + 0.18), Q.flange + 0.06, Math.sin(a) * (Q.rGal + 0.18)); ds.updateMatrix(); crest.setMatrixAt(i, ds.matrix); } g.add(crest);
  add(new CylinderGeometry(Q.rGal - 0.3, Q.rGal - 0.3, Q.open - Q.panel + 0.1, 24, 1, true).translate(0, (Q.panel + Q.open) / 2, 0), H.glow);
  add(new CylinderGeometry(0.7, 0.7, Q.open - Q.panel + 0.2, 16).translate(0, (Q.panel + Q.open) / 2, 0), M.goldTrim);
  // the upper shaft, the ribbed cap (22 ribs) and the finial
  add(plates(lathe([[Q.rUp + 0.05, Q.flange], [Q.rUp, Q.flange + 0.15], [Q.rUp - 0.02, Q.upper - 0.1], [Q.rUp + 0.05, Q.upper]], 48), 1.5, 4.2), M.goldShaft, true);
  const ch = Q.cap - Q.upper, cap = lathe([[1.08, 0], [1.2, 0.12], [1.24, 0.35], [1.17, 0.68], [0.98, 1.02], [0.68, 1.36], [0.36, 1.64], [0.14, 1.85], [0.06, 2.0]].map(([r, y]) => [r, Q.upper + y / 2 * ch]), 176);
  { const p = cap.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 1 - 0.075 * Math.pow(Math.abs(Math.cos(Math.atan2(z, x) * 11)), 6); p.setX(i, x * k); p.setZ(i, z * k); } cap.computeVertexNormals(); }
  add(cap, M.goldTrim, true);
  add(lathe([[0.05, Q.cap - 0.05], [0.2, Q.cap + 0.05], [0.24, Q.cap + 0.17], [0.07, Q.cap + 0.32], [0.05, Q.cap + 0.5], [0.15, Q.cap + 0.62], [0.05, Q.cap + 0.76], [0.03, Q.top - 0.3], [0.001, Q.top]], 14), M.goldTrim);
  const night = new Color('#38ff78'), day = new Color('#1c150c');
  g.userData.applyColors = () => { const k = U.uLamp.value; H.glow.color.copy(day).lerp(night, k); H.band.emissiveIntensity = 0.4 * k; };
  return g;
}

// the plate over the gallery's openings, cut into n pointed arches, on a cylinder of radius r
function archHeads(r, y0, y1, n) {
  const P = [], K = 10, hw = Math.PI * r / n - 0.09, top = y1 + 0.05, spring = y0 + (y1 - y0) * 0.45, apex = y1 - 0.12, pts = archPts(-hw, hw, y0, spring, apex, K).slice(1, -1);
  for (let c = 0; c < n; c++) { const a0 = (c + 0.5) / n * Math.PI * 2, at = (x, y) => [Math.cos(a0 + x / r) * r, y, Math.sin(a0 + x / r) * r]; for (let i = 0; i < pts.length - 1; i++) { const [xa, ya] = pts[i], [xb, yb] = pts[i + 1]; P.push(...at(xa, ya), ...at(xa, top), ...at(xb, top), ...at(xa, ya), ...at(xb, top), ...at(xb, yb)); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
