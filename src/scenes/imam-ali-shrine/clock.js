// The clock tower over Bab al-Sa'a (ALMERJA-C, HAYD p.4, IMAMALI p.24; photos b10, c01, e04, n03): about 14 m over the
// second storey (top 26.3 m over the courtyard); a square shaft dressed in blue haft-rang tile with tall pointed
// panels and a band of white thuluth (unconfirmed: plain), a gallery on tiled muqarnas with a gilt railing and lanterns at
// the corners, the clock stage with a dial on each of its four sides (white Roman numerals on black in a gold ring), a
// second muqarnas cornice, and on the square roof eight gilded columns carrying a gilded dome over the bells, with a finial.
// Built about its own axis at the origin, y from the courtyard floor; placed over the gate on the east side.
import { Group, Mesh, BoxGeometry, CylinderGeometry, LatheGeometry, Vector2, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace, CircleGeometry, InstancedMesh, Object3D, MeshBasicMaterial, BufferGeometry, Float32BufferAttribute, DoubleSide } from 'three';
import { archHeads } from './minaret.js';
import { CLOCK, GATES, COURT } from './plan.js';
import { shared } from './context.js';
import { tilePainter, tileMaterial, TILE } from '../../lib/shrine/tiles.js';
import { arab, band, shamsa } from '../../lib/shrine/ornament.js';
import { archPts } from '../../lib/shrine/arch.js';

export const meta = {
  id: 'imam-ali-shrine/clock-tower', name: { fa: 'برج ساعت', en: 'The clock tower' },
  kind: 'building-part', place: 'imam-ali-shrine', made: 'code',
  size: { w: 5.6, d: 5.6, h: 14 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#the-clock-tower', 'reference photos c01, b02, n03 (SOURCES.md)'],
  budget: { tris: 20000 },
};

function faceTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#15161a'; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#efece2'; g.lineWidth = 7; g.beginPath(); g.arc(256, 256, 238, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#f4f1e8'; g.font = 'bold 92px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.save(); g.translate(256 + Math.cos(a) * 180, 256 + Math.sin(a) * 180); g.rotate(a + Math.PI / 2); g.scale(0.62, 1); g.fillText(R[i], 0, 0); g.restore(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.fillRect(256 + Math.cos(a) * 228 - 2, 256 + Math.sin(a) * 228 - 2, 4, 4); }
  g.strokeStyle = '#efece2'; g.lineWidth = 4; g.beginPath(); g.arc(256, 256, 118, 0, 7); g.stroke(); g.fillStyle = '#c9a04a'; g.beginPath(); g.arc(256, 256, 16, 0, 7); g.fill();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

// one tile of the cornices' little niches (e05): a cobalt pointed arch in a turquoise and cream frame
function nicheTile() {
  const P = tilePainter({ W: 128, H: 160, w: 0.8, h: 1 }); P.fill(P.rect(0, 0, 0.8, 1), '#2f9aa8'); const A = archPts(0.08, 0.72, 0.06, 0.5, 0.93, 8); P.fill(P.rect(0, 0, 0.8, 1), '#24306e', A); P.outline(A, '#e8e2d0', 0.05);
  P.star(0.4, 0.45, 0.17, 6, '#e8e2d0', '#d3a040'); const t = P.texture(); t.anisotropy = 8; return t;
}
// two tiers of small niches climbing outward round a square shaft from width w0 to w1: each niche a leaning pointed face
// folded in the middle, a soffit over it
function squareMuqarnas(w0, w1, y0, y1, n) {
  const Q = [], U = [], tri = (a, b, c, u, v, w) => { Q.push(...a, ...b, ...c); U.push(...u, ...v, ...w); };
  for (let k = 0; k < 2; k++) { const r0 = w0 / 2 + (w1 - w0) / 2 * k / 2, r1 = w0 / 2 + (w1 - w0) / 2 * (k + 1) / 2, ya = y0 + (y1 - y0) * k / 2, yb = y0 + (y1 - y0) * (k + 1) / 2, m = n + k;
    for (let s = 0; s < 4; s++) { const T = (t, r, y) => { const x = t * r; return [[x, y, r], [r, y, -x], [-x, y, -r], [-r, y, x]][s]; }; for (let i = 0; i < m; i++) { const a = i / m * 2 - 1, b = (i + 1) / m * 2 - 1, c = (a + b) / 2, rm = r0 - 0.06;
      tri(T(a, r0, ya), T(c, rm, ya), T(a, r1, yb), [0, 0], [0.5, 0], [0, 1]); tri(T(c, rm, ya), T(c, rm + (r1 - r0) * 0.55, yb), T(a, r1, yb), [0.5, 0], [0.5, 1], [0, 1]); tri(T(c, rm, ya), T(b, r0, ya), T(b, r1, yb), [0.5, 0], [1, 0], [1, 1]); tri(T(c, rm, ya), T(b, r1, yb), T(c, rm + (r1 - r0) * 0.55, yb), [0.5, 0], [1, 1], [0.5, 1]);
      tri(T(a, r1, yb), T(c, rm + (r1 - r0) * 0.55, yb), T(b, r1, yb), [0, 0.02], [0.5, 0.05], [1, 0.02]); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.computeVertexNormals(); return g;
}

export function build(ctx) {
  const { M, S, U } = shared(ctx);
  const root = new Group(); root.name = 'clock-tower';
  const g = new Group(); root.add(g);
  const g0 = GATES.saa;
  // placed over the gate's pishtaq, set back from the courtyard face by half the arcade's depth
  g.position.set(COURT.x1 + CLOCK.w / 2 + 0.6, 0, g0.at);
  const w = CLOCK.w, [s0, s1] = CLOCK.shaft, [f0, f1] = CLOCK.faces;
  // the tile of the shaft (e05, b10, c01): four tall cobalt arches a side, white and turquoise lozenges between their
  // crossing heads, a band of scrolls (its text is not confirmed), then the clock stage: scrolls round the dial's ring
  const H = f1 - s0, P = tilePainter({ W: 1024, H: Math.round(1024 * H / w), w, h: H, seed: 333 }), C = { cream: '#e8e2d0', gold: '#d3a040', brick: '#d9c79c' }, R = P.rect; P.fill(R(0, 0, w, H), C.cream);
  arab(P, R(0, 0, w, s1 - s0), { ground: C.cream, line: '#2b3a78', cols: [TILE.turq, C.gold, TILE.turq], rep: 0.51, cx: w / 2 });
  for (let i = 0; i < 4; i++) { const x = i * w / 4, A = archPts(x + 0.05, x + w / 4 - 0.05, 0, 0.5, 1.75, 10); arab(P, R(x, 0, x + w / 4, 1.8), { ground: '#24306e', line: C.gold, line2: '#d9d4e4', cols: [C.cream, TILE.turqL, C.gold], rep: 0.5, pts: A, cx: x + w / 8 }); P.outline(A, C.brick, 0.05); shamsa(P, x + w / 4, 1.6, 0.17, 0.3, { ground: TILE.turq, line: C.cream, edge: C.gold, rep: 0.3 }); }
  band(P, R(0, 2.0, w, 2.55), { ground: '#24306e', line: C.gold, guard: 0.06, rep: 0.36 }); arab(P, R(0, f0 - s0, w, H), { ground: '#2b3f80', line: C.cream, cols: [TILE.turqL, C.gold, C.cream], rep: 0.51, cx: w / 2 });
  { const y = (f0 + f1) / 2 - s0; for (const [q, c] of [[1.14, C.gold], [1.1, '#24306e'], [0.95, C.gold]]) P.fill(R(0, 0, w, H), c, Array.from({ length: 40 }, (_, i) => [w / 2 + Math.cos(i / 40 * 6.2832) * q, y + Math.sin(i / 40 * 6.2832) * q])); for (const x of [0.08, w - 0.08]) P.fill(R(x - 0.05, f0 - s0, x + 0.05, H), TILE.turq); }
  const tile = tileMaterial(S, P.texture(), P.normalTexture(1.5), { rough: 0.32 });
  tile.emissive.set('#d8e4ff'); tile.emissiveMap = tile.map; tile.emissiveIntensity = 0;
  const box = (x, y0, y1) => { const b = new BoxGeometry(x, y1 - y0, x); b.translate(0, (y0 + y1) / 2, 0); const uv = b.attributes.uv, p = b.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, (p.getY(i) - s0) / (f1 - s0)); return b; };
  const shaft = new Mesh(box(w, s0, f1), tile); shaft.castShadow = true; g.add(shaft);
  // the gallery: corbelled slab, gilt railing, four lanterns
  const gal = new Mesh(new BoxGeometry(w + 1.3, 0.12, w + 1.3), M.stone); gal.position.y = CLOCK.balcony; gal.castShadow = true; g.add(gal);
  const nt = nicheTile(), nm = tileMaterial(S, nt, null, { rough: 0.35 }); nm.emissive.set('#d8e4ff'); nm.emissiveMap = nt; nm.emissiveIntensity = 0; nm.side = DoubleSide;
  g.add(new Mesh(squareMuqarnas(w, w + 1.2, CLOCK.balcony - 0.75, CLOCK.balcony - 0.06, 7), nm), new Mesh(squareMuqarnas(w, w + 1.35, f1, CLOCK.cornice - 0.1, 7), nm));
  { const cap = new Mesh(new BoxGeometry(w + 1.5, 0.14, w + 1.5), M.stone); cap.position.y = CLOCK.cornice; cap.castShadow = true; g.add(cap); }
  const rail = new InstancedMesh(new CylinderGeometry(0.025, 0.025, 0.9, 5), M.goldTrim, 48), d = new Object3D(); let n = 0;
  for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) { const t = (i / 12 - 0.5) * (w + 1.3), h = (w + 1.3) / 2; const [x, z] = [[t, h], [h, -t], [-t, -h], [-h, t]][s]; d.position.set(x, CLOCK.balcony + 0.62, z); d.updateMatrix(); rail.setMatrixAt(n++, d.matrix); }
  g.add(rail);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new Mesh(new CylinderGeometry(0.14, 0.1, 0.45, 6), M.goldTrim); l.position.set(x * (w / 2 + 0.6), CLOCK.balcony + 1.3, z * (w / 2 + 0.6)); g.add(l); }
  // the clock faces: one on each side
  const fm = new MeshStandardMaterial({ map: faceTexture(), roughness: 0.4, emissive: new Color('#38ff74'), emissiveIntensity: 0 });
  const hands = new MeshStandardMaterial({ color: '#f1ede2', roughness: 0.5 });
  const fg = new CircleGeometry(0.8, 40);
  for (let s = 0; s < 4; s++) {
    const side = new Group(); side.rotation.y = s * Math.PI / 2; g.add(side);
    const y = (f0 + f1) / 2, z = w / 2 + 0.02;
    const f = new Mesh(fg, fm); f.position.set(0, y, z); side.add(f);
    const ring = new Mesh(new CylinderGeometry(0.88, 0.88, 0.08, 40, 1, true), M.goldTrim); ring.rotation.x = Math.PI / 2; ring.position.set(0, y, z); side.add(ring);
    for (const [len, ang] of [[0.42, 0.7], [0.64, 2.6]]) { const h = new Mesh(new BoxGeometry(0.05, len, 0.02), hands); h.geometry.translate(0, len / 2 - 0.05, 0); h.position.set(0, y, z + 0.03); h.rotation.z = -ang; side.add(h); }
  }
  // eight gilded columns and the dome over the bells
  const [l0, l1] = CLOCK.lantern;
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, c = new Mesh(new CylinderGeometry(0.09, 0.11, l1 - l0, 8), M.goldTrim); c.position.set(Math.cos(a) * 1.4, (l0 + l1) / 2, Math.sin(a) * 1.4); g.add(c); }
  const ring = new Mesh(new CylinderGeometry(1.62, 1.62, 0.3, 24), M.goldTrim); ring.position.y = l1 + 0.1; g.add(ring);
  { const h = new Mesh(archHeads(1.42, l1 - 1.0, l1 + 0.02, 8).rotateY(Math.PI / 8), M.goldTrim); h.material.side = DoubleSide; g.add(h); const par = new Mesh(new CylinderGeometry(1.45, 1.45, 0.45, 8, 1, true).rotateY(Math.PI / 8).translate(0, l0 + 0.22, 0), M.goldTrim); g.add(par); }
  const prof = [[1.6, 0], [1.66, 0.3], [1.62, 0.65], [1.45, 1.05], [1.12, 1.45], [0.68, 1.8], [0.28, 2.05], [0, 2.15]].map(([r, y]) => new Vector2(r, y));
  const dome = new Mesh(new LatheGeometry(prof, 32), M.goldDome); dome.position.y = l1 + 0.3; dome.castShadow = true; g.add(dome);
  const bell = new Mesh(new CylinderGeometry(0.3, 0.45, 0.6, 12), new MeshStandardMaterial({ color: '#6b5a3a', metalness: 0.8, roughness: 0.4 })); bell.position.y = l0 + 1.2; g.add(bell);
  const fin = new Mesh(new CylinderGeometry(0.03, 0.06, CLOCK.top - CLOCK.dome - 0.3, 8), M.goldTrim); fin.position.y = (CLOCK.dome + 0.3 + CLOCK.top) / 2; g.add(fin);
  // lamps on the four corners of the roof and in the lantern (n01, n03)
  const lampM = new MeshBasicMaterial({ color: '#3a3226', toneMapped: false });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new Mesh(new BoxGeometry(0.35, 0.3, 0.35), lampM); l.position.set(x * 1.85, l0 + 0.2, z * 1.85); g.add(l); }
  // night: the faces lit green (n03), the bell lantern glowing green-white
  const gr = new Color('#2dff6a'), dk = new Color('#3a3226');
  root.userData.applyColors = () => { const k = U.uLamp.value; fm.emissiveIntensity = 0.7 * k; tile.emissiveIntensity = nm.emissiveIntensity = 0.2 * k; lampM.color.copy(dk).lerp(gr, k); };
  return root;
}
