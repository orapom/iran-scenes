// Grass on the palace today: green and straw tufts along the wall feet and in the hall floor's worn places (b052, f110,
// f219), and rooted on the broken tops (f003, f219: whole mounds of it on the SE side). Drawn only from near by.
import { Group, InstancedMesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Object3D, Color, Vector3 } from 'three';
import { WIND } from '../landscape.js';
import { fbm } from '../site.js';
import { mulberry } from './plan.js';

export const meta = {
  id: 'bishapur/palace-plants', name: { fa: 'علف‌های کف و دیوارهای کاخ', en: 'Palace: grass on floors and wall tops' },
  kind: 'plant', place: 'bishapur', made: 'code',
  size: { w: 118, d: 80, h: 0.4 },
  sources: ['b052', 'f110', 'f219', 'f003', 'places/bishapur/NOTES.md#palace'],
  budget: { tris: 300000 },
};

function tuft(r, blades) {
  const P = [], T = [];
  for (let b = 0; b < blades; b++) {
    const a = r() * 6.283, d = Math.sqrt(r()) * 0.2, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.05 + r() * 0.12, l = 0.5 + r() * 1.1, w = 0.005 + r() * 0.005, ca = -Math.sin(a) * w, sa = Math.cos(a) * w, mx = x + Math.cos(a) * h * l * 0.35, mz = z + Math.sin(a) * h * l * 0.35, tx = x + Math.cos(a) * h * l, tz = z + Math.sin(a) * h * l;
    P.push(x - ca, 0, z - sa, x + ca, 0, z + sa, mx + ca * 0.7, h * 0.6, mz + sa * 0.7, x - ca, 0, z - sa, mx + ca * 0.7, h * 0.6, mz + sa * 0.7, mx - ca * 0.7, h * 0.6, mz - sa * 0.7, mx - ca * 0.7, h * 0.6, mz - sa * 0.7, mx + ca * 0.7, h * 0.6, mz + sa * 0.7, tx, h, tz); T.push(0, 0, 0.6, 0, 0.6, 0.6, 0.6, 0.6, 1);
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aT', new Float32BufferAttribute(T, 1)); const n = new Float32Array(P.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('normal', new Float32BufferAttribute(n, 3)); return g;
}

export function build(ctx = {}) {
  const G = new Group(); G.name = 'palace-plants'; if (ctx.era === 'complete') return G;
  const r = mulberry(2917), at = [], green = [0.24, 0.34, 0.09], dry = [0.5, 0.44, 0.25];
  const put = (x, y, z, s, g) => at.push([x, y, z, s, g]);
  for (const f of ctx.faces || []) {   // the wall feet
    if (f.lo0 > 0.05) continue; const l = f.u1 - f.u0, n = l * 7 * Math.max(0, fbm(f.u0 * 0.3 + f.c, f.c * 0.7, 2) * 3 - 0.95);
    for (let k = Math.floor(n + r()); k > 0; k--) { const u = f.u0 + r() * l, o = f.c + (f.n[0] + f.n[1]) * (0.04 + Math.pow(r(), 2) * 0.55); f.n[0] ? put(o, -0.02, u, 0.7 + r() * 1.0, r() < 0.7) : put(u, -0.02, o, 0.7 + r() * 1.0, r() < 0.7); }
  }
  for (const [x0, z0, x1, z1, h0, h1, h2, h3] of ctx.tops || []) { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, se = cz > 8 ? 0.1 : 0, n = (x1 - x0) * (z1 - z0) * 9 * Math.max(0, fbm(cx * 0.35 + 5, cz * 0.35, 2) + se - 0.5) * 2; for (let k = Math.floor(n + r()); k > 0; k--) put(x0 + (x1 - x0) * r(), (h0 + h1 + h2 + h3) / 4 - 0.03, z0 + (z1 - z0) * r(), 0.8 + r() * 1.1, r() < 0.45); }
  for (let i = 0; i < 15000; i++) { const x = (r() - 0.5) * 38, z = (r() - 0.5) * 40; if (!(Math.abs(x) < 11.3 && Math.abs(z) < 11.4 || Math.abs(x) < 18.2 && Math.abs(z) < 4.4 || Math.abs(z) < 19 && Math.abs(x) < 4.1)) continue; if (fbm(x * 0.4 + 40, z * 0.4, 3) + Math.max(0, Math.hypot(x, z) - 9) * 0.016 > 0.605) put(x, -0.02, z, 0.45 + r() * 0.8, r() < 0.85); }
  for (let i = 0; i < 9000; i++) { const x = -44.4 + r() * 19.3, z = -31 + r() * 45, f = fbm(x * 0.22 + 3, z * 0.22, 3); if (f > 0.55) put(x, -0.04, z, 0.5 + r() * 0.8, r() < 0.8); }
  const mat = new MeshStandardMaterial({ roughness: 0.9, side: 2 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.uWind = WIND; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind; attribute float aT; varying float vT;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvT = aT; vec3 rW = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float sw = (sin(uWind * 2.1 + rW.x * .6 + rW.z * .4) * .6 + sin(uWind * 3.7 + rW.z) * .4) * .035 * aT; transformed.x += sw; transformed.z += sw * .5;`); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 0.5 + 0.6 * vT;'); };
  mat.customProgramCacheKey = () => 'bsp-palace-grass';
  // in patches 12 m square, each drawn only from within 48 m
  const g = tuft(r, 10), o = new Object3D(), c = new Color(), cells = new Map();
  for (const q of at) { const k = Math.floor(q[0] / 12) + ',' + Math.floor(q[2] / 12); if (!cells.has(k)) cells.set(k, []); cells.get(k).push(q); }
  for (const L of cells.values()) {
    const im = new InstancedMesh(g, mat, L.length);
    L.forEach(([x, y, z, s, gr], i) => { o.position.set(x, y, z); o.rotation.y = r() * 6.3; o.scale.set(s, s * (0.75 + r() * 0.5), s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); const k = 0.8 + r() * 0.5, q = gr ? green : dry; im.setColorAt(i, c.setRGB(q[0] * k, q[1] * k, q[2] * k)); });
    im.receiveShadow = true; im.userData.noCollide = true; im.name = 'palace-grass'; im.computeBoundingSphere(); G.add(im);
  }
  const p = new Vector3();
  G.userData.near = (cam) => { G.updateWorldMatrix(true, false); G.worldToLocal(p.copy(cam.position)); for (const m of G.children) m.visible = p.distanceTo(m.boundingSphere.center) < 48 + 9; };
  return G;
}
