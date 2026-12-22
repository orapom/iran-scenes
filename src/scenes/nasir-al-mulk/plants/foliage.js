// Leaf cards shared by the Nasir al-Mulk plants: small quads with a sprig of leaves drawn on them (alpha-tested), scattered over
// a plant's outer shape and shaded as that shape is (their normals point out from its middle). Three sprigs: 'geranium' (round,
// scalloped leaves with a dark ring), 'shrub' (small glossy oval leaves), 'flower' (a head of five-petalled geranium flowers).
import { BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Mesh, DoubleSide, Vector3, Matrix4, Quaternion } from 'three';
import { glassPatch, lightUniforms } from '../light.js';
import { canvas, tex } from '../tex/canvas.js';
import { rng } from '../../../tex.js';

export const meta = {
  id: 'nasir-al-mulk/foliage', name: { fa: 'برگ و گل (سازندهٔ مشترک)', en: 'Leaf cards (shared builder)' }, kind: 'plant', place: 'nasir-al-mulk', made: 'code',
  size: { w: 0.4, d: 0.4, h: 0.4 }, sources: ['SOURCES.md r17 r23 r27 r28', 'NOTES.md#planting'], budget: { tris: 160, textures: '3 canvases 256' },
};
const TAU = Math.PI * 2, mats = {};
function draw(kind) {
  const S = 256, [c, g] = canvas(S, S), R = rng(kind.length * 7);
  if (kind === 'flower') { for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 21 * Math.sqrt(i), x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r * 0.85, v = 205 + R() * 50 | 0; for (let k = 0; k < 5; k++) { const b = a + k / 5 * TAU; g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(x + Math.cos(b) * 13, y + Math.sin(b) * 13, 13, 9, b, 0, TAU); g.fill(); } g.fillStyle = '#8c7a6a'; g.beginPath(); g.arc(x, y, 4, 0, TAU); g.fill(); } return tex(c, true, false); }
  const n = kind === 'geranium' ? 7 : 34; g.strokeStyle = '#8b9a6a'; g.lineWidth = 3;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + R() * 0.6, r = (kind === 'geranium' ? 34 : 19) * Math.sqrt(i), x = S / 2 + Math.cos(a) * r, y = S / 2 + Math.sin(a) * r, v = 0.72 + R() * 0.4; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(x, y); g.stroke();
    if (kind === 'geranium') { const q = 34 + R() * 12; g.save(); g.translate(x, y); g.rotate(a); for (const [k, l] of [[1, 1], [0.72, 0.66], [0.55, 1.1]]) { g.fillStyle = `rgb(${190 * v * l | 0},${215 * v * l | 0},${165 * v * l | 0})`; g.beginPath(); for (let j = 0; j <= 60; j++) { const t = j / 60 * TAU, rr = q * k * (0.88 + 0.12 * Math.abs(Math.cos(4.5 * t))) * (1 - 0.55 * Math.exp(-Math.pow((t - Math.PI) * 3, 2))); g.lineTo(Math.cos(t) * rr, Math.sin(t) * rr); } g.fill(); } g.strokeStyle = 'rgba(225,235,200,0.5)'; g.lineWidth = 1.6; for (let j = -2; j <= 2; j++) { g.beginPath(); g.moveTo(-q * 0.4, 0); g.lineTo(Math.cos(j * 0.6) * q * 0.8, Math.sin(j * 0.6) * q * 0.8); g.stroke(); } g.restore(); g.strokeStyle = '#8b9a6a'; g.lineWidth = 3; }
    else { const w = 200 * v | 0; g.save(); g.translate(x, y); g.rotate(a + R() - 0.5); g.fillStyle = `rgb(${w * 0.9 | 0},${w},${w * 0.8 | 0})`; g.beginPath(); g.ellipse(9, 0, 17, 8, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(240,250,220,0.55)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8, 0); g.lineTo(26, 0); g.stroke(); g.restore(); g.strokeStyle = '#8b9a6a'; g.lineWidth = 3; }
  }
  return tex(c, true, false);
}
export function material(kind = 'geranium', color = 0xffffff) {
  return mats[kind + color] ||= glassPatch(new MeshStandardMaterial({ map: draw(kind), alphaTest: 0.42, side: DoubleSide, roughness: 0.75, color, vertexColors: true }), lightUniforms(), { key: 'leafcard', out: true,
    vmain: '', decl: '' });
}
// n cards over an ellipsoid (rx, ry, rz) round (0, y, 0), `size` m across, from the share `lo` of its height up; colour c(R) per card
export function shell(n, [rx, ry, rz], y, size, { lo = -0.6, seed = 1, color = () => [1, 1, 1], tilt = 0.6, inner = 0.75 } = {}) {
  const R = rng(seed), P = [], N = [], U = [], C = [], q = new Quaternion(), v = new Vector3(), up = new Vector3(0, 0, 1);
  for (let i = 0; i < n; i++) {
    const h = lo + (1 - lo) * (i + 0.5) / n, a = i * 2.39996 + R() * 0.5, r = Math.sqrt(Math.max(0, 1 - h * h)), k = inner + (1.04 - inner) * R(), d = new Vector3(Math.cos(a) * r, h, Math.sin(a) * r), m = new Vector3(d.x * rx * k, y + d.y * ry * k, d.z * rz * k);
    const f = d.clone().add(new Vector3(R() - 0.5, R() - 0.5, R() - 0.5).multiplyScalar(tilt * 2)).normalize(); q.setFromUnitVectors(up, f); const s = size * (0.75 + R() * 0.5) / 2, ro = R() * TAU, col = color(R, h), sh = 0.55 + 0.45 * (k - inner) / (1.04 - inner), M = new Matrix4().makeRotationFromQuaternion(q);
    const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, z]) => v.set((x * Math.cos(ro) - z * Math.sin(ro)) * s, (x * Math.sin(ro) + z * Math.cos(ro)) * s, 0).applyMatrix4(M).add(m).toArray());
    for (const j of [0, 1, 2, 0, 2, 3]) { P.push(...K[j]); N.push(d.x, d.y * 0.8 + 0.25, d.z); U.push([0, 1, 1, 0][j], [0, 0, 1, 1][j]); C.push(col[0] * sh, col[1] * sh, col[2] * sh); }
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('normal', new Float32BufferAttribute(N, 3)); g.setAttribute('uv', new Float32BufferAttribute(U, 2)); g.setAttribute('color', new Float32BufferAttribute(C, 3)); return g;
}
export function build() { return new Mesh(shell(80, [0.2, 0.2, 0.2], 0.2, 0.16, { color: () => [0.3, 0.5, 0.2] }), material('geranium')); }
