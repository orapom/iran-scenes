// The ground of the garden: the court round the pavilion and the walks along the pool, of pale grey-buff stone slabs,
// the kerbs, the planted strip between the two walks, and the dusty beds under the pines. Refs w01, c32, c36, c07.
import { Mesh, Group, MeshStandardMaterial, PlaneGeometry, CanvasTexture, SRGBColorSpace, RepeatWrapping, Vector2, Float32BufferAttribute } from 'three';
import { rng } from '../../../tex.js';
import { pavingTextures } from '../tex.js';
import { ZF, POOL, WALK, COURT_X, SOUTH, WALLS, TURN, SARDAR } from '../layout.js';
import { box, merge } from '../geom.js';
import { litPatch } from '../kahgel.js';
import { shared } from '../context.js';

export const meta = {
  id: 'dowlatabad-garden/ground', name: { fa: 'محوطه و خیابان‌های باغ', en: 'Court, walks and beds' }, kind: 'terrain', place: 'dowlatabad-garden', made: 'code',
  size: { w: 116, d: 279, h: 0.2 }, sources: ['places/dowlatabad-garden/NOTES.md', 'refs w01, c32, c36, c07'], budget: { tris: 400 },
};
function soilTexture() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(88);
  g.fillStyle = '#8f7a5c'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '112,94,68' : '168,148,114'},${0.08 + r() * 0.15})`; g.beginPath(); g.ellipse(r() * S, r() * S, 4 + r() * 30, 3 + r() * 18, r() * 3, 0, 6.28); g.fill(); }
  for (let k = 0; k < 7000; k++) {
    const x = r() * S, y = r() * S, patch = Math.sin(x * 0.0245) * Math.cos(y * 0.0245) + Math.sin(x * 0.049 + y * 0.0245);
    if (patch < 0.1 && r() < 0.7) continue;
    const L = 0.6 + r() * 0.6; g.strokeStyle = `rgba(${Math.round(98 * L)},${Math.round(118 * L)},${Math.round(50 * L)},.8)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 3 - r() * 6); g.stroke();
  }
  for (let k = 0; k < 1600; k++) { g.strokeStyle = `rgba(${r() < 0.5 ? '120,95,60' : '70,58,40'},.6)`; const x = r() * S, y = r() * S, a = r() * 6.28; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); g.stroke(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(1 / 6, 1 / 6); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t;
}
const planar = (g) => { const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getZ(i); } g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); return g; };
const flat = (xa, xb, za, zb, y = 0) => { const g = new PlaneGeometry(xb - xa, zb - za); g.rotateX(-Math.PI / 2); g.translate((xa + xb) / 2, y, (za + zb) / 2); return planar(g.toNonIndexed()); };
export function build(ctx) {
  const { U } = shared(ctx), G = new Group(), pv = pavingTextures(), N = SARDAR.z, ends = POOL.z0 + POOL.cope, zc = POOL.z1 - POOL.cope;
  const pave = new MeshStandardMaterial({ map: pv.map, roughnessMap: pv.roughnessMap, normalMap: pv.normalMap, roughness: 1, normalScale: new Vector2(0.6, 0.6), color: 0xccccd0 }); litPatch(pave, U, 'pave', 0.6);
  const L = [flat(-COURT_X, COURT_X, SOUTH, zc), flat(-WALK.a, WALK.a, ends, N)];
  for (const s of [-1, 1]) { const f = (a, b, za, zb) => L.push(flat(Math.min(s * a, s * b), Math.max(s * a, s * b), za, zb)); f(WALK.a, WALK.b, zc, N); f(WALK.c, WALK.d, zc, TURN); f(WALK.b, WALK.c, TURN - 1.6, TURN); f(WALK.b, COURT_X, N - 7, N); f(COURT_X, 55, SOUTH, SOUTH + 5); }
  const walk = new Mesh(merge(L), pave); walk.receiveShadow = true; walk.name = 'pave'; G.add(walk);
  const soilM = new MeshStandardMaterial({ map: soilTexture(), roughness: 0.97 }); litPatch(soilM, U, 'soil', 0.3);
  const y = -0.04, S = [], out = 230, holes = [WALLS.south - 1, WALLS.north + 1];
  for (const s of [-1, 1]) { const f = (a, b, za, zb) => S.push(flat(Math.min(s * a, s * b), Math.max(s * a, s * b), za, zb, y)); f(COURT_X, 60, SOUTH + 5, zc); f(WALK.d, 60, zc, TURN); f(WALK.b, WALK.c, zc, TURN - 1.6); f(WALK.b, 60, TURN, N - 7); f(COURT_X, 60, N - 7, N); f(60, out, -330, 330); }
  S.push(flat(-60, 60, N, 330, y), flat(-60, 60, -330, SOUTH, y));
  const soil = new Mesh(merge(S), soilM); soil.receiveShadow = true; soil.name = 'soil'; soil.frustumCulled = false; const { eye } = shared(ctx); soil.onBeforeRender = (r, s, cam) => { if (cam.isPerspectiveCamera && cam.position.y > 0) eye.copy(cam.position); }; G.add(soil);
  // the low stone kerbs of the beds
  const km = new MeshStandardMaterial({ color: 0xa89a86, roughness: 0.9 }); litPatch(km, U, 'kerb', 0.3); const K = [];
  for (const s of [-1, 1]) { const k = (x, za, zb) => K.push(box(s * x - 0.05, s * x + 0.05, -0.04, 0.09, za, zb)); k(WALK.b, zc, TURN - 1.6); k(WALK.c, zc, TURN - 1.6); k(WALK.d, zc, TURN); k(WALK.b, TURN, N - 7); K.push(box(Math.min(s * WALK.d, s * COURT_X), Math.max(s * WALK.d, s * COURT_X), -0.04, 0.09, zc - 0.07, zc + 0.07), box(s * COURT_X - 0.07, s * COURT_X + 0.07, -0.04, 0.09, SOUTH + 5, zc), box(s * COURT_X - 0.07, s * COURT_X + 0.07, -0.04, 0.05, N - 7, N), box(Math.min(s * WALK.b, s * COURT_X), Math.max(s * WALK.b, s * COURT_X), -0.04, 0.05, N - 7.07, N - 6.93), box(Math.min(s * 10.8, s * COURT_X), Math.max(s * 10.8, s * COURT_X), -0.04, 0.05, N - 0.07, N + 0.07)); }
  const kerbs = new Mesh(merge(K), km); kerbs.receiveShadow = true; kerbs.name = 'kerbs'; G.add(kerbs);
  G.userData.holes = holes; return G;
}
