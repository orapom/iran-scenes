// The statue's stone seen from an arm's length: grain, white flecks, small brown pits and chisel scratches, finer than the baked maps reach (about 3 mm).
// One small seamless picture made by rule at the start, laid on from three sides at two sizes; it dies away with distance, where the baked maps say it all.
import { DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, MeshStandardMaterial, RGBAFormat, UnsignedByteType } from 'three';
export const meta = {
  id: 'shapur-cave/statue-skin', name: { fa: 'پوست سنگ تندیس', en: 'Skin of the statue\'s stone' }, kind: 'material', place: 'shapur-cave', made: 'code',
  size: { w: 0.42, d: 0.42, h: 0.004 }, sources: ['places/shapur-cave/NOTES.md#statue-measured'], budget: { tris: 1 },
};
const N = 256; let tex = null;
function grain() {
  if (tex) return tex;
  const h = new Float32Array(N * N), tone = new Float32Array(N * N), pit = new Float32Array(N * N);
  let s = 7919; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const lattice = (n) => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rnd() * 2 - 1; return (x, y) => { const u = x * n, v = y * n, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, a0 = f * f * (3 - 2 * f), b0 = g * g * (3 - 2 * g), q = (p, r) => a[(((r % n) + n) % n) * n + ((p % n) + n) % n]; return (q(i, j) * (1 - a0) + q(i + 1, j) * a0) * (1 - b0) + (q(i, j + 1) * (1 - a0) + q(i + 1, j + 1) * a0) * b0; }; };
  const L = [[6, 0.5], [13, 0.5], [29, 0.5], [61, 0.45], [127, 0.4]].map(([n, k]) => [lattice(n), k]), T = [[5, 0.5], [17, 0.35], [47, 0.3], [128, 0.35]].map(([n, k]) => [lattice(n), k]);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i / N, y = j / N; let a = 0, b = 0; for (const [f, k] of L) a += f(x, y) * k; for (const [f, k] of T) b += f(x, y) * k; h[j * N + i] = a; tone[j * N + i] = b; }
  // pits with dirt in them, flecks of white, a few scratches: stamped so that they run on over the edge
  const stamp = (cx, cy, r, fn) => { const k = Math.ceil(r + 1); for (let v = -k; v <= k; v++) for (let u = -k; u <= k; u++) { const d = Math.hypot(u, v) / r; if (d < 1) fn((((cy + v) % N + N) % N) * N + ((cx + u) % N + N) % N, 1 - d * d); } };
  for (let k = 0; k < 22; k++) { const r = 1 + 2.8 * rnd() ** 2.5; stamp(Math.floor(rnd() * N), Math.floor(rnd() * N), r, (q, w) => { h[q] -= 1.5 * w; pit[q] = Math.max(pit[q], w * 0.8); }); }
  for (let k = 0; k < 260; k++) { const r = 0.8 + 2.4 * rnd() ** 2; stamp(Math.floor(rnd() * N), Math.floor(rnd() * N), r, (q, w) => { tone[q] += 1.3 * w; }); }
  for (let k = 0; k < 16; k++) { let x = rnd() * N, y = rnd() * N; const a = 1.2 + rnd() * 0.7, n = 12 + rnd() * 50, w = rnd() < 0.5 ? -0.8 : 0.4; for (let t = 0; t < n; t++) { stamp(Math.floor(x), Math.floor(y), 1.2, (q, v) => { h[q] -= 0.35 * v; tone[q] += w * 0.6 * v; }); x += Math.cos(a); y += Math.sin(a); } }
  const D = new Uint8Array(N * N * 4), b = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, r = j * N + (i + 1) % N, u = ((j + 1) % N) * N + i; D[q * 4] = b(128 + (h[r] - h[q]) * 70); D[q * 4 + 1] = b(128 + (h[u] - h[q]) * 70); D[q * 4 + 2] = b(128 + tone[q] * 62); D[q * 4 + 3] = b(pit[q] * 255); }
  tex = new DataTexture(D, N, N, RGBAFormat, UnsignedByteType); tex.wrapS = tex.wrapT = RepeatWrapping; tex.magFilter = LinearFilter; tex.minFilter = LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.anisotropy = 4; tex.needsUpdate = true; return tex;
}
// lays the skin on a material (k: how strong); a copy of the material needs it laid on again (side.js, own)
export function skin(m, k = 1) {
  m.userData.skin = k; m.side = DoubleSide; const was = m.onBeforeCompile, key = m.customProgramCacheKey?.() ?? '';
  m.onBeforeCompile = function (sh, r) {
    was?.call(this, sh, r); sh.uniforms.sTex = { value: grain() };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 sP, sN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nsP = position * length(modelMatrix[0].xyz); sN = normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 sP, sN; uniform sampler2D sTex; uniform mat3 normalMatrix; vec3 sG;
      vec4 sTri(vec3 p, vec3 w, out vec3 g){ vec4 a = texture2D(sTex, p.zy), b = texture2D(sTex, p.xy), c = texture2D(sTex, p.xz); vec2 u = a.rg - 0.502, v = b.rg - 0.502, t = c.rg - 0.502; g = w.x * vec3(0.0, u.g, u.r) + w.y * vec3(t.r, 0.0, t.g) + w.z * vec3(v.r, v.g, 0.0); return a * w.x + b * w.z + c * w.y; }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 w = pow(abs(normalize(sN)), vec3(5.0)); w /= w.x + w.y + w.z; vec3 g1, g2; float d = length(vViewPosition), n1 = ${k.toFixed(2)} * smoothstep(16.0, 5.0, d), n2 = ${k.toFixed(2)} * smoothstep(6.0, 1.8, d);
          vec4 a = sTri(sP / 0.42, w, g1), b = sTri(sP.yzx / 0.13 + 0.37, w.yzx, g2); sG = g1 * n1 * 2.1 + g2.zxy * n2 * 1.6;
          float t = (a.b - 0.5) * n1 * 0.95 + (b.b - 0.5) * n2 * 0.60; diffuseColor.rgb *= 1.0 + t; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.34, 0.27), smoothstep(0.25, 0.8, a.a) * n1 * 0.85); }`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 q = normalMatrix * sG; normal = normalize(normal - (q - normal * dot(q, normal))); }');
  };
  m.customProgramCacheKey = () => key + '|skin' + k; m.needsUpdate = true; return m;
}
// the bare stone with its skin, for the part viewer
export const build = () => skin(new MeshStandardMaterial({ color: 0xc4b9a8, roughness: 0.92 }));
