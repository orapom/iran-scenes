// Writing cut in stone, from strokes drawn after a photo (column-strokes.js, narseh-strokes.js): a map of how deep the stone is cut, and the stone's own material
// with that map laid on it. The cuts are V-shaped grooves in the stone's own colour, so they show by the light that falls across them, as on the photos, and calm down by the map's own
// smaller pictures from afar. Nothing here is a font.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGFormat, UnsignedByteType, Vector2, Vector4 } from 'three';

// text: the strokes' file -> [{ line, k: clearness, p: [x, y, x, y ...] metres }]
export function read(text, unit = 0.0002) {
  const out = []; let line = '';
  for (const l of text.split('\n')) { if (/^[A-Z]\d+$/.test(l)) { line = l; continue; } if (!l) continue;
    for (const s of l.split(' / ')) { const [q, k] = s.split(' :'), p = q.split(' ').flatMap((v) => v.split(',').map((n) => n * unit)); if (p.length > 3) out.push({ line, k: +k, p }); } }
  return out;
}
// The map: field [x0, y0, x1, y1] in metres (y down), px: pixels a metre, nib: the cut's breadth at the face, metres. Red: depth, 0..1; green: what `marks(g)` paints (mortar, wear).
// worn(stroke) -> 0..1: how much of the cut is left
// (in slices of some ms: it is painted while the scene is on show) -> a promise
export async function cutMap(strokes, field, { px = 1500, nib = 0.0046, worn = () => 1, marks, rub } = {}) {
  const [x0, y0, x1, y1] = field, w = Math.round((x1 - x0) * px), h = Math.round((y1 - y0) * px), mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.setTransform(px, 0, 0, px, -x0 * px, -y0 * px); g.lineCap = g.lineJoin = 'round'; return g; };
  let T = performance.now(); const rest = async () => { if (performance.now() - T > 6) { await new Promise((f) => setTimeout(f, 0)); T = performance.now(); } };
  const a = mk(), N = 6; a.globalCompositeOperation = 'lighten';
  // a chisel's cut: broad where it was struck, running out thin at the end, never quite even
  const swell = (p, w, f, j) => { const Q = []; for (let i = 0; i < p.length; i += 2) Q.push([p[i], p[i + 1]]); if (Q.length === 2) Q.splice(1, 0, [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2]); const n = Q.length;
    for (let i = 0; i < n - 1; i++) { const a0 = Q[Math.max(0, i - 1)], b = Q[i], c = Q[i + 1], d0 = Q[Math.min(n - 1, i + 2)]; for (let t = 0; t < 1; t += 0.25) { const at = (u, q) => { const u2 = u * u, u3 = u2 * u; return 0.5 * (2 * b[q] + (c[q] - a0[q]) * u + (2 * a0[q] - 5 * b[q] + 4 * c[q] - d0[q]) * u2 + (3 * b[q] - a0[q] - 3 * c[q] + d0[q]) * u3); }, z = (i + t) / (n - 1), e = Math.sin(j * 7.3 + z * 9) * 0.13 + Math.sin(j * 3.1 + z * 23) * 0.07; a.lineWidth = Math.max(0.0004, w * (1.12 - 0.42 * z + e) * f); a.beginPath(); a.moveTo(at(t, 0), at(t, 1)); a.lineTo(at(t + 0.25, 0), at(t + 0.25, 1)); a.stroke(); } } };
  for (let i = 0; i < N; i++) for (const [j, s] of strokes.entries()) { const k = worn(s), t = (i + 1) / N, v = Math.round(255 * t * k); if (k <= 0) continue; a.strokeStyle = `rgb(${v},${v},${v})`; swell(s.p, nib * (0.8 + 0.2 * k), 1 - (t - 1 / N) * 0.95, j); if (!(j & 7)) await rest(); }
  if (rub) { a.globalCompositeOperation = 'source-over'; rub(a); }
  const A = a.getImageData(0, 0, w, h).data; let B = null; if (marks) { const b = mk(); marks(b); B = b.getImageData(0, 0, w, h).data; }
  const d = new Uint8Array(w * h * 2); for (let y = 0; y < h; y++) { if (!(y & 31)) await rest(); for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, j = ((h - 1 - y) * w + x) * 2; d[j] = A[i]; if (B) d[j + 1] = B[i]; } }
  const t = new DataTexture(d, w, h, RGFormat, UnsignedByteType); t.unpackAlignment = 1; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// The stone `mat` with the map on it. where: GLSL that sets `wS` (metres along the line, to the reader's right), `wY` (metres down) and `wOn` (0 or 1) from vWP, a point in the mesh's own frame;
// even: how much calmer the stone's own grain is where the text stands (0..1), its field's edges running out softly; grain: how rough it is to the hand, up close (0..1); side: GLSL for the mesh's own direction of growing wS at `position` (vertex shader). depth: metres; rim: how much the cuts' lower and far slopes catch the sky's light (0..1). Returns { material, set(texture) }
export function written(mat, { field, where, side, depth = 0.0028, key, tone = [0.7, 0.62, 0.52], mark = [1.0, 1.0, 1.0], even = 0, grain = 0, rim = 0 }) {
  const m = mat.clone(), old = mat.onBeforeCompile, blank = new DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;   // (a clone shares neither hook nor user data by itself)
  m.userData = mat.userData; const U = { tCut: { value: blank }, uCut: { value: new Vector4(...field) }, uTex: { value: new Vector2(1, 1) } }, v3 = (a) => `vec3(${a.map((x) => x.toFixed(3)).join(',')})`;
  m.onBeforeCompile = (sh, r) => {
    old.call(mat, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP, vWT, vWU;').replace('#include <fog_vertex>', `#include <fog_vertex>
      vWP = position; vWT = normalMatrix * (${side}); vWU = normalMatrix * vec3(0.0, 1.0, 0.0);`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP, vWT, vWU; uniform sampler2D tCut; uniform vec4 uCut; uniform vec2 uTex;
      float wH(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float wN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wH(i), wH(i + vec2(1.0, 0.0)), f.x), mix(wH(i + vec2(0.0, 1.0)), wH(i + 1.0), f.x), f.y); }
      float wG(vec2 p) { return wN(p * 260.0) * 0.5 + wN(p * 610.0) * 0.32 + wN(p * 95.0) * 0.6 - smoothstep(0.86, 1.0, wN(p * 170.0 + 7.0)) * 1.6; }`)
      .replace('#include <emissivemap_fragment>', `{
        float wS = 0.0, wY = 0.0, wOn = 0.0; ${where}
        vec2 wSz = uCut.zw - uCut.xy, wU = vec2((wS - uCut.x) / wSz.x, 1.0 - (wY - uCut.y) / wSz.y);
        vec2 gx = dFdx(vec2(wS, -wY)) / wSz, gy = dFdy(vec2(wS, -wY)) / wSz;
        if (wOn > 0.5 && wU.x > 0.0 && wU.x < 1.0 && wU.y > 0.0 && wU.y < 1.0) {
          vec2 wE = max(uTex, (abs(gx) + abs(gy)) * 0.5); vec2 c0 = textureGrad(tCut, wU, gx, gy).rg;
          float hs = textureGrad(tCut, wU + vec2(wE.x, 0.0), gx, gy).r - textureGrad(tCut, wU - vec2(wE.x, 0.0), gx, gy).r, hy = textureGrad(tCut, wU + vec2(0.0, wE.y), gx, gy).r - textureGrad(tCut, wU - vec2(0.0, wE.y), gx, gy).r;
          vec2 sl = vec2(hs, hy) * ${depth.toFixed(5)} / (2.0 * wE * wSz);
          vec2 wB = min(wU, 1.0 - wU); normal = normalize(mix(normal, nonPerturbedNormal, ${even.toFixed(2)} * smoothstep(0.0, 0.08, min(wB.x, wB.y))));
          normal = normalize(normal + (normalize(vWT) * sl.x + normalize(vWU) * sl.y));
          ${grain ? `float wf = ${grain.toFixed(2)} * (1.0 - smoothstep(0.0015, 0.006, length(fwidth(vec2(wS, wY))))) * smoothstep(0.0, 0.08, min(wB.x, wB.y));
          if (wf > 0.01) { vec2 q = vec2(wS, -wY); float e = 0.0012, g0 = wG(q), g1 = wG(q + vec2(e, 0.0)), g2 = wG(q + vec2(0.0, e)); normal = normalize(normal - (normalize(vWT) * (g1 - g0) + normalize(vWU) * (g2 - g0)) * 0.75 * wf); diffuseColor.rgb *= 1.0 + (g0 - 0.6) * 0.22 * wf; }` : ''}
          diffuseColor.rgb *= mix(vec3(1.0), ${v3(tone)}, smoothstep(0.0, 0.8, c0.r));
          ${rim ? `{ float lo = clamp((hy * 0.8 - hs * 0.45) * 1.6, 0.0, 1.0); diffuseColor.rgb = mix(diffuseColor.rgb, min(diffuseColor.rgb * 1.75 + 0.06, vec3(1.0)), lo * ${rim.toFixed(2)}); }` : ''}
          float gr = dot(diffuseColor.rgb, vec3(0.333)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(gr) * ${v3(mark)}, c0.g);
        }
      }
      #include <emissivemap_fragment>`);
  };
  m.customProgramCacheKey = () => (mat.customProgramCacheKey?.() ?? '') + '|cut-' + key;
  return { material: m, set(t) { U.tCut.value = t; U.uTex.value.set(1 / t.image.width, 1 / t.image.height); } };
}
