// The land round the cave: the valley of Tang-e Chogan with its fields, the river's gravel bed, the villages and the range across it. Heights are
// SRTM 1 arc-second (dem.js), river, road, path and villages OpenStreetMap's (osm.js); fields, trees and shrubs are laid out by rule after view-out-plain.
import { BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, Group, InstancedMesh, Matrix4, Mesh, MeshLambertMaterial, Quaternion, SRGBColorSpace, Vector3 } from 'three';
import { fbm, noise2, rng } from '../../tex.js';
import { DEM } from './dem.js';
import { PATH, RIVER, RIVERUP, ROAD, VILLAGES } from './osm.js';
import { bytes } from './light.js';
import { toScene, toTrue } from './plan.js';
import { shared } from './shared.js';
export const meta = {
  id: 'shapur-cave/land', name: { fa: 'دره، رودخانه و کوه روبه‌رو', en: 'Valley, river and the range across' }, kind: 'terrain', place: 'shapur-cave', made: 'code', generator: 'src/scenes/shapur-cave/gen/make-dem.py',
  size: { w: 7200, d: 7200, h: 1100 }, sources: ['places/shapur-cave/NOTES.md#outside'], budget: { tris: 130000 },
};
const H = new Int16Array(bytes(DEM.b64).buffer), N = DEM.n;
export function height(e, s) {      // metres over the first terrace at a true point (east, south)
  const u = Math.min(N - 1.001, Math.max(0, (e - DEM.x0) / DEM.d)), v = Math.min(N - 1.001, Math.max(0, (s - DEM.z0) / DEM.d)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i;
  return (a + b <= 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + N] - H[k]) * b : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - a) + (H[k + 1] - H[k + N + 1]) * (1 - b)) / 10;      // (as the mesh is cut)
}
export const heightAt = (x, z) => height(...toTrue(x, z));      // the same in the scene's frame
function paint() {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), k = S / (DEM.d * (N - 1)), X = (e) => (e - DEM.x0) * k, Y = (s) => (s - DEM.z0) * k, r = rng(77), n = noise2(5, 128), n2 = noise2(9, 128);
  const im = x.createImageData(S, S), D = im.data; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const e = DEM.x0 + i / k, s = DEM.z0 + j / k, gx = (height(e + 20, s) - height(e - 20, s)) / 40, gz = (height(e, s + 20) - height(e, s - 20)) / 40, st = Math.min(1, Math.hypot(gx, gz) * 1.1), a = fbm(n, i / 46, j / 46, 4), b = fbm(n2, i / 7, j / 7, 3), l = 0.84 + 0.36 * a + 0.24 * (b - 0.5);
    const h = height(e, s), band = Math.sin((h + 30 * a) / 7) * 0.05 * st; D.set([(188 - 30 * st) * (l + band), (167 - 29 * st) * (l + band), (138 - 24 * st) * (l + band), 255], (j * S + i) * 4);
  } x.putImageData(im, 0, 0);
  const line = (P, w, col) => { x.strokeStyle = col; x.lineWidth = w * k; x.lineJoin = x.lineCap = 'round'; x.beginPath(); P.forEach(([e, s], i) => (i ? x.lineTo(X(e), Y(s)) : x.moveTo(X(e), Y(s)))); x.stroke(); };
  // shrubs: one here and there on the slopes, thick on the high ground behind the cliff (satellite picture)
  for (let i = 0; i < 90000; i++) { const e = DEM.x0 + r() * 7200, s = DEM.z0 + r() * 7200, h = height(e, s), hi = h > 60 ? 1 : h < -395 ? 0.06 : 0.34; if (r() > hi * (0.4 + 1.1 * n(e / 160, s / 160))) continue; x.fillStyle = `rgba(${66 + r() * 26},${74 + r() * 22},${46 + r() * 16},${0.55 + r() * 0.4})`; x.beginPath(); x.arc(X(e), Y(s), k * (1 + 1.7 * r()), 0, 7); x.fill(); }
  // the river's course: broad pale gravel with a thin thread of water
  const all = RIVER; line(all, 150, 'rgba(206,190,160,.55)'); line(all, 96, 'rgba(214,202,178,.9)'); line(RIVERUP, 70, 'rgba(210,196,170,.8)');
  // fields and orchards on the flat ground on both sides, in blocks along the river
  const near = (e, s) => { let d = 1e9; for (let i = 1; i < all.length; i++) { const [a, b] = all[i - 1], [p, q] = all[i], u = p - a, v = q - b, t = Math.min(1, Math.max(0, ((e - a) * u + (s - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(e - a - t * u, s - b - t * v)); } return d; };
  for (let e = -3300; e < 3300; e += 92) for (let s = 700; s < 3600; s += 74) { const u = e + (r() - 0.5) * 34 + s * 0.15, v = s + (r() - 0.5) * 24, d = near(u, v), sl = Math.hypot(height(u + 60, v) - height(u - 60, v), height(u, v + 60) - height(u, v - 60)) / 120; if (d < 85 || d > 900 * (0.65 + 0.7 * n(u / 500, v / 500)) || sl > 0.09 || r() < 0.05) continue;
    const g = r(), w = 90 + r() * 10, q = 72 + r() * 8, orch = g < 0.62; x.save(); x.translate(X(u), Y(v)); x.rotate(-0.15 + (r() - 0.5) * 0.12); x.fillStyle = orch ? `rgba(${50 + r() * 22},${68 + r() * 22},${40 + r() * 12},.93)` : g < 0.8 ? `rgba(${120 + r() * 26},${126 + r() * 18},70,.8)` : `rgba(${176 + r() * 30},${150 + r() * 24},106,.8)`; x.fillRect(-w / 2 * k, -q / 2 * k, w * k, q * k); if (orch) { x.fillStyle = 'rgba(150,140,104,.32)'; for (let a = -w / 2 + 5; a < w / 2; a += 9) x.fillRect(a * k, -q / 2 * k, 2.4 * k, q * k); } x.restore(); }
  line(all, 9, 'rgba(120,132,118,.75)'); line(ROAD, 9, 'rgba(120,114,108,.9)'); line(ROAD.map(([a, b]) => [a, b]), 2, 'rgba(160,154,146,.8)');
  for (const [, e, s] of VILLAGES) { x.fillStyle = 'rgba(186,170,142,.55)'; x.beginPath(); x.ellipse(X(e), Y(s), 230 * k, 80 * k, 0.1, 0, 7); x.fill(); }
  line(PATH, 3.4, 'rgba(222,200,160,.85)');
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
export function* steps(ctx) {
  const g = new Group(), n = N * N, P = new Float32Array(n * 3), U = new Float32Array(n * 2), I = []; g.name = 'land';
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k++) { const [x, z] = toScene(DEM.x0 + i * DEM.d, DEM.z0 + j * DEM.d); P.set([x, H[k] / 10 - (x > -66 && x < 88 && z > -50 && z < 54 ? 16 : 0.4), z], k * 3); U.set([i / (N - 1), 1 - j / (N - 1)], k * 2); }
  const at = (k, a, b, c, d) => { const x = P[k * 3], z = P[k * 3 + 2]; return x > a && x < b && z > c && z < d; }, hole = (k) => at(k, -62, 84, -46, 50), over = (k) => at(k, -58, 80, -50, 6);
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N, d = c + 1; if ((hole(a) && hole(b) && hole(c) && hole(d)) || over(a) || over(b) || over(c) || over(d)) continue; I.push(a, c, b, b, c, d); }
  const q = new BufferGeometry(); q.setAttribute('position', new BufferAttribute(P, 3)); q.setAttribute('uv', new BufferAttribute(U, 2)); q.setIndex(new BufferAttribute(new Uint32Array(I), 1)); q.computeVertexNormals(); yield;
  const s = shared(ctx), mat = new MeshLambertMaterial({ map: paint() }); mat.onBeforeCompile = (sh) => { sh.uniforms.tRock = { value: s.tex.rock }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;').replace('#include <project_vertex>', '#include <project_vertex>\nvL = position.xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL; uniform sampler2D tRock;').replace('#include <map_fragment>', '#include <map_fragment>\n{ float a = texture2D(tRock, vL / 9.0).b, b = texture2D(tRock, vL / 61.0 + 0.3).b; diffuseColor.rgb *= 0.62 + 0.38 * a + 0.36 * b; }'); }; mat.customProgramCacheKey = () => 'cave-land'; yield;
  const land = new Mesh(q, mat); land.receiveShadow = false; g.add(land);
  // the villages: low flat-roofed houses, pale and a few with tin roofs
  const r = rng(12), B = []; for (const [, e, z] of VILLAGES) for (let i = 0; i < 130; i++) { const a = r() * 7, d = Math.sqrt(r()), u = e + Math.cos(a) * d * 260, v = z + Math.sin(a) * d * 95; B.push([u, v]); }
  const h = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshLambertMaterial(), B.length), m = new Matrix4(), Q = new Quaternion(), up = new Vector3(0, 1, 0); B.forEach(([u, v], i) => { const [x, z] = toScene(u, v), k = 3.2 + r() * 1.6; m.compose(new Vector3(x, height(u, v) + k / 2 - 0.6, z), Q.setFromAxisAngle(up, 0.3 + (r() < 0.5 ? 0 : 1.57) + r() * 0.2), new Vector3(7 + r() * 8, k, 6 + r() * 6)); h.setMatrixAt(i, m); h.setColorAt(i, new Color(r() < 0.18 ? 0xd9dcda : r() < 0.5 ? 0xc3b08f : 0xb29d7c)); });
  h.name = 'villages'; if (s.era !== 'complete') g.add(h);
  // the footpath: a trodden band laid on the ground
  if (s.era !== 'complete') { const W = 0.8, V = [], J = []; let k = 0; for (let i = 1; i < PATH.length; i++) { const [a, b] = PATH[i - 1], [c, d] = PATH[i], l = Math.hypot(c - a, d - b), m = Math.max(1, Math.ceil(l / 6)); for (let t = i > 1 ? 1 : 0; t <= m; t++) { const e = a + (c - a) * t / m, f = b + (d - b) * t / m, nx = -(d - b) / l * W, nz = (c - a) / l * W; for (const o of [-1, 1]) { const [x, z] = toScene(e + nx * o, f + nz * o); V.push(x, height(e + nx * o, f + nz * o) - 0.05, z); } if (k) J.push(k * 2 - 2, k * 2, k * 2 - 1, k * 2 - 1, k * 2, k * 2 + 1); k++; } }
    const p = new BufferGeometry(); p.setAttribute('position', new BufferAttribute(new Float32Array(V), 3)); p.setIndex(J); p.computeVertexNormals(); const pm = new Mesh(p, new MeshLambertMaterial({ color: 0xd8c29a, side: 2 })); pm.name = 'path'; g.add(pm); }
  g.userData.mat = [mat, h.material]; return g;
}
export function build(ctx) { const it = steps(ctx); for (;;) { const r = it.next(); if (r.done) return r.value; } }
