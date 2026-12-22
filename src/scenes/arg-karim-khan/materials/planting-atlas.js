// One leaf-and-flower sheet for the square's beds: small shrub leaves, a cluster of blossoms (tinted per plant), feathery conifer sprays and a
// plain patch for the dark hearts of hedges and clipped trees. Empty texels carry the mean colour, so far mipmaps do not darken.
import { DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshLambertMaterial, SRGBColorSpace } from 'three';
import { rng } from '../../../tex.js';
import { canvas } from './canvas.js';

export const meta = {
  id: 'arg-karim-khan/planting-atlas', name: { fa: 'برگ و گل باغچه‌های میدان', en: 'Leaves and blossoms of the beds' }, kind: 'material', place: 'arg-karim-khan', made: 'code',
  size: { w: .4, d: 0, h: .4 }, sources: ['pass 2 photos 003, 051, 071, 075, 001'],
};
export const CELL = { leaf: [0, 0], bloom: [1, 0], fine: [0, 1], plain: [1, 1] };
export function plantingAtlas() {
  const S = 512, w = S * 2, g = canvas(w, w), r = rng(1207);
  const cell = ([i, j], f) => { g.save(); g.beginPath(); g.rect(i * S, j * S, S, S); g.clip(); g.translate((i + .5) * S, (j + .5) * S); f(); g.restore(); };
  const tone = (l, a = 1) => `rgba(${Math.min(255, 236 * l) | 0},${Math.min(255, 246 * l) | 0},${Math.min(255, 226 * l) | 0},${a})`;
  cell(CELL.leaf, () => { for (let i = 0; i < 210; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 205, L = 17 + 14 * r(), W = L * .52; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + (r() - .5) * 2.2); const l = .5 + .5 * i / 210 * (.6 + .4 * r()) + .1 * r();
    for (const [s, k] of [[1, 1], [-1, .84]]) { g.fillStyle = tone(l * k); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, s * W * 1.5, L, 0); g.closePath(); g.fill(); } g.restore(); } });
  cell(CELL.bloom, () => { for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 200, R = 32 + 16 * r(), q = .55 + .45 * r(); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(r() * 6); g.scale(1, q); const n = 6 + (r() * 3 | 0), l = .72 + .3 * r();
    for (let ring = 0; ring < 2; ring++) for (let k = 0; k < n; k++) { const b = k / n * 6.283 + ring * .4, m = ring ? .42 : .62; g.fillStyle = tone(l * (.82 + .2 * r() + .08 * ring)); g.beginPath(); g.ellipse(Math.cos(b) * R * m, Math.sin(b) * R * m, R * .42, R * .3, b, 0, 6.283); g.fill(); }
    g.fillStyle = tone(l * .62); g.beginPath(); g.arc(0, 0, R * .2, 0, 6.283); g.fill(); g.restore(); } });
  cell(CELL.fine, () => { g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 150, b = a + (r() - .5) * 1.3, L = 60 + 40 * r(), l = .5 + .5 * r(); let x = Math.cos(a) * d, y = Math.sin(a) * d; for (let k = 0; k < 9; k++) { const t = k / 9, px = x + Math.cos(b) * L * t, py = y + Math.sin(b) * L * t; for (const s of [-1, 1]) { g.strokeStyle = tone(l * (.8 + .3 * t)); g.lineWidth = 5.5; const e = b + s * .8, q = 17 * (1 - .6 * t); g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(e) * q, py + Math.sin(e) * q); g.stroke(); } } } });
  g.fillStyle = tone(.62); g.fillRect(S, S, S, S);
  const d = g.getImageData(0, 0, w, w).data, px = new Uint8Array(w * w * 4);
  for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((w - 1 - y) * w + x) * 4, on = d[i + 3] > 190; for (let k = 0; k < 3; k++) px[o + k] = on ? d[i + k] : [176, 184, 168][k]; px[o + 3] = d[i + 3]; }
  const t = new DataTexture(px, w, w); t.colorSpace = SRGBColorSpace; t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
  const m = new MeshLambertMaterial({ map: t, vertexColors: true, side: DoubleSide, alphaTest: .4 });
  m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); };
  return m;
}
export function build() { return plantingAtlas(); }
