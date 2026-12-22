// The long pool's stonework, from the photos of it empty and full (refs/m08, m15, refs3/flickr_f79, f29): a low, narrow
// rounded coping, inside it a broad pale stone shelf just under the water, then the deep channel (the shelf and the
// floor are drawn by the water itself, ./water.js); across the south end a kerb of big granite blocks and a carved spout
// stone; down the middle a row of eight-sided stone stubs with a broken spray about a metre high.
import { BoxGeometry, CylinderGeometry, SphereGeometry, Shape, ExtrudeGeometry, Mesh, Points, ShaderMaterial, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, CanvasTexture, SRGBColorSpace, RepeatWrapping } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from '../../tex.js';
import { litPatch } from './materials.js';
import { alone } from './alone.js';

export const meta = {
  id: 'golestan-palace/long-pool', name: { fa: 'حوض بلند باغ و فواره‌هایش', en: 'Long pool and its fountains' }, kind: 'water', place: 'golestan-palace', made: 'code',
  size: { w: 6.6, d: 60.8, h: 0.4 }, sources: ['places/golestan-palace/NOTES.md'], budget: { tris: 9000 },
};
// inner width (to the coping), the water's south and north ends, coping width and height, the shelf's width, water level
export const POOL = { w: 6.04, z0: -3, z1: -63, cope: 0.28, top: 0.3, shelf: 0.72, water: 0.19, step: 5.0 };
export const spouts = () => { const L = []; for (let z = POOL.z0 - POOL.step / 2; z > POOL.z1 + 1; z -= POOL.step) L.push(z); return L; };

// a length of coping along z with a rounded back, leaning out a little: stones 1.4 m long with open joints
function copingRun(len, flip, seed) {
  const s = new Shape(), w = POOL.cope, t = POOL.top; s.moveTo(-0.02, -0.4); s.lineTo(w + 0.03, -0.05); s.lineTo(w, t - 0.07); s.quadraticCurveTo(w - 0.02, t, w * 0.55, t); s.quadraticCurveTo(0.02, t, 0, t - 0.06); s.closePath();
  const r = rng(seed), parts = []; let z = 0;
  while (z < len - 0.01) { const l = Math.min(len - z, 1.1 + r() * 0.7), g = new ExtrudeGeometry(s, { depth: l - 0.012, bevelEnabled: false, curveSegments: 4 }); g.translate(0, (r() - 0.5) * 0.008, z); parts.push(g.toNonIndexed()); z += l; }
  const g = mergeGeometries(parts); if (flip) g.rotateY(Math.PI).translate(0, 0, len); return g;
}
// speckled pinkish-grey granite, stained along the water
function granite() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(303);
  g.fillStyle = '#c3b8ab'; g.fillRect(0, 0, S, S);
  for (let k = 0; k < 26000; k++) { g.fillStyle = ['rgba(235,226,214,.5)', 'rgba(110,98,92,.4)', 'rgba(190,150,132,.4)', 'rgba(70,66,64,.35)'][Math.floor(r() * 4)]; const q = 0.6 + r() * 1.8; g.fillRect(r() * S, r() * S, q, q); }
  for (let k = 0; k < 150; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '92,84,74' : '228,222,212'},${0.03 + r() * 0.06})`; g.beginPath(); g.ellipse(r() * S, r() * S, 10 + r() * 70, 6 + r() * 30, r() * 3, 0, 6.28); g.fill(); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 8; return t;
}
export function longPool(U) {
  const hw = POOL.w / 2, len = POOL.z0 - POOL.z1, parts = [];
  parts.push(copingRun(len, false, 5).translate(hw, 0, POOL.z1), copingRun(len, true, 6).translate(-hw, 0, POOL.z1));
  parts.push(copingRun(POOL.w + 2 * POOL.cope, false, 7).rotateY(Math.PI / 2).translate(-hw - POOL.cope, 0, POOL.z1));
  // the south kerb: big blocks, a little higher and wider
  for (let x = -hw - POOL.cope, k = 0; x < hw + POOL.cope - 0.01; k++) { const l = Math.min(hw + POOL.cope - x, [1.5, 1.72, 1.36, 1.6, 1.2][k % 5]); parts.push(new BoxGeometry(l - 0.014, 0.62, 0.34).translate(x + l / 2, 0.02, POOL.z0 + 0.17).toNonIndexed()); x += l; }
  // the spout stone at the middle of the south shelf: a low block with a scooped lip
  { const s = new Shape(); s.moveTo(-0.36, 0); s.lineTo(0.36, 0); s.lineTo(0.33, 0.16); s.lineTo(0.16, 0.16); s.quadraticCurveTo(0, 0.03, -0.16, 0.16); s.lineTo(-0.33, 0.16); s.closePath();
    parts.push(new ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1, curveSegments: 6 }).translate(0, POOL.water - 0.03, POOL.z0 - 0.5).toNonIndexed()); }
  for (const z of spouts()) {
    parts.push(new CylinderGeometry(0.155, 0.185, 0.5, 8).translate(0, 0.09, z).toNonIndexed(), new CylinderGeometry(0.115, 0.155, 0.05, 8).translate(0, 0.365, z).toNonIndexed());
    const hd = new SphereGeometry(0.085, 10, 6), p = hd.attributes.position; for (let i = 0; i < p.count; i++) { const n = 0.85 + 0.2 * Math.sin(p.getX(i) * 57 + p.getZ(i) * 43 + z) * Math.sin(p.getY(i) * 61 + z * 3); p.setXYZ(i, p.getX(i) * n, p.getY(i) * n * 0.7, p.getZ(i) * n); } hd.computeVertexNormals(); parts.push(hd.translate(0, 0.4, z).toNonIndexed());
  }
  const g = mergeGeometries(parts.map((q) => { q.deleteAttribute('uv'); return q; })), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const top = Math.abs(n.getY(i)) > 0.5, ax = Math.abs(n.getX(i)) > 0.5; uv[i * 2] = (ax || top ? p.getZ(i) : p.getX(i)) / 1.9; uv[i * 2 + 1] = (top ? p.getX(i) : p.getY(i)) / 1.9; }
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  const mat = new MeshStandardMaterial({ color: 0xe0d5c8, roughness: 0.75, metalness: 0, map: granite() }); litPatch(mat, U, 'cope', 0.14);
  const mesh = new Mesh(g, mat); mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, spray: spray() };
}
// the spray: drops thrown up from each stub, falling back round it (a closed-form throw per drop in the vertex shader)
function spray() {
  const r = rng(808), pos = [], vel = [], ph = [];
  for (const z of spouts()) for (let k = 0; k < 150; k++) { const a = r() * 6.28, v = 0.12 + r() * r() * 0.5; pos.push(0, 0.42, z); vel.push(Math.cos(a) * v, 3.0 + r() * 1.4, Math.sin(a) * v); ph.push(r()); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('vel', new Float32BufferAttribute(vel, 3)); g.setAttribute('ph', new Float32BufferAttribute(ph, 1));
  const m = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, light: { value: 1 }, px: { value: 1000 } },
    vertexShader: `attribute vec3 vel; attribute float ph; uniform float t, px; varying float vA;
      void main() { float life = 2.0 * vel.y / 9.8 + 0.06, s = fract(t / life + ph) * life; vec3 p = position + vel * s; p.y -= 4.9 * s * s;
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = clamp(px * 0.02 * (0.7 + 0.8 * ph) / -mv.z, 1.0, 5.0); vA = p.y < 0.2 ? 0.0 : 0.85 * min(1.0, 14.0 / -mv.z + 0.25); }`,
    fragmentShader: `uniform float light; varying float vA; void main() { vec2 q = gl_PointCoord - 0.5; float a = smoothstep(0.5, 0.1, length(q)) * vA; if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.93, 0.97, 1.0) * light, a); }` });
  const P = new Points(g, m); P.frustumCulled = false; P.userData.noCollide = true; return P;
}
export function build() { return alone((U) => { const L = longPool(U); L.mesh.add(L.spray); L.mesh.userData.update = (t) => { L.spray.material.uniforms.t.value = t; }; return L.mesh; }); }
