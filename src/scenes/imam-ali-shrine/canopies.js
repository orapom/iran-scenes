// The great tent roofs over the streets round the enclosure (b03, b07, b10, b11): buff membranes in a grid of shallow
// four-sided peaks on steel masts, along the north (two rows, wide), the east and the south sides, with gaps where the
// streets come in. Their outlines are read off the vertical photo b07 (0.546 m a pixel); the height is from b10 (D).
import { Group, Mesh, BufferGeometry, Float32BufferAttribute, InstancedMesh, CylinderGeometry, Object3D, MeshStandardMaterial, DoubleSide, CanvasTexture, SRGBColorSpace, TubeGeometry, CatmullRomCurve3, Vector3 } from 'three';
import { mergeVertices, mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { shared } from './context.js';

export const meta = {
  id: 'imam-ali-shrine/canopies', name: { fa: 'سایبان‌های خیابان‌های گرد حرم', en: 'Tent roofs over the streets' },
  kind: 'building', place: 'imam-ali-shrine', made: 'code',
  size: { w: 187, d: 192, h: 14.5 },
  sources: ['src/scenes/imam-ali-shrine/PLAN.md#surroundings', 'reference photos b03, b07, b10, b11 (SOURCES.md)'],
  budget: { tris: 24000 },
};
// x0, x1, z0, z1, cells along x and z
export const TENTS = [[-79, 7, -114, -70.5, 4, 2], [21, 107, -114, -70.5, 4, 2], [72, 98, -68, -10, 2, 6], [72, 98, 9, 78, 2, 7], [-36, 14, 51.5, 78, 5, 2], [-10 + 24, 72, 51.5, 78, 5, 2]];

// one bay's cloth (b03, b07): gores sewn from the peak out to the edge, each a little lighter or darker, cross seams, a doubled
// patch round the mast head, a hem along the edge cable, dust gathered low down
function clothTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), n = 32, rim = (a) => { const x = Math.cos(a), y = Math.sin(a), k = S / 2 / Math.max(Math.abs(x), Math.abs(y)); return [S / 2 + x * k, S / 2 + y * k]; };
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, b = (i + 1) / n * Math.PI * 2, v = 232 + ((i * 7) % 5) * 5; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(...rim(a)); g.lineTo(...rim((a + b) / 2)); g.lineTo(...rim(b)); g.fill(); }
  const d = g.createRadialGradient(S / 2, S / 2, S * 0.15, S / 2, S / 2, S * 0.7); d.addColorStop(0, 'rgba(120,100,70,0)'); d.addColorStop(1, 'rgba(120,100,70,0.28)'); g.fillStyle = d; g.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, big = i % 4 === 0; g.strokeStyle = big ? 'rgba(84,72,54,0.75)' : 'rgba(110,96,74,0.5)'; g.lineWidth = big ? 3.5 : 2; g.beginPath(); g.moveTo(S / 2, S / 2); g.lineTo(...rim(a)); g.stroke(); }
  g.strokeStyle = 'rgba(110,96,74,0.4)'; g.lineWidth = 2; for (const q of [0.4, 0.7]) g.strokeRect(S / 2 * (1 - q), S / 2 * (1 - q), S * q, S * q);
  g.fillStyle = '#b9ab8d'; g.beginPath(); g.arc(S / 2, S / 2, 20, 0, 7); g.fill(); g.strokeStyle = '#6f6350'; g.lineWidth = 12; g.strokeRect(0, 0, S, S); g.strokeStyle = '#f4eee0'; g.lineWidth = 5; g.strokeRect(9, 9, S - 18, S - 18);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}

export function build(ctx) {
  const { U } = shared(ctx), g = new Group(), P = [], T = [], posts = [], heads = [], cables = []; g.name = 'canopies';
  for (const [x0, x1, z0, z1, nx, nz] of TENTS) { const dx = (x1 - x0) / nx, dz = (z1 - z0) / nz, Y = 11.2; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x0 + (i + 0.5) * dx, cz = z0 + (j + 0.5) * dz, N = 8, at = (u, v) => { const r = Math.max(Math.abs(u), Math.abs(v)), h = 2.6 * Math.pow(1 - r, 1.5) - 0.5 * (1 - Math.min(Math.abs(u), Math.abs(v))) * r; return [cx + u * dx / 2, Y + h + 0.5, cz + v * dz / 2]; };
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const p = (k, l) => at((a + k) / N * 2 - 1, (b + l) / N * 2 - 1); P.push(...p(0, 0), ...p(1, 1), ...p(1, 0), ...p(0, 0), ...p(0, 1), ...p(1, 1)); for (const [k, l] of [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]) T.push((a + k) / N, (b + l) / N); }
    heads.push([cx, cz]); const rope = (f) => cables.push(new TubeGeometry(new CatmullRomCurve3([-1, -0.5, 0, 0.5, 1].map((t) => new Vector3(...f(t)).add(new Vector3(0, 0.05, 0)))), 6, 0.07, 4)); rope((t) => at(t, -1)); rope((t) => at(-1, t)); if (i === nx - 1) rope((t) => at(1, t)); if (j === nz - 1) rope((t) => at(t, 1));   // the edge cables
    for (const [u, v] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) posts.push([cx + u * dx / 2 * 0.97, cz + v * dz / 2 * 0.97]); } }
  const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new Float32BufferAttribute(T, 2)); { const g2 = mergeVertices(geo, 0.01); geo.copy(g2); } geo.computeVertexNormals(); const mat = new MeshStandardMaterial({ color: '#eee2c8', map: clothTexture(), roughness: 0.85, side: DoubleSide, emissive: '#ffd59a', emissiveIntensity: 0 }), m = new Mesh(geo, mat); m.castShadow = true; g.add(m);
  const c = new InstancedMesh(new CylinderGeometry(0.16, 0.2, 11, 8).translate(0, 6, 0), new MeshStandardMaterial({ color: '#d8d6cf', roughness: 0.5 }), posts.length), d = new Object3D(); posts.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); c.setMatrixAt(i, d.matrix); }); g.add(c);
  // the mast under each peak, its cap standing out of the cloth
  const steel = new MeshStandardMaterial({ color: '#8d8b84', roughness: 0.45, metalness: 0.5 }), mast = mergeGeometries([new CylinderGeometry(0.13, 0.18, 14.6, 8).translate(0, 7.3, 0), new CylinderGeometry(0.2, 0.62, 0.3, 10).translate(0, 14.3, 0), new CylinderGeometry(0.02, 0.09, 0.8, 6).translate(0, 14.95, 0)]), h = new InstancedMesh(mast, steel, heads.length);
  heads.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); h.setMatrixAt(i, d.matrix); }); h.frustumCulled = c.frustumCulled = false; g.add(h, new Mesh(mergeGeometries(cables), steel));
  g.traverse((o) => { o.userData.noCollide = true; }); g.userData.applyColors = () => { mat.emissiveIntensity = 0.1 * U.uLamp.value; }; return g;
}
