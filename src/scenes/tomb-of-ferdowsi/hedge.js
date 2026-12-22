// Clipped box hedges: solid shapes with a rounded top and a leafy face, darker toward the foot.
import { BoxGeometry, Mesh, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { lampPatch } from './paving.js';

export const meta = {
  id: 'tomb-of-ferdowsi/hedge', name: { fa: 'پرچین شمشاد', en: 'Clipped box hedge' },
  kind: 'plant', place: 'tomb-of-ferdowsi', made: 'code', size: { w: 0.4, d: 6.4, h: 0.8 },
  sources: ['places/tomb-of-ferdowsi/NOTES.md#garden-and-pond'], budget: { tris: 300 },
};
let mat = null, lampU = null;
// U: the scene's lamp uniforms, so the lamps along the walks light the leaves by night
export function hedgeMaterial(U = null) {
  if (mat && lampU === U) return mat;
  lampU = U;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), r = rng(515);
  g.fillStyle = '#2c4420'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 5200; k++) { const L = 0.55 + r() * 0.75; g.fillStyle = `rgb(${Math.round(58 * L)},${Math.round(92 * L)},${Math.round(40 * L)})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 1.5 + r() * 2.5, 1 + r() * 1.5, r() * 3, 0, 6.28); g.fill(); }
  for (let k = 0; k < 500; k++) { g.fillStyle = 'rgba(10,20,8,.5)'; g.fillRect(r() * 256, r() * 256, 2, 2); }
  const ht = new CanvasTexture(c); ht.colorSpace = SRGBColorSpace; ht.wrapS = ht.wrapT = 1000; ht.anisotropy = 8;
  mat = new MeshStandardMaterial({ map: ht, roughness: 0.95, metalness: 0, vertexColors: true, color: 0xb8c4a8 });
  if (U) lampPatch(mat, U, 'hedge', 1.6);
  return mat;
}
// runs of hedge: [[x0, z0, x1, z1, height, width], ...]
export function hedges(segs, U = null) {
  const gs = segs.map(([x0, z0, x1, z1, h, w]) => {
    const len = Math.hypot(x1 - x0, z1 - z0), bg = new BoxGeometry(w, h, len + w, 2, 3, Math.max(1, Math.round(len / 2)));
    const p = bg.attributes.position, uv = new Float32Array(p.count * 2), col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i) + h / 2; const zz = p.getZ(i);
      // round the top's edges
      const t = Math.max(0, (y - h * 0.6) / (h * 0.4)); x *= 1 - 0.28 * t * t; if (Math.abs(p.getX(i)) > w * 0.45 && y > h * 0.99) y -= 0.05;
      p.setXYZ(i, x, y, zz);
      uv[i * 2] = (zz + x) * 1.3; uv[i * 2 + 1] = y * 1.3 + x * 0.7;
      const k = 0.55 + 0.45 * Math.min(1, y / h); col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k;
    }
    bg.setAttribute('uv', new Float32BufferAttribute(uv, 2)); bg.setAttribute('color', new Float32BufferAttribute(col, 3)); bg.computeVertexNormals();
    bg.rotateY(Math.atan2(x1 - x0, z1 - z0)); bg.translate((x0 + x1) / 2, -0.02, (z0 + z1) / 2);
    return bg.toNonIndexed();
  });
  const m = new Mesh(mergeGeometries(gs), hedgeMaterial(U)); m.castShadow = m.receiveShadow = true; return m;
}
export function build() { return hedges([[0, -3, 0, 3, 0.8, 0.4]]); }
