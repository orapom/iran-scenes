// The clock tower over Bab al-Sa'a (ALMERJA-C, HAYD p.4, IMAMALI p.24; photos b10, c01, e04, n03): about 14 m over the
// second storey (top 26.3 m over the courtyard); a square shaft dressed in blue haft-rang tile with tall pointed
// panels and a band of white thuluth (unconfirmed: plain), a corbelled gallery with a gilt railing and lanterns at the
// corners, the clock stage with a face on each of its four sides (black numerals on white, gold frame), a deep
// muqarnas cornice, and on the square roof eight gilded columns carrying a gilded dome over the bells, with a finial.
// Built about its own axis at the origin, y from the courtyard floor; placed over the gate on the east side.
import { Group, Mesh, BoxGeometry, CylinderGeometry, LatheGeometry, Vector2, MeshStandardMaterial, Color, CanvasTexture, SRGBColorSpace, CircleGeometry, InstancedMesh, Object3D, MeshBasicMaterial } from 'three';
import { CLOCK, GATES, COURT } from './plan.js';
import { shared } from './context.js';
import { tilePainter, tileMaterial, TILE } from '../../lib/shrine/tiles.js';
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
  g.fillStyle = '#f4f1ea'; g.beginPath(); g.arc(256, 256, 250, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 238, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#111'; g.font = 'bold 54px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const R = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; g.save(); g.translate(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190); g.rotate(a + Math.PI / 2); g.fillText(R[i], 0, 0); g.restore(); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; g.fillRect(256 + Math.cos(a) * 228 - 2, 256 + Math.sin(a) * 228 - 2, 4, 4); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function build(ctx) {
  const { M, S, U } = shared(ctx);
  const root = new Group(); root.name = 'clock-tower';
  const g = new Group(); root.add(g);
  const g0 = GATES.saa;
  // placed over the gate's pishtaq, set back from the courtyard face by half the arcade's depth
  g.position.set(COURT.x1 + CLOCK.w / 2 + 0.6, 0, g0.at);
  const w = CLOCK.w, [s0, s1] = CLOCK.shaft, [f0, f1] = CLOCK.faces;
  // the tile of the shaft: blue arabesque, tall pointed panels, a plain inscription band
  const P = tilePainter({ W: 256, H: Math.round(256 * (f1 - s0) / w), w, h: f1 - s0, seed: 333 });
  // the shaft's tile (b10, e04, e05): a net of pointed arches in white lines, navy and turquoise by turns, thick scrolls
  P.field(P.rect(0, 0, w, f1 - s0), { ground: '#22305a', cols: [TILE.white, TILE.turq, '#c9b98a'], stem: '#d9d4c4', scale: 0.26 });
  for (let r = 0; r < 4; r++) for (let i = -1; i < 5; i++) { const x = (i + (r % 2 ? 0.5 : 0)) * w / 4, y = r * 0.72; if (y < s1 - s0 - 1) { P.outline(archPts(x + 0.03, x + w / 4 - 0.03, y, y + 0.5, y + 1.35, 6), r % 2 ? '#3aa0a6' : '#e9e4d4', 0.045); } }
  P.fill(P.rect(0, s1 - s0 - 0.75, w, s1 - s0 - 0.15), TILE.navy); P.field(P.rect(0.1, s1 - s0 - 0.7, w - 0.1, s1 - s0 - 0.2), { ground: '#262f63', cols: [TILE.white], stem: TILE.white, scale: 0.3, weight: 2 });
  const tile = tileMaterial(S, P.texture(), P.normalTexture(1.5), { rough: 0.32 });
  tile.emissive.set('#d8e4ff'); tile.emissiveMap = tile.map; tile.emissiveIntensity = 0;
  const box = (x, y0, y1) => { const b = new BoxGeometry(x, y1 - y0, x); b.translate(0, (y0 + y1) / 2, 0); const uv = b.attributes.uv, p = b.attributes.position; for (let i = 0; i < uv.count; i++) uv.setY(i, (p.getY(i) - s0) / (f1 - s0)); return b; };
  const shaft = new Mesh(box(w, s0, f1), tile); shaft.castShadow = true; g.add(shaft);
  // the gallery: corbelled slab, gilt railing, four lanterns
  const gal = new Mesh(new BoxGeometry(w + 1.3, 0.22, w + 1.3), tile); gal.position.y = CLOCK.balcony; g.add(gal);
  for (let k = 0; k < 3; k++) { const c = new Mesh(new BoxGeometry(w + 0.4 + k * 0.35, 0.18, w + 0.4 + k * 0.35), M.goldTrim); c.position.y = CLOCK.balcony - 0.55 + k * 0.17; g.add(c); }
  const rail = new InstancedMesh(new CylinderGeometry(0.025, 0.025, 0.9, 5), M.goldTrim, 48), d = new Object3D(); let n = 0;
  for (let s = 0; s < 4; s++) for (let i = 0; i < 12; i++) { const t = (i / 12 - 0.5) * (w + 1.3), h = (w + 1.3) / 2; const [x, z] = [[t, h], [h, -t], [-t, -h], [-h, t]][s]; d.position.set(x, CLOCK.balcony + 0.62, z); d.updateMatrix(); rail.setMatrixAt(n++, d.matrix); }
  g.add(rail);
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new Mesh(new CylinderGeometry(0.14, 0.1, 0.45, 6), M.goldTrim); l.position.set(x * (w / 2 + 0.6), CLOCK.balcony + 1.3, z * (w / 2 + 0.6)); g.add(l); }
  // the clock faces: one on each side
  const fm = new MeshStandardMaterial({ map: faceTexture(), roughness: 0.4, emissive: new Color('#38ff74'), emissiveIntensity: 0 });
  const hands = new MeshStandardMaterial({ color: '#111', roughness: 0.5 });
  const fg = new CircleGeometry(0.8, 40);
  for (let s = 0; s < 4; s++) {
    const side = new Group(); side.rotation.y = s * Math.PI / 2; g.add(side);
    const y = (f0 + f1) / 2, z = w / 2 + 0.02;
    const f = new Mesh(fg, fm); f.position.set(0, y, z); side.add(f);
    const ring = new Mesh(new CylinderGeometry(0.88, 0.88, 0.08, 40, 1, true), M.goldTrim); ring.rotation.x = Math.PI / 2; ring.position.set(0, y, z); side.add(ring);
    for (const [len, ang] of [[0.42, 0.7], [0.64, 2.6]]) { const h = new Mesh(new BoxGeometry(0.05, len, 0.02), hands); h.geometry.translate(0, len / 2 - 0.05, 0); h.position.set(0, y, z + 0.03); h.rotation.z = -ang; side.add(h); }
  }
  // the muqarnas cornice and the flat roof
  for (let k = 0; k < 4; k++) { const c = new Mesh(new BoxGeometry(w + 0.2 + k * 0.32, 0.25, w + 0.2 + k * 0.32), tile); c.position.y = f1 + 0.12 + k * 0.24; g.add(c); }
  // eight gilded columns and the dome over the bells
  const [l0, l1] = CLOCK.lantern;
  for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, c = new Mesh(new CylinderGeometry(0.09, 0.11, l1 - l0, 8), M.goldTrim); c.position.set(Math.cos(a) * 1.4, (l0 + l1) / 2, Math.sin(a) * 1.4); g.add(c); }
  const ring = new Mesh(new CylinderGeometry(1.62, 1.62, 0.3, 24), M.goldTrim); ring.position.y = l1 + 0.1; g.add(ring);
  const prof = [[1.6, 0], [1.66, 0.3], [1.62, 0.65], [1.45, 1.05], [1.12, 1.45], [0.68, 1.8], [0.28, 2.05], [0, 2.15]].map(([r, y]) => new Vector2(r, y));
  const dome = new Mesh(new LatheGeometry(prof, 32), M.goldDome); dome.position.y = l1 + 0.3; dome.castShadow = true; g.add(dome);
  const bell = new Mesh(new CylinderGeometry(0.3, 0.45, 0.6, 12), new MeshStandardMaterial({ color: '#6b5a3a', metalness: 0.8, roughness: 0.4 })); bell.position.y = l0 + 1.2; g.add(bell);
  const fin = new Mesh(new CylinderGeometry(0.03, 0.06, CLOCK.top - CLOCK.dome - 0.3, 8), M.goldTrim); fin.position.y = (CLOCK.dome + 0.3 + CLOCK.top) / 2; g.add(fin);
  // lamps on the four corners of the roof and in the lantern (n01, n03)
  const lampM = new MeshBasicMaterial({ color: '#3a3226', toneMapped: false });
  for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const l = new Mesh(new BoxGeometry(0.35, 0.3, 0.35), lampM); l.position.set(x * 1.85, l0 + 0.2, z * 1.85); g.add(l); }
  // night: the faces lit green (n03), the bell lantern glowing green-white
  const gr = new Color('#2dff6a'), dk = new Color('#3a3226');
  root.userData.applyColors = () => { const k = U.uLamp.value; fm.emissiveIntensity = 0.7 * k; tile.emissiveIntensity = 0.16 * k; lampM.color.copy(dk).lerp(gr, k); };
  return root;
}
