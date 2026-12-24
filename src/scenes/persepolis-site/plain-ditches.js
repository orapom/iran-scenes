// The ditches and canals of the plain as built: two low banks of thrown-up earth and the water between them, along the lines of plain-plan.js, and the shallow water of the southern hollow with its reeds. The banks lie on the land
// (nothing is cut), so the water stands a hand over it. Depth, banks and slabs of the crossings are ours.
import { BufferGeometry, Float32BufferAttribute, Mesh, MeshStandardMaterial } from 'three';
import { terraceGroup } from './frame.js';
import { rnd, vn } from './tachara-geo.js';
import { GB } from './geo.js';
import { DITCHES, HOLLOW, landC } from './plain-plan.js';
import { scrubOn } from './scrub.js';
import { groundMaterial } from './ground.js';
import { plainSoil } from './plain-soil.js';
import { lampU } from './stone.js';

// still water: dark at one's feet, the sky's colour farther off; a slow ripple breaks the light
export function waterMat() {
  const m = new MeshStandardMaterial({ color: 0x3a3c30, roughness: 0.4, metalness: 0 });
  m.onBeforeCompile = (sh) => { sh.uniforms.sunB = lampU.sunB; sh.uniforms.lampK = lampU.lampK; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQw;').replace('#include <project_vertex>', '#include <project_vertex>\nvQw = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vQw; uniform float sunB, lampK;').replace('#include <opaque_fragment>', `{ vec3 V9 = normalize(cameraPosition - vQw); float fr = 0.06 + 0.94 * pow(1.0 - clamp(V9.y + 0.02 * sin(vQw.x * 1.7 + vQw.z * 2.3), 0.0, 1.0), 3.0); vec3 sky = mix(vec3(0.17, 0.24, 0.32), vec3(0.42, 0.47, 0.5), pow(1.0 - clamp(V9.y, 0.0, 1.0), 4.0)) * sunB * (1.0 - 0.97 * clamp(lampK, 0.0, 1.0)); outgoingLight = mix(outgoingLight, sky, clamp(fr, 0.0, 0.9)); }\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'pss-still-water'; return m;
}
export function plainDitches(era = 'today') {
  const site = terraceGroup('west-ditches'); if (era !== 'complete') return site; const g = new GB([['color', 3]]), w = [], wn = [];
  const C = { color: [0.24, 0.19, 0.13] };
  for (const [hw, ...P] of DITCHES) { const off = [-hw - 1.6, -hw - 0.75, -hw - 0.2, -hw + 0.05, hw - 0.05, hw + 0.2, hw + 0.75, hw + 1.6], up = [-0.06, 0.3, 0.27, 0.02, 0.02, 0.27, 0.3, -0.06];
    for (let k = 1; k < P.length; k++) { const [a, b] = P[k - 1], [c, d] = P[k], L = Math.hypot(c - a, d - b), n = Math.max(1, Math.round(L / (L > 200 ? 7 : 4))), tx = (c - a) / L, tz = (d - b) / L, at = (s, o, h) => { const x = a + tx * s - tz * o, z = b + tz * s + tx * o, lift = h > 0.1 ? h * (0.75 + 0.6 * vn(x * 0.3, z * 0.3, 3)) : h; return [x, landC(x, z) + lift, z]; };
      for (let i = 0; i < n; i++) { const s0 = L * i / n, s1 = L * (i + 1) / n; for (let q = 0; q < 7; q++) { if (q === 3) continue; g.quad(at(s0, off[q], up[q]), at(s0, off[q + 1], up[q + 1]), at(s1, off[q + 1], up[q + 1]), at(s1, off[q], up[q]), null, C, C, C, C); } const A = at(s0, -hw, 0.09), B = at(s0, hw, 0.09), E = at(s1, hw, 0.09), F = at(s1, -hw, 0.09), y0 = Math.max(A[1], B[1]), y1 = Math.max(E[1], F[1]); A[1] = B[1] = y0; E[1] = F[1] = y1; w.push(...A, ...B, ...E, ...A, ...E, ...F); for (let q = 0; q < 6; q++) wn.push(0, 1, 0); } } }
  // the wall of good masonry about 100 m west of the terrace and parallel to it, seen over about 1 km, that held the plain level (Tajvidi 1976, pp. 69-71, fig. 25: M; how high it stood: ours); open at the way to the stair
  { const K = { color: [0.42, 0.38, 0.33] }, X = -110.5, t = 0.55; for (let z = -556; z < 494; z += 6) { if (Math.abs(z + 3) < 13) continue; const z1 = z + 6, y0 = landC(X, z), y1 = landC(X, z1), q = (x, y, e) => [x, y, e], h = 0.5; g.quad(q(X - t, y0 + h, z), q(X + t, y0 + h, z), q(X + t, y1 + h, z1), q(X - t, y1 + h, z1), null, K, K, K, K); for (const s of [-1, 1]) g.quad(q(X + s * t, y0 - 0.6, z), q(X + s * t, y0 + h, z), q(X + s * t, y1 + h, z1), q(X + s * t, y1 - 0.6, z1), null, K, K, K, K); } }
  const geo = g.build(), p = geo.attributes.position, nn = geo.attributes.normal, ix = p.array, nr = nn.array; for (let i = 0; i < p.count; i += 3) if (nr[i * 3 + 1] < 0) { for (let c = 0; c < 3; c++) { const t = ix[i * 3 + 3 + c]; ix[i * 3 + 3 + c] = ix[i * 3 + 6 + c]; ix[i * 3 + 6 + c] = t; } for (let c = 0; c < 9; c++) nr[i * 3 + c] *= -1; }
  const bank = new Mesh(geo, plainSoil(groundMaterial('soil', true))); bank.name = 'west-ditch-banks'; bank.receiveShadow = true; site.add(bank);
  // the hollow: a level sheet, its shore where the ground comes through
  { const N = 40, y = landC(HOLLOW.x, HOLLOW.z) + 0.55; for (let i = 0; i < N; i++) { const q = (k) => { const t = k / N * 6.2832; return [HOLLOW.x + Math.cos(t) * HOLLOW.rx * 1.15, y, HOLLOW.z + Math.sin(t) * HOLLOW.rz * 1.15]; }; w.push(HOLLOW.x, y, HOLLOW.z, ...q(i + 1), ...q(i)); for (let k = 0; k < 3; k++) wn.push(0, 1, 0); } }
  const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(w, 3)); wg.setAttribute('normal', new Float32BufferAttribute(wn, 3)); { const q = wg.attributes.position.array; for (let i = 0; i < q.length; i += 9) { const uy = (q[i + 5] - q[i + 2]) * (q[i + 6] - q[i]) - (q[i + 3] - q[i]) * (q[i + 8] - q[i + 2]); if (uy < 0) for (let c = 0; c < 3; c++) { const t = q[i + 3 + c]; q[i + 3 + c] = q[i + 6 + c]; q[i + 6 + c] = t; } } }
  const water = new Mesh(wg, waterMat()); water.name = 'west-ditch-water'; water.receiveShadow = true; water.userData.noCollide = true; site.add(water);
  // reeds round the hollow and here and there on the canals
  const r = rnd(5.5), L = []; for (let i = 0; i < 900; i++) { const t = r() * 6.2832, q = 0.86 + 0.42 * r(), x = HOLLOW.x + Math.cos(t) * HOLLOW.rx * q, z = HOLLOW.z + Math.sin(t) * HOLLOW.rz * q; if (vn(x * 0.12, z * 0.12, 6) < 0.42) continue; L.push([x, landC(x, z) - 0.05, z, 0.35 + 0.45 * r(), 0.6 + 0.4 * r()]); }
  for (const [hw, ...P] of DITCHES) { if (hw < 0.9) continue; for (let k = 1; k < P.length; k++) { const [a, b] = P[k - 1], [c, d] = P[k], D = Math.hypot(c - a, d - b); for (let s = 0; s < D; s += 2.2) { if (vn((a + s) * 0.05, b * 0.05 + s * 0.05, 9) < 0.55) continue; const o = (r() < 0.5 ? -1 : 1) * (hw + 0.1 + r() * 0.5), x = a + (c - a) * s / D - (d - b) / D * o, z = b + (d - b) * s / D + (c - a) / D * o; L.push([x, landC(x, z) + 0.1, z, 0.22 + 0.3 * r(), 0.6 + 0.4 * r()]); } } }
  scrubOn(site, L, 'west-reeds', false); return site;
}
export const meta = {
  id: 'persepolis-site/plain-ditches', name: { fa: 'جوی‌ها و آبراهه‌های دشت', en: 'The plain\'s ditches and canals' }, kind: 'water', place: 'persepolis-site', made: 'code',
  size: { w: 860, d: 1120, h: 0.4 }, sources: ['places/persepolis-site/NOTES.md#the-plain-as-built'], budget: { tris: 60000 },
};
export function build(ctx = {}) { return plainDitches(ctx.era ?? 'complete'); }
