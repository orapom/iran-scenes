// The great tent roofs over the streets round the enclosure (b03, b07, b10, b11): buff membranes in a grid of shallow
// four-sided peaks on steel masts, along the north (two rows, wide) and the north-east; long metal roofs (SHEDS) east and south; gaps where the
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
export const TENTS = [[-79, 7, -114, -70.5, 4, 2], [21, 107, -114, -70.5, 4, 2], [72, 98, -68, -10, 2, 5]];
// long ribbed metal roofs, cream, with a low ridge (b07, b08): in front of the enclosure and along its south side; x0, x1, z0, z1
export const SHEDS = [[72, 98, 9, 78], [-36, 13, 51.5, 64.5], [-36, 13, 65, 78], [15, 71, 51.5, 64.5], [15, 71, 65, 78], [71.5, 99, -8, 7]];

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
  // the sheds: ribs across the slope drawn in the shader, a fascia along the eaves, posts beneath
  { const Q = [], V = [], quad = (a, b, c, d) => Q.push(...a, ...b, ...c, ...a, ...c, ...d), rail = new CylinderGeometry(0.14, 0.14, 11, 6).translate(0, 5.5, 0);
    for (const [x0, x1, z0, z1] of SHEDS) { const long = x1 - x0 > z1 - z0, y = 11.2, r = y + (long ? z1 - z0 : x1 - x0) * 0.09, p = (u, v, h) => (long ? [x0 + (x1 - x0) * u, h, z0 + (z1 - z0) * v] : [x0 + (x1 - x0) * v, h, z0 + (z1 - z0) * (1 - u)]);
      quad(p(0, 0.5, r), p(0, 1, y), p(1, 1, y), p(1, 0.5, r)); quad(p(0, 0, y), p(0, 0.5, r), p(1, 0.5, r), p(1, 0, y)); quad(p(0, 1, y), p(0, 1, y - 0.7), p(1, 1, y - 0.7), p(1, 1, y)); quad(p(1, 0, y), p(1, 0, y - 0.7), p(0, 0, y - 0.7), p(0, 0, y));
      for (const u of [0, 1]) Q.push(...p(u, 0, y - 0.7), ...p(u, 1, y - 0.7), ...p(u, 0.5, r)); const n = Math.round(Math.max(x1 - x0, z1 - z0) / 7); for (let i = 0; i <= n; i++) for (const v of [0.02, 0.98]) V.push(p(i / n, v, 0)); }
    const sg = new BufferGeometry(); sg.setAttribute('position', new Float32BufferAttribute(Q, 3)); sg.computeVertexNormals(); const sm = new MeshStandardMaterial({ color: '#d9cfb8', roughness: 0.55, metalness: 0.15, side: DoubleSide });
    sm.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSw, vSn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSw = position; vSn = normal;'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSw, vSn;').replace('#include <color_fragment>', `#include <color_fragment>
      { float c = abs(vSn.x) > abs(vSn.z) ? vSw.z : vSw.x, w = fwidth(c), k = 1.0 - smoothstep(0.15, 0.5, w), r = abs(fract(c / 0.9) - 0.5), pan = fract(sin(floor(c / 5.4) * 12.9) * 43758.5); diffuseColor.rgb *= (0.9 + 0.16 * pan) * mix(0.95, mix(0.62, 1.03, smoothstep(0.03, 0.09, r)), k) * (0.94 + 0.06 * sin(c * 0.37)); }`); };
    const roof = new Mesh(sg, sm); roof.name = 'sheds'; roof.castShadow = true; g.add(roof); const pm = new InstancedMesh(rail, new MeshStandardMaterial({ color: '#c9c4b6', roughness: 0.6 }), V.length), d = new Object3D(); V.forEach(([x, , z], i) => { d.position.set(x, 0, z); d.updateMatrix(); pm.setMatrixAt(i, d.matrix); }); pm.frustumCulled = false; g.add(pm); }
  // the mast under each peak, its cap standing out of the cloth
  const steel = new MeshStandardMaterial({ color: '#8d8b84', roughness: 0.45, metalness: 0.5 }), mast = mergeGeometries([new CylinderGeometry(0.13, 0.18, 14.6, 8).translate(0, 7.3, 0), new CylinderGeometry(0.2, 0.62, 0.3, 10).translate(0, 14.3, 0), new CylinderGeometry(0.02, 0.09, 0.8, 6).translate(0, 14.95, 0)]), h = new InstancedMesh(mast, steel, heads.length);
  heads.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); h.setMatrixAt(i, d.matrix); }); h.frustumCulled = c.frustumCulled = false; g.add(h, new Mesh(mergeGeometries(cables), steel));
  g.traverse((o) => { o.userData.noCollide = true; }); g.userData.applyColors = () => { mat.emissiveIntensity = 0.1 * U.uLamp.value; }; return g;
}
