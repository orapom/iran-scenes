// The ground under and round the arch, one sheet on the levels of the measured drawing, let into the land at its edge. Today: beaten buff earth and fine gravel, a trodden path
// along the cross passage, grass where nobody walks, the last of the old gypsum floor between F and G (air photo fig. 4, figs. 8-12). 270: a trodden forecourt; the floor inside is whole.js's.
import { BufferGeometry, Color, Float32BufferAttribute, Group, IcosahedronGeometry, InstancedMesh, Matrix4, Mesh, MeshStandardMaterial } from 'three';
import { fbm, groundY } from '../site.js';
import { fineAt } from '../bank/ground.js';
import { drawn } from '../neighbours/plan.js';
import { tuftGeometry, swayMat } from '../landscape.js';
import { mulberry } from '../palace/plan.js';
import { STATE } from '../outline.js';
import { DATUM, PIERS, PATH, at, to, level, cl, ss, mix, inside, edge } from './plan.js';
export const meta = {
  id: 'bishapur/arch-ground', name: { fa: 'زمین زیر و پیرامون طاق', en: 'Ground under and round the arch' }, kind: 'terrain', place: 'bishapur', made: 'code',
  size: { w: 48, d: 42, h: 0.8 }, sources: ['Shahmohammadpour 2021, figs. 4, 5, 8-12', 'u-map-60', 'places/bishapur/NOTES.md#the-triumphal-arch'], budget: { tris: 90000 },
};
const U0 = -12, U1 = 42, V0 = -25, V1 = 23, land = (x, z) => (fineAt(x, z) ? groundY(x, z) : drawn(x, z)), rim = (u, v) => Math.min(u - U0, U1 - u, v - V0, V1 - v);
export const covers = (x, z) => rim(...to(x, z)) > 2;   // where the sheet hides whatever lies under it
const line = (P, u, v) => { let b = 1e9; for (let i = 0; i + 1 < P.length; i++) { const [ax, ay] = P[i], [bx, by] = P[i + 1], dx = bx - ax, dy = by - ay, t = cl(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy)); b = Math.min(b, Math.hypot(u - ax - dx * t, v - ay - dy * t)); } return b; };
export function groundAt(u, v, whole = STATE.complete) {
  const [x, z] = at(u, v), k = ss(0.5, 7.5, rim(u, v)), g = land(x, z); if (k <= 0) return g + 0.07;
  const worn = whole ? 0 : 0.05 * ss(1.0, 0.2, line(PATH[0], u, v)), h = DATUM + level(u, v, whole) + (fbm(u * 0.5 + 3, v * 0.5, 3) - 0.5) * (whole ? 0.04 : 0.1) - worn; return Math.max(mix(g + 0.07, h, k), g + 0.07);
}
// what lies where: [gravel and trodden earth, grass, old floor]
const piers = Object.values(PIERS).map((q) => q.p), nearPier = (u, v) => { let b = 1e9; for (const p of piers) b = Math.min(b, inside(p, u, v) ? 0 : edge(p, u, v)); return b; };
function look(u, v) {
  const n = fbm(u * 0.35 + 9, v * 0.35, 3), south = ss(6.5, 9, v), n2 = fbm(u * 1.3, v * 1.3 + 5, 3), path = ss(1.0 + 0.9 * south, 0.25 + 0.9 * south, line(PATH[0], u, v) + (n2 - 0.5) * 1.1), front = ss(23, 24.5, u + (n - 0.5) * 3) * ss(-22, -8, v), road = ss(4.4, 5.8, (v - 6) * 0.72 - (u - 5) * 0.5 + (n - 0.5) * 2) * ss(17, 14, u);
  const d = nearPier(u, v), hall = u > 7 && u < 14, wear = Math.max(path, front * 0.85, road), g = cl((0.5 + 1.5 * (n - 0.5) + 0.7 * (n2 - 0.5) + (d < 0.7 ? 0.35 : 0) - (hall ? 0.12 : 0) - 0.3 * south) * (1 - wear)), fl = ss(0.42, 0.6, fbm(u * 0.8 + 2, v * 0.8, 3)) * ss(0, 0.5, Math.min(u - 4.9, 8.5 - u, v + 6.9, -3 - v) + 0.2);
  return [wear, g * (1 - fl), fl, d];
}
export function earthMat(night, whole) {
  const m = new MeshStandardMaterial({ roughness: 1, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8 }); m.userData.night = night;
  m.onBeforeCompile = (s) => { s.uniforms.uNight = night;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aW; varying vec4 vW4; varying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW4 = aW; vP = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec4 vW4; varying vec3 vP; uniform float uNight; float gH;
      float gh(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1, 0)), f.x), mix(gh(i + vec2(0, 1)), gh(i + vec2(1, 1)), f.x), f.y); }
      vec3 peb(vec2 p) { vec2 i = floor(p), f = fract(p); vec3 b = vec3(9.0, 0.0, 0.0); for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(float(x), float(y)), c = i + g; float a = gh(c + 7.3), r = 0.16 + 0.34 * a * a; vec2 o = g + 0.2 + 0.6 * vec2(gh(c), gh(c + 3.1)) - f; float d = length(o * vec2(1.0, 0.75 + 0.6 * gh(c + 5.0))) / r; if (d < b.x) b = vec3(d, gh(c + 11.7), r); } return b; }`)
    .replace('#include <map_fragment>', `
      vec2 w = mat2(0.8, 0.6, -0.6, 0.8) * vP.xz; float gd = length(vViewPosition), nr = 1.0 - smoothstep(5.0, 22.0, gd), md = 1.0 - smoothstep(18.0, 70.0, gd);
      float a = gn(w * 0.6), b = gn(w * 2.3 + 4.0), c = gn(w * 9.0), e = gn(w * 41.0), wear = vW4.x, gr = vW4.y;
      vec3 soil = mix(vec3(0.54, 0.44, 0.33), vec3(0.66, 0.56, 0.44), a * 0.6 + b * 0.4) * (1.04 + 0.2 * c + 0.26 * mix(0.5, e, nr)); soil = mix(soil, vec3(0.72, 0.635, 0.54), wear * 0.6);
      vec3 p1 = peb(w * 13.0), p2 = peb(w * 34.0 + 5.0); float k1 = (1.0 - smoothstep(0.82, 1.0, p1.x)) * step(0.72 - 0.2 * wear, p1.y) * nr, k2 = (1.0 - smoothstep(0.75, 1.0, p2.x)) * step(0.45, p2.y) * nr * 0.8;
      gH = 0.010 * k1 * (1.0 - p1.x * p1.x) + 0.004 * k2 * (1.0 - p2.x * p2.x) + 0.012 * c + 0.004 * e;
      vec3 st = mix(vec3(0.66, 0.60, 0.50), vec3(0.80, 0.75, 0.66), fract(p1.y * 7.0)); soil = mix(soil, soil * 0.62, (1.0 - smoothstep(1.0, 1.35, p1.x)) * step(0.72 - 0.2 * wear, p1.y) * nr * 0.5); soil = mix(soil, st * (0.75 + 0.35 * e), k1); soil = mix(soil, mix(vec3(0.52, 0.45, 0.36), vec3(0.76, 0.70, 0.60), fract(p2.y * 5.0)), k2 * 0.8);
      vec3 grass = mix(vec3(0.25, 0.27, 0.085), vec3(0.40, 0.37, 0.16), b * 0.6 + a * 0.4) * (0.55 + 0.45 * c + 0.45 * mix(0.5, gn(w * vec2(31.0, 27.0)), nr));
      float gk = smoothstep(0.34, 0.66, gr + (c - 0.5) * 0.55 + (b - 0.5) * 0.4 + (mix(0.5, e, nr) - 0.5) * 0.3); vec3 col = mix(soil, grass, gk * ${whole ? '0.35' : '0.86'}); gH += gk * 0.02 * gn(w * 17.0);
      vec3 lime = vec3(0.70, 0.66, 0.58) * (0.82 + 0.2 * c + 0.14 * e); col = mix(col, lime, smoothstep(0.35, 0.6, vW4.z + (c - 0.5) * 0.5)) ;
      col = mix(col, dot(col, vec3(0.3, 0.6, 0.1)) * vec3(0.92, 0.98, 1.08), uNight * 0.7);
      diffuseColor.rgb = col; diffuseColor.a = smoothstep(0.0, 1.0, vW4.w + (b - 0.5) * 0.5 * (1.0 - vW4.w));`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      { float l = dot(reflectedLight.indirectDiffuse, vec3(0.3, 0.6, 0.1)); vec3 hue = diffuseColor.rgb / max(0.02, dot(diffuseColor.rgb, vec3(0.3, 0.6, 0.1))); reflectedLight.indirectDiffuse = mix(reflectedLight.indirectDiffuse, l * mix(hue, vec3(0.82, 0.98, 1.3), uNight), 0.8); l = dot(reflectedLight.directDiffuse, vec3(0.3, 0.6, 0.1)); reflectedLight.directDiffuse = mix(reflectedLight.directDiffuse, l * vec3(0.86, 0.98, 1.22), 0.75 * uNight); }   // (the shade on it keeps the earth's own hue: fig. 9)`)
    .replace('#include <normal_fragment_maps>', `{ vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float dt = dot(px, r1); vec3 q = sign(dt) * (dFdx(gH) * r1 + dFdy(gH) * r2); float f = 1.0 - smoothstep(4.0, 16.0, length(vViewPosition)); normal = normalize(abs(dt) * normal - q * 1.1 * f); }`);
  }; m.customProgramCacheKey = () => 'bsp-arch-earth-' + !!whole; return m;
}
export function* sheet(whole, night) {
  const st = 0.36, nu = Math.round((U1 - U0) / st), nv = Math.round((V1 - V0) / st), P = [], W = [], I = []; for (let i = 0; i <= nu; i++) { if (!(i & 15)) yield; for (let j = 0; j <= nv; j++) { const u = U0 + st * i, v = V0 + st * j, [x, z] = at(u, v), L = look(u, v); P.push(x, groundAt(u, v, whole), z); W.push(whole ? cl(0.55 + 0.6 * (fbm(u * 0.3, v * 0.3, 3) - 0.4)) : L[0], whole ? cl(L[1] * 0.5) * ss(3, 9, Math.max(-u, u - 21, -15 - v, v - 7)) : L[1], whole ? 0 : L[2], ss(0, 7, rim(u, v))); if (i && j) { const k = i * (nv + 1) + j; I.push(k - nv - 2, k - nv - 1, k, k - nv - 2, k, k - 1); } } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aW', new Float32BufferAttribute(W, 4)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(5) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
  const m = new Mesh(g, earthMat(night, whole)); m.receiveShadow = true; m.renderOrder = 2; m.name = 'arch-ground'; return m;
}
// bare earth round the slabs inside the rampart, where the dig cleared them (fig. 6)
export function clearing(night, [u0, v0, u1, v1], y) {
  const P = [], W = [], I = [], st = 0.4, nu = Math.round((u1 - u0) / st), nv = Math.round((v1 - v0) / st); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = u0 + i * st, v = v0 + j * st, [x, z] = at(u, v), e = Math.min(i, nu - i, j, nv - j) * st; P.push(x, y(x, z) + 0.035, z); W.push(0.35, 0.3 * fbm(u * 0.9, v * 0.9, 3) + 0.12, 0, ss(0, 2, e)); if (i && j) { const k = i * (nv + 1) + j; I.push(k - nv - 2, k, k - nv - 1, k - nv - 2, k - 1, k); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(P, 3)); g.setAttribute('aW', new Float32BufferAttribute(W, 4)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(5) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); }
  const m = new Mesh(g, earthMat(night, false)); m.receiveShadow = true; m.renderOrder = 3; m.name = 'arch-clearing'; m.userData.noCollide = true; return m;
}
// grass standing in it, denser at the walls' feet; stones and pebbles; dead stalks
export function* scatter(whole, stoneM) {
  const G = new Group(), r = mulberry(733), T = [], S = [], c = new Color(), M = new Matrix4(), dry = new Color(0.74, 0.62, 0.36);
  for (let i = 0; i < 60000 && T.length < (whole ? 700 : 5200); i++) { if (!(i & 511)) yield; const u = U0 + 3 + r() * (U1 - U0 - 6), v = V0 + 3 + r() * (V1 - V0 - 6), L = look(u, v); if (L[3] < 0.04 || (whole && (L[3] < 9 && u > -1 && u < 22))) continue; const p = L[1] * L[1] * 0.7 + (L[3] < 0.4 ? 0.5 * (1 - L[0]) : 0); if (r() < p) T.push([u, v, L[3] < 0.4 ? 1.25 : 0.7]); }
  for (let i = 0; i < 20000 && S.length < (whole ? 500 : 2600); i++) { if (!(i & 511)) yield; const u = U0 + 3 + r() * (U1 - U0 - 6), v = V0 + 3 + r() * (V1 - V0 - 6), d = nearPier(u, v); if (d < 0.05) continue; if (r() < (d < 0.8 ? 0.9 : 0.3)) S.push([u, v, d < 0.6 && r() < 0.13 ? 0.06 + 0.11 * r() * r() : 0.012 + 0.03 * r() ** 2]); }
  if (!whole) for (const [u0, v0, u1, v1, n] of [[15.9, -6.42, 18.4, -6.5, 60], [15.2, -3.2, 18.8, -3.32, 70], [14.6, -6.4, 14.75, -3.1, 34], [13.8, 0.2, 13.7, 2, 14]]) for (let i = 0; i < n; i++) { const t = r(); S.push([mix(u0, u1, t) + (r() - 0.5) * 0.3, mix(v0, v1, t) + (r() - 0.5) * 0.34, 0.06 + 0.12 * r()]); }   // what lies along B, along C and behind the row of blocks
  const im = new InstancedMesh(tuftGeometry(r, 14, 0.03, 0.15, 0.007, 0.2), swayMat(), T.length); T.forEach(([u, v, k], i) => { const [x, z] = at(u, v), s = k * (0.42 + r() * 0.6), a = r() * 6.3; im.setMatrixAt(i, M.set(Math.cos(a) * s, 0, Math.sin(a) * s, x, 0, s * (0.6 + r() * 0.8), 0, groundAt(u, v, whole) - 0.01, -Math.sin(a) * s, 0, Math.cos(a) * s, z, 0, 0, 0, 1)); im.setColorAt(i, c.setRGB(0.36, 0.42, 0.13).lerp(dry, r() < 0.42 ? 0.85 : r() * 0.5).multiplyScalar(0.75 + r() * 0.45)); });
  im.name = 'arch-grass'; im.receiveShadow = true; im.userData.noCollide = true; im.computeBoundingSphere(); G.add(im);
  const g = new IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.36 * fbm(p.getX(i) * 1.7 + 4, p.getZ(i) * 1.7 + p.getY(i) * 2, 2); p.setXYZ(i, p.getX(i) * k * 1.2, p.getY(i) * k * 0.7, p.getZ(i) * k); } g.computeVertexNormals(); { const col = new Float32Array(p.count * 3).fill(1); g.setAttribute('color', new Float32BufferAttribute(col, 3)); }
  const q = new InstancedMesh(g, stoneM, S.length); S.forEach(([u, v, s], i) => { const [x, z] = at(u, v), a = r() * 6.3, k = 0.8 + r() * 0.5; q.setMatrixAt(i, M.set(Math.cos(a) * s * k, 0, Math.sin(a) * s, x, 0, s * (0.7 + r() * 0.5), 0, groundAt(u, v, whole) + s * 0.22, -Math.sin(a) * s * k, 0, Math.cos(a) * s, z, 0, 0, 0, 1)); const t = 0.75 + r() * 0.4; q.setColorAt(i, c.setRGB(t, t * (0.92 + r() * 0.05), t * (0.76 + r() * 0.12))); }); q.name = 'arch-stones'; q.castShadow = q.receiveShadow = true; q.userData.noCollide = true; q.computeBoundingSphere(); G.add(q);
  return G;
}
export function build() { const g = sheet(false, { value: 0 }); let s; do s = g.next(); while (!s.done); const [x, z] = at(10.5, -5), R = new Group(); s.value.position.set(-x, -DATUM, -z); R.add(s.value); return R; }
