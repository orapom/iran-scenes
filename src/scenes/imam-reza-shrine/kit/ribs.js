// Star ribs under the vaults and domes (rasmi-bandi): pointed ribs that cross from springing to springing and leave a
// star round the crown, laid on the surface of the dome as raised bands (photo cei4: turquoise bands edged in lapis
// between tile panels; cei2: the same net in gilt over mirror work).
import { BufferGeometry, CanvasTexture, DoubleSide, Float32BufferAttribute, Group, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';
import { mats } from './mats.js';
export const meta = {
  id: 'imam-reza-shrine/star-ribs', name: { fa: 'رسمی‌بندی زیر گنبد', en: 'Star ribs under a dome' }, kind: 'building-part', place: 'imam-reza-shrine', made: 'code',
  size: { w: 6, d: 6, h: 2 }, sources: ['src/scenes/imam-reza-shrine/PLAN.md#materials', 'places/imam-reza-shrine/SOURCES.md'], budget: { tris: 2000 },
};
// n springings on a circle of radius r at (cx, cz), each joined to the k-th next; surf(rho) is the ceiling's height
export function starRibs({ cx, cz, r, n = 16, k = 6, w = 0.16, lift = 0.05, seg = 18, surf }) {
  const P = [], U = [], I = [], TAU = Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + k) / n * TAU, A = [Math.cos(a) * r, Math.sin(a) * r], B = [Math.cos(b) * r, Math.sin(b) * r], L = Math.hypot(B[0] - A[0], B[1] - A[1]), px = -(B[1] - A[1]) / L * w / 2, pz = (B[0] - A[0]) / L * w / 2, base = P.length / 3; let run = 0, last = null;
    for (let j = 0; j <= seg; j++) { const t = (1 - Math.cos(j / seg * Math.PI)) / 2, x = A[0] + (B[0] - A[0]) * t, z = A[1] + (B[1] - A[1]) * t, y = surf(Math.hypot(x, z)) - lift; if (last) run += Math.hypot(x - last[0], y - last[1], z - last[2]); last = [x, y, z];
      // the band's face and its two thin sides up to the ceiling
      for (const [s, dy, v] of [[-1, lift, 0], [-1, 0, 0.06], [1, 0, 0.94], [1, lift, 1]]) { P.push(cx + x + px * s, y + dy, cz + z + pz * s); U.push(run / (w * 4), v); }
      if (j < seg) for (let q = 0; q < 3; q++) { const o = base + j * 4 + q; I.push(o, o + 4, o + 1, o + 1, o + 4, o + 5); } }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export function ribMaterial(K, gilt) {
  return K.memo('rib-' + !!gilt, () => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'), [edge, line, ground, a, b] = gilt ? ['#a87a2c', '#f3d48a', '#d9a94a', '#b98630', '#fbe7b0'] : ['#16245a', '#e9e2cc', '#2a9cae', '#e2b04a', '#f1ecdc'];
    g.fillStyle = edge; g.fillRect(0, 0, 256, 64); g.fillStyle = line; g.fillRect(0, 8, 256, 48); g.fillStyle = ground; g.fillRect(0, 12, 256, 40);
    for (let i = 0; i < 4; i++) { const x = 32 + i * 64; g.fillStyle = i % 2 ? a : b; for (let q = 0; q < 6; q++) { const t = q * Math.PI / 3; g.beginPath(); g.ellipse(x + Math.cos(t) * 9, 32 + Math.sin(t) * 9, 7, 3.6, t, 0, 7); g.fill(); } g.fillStyle = edge; g.beginPath(); g.arc(x, 32, 4, 0, 7); g.fill(); g.strokeStyle = line; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 18, 32); g.bezierCurveTo(x + 26, 16, x + 38, 48, x + 46, 32); g.stroke(); }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; t.minFilter = LinearMipmapLinearFilter;
    return K.lit(new MeshStandardMaterial({ map: t, roughness: gilt ? 0.3 : 0.4, metalness: gilt ? 0.6 : 0, envMap: K.S.env.room, envMapIntensity: gilt ? 1.2 : 0.3, side: DoubleSide }), 0.45, true);
  });
}
export function build(ctx) { const G = new Group(); G.add(new Mesh(starRibs({ cx: 0, cz: 0, r: 3, surf: (q) => 2 * Math.sqrt(Math.max(0, 1 - (q / 3) ** 2)) }), ribMaterial(mats(ctx), false))); G.name = meta.id; return G; }
